import json
import sys
import tempfile
import unittest
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from paradis_ssb_trade_r106 import load_plan, query_trade

def var(code, vals, labels):
    return {"code": code, "values": vals, "valueTexts": labels}

class TradeTest(unittest.TestCase):
    def setUp(self):
        self.path = ROOT / "docs/REGJERING-FORSYNINGSHANDEL-KILDEPLAN-R106.json"
        self.plan = load_plan(self.path)
        self.meta = {"variables": [var("ImpEks", ["1","2"], ["Import","Eksport"]), var("SITC", [g["code"] for g in self.plan["groups"]], [g["label"] for g in self.plan["groups"]]), var("ContentsCode", ["Verdi"], ["Verdi"]), var("Tid", ["2024","2025"], ["2024","2025"])]}

    def test_matched_groups(self):
        q = {v["code"]: v["selection"]["values"] for v in query_trade(self.meta, self.plan)["query"]}
        self.assertEqual(q["ImpEks"], ["1","2"])
        self.assertEqual(len(q["SITC"]), 49)
        self.assertEqual(q["Tid"], ["2025"])
        self.assertEqual(q["ContentsCode"], ["Verdi"])

    def test_direction(self):
        self.meta["variables"][0]["valueTexts"].reverse()
        with self.assertRaises(ValueError): query_trade(self.meta, self.plan)

    def test_label_change(self):
        self.meta["variables"][1]["valueTexts"][0] = "Annet"
        with self.assertRaises(ValueError): query_trade(self.meta, self.plan)

    def test_missing_group(self):
        self.meta["variables"][1]["values"].pop()
        self.meta["variables"][1]["valueTexts"].pop()
        with self.assertRaises(ValueError): query_trade(self.meta, self.plan)

    def test_missing_year(self):
        self.meta["variables"][-1] = var("Tid", ["2024"], ["2024"])
        with self.assertRaises(ValueError): query_trade(self.meta, self.plan)

    def test_extra_dimension(self):
        self.meta["variables"].append(var("Region", ["42"], ["Agder"]))
        with self.assertRaises(ValueError): query_trade(self.meta, self.plan)

    def test_reference_reconciliation(self):
        reg=json.loads((ROOT/"docs/REGJERING-NASJONAL-FORSYNINGSHANDEL-R106.json").read_text(encoding="utf-8"))
        base=json.loads((ROOT/"docs/REGJERING-NASJONALE-REFERANSER-R105.json").read_text(encoding="utf-8"))
        refs={r["id"]:r for r in base["rows"] if r["table"]=="08819"}
        self.assertEqual(len(reg["groups"]),49)
        self.assertEqual(len({g["exportReference"]["id"] for g in reg["groups"]}),49)
        self.assertEqual({g["baselineId"] for g in reg["groups"]},set(refs))
        for g in reg["groups"]:
            i,e=g["importVerification"],g["exportReference"]
            old=refs[g["baselineId"]]
            self.assertEqual(i["value"],old["value"])
            self.assertEqual(i["codes"],old["codes"])
            self.assertEqual(i["unit"],old["unit"])
            self.assertTrue(i["baselineMatched"])
            self.assertEqual(e["codes"],{**i["codes"],"ImpEks":"2"})
            self.assertEqual(e["unit"],i["unit"])
            self.assertEqual(e["labels"]["SITC"],g["label"])
            self.assertIsNone(g["actualWorkMinutes"])
            self.assertIsNone(g["localShare"])
            self.assertIsNone(g["physicalSupply"])
        total=next(g for g in reg["groups"] if g["code"]=="-")
        self.assertEqual(total["exportReference"]["value"]-total["importVerification"]["value"],660852434)

    def test_no_allocation(self):
        self.plan["physicalSupply"] = 0
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "plan.json"
            p.write_text(json.dumps(self.plan), encoding="utf-8")
            with self.assertRaises(ValueError): load_plan(p)

if __name__ == "__main__":
    unittest.main()
