"""R72: bounded public employment extracts, no conversion to actual hours."""
import argparse,json
from pathlib import Path
from paradis_ssb_services import run,query_for,sha
TABLES=("11616","11617","11615","13472")
def load_plan(path):
    p=json.loads(path.read_text(encoding="utf8"))
    if p.get("status")!="source-import-plan-not-observation" or p.get("region")!="4224" or p.get("year")!="2025" or p.get("actualWorkMinutes","missing") is not None or p.get("availableHours","missing") is not None or tuple(x["table"] for x in p["targets"])!=TABLES:
        raise ValueError("Invalid plan")
    return TABLES
def verify(out,tables):
    m=json.loads((out/"manifest.json").read_text(encoding="utf8"))
    if m["region"]!="4224" or m["year"]!="2025" or m["actualWorkMinutes"] is not None:raise ValueError("Manifest boundary")
    for t in m["tables"]:
        if t["table"] not in tables:raise ValueError("Unexpected table")
        for a in t["artifacts"].values():
            if sha((out/a["file"]).read_bytes())!=a["sha256"]:raise ValueError("Checksum")
        rows=json.loads((out/t["artifacts"]["cells"]["file"]).read_text(encoding="utf8"))
        if len(rows)!=t["cells"] or sum(r["value"] is not None for r in rows)!=t["numericCells"]:raise ValueError("Cell counts")
        for r in rows:
            c=r["codes"]
            if c.get("Region",next((v for k,v in c.items() if k.startswith("KOKkommuneregion")),None))!="4224" or c.get("Tid")!="2025":raise ValueError("Cell boundary")
    if m["errors"] or set(t["table"] for t in m["tables"])!=set(tables):raise SystemExit("Partial import; retain valid artifacts")
def extract(out,plan):
    tables=load_plan(plan)
    try:run(out,tables)
    except SystemExit:pass
    verify(out,tables)
if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--output",type=Path,required=True)
    p.add_argument("--plan",type=Path,default=Path(__file__).resolve().parents[1]/"docs/REGJERING-ASERAL-ARBEIDSKILDEPLAN-R720.json")
    a=p.parse_args();extract(a.output,a.plan)
