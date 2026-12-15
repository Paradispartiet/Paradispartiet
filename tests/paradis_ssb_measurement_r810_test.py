import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"tools"))
from paradis_ssb_measurement_r810 import query
class Test(unittest.TestCase):
    def setUp(self):
        self.m={"variables":[{"code":"Region","values":["4224","42"],"valueTexts":["Åseral","Agder"]},{"code":"Tid","values":["2025","2025K1","2025K2","2025K3","2025K4"],"valueTexts":["2025","Q1","Q2","Q3","Q4"]},{"code":"ContentsCode","values":["A"],"valueTexts":["A"]}]}
    def test_quarters(self):
        self.assertEqual(query(self.m,["2025K1","2025K2","2025K3","2025K4"],"municipal")["query"][1]["selection"]["values"],["2025K1","2025K2","2025K3","2025K4"])
    def test_municipal(self):
        self.assertEqual(query(self.m,["2025"],"municipal")["query"][0]["selection"]["values"],["4224"])
    def test_national(self):
        self.assertEqual(query({"variables":self.m["variables"][1:]},["2025"],"national")["query"][0]["selection"]["values"],["2025"])
    def test_missing_period(self):
        with self.assertRaises(ValueError):query(self.m,["2024"],"municipal")
    def test_wrong_boundary(self):
        with self.assertRaises(ValueError):query(self.m,["2025"],"national")
    def test_national_eak(self):
        m={"variables":[{"code":"Region","values":["EAK"],"valueTexts":["Landet"]},*self.m["variables"][1:]]}
        self.assertEqual(query(m,["2025"],"national-eak")["query"][0]["selection"]["values"],["EAK"])
        with self.assertRaises(ValueError):query(m,["2025"],"municipal")
        with self.assertRaises(ValueError):query(self.m,["2025"],"national-eak")
if __name__=="__main__":unittest.main()
