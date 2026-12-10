import sys
import unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools"))
from paradis_ssb_demography_r117 import query_population,query_total
def v(code,values,labels):
    return {"code":code,"values":values,"valueTexts":labels}
class DemographyTest(unittest.TestCase):
    def setUp(self):
        self.meta={"variables":[v("Region",["4224","42"],["Åseral","Agder"]),v("Kjonn",["1","2"],["Menn","Kvinner"]),v("Alder",[str(i) for i in range(105)]+["105+"],[str(i)+" år" for i in range(105)]+["105 år eller eldre"]),v("ContentsCode",["P"],["Personer"]),v("Tid",["2025","2026"],["2025","2026"])]}
    def test_exact(self):
        q={x["code"]:x["selection"]["values"] for x in query_population(self.meta)["query"]}
        self.assertEqual(q["Region"],["4224"])
        self.assertEqual(q["Tid"],["2025"])
        self.assertEqual(len(q["Alder"]),106)
        self.assertEqual(len(q["Kjonn"]),2)
    def test_missing_age(self):
        a=self.meta["variables"][2]
        a["values"].pop(2);a["valueTexts"].pop(2)
        with self.assertRaises(ValueError):query_population(self.meta)
    def test_missing_sex(self):
        a=self.meta["variables"][1]
        a["values"].pop(0);a["valueTexts"].pop(0)
        with self.assertRaises(ValueError):query_population(self.meta)
    def test_wrong_region(self):
        self.meta["variables"][0]=v("Region",["42"],["Agder"])
        with self.assertRaises(ValueError):query_population(self.meta)
    def test_wrong_year(self):
        self.meta["variables"][-1]=v("Tid",["2026"],["2026"])
        with self.assertRaises(ValueError):query_population(self.meta)
    def test_total_query(self):
        m={"variables":[v("Region",["4224"],["Åseral"]),v("ContentsCode",["x","y"],["Befolkning 1. januar","Døde"]),v("Tid",["2025"],["2025"])]}
        self.assertEqual(query_total(m)["query"][1]["selection"]["values"],["x"])
if __name__=="__main__":unittest.main()
