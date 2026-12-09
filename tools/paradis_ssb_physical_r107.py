"""R10.7: bounded physical production extracts; no inferred local consumption."""
import argparse
import json
import math
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import quote
from paradis_ssb_services import fetch, validate, cell_records, sha, MAX_CELLS

YEAR="2025"
IDS=("07479","07480","03551","13648","A06001")
NATIONAL={"hele landet","heile landet","norge","noreg"}
AQUA_API="https://statistikkbanken.fiskeridir.no/PxWeb/api/v1/no/Fiskeridirektoratet/"

def load_plan(path):
    p=json.loads(path.read_text(encoding="utf-8"))
    if (p.get("region"),p.get("year"),p.get("scope"))!=("NO",YEAR,"national-physical-production-reference"):
        raise ValueError("Invalid scope")
    if any(p.get(k,"missing") is not None for k in ("actualWorkMinutes","localShare","physicalSupply","selfSufficiency")):
        raise ValueError("No inferred supply")
    if tuple(t["id"] for t in p["targets"])!=IDS:
        raise ValueError("Unexpected source list")
    for t in p["targets"]:
        expected=AQUA_API if t["id"]=="A06001" else "https://data.ssb.no/api/v0/no/table/"+t["id"]+"/"
        if t["api"]!=expected:
            raise ValueError("Unexpected endpoint")
    return p

def discover_aqua_api():
    """Resolve exact table id using provider's live API catalogue, not UI folder paths."""
    root=AQUA_API
    def entries(url):
        result=json.loads(fetch(url))
        if not isinstance(result,list) or any(not isinstance(x,dict) for x in result):
            raise ValueError("Unexpected catalogue response")
        return result
    def child(url, token):
        matches=[x for x in entries(url) if x.get("type")=="l" and token in (str(x.get("id",""))+" "+str(x.get("text",""))).casefold()]
        if len(matches)!=1:
            raise ValueError("Catalogue folder not unique: "+token)
        key=matches[0]["id"]
        if not isinstance(key,str) or "/" in key or key in {".",".."}:
            raise ValueError("Invalid catalogue folder id")
        return url+quote(key,safe="")+"/"
    folder=child(child(root,"akvakultur"),"salg")
    matches=[x for x in entries(folder) if x.get("type")=="t" and str(x.get("id","")).casefold() in {"a06001","a06001.px"}]
    if len(matches)!=1:
        raise ValueError("A06001 not uniquely identified")
    return folder+quote(matches[0]["id"],safe="")

def query_physical(meta, target):
    variables=meta["variables"]
    codes=[v["code"] for v in variables]
    measure="Statistikkvariabel" if target=="A06001" else "ContentsCode"
    if target=="A06001" and set(codes)!={"År","Art.","Statistikkvariabel"}:
        raise ValueError("Unexpected aquaculture dimensions: "+", ".join(codes))
    if len(codes)!=len(set(codes)) or measure not in codes:
        raise ValueError("Unexpected dimensions: "+", ".join(codes))
    years=[v["code"] for v in variables if v["code"] in {"Tid","År"} or v.get("time")==True or v.get("text","").strip().casefold() in {"år","salsår","salgsår"}]
    if len(years)!=1:
        raise ValueError("Year dimension not unique")
    selected={}
    for v in variables:
        k,vals,labels=v["code"],v["values"],v["valueTexts"]
        if not vals or len(vals)!=len(set(vals)) or len(vals)!=len(labels):
            raise ValueError("Invalid metadata categories")
        if k==years[0]:
            if YEAR not in vals:
                raise ValueError("2025 missing")
            selected[k]=[YEAR]
        elif any(x in k.casefold() for x in ("region","kommune","fylke","land","country")) or v.get("text","").casefold() in {"region","fylke","kommune","land"}:
            matches=[code for code,label in zip(vals,labels) if label.strip().casefold() in NATIONAL]
            if len(matches)!=1:
                raise ValueError("National total not unique: "+k)
            selected[k]=matches
        elif k==measure and target=="A06001":
            matches=[code for code,label in zip(vals,labels) if "tonn" in label.casefold() and any(word in label.casefold() for word in ("mengde","kvantum")) and not any(word in label.casefold() for word in ("pris","verdi","per tonn"))]
            if len(matches)!=1:
                raise ValueError("Aquaculture quantity not unique: "+str(labels))
            selected[k]=matches
        else:
            selected[k]=vals
    if math.prod(map(len,selected.values()))>MAX_CELLS:
        raise ValueError("Query exceeds cell limit")
    return {"query":[{"code":k,"selection":{"filter":"item","values":v}} for k,v in selected.items()],"response":{"format":"json-stat2"}}

def run(out,plan):
    out.mkdir(parents=True,exist_ok=True)
    manifest={"version":1,"region":"NO","year":YEAR,"scope":plan["scope"],"retrievedAtUtc":datetime.now(timezone.utc).isoformat(),"tables":[],"errors":[],"actualWorkMinutes":None,"localShare":None,"physicalSupply":None,"selfSufficiency":None}
    for target in plan["targets"]:
        table=target["id"]
        try:
            endpoint=discover_aqua_api() if table=="A06001" else target["api"]
            print("ENDPOINT",table,endpoint,flush=True)
            raw_meta=fetch(endpoint)
            (out/(table+"-metadata.json")).write_bytes(raw_meta)
            meta=json.loads(raw_meta)
            if table=="A06001":
                print("AQUA_MEASURES",json.dumps([v for v in meta["variables"] if v["code"]=="Statistikkvariabel"],ensure_ascii=False),flush=True)
            query=query_physical(meta,table)
            raw_query=json.dumps(query,ensure_ascii=False,indent=2).encode("utf-8")
            (out/(table+"-query.json")).write_bytes(raw_query)
            raw_data=fetch(endpoint,raw_query)
            raw_path=out/(table+"-data-unvalidated.json")
            raw_path.write_bytes(raw_data)
            dataset=json.loads(raw_data)
            stats=validate(dataset,query)
            rows=list(cell_records(dataset,query,measure_dimension="Statistikkvariabel" if table=="A06001" else "ContentsCode"))
            if table=="A06001" and any(r["value"] is not None and str((r.get("unit") or {}).get("base","")).casefold() not in {"tonn","tonnes"} for r in rows):
                raise ValueError("Aquaculture quantity unit not confirmed")
            raw_cells=json.dumps(rows,ensure_ascii=False,indent=2).encode("utf-8")
            artifacts={}
            for kind,raw in (("metadata",raw_meta),("query",raw_query),("data",raw_data),("cells",raw_cells)):
                filename=table+"-"+kind+".json"
                (out/filename).write_bytes(raw)
                artifacts[kind]={"file":filename,"sha256":sha(raw)}
            raw_path.unlink()
            manifest["tables"].append({"table":table,"provider":target["provider"],"url":endpoint,"title":meta["title"],**stats,"artifacts":artifacts})
            print(table,stats,flush=True)
            print("TABLE",table,meta["title"],"DATA_SHA256",sha(raw_data),flush=True)
            for r in [r for r in rows if r["value"] is not None][:300]:
                print("CELL",table,json.dumps(r,ensure_ascii=False,separators=(",",":")),flush=True)
        except Exception as exc:
            manifest["errors"].append({"table":table,"error":str(exc)})
            print(table,"ERROR",str(exc),flush=True)
    (out/"manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    if manifest["errors"]:
        raise SystemExit("Incomplete physical import; valid partial extracts preserved")

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--output",type=Path,required=True)
    p.add_argument("--plan",type=Path,default=Path(__file__).resolve().parents[1]/"docs/REGJERING-FYSISK-KILDEPLAN-R107.json")
    a=p.parse_args()
    run(a.output,load_plan(a.plan))
