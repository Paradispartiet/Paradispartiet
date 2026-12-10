export function reconcileDemography(reg){
 const check=(v,m)=>{if(!v)throw Error(m);};
 check(reg?.region==="4224"&&reg.year==="2025"&&reg.referenceDate==="2025-01-01"&&reg.scope==="population-age-sex-reference-not-energy-need","Ugyldig befolkningsregister");
 check(["actualWorkMinutes","localShare","physicalSupply","selfSufficiency"].every(k=>reg[k]===null),"Ukjente verdier må være null");
 check(Array.isArray(reg.rows)&&reg.rows.length>0,"Mangler befolkningsceller");
 const sexOf=l=>({"menn":"men","kvinner":"women"}[l.trim().toLowerCase()]);
 const ageOf=l=>{l=l.trim().toLowerCase();const m=l.match(/^(\d+)\s*år(\s+(?:eller eldre|og over|og eldre|eller over))?$/);return m?m[1]+(m[2]?"+":""):null;};
 const map=new Map();
 for(const r of reg.rows){
 check(r.codes?.Region==="4224"&&r.codes.Tid==="2025"&&r.labels?.Region?.toLowerCase().includes("åseral")&&Number.isSafeInteger(r.value)&&r.value>=0,"Ugyldig eller manglende befolkningscelle");
 const sex=sexOf(r.labels.Kjonn),age=ageOf(r.labels.Alder),key=sex+":"+age;
 check(sex&&age!==null&&!map.has(key),"Ukjent eller duplisert gruppe");map.set(key,r.value);
 }
 const top=[...map.keys()].filter(k=>k.startsWith("men:")&&k.endsWith("+"));
 check(top.length===1,"Mangler åpen aldersgruppe");
 const max=Number(top[0].slice(4,-1));
 check(Number.isInteger(max)&&max>=90&&max<=130,"Ugyldig øvre alder");
 const ages=[...Array.from({length:max},(_,i)=>String(i)),max+"+"];
 const sexes=["men","women"];
 const get=(s,a)=>{const k=s+":"+a;check(map.has(k),"Mangler "+k);return map.get(k);};
 check(map.size===2*ages.length,"Uventet celleantall");
 for(const a of ages)for(const s of sexes)get(s,a);
 const total=reg.totalReference;check(total?.table==="06913"&&total.codes?.Region==="4224"&&total.codes.Tid==="2025"&&total.labels?.ContentsCode?.trim().toLowerCase()==="befolkning 1. januar"&&Number.isSafeInteger(total.value)&&total.value>=0,"Mangler separat befolkningstotal");
 const population=sexes.reduce((n,s)=>n+ages.reduce((a,k)=>a+get(s,k),0),0);check(population===total.value,"Alders- og kjønnssum avviker fra 06913");
 const sum=(s,min,maxAge)=>ages.filter(a=>Number.parseInt(a)>=min&&Number.parseInt(a)<=maxAge).reduce((n,a)=>n+(s==="all"?get("men",a)+get("women",a):get(s,a)),0);
 const cohorts=[{id:"infants",count:get("men","0")+get("women","0")},...[[1,3],[4,6],[7,10]].map(([a,b])=>({id:"child-"+a+"-"+b,count:sum("all",a,b)})),...["women","men"].flatMap(s=>[[11,14],[15,17],[18,24],[25,50],[51,70],[71,130]].map(([a,b])=>({id:(a<18?(s==="women"?"girls":"boys"):s)+"-"+a+(b===130?"plus":"-"+b),count:sum(s,a,b)})))];

 check(cohorts.reduce((n,c)=>n+c.count,0)===population,"Kohorter avviker");
 return {population,cohorts,referenceDate:reg.referenceDate,infantCount:cohorts[0].count,activityDistribution:null,pregnancyCount:null,lactationCount:null,annualEnergyNeed:null,selfSufficiency:null,actualWorkMinutes:null,localShare:null};
}
