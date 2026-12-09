import sys
import json
import unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools"))
from paradis_food_composition_r112 import extract,load_plan,METRICS

class CompositionTest(unittest.TestCase):
    def setUp(self):
        self.plan={"foods":[{"name":"Testmat, rå","group":"grain"}]}
        self.nutrients=[{"nutrientId":k,"unit":u} for k,u in METRICS.values()]
        self.sources=[{"sourceId":"s","description":"Testkilde"}]
        self.food={"foodId":"01.001","foodName":"Testmat, rå","foodGroupId":"1","calories":{"quantity":120,"unit":"kcal","sourceId":"s"},"ediblePart":{"percent":90,"sourceId":"s"},"constituents":[{"nutrientId":k,"quantity":10,"unit":u,"sourceId":"s"} for k,u in METRICS.values()]}
    def run_extract(self,food=None):
        return extract(self.plan,[self.food] if food is None else food,self.nutrients,self.sources)
    def test_observed_api_nutrient_ids(self):
        self.assertEqual(METRICS["carbohydrate"],("Karbo","g"))
        self.assertEqual(METRICS["fiber"],("Fiber","g"))
        self.assertEqual(METRICS["protein"],("Protein","g"))
        self.assertEqual(METRICS["fat"],("Fett","g"))
        self.assertEqual(METRICS["water"],("Vann","g"))
    def test_exact(self):
        r=self.run_extract()
        self.assertEqual(len(r["rows"]),7)
        self.assertEqual(len(r["errors"]),0)
        self.assertEqual(r["rows"][1]["basis"],"percent-of-food-as-described")
        self.assertEqual(r["rows"][0]["value"],120)
        self.assertEqual(r["rows"][0]["basis"],"per-100g-edible-food")
    def test_missing_not_zero(self):
        self.food["calories"]["quantity"]=None
        self.assertIsNone(self.run_extract()["rows"][0]["value"])
    def test_explicit_zero(self):
        self.food["calories"]["quantity"]=0
        self.assertEqual(self.run_extract()["rows"][0]["value"],0)
    def test_no_fuzzy(self):
        self.food["foodName"]="Testmat, kokt"
        self.assertEqual(len(self.run_extract()["errors"]),1)
    def test_ambiguous_name(self):
        self.assertEqual(len(self.run_extract([self.food,{**self.food,"foodId":"01.002"}])["errors"]),1)
    def test_wrong_unit(self):
        self.food["calories"]["unit"]="kJ"
        self.assertEqual(len(self.run_extract()["errors"]),1)
    def test_unknown_source(self):
        self.food["ediblePart"]["sourceId"]="unknown"
        self.assertEqual(len(self.run_extract()["errors"]),1)
    def test_out_of_range(self):
        self.food["ediblePart"]["percent"]=101
        self.assertEqual(len(self.run_extract()["errors"]),1)
    def test_nulls(self):
        for r in self.run_extract()["rows"]:
            for k in ("physicalSupply","selfSufficiency","actualWorkMinutes","localShare"):
                self.assertIsNone(r[k])
    def test_saved_register(self):
        p=ROOT/"docs/REGJERING-NAERINGSREFERANSER-R112.json"
        r=json.loads(p.read_text(encoding="utf-8"))
        self.assertEqual(r["status"],"source-cell-checked-food-composition")
        self.assertEqual(len(r["rows"]),140)
        self.assertEqual(len({x["id"] for x in r["rows"]}),140)
        self.assertEqual(len({x["foodId"] for x in r["rows"]}),20)
        self.assertEqual(len(r["sourceRecords"]),28)
        self.assertEqual(sum(x["value"] is not None for x in r["rows"]),136)
        self.assertEqual(sum(x["value"] is None for x in r["rows"]),4)
        for x in r["rows"]:
            if x["value"] is None:
                self.assertEqual(x["metric"],"edible-part")
                self.assertEqual(x["status"],"missing")
            else:
                self.assertIn(x["sourceId"],r["sourceRecords"])
                self.assertEqual(x["status"],"source-numeric")
            self.assertEqual(x["id"],"MVT:"+x["foodId"]+":"+x["metric"])
            for k in ("physicalSupply","selfSufficiency","actualWorkMinutes","localShare"):
                self.assertIsNone(x[k])
    def test_plan(self):
        self.assertEqual(len(load_plan(ROOT/"docs/REGJERING-NAERINGSKILDEPLAN-R112.json")["foods"]),20)

if __name__=="__main__":unittest.main()
