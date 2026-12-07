import io
import sys
import unittest
from datetime import timedelta
from decimal import Decimal
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"tools"))
from paradis_elhub_import import aggregate,month_bounds,source_url,timestamp

HEADER="STARTTID;SLUTTID;KOMMUNE;KOMMUNENUMMER;FORBRUKSGRUPPE;VOLUM_KWH;ANTALL_MÅLEPUNKT\n"
START=timestamp("2025-01-01T00:00:00+01:00")
END=START+timedelta(hours=1)
ROWS=[f"2025-01-01T00:00:00+01:00;2025-01-01T01:00:00+01:00;Åseral;4224;{group};{value};3\n" for group,value in [("Privat","1,25"),("Industri","2,5"),("Forretning","0")]]
def sample(rows):
    return aggregate(io.StringIO(HEADER+"".join(rows)),START,END)

class ImportTests(unittest.TestCase):
    def test_sum_and_filter(self):
        sums,hours=sample(ROWS+[ROWS[0].replace(";4224;",";4225;")])
        self.assertEqual(hours,1)
        self.assertEqual(sums,{"private":Decimal("1.25"),"industry":Decimal("2.5"),"business":Decimal(0)})
    def test_missing(self):
        with self.assertRaisesRegex(ValueError,"incomplete"):
            sample(ROWS[:2])
    def test_duplicate(self):
        with self.assertRaisesRegex(ValueError,"duplicate"):
            sample(ROWS+[ROWS[0]])
    def test_blank(self):
        with self.assertRaisesRegex(ValueError,"missing"):
            sample([ROWS[0].replace(";1,25;",";;"),*ROWS[1:]])
    def test_unknown_group(self):
        with self.assertRaisesRegex(ValueError,"unknown"):
            sample([ROWS[0].replace("Privat","Other"),*ROWS[1:]])
    def test_negative(self):
        with self.assertRaisesRegex(ValueError,"invalid volume"):
            sample([ROWS[0].replace("1,25","-1"),*ROWS[1:]])
    def test_schema(self):
        with self.assertRaisesRegex(ValueError,"schema"):
            aggregate(io.StringIO("other\n"),START,END)
    def test_summer_time(self):
        for month,hours in [(3,743),(10,745)]:
            start,end=month_bounds(2025,month)
            self.assertEqual((end-start).total_seconds()/3600,hours)
        self.assertEqual(sum((month_bounds(2025,m)[1]-month_bounds(2025,m)[0]).total_seconds()/3600 for m in range(1,13)),8760)
        self.assertNotEqual(timestamp("2025-10-26T02:00:00+02:00"),timestamp("2025-10-26T02:00:00+01:00"))
    def test_url(self):
        self.assertEqual(source_url(2025,1),"https://data.elhub.no/download/consumption_per_group_municipality_hour/2025/consumption_per_group_municipality_hour-all-no-2025-01-00.csv")

if __name__=="__main__":
    unittest.main()
