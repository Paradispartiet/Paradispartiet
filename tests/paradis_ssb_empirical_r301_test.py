import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"tools"))
from paradis_ssb_empirical_r301 import classify,load_plan,ROOT,LOCAL,COUNTY

targets=load_plan(ROOT/"docs/REGJERING-ASERAL-EMPIRISK-KILDEPLAN-R301.json")
assert len(targets)==5
assert set(LOCAL).isdisjoint(COUNTY)
def row(value,region="4224",table="14490"):
    return {"table":table,"codes":{"Region":region,"Tid":"2025","ContentsCode":"x"},"value":value,"unit":{"base":"GWh"},"status":None}
new,dup,conf=classify([row(0),row(None,"42","08308")],[row(0)])
assert len(new)==1 and new[0]["value"] is None
assert len(dup)==1 and not conf
assert len(classify([row(1)],[row(0)])[2])==1
assert len(classify([row(1,"42")],[row(1)])[0])==1
try:classify([row(1),row(1)],[])
except ValueError:pass
else:raise AssertionError("Duplicate accepted")
print("R30.1 candidate classification tests passed")
