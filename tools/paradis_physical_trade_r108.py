"""R10.8: reproduce national HS4 trade mass from SSB's country-level CSV."""
import argparse
import csv
import io
import json
import re
import zipfile
from collections import defaultdict
from pathlib import Path
from urllib.request import Request,urlopen
from paradis_ssb_services import sha,fetch

YEAR="2025"
FIELDS=("aargang","impeks","varenr_aar","obland","vnr_m2","m1_sum","m2_sum","v_sum")
KG_CODES=set("1CFGKLMPSUV")
KLASS_URL="https://data.ssb.no/api/klass/v1/classifications/100/codesAt.json?date=2025-12-31"
MAX_ZIP=60_000_000
MAX_CSV=200_000_000
PREFIXES=("1001","1003","1004","0701","0302","0303","0304","0201","0202","0203","0207")
URL="https://www.ssb.no/utenriksokonomi/utenrikshandel/artikler/import-og-eksport-alle-land-og-varenummer/_/attachment/download/02f09472-4735-42e5-8c04-f828f02d5e0c%3A8bbf8a22cf5a3cba3e0068cad723ff05dcbe3ac4/Tabell_08801_2025.zip"

def load_plan(path):
    p=json.loads(path.read_text(encoding="utf-8"))
    if (p.get("year"),p.get("region"),p.get("scope"),p.get("downloadUrl"))!=(YEAR,"NO","national-hs-trade-mass-reference",URL):
        raise ValueError("Invalid source scope")
    if tuple(g["prefix"] for g in p["groups"])!=PREFIXES:
        raise ValueError("Unexpected product groups")
    if any(p.get(k,"missing") is not None for k in ("actualWorkMinutes","localShare","selfSufficiency")):
        raise ValueError("No inferred local supply")
    return p

def parse_csv(stream):
    reader=csv.DictReader(stream,delimiter=";")
    if reader.fieldnames is None or tuple(s.strip().lower() for s in reader.fieldnames)!=FIELDS:
        raise ValueError("Unexpected CSV header: "+str(reader.fieldnames))
    reader.fieldnames=list(FIELDS)
    seen=set()
    sums=defaultdict(int)
    counts=defaultdict(int)
    missing=defaultdict(int)
    selected=[]
    for row in reader:
        if None in row or any(v is None for v in row.values()):
            raise ValueError("Invalid CSV row")
        raw_code=row["varenr_aar"].strip()
        if raw_code[:4] not in PREFIXES:
            continue
        match=re.fullmatch(r"(\d{8})(?:_(\d{4}))?",raw_code)
        if not match:
            raise ValueError("Invalid commodity identifier: "+raw_code)
        code,vintage=match.groups()
        if vintage is not None and not 1988<=int(vintage)<=int(YEAR):
            raise ValueError("Invalid commodity vintage: "+raw_code)
        if code[:4] not in PREFIXES:
            continue
        direction=row["impeks"].strip()
        country=row["obland"].strip()
        unit=row["vnr_m2"].strip()
        if row["aargang"].strip()!=YEAR or direction not in {"1","2"} or not re.fullmatch(r"\d{8}",code) or not re.fullmatch(r"[A-Z]{2}",country):
            raise ValueError("Invalid selected coordinates: "+str((code,direction,country)))
        key=(direction,code,country)
        if key in seen:
            raise ValueError("Duplicate source row: "+str(key))
        seen.add(key)
        group=(code[:4],direction)
        if unit not in KG_CODES:
            raise ValueError("Selected commodity lacks kg measure: "+str(key))
        val=row["m1_sum"].strip()
        counts[group]+=1
        if val in {"",".",":",".."}:
            missing[group]+=1
            kg=None
        elif re.fullmatch(r"\d+",val):
            kg=int(val)
            sums[group]+=kg
        else:
            raise ValueError("Invalid kg value: "+val)
        selected.append({"year":YEAR,"direction":direction,"hs8":code,"sourceCommodityId":raw_code,"commodityVintage":vintage,"country":country,"unitCode":unit,"kg":kg,"sourceRow":reader.line_num})
    result=[]
    for prefix in PREFIXES:
        for direction in ("1","2"):
            key=(prefix,direction)
            result.append({"hs4":prefix,"direction":direction,"unit":"kg","value":sums[key] if counts[key] and not missing[key] else None,"sourceRows":counts[key],"missingRows":missing[key],"status":"complete-selected-rows" if counts[key] and not missing[key] else "incomplete-or-absent","actualWorkMinutes":None,"localShare":None,"selfSufficiency":None})
    return selected,result

def extract(raw):
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        members=[i for i in z.infolist() if not i.is_dir() and i.filename.lower().endswith(".csv")]
        if len(members)!=1 or members[0].file_size>MAX_CSV:
            raise ValueError("Unexpected CSV archive")
        data=z.read(members[0])
        try:
            text=data.decode("utf-8-sig")
        except UnicodeDecodeError:
            text=data.decode("cp1252")
        selected,groups=parse_csv(io.StringIO(text,newline=""))
        return selected,groups,sha(data),members[0].filename

def audit_countries(rows, payload):
    data=json.loads(payload)
    codes=data["codes"]
    if not isinstance(codes,list) or not codes or len({c["code"] for c in codes})!=len(codes):
        raise ValueError("Invalid KLASS codes")
    if any(str(c.get("level"))!="1" or c.get("parentCode") not in (None,"") for c in codes):
        raise ValueError("Unexpected KLASS hierarchy")
    names={c["code"]:c["name"] for c in codes}
    used=sorted({r["country"] for r in rows})
    unknown=[c for c in used if c not in names]
    if unknown:
        raise ValueError("Country codes outside KLASS 100: "+str(unknown))
    return {"classification":100,"date":"2025-12-31","codes":{c:names[c] for c in used},"count":len(used),"sha256":sha(payload)}

def run(out,plan):
    out.mkdir(parents=True,exist_ok=True)
    with urlopen(Request(URL,headers={"User-Agent":"Paradispartiet-research/1.0"}),timeout=90) as response:
        raw=response.read(MAX_ZIP+1)
    if len(raw)>MAX_ZIP:
        raise ValueError("Archive exceeds limit")
    (out/"source.zip").write_bytes(raw)
    rows,groups,csv_hash,member=extract(raw)
    klass=fetch(KLASS_URL)
    (out/"klass-100.json").write_bytes(klass)
    audit=audit_countries(rows,klass)
    print("COUNTRY_AUDIT",json.dumps(audit,ensure_ascii=False),flush=True)
    manifest={"countryAudit":audit,"version":1,"source":plan["source"],"downloadUrl":URL,"year":YEAR,"region":"NO","scope":plan["scope"],"sourceStatus":plan["sourceStatus"],"archiveSha256":sha(raw),"csvSha256":csv_hash,"csvMember":member,"selectedRows":len(rows),"groups":len(groups),"numericGroups":sum(g["value"] is not None for g in groups),"actualWorkMinutes":None,"localShare":None,"selfSufficiency":None}
    for name,data in (("selected-rows",rows),("group-values",groups),("manifest",manifest)):
        (out/(name+".json")).write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("MANIFEST",json.dumps(manifest,ensure_ascii=False),flush=True)
    for g in groups:
        print("GROUP",json.dumps(g,ensure_ascii=False,separators=(",",":")),flush=True)

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--output",type=Path,required=True)
    p.add_argument("--plan",type=Path,default=Path(__file__).resolve().parents[1]/"docs/REGJERING-FYSISK-HANDEL-KILDEPLAN-R108.json")
    a=p.parse_args()
    run(a.output,load_plan(a.plan))
