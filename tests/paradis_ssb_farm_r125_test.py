import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"tools"))
from paradis_ssb_farm_r125 import query_for_year,verify_cell
class FarmImport(unittest.TestCase):
    def test_year(self):
        m={"variables":[{"code":"Region","values":["4224"],"valueTexts":["Åseral"]},{"code":"Tid","values":["2020","2025"],"valueTexts":["2020","2025"]},{"code":"ContentsCode","values":["A"],"valueTexts":["Arbeidsinnsats i alt"]}]}
        self.assertEqual(query_for_year(m,2020)["query"][1]["selection"]["values"],["2020"])
        with self.assertRaises(ValueError):query_for_year(m,2024)
    def test_exact_cell(self):
        e={"id":"13199:women-hours","table":"13199","year":2020,"label":"Arbeidsinnsats i alt","sex":"Kvinner","unit":"1000 h","value":15}
        c={"index":1,"codes":{"Region":"4224","Tid":"2020","Kjonn":"2"},"labels":{"ContentsCode":"Arbeidsinnsats i alt","Kjonn":"Kvinner"},"unit":{"base":"1 000 timar"},"value":15,"status":None}
        self.assertEqual(verify_cell(e,[c])["value"],15)
        for bad in [[],[c,c],[{**c,"value":None}],[{**c,"value":16}],[{**c,"unit":{"base":"timer"}}],[{**c,"codes":{**c["codes"],"Tid":"2025"}}]]:
            with self.assertRaises(ValueError):verify_cell(e,bad)
    def test_nynorsk_count(self):
        e={"id":"06447:cattle","table":"06447","year":2025,"label":"Storfe i alt","sex":None,"unit":"animals","value":953}
        c={"index":0,"codes":{"Region":"4224","Tid":"2025"},"labels":{"Husdyr":"Storfe i alt"},"unit":{"base":"antal"},"value":953,"status":None}
        for unit in ("antal","antall"):
            self.assertEqual(verify_cell(e,[{**c,"unit":{"base":unit}}])["value"],953)
        with self.assertRaises(ValueError):verify_cell(e,[{**c,"unit":{"base":"dekar"}}])
if __name__=="__main__":unittest.main()
