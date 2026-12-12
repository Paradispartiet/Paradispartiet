"""R30.1: candidate source extracts for R27–29, preserve geography and raw cells."""
import argparse,json
from pathlib import Path
from paradis_ssb_services import run, query_for, sha
from paradis_ssb_regional_r103 import query_agder

ROOT=Path(__file__).resolve().parents[1]
LOCAL=("14490","11918","12540")
COUNTY=("08308","13648")

def load_plan(path):
    p=json.loads(path.read_text(encoding="utf-8"))
    if p.get("year")!="2025" or p.get("actualWorkMinutes","missing") is not None or p.get("physicalSupply","missing") is not None:
        raise ValueError("Wrong plan")
    targets=p["targets"]
    if len(targets)!=5 or len({x["table"] for x in targets})!=5 or {x["table"] for x in targets if x["region"]=="4224"}!=set(LOCAL) or {x["table"] for x in targets if x["region"]=="42"}!=set(COUNTY):
        raise ValueError("Wrong target set")
    return {x["table"]:x for x in targets}

def key(table,row):
    return (table,tuple(sorted(row["codes"].items())))

def classify(incoming,previous):
    old={}
    for x in previous:
        k=key(x["table"],x)
        if k in old and (old[k]["value"],old[k].get("unit"),old[k].get("status"))!=(x["value"],x.get("unit"),x.get("status")):
            raise ValueError("Previous registers contain differing cells")
        old[k]=x
    seen=set();new=[];duplicate=[];conflict=[]
    for x in incoming:
        k=key(x["table"],x)
        if k in seen:raise ValueError("Duplicate incoming cell")
        seen.add(k)
        if k not in old:new.append(x)
        elif (old[k]["value"],old[k].get("unit"),old[k].get("status"))==(x["value"],x.get("unit"),x.get("status")):duplicate.append(x)
        else:conflict.append({"incoming":x,"previous":old[k]})
    return new,duplicate,conflict

def collect(folder,region,targets):
    m=json.loads((folder/"manifest.json").read_text(encoding="utf-8"))
    rows=[]
    for t in m["tables"]:
        target=targets[t["table"]]
        if target["region"]!=region:raise ValueError("Wrong region group")
        f=t["artifacts"]["cells"];raw=(folder/f["file"]).read_bytes()
        if sha(raw)!=f["sha256"]:raise ValueError("Cell checksum mismatch")
        cells=json.loads(raw)
        if len(cells)!=t["cells"]:raise ValueError("Cell count mismatch")
        for r in cells:
            c=r["codes"]
            geo=[v for k,v in c.items() if k=="Region" or k.startswith("KOKkommuneregion") or k.startswith("KOKfylkesregion")]
            if geo!=[region] or c.get("Tid")!="2025":raise ValueError("Wrong region/year")
            rows.append({"table":t["table"],"referenceScope":target["scope"],"package":target["package"],**r})
    return m,rows

def main(out):
    targets=load_plan(ROOT/"docs/REGJERING-ASERAL-EMPIRISK-KILDEPLAN-R301.json")
    previous=[]
    for path in ROOT.joinpath("docs").glob("REGJERING-*.json"):
        d=json.loads(path.read_text(encoding="utf-8"))
        if not isinstance(d,dict):continue
        for field in ("rows","apiCells"):
            for r in d.get(field,[]) if isinstance(d.get(field),list) else []:
                if isinstance(r,dict) and r.get("table") in targets and isinstance(r.get("codes"),dict) and "value" in r:
                    previous.append(r)
    allrows=[];manifests=[]
    for region,tables,q in [("4224",LOCAL,query_for),("42",COUNTY,query_agder)]:
        dest=out/region
        try:run(dest,tables,query_builder=q,region=region,year="2025")
        except SystemExit:pass
        m,rows=collect(dest,region,targets);manifests.append(m);allrows.extend(rows)
    new,duplicate,conflict=classify(allrows,previous)
    result={"version":1,"status":"candidate-import-review-required","year":2025,"manifests":manifests,"rows":new,"duplicates":duplicate,"conflicts":conflict,"counts":{"extracted":len(allrows),"new":len(new),"numeric":sum(x["value"] is not None for x in new),"missing":sum(x["value"] is None for x in new),"duplicates":len(duplicate),"conflicts":len(conflict)},"actualWorkMinutes":None,"physicalSupply":None,"selfSufficiency":None}
    (out/"candidate-register.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("R301 AUDIT",json.dumps(result["counts"]),flush=True)
    if conflict or any(m["errors"] for m in manifests) or {t["table"] for m in manifests for t in m["tables"]}!=set(targets):
        raise SystemExit("Partial extraction or conflicting cells: review artifact")

if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--output",type=Path,required=True);main(p.parse_args().output)
