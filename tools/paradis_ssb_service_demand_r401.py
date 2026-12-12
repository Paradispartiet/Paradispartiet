"""R40.1: source-cell extraction for service demand, not person hours."""
import argparse,json
from pathlib import Path
from paradis_ssb_services import run,sha

ROOT=Path(__file__).resolve().parents[1]
TABLES=("11644","11980","14522","12012","13140","13021")
def identity(r):
    return (r["table"],tuple(sorted(r["codes"].items())))
def audit(rows,previous):
    old={}
    for r in previous:
        k=identity(r)
        v=(r["value"],r.get("unit"),r.get("status"))
        if k in old and old[k]!=v:
            raise ValueError("Conflicting existing cells")
        old[k]=v
    seen=set();new=[];duplicates=[];conflicts=[]
    for r in rows:
        k=identity(r)
        if k in seen:raise ValueError("Duplicate incoming cell")
        seen.add(k)
        v=(r["value"],r.get("unit"),r.get("status"))
        if k not in old:new.append(r)
        elif old[k]==v:duplicates.append(r)
        else:conflicts.append(r)
    return new,duplicates,conflicts
def main(out):
    plan=json.loads((ROOT/"docs/REGJERING-ASERAL-TJENESTEKILDEPLAN-R401.json").read_text(encoding="utf8"))
    if plan["region"]!="4224" or plan["year"]!="2025" or tuple(x["table"] for x in plan["targets"])!=TABLES or plan["actualWorkMinutes"] is not None:
        raise ValueError("Invalid plan")
    previous=[]
    for p in ROOT.joinpath("docs").glob("REGJERING-*.json"):
        d=json.loads(p.read_text(encoding="utf8"))
        if not isinstance(d,dict):continue
        for k in ("rows","apiCells"):
            a=d.get(k,[])
            if isinstance(a,list):
                previous.extend(r for r in a if isinstance(r,dict) and r.get("table") in TABLES and isinstance(r.get("codes"),dict) and "value" in r)
    try:run(out,TABLES)
    except SystemExit:pass
    m=json.loads((out/"manifest.json").read_text(encoding="utf8"));rows=[]
    for t in m["tables"]:
        f=t["artifacts"]["cells"];raw=(out/f["file"]).read_bytes()
        if sha(raw)!=f["sha256"]:raise ValueError("Checksum")
        cells=json.loads(raw)
        if len(cells)!=t["cells"]:raise ValueError("Count")
        for r in cells:
            c=r["codes"]
            geo=[v for k,v in c.items() if k=="Region" or k.startswith("KOKkommuneregion")]
            if geo!=["4224"] or c.get("Tid")!="2025":raise ValueError("Boundary")
            rows.append({"table":t["table"],**r})
    new,dup,conf=audit(rows,previous)
    counts={"extracted":len(rows),"new":len(new),"numeric":sum(r["value"] is not None for r in new),"missing":sum(r["value"] is None for r in new),"duplicates":len(dup),"conflicts":len(conf)}
    result={"status":"candidate-review-required","region":"4224","year":2025,"tables":m["tables"],"errors":m["errors"],"rows":new,"duplicates":dup,"conflicts":conf,"counts":counts,"actualWorkMinutes":None}
    (out/"candidate-register.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
    print("R401 AUDIT",json.dumps(counts),flush=True)
    if m["errors"] or conf or {t["table"] for t in m["tables"]}!=set(TABLES):raise SystemExit("Review partial import")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--output",type=Path,required=True);main(p.parse_args().output)
