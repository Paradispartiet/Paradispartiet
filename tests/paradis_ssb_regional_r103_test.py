import json
import sys
import unittest
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from paradis_ssb_regional_r103 import query_agder, load_plan

def var(code, values, labels):
    return {"code": code, "values": values, "valueTexts": labels}

class RegionalTest(unittest.TestCase):
    def setUp(self):
        self.meta = {"variables": [var("Bosted", ["42", "4224", "03"], ["Agder", "Åseral", "Oslo"]), var("Kjonn", ["0", "1", "2"], ["Begge kjønn", "Menn", "Kvinner"]), var("ContentsCode", ["n", "d"], ["Pasienter", "Døgn"]), var("Tid", ["2024", "2025"], ["2024", "2025"])]}

    def test_scope(self):
        q = {v["code"]:v["selection"]["values"] for v in query_agder(self.meta)["query"]}
        self.assertEqual(q, {"Bosted":["42"],"Kjonn":["0"],"ContentsCode":["n","d"],"Tid":["2025"]})

    def test_no_municipality_fallback(self):
        self.meta["variables"][0] = var("Bosted", ["4224"], ["Åseral"])
        with self.assertRaises(ValueError): query_agder(self.meta)

    def test_wrong_label(self):
        self.meta["variables"][0]["valueTexts"][0] = "Annet fylke"
        with self.assertRaises(ValueError): query_agder(self.meta)

    def test_county_authority_code(self):
        self.meta["variables"][0] = var("KOKfylkesregion0000", ["4200", "4224"], ["Agder fylkeskommune", "Åseral"])
        q = {v["code"]:v["selection"]["values"] for v in query_agder(self.meta)["query"]}
        self.assertEqual(q["KOKfylkesregion0000"], ["4200"])

    def test_no_authority_code_in_other_dimension(self):
        self.meta["variables"][0] = var("Bosted", ["4200"], ["Agder fylkeskommune"])
        with self.assertRaises(ValueError): query_agder(self.meta)

    def test_year(self):
        self.meta["variables"][-1] = var("Tid", ["2024"], ["2024"])
        with self.assertRaises(ValueError): query_agder(self.meta)

    def test_ambiguous_region(self):
        self.meta["variables"].append(var("Region2", ["42"], ["Agder"]))
        with self.assertRaises(ValueError): query_agder(self.meta)

    def test_plan(self):
        p = ROOT / "docs/REGJERING-REGIONAL-KILDEPLAN-R103.json"
        self.assertEqual(load_plan(p), ("06670", "12274", "11900", "14824"))
        tasks = {r["id"] for r in json.loads((ROOT / "docs/REGJERING-OPPGAVEREGISTER-1000.json").read_text(encoding="utf-8"))["tasks"]}
        self.assertTrue(all(t["taskId"] in tasks for t in json.loads(p.read_text(encoding="utf-8"))["targets"]))

if __name__ == "__main__":
    unittest.main()
