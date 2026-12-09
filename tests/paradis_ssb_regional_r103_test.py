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

    def test_regional_register(self):
        p = ROOT / "docs/REGJERING-AGDER-REGIONALE-REFERANSER-R103.json"
        reg = json.loads(p.read_text(encoding="utf-8"))
        self.assertEqual(len(reg["rows"]), 30)
        self.assertEqual(len({r["id"] for r in reg["rows"]}), 30)
        self.assertEqual(set(reg["tables"]), set(load_plan(ROOT / "docs/REGJERING-REGIONAL-KILDEPLAN-R103.json")))
        self.assertEqual(reg["missingTables"], [])
        self.assertIsNone(reg["localShare"])
        for r in reg["rows"]:
            self.assertEqual(r["codes"]["Tid"], "2025")
            self.assertEqual(r["scope"], "county-context-not-local-allocation")
            self.assertIsNone(r["localShare"])
            self.assertIsNone(r["actualWorkMinutes"])
            self.assertIsNone(r["allocatedCostNok"])
            self.assertRegex(reg["tables"][r["table"]]["sha256"], r"^[a-f0-9]{64}$")
            if r["table"] in ("11900", "12274"):
                self.assertEqual(r["codes"]["KOKfylkesregion0000"], "4200")
                self.assertEqual(r["relatedTaskId"], "UTD-02")
            else:
                self.assertEqual(r["codes"]["Region"], "42")
        by_id = {r["id"]: r["value"] for r in reg["rows"]}
        self.assertEqual(sum(by_id["12274:" + str(i)] for i in (2,4,6)), by_id["12274:0"])
        self.assertNotIn("11900:3", by_id)

    def test_plan(self):
        p = ROOT / "docs/REGJERING-REGIONAL-KILDEPLAN-R103.json"
        self.assertEqual(load_plan(p), ("06670", "12274", "11900", "14824"))
        tasks = {r["id"] for r in json.loads((ROOT / "docs/REGJERING-OPPGAVEREGISTER-1000.json").read_text(encoding="utf-8"))["tasks"]}
        self.assertTrue(all(t["taskId"] in tasks for t in json.loads(p.read_text(encoding="utf-8"))["targets"]))

if __name__ == "__main__":
    unittest.main()
