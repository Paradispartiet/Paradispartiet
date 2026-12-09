import json
import sys
import tempfile
import unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools"))
from paradis_ssb_physical_r107 import load_plan,query_physical

def var(k,vals,labels,**extra):
    return {"code":k,"values":vals,"valueTexts":labels,**extra}

class PhysicalTest(unittest.TestCase):
    def setUp(self):
        self.meta={"variables":[var("Region",["0","42"],["Hele landet","Agder"]),var("Vare",["1","2"],["A","B"]),var("ContentsCode",["Q"],["Mengde (tonn)"]),var("Tid",["2024","2025"],["2024","2025"])]}

    def test_national(self):
        q={v["code"]:v["selection"]["values"] for v in query_physical(self.meta,"03551")["query"]}
        self.assertEqual(q,{"Region":["0"],"Vare":["1","2"],"ContentsCode":["Q"],"Tid":["2025"]})

    def test_no_regional_fallback(self):
        self.meta["variables"][0]=var("Region",["42"],["Agder"])
        with self.assertRaises(ValueError):query_physical(self.meta,"03551")

    def test_ambiguous_national(self):
        self.meta["variables"][0]=var("Region",["0","00"],["Hele landet","Norge"])
        with self.assertRaises(ValueError):query_physical(self.meta,"03551")

    def test_year(self):
        self.meta["variables"][-1]=var("Tid",["2024"],["2024"])
        with self.assertRaises(ValueError):query_physical(self.meta,"03551")

    def test_aqua_quantity(self):
        self.meta["variables"][2]=var("ContentsCode",["Q","V"],["Mengde (tonn)","Verdi (1000 kr)"])
        self.meta["variables"][-1]=var("Aar",["2025"],["2025"],time=True)
        q={v["code"]:v["selection"]["values"] for v in query_physical(self.meta,"A06001")["query"]}
        self.assertEqual(q["ContentsCode"],["Q"])
        self.assertEqual(q["Aar"],["2025"])

    def test_no_aqua_value(self):
        self.meta["variables"][2]=var("ContentsCode",["V"],["Verdi (1000 kr)"])
        with self.assertRaises(ValueError):query_physical(self.meta,"A06001")

    def test_plan(self):
        p=load_plan(ROOT/"docs/REGJERING-FYSISK-KILDEPLAN-R107.json")
        self.assertEqual(len(p["targets"]),5)
        self.assertTrue(all(t["taskId"] in {"MAT-01","MAT-02","MAT-03"} for t in p["targets"]))

    def test_no_self_sufficiency(self):
        p=json.loads((ROOT/"docs/REGJERING-FYSISK-KILDEPLAN-R107.json").read_text(encoding="utf-8"))
        p["selfSufficiency"]=0
        with tempfile.TemporaryDirectory() as d:
            path=Path(d)/"plan.json"
            path.write_text(json.dumps(p),encoding="utf-8")
            with self.assertRaises(ValueError):load_plan(path)

if __name__=="__main__":unittest.main()
