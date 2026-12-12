import json,sys,tempfile,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"tools"))
from paradis_ssb_workforce_r720 import load_plan,verify,TABLES
from paradis_ssb_services import query_for
ROOT=Path(__file__).resolve().parents[1]
class Tests(unittest.TestCase):
    def test_plan(self):
        self.assertEqual(load_plan(ROOT/"docs/REGJERING-ASERAL-ARBEIDSKILDEPLAN-R720.json"),TABLES)
    def test_query(self):
        m={"variables":[{"code":"Region","values":["4224","42"],"valueTexts":["Åseral","Agder"]},{"code":"Tid","values":["2024","2025"],"valueTexts":["2024","2025"]},{"code":"ContentsCode","values":["A"],"valueTexts":["Personer"]}]}
        self.assertEqual([x["selection"]["values"] for x in query_for(m)["query"]],[["4224"],["2025"],["A"]])
    def test_missing(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d);(p/"manifest.json").write_text(json.dumps({"region":"4224","year":"2025","actualWorkMinutes":None,"tables":[],"errors":[{"table":"11616"}]}))
            with self.assertRaises(SystemExit):verify(p,TABLES)
if __name__=="__main__":unittest.main()
