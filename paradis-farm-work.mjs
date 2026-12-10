export const farmWorkStages=Object.freeze(["soil","planting","fertilizer","growing","harvest","transport","storage","processing","maintenance","administration"]);
const stages=farmWorkStages;
export function readFarmWorkReference(reg,history,farm){
 const check=(v,m)=>{if(!v)throw Error(m)},nullKeys=["actualWorkMinutes","physicalSupply","selfSufficiency","localShare"];
 check(reg?.version===1&&reg.scope==="farm-work-benchmark-not-local-observation"&&reg.status==="text-table-transcribed-pending-visual-review"&&nullKeys.every(k=>reg[k]===null)&&reg.referenceFarms.length===30&&reg.operations.length===26,"Ugyldig arbeidsreferanse");
 const ids=new Set();
 for(const r of [...reg.referenceFarms,...reg.operations]){check(!ids.has(r.id)&&Number.isFinite(r.rate)&&r.rate>0&&nullKeys.every(k=>r[k]===null),"Ugyldig arbeidsverdi");ids.add(r.id);}
 check(reg.referenceFarms.map(r=>r.number).sort((a,b)=>a-b).every((n,i)=>n===i+1),"Mangler referansebruk");
 check(reg.referenceFarms.every(r=>r.page===165&&r.pdfPage===167&&Number.isSafeInteger(r.totalHours)&&r.totalHours>0&&r.unit.startsWith("h/")),"Ugyldig referansebruk");
 check(reg.operations.every(r=>[166,167,168].includes(r.page)&&r.pdfPage===r.page+2&&r.countryAssignmentStatus==='pending-visual-review'&&["DK","SE"].includes(r.country)&&["h/daa","h/tonne"].includes(r.unit)&&["all","grain","potato"].includes(r.crop)&&(stages.includes(r.stage)||r.stage==="planting-fertilizer")),"Ugyldig operasjon");
 check(history?.year===2020&&history.region==="4224"&&history.rows.length===6&&farm?.region==="4224","Ugyldig historisk referanse");
 const histIds=new Set();
 for(const r of history.rows){check(r.table==="13199"&&r.codes.Region==="4224"&&r.codes.Tid==="2020"&&["1","2"].includes(r.codes.Kjonn)&&["Brukarar","Familie","AnnaHjelp"].includes(r.codes.ContentsCode)&&r.unit.base==="1 000 timar"&&Number.isSafeInteger(r.value)&&r.value>=0&&!histIds.has(r.codes.Kjonn+":"+r.codes.ContentsCode)&&nullKeys.every(k=>r[k]===null),"Ugyldig arbeidsfordeling");histIds.add(r.codes.Kjonn+":"+r.codes.ContentsCode);}
 const totals=farm.rows.filter(r=>r.table==="13199");
 check(totals.length===2&&totals.every(r=>r.year===2020&&r.unit==="1000 h"),"Historisk total mangler");
 const historicalTotal=totals.reduce((s,r)=>s+r.value*1000,0),historicalComponents=history.rows.reduce((s,r)=>s+r.value*1000,0);
 return {referenceFarms:reg.referenceFarms,operations:reg.operations,source:reg.source,historicalTotal,historicalComponents,roundingDifference:historicalComponents-historicalTotal,actualWorkMinutes:null,physicalSupply:null,selfSufficiency:null,localShare:null};
}
export function calculateFarmWorkScenario(data,land,plan={}){
 const blank=issues=>({status:"incomplete",issues,benchmarkHours:null,stageHours:null,stageSubtotalHours:null,completeStageHours:null,actualWorkMinutes:null,physicalSupply:null,selfSufficiency:null,localShare:null});
 const finite=n=>Number.isFinite(n)&&n>=0&&n<=1e9,nonempty=s=>typeof s==="string"&&s.trim().length>0;
 if(land?.status!=="hypothetical-land-conversion"||!Array.isArray(land.harvests)||land.harvests.length!==4||new Set(land.harvests.map(x=>x.id)).size!==4||land.harvests.some(x=>!["wheat","barley","oats","potato"].includes(x.id)||!finite(x.areaDaa)||!finite(x.grossHarvestKg))||land.harvests.reduce((s,r)=>s+r.areaDaa,0)!==land.convertedDaa||land.harvests.reduce((s,r)=>s+r.grossHarvestKg,0)!==land.grossHarvestKg)return blank(["Gyldig omleggingsscenario kreves"]);
 if(plan.basis!=="scenario"||!nonempty(plan.period)||!nonempty(plan.boundary)||plan.acceptNonLocalBenchmark!==true||plan.disjointStages!==true)return blank(["Bekreft scenario, avgrensning og at arbeidsleddene ikke overlapper"]);
 const active=land.harvests.filter(x=>x.areaDaa>0);
 if(!active.length||!plan.crops||Object.keys(plan.crops).length!==active.length||active.some(h=>!Object.hasOwn(plan.crops,h.id)))return blank(["Alle aktive vekster må ha arbeidsgrunnlag"]);
 const rows=[],issues=[];
 for(const h of active){
  const crop=h.id==="potato"?"potato":"grain",p=plan.crops[h.id],ref=data.referenceFarms.find(r=>r.id===p?.benchmarkId);
  if(!ref||ref.production!==crop||ref.unit!=="h/daa"||!p.stages||Object.keys(p.stages).length!==stages.length){issues.push(h.id+": velg sammenlignbart referansebruk og alle arbeidsledd");continue;}
  const result=[];
  for(const stage of stages){
   const x=p.stages[stage];
   if(!x||!["unknown","scenario-person-hours","not-applicable"].includes(x.status)){issues.push(h.id+":"+stage+": ugyldig status");continue;}
   if(x.status==="unknown"){if(x.hours!==null)issues.push(h.id+":"+stage+": ukjent skal være null");result.push({stage,hours:null,status:x.status});continue;}
   if(!nonempty(x.note)||!finite(x.hours)||(x.status==="not-applicable"&&x.hours!==0)||x.status==="scenario-person-hours"&&x.hours===0){issues.push(h.id+":"+stage+": eksplisitt begrunnelse og gyldig persontid kreves");continue;}
   result.push({stage,hours:x.hours,status:x.status,note:x.note});
  }
  if(result.length===stages.length)rows.push({crop:h.id,areaDaa:h.areaDaa,referenceId:ref.id,benchmarkHours:h.areaDaa*ref.rate,stages:result,knownStageHours:result.reduce((s,r)=>s+(r.hours??0),0),completeStageHours:result.every(r=>r.hours!==null)?result.reduce((s,r)=>s+r.hours,0):null});
 }
 if(issues.length)return blank(issues);
 return {status:"farm-work-planning-scenario",issues:[],rows,benchmarkHours:rows.reduce((s,r)=>s+r.benchmarkHours,0),stageSubtotalHours:rows.reduce((s,r)=>s+r.knownStageHours,0),completeStageHours:rows.every(r=>r.completeStageHours!==null)?rows.reduce((s,r)=>s+r.completeStageHours,0):null,unknownStages:rows.reduce((s,r)=>s+r.stages.filter(x=>x.hours===null).length,0),actualWorkMinutes:null,physicalSupply:null,selfSufficiency:null,localShare:null};
}
export function calculateOperationReference(data,land,plan={}){
 const blank=issues=>({status:"incomplete",issues,referenceHours:null,personHours:null,actualWorkMinutes:null});
 const op=data.operations.find(r=>r.id===plan.operationId),h=land?.harvests?.find(r=>r.id===plan.crop);
 if(land?.status!=="hypothetical-land-conversion"||!op||!h||!(h.areaDaa>0)||!Number.isFinite(h.grossHarvestKg)||h.grossHarvestKg<0||!(op.crop==="all"||op.crop===(h.id==="potato"?"potato":"grain"))||plan.methodMatches!==true||!Number.isSafeInteger(plan.passes)||plan.passes<1||plan.passes>100||typeof plan.note!=="string"||!plan.note.trim())return blank(["Velg gyldig operasjon og bekreft metode og antall repetisjoner"]);
 let quantity=h.areaDaa;
 if(op.unit==="h/tonne"){if(!Number.isFinite(plan.processedKg)||plan.processedKg<=0||plan.processedKg>h.grossHarvestKg)return blank(["Angi faktisk scenariomengde til operasjonen, ikke automatisk hele bruttoavlingen"]);quantity=plan.processedKg/1000;}
 return {status:"operation-reference-scenario",referenceId:op.id,referenceHours:quantity*op.rate*plan.passes,personHours:null,actualWorkMinutes:null,issues:[]};
}
