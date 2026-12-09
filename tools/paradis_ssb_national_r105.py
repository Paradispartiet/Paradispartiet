"""National statistical context; never allocate national values to a municipality."""
import argparse
import json
import math
from pathlib import Path
from datetime import datetime, timezone
from paradis_ssb_services import fetch, validate, cell_records, sha, MAX_CELLS, BASE

TABLES = ("07345", "08819", "14669")
YEAR = "2025"

def query_national(meta):
    variables = meta["variables"]
    codes = [v["code"] for v in variables]
    if len(codes) != len(set(codes)) or not {"Tid", "ContentsCode"} <= set(codes):
        raise ValueError("Unexpected dimensions: " + ", ".join(codes))
    selected = {}
    for v in variables:
        key, vals, labels = v["code"], v["values"], v["valueTexts"]
        if not vals or len(vals) != len(set(vals)) or len(vals) != len(labels):
            raise ValueError("Invalid metadata categories")
        if key == "Tid":
            if YEAR not in vals:
                raise ValueError("Requested year unavailable")
            selected[key] = [YEAR]
        elif any(token in key.casefold() for token in ("region", "kommune", "fylke", "land", "country")):
            raise ValueError("Unexpected geographical dimension: " + key)
        else:
            selected[key] = vals
    if math.prod(map(len, selected.values())) > MAX_CELLS:
        raise ValueError("Query exceeds cell limit")
    return {"query": [{"code": k, "selection": {"filter": "item", "values": vals}} for k, vals in selected.items()], "response": {"format": "json-stat2"}}

def load_plan(path):
    p = json.loads(path.read_text(encoding="utf-8"))
    if (p.get("region"), p.get("year"), p.get("scope")) != ("NO", YEAR, "national-context-not-local-allocation"):
        raise ValueError("Invalid scope")
    if p.get("actualWorkMinutes", "missing") is not None or p.get("localShare", "missing") is not None:
        raise ValueError("No inferred allocation")
    targets = p["targets"]
    if tuple(t["table"] for t in targets) != TABLES or any(t.get("actualWorkMinutes", "missing") is not None or t.get("localShare", "missing") is not None for t in targets):
        raise ValueError("Invalid source plan")
    return TABLES

def run(out, tables):
    out.mkdir(parents=True, exist_ok=True)
    manifest = {"version":1,"source":"SSB Statistikkbanken PxWebApi v1","region":"NO","year":YEAR,"scope":"national-context-not-local-allocation","retrievedAtUtc":datetime.now(timezone.utc).isoformat(),"tables":[],"errors":[],"actualWorkMinutes":None,"localShare":None}
    for table in tables:
        url = BASE + table + "/"
        try:
            raw_meta = fetch(url)
            (out / (table + "-metadata.json")).write_bytes(raw_meta)
            meta = json.loads(raw_meta)
            query = query_national(meta)
            raw_query = json.dumps(query, ensure_ascii=False, indent=2).encode("utf-8")
            (out / (table + "-query.json")).write_bytes(raw_query)
            raw_data = fetch(url, raw_query)
            raw_path = out / (table + "-data-unvalidated.json")
            raw_path.write_bytes(raw_data)
            dataset = json.loads(raw_data)
            stats = validate(dataset, query)
            rows = list(cell_records(dataset, query))
            raw_cells = json.dumps(rows, ensure_ascii=False, indent=2).encode("utf-8")
            artifacts = {}
            for kind, raw in (("metadata",raw_meta),("query",raw_query),("data",raw_data),("cells",raw_cells)):
                file = table + "-" + kind + ".json"
                (out / file).write_bytes(raw)
                artifacts[kind] = {"file":file,"sha256":sha(raw)}
            raw_path.unlink()
            manifest["tables"].append({"table":table,"url":url,"title":meta["title"],**stats,"artifacts":artifacts})
            print(table, stats, flush=True)
            print("TABLE",table,meta["title"],"DATA_SHA256",sha(raw_data),flush=True)
            # Bounded logging; full selected extract remains in the artifact.
            numeric = [r for r in rows if r["value"] is not None]
            for r in numeric[:250]:
                print("CELL",table,json.dumps(r,ensure_ascii=False,separators=(",",":")),flush=True)
        except Exception as exc:
            manifest["errors"].append({"table":table,"error":str(exc)})
            print(table,"ERROR",str(exc),flush=True)
    (out / "manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    if manifest["errors"]:
        raise SystemExit("Incomplete national import; valid partial extracts preserved")

if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--output",type=Path,required=True)
    p.add_argument("--plan",type=Path,default=Path(__file__).resolve().parents[1]/"docs/REGJERING-NASJONAL-KILDEPLAN-R105.json")
    a=p.parse_args()
    run(a.output,load_plan(a.plan))
