import {readElhubReference} from './paradis-elhub-reference.mjs';
import {readLivestockDeliveries} from './paradis-livestock-food.mjs';
import {reconcileDemography} from './paradis-demography-energy.mjs';
export const empiricalRegisters=Object.freeze({"power":"REGJERING-ASERAL-ELHUB-2025.json","livestock":"REGJERING-ASERAL-HUSDYRLEVERANSER-R129.json","livestockPlan":"REGJERING-HUSDYR-KILDEPLAN-R129.json","farm":"REGJERING-ASERAL-JORDBRUK-R125.json","labor":"REGJERING-ASERAL-ARBEIDSFORDELING-R127.json","tasks":"REGJERING-ASERAL-OPPGAVEREGNSKAP-R051.json","population":"REGJERING-ASERAL-BEFOLKNING-R117.json"});
const req=(v,m)=>{if(!v)throw Error(m)};
const num=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
const text=v=>typeof v==='string'&&v.trim().length>0;
const sum=a=>a.reduce((s,v)=>s+v,0);
const complete=a=>a.every(num)?sum(a):null;
export function powerEvidence(d){
 const m=readElhubReference(d),months=m.months.map(x=>({month:x.month,kWh:x.totalWh/1000}));
 const max=months.reduce((a,b)=>a.kWh>b.kWh?a:b),min=months.reduce((a,b)=>a.kWh<b.kWh?a:b);
 return {year:2025,consumptionKWh:m.totalWh/1000,months,groups:Object.fromEntries(Object.entries(m.groups).map(([k,v])=>[k,v/1000])),maxMonth:max,minMonth:min,monthlyRatio:min.kWh===0?null:max.kWh/min.kWh,winterKWh:sum(m.months.filter(x=>[12,1,2].includes(x.month)).map(x=>x.totalWh))/1000,meanLoadKW:m.totalWh/1000/8760,actualGenerationKWh:null,gridImportsKWh:null,gridExportsKWh:null,gridLossKWh:null,actualPeakKW:null,availableLocalKWh:null};
}
export function foodEvidence(d,plan,farm){
 const m=readLivestockDeliveries(d,plan);
 req(farm.region==='4224'&&farm.rows?.length===30,'Ugyldig gårdsregister');
 const value=k=>{const a=farm.rows.filter(r=>r.metric===k&&r.year===2025);req(a.length===1&&num(a[0].value),'Mangler areal '+k);return a[0].value;};
 const total=value('area-total'),arable=value('arable-garden'),meadow=value('meadow-total');req(total===arable+meadow,'Arealavvik');
 return {year:2025,landDaa:total,arableDaa:arable,meadowDaa:meadow,milkLiters:m.milkLiters,slaughterKg:m.slaughterTotalKg,slaughter:m.slaughter.map(r=>({id:r.id,label:r.label,kg:r.value})),woolKg:m.woolKg,goatMilkLiters:m.goatMilkLiters,actualHarvestKg:null,actualFeedImportedKgDM:null,actualEdibleLocalKcal:null,actualFoodImportsKcal:null,actualFoodExportsKcal:null,actualFoodLossKcal:null,actualConsumptionKcal:null};
}
export function laborEvidence(historical,tasks,farm){
 req(historical.region==='4224'&&historical.year===2020&&historical.rows?.length===6&&tasks.geography==='4224 Åseral'&&Array.isArray(tasks.tasks),'Ugyldig arbeidsgrunnlag');
 const categories=['Brukarar','Familie','AnnaHjelp'],cells=historical.rows;
 req(cells.every(r=>r.table==='13199'&&r.codes.Region==='4224'&&r.codes.Tid==='2020'&&['1','2'].includes(r.codes.Kjonn)&&categories.includes(r.codes.ContentsCode)&&r.unit.base==='1 000 timar'&&num(r.value))&&new Set(cells.map(r=>r.codes.Kjonn+':'+r.codes.ContentsCode)).size===6,'Ugyldige arbeidsgrupper');
 const byCategory=Object.fromEntries(categories.map(k=>[k,sum(cells.filter(r=>r.codes.ContentsCode===k).map(r=>r.value))*1000]));
 const totals=farm.rows.filter(r=>['women-hours','men-hours'].includes(r.metric)&&r.year===2020);
 req(totals.length===2&&new Set(totals.map(r=>r.metric)).size===2&&totals.every(r=>num(r.value)),'Manglende historisk total');
 const historicHours=sum(totals.map(r=>r.value))*1000,componentHours=sum(Object.values(byCategory)),roundingDifferenceHours=componentHours-historicHours;
 // Published figures rounded to thousands; preserve discrepancy instead of forcing allocation.
 req(Math.abs(roundingDifferenceHours)<=4000,'Historiske kilder krever ny gjennomgang');
 const ids=tasks.tasks.map(r=>r.taskId);req(ids.every(text)&&new Set(ids).size===ids.length,'Duplisert oppgave');
 const measurementPlan=tasks.tasks.map(t=>({taskId:t.taskId,group:t.group,deliveryScope:t.deliveryScope,nextMeasurement:t.nextMeasurement,existingDeliveredHours:t.existingDeliveredHours??null}));
 const observed=measurementPlan.filter(t=>num(t.existingDeliveredHours));
 return {historicalYear:2020,historicHours,componentHours,roundingDifferenceHours,byCategory,taskCount:ids.length,taskRowsWithHourValue:observed.length,taskRowsWithoutHourValue:ids.length-observed.length,measurementPlan,actual2025WorkHours:null,actualRequiredHours:null,actualAvailableHours:null};
}
export const flowSchemas={power:{unit:'kWh',incoming:['generation','imports'],outgoing:['exports','netLoss','ownUse','meteredUse']},food:{unit:'kcal',incoming:['opening','edibleProduction','imports'],outgoing:['closing','exports','loss','consumption']},labor:{unit:'hours',incoming:['available'],outgoing:['required']}};
export function checkEmpiricalFlow(kind,records){
 req(Object.hasOwn(flowSchemas,kind),'Ukjent balanse');const s=flowSchemas[kind],keys=[...s.incoming,...s.outgoing];
 req(records&&Object.keys(records).length===keys.length&&keys.every(k=>Object.hasOwn(records,k)),'Alle strømmer må behandles eksplisitt');
 for(const k of keys){const r=records[k];if(r===null)continue;req(r&&num(r.value)&&r.unit===s.unit&&r.region==='4224'&&r.year===2025&&r.basis==='verified-local-observation'&&text(r.source)&&text(r.boundary),'Ugyldig kilde for '+k);}
 req(new Set(Object.values(records).filter(Boolean).map(r=>r.boundary)).size<=1,'Ulik systemgrense');
 const values=a=>a.map(k=>records[k]?.value??null),incoming=complete(values(s.incoming)),outgoing=complete(values(s.outgoing)),difference=incoming===null||outgoing===null?null:incoming-outgoing;
 return {kind,unit:s.unit,incoming,outgoing,difference,knownIncoming:sum(values(s.incoming).filter(num)),knownOutgoing:sum(values(s.outgoing).filter(num)),missing:keys.filter(k=>records[k]===null),status:difference===null?'unresolved':kind==='labor'?(difference<0?'gap':'observed-margin'):Math.abs(difference)<=1e-6?'reconciled-observations':'gap'};
}
export function empiricalSociety(d){
 const population=reconcileDemography(d.population).population,power=powerEvidence(d.power),food=foodEvidence(d.livestock,d.livestockPlan,d.farm),labor=laborEvidence(d.labor,d.tasks,d.farm);
 const empty=k=>Object.fromEntries([...flowSchemas[k].incoming,...flowSchemas[k].outgoing].map(id=>[id,null]));
 const p=empty('power');p.meteredUse={value:power.consumptionKWh,unit:'kWh',region:'4224',year:2025,basis:'verified-local-observation',source:empiricalRegisters.power,boundary:'municipal electricity meter withdrawal; matching supply boundary required'};
 const balances=[checkEmpiricalFlow('power',p),checkEmpiricalFlow('food',empty('food')),checkEmpiricalFlow('labor',empty('labor'))];
 return {status:'empirical-baseline-incomplete',year:2025,population,power,food,labor,balances,missingFlows:sum(balances.map(b=>b.missing.length)),actualSelfSufficiency:null,overallFeasibility:null,actualWorkMinutes:null,verifiedLocalCapacity:null,globalReferenceCount:null};
}
