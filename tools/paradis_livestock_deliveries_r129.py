"""Aggregate public delivery datasets, never export enterprise identifiers."""
import argparse,csv,hashlib,io,json,re,unicodedata
from decimal import Decimal,InvalidOperation
from pathlib import Path
from urllib.request import urlopen
ROOT=Path(__file__).resolve().parents[1]
def normalize(s):
    s=s.strip().casefold().replace("æ","ae").replace("ø","o").replace("å","aa")
    return "".join(c for c in unicodedata.normalize("NFKD",s) if not unicodedata.combining(c))
ALIASES={"raane_kg":"raane_kg","gaas_kg":"gaas_kg","hest_foll_kg":"hest_foll_kg","hons_kg":"hons_kg","vaer_kg":"vaer_kg"}
def git_hash(raw):
    return hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\0"+raw).hexdigest()
def parse_number(value):
    if value is None or not value.strip():return None
    s=value.strip().replace(",",".")
    if not re.fullmatch(r"[0-9]+(?:\.[0-9]+)?",s):raise ValueError("Invalid numeric delivery cell")
    n=Decimal(s)
    if not n.is_finite() or n<0:raise ValueError("Invalid delivery quantity")
    return n
def parse(raw,fields,region):
    expected={"orgnr","navn","komnr",*fields}
    candidates=[]
    for enc in ("utf-8-sig","cp1252","iso-8859-1"):
        try:text=raw.decode(enc)
        except UnicodeDecodeError:continue
        for sep in (";",",","\t"):
            records=csv.reader(io.StringIO(text,newline=""),delimiter=sep,strict=True)
            try:header=[normalize(x) for x in next(records)]
            except (StopIteration,csv.Error):continue
            if len(header)==len(expected) and set(header)==expected:
                candidates.append((enc,sep,header,text))
        if candidates:break
    if len(candidates)!=1:raise ValueError("Unrecognized or ambiguous CSV header")
    enc,sep,header,text=candidates[0]
    records=csv.reader(io.StringIO(text,newline=""),delimiter=sep,strict=True);next(records)
    totals={k:Decimal(0) for k in fields};counts={k:{"numeric":0,"blank":0,"zero":0} for k in fields}
    seen=set();all_rows=0;local_rows=0;region_missing=0
    for row in records:
        if not row or all(not v.strip() for v in row):continue
        all_rows+=1
        if len(row)!=len(header):raise ValueError("Unexpected column count at data row "+str(all_rows))
        r=dict(zip(header,row))
        if not re.fullmatch(r"[0-9]{9}",r["orgnr"].strip()):raise ValueError("Invalid identifier at data row "+str(all_rows))
        code=r["komnr"].strip()
        if not code:region_missing+=1;continue
        if not re.fullmatch(r"[0-9]{3,4}",code):raise ValueError("Invalid municipality code")
        if code.zfill(4)!=region:continue
        org=r["orgnr"].strip()
        if org in seen:raise ValueError("Duplicate enterprise row in selected municipality")
        seen.add(org);local_rows+=1
        for k in fields:
            n=parse_number(r[k])
            if n is None:counts[k]["blank"]+=1;continue
            totals[k]+=n;counts[k]["numeric"]+=1;counts[k]["zero"]+=int(n==0)
    if not local_rows:raise ValueError("No rows in selected municipality; not a zero total")
    return {"encoding":enc,"delimiter":sep,"allRows":all_rows,"localRows":local_rows,"unassignedRegionRows":region_missing,"fields":[{"field":k,"reportedSum":str(totals[k]) if counts[k]["numeric"] else None,**counts[k],"completeReportedSum":str(totals[k]) if counts[k]["blank"]==0 and counts[k]["numeric"]==local_rows else None} for k in fields]}
def main(out):
    plan=json.loads((ROOT/"docs/REGJERING-HUSDYR-KILDEPLAN-R129.json").read_text(encoding="utf-8"))
    out.mkdir(parents=True,exist_ok=True);results=[];errors=[]
    for d in plan["datasets"]:
        url="https://raw.githubusercontent.com/"+plan["sourceRepository"]+"/"+plan["sourceCommit"]+"/"+d["path"]
        try:
            with urlopen(url,timeout=90) as response:raw=response.read(10000000)
            if len(raw)!=d["bytes"] or git_hash(raw)!=d["gitBlobSha"]:raise ValueError("Pinned source bytes differ")
            result=parse(raw,d["fields"],plan["region"])
            entry={"id":d["id"],"url":url,"gitBlobSha":git_hash(raw),"sha256":hashlib.sha256(raw).hexdigest(),"bytes":len(raw),"unit":d["unit"],**result}
            results.append(entry)
            print("DELIVERY_AGGREGATE",json.dumps(entry,ensure_ascii=False),flush=True)
        except Exception as exc:
            errors.append({"dataset":d["id"],"errorType":type(exc).__name__,"message":str(exc) if isinstance(exc,ValueError) else "Download or CSV parsing failed"})
    report={"version":1,"scope":plan["scope"],"region":plan["region"],"year":plan["year"],"sourceCommit":plan["sourceCommit"],"datasets":results,"errors":errors,"actualWorkMinutes":None,"physicalSupply":None,"selfSufficiency":None,"localShare":None}
    (out/"delivery-aggregates.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    if errors or len(results)!=2:raise SystemExit("Incomplete delivery import: "+json.dumps(errors,ensure_ascii=False))
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--output",required=True,type=Path);main(p.parse_args().output)
