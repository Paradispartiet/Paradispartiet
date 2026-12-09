import json
import sys
import tempfile
import unittest
from unittest.mock import patch
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools"))
from paradis_ssb_physical_r107 import load_plan,query_physical,discover_aqua_api,AQUA_API
from paradis_ssb_services import cell_records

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
        self.meta={"variables":[var("År",["2024","2025"],["2024","2025"]),var("Art.",["A"],["Laks"]),var("Statistikkvariabel",["Q","V"],["Solgt mengde (tonn)","Verdi (1000 kr)"])]}
        q={v["code"]:v["selection"]["values"] for v in query_physical(self.meta,"A06001")["query"]}
        self.assertEqual(q,{"År":["2025"],"Art.":["A"],"Statistikkvariabel":["Q"]})

    def test_no_aqua_value(self):
        self.meta={"variables":[var("År",["2025"],["2025"]),var("Art.",["A"],["Laks"]),var("Statistikkvariabel",["V"],["Pris per tonn"])]}
        with self.assertRaises(ValueError):query_physical(self.meta,"A06001")

    def test_aqua_cell_codes(self):
        meta={"variables":[var("År",["2025"],["2025"]),var("Art.",["A"],["Laks"]),var("Statistikkvariabel",["Q"],["Solgt mengde (tonn)"])]}
        q=query_physical(meta,"A06001")
        dataset={"class":"dataset","id":["År","Art.","Statistikkvariabel"],"size":[1,1,1],"value":[42],"dimension":{"År":{"category":{"index":{"2025":0},"label":{"2025":"2025"}}},"Art.":{"category":{"index":{"A":0},"label":{"A":"Laks"}}},"Statistikkvariabel":{"category":{"index":{"Q":0},"label":{"Q":"Solgt mengde (tonn)"},"unit":{"Q":{"base":"tonn"}}}}}}
        r=list(cell_records(dataset,q,measure_dimension="Statistikkvariabel"))[0]
        self.assertEqual(r["codes"],{"År":"2025","Art.":"A","Statistikkvariabel":"Q"})
        self.assertEqual(r["unit"]["base"],"tonn")
        self.assertEqual(r["value"],42)

    def test_aqua_reject_ssb_schema(self):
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
        self.assertEqual(len(r["rows"]),35)
        self.assertEqual(len({x["id"] for x in r["rows"]}),35)
        self.assertEqual(r["missingTables"],[])
        self.assertEqual(sum(x["table"]=="A06001" for x in r["rows"]),14)
        self.assertEqual(sum(x["quantityKind"]=="yield-per-decare" for x in r["rows"]),7)
        for x in r["rows"]:
            if x["table"]=="A06001":
                self.assertEqual(x["codes"]["År"],"2025")
                self.assertEqual(x["codes"]["Statistikkvariabel"],"Mengde (tonn)")
                self.assertEqual(x["unit"]["base"],"Tonn")
                self.assertEqual(x["quantityKind"],"sold-aquaculture-mass")
            else:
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
