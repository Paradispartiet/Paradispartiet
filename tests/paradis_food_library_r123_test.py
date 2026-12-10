import unittest,json,hashlib,math
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def read(n):return json.loads((ROOT/"docs"/n).read_text(encoding="utf-8"))
class LibraryTest(unittest.TestCase):
    def test_archive(self):
        r=read("REGJERING-MATVAREBIBLIOTEK-R123.json")
        raw={}
        for k in ("foods","nutrients","sources"):
            data=(ROOT/"baseline-r112"/(k+".json")).read_bytes()
            self.assertEqual(hashlib.sha256(data).hexdigest(),r["sources"][k]["sha256"])
            raw[k]=json.loads(data)[k]
        fidx={f["foodId"]:f for f in raw["foods"]}
        nidx={n["nutrientId"]:n for n in raw["nutrients"]}
        sidx={s["sourceId"]:s for s in raw["sources"]}
        old=read("REGJERING-NAERINGSREFERANSER-R112.json")
        oldids={x["foodId"] for x in old["rows"]}
        self.assertEqual(len(r["profiles"]),31)
        self.assertEqual(len({x["foodId"] for x in r["profiles"]}),31)
        self.assertEqual(len(r["metrics"]),36)
        count=0
        for p in r["profiles"]:
            self.assertNotIn(p["foodId"],oldids)
            f=fidx[p["foodId"]]
            self.assertEqual(f["foodName"],p["foodName"])
            self.assertEqual(len(p["cells"]),36)
            cidx={x["nutrientId"]:x for x in f["constituents"]}
            for m,(value,sid) in zip(r["metrics"],p["cells"]):
                self.assertTrue(math.isfinite(value) and value>=0)
                self.assertIn(sid,sidx)
                if m["metric"]=="energy-kcal":c=f["calories"];v=c["quantity"]
                elif m["metric"]=="edible-part":c=f["ediblePart"];v=c["percent"]
                else:
                    c=cidx[m["nutrientId"]];v=c["quantity"]
                    self.assertEqual(nidx[m["nutrientId"]]["unit"],m["unit"])
                if m["metric"]!="edible-part":self.assertEqual(c["unit"],m["unit"])
                self.assertEqual(v,value)
                self.assertEqual(c["sourceId"],sid)
                count+=1
        self.assertEqual(count,1116)
if __name__=="__main__":unittest.main()
