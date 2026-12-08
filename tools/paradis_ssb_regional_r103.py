"""County references remain separate from municipal measurements."""
import argparse
import json
import math
from pathlib import Path
from paradis_ssb_services import run, MAX_CELLS

REGION, YEAR = "42", "2025"
TABLES = ("06670", "12274", "11900", "14824")
TOTALS = {"i alt", "totalt", "begge kjønn", "alle aldre", "alle aldersgrupper", "alle diagnoser", "alle aktører"}

def query_agder(meta):
    variables = meta["variables"]
    codes = [v["code"] for v in variables]
    if len(codes) != len(set(codes)) or not {"Tid", "ContentsCode"} <= set(codes):
        raise ValueError("Unexpected dimensions: " + ", ".join(codes))
    candidates = []
    for v in variables:
        vals, labels = v["values"], v["valueTexts"]
        if not vals or len(vals) != len(set(vals)) or len(vals) != len(labels):
            raise ValueError("Invalid metadata categories")
        for code, label in zip(vals, labels):
            name = label.strip().casefold()
            if (code == "42" and name in {"agder", "agder (2020-)", "agder (2020–)"}) or (code == "4200" and v["code"] == "KOKfylkesregion0000" and name in {"agder fylkeskommune", "agder", "4200 agder fylkeskommune"}):
                candidates.append((v["code"], code))
    if len(candidates) != 1:
        raise ValueError("Agder not uniquely identified: " + ", ".join(codes))
    selected = {}
    for v in variables:
        k, vals, labels = v["code"], v["values"], v["valueTexts"]
        if k == candidates[0][0]:
            selected[k] = [candidates[0][1]]
        elif k == "Tid":
            if YEAR not in vals:
                raise ValueError("Requested year unavailable")
            selected[k] = [YEAR]
        elif k == "ContentsCode":
            selected[k] = vals
        else:
            totals = [x for x, label in zip(vals, labels) if label.strip().casefold() in TOTALS]
            selected[k] = totals if len(totals) == 1 else vals
    if math.prod(map(len, selected.values())) > MAX_CELLS:
        raise ValueError("Query exceeds cell limit")
    return {"query": [{"code": k, "selection": {"filter": "item", "values": vals}} for k, vals in selected.items()], "response": {"format": "json-stat2"}}

def load_plan(path):
    p = json.loads(path.read_text(encoding="utf-8"))
    if (p.get("region"), p.get("year"), p.get("scope")) != (REGION, YEAR, "county-context-not-local-allocation"):
        raise ValueError("Invalid scope")
    if p.get("actualWorkMinutes", "missing") is not None or p.get("localShare", "missing") is not None:
        raise ValueError("No inferred allocation")
    targets = p["targets"]
    if tuple(t["table"] for t in targets) != TABLES or any(t.get("actualWorkMinutes", "missing") is not None or t.get("localShare", "missing") is not None for t in targets):
        raise ValueError("Invalid source plan")
    return TABLES

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--plan", type=Path, default=Path(__file__).resolve().parents[1] / "docs/REGJERING-REGIONAL-KILDEPLAN-R103.json")
    args = parser.parse_args()
    run(args.output, load_plan(args.plan), query_builder=query_agder, region=REGION, year=YEAR)
