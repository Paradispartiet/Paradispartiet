import json
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from paradis_ssb_empirical_r102 import load_targets

class PlanTest(unittest.TestCase):
    def setUp(self):
        self.path = ROOT / "docs/REGJERING-EMPIRISK-KILDEPLAN-R102.json"
        self.plan = json.loads(self.path.read_text(encoding="utf-8"))

    def invalid(self, mutate):
        mutate(self.plan)
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "plan.json"
            p.write_text(json.dumps(self.plan), encoding="utf-8")
            with self.assertRaises(ValueError):
                load_targets(p)

    def test_tables(self):
        self.assertEqual(load_targets(self.path), ("11906", "12905", "14304", "12063", "13995", "11787"))

    def test_task_ids(self):
        m = json.loads((ROOT / "docs/REGJERING-OPPGAVEREGISTER-1000.json").read_text(encoding="utf-8"))
        self.assertEqual({t["taskId"] for t in self.plan["targets"]}, {"BOL-03","BOL-04","UTD-06","SAM-01","ENE-02"})
        self.assertTrue(all(t["taskId"] in {r["id"] for r in m["tasks"]} for t in self.plan["targets"]))

    def test_year(self):
        self.invalid(lambda p: p.update(year="2024"))

    def test_region(self):
        self.invalid(lambda p: p.update(region="0000"))

    def test_minutes(self):
        self.invalid(lambda p: p["targets"][0].update(actualWorkMinutes=0))

    def test_duplicate(self):
        self.invalid(lambda p: p["targets"][1].update(table=p["targets"][0]["table"]))

    def test_missing(self):
        self.invalid(lambda p: p["targets"].pop())

if __name__ == "__main__":
    unittest.main()
