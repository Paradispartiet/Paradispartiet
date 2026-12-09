import sys
import unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools"))
from paradis_wild_catch_r109 import query_catch,load_plan,SPECIES
def v(code,values,labels=None,**extra):
    return {"code":code,"values":values,"valueTexts":labels or values,**extra}
class CatchTest(unittest.TestCase):
    def setUp(self):
        self.meta={"title":"F.06.002 Fangst av norske fartøy etter landingsnasjon, art og redskap (2000-2025)","variables":[v("Fangstår",["2024","2025"]),v("Landingsnasjon",["NORGE","DANMARK"]),v("Art",SPECIES+["0120007 Laks"]),v("Redskap",["51 Bunntrål","90 Oppdrett"]),v("Statistisk variabel",["Fangstverdi (1000 kr)","Rundvekt (tonn)"])]}
    def test_bounded_query(self):
        q,m,y,a=query_catch(self.meta)
        self.assertEqual({x["code"]:x["selection"]["values"] for x in q["query"]},{"Fangstår":["2025"],"Landingsnasjon":["NORGE","DANMARK"],"Art":SPECIES,"Redskap":["51 Bunntrål"],"Statistisk variabel":["Rundvekt (tonn)"]})
        self.assertEqual((m,y,a),("Statistisk variabel","Fangstår","Art"))
    def test_no_norwegian_only_landing_fallback(self):
        self.meta["variables"][1]=v("Landingsnasjon",["NORGE"])
        with self.assertRaises(ValueError):query_catch(self.meta)
    def test_no_value_fallback(self):
        self.meta["variables"][4]=v("Statistisk variabel",["Fangstverdi (1000 kr)"])
        with self.assertRaises(ValueError):query_catch(self.meta)
    def test_no_foreign_vessel(self):
        self.meta["title"]="Fangst av utenlandske fartøy"
        with self.assertRaises(ValueError):query_catch(self.meta)
    def test_no_total_mixed_with_details(self):
        self.meta["variables"][3]=v("Redskap",["51 Bunntrål","90 Oppdrett","Totalt"])
        with self.assertRaises(ValueError):query_catch(self.meta)
    def test_no_unknown_dimension(self):
        self.meta["variables"].append(v("Fangstområde",["0"]))
        with self.assertRaises(ValueError):query_catch(self.meta)
    def test_no_missing_species(self):
        self.meta["variables"][2]=v("Art",SPECIES[:-1])
        with self.assertRaises(ValueError):query_catch(self.meta)
    def test_no_aquaculture_ambiguity(self):
        self.meta["variables"][3]=v("Redskap",["51 Bunntrål"])
        with self.assertRaises(ValueError):query_catch(self.meta)
    def test_plan(self):
        p=load_plan(ROOT/"docs/REGJERING-VILLFISK-KILDEPLAN-R109.json")
        self.assertEqual(p["relatedTaskId"],"MAT-02")
        self.assertIsNone(p["selfSufficiency"])
if __name__=="__main__":unittest.main()
