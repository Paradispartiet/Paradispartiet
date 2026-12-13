"""Fetch historical and nonlocal farm-work references, without local extrapolation."""
import argparse,json,math
from pathlib import Path
from paradis_ssb_services import run,sha
ROOT=Path(__file__).resolve().parents[1]
TARGETS=(("13199",1999,"4224"),("13199",2010,"4224"),("10271",2023,"all-published-regions"),("10272",2023,"national-table"))
def query(meta,year,region):
    variables=meta["variables"]
    codes=[v["code"] for v in variables]
    if len(set(codes))!=len(codes) or not {"Tid","ContentsCode"}.issubset(codes):raise ValueError("Dimensions")
    if region=="4224" and "Region" not in codes:raise ValueError("Municipal dimension")
    selected={}
    for v in variables:
        code,values,labels=v["code"],v["values"],v["valueTexts"]
        if not values or len(set(values))!=len(values) or len(values)!=len(labels):raise ValueError("Categories")
        if code=="Tid":choices=[x for x in values if x==str(year)]
        elif code=="Region" and region=="4224":choices=[x for x,l in zip(values,labels) if x=="4224" and "åseral" in l.casefold()]
        else:choices=values
        if not choices:raise ValueError("Missing "+code)
        selected[code]=choices
    if math.prod(map(len,selected.values()))>20000:raise ValueError("Cell limit")
    return {"query":[{"code":k,"selection":{"filter":"item","values":v}} for k,v in selected.items()],"response":{"format":"json-stat2"}}
def extract(out):
    p=json.loads((ROOT/"docs/REGJERING-ASERAL-JORDBRUKSARBEID-R770.json").read_text(encoding="utf8"))
    if tuple((x["table"],x["year"],x["region"]) for x in p["sources"])!=TARGETS or p["actualWorkMinutes"] is not None:raise ValueError("Plan")
    errors=[]
    for table,year,region in TARGETS:
        sub=out/(table+"-"+str(year))
        try:run(sub,(table,),query_builder=lambda m:query(m,year,region),region=region,year=str(year))
        except SystemExit:errors.append(table+"-"+str(year));continue
        manifest=json.loads((sub/"manifest.json").read_text(encoding="utf8"))
        if manifest["errors"] or len(manifest["tables"])!=1:raise ValueError("Manifest")
        t=manifest["tables"][0]
        for a in t["artifacts"].values():
            if sha((sub/a["file"]).read_bytes())!=a["sha256"]:raise ValueError("Hash")
        rows=json.loads((sub/t["artifacts"]["cells"]["file"]).read_text(encoding="utf8"))
        if len(rows)!=t["cells"] or any(x["codes"]["Tid"]!=str(year) or (region=="4224" and x["codes"].get("Region")!="4224") for x in rows):raise ValueError("Cell boundary")
    if errors:raise SystemExit("Partial import: "+", ".join(errors))
if __name__=="__main__":
    a=argparse.ArgumentParser();a.add_argument("--output",type=Path,required=True);extract(a.parse_args().output)
