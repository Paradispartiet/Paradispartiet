import sys
import unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools"))
from paradis_wild_catch_r109 import query_catch,load_plan
def v(code,values,labels,**extra):
    return {"code":code,"values":values,"valueTexts":labels,**extra}
class CatchTest(unittest.TestCase):
    def setUp(self):
        self.meta={"title":"Fangst av norske fartøy etter art og redskap","variables":[v("Fangstår",["2024","2025"],["2024","2025"]),v("Statistikkvariabel",["R","V"],["Rundvekt (tonn)","Fangstverdi (1000 kr)"]),v("Art.",["L","T"],["Lodde","Torsk"]),v("Landingsnasjon",["0","NO"],["Alle land","Norge"]),v("Redskap",["0","1"],["I alt","Trål"])]}
    def test_bounded_query(self):
        q,m,y,a=query_catch(self.meta)
        self.assertEqual({x["code"]:x["selection"]["values"] for x in q["query"]},{"Fangstår":["2025"],"Statistikkvariabel":["R"],"Art.":["L","T"],"Landingsnasjon":["0"],"Redskap":["0"]})
        self.assertEqual((m,y,a),("Statistikkvariabel","Fangstår","Art."))
    def test_no_norwegian_only_landing_fallback(self):
        self.meta["variables"][3]=v("Landingsnasjon",["NO"],["Norge"])
        with self.assertRaises(ValueError):query_catch(self.meta)
    def test_no_value_fallback(self):
        self.meta["variables"][1]=v("Statistikkvariabel",["V"],["Fangstverdi (1000 kr)"])
        with self.assertRaises(ValueError):query_catch(self.meta)
    def test_no_foreign_vessel(self):
        self.meta["title"]="Fangst av utenlandske fartøy"
        with self.assertRaises(ValueError):query_catch(self.meta)
    def test_no_ambiguous_total(self):
        self.meta["variables"][4]=v("Redskap",["0","1"],["I alt","Totalt"])
        with self.assertRaises(ValueError):query_catch(self.meta)
    def test_no_unknown_dimension(self):
        self.meta["variables"].append(v("Fangstområde",["0"],["I alt"]))
        with self.assertRaises(ValueError):query_catch(self.meta)
    def test_plan(self):
        p=load_plan(ROOT/"docs/REGJERING-VILLFISK-KILDEPLAN-R109.json")
        self.assertEqual(p["relatedTaskId"],"MAT-02")
        self.assertIsNone(p["selfSufficiency"])
if __name__=="__main__":unittest.main()
