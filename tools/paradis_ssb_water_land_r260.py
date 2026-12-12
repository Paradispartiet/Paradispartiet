"""R26: bounded public SSB extraction; no automatic capacity inference."""
import argparse
import json
from pathlib import Path
from paradis_ssb_services import run, query_for, REGION, YEAR, sha

ROOT = Path(__file__).resolve().parents[1]
TABLES = ("11787", "11786", "13143", "13144", "11793", "09594")

def load_plan(path):
    p = json.loads(path.read_text(encoding="utf-8"))
    if p.get("region") != REGION or p.get("year") != YEAR or p.get("status") != "source-plan-not-extracted" or p.get("actualWorkMinutes", "missing") is not None:
        raise ValueError("Invalid plan")
    if tuple(t["table"] for t in p["targets"]) != TABLES:
        raise ValueError("Unexpected tables")
    return p

def key(table, row):
    if not isinstance(row.get("codes"), dict) or not row["codes"]:
        raise ValueError("Missing cell codes")
    return (table, tuple(sorted(row["codes"].items())))

def compare(rows, previous):
    old = {}
    for r in previous:
        k = key(r["table"], r)
        if k in old:
            raise ValueError("Duplicate previous cell")
        old[k] = r
    seen, duplicates, conflicts, new = set(), [], [], []
    for r in rows:
        k = key(r["table"], r)
        if k in seen:
            raise ValueError("Duplicate imported cell")
        seen.add(k)
        if k not in old:
            new.append(r)
        else:
            a = old[k]
            if (a["value"], a.get("unit"), a.get("status")) == (r["value"], r.get("unit"), r.get("status")):
                duplicates.append({"table":r["table"], "codes":r["codes"]})
            else:
                conflicts.append({"table":r["table"],"codes":r["codes"],"previous":a,"incoming":r})
    return {"new":new,"duplicates":duplicates,"conflicts":conflicts}

def collect(out, previous):
    manifest = json.loads((out/"manifest.json").read_text(encoding="utf-8"))
    rows = []
    for t in manifest["tables"]:
        f = t["artifacts"]["cells"]
        raw = (out/f["file"]).read_bytes()
        if sha(raw) != f["sha256"]:
            raise ValueError("Cell digest mismatch")
        cells = json.loads(raw)
        if len(cells) != t["cells"]:
            raise ValueError("Cell count mismatch")
        for r in cells:
            codes = r["codes"]
            region = [v for k,v in codes.items() if k == "Region" or k.startswith("KOKkommuneregion")]
            if region != [REGION] or codes.get("Tid") != YEAR:
                raise ValueError("Wrong geography or period")
            rows.append({"table":t["table"], **r})
    audit = compare(rows, previous)
    result = {"version":1,"status":"candidate-import-review-required","region":REGION,"year":YEAR,
              "tables":manifest["tables"],"errors":manifest["errors"],"rows":audit["new"],
              "counts":{"extracted":len(rows),"new":len(audit["new"]),"numeric":sum(r["value"] is not None for r in audit["new"]),
                        "missing":sum(r["value"] is None for r in audit["new"]),"duplicates":len(audit["duplicates"]),"conflicts":len(audit["conflicts"])},
              "duplicates":audit["duplicates"],"conflicts":audit["conflicts"],"actualWorkMinutes":None,"physicalSupply":None,"selfSufficiency":None}
    (out/"candidate-register.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("R26 AUDIT",json.dumps(result["counts"]),flush=True)
    if manifest["errors"] or audit["conflicts"] or set(t["table"] for t in manifest["tables"]) != set(TABLES):
        raise SystemExit("Incomplete import or changed previous cells; review artifact")

def main(out):
    load_plan(ROOT/"docs/REGJERING-ASERAL-VANN-AREAL-KILDEPLAN-R260.json")
    previous=[]
    for name in ("REGJERING-ASERAL-EMPIRISKE-REFERANSER-R101.json","REGJERING-ASERAL-EMPIRISKE-REFERANSER-R102.json"):
        previous.extend(json.loads((ROOT/"docs"/name).read_text(encoding="utf-8"))["rows"])
    try:
        run(out,TABLES)
    except SystemExit:
        pass
    collect(out,previous)

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--output",type=Path,required=True)
    main(p.parse_args().output)
