"""Fetch bounded public municipal aggregates from SSB. No conversion to actual work hours."""
import argparse
import hashlib
import itertools
import json
import math
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen

TABLES = ("11974", "11981", "12267", "12436", "12216", "14533", "14534", "12003")
REGION, YEAR = "4224", "2025"
BASE = "https://data.ssb.no/api/v0/no/table/"
MAX_BYTES = 10_000_000
MAX_CELLS = 20000

def fetch(url, payload=None):
    req = Request(url, data=payload, headers={"Accept": "application/json", "Content-Type": "application/json", "User-Agent": "Paradispartiet-research/1.0"})
    with urlopen(req, timeout=60) as response:
        raw = response.read(MAX_BYTES + 1)
    if len(raw) > MAX_BYTES:
        raise ValueError("Response exceeds limit")
    return raw

def query_for(meta):
    variables = meta["variables"]
    codes = [v["code"] for v in variables]
    regions = [c for c in codes if c == "Region" or c.startswith("KOKkommuneregion")]
    if len(codes) != len(set(codes)) or len(regions) != 1 or "Tid" not in codes or "ContentsCode" not in codes:
        raise ValueError("Unexpected dimensions: " + ", ".join(codes))
    region_code = regions[0]
    selected = {}
    for v in variables:
        code, values = v["code"], v["values"]
        if not values or len(set(values)) != len(values) or len(values) != len(v["valueTexts"]):
            raise ValueError("Invalid metadata categories")
        if code == region_code:
            if REGION not in values or "åseral" not in v["valueTexts"][values.index(REGION)].casefold():
                raise ValueError("Åseral region not identified")
            selected[code] = [REGION]
        elif code == "Tid":
            if YEAR not in values:
                raise ValueError("Requested year unavailable")
            selected[code] = [YEAR]
        else:
            selected[code] = values
    if math.prod(map(len, selected.values())) > MAX_CELLS:
        raise ValueError("Query exceeds cell limit")
    return {"query": [{"code": k, "selection": {"filter": "item", "values": v}} for k,v in selected.items()], "response": {"format": "json-stat2"}}

def validate(dataset, query):
    selected = {v["code"]: v["selection"]["values"] for v in query["query"]}
    ids, sizes = dataset["id"], dataset["size"]
    if dataset.get("class") != "dataset" or len(ids) != len(set(ids)) or set(ids) != set(selected) or len(ids) != len(sizes):
        raise ValueError("Unexpected response dimensions")
    for code, size in zip(ids, sizes):
        category = dataset["dimension"][code]["category"]
        ix = category["index"]
        order = sorted(ix, key=ix.get) if isinstance(ix, dict) else ix
        if len(order) != size or len(set(order)) != size or set(order) != set(selected[code]):
            raise ValueError("Response categories do not match query: " + code)
        if not isinstance(category.get("label"), dict) or set(category["label"]) != set(order):
            raise ValueError("Missing category labels: " + code)
    cells = math.prod(sizes)
    if not 0 < cells <= MAX_CELLS:
        raise ValueError("Invalid response size")
    values = dataset["value"]
    if isinstance(values, list):
        if len(values) != cells:
            raise ValueError("Value count mismatch")
        vals = values
    elif isinstance(values, dict):
        if any(not k.isdigit() or not 0 <= int(k) < cells for k in values):
            raise ValueError("Invalid sparse indices")
        vals = list(values.values())
    else:
        raise ValueError("Unexpected values")
    if any(v is not None and (type(v) not in (int, float) or not math.isfinite(v)) for v in vals):
        raise ValueError("Non-numeric cell")
    return {"cells": cells, "numericCells": sum(v is not None for v in vals), "missingCells": cells - sum(v is not None for v in vals), "dimensions": ids}

def cell_records(dataset, query, *, measure_dimension="ContentsCode"):
    """Keep category codes, labels, units and original missing-value status per cell."""
    validate(dataset, query)
    ids = dataset["id"]
    cats = {code: dataset["dimension"][code]["category"] for code in ids}
    orders = []
    for code in ids:
        ix = cats[code]["index"]
        if isinstance(ix, dict) and sorted(ix.values()) != list(range(len(ix))):
            raise ValueError("Invalid category positions: " + code)
        orders.append(sorted(ix, key=ix.get) if isinstance(ix, dict) else ix)
    values, statuses = dataset["value"], dataset.get("status", {})
    def at(source, i):
        if isinstance(source, list):
            return source[i] if i < len(source) else None
        if isinstance(source, dict):
            return source.get(str(i))
        return source if isinstance(source, str) else None
    for i, coordinates in enumerate(itertools.product(*orders)):
        dimensions = dict(zip(ids, coordinates))
        measure = dimensions[measure_dimension]
        yield {"index": i, "codes": dimensions,
               "labels": {code: cats[code]["label"][key] for code, key in dimensions.items()},
               "unit": cats[measure_dimension].get("unit", {}).get(measure),
               "value": at(values, i), "status": at(statuses, i)}

def sha(raw):
    return hashlib.sha256(raw).hexdigest()

def run(out, tables=TABLES, *, query_builder=query_for, region=REGION, year=YEAR):
    out.mkdir(parents=True, exist_ok=True)
    manifest = {"version": 1, "source": "SSB Statistikkbanken PxWebApi v1", "region": region, "year": year, "retrievedAtUtc": datetime.now(timezone.utc).isoformat(), "tables": [], "errors": [], "actualWorkMinutes": None}
    for table in tables:
        url = BASE + table + "/"
        try:
            raw_meta = fetch(url)
            (out / (table + "-metadata.json")).write_bytes(raw_meta)
            meta = json.loads(raw_meta)
            query = query_builder(meta)
            raw_query = json.dumps(query, ensure_ascii=False, indent=2).encode("utf-8")
            (out / (table + "-query.json")).write_bytes(raw_query)
            raw_data = fetch(url, raw_query)
            (out / (table + "-data-unvalidated.json")).write_bytes(raw_data)
            dataset = json.loads(raw_data)
            stats = validate(dataset, query)
            records = list(cell_records(dataset, query))
            raw_cells = json.dumps(records, ensure_ascii=False, indent=2).encode("utf-8")
            (out / (table + "-data-unvalidated.json")).unlink()
            artifacts = {}
            for kind, raw in (("metadata", raw_meta), ("query", raw_query), ("data", raw_data), ("cells", raw_cells)):
                filename = table + "-" + kind + ".json"
                (out / filename).write_bytes(raw)
                artifacts[kind] = {"file": filename, "sha256": sha(raw)}
            manifest["tables"].append({"table": table, "url": url, "title": meta["title"], **stats, "artifacts": artifacts})
            print(table, stats, flush=True)
            print("TABLE", table, meta["title"], "DATA_SHA256", sha(raw_data), flush=True)
            for record in records:
                if record["value"] is not None:
                    print("CELL", table, json.dumps(record, ensure_ascii=False, separators=(",", ":")), flush=True)
        except Exception as exc:
            manifest["errors"].append({"table": table, "error": str(exc)})
            print(table, "ERROR", str(exc), flush=True)
    (out / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if manifest["errors"]:
        raise SystemExit("Incomplete SSB import; inspect manifest and valid partial extracts")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, required=True)
    run(parser.parse_args().output)
