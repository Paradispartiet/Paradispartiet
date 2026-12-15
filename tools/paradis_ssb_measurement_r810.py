"""R81: public aggregate references only; never infer performed local hours."""
import argparse,json,math
from pathlib import Path
from paradis_ssb_services import run,sha,cell_records
ROOT=Path(__file__).resolve().parents[1]
TARGETS={"12657":(["2025"],"national-eak"),"12652":(["2025"],"national-eak"),"12656":(["2025"],"national-eak"),"12451":(["2025K1","2025K2","2025K3","2025K4"],"municipal"),"07855":(["2025"],"national")}
def query(meta,periods,geography):
    variables=meta["variables"]
    codes=[v["code"] for v in variables]
    regions=[c for c in codes if c=="Region" or c.startswith("KOKkommuneregion")]
    if len(codes)!=len(set(codes)) or not {"Tid","ContentsCode"}.issubset(codes):raise ValueError("Dimensions")
    if geography=="municipal" and len(regions)!=1:raise ValueError("Municipal geography")
    if geography=="national" and regions:raise ValueError("Unexpected regional dimension in national series")
    if geography=="national-eak" and len(regions)!=1:raise ValueError("National EAK geography")
    if geography not in ("municipal","national","national-eak"):raise ValueError("Unknown geography")
    selected={}
    for v in variables:
        k,values,labels=v["code"],v["values"],v["valueTexts"]
        if not values or len(values)!=len(labels) or len(set(values))!=len(values):raise ValueError("Categories")
        if k=="Tid":
            if not set(periods).issubset(values):raise ValueError("Missing period")
            choices=periods
        elif k in regions:
            if geography=="national-eak":
                choices=[c for c,l in zip(values,labels) if c=="EAK" and l.casefold()=="landet"]
                if choices!=["EAK"]:raise ValueError("Wrong national region")
            else:
                choices=[c for c,l in zip(values,labels) if c=="4224" and "åseral" in l.casefold()]
                if choices!=["4224"]:raise ValueError("Wrong region")
        else:choices=values
        selected[k]=choices
    if math.prod(map(len,selected.values()))>20000:raise ValueError("Cell cap")
    return {"query":[{"code":k,"selection":{"filter":"item","values":v}} for k,v in selected.items()],"response":{"format":"json-stat2"}}
def extract(out):
    p=json.loads((ROOT/"docs/REGJERING-ASERAL-MALEPLAN-R810.json").read_text(encoding="utf8"))
    if {x["table"]:(x["periods"],x["geography"]) for x in p["sourcePlan"]}!=TARGETS:raise ValueError("Plan mismatch")
    errors=[]
    for table,(periods,geography) in TARGETS.items():
        sub=out/table
        try:run(sub,(table,),query_builder=lambda m:query(m,periods,geography),region="4224" if geography=="municipal" else "NO",year="2025")
        except SystemExit:errors.append(table);continue
        manifest=json.loads((sub/"manifest.json").read_text(encoding="utf8"))
        if manifest["errors"] or len(manifest["tables"])!=1:raise ValueError("Manifest")
        t=manifest["tables"][0]
        for a in t["artifacts"].values():
            if sha((sub/a["file"]).read_bytes())!=a["sha256"]:raise ValueError("Hash")
        raw=json.loads((sub/t["artifacts"]["data"]["file"]).read_text(encoding="utf8"))
        query_record=json.loads((sub/t["artifacts"]["query"]["file"]).read_text(encoding="utf8"))
        cells=json.loads((sub/t["artifacts"]["cells"]["file"]).read_text(encoding="utf8"))
        if cells!=list(cell_records(raw,query_record)):raise ValueError("Raw cell reconciliation")
        if any(x["codes"]["Tid"] not in periods for x in cells):raise ValueError("Period")
    if errors:raise SystemExit("Incomplete import: "+", ".join(errors))
if __name__=="__main__":
    a=argparse.ArgumentParser();a.add_argument("--output",type=Path,required=True);extract(a.parse_args().output)
