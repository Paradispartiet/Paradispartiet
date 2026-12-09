"""R11.2: retain exact Matvaretabellen food identities and source-level composition."""
import argparse
import hashlib
import json
import math
from datetime import datetime,timezone
from pathlib import Path
from urllib.request import Request,urlopen

BASE="https://www.matvaretabellen.no/api/nb/"
KEYS=("foods","nutrients","sources")
METRICS={"protein":("Protein","g"),"fat":("Fett","g"),"carbohydrate":("Karbohydrat","g"),"fiber":("Kostfiber","g"),"water":("Vann","g")}
NULLS={"physicalSupply":None,"selfSufficiency":None,"actualWorkMinutes":None,"localShare":None}
MAX_BYTES=50_000_000

def sha(raw):
    return hashlib.sha256(raw).hexdigest()

def download(key):
    with urlopen(Request(BASE+key+".json",headers={"User-Agent":"Paradispartiet-research/1.0","Accept":"application/json"}),timeout=120) as r:
        raw=r.read(MAX_BYTES+1)
        meta={"lastModified":r.headers.get("Last-Modified"),"etag":r.headers.get("ETag")}
    if len(raw)>MAX_BYTES:
        raise ValueError("Source too large")
    return raw,meta

def load_plan(path):
    p=json.loads(path.read_text(encoding="utf-8"))
    if p.get("scope")!="food-composition-reference-not-production" or p.get("locale")!="nb" or p.get("endpoints")!=[BASE+k+".json" for k in KEYS] or any(p.get(k,"missing") is not None for k in NULLS):
        raise ValueError("Invalid source scope")
    if len(p["foods"])!=20 or len({f["name"] for f in p["foods"]})!=20:
        raise ValueError("Unexpected food selection")
    return p

def index(records,key):
    result={}
    for r in records:
        k=r[key]
        if not isinstance(k,str) or not k or k in result:
            raise ValueError("Invalid or duplicate "+key+": "+str(k))
        result[k]=r
    return result

def extract(plan,foods,nutrients,sources):
    food_index=index(foods,"foodId")
    nutrient_index=index(nutrients,"nutrientId")
    source_index=index(sources,"sourceId")
    rows,profiles,errors=[],[],[]
    for target in plan["foods"]:
        matches=[f for f in food_index.values() if f.get("foodName")==target["name"]]
        if len(matches)!=1:
            errors.append({"foodName":target["name"],"error":"Exact name not uniquely identified","matches":len(matches)})
            continue
        f=matches[0]
        fid=f["foodId"]
        try:
            constituents=index(f["constituents"],"nutrientId")
            entries=[("energy-kcal",f.get("calories"),"quantity","kcal",None),("edible-part",f.get("ediblePart"),"percent","%",None)]
            for metric,(nid,unit) in METRICS.items():
                if nid not in nutrient_index or nutrient_index[nid].get("unit")!=unit:
                    raise ValueError("Nutrient metadata mismatch: "+nid)
                entries.append((metric,constituents.get(nid),"quantity",unit,nid))
            local=[]
            for metric,record,field,unit,nid in entries:
                value=record.get(field) if isinstance(record,dict) else None
                source_id=record.get("sourceId") if isinstance(record,dict) else None
                if value is not None:
                    if type(value) not in (int,float) or not math.isfinite(value) or value<0 or (unit in {"g","%"} and value>100):
                        raise ValueError("Invalid numeric amount: "+metric)
                    if metric!="edible-part" and record.get("unit")!=unit:
                        raise ValueError("Unexpected unit: "+metric+" "+str(record.get("unit")))
                    if source_id is not None and source_id not in source_index:
                        raise ValueError("Unknown source ID: "+str(source_id))
                local.append({"id":"MVT:"+fid+":"+metric,"foodId":fid,"foodName":target["name"],"group":target["group"],"metric":metric,"nutrientId":nid,"value":value,"unit":unit,"basis":"percent-of-food-as-described" if metric=="edible-part" else "per-100g-edible-food","sourceId":source_id,"status":"source-numeric" if value is not None else "missing",**NULLS})
            rows.extend(local)
            profiles.append({"foodId":fid,"foodName":target["name"],"group":target["group"],"foodGroupId":f.get("foodGroupId"),"uri":f.get("uri"),"raw":f})
        except (KeyError,TypeError,ValueError) as exc:
            errors.append({"foodName":target["name"],"error":str(exc)})
    used_sources=sorted({r["sourceId"] for r in rows if r["sourceId"] is not None})
    return {"rows":rows,"profiles":profiles,"errors":errors,"sourceRecords":{k:source_index[k] for k in used_sources if k in source_index},"nutrientRecords":{k:nutrient_index[k] for k,_ in METRICS.values() if k in nutrient_index}}

def run(out,plan):
    out.mkdir(parents=True,exist_ok=True)
    datasets={}
    hashes={}
    for key in KEYS:
        raw,headers=download(key)
        (out/(key+".json")).write_bytes(raw)
        data=json.loads(raw)
        datasets[key]=data[key]
        hashes[key]={"url":BASE+key+".json","sha256":sha(raw),**headers,"records":len(datasets[key])}
        if key=="nutrients":
            print("NUTRIENT_META",json.dumps([{"nutrientId":x["nutrientId"],"unit":x.get("unit")} for x in datasets[key]],ensure_ascii=False),flush=True)
    result=extract(plan,**datasets)
    summary={"version":1,"scope":plan["scope"],"locale":"nb","retrievedAtUtc":datetime.now(timezone.utc).isoformat(),"source":plan["source"],"sources":hashes,"requestedFoods":20,"matchedFoods":len(result["profiles"]),"numericValues":sum(r["value"] is not None for r in result["rows"]),"missingValues":sum(r["value"] is None for r in result["rows"]),"errors":result["errors"],**NULLS}
    for k,v in {**result,"manifest":summary}.items():
        (out/(k+"-selected.json")).write_text(json.dumps(v,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("MANIFEST",json.dumps(summary,ensure_ascii=False),flush=True)
    for r in result["rows"]:
        print("CELL",json.dumps(r,ensure_ascii=False,separators=(",",":")),flush=True)
    for k,v in result["sourceRecords"].items():
        print("SOURCE",json.dumps(v,ensure_ascii=False,separators=(",",":")),flush=True)
    if result["errors"]:
        raise SystemExit("Partial extraction; no automatic substitutions")

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--output",type=Path,required=True)
    p.add_argument("--plan",type=Path,default=Path(__file__).resolve().parents[1]/"docs/REGJERING-NAERINGSKILDEPLAN-R112.json")
    a=p.parse_args()
    run(a.output,load_plan(a.plan))
