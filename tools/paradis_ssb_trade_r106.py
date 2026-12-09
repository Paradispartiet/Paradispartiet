"""Import matched trade groups, without inferring physical supply or local allocation."""
import argparse
import json
from pathlib import Path
from paradis_ssb_services import run

YEAR = "2025"
TABLE = "08819"
GROUP_COUNT = 49

def load_plan(path):
    p = json.loads(path.read_text(encoding="utf-8"))
    if (p.get("region"), p.get("year"), p.get("scope"), p.get("table"), p.get("measure"), p.get("directions")) != ("NO", YEAR, "national-trade-value-context", TABLE, "Verdi", ["1", "2"]):
        raise ValueError("Invalid trade scope")
    if any(p.get(k, "missing") is not None for k in ("actualWorkMinutes", "localShare", "physicalSupply")):
        raise ValueError("No inferred allocation")
    groups = p["groups"]
    codes = [g["code"] for g in groups]
    if len(codes) != GROUP_COUNT or len(set(codes)) != GROUP_COUNT or "-" not in codes:
        raise ValueError("Invalid group selection")
    if any(not isinstance(g["code"], str) or not isinstance(g["label"], str) or not g["label"].strip() for g in groups):
        raise ValueError("Invalid group label")
    return p

def query_trade(meta, plan):
    variables = meta["variables"]
    codes = [v["code"] for v in variables]
    if len(codes) != 4 or set(codes) != {"ImpEks", "SITC", "ContentsCode", "Tid"}:
        raise ValueError("Unexpected dimensions: " + ", ".join(codes))
    selections = {"ImpEks": ["1", "2"], "SITC": [g["code"] for g in plan["groups"]], "ContentsCode": ["Verdi"], "Tid": [YEAR]}
    expected = {g["code"]: g["label"] for g in plan["groups"]}
    for v in variables:
        key, vals, labels = v["code"], v["values"], v["valueTexts"]
        if len(vals) != len(labels) or len(vals) != len(set(vals)) or any(x not in vals for x in selections[key]):
            raise ValueError("Invalid selection: " + key)
        label = dict(zip(vals, labels))
        if key == "ImpEks" and (label["1"].strip().casefold(), label["2"].strip().casefold()) != ("import", "eksport"):
            raise ValueError("Unexpected direction labels")
        if key == "SITC" and any(label[c] != expected[c] for c in expected):
            raise ValueError("Trade group labels changed")
    return {"query": [{"code": k, "selection": {"filter": "item", "values": selections[k]}} for k in codes], "response": {"format": "json-stat2"}}

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--plan", type=Path, default=Path(__file__).resolve().parents[1] / "docs/REGJERING-FORSYNINGSHANDEL-KILDEPLAN-R106.json")
    args = parser.parse_args()
    plan = load_plan(args.plan)
    run(args.output, (TABLE,), query_builder=lambda meta: query_trade(meta, plan), region="NO", year=YEAR)
