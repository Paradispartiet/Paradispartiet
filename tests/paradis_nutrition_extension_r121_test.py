import json,hashlib,math,unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def read(n):return json.loads((ROOT/"docs"/n).read_text(encoding="utf-8"))
class AdditionalNutrition(unittest.TestCase):
    def test_register(self):
        a=read("REGJERING-NAERINGSREFERANSER-R112.json")
        b=read("REGJERING-MIKRONAERING-REFERANSER-R118.json")
        r=read("REGJERING-NAERINGSUTVIDELSE-R121.json")
        self.assertEqual(r["sources"],a["sources"])
        self.assertEqual(r["baselineArtifact"],b["baselineArtifact"])
        self.assertEqual(len(r["rows"]),240)
        self.assertEqual(len({x["id"] for x in r["rows"]}),240)
        self.assertEqual(len({x["foodId"] for x in r["rows"]}),20)
        self.assertEqual(len(r["sourceIds"]),28)
        old={x["id"] for x in a["rows"]+b["rows"]}
        for x in r["rows"]:
            self.assertNotIn(x["id"],old)
            self.assertTrue(math.isfinite(x["value"]) and x["value"]>=0)
            self.assertIn(x["sourceId"],r["sourceIds"])
            self.assertEqual(x["basis"],"per-100g-edible-food")
            for k in ("physicalSupply","selfSufficiency","actualWorkMinutes","localShare"):self.assertIsNone(x[k])
    def test_original_archive(self):
        r=read("REGJERING-NAERINGSUTVIDELSE-R121.json")
        raw={}
        for k in ("foods","nutrients","sources"):
            data=(ROOT/"baseline-r112"/(k+".json")).read_bytes()
            self.assertEqual(hashlib.sha256(data).hexdigest(),r["sources"][k]["sha256"])
            raw[k]=json.loads(data)[k]
        foods={f["foodId"]:f for f in raw["foods"]}
        nutrients={n["nutrientId"]:n for n in raw["nutrients"]}
        sources={s["sourceId"]:s for s in raw["sources"]}
        for x in r["rows"]:
            f=foods[x["foodId"]]
            n=next(n for n in f["constituents"] if n["nutrientId"]==x["nutrientId"])
            self.assertEqual(f["foodName"],x["foodName"])
            self.assertEqual(n["quantity"],x["value"])
            self.assertEqual(n["unit"],x["unit"])
            self.assertEqual(nutrients[x["nutrientId"]]["unit"],x["unit"])
            self.assertEqual(n["sourceId"],x["sourceId"])
            self.assertIn(x["sourceId"],sources)
if __name__=="__main__":unittest.main()
