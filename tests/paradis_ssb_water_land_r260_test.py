import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"tools"))
from paradis_ssb_water_land_r260 import compare, key, load_plan, ROOT, TABLES
from paradis_ssb_services import query_for

def row(value, code="x", table="11787", status=None):
    return {"table":table,"codes":{"Region":"4224","Tid":"2025","ContentsCode":code},"value":value,"unit":{"base":"m3","decimals":0},"status":status}
assert tuple(t["table"] for t in load_plan(ROOT/"docs/REGJERING-ASERAL-VANN-AREAL-KILDEPLAN-R260.json")["targets"]) == TABLES
a=compare([row(10),row(None,"y"),row(0,"z")],[row(10)])
assert len(a["duplicates"])==1
assert len(a["new"])==2
assert a["new"][0]["value"] is None
assert a["new"][1]["value"]==0
assert not a["conflicts"]
assert len(compare([row(11)],[row(10)])["conflicts"])==1
assert len(compare([row(10,status="e")],[row(10)])["conflicts"])==1
assert len(compare([row(10,table="13143")],[row(10)])["new"])==1
for a,b in [([row(1),row(1)],[]),([],[row(1),row(1)])]:
    try:
        compare(a,b)
    except ValueError:
        pass
    else:
        raise AssertionError("Duplicate accepted")
meta={"variables":[{"code":"Region","values":["4224","0301"],"valueTexts":["Åseral","Oslo"]},{"code":"Tid","values":["2024","2025"],"valueTexts":["2024","2025"]},{"code":"ContentsCode","values":["a","b"],"valueTexts":["A","B"]}]}
q=query_for(meta)
assert {r["code"]:r["selection"]["values"] for r in q["query"]}=={"Region":["4224"],"Tid":["2025"],"ContentsCode":["a","b"]}
print("R26: 12 assertions passed")
