"""R11.7: local age/sex counts, with independently returned totals."""
import argparse
import json
import re
from pathlib import Path
from paradis_ssb_services import run
TABLE="07459"
REGION="4224"
YEAR="2025"

def query_population(meta):
    variables=meta["variables"]
    codes=[v["code"] for v in variables]
    if len(codes)!=5 or set(codes)!={"Region","Kjonn","Alder","ContentsCode","Tid"}:
        raise ValueError("Unexpected population dimensions: "+str(codes))
    chosen={}
    for v in variables:
        k,values,labels=v["code"],v["values"],v["valueTexts"]
        if len(values)!=len(set(values)) or len(values)!=len(labels):
            raise ValueError("Invalid category metadata")
        pairs=list(zip(values,labels))
        if k=="Region":
            select=[c for c,l in pairs if c==REGION and "åseral" in l.casefold()]
        elif k=="Tid":
            select=[c for c,l in pairs if c==YEAR]
        elif k=="ContentsCode":
            select=[c for c,l in pairs if l.strip().casefold() in {"personer","befolkning","folkemengde"}]
        elif k=="Kjonn":
            select=[c for c,l in pairs if l.strip().casefold() in {"menn","kvinner","begge kjønn","i alt","alle"}]
            names={l.strip().casefold() for c,l in pairs if c in select}
            if len(select)!=2 or names!={"menn","kvinner"}:
                raise ValueError("Need two sex groups: "+str(pairs))
        else:
            ages=[]
            total=[]
            top=[]
            for c,l in pairs:
                label=l.strip().casefold()
                m=re.fullmatch(r"(\d+)\s*år",label)
                u=re.fullmatch(r"(\d+)\s*år\s*(?:eller eldre|og over|og eldre|eller over)",label)
                if label in {"alle aldre","i alt","totalt"}:total.append(c)
                elif m:ages.append((int(m.group(1)),c))
                elif u:top.append((int(u.group(1)),c))
            if total or len(top)!=1 or top[0][0]<90 or top[0][0]>130:
                raise ValueError("Need only single ages and one open-ended class")
            if sorted(a for a,c in ages)!=list(range(top[0][0])):
                raise ValueError("Age coverage not contiguous")
            select=[c for a,c in sorted(ages)]+[top[0][1]]
        if not select or (k in {"Region","Tid","ContentsCode"} and len(select)!=1):
            raise ValueError("Selection not unique: "+k+" "+str(pairs)[:1000])
        chosen[k]=select
    return {"query":[{"code":k,"selection":{"filter":"item","values":v}} for k,v in chosen.items()],"response":{"format":"json-stat2"}}

def query_total(meta):
    variables=meta["variables"]
    if len(variables)!=3 or {v["code"] for v in variables}!={"Region","ContentsCode","Tid"}:
        raise ValueError("Unexpected population total dimensions")
    selected={}
    for v in variables:
        k=v["code"]
        pairs=list(zip(v["values"],v["valueTexts"]))
        if k=="Region":
            choices=[c for c,l in pairs if c==REGION and "åseral" in l.casefold()]
        elif k=="Tid":
            choices=[c for c,l in pairs if c==YEAR]
        else:
            choices=[c for c,l in pairs if l.strip().casefold()=="befolkning 1. januar"]
        if len(choices)!=1:
            raise ValueError("Total selection not unique: "+k+" "+str(pairs)[:1000])
        selected[k]=choices
    return {"query":[{"code":k,"selection":{"filter":"item","values":v}} for k,v in selected.items()],"response":{"format":"json-stat2"}}

def query_demography(meta):
    return query_population(meta) if any(v["code"]=="Alder" for v in meta["variables"]) else query_total(meta)

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--output",type=Path,required=True)
    a=p.parse_args()
    run(a.output,(TABLE,"06913"),query_builder=query_demography,region=REGION,year=YEAR)
