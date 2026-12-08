"""R10.2: bounded public municipal reference import."""
import argparse
import json
from pathlib import Path
from paradis_ssb_services import run, REGION, YEAR

def load_targets(path):
    p = json.loads(path.read_text(encoding="utf-8"))
    if p.get("region") != REGION or p.get("year") != YEAR or p.get("actualWorkMinutes", "missing") is not None:
        raise ValueError("Invalid reference plan")
    targets = p["targets"]
    if len(targets) != 6 or any(t.get("status") != "source-identified-not-extracted" or t.get("actualWorkMinutes", "missing") is not None or not isinstance(t.get("table"), str) or not t["table"].isdigit() or len(t["table"]) != 5 for t in targets):
        raise ValueError("Invalid targets")
    tables = tuple(t["table"] for t in targets)
    if len(set(tables)) != len(tables):
        raise ValueError("Duplicate table")
    return tables

if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--output", type=Path, required=True)
    p.add_argument("--plan", type=Path, default=Path(__file__).resolve().parents[1] / "docs/REGJERING-EMPIRISK-KILDEPLAN-R102.json")
    a = p.parse_args()
    run(a.output, load_targets(a.plan))
