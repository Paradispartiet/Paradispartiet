import copy
import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from paradis_ssb_services import query_for, validate, sha, cell_records

META = {"title":"Synthetic test","variables":[{"code":"Region","values":["4224","0301"],"valueTexts":["Åseral","Oslo"]},{"code":"ContentsCode","values":["a","b"],"valueTexts":["A","B"]},{"code":"Tid","values":["2024","2025"],"valueTexts":["2024","2025"]}]}
DATA = {"class":"dataset","id":["Region","ContentsCode","Tid"],"size":[1,2,1],"dimension":{"Region":{"category":{"index":{"4224":0},"label":{"4224":"Åseral"}}},"ContentsCode":{"category":{"index":{"a":0,"b":1},"label":{"a":"A","b":"B"}}},"Tid":{"category":{"index":{"2025":0},"label":{"2025":"2025"}}}},"value":[0,None],"status":{"1":":"}}

class ImportTest(unittest.TestCase):
    def test_selection(self):
        q=query_for(META)
        self.assertEqual(q["query"][0]["selection"]["values"],["4224"])
        self.assertEqual(q["query"][2]["selection"]["values"],["2025"])
    def test_kostra_region(self):
        d=copy.deepcopy(META);d["variables"][0]["code"]="KOKkommuneregion0000"
        q=query_for(d)
        self.assertEqual(q["query"][0]["code"],"KOKkommuneregion0000")
        self.assertEqual(q["query"][0]["selection"]["values"],["4224"])
        data=copy.deepcopy(DATA);data["id"][0]="KOKkommuneregion0000";data["dimension"]["KOKkommuneregion0000"]=data["dimension"].pop("Region")
        self.assertEqual(validate(data,q)["numericCells"],1)
    def test_ambiguous_region(self):
        d=copy.deepcopy(META);extra=copy.deepcopy(d["variables"][0]);extra["code"]="KOKkommuneregion0000";d["variables"].append(extra)
        with self.assertRaises(ValueError):query_for(d)
    def test_wrong_kostra_region_label(self):
        d=copy.deepcopy(META);d["variables"][0]["code"]="KOKkommuneregion0000";d["variables"][0]["valueTexts"][0]="Wrong municipality"
        with self.assertRaises(ValueError):query_for(d)
    def test_zero_and_missing(self):
        self.assertEqual(validate(DATA,query_for(META))["numericCells"],1)
        self.assertEqual(validate(DATA,query_for(META))["missingCells"],1)
    def test_sparse(self):
        d=copy.deepcopy(DATA);d["value"]={"0":0}
        self.assertEqual(validate(d,query_for(META))["missingCells"],1)
    def test_wrong_region(self):
        d=copy.deepcopy(DATA);d["dimension"]["Region"]["category"]["index"]={"0301":0}
        with self.assertRaises(ValueError):validate(d,query_for(META))
    def test_wrong_year(self):
        d=copy.deepcopy(META);d["variables"][2]["values"]=["2023","2024"]
        with self.assertRaises(ValueError):query_for(d)
    def test_wrong_size(self):
        d=copy.deepcopy(DATA);d["value"]=[0]
        with self.assertRaises(ValueError):validate(d,query_for(META))
    def test_duplicate_dimension(self):
        d=copy.deepcopy(META);d["variables"].append(d["variables"][0])
        with self.assertRaises(ValueError):query_for(d)
    def test_missing_labels(self):
        d=copy.deepcopy(DATA);d["dimension"]["ContentsCode"]["category"]["label"]={}
        with self.assertRaises(ValueError):validate(d,query_for(META))
    def test_cell_records(self):
        d=copy.deepcopy(DATA)
        d["dimension"]["ContentsCode"]["category"]["unit"]={"a":{"base":"årsverk"}}
        rows=list(cell_records(d,query_for(META)))
        self.assertEqual(rows[0]["value"],0)
        self.assertEqual(rows[0]["unit"],{"base":"årsverk"})
        self.assertEqual(rows[1]["codes"]["ContentsCode"],"b")
        self.assertIsNone(rows[1]["value"])
        self.assertEqual(rows[1]["status"],":")
    def test_cell_records_sparse(self):
        d=copy.deepcopy(DATA);d["value"]={"1":7};d["status"]=["x",""]
        rows=list(cell_records(d,query_for(META)))
        self.assertIsNone(rows[0]["value"])
        self.assertEqual(rows[0]["status"],"x")
        self.assertEqual(rows[1]["value"],7)
    def test_cell_records_positions(self):
        d=copy.deepcopy(DATA);d["dimension"]["ContentsCode"]["category"]["index"]={"a":1,"b":0}
        self.assertEqual(list(cell_records(d,query_for(META)))[0]["codes"]["ContentsCode"],"b")
        d["dimension"]["ContentsCode"]["category"]["index"]={"a":0,"b":0}
        with self.assertRaises(ValueError):list(cell_records(d,query_for(META)))
    def test_checksum(self):
        self.assertEqual(sha(b"abc"),"ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")

if __name__=="__main__":unittest.main()
