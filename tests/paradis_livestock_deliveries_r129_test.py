import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"tools"))
from paradis_livestock_deliveries_r129 import parse,parse_number,git_hash
class ImportTests(unittest.TestCase):
    def test_aggregate(self):
        raw="orgnr;navn;komnr;kumelk_liter;geitemelk_liter\n111111111;TEST;4224;20;\n222222222;TEST;4224;30;0\n333333333;TEST;4225;500;7\n".encode()
        r=parse(raw,["kumelk_liter","geitemelk_liter"],"4224")
        self.assertEqual(r["localRows"],2)
        self.assertEqual(r["allRows"],3)
        self.assertEqual(r["fields"][0]["completeReportedSum"],"50")
        self.assertEqual(r["fields"][1]["reportedSum"],"0")
        self.assertEqual(r["fields"][1]["blank"],1)
        self.assertIsNone(r["fields"][1]["completeReportedSum"])
        self.assertNotIn("111111111",str(r))
        self.assertNotIn("TEST",str(r))
    def test_nynorsk_and_decimal(self):
        r=parse("ORGNR;NAVN;KOMNR;VÆR_KG;RÅNE_KG\n111111111;Test;4224;2,3;0\n".encode(),["vaer_kg","raane_kg"],"4224")
        self.assertEqual(r["fields"][0]["reportedSum"],"2.3")
    def test_fail_closed(self):
        head="orgnr;navn;komnr;kumelk_liter\n"
        for body in ["111111111;X;4225;0\n","111111111;X;4224;1\n111111111;X;4224;2\n","111111111;X;4224;-1\n","111111111;X;4224\n","111111111;X;4224;NaN\n","111111111;X;xx;0\n"]:
            with self.assertRaises(ValueError):parse((head+body).encode(),["kumelk_liter"],"4224")
    def test_hash(self):
        self.assertEqual(git_hash(b"hello\n"),"ce013625030ba8dba906f756967f9e9ca394464a")
if __name__=="__main__":unittest.main()
