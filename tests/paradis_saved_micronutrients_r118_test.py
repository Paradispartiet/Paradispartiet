import json
import unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
class SavedMicroTest(unittest.TestCase):
    def test_snapshot_register(self):
        p=ROOT/"docs/REGJERING-MIKRONAERING-REFERANSER-R118.json"
        r=json.loads(p.read_text(encoding="utf-8"))
        self.assertEqual(len(r["rows"]),340)
        self.assertEqual(len({x["id"] for x in r["rows"]}),340)
        self.assertEqual(len({x["foodId"] for x in r["rows"]}),20)
        self.assertEqual(set(r["sourceIds"]),{x["sourceId"] for x in r["rows"]})
        self.assertEqual(len(r["sourceIds"]),35)
        self.assertTrue(all(x["value"] is not None and x["value"]>=0 for x in r["rows"]))
        self.assertFalse(r["qualityFlags"][0]["calculationAllowed"])
        for x in r["rows"]:
            for k in ("physicalSupply","selfSufficiency","actualWorkMinutes","localShare"):
                self.assertIsNone(x[k])
    def test_reproduce_saved_rows(self):
        p=ROOT/"docs/REGJERING-MIKRONAERING-REFERANSER-R118.json"
        r=json.loads(p.read_text(encoding="utf-8"))
        actual=json.loads((ROOT/"mikronaering-r118/extension.json").read_text(encoding="utf-8"))
        self.assertEqual(sorted(r["rows"],key=lambda x:x["id"]),sorted(actual["rows"],key=lambda x:x["id"]))
        self.assertEqual(set(r["sourceIds"]),set(actual["sourceRecords"]))
if __name__=="__main__":unittest.main()
