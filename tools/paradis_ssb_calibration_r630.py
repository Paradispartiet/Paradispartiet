"""R63: preserve official source cells, not local work-hour inference."""
import argparse,json,math
from pathlib import Path
from paradis_ssb_services import run,query_for,sha
YEAR="2025"
def national_query(meta):
    vs=meta["variables"];codes=[v["code"] for v in vs]
    if len(vs)!=3 or len(set(codes))!=3 or not {"Tid","ContentsCode"}.issubset(codes):raise ValueError("Unexpected dimensions")
    selected={}
    for v in vs:
        code,values,labels=v["code"],v["values"],v["valueTexts"]
        if not values or len(values)!=len(labels) or len(set(values))!=len(values):raise ValueError("Invalid categories")
        if code=="Tid":
            if YEAR not in values:raise ValueError("Year unavailable")
            selected[code]=[YEAR]
        else:selected[code]=values
    if math.prod(map(len,selected.values()))>20000:raise ValueError("Cell limit")
    return {"query":[{"code":k,"selection":{"filter":"item","values":v}} for k,v in selected.items()],"response":{"format":"json-stat2"}}
def extract(out):
    errors=[]
    for table,builder,region in [("09174",national_query,"NO"),("05940",query_for,"4224")]:
        sub=out/table
        try:run(sub,(table,),query_builder=builder,region=region,year=YEAR)
        except SystemExit:errors.append(table)
        m=json.loads((sub/"manifest.json").read_text(encoding="utf8"))
        for t in m["tables"]:
            f=t["artifacts"]["cells"];raw=(sub/f["file"]).read_bytes()
            if sha(raw)!=f["sha256"]:raise ValueError("Checksum")
            rows=json.loads(raw)
            if len(rows)!=t["cells"] or any(x["codes"].get("Tid")!=YEAR for x in rows):raise ValueError("Year boundary")
            if table=="05940" and any(x["codes"].get("Region")!="4224" for x in rows):raise ValueError("Municipality boundary")
        if len(m["tables"])!=1 or m["errors"]:errors.append(table)
    if errors:raise SystemExit("Partial source extract: "+", ".join(sorted(set(errors))))
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--output",type=Path,required=True);extract(p.parse_args().output)
