import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"tools"))
from paradis_ssb_service_demand_r401 import audit,TABLES
assert len(TABLES)==6
def row(v,c="x"):
    return {"table":"11644","codes":{"Region":"4224","Tid":"2025","ContentsCode":c},"value":v,"unit":{"base":"døgn"},"status":None}
a,b,c=audit([row(1),row(None,"y"),row(0,"z")],[row(1)])
assert len(a)==2 and len(b)==1 and not c and a[0]["value"] is None and a[1]["value"]==0
assert len(audit([row(2)],[row(1)])[2])==1
try:audit([row(1),row(1)],[])
except ValueError:pass
else:raise AssertionError("Duplicate accepted")
print("R401 audit checks passed")
