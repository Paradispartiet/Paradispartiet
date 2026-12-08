import json
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from paradis_ssb_empirical import load_targets

class PlanTest(unittest.TestCase):
    def setUp(self):
        self.path = ROOT / "docs/REGJERING-EMPIRISK-KILDEPLAN-R101.json"
        self.plan = json.loads(self.path.read_text(encoding="utf-8"))

    def invalid(self, mutate):
        mutate(self.plan)
        with tempfile.TemporaryDirectory() as d:
            path = Path(d) / "plan.json"
            path.write_text(json.dumps(self.plan), encoding="utf-8")
            with self.assertRaises(ValueError):
                load_targets(path)

    def test_tables(self):
        self.assertEqual(load_targets(self.path), ("12005", "12058", "12241", "11758", "11814", "11816"))

    def test_tasks_exist(self):
        master = json.loads((ROOT / "docs/REGJERING-OPPGAVEREGISTER-1000.json").read_text(encoding="utf-8"))
        ids = {t["id"] for t in master["tasks"]}
        self.assertEqual(len({t["taskId"] for t in self.plan["targets"]}), 5)
        self.assertTrue(all(t["taskId"] in ids for t in self.plan["targets"]))

    def test_wrong_year(self):
        self.invalid(lambda p: p.update(year="2024"))

    def test_wrong_region(self):
        self.invalid(lambda p: p.update(region="0000"))

    def test_no_assumed_minutes(self):
        self.invalid(lambda p: p["targets"][0].update(actualWorkMinutes=0))

    def test_duplicate_table(self):
        self.invalid(lambda p: p["targets"][1].update(table=p["targets"][0]["table"]))

    def test_missing_table(self):
        self.invalid(lambda p: p["targets"].pop())

if __name__ == "__main__":
    unittest.main()
