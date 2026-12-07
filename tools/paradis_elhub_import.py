"""Aggregate public Elhub municipal hourly CSV, without storing hourly series."""
import argparse
import csv
import hashlib
import json
import subprocess
import tempfile
from datetime import datetime, timedelta, timezone
from decimal import Decimal, InvalidOperation
from pathlib import Path
from zoneinfo import ZoneInfo

DATASET = "consumption_per_group_municipality_hour"
GROUPS = {"PRIVAT": "private", "INDUSTRI": "industry", "FORRETNING": "business", "NÆRING": "business", "FORRETNING/NÆRING": "business"}
REQUIRED = {"STARTTID", "SLUTTID", "KOMMUNE", "KOMMUNENUMMER", "FORBRUKSGRUPPE", "VOLUM_KWH", "ANTALL_MÅLEPUNKT"}
OSLO = ZoneInfo("Europe/Oslo")

def month_bounds(year, month):
    start = datetime(year, month, 1, tzinfo=OSLO)
    end = datetime(year + (month == 12), month % 12 + 1, 1, tzinfo=OSLO)
    return start.astimezone(timezone.utc), end.astimezone(timezone.utc)

def timestamp(raw):
    t = datetime.fromisoformat(raw)
    if t.tzinfo is None or t.utcoffset() is None:
        raise ValueError("timestamp without offset")
    if t.astimezone(OSLO).utcoffset() != t.utcoffset():
        raise ValueError("timestamp offset not Norwegian local time")
    return t.astimezone(timezone.utc)

def aggregate(stream, start, end):
    reader = csv.DictReader(stream, delimiter=";")
    if not REQUIRED.issubset(set(reader.fieldnames or [])):
        raise ValueError("unexpected Elhub CSV schema")
    groups = {g: {} for g in set(GROUPS.values())}
    for row in reader:
        if row["KOMMUNENUMMER"] != "4224":
            continue
        group = GROUPS.get(row["FORBRUKSGRUPPE"].strip().upper())
        if not group:
            raise ValueError("unknown consumption group")
        t, stop = timestamp(row["STARTTID"]), timestamp(row["SLUTTID"])
        if not start <= t < end or stop - t != timedelta(hours=1) or t.minute or t.second or t.microsecond:
            raise ValueError("unexpected hourly interval")
        if t in groups[group]:
            raise ValueError("duplicate hour/group")
        try:
            amount = Decimal(row["VOLUM_KWH"].replace(",", "."))
        except (InvalidOperation, AttributeError):
            raise ValueError("missing or invalid volume") from None
        if not amount.is_finite() or amount < 0:
            raise ValueError("invalid volume")
        count = row["ANTALL_MÅLEPUNKT"]
        if not count.isdigit() or (int(count) == 0 and amount != 0):
            raise ValueError("invalid meter count")
        groups[group][t] = amount
    expected = int((end-start).total_seconds() // 3600)
    missing = {g: expected-len(values) for g, values in groups.items()}
    if any(missing.values()):
        raise ValueError(f"incomplete month; missing hours by group: {missing}")
    return {g: sum(values.values(), Decimal(0)) for g, values in sorted(groups.items())}, expected

def source_url(year, month):
    return f"https://data.elhub.no/download/{DATASET}/{year}/{DATASET}-all-no-{year}-{month:02d}-00.csv"

def sha256(path):
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024*1024), b""):
            h.update(chunk)
    return h.hexdigest()

def run(year, local_dir=None):
    totals = {g: Decimal(0) for g in set(GROUPS.values())}
    months = []
    with tempfile.TemporaryDirectory() as temp:
        for month in range(1, 13):
            url = source_url(year, month)
            path = Path(local_dir or temp) / f"{DATASET}-all-no-{year}-{month:02d}-00.csv"
            if local_dir is None:
                subprocess.run(["curl", "--fail", "--silent", "--show-error", "--location", "--compressed", "--retry", "1", "--max-time", "180", "--output", str(path), url], check=True)
            with path.open(encoding="utf-8-sig", newline="") as stream:
                values, hours = aggregate(stream, *month_bounds(year, month))
            for group, amount in values.items():
                totals[group] += amount
            months.append({"month":month,"source":url,"sha256DecodedCsv":sha256(path),"hoursPerGroup":hours,"annualContributionKWh":{k:str(v) for k,v in values.items()}})
            if local_dir is None:
                path.unlink()
            print(f"Month {month:02d}: {hours} hours/group validated", flush=True)
    return {"version":1,"source":"Elhub, CC BY 4.0","dataset":DATASET,"geography":"4224 Åseral","year":year,"retrievedAtUtc":datetime.now(timezone.utc).isoformat(),"mode":"download" if local_dir is None else "local CSV","completeMonths":12,"hoursPerGroup":sum(m["hoursPerGroup"] for m in months),"groupsKWh":{k:str(v) for k,v in sorted(totals.items())},"totalKWh":str(sum(totals.values(),Decimal(0))),"months":months,"notes":["Private includes households and cabins; industry includes primary and secondary sectors.","Metered consumption is not local generation, available capacity or all energy use.","No automatic import into simulator; review source and coverage first."]}

if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--year",type=int,default=2025,choices=[2025])
    parser.add_argument("--local-dir")
    parser.add_argument("--output",required=True)
    args=parser.parse_args()
    result=run(args.year,args.local_dir)
    Path(args.output).write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
