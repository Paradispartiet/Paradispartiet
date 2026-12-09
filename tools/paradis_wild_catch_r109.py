"""R10.9: discover official Norwegian-vessel catch table and import round weight."""
import argparse
import json
import math
from datetime import datetime,timezone
from pathlib import Path
from urllib.parse import quote
from paradis_ssb_services import fetch,validate,cell_records,sha,MAX_CELLS

ROOT="https://statistikkbanken.fiskeridir.no/PxWeb/api/v1/no/Fiskeridirektoratet/"
YEAR="2025"
TOTALS={"i alt","totalt","alle","alle land","alle nasjoner","alle redskap","alle redskaper","alle lengdegrupper","alle fartøygrupper","alle landingsnasjoner","totalt alle land"}

def load_plan(path):
    p=json.loads(path.read_text(encoding="utf-8"))
    if (p.get("region"),p.get("year"),p.get("scope"),p.get("catalogue"),p.get("relatedTaskId"))!=("NO",YEAR,"norwegian-vessel-wild-catch-round-mass",ROOT,"MAT-02"):
        raise ValueError("Invalid scope")
    if any(p.get(k,"missing") is not None for k in ("actualWorkMinutes","localShare","physicalSupply","selfSufficiency")):
        raise ValueError("No inferred allocation")
    return p

def folder(url,token):
    entries=json.loads(fetch(url))
    if not isinstance(entries,list):
        raise ValueError("Unexpected catalogue")
    candidates=[e for e in entries if e.get("type")=="l" and token in (str(e.get("id",""))+" "+str(e.get("text",""))).casefold()]
    if len(candidates)!=1:
        raise ValueError("Catalogue folder not unique: "+token+" "+str([e.get("id") for e in entries]))
    key=candidates[0]["id"]
    if not isinstance(key,str) or "/" in key or key in {".",".."}:
        raise ValueError("Invalid folder id")
    return url+quote(key,safe="")+"/"

def discover(out):
    url=folder(folder(folder(ROOT,"f_fiskeri"),"f_06_fangst"),"landingsnasjon")
    entries=json.loads(fetch(url))
    if not isinstance(entries,list):
        raise ValueError("Unexpected catalogue")
    (out/"catalogue.json").write_text(json.dumps(entries,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("CATCH_CATALOGUE",json.dumps(entries,ensure_ascii=False),flush=True)
    candidates=[]
    for e in entries:
        label=str(e.get("text","")).casefold()
        key=e.get("id")
        if e.get("type")!="t" or not isinstance(key,str) or "/" in key or not ("norske fartøy" in label and "art" in label and "2025" in label):
            continue
        endpoint=url+quote(key,safe="")
        raw=fetch(endpoint)
        meta=json.loads(raw)
        (out/(key.replace(".px","")+"-metadata.json")).write_bytes(raw)
        print("CATCH_META",key,json.dumps(meta,ensure_ascii=False)[:18000],flush=True)
        try:
            q,measure,year,art=query_catch(meta)
            candidates.append((key,endpoint,raw,meta,q,measure,year,art))
        except ValueError as exc:
            print("CATCH_REJECT",key,str(exc),flush=True)
    if len(candidates)!=1:
        raise ValueError("No unique safely bounded catch table: "+str([x[0] for x in candidates]))
    return candidates[0]

def query_catch(meta):
    title=meta.get("title","").casefold()
    if "norske fartøy" not in title:
        raise ValueError("Norwegian vessel scope not confirmed")
    variables=meta["variables"]
    codes=[v["code"] for v in variables]
    if len(codes)!=len(set(codes)):
        raise ValueError("Duplicate dimensions")
    years=[v for v in variables if v.get("time") is True or v["code"].casefold() in {"år","tid","fangstår"} or v.get("text","").casefold()=="fangstår"]
    measures=[v for v in variables if v["code"].casefold() in {"statistikkvariabel","contentscode"}]
    species=[v for v in variables if v["code"].casefold().strip(".") in {"art","artsgruppe","art - gruppe","art_gruppe","artgruppe"} or v.get("text","").casefold() in {"art","artsgruppe","art - gruppe"}]
    if len(years)!=1 or len(measures)!=1 or len(species)!=1:
        raise ValueError("Year, measure or species dimension not unique")
    year,measure,art=years[0]["code"],measures[0]["code"],species[0]["code"]
    selected={}
    landing=False
    for v in variables:
        k,vals,labels=v["code"],v["values"],v["valueTexts"]
        if not vals or len(vals)!=len(set(vals)) or len(vals)!=len(labels):
            raise ValueError("Invalid metadata categories")
        if k==year:
            if YEAR not in vals:
                raise ValueError("2025 unavailable")
            selected[k]=[YEAR]
        elif k==measure:
            matching=[c for c,l in zip(vals,labels) if l.strip().casefold()=="rundvekt (tonn)"]
            if len(matching)!=1:
                raise ValueError("Round weight measure not unique")
            selected[k]=matching
        elif k==art:
            selected[k]=vals
        else:
            name=(k+" "+v.get("text","")).casefold()
            if "landing" in name and ("nasjon" in name or "land" in name):
                landing=True
            elif not any(token in name for token in ("redskap","lengde","fartøygruppe")):
                raise ValueError("Unknown dimension: "+k)
            total=[c for c,l in zip(vals,labels) if l.strip().casefold() in TOTALS]
            if len(total)!=1:
                raise ValueError("Explicit total not unique: "+k)
            selected[k]=total
    if not landing:
        raise ValueError("Landing-nation scope not confirmed")
    if math.prod(map(len,selected.values()))>MAX_CELLS:
        raise ValueError("Query exceeds limit")
    return {"query":[{"code":k,"selection":{"filter":"item","values":v}} for k,v in selected.items()],"response":{"format":"json-stat2"}},measure,year,art

def run(out,plan):
    out.mkdir(parents=True,exist_ok=True)
    key,endpoint,meta_raw,meta,q,measure,year,art=discover(out)
    raw_query=json.dumps(q,ensure_ascii=False,indent=2).encode()
    (out/"query.json").write_bytes(raw_query)
    raw=fetch(endpoint,raw_query)
    (out/"data.json").write_bytes(raw)
    ds=json.loads(raw)
    stats=validate(ds,q)
    rows=list(cell_records(ds,q,measure_dimension=measure))
    if any(r["value"] is not None and (r["value"]<0 or str((r.get("unit") or {}).get("base","")).casefold() not in {"tonn","tonnes"}) for r in rows):
        raise ValueError("Round weight unit or value invalid")
    manifest={"version":1,"source":plan["source"],"table":key,"endpoint":endpoint,"title":meta["title"],"region":"NO","year":YEAR,"scope":plan["scope"],"retrievedAtUtc":datetime.now(timezone.utc).isoformat(),"metadataSha256":sha(meta_raw),"querySha256":sha(raw_query),"dataSha256":sha(raw),"measureDimension":measure,"yearDimension":year,"speciesDimension":art,**stats,"actualWorkMinutes":None,"localShare":None,"physicalSupply":None,"selfSufficiency":None}
    for name,data in (("cells",rows),("manifest",manifest)):
        (out/(name+".json")).write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("MANIFEST",json.dumps(manifest,ensure_ascii=False),flush=True)
    for r in rows:
        if r["value"] is not None:
            print("CELL",key,json.dumps(r,ensure_ascii=False,separators=(",",":")),flush=True)

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--output",type=Path,required=True)
    p.add_argument("--plan",type=Path,default=Path(__file__).resolve().parents[1]/"docs/REGJERING-VILLFISK-KILDEPLAN-R109.json")
    a=p.parse_args()
    run(a.output,load_plan(a.plan))
