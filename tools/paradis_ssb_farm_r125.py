"""Reproduce manually selected SSB farm cells; preserve both reference years and raw data."""
import argparse,json,re
from pathlib import Path
from paradis_ssb_services import run
ROOT=Path(__file__).resolve().parents[1]
REGION="4224"
def normalize(s):
    return " ".join(str(s).casefold().split())
def query_for_year(meta,year):
    variables=meta["variables"]
    codes=[v["code"] for v in variables]
    if len(codes)!=len(set(codes)) or "Region" not in codes or "Tid" not in codes or "ContentsCode" not in codes:
        raise ValueError("Unexpected dimensions "+str(codes))
    selected={}
    for v in variables:
        k=v["code"]
        pairs=list(zip(v["values"],v["valueTexts"]))
        if len(pairs)!=len(v["values"]) or len(set(v["values"]))!=len(pairs):
            raise ValueError("Invalid metadata categories")
        if k=="Region":
            choices=[c for c,l in pairs if c==REGION and "åseral" in normalize(l)]
        elif k=="Tid":
            choices=[c for c,l in pairs if c==str(year)]
        else:
            choices=v["values"]
        if not choices or (k in ("Region","Tid") and len(choices)!=1):
            raise ValueError("Missing region or year "+k)
        selected[k]=choices
    return {"query":[{"code":k,"selection":{"filter":"item","values":v}} for k,v in selected.items()],"response":{"format":"json-stat2"}}
UNITS={"daa":{"dekar","daa"},"%":{"prosent","%"},"count":{"antal","antall","tal","bedrifter","jordbruksbedrifter"},"animals":{"antal","antall","tal","dyr","stykk","stk."},"1000 h":{"1000timar","1000timer","1000time","1000hours"}}
def verify_cell(expected,cells):
    def matches(c):
        if c["codes"].get("Region")!=REGION or c["codes"].get("Tid")!=str(expected["year"]):
            return False
        labels={normalize(v) for k,v in c["labels"].items() if k not in ("Region","Tid")}
        return normalize(expected["label"]) in labels and (expected["sex"] is None or normalize(expected["sex"]) in labels)
    match=[c for c in cells if matches(c)]
    if len(match)!=1:
        raise ValueError("Nonunique or missing exact cell "+expected["id"]+" matches="+str(len(match)))
    c=match[0]
    unit=normalize((c.get("unit") or {}).get("base","")).replace(" ","")
    if unit not in UNITS[expected["unit"]]:
        raise ValueError("Unit mismatch "+expected["id"]+" "+unit)
    if c["value"] is None or c["value"]!=expected["value"]:
        raise ValueError("Source value changed "+expected["id"]+" expected "+str(expected["value"])+" actual "+str(c["value"]))
    return {"id":expected["id"],"table":expected["table"],"index":c["index"],"codes":c["codes"],"labels":c["labels"],"value":c["value"],"unit":c["unit"],"status":c["status"],"year":expected["year"]}
def main(out):
    reg=json.loads((ROOT/"docs/REGJERING-ASERAL-JORDBRUK-R125.json").read_text(encoding="utf-8"))
    failed=False
    for year,tables in [(2025,("06462","12658","06447")),(2020,("13199",))]:
        try:
            run(out/str(year),tables,query_builder=lambda meta:query_for_year(meta,year),region=REGION,year=str(year))
        except SystemExit:
            failed=True
    verified,errors=[],[]
    for row in reg["rows"]:
        path=out/str(row["year"])/(row["table"]+"-cells.json")
        try:
            verified.append(verify_cell(row,json.loads(path.read_text(encoding="utf-8"))))
        except (OSError,ValueError,KeyError,TypeError) as exc:
            errors.append({"id":row["id"],"error":str(exc)})
    historic=json.loads((ROOT/"docs/REGJERING-ASERAL-ARBEIDSFORDELING-R127.json").read_text(encoding="utf-8"))
    for cell in historic["rows"]:
        try:
            rows=json.loads((out/"2020"/"13199-cells.json").read_text(encoding="utf-8"))
            expected={"id":cell["id"],"table":"13199","year":2020,"label":cell["labels"]["ContentsCode"],"sex":cell["labels"]["Kjonn"],"unit":"1000 h","value":cell["value"]}
            result=verify_cell(expected,rows)
            if result["codes"]!=cell["codes"]:raise ValueError("Historical code mismatch")
            verified.append(result)
        except (OSError,ValueError,KeyError,TypeError) as exc:
            errors.append({"id":cell["id"],"error":str(exc)})
    (out/"verified-cells.json").write_text(json.dumps({"verified":verified,"errors":errors},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("FARM_REPRODUCTION",len(verified),"/",len(reg["rows"])+len(historic["rows"]),json.dumps(errors,ensure_ascii=False),flush=True)
    if failed or errors or len(verified)!=36:
        raise SystemExit("Farm reference reproduction incomplete")
if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--output",required=True,type=Path)
    main(p.parse_args().output)
