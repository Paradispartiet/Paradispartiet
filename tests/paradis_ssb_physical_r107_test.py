import json
import sys
import tempfile
import unittest
from unittest.mock import patch
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools"))
from paradis_ssb_physical_r107 import load_plan,query_physical,discover_aqua_api,AQUA_API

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

    def test_aqua_discovery(self):
        routes={AQUA_API:[{"type":"l","id":"A_Akvakultur","text":"Akvakultur"}],AQUA_API+"A_Akvakultur/":[{"type":"l","id":"A_06_Salg","text":"Salg"}],AQUA_API+"A_Akvakultur/A_06_Salg/":[{"type":"t","id":"A06001.px","text":"Salg"}]}
        with patch("paradis_ssb_physical_r107.fetch",side_effect=lambda url:json.dumps(routes[url]).encode()):
            self.assertEqual(discover_aqua_api(),AQUA_API+"A_Akvakultur/A_06_Salg/A06001.px")

    def test_aqua_no_fallback(self):
        with patch("paradis_ssb_physical_r107.fetch",return_value=b"[]"):
            with self.assertRaises(ValueError):discover_aqua_api()

    def test_plan(self):
        p=load_plan(ROOT/"docs/REGJERING-FYSISK-KILDEPLAN-R107.json")
        self.assertEqual(len(p["targets"]),5)
        self.assertTrue(all(t["taskId"] in {"MAT-01","MAT-02","MAT-03"} for t in p["targets"]))

    def test_physical_reference_register(self):
        r=json.loads((ROOT/"docs/REGJERING-NASJONALE-FYSISKE-REFERANSER-R107.json").read_text(encoding="utf-8"))
        self.assertEqual(len(r["rows"]),21)
        self.assertEqual(len({x["id"] for x in r["rows"]}),21)
        self.assertEqual(r["missingTables"],["A06001"])
        self.assertEqual(sum(x["quantityKind"]=="yield-per-decare" for x in r["rows"]),7)
        for x in r["rows"]:
            self.assertEqual(x["codes"]["Tid"],"2025")
            self.assertIsNone(x["physicalSupply"])
            self.assertIsNone(x["selfSufficiency"])
            self.assertIsNone(x["actualWorkMinutes"])
            self.assertIsNone(x["localShare"])
            self.assertRegex(r["tables"][x["table"]]["sha256"],r"^[a-f0-9]{64}$")

    def test_no_self_sufficiency(self):
        p=json.loads((ROOT/"docs/REGJERING-FYSISK-KILDEPLAN-R107.json").read_text(encoding="utf-8"))
        p["selfSufficiency"]=0
        with tempfile.TemporaryDirectory() as d:
            path=Path(d)/"plan.json"
            path.write_text(json.dumps(p),encoding="utf-8")
            with self.assertRaises(ValueError):load_plan(path)

if __name__=="__main__":unittest.main()
