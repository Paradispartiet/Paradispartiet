import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"tools"))
from paradis_ssb_farm_work_r770 import query
class Test(unittest.TestCase):
    def setUp(self):
        self.m={"variables":[{"code":"Region","values":["4224","42"],"valueTexts":["Åseral","Agder"]},{"code":"Tid","values":["1999","2010","2023"],"valueTexts":["1999","2010","2023"]},{"code":"ContentsCode","values":["A"],"valueTexts":["Arbeid"]}]}
    def test_municipal(self):
        self.assertEqual([x["selection"]["values"] for x in query(self.m,1999,"4224")["query"]],[["4224"],["1999"],["A"]])
    def test_regional(self):
        self.assertEqual(query(self.m,2023,"all-published-regions")["query"][0]["selection"]["values"],["4224","42"])
    def test_missing_year(self):
        with self.assertRaises(ValueError):query(self.m,2025,"4224")
if __name__=="__main__":unittest.main()
