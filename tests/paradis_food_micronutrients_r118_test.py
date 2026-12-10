import sys
import copy
import unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools"))
from paradis_food_composition_r112 import METRICS as BASE_METRICS,extract
from paradis_food_micronutrients_r118 import METRICS,extend,read_inputs
class MicroTest(unittest.TestCase):
    def setUp(self):
        self.sources=[{"sourceId":"s","description":"Synthetic fixture only"}]
        self.nutrients=[{"nutrientId":nid,"unit":u} for nid,u in list(BASE_METRICS.values())+list(METRICS.values())]
        self.foods=[{"foodId":str(i),"foodName":"Test "+str(i),"calories":{"quantity":123,"unit":"kcal","sourceId":"s"},"ediblePart":{"percent":95,"sourceId":"s"},"constituents":[{"nutrientId":nid,"quantity":1,"unit":u,"sourceId":"s"} for nid,u in list(BASE_METRICS.values())+list(METRICS.values())]} for i in range(20)]
        old=extract({"foods":[{"name":f["foodName"],"group":"grain"} for f in self.foods]},self.foods,self.nutrients,self.sources)
        self.baseline=copy.deepcopy({"status":"source-cell-checked-food-composition",**old})
    def run_extension(self):
        return extend(self.baseline,self.foods,self.nutrients,self.sources)
    def rec(self,nid):
        return next(x for x in self.foods[0]["constituents"] if x["nutrientId"]==nid)
    def test_exact(self):
        rows,sources=self.run_extension()
        self.assertEqual(len(rows),340)
        self.assertEqual(len({x["id"] for x in rows}),340)
        self.assertEqual(len(sources),1)
        self.assertTrue(all(x["basis"]=="per-100g-edible-food" for x in rows))
    def test_missing(self):
        self.rec("I")["quantity"]=None
        rows,_=self.run_extension()
        self.assertIsNone(next(x for x in rows if x["id"]=="MVT:0:iodine")["value"])
    def test_zero(self):
        self.rec("I")["quantity"]=0
        rows,_=self.run_extension()
        self.assertEqual(next(x for x in rows if x["id"]=="MVT:0:iodine")["value"],0)
    def test_baseline_change(self):
        self.rec("Protein")["quantity"]=2
        with self.assertRaises(ValueError):self.run_extension()
    def test_source_change(self):
        self.sources[0]["description"]="Other source"
        self.assertEqual(self.baseline["sourceRecords"]["s"]["description"],"Synthetic fixture only")
        with self.assertRaises(ValueError):self.run_extension()
    def test_wrong_unit(self):
        self.rec("I")["unit"]="mg"
        with self.assertRaises(ValueError):self.run_extension()
    def test_wrong_source(self):
        self.rec("I")["sourceId"]="unknown"
        with self.assertRaises(ValueError):self.run_extension()
    def test_wrong_metadata(self):
        next(n for n in self.nutrients if n["nutrientId"]=="I")["unit"]="mg"
        with self.assertRaises(ValueError):self.run_extension()
    def test_plan(self):
        self.assertEqual(len(read_inputs()["rows"]),140)
if __name__=="__main__":unittest.main()
