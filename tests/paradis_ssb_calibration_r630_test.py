import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"tools"))
from paradis_ssb_calibration_r630 import national_query
class TestQuery(unittest.TestCase):
    def meta(self):return {"variables":[{"code":"Naring","values":["A","B"],"valueTexts":["A","B"]},{"code":"ContentsCode","values":["a","b"],"valueTexts":["Timeverk","Årsverk"]},{"code":"Tid","values":["2024","2025"],"valueTexts":["2024","2025"]}]}
    def test_query(self):
        q=national_query(self.meta())
        self.assertEqual(q["query"][2]["selection"]["values"],["2025"])
        self.assertEqual(q["query"][1]["selection"]["values"],["a","b"])
    def test_year(self):
        m=self.meta();m["variables"][2]["values"]=["2023","2024"]
        with self.assertRaises(ValueError):national_query(m)
    def test_duplicate(self):
        m=self.meta();m["variables"][0]["values"]=["A","A"]
        with self.assertRaises(ValueError):national_query(m)
    def test_dimension(self):
        m=self.meta();m["variables"].append(m["variables"][0])
        with self.assertRaises(ValueError):national_query(m)
if __name__=="__main__":unittest.main()
