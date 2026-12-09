"""R11.8: exact snapshot extension, never silently mix food table versions."""
import argparse
import json
import math
from pathlib import Path
from datetime import datetime,timezone
from paradis_food_composition_r112 import BASE,KEYS,NULLS,sha,download,index,extract

ROOT=Path(__file__).resolve().parents[1]
METRICS={
  "vitamin-d": [
    "Vit D",
    "µg"
  ],
  "vitamin-b12": [
    "Vit B12",
    "µg"
  ],
  "vitamin-c": [
    "Vit C",
    "mg"
  ],
  "folate": [
    "Folat",
    "µg"
  ],
  "calcium": [
    "Ca",
    "mg"
  ],
  "iron": [
    "Fe",
    "mg"
  ],
  "iodine": [
    "I",
    "µg"
  ],
  "selenium": [
    "Se",
    "µg"
  ],
  "zinc": [
    "Zn",
    "mg"
  ],
  "magnesium": [
    "Mg",
    "mg"
  ],
  "potassium": [
    "K",
    "mg"
  ],
  "sodium": [
    "Na",
    "mg"
  ],
  "phosphorus": [
    "P",
    "mg"
  ],
  "omega-3": [
    "Omega-3",
    "g"
  ],
  "omega-6": [
    "Omega-6",
    "g"
  ],
  "epa": [
    "C20:5n-3Eikosapentaensyre",
    "g"
  ],
  "dha": [
    "C22:6n-3Dokosaheksaensyre",
    "g"
  ]
}
def read_inputs():
    plan=json.loads((ROOT/"docs/REGJERING-MIKRONAERING-KILDEPLAN-R118.json").read_text(encoding="utf-8"))
    baseline=json.loads((ROOT/"docs/REGJERING-NAERINGSREFERANSER-R112.json").read_text(encoding="utf-8"))
    if plan["scope"]!="food-composition-micronutrients-not-production" or plan["metrics"]!=[{"metric":k,"nutrientId":v[0],"unit":v[1]} for k,v in METRICS.items()]:
        raise ValueError("Invalid metric plan")
    return baseline

def extend(baseline,foods,nutrients,sources):
    if baseline.get("status")!="source-cell-checked-food-composition":
        raise ValueError("Invalid baseline")
    fidx=index(foods,"foodId")
    nidx=index(nutrients,"nutrientId")
    sidx=index(sources,"sourceId")
    profiles={}
    for row in baseline["rows"]:
        key=row["foodId"]
        value=(row["foodName"],row["group"])
        if key in profiles and profiles[key]!=value:
            raise ValueError("Inconsistent baseline profile")
        profiles[key]=value
    if len(profiles)!=20 or len(baseline["rows"])!=140:
        raise ValueError("Baseline coverage mismatch")
    # Reproduce ALL previously selected composition fields before extending.
    previous=extract({"foods":[{"name":name,"group":group} for name,group in profiles.values()]},foods,nutrients,sources)
    if previous["errors"] or sorted(previous["rows"],key=lambda r:r["id"])!=sorted(baseline["rows"],key=lambda r:r["id"]):
        raise ValueError("Baseline composition mismatch")
    if previous["sourceRecords"]!=baseline["sourceRecords"]:
        raise ValueError("Baseline source descriptions changed")
    for metric,(nid,unit) in METRICS.items():
        if nidx.get(nid,{}).get("unit")!=unit:
            raise ValueError("Nutrient definition mismatch: "+nid)
    rows=[]
    for fid,(name,group) in profiles.items():
        food=fidx[fid]
        if food["foodName"]!=name:
            raise ValueError("Food identity mismatch: "+fid)
        constituents=index(food["constituents"],"nutrientId")
        for metric,(nid,unit) in METRICS.items():
            rec=constituents.get(nid,{})
            val=rec.get("quantity")
            sid=rec.get("sourceId")
            if val is not None:
                if type(val) not in (int,float) or not math.isfinite(val) or val<0 or (unit=="g" and val>100):
                    raise ValueError("Invalid value: "+fid+" "+nid)
                if rec.get("unit")!=unit or sid not in sidx:
                    raise ValueError("Unit/source mismatch: "+fid+" "+nid)
            elif sid is not None and sid not in sidx:
                raise ValueError("Unknown missing-value source")
            rows.append({"id":"MVT:"+fid+":"+metric,"foodId":fid,"foodName":name,"group":group,"metric":metric,"nutrientId":nid,"value":val,"unit":unit,"basis":"per-100g-edible-food","sourceId":sid,"status":"missing" if val is None else "source-numeric",**NULLS})
    ids={r["id"] for r in rows}
    if len(rows)!=340 or len(ids)!=340 or ids.intersection(r["id"] for r in baseline["rows"]):
        raise ValueError("Duplicate or missing extension field")
    return rows,{k:sidx[k] for k in sorted({r["sourceId"] for r in rows if r["sourceId"] is not None})}

def run(out,snapshot=None):
    baseline=read_inputs()
    out.mkdir(parents=True,exist_ok=True)
    data={}
    for key in KEYS:
        raw=(snapshot/(key+".json")).read_bytes() if snapshot else download(key)[0]
        (out/(key+".json")).write_bytes(raw)
        if sha(raw)!=baseline["sources"][key]["sha256"]:
            raise ValueError("Snapshot changed: "+key+"; use original R11.2 archive or explicitly revalidate a new baseline")
        data[key]=json.loads(raw)[key]
    rows,sources=extend(baseline,**data)
    manifest={"version":1,"scope":"food-composition-micronutrients-not-production","status":"source-cell-checked-food-composition-extension","baselineSourceRun":baseline["sourceRun"],"baselineSourceCommit":baseline["sourceCommit"],"sources":baseline["sources"],"verifiedAtUtc":datetime.now(timezone.utc).isoformat(),"profiles":20,"fields":340,"numericValues":sum(r["value"] is not None for r in rows),"missingValues":sum(r["value"] is None for r in rows),"sourceRecords":sources,**NULLS}
    (out/"extension.json").write_text(json.dumps({**manifest,"rows":rows},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("MANIFEST",json.dumps({k:v for k,v in manifest.items() if k!="sourceRecords"},ensure_ascii=False),flush=True)
    for r in rows:print("CELL",json.dumps(r,ensure_ascii=False,separators=(",",":")),flush=True)
    for s in sources.values():print("SOURCE",json.dumps(s,ensure_ascii=False,separators=(",",":")),flush=True)

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--output",type=Path,required=True)
    p.add_argument("--snapshot-directory",type=Path)
    a=p.parse_args()
    run(a.output,a.snapshot_directory)
