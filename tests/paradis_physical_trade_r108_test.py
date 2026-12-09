import io
import json
import sys
import unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"tools"))
from paradis_physical_trade_r108 import parse_csv,load_plan,FIELDS,audit_countries

HEADER=";".join(FIELDS)+"\n"
def run(*rows):
    return parse_csv(io.StringIO(HEADER+"\n".join(rows)+"\n"))

class TradeMassTest(unittest.TestCase):
    def test_actual_source_header(self):
        raw,groups=parse_csv(io.StringIO("AARGANG;IMPEKS;varenr_aar;OBLAND;VNR_M2;M1_SUM;M2_SUM;V_SUM\n2025;1;10010001;SE;1;10;;20\n"))
        self.assertEqual(raw[0]["hs8"],"10010001")
        self.assertEqual(groups[0]["value"],10)

    def test_source_vintage(self):
        rows,groups=run("2025;1;02012001_1998;DE;1;120;;200")
        self.assertEqual(rows[0]["hs8"],"02012001")
        self.assertEqual(rows[0]["sourceCommodityId"],"02012001_1998")
        self.assertEqual(rows[0]["commodityVintage"],"1998")
        self.assertEqual(next(g for g in groups if g["hs4"]=="0201" and g["direction"]=="1")["value"],120)

    def test_vintage_not_observation_year(self):
        with self.assertRaises(ValueError):run("1998;1;02012001_1998;DE;1;120;;200")

    def test_ambiguous_same_commodity(self):
        with self.assertRaises(ValueError):run("2025;1;02012001_1998;DE;1;120;;200","2025;1;02012001_2025;DE;1;100;;200")

    def test_bad_suffix(self):
        with self.assertRaises(ValueError):run("2025;1;02012001_abc;DE;1;120;;200")

    def test_aggregate(self):
        raw,groups=run("2025;1;10010001;SE;1;10;;20","2025;1;10010002;DK;K;20;19;30","2025;2;10010001;SE;1;4;;5")
        self.assertEqual(len(raw),3)
        self.assertEqual(next(g for g in groups if g["hs4"]=="1001" and g["direction"]=="1")["value"],30)
        self.assertEqual(next(g for g in groups if g["hs4"]=="1001" and g["direction"]=="2")["value"],4)
    def test_absent(self):
        _,g=run("2025;1;10010001;SE;1;10;;20")
        self.assertIsNone(next(x for x in g if x["hs4"]=="1001" and x["direction"]=="2")["value"])
    def test_missing(self):
        _,g=run("2025;1;10010001;SE;1;10;;20","2025;1;10010002;DK;1;:;;20")
        self.assertIsNone(next(x for x in g if x["hs4"]=="1001" and x["direction"]=="1")["value"])
    def test_duplicate(self):
        row="2025;1;10010001;SE;1;10;;20"
        with self.assertRaises(ValueError):run(row,row)
    def test_wrong_unit(self):
        with self.assertRaises(ValueError):run("2025;1;10010001;SE;2;10;;20")
    def test_wrong_year(self):
        with self.assertRaises(ValueError):run("2024;1;10010001;SE;1;10;;20")
    def test_no_total_country(self):
        with self.assertRaises(ValueError):run("2025;1;10010001;00;1;10;;20")
    def test_country_audit(self):
        rows,_=run("2025;1;10010001;SE;1;10;;20")
        payload=json.dumps({"codes":[{"code":"SE","name":"Sverige","level":"1","parentCode":""}]}).encode()
        self.assertEqual(audit_countries(rows,payload)["codes"],{"SE":"Sverige"})
        with self.assertRaises(ValueError):audit_countries([{"country":"ZZ"}],payload)

    def test_derived_register(self):
        r=json.loads((ROOT/"docs/REGJERING-NASJONALE-HANDELSMENGDER-R108.json").read_text(encoding="utf-8"))
        self.assertEqual(len(r["groups"]),22)
        self.assertEqual(len({g["id"] for g in r["groups"]}),22)
        self.assertEqual(sum(g["sourceRows"] for g in r["groups"]),2841)
        self.assertEqual(r["countryAudit"]["classification"],100)
        self.assertEqual(r["countryAudit"]["date"],"2025-12-31")
        self.assertEqual(r["countryAudit"]["count"],141)
        self.assertEqual(len(r["countryAudit"]["codes"]),141)
        self.assertRegex(r["countryAudit"]["sha256"],r"^[a-f0-9]{64}$")
        for g in r["groups"]:
            self.assertEqual(g["unit"],"kg")
            self.assertIsNone(g["selfSufficiency"])
            self.assertIsNone(g["localShare"])
            self.assertIsNone(g["actualWorkMinutes"])
            self.assertEqual(g["missingRows"],0)

    def test_plan(self):
        p=load_plan(ROOT/"docs/REGJERING-FYSISK-HANDEL-KILDEPLAN-R108.json")
        self.assertEqual(len(p["groups"]),11)
        self.assertIsNone(p["selfSufficiency"])
if __name__=="__main__":unittest.main()
