import json
import sys
import unittest
import tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools"))
from paradis_ssb_national_r105 import query_national,load_plan

def var(k,vals,labels):
    return {"code":k,"values":vals,"valueTexts":labels}
class NationalTest(unittest.TestCase):
    def setUp(self):
        self.meta={"variables":[var("Vare",["01","02"],["A","B"]),var("ContentsCode",["NOK"],["Verdi"]),var("Tid",["2024","2025"],["2024","2025"])]}
    def test_query(self):
        q={v["code"]:v["selection"]["values"] for v in query_national(self.meta)["query"]}
        self.assertEqual(q,{"Vare":["01","02"],"ContentsCode":["NOK"],"Tid":["2025"]})
    def test_no_geographic_substitution(self):
        self.meta["variables"].append(var("Region",["42"],["Agder"]))
        with self.assertRaises(ValueError):query_national(self.meta)
    def test_year(self):
        self.meta["variables"][-1]=var("Tid",["2024"],["2024"])
        with self.assertRaises(ValueError):query_national(self.meta)
    def test_duplicate(self):
        self.meta["variables"].append(self.meta["variables"][0])
        with self.assertRaises(ValueError):query_national(self.meta)
    def test_limit(self):
        self.meta["variables"][0]=var("Vare",list(map(str,range(201))),list(map(str,range(201))))
        self.meta["variables"].append(var("Art",list(map(str,range(100))),list(map(str,range(100)))))
        with self.assertRaises(ValueError):query_national(self.meta)
    def test_plan(self):
        path=ROOT/"docs/REGJERING-NASJONAL-KILDEPLAN-R105.json"
        self.assertEqual(load_plan(path),("07345","08819","14669"))
        plan=json.loads(path.read_text(encoding="utf-8"))
        tasks={r["id"] for r in json.loads((ROOT/"docs/REGJERING-OPPGAVEREGISTER-1000.json").read_text(encoding="utf-8"))["tasks"]}
        self.assertTrue(all(t in tasks for r in plan["targets"] for t in r["taskIds"]))
    def test_reference_register(self):
        reg=json.loads((ROOT/"docs/REGJERING-NASJONALE-REFERANSER-R105.json").read_text(encoding="utf-8"))
        self.assertEqual((reg["region"],reg["year"]),("NO","2025"))
        self.assertEqual(len(reg["rows"]),90)
        self.assertEqual(len({r["id"] for r in reg["rows"]}),90)
        self.assertEqual({r["table"] for r in reg["rows"]}, {"07345","08819","14669"})
        for r in reg["rows"]:
            self.assertEqual(r["codes"]["Tid"],"2025")
            self.assertEqual(r["scope"],"national-context-not-local-allocation")
            self.assertIsNone(r["localShare"])
            self.assertIsNone(r["actualWorkMinutes"])
            self.assertIsNone(r["allocatedCostNok"])
            self.assertRegex(reg["tables"][r["table"]]["sha256"],r"^[a-f0-9]{64}$")
            if r["table"]=="08819":
                self.assertEqual(r["codes"]["ImpEks"],"1")
            if r["table"]=="14669":
                self.assertEqual(r["codes"]["Sektor"],"C_OFF")
                self.assertIn(r["codes"]["Art"],("B1","B2"))
        self.assertIn("Fiskeridirektoratet fangst",reg["missingSources"])

    def test_no_local_share(self):
        plan=json.loads((ROOT/"docs/REGJERING-NASJONAL-KILDEPLAN-R105.json").read_text(encoding="utf-8"))
        plan["localShare"]=0
        with tempfile.TemporaryDirectory() as d:
            path=Path(d)/"plan.json"
            path.write_text(json.dumps(plan),encoding="utf-8")
            with self.assertRaises(ValueError):load_plan(path)
if __name__=="__main__":unittest.main()
