import {referenceOptions,calculateRangeWork} from './paradis-work-range.mjs';
import {readMunicipalEvidence} from './paradis-aseral-work-measurement.mjs';
export const trialRegisters=Object.freeze({"master":"REGJERING-OPPGAVEREGISTER-1000.json","tasks":"REGJERING-ASERAL-OPPGAVEREGNSKAP-R051.json","home":"REGJERING-HJEMMETJENESTEFAKTOR-R470.json","imported":"REGJERING-ASERAL-TJENESTEUTTREKK-R410.json","factors":"REGJERING-TIDSFAKTORER-R410.json","school":"REGJERING-ASERAL-TJENESTEREFERANSER-R092.json","gp":"REGJERING-ASERAL-EMPIRISKE-REFERANSER-R101.json","care":"REGJERING-ASERAL-TJENESTEOMFANG-R094.json","milk":"REGJERING-ARBEIDSFAKTORER-R450.json","regional":"REGJERING-AGDER-REGIONALE-REFERANSER-R103.json","national":"REGJERING-NASJONALE-REFERANSER-R105.json","municipal":"REGJERING-ASERAL-KILDEUTTREKK-R310.json"});
const req=(v,m)=>{if(!v)throw Error(m)};
const sum=a=>a.reduce((s,v)=>s+v,0);
const text=v=>typeof v==='string'&&v.trim().length>0;
const fixed=v=>[v,v,v];
const close=(a,b)=>Math.abs(a-b)<1e-6;
export function buildAseralWorkTrial(d){
 const m=d.master,old=d.tasks;
 req(m.tasks.length===49&&new Set(m.tasks.map(t=>t.id)).size===49&&old.geography==='4224 Åseral'&&old.tasks.length===49,'Oppgaveregister');
 const options=referenceOptions(d),municipal=readMunicipalEvidence(d.municipal);
 const regional=d.regional,national=d.national;
 req(regional.status==='source-cell-checked-regional-context'&&regional.region==='42'&&regional.year==='2025'&&regional.rows.length===30&&national.status==='source-cell-checked-national-context'&&national.region==='NO'&&national.year==='2025'&&national.rows.length===90,'Kontekstregister');
 const contexts=[...regional.rows.map(x=>({...x,register:'regional'})),...national.rows.map(x=>({...x,register:'national'}))];
 req(contexts.every(x=>x.actualWorkMinutes===null&&x.localShare===null&&(x.relatedTaskId===null||m.tasks.some(t=>t.id===x.relatedTaskId))),'Kontekst er ikke allokert tid');
 const selected=['home-care','gp','teacher'];
 const p={basis:'scenario',period:'2025',region:'4224',population:915,participantsPct:62,hoursPerWeek:12.5,weeks:52,boundary:'Illustrativt arbeid utført i Åseral for avgrensede tjenester. Ikke innbyggernes komplette forbruk eller faktisk tilgjengelig lokal arbeidsstyrke.',serviceSpec:'Tre kildebaserte tjenestekomponenter; øvrig arbeid og kvalitet ikke avstemt. Skoleårsreferanse antas representativ for kalenderår.',disjointTime:true,sameService:true,completeBoundary:true,tasks:m.tasks.map(t=>{
  const chosen=options.filter(o=>o.taskId===t.id&&selected.includes(o.id));
  return {taskId:t.id,mode:chosen.length?'partial':'unknown',components:chosen.map(o=>({...o,extra:fixed(0),location:'local',purpose:'base',scope:o.scope+' Lokal utførelse og 0 ekstra timer innenfor akkurat denne komponenten er scenarioforutsetninger; restarbeid ukjent.'}))};
 })};
 const trial=calculateRangeWork(m,p);req(trial.status==='partial-range-scenario'&&trial.completeTasks===0&&trial.total.every(v=>v===null),'Delprøve kan ikke være komplett');
 const taskRows=m.tasks.map(t=>{
  const prev=old.tasks.find(x=>x.taskId===t.id);req(prev&&text(prev.nextMeasurement)&&prev.deliveryScope===t.deliveryScope&&prev.existingDeliveredHours===null,'Oppgavemåling må etterkontrolleres '+t.id);
  const parts=trial.details.filter(x=>x.taskId===t.id),ctx=contexts.filter(x=>x.relatedTaskId===t.id);
  return {id:t.id,name:t.name,group:t.group,deliveryScope:t.deliveryScope,accountingType:t.accountingType,status:parts.length?'partial-calculated-component':'unresolved',componentHours:parts.length?parts[0].hours:null,componentIds:parts.map(x=>x.id),localEvidence:prev.evidence,regionalCells:ctx.filter(x=>x.register==='regional').length,nationalCells:ctx.filter(x=>x.register==='national').length,nextMeasurement:prev.nextMeasurement,actualWorkHours:null,allocatedExternalHours:null};
 });
 const scopeCounts=Object.fromEntries(['lokal','regional','ekstern'].map(k=>[k,taskRows.filter(t=>t.deliveryScope===k).length]));
 req(scopeCounts.lokal===26&&scopeCounts.regional===20&&scopeCounts.ekstern===3,'Leveranseklassifisering endret');
 const comparison=municipal.groups.map(g=>({id:g.id,label:g.label,contracted:g.contracted,adjusted:g.adjusted,illustrativeHours:[1500,1700,1900].map(h=>h*g.adjusted)}));
 // Keep references as separate comparators; no subtracting them from the scenario.
 const fteComparison={contracted:municipal.contracted,adjusted:municipal.adjusted,illustrativeHours:[1500,1700,1900].map(h=>h*municipal.adjusted),hoursPerFte:[1500,1700,1900],groups:comparison,residentEmployees:municipal.employment[0].total,workplaceEmployees:municipal.employment[1].total,actualHours:null,comparableDifference:null};
 const sensitivity=[50,62,75].flatMap(participants=>[46,52].map(weeks=>{
  const people=Math.floor(915*participants/100);
  return {participants,weeks,people,frames:[10,12.5,15].map(weekly=>{const capacity=people*weeks*weekly;return {weekly,capacity,partialSharesPct:trial.known.map(h=>capacity===0?null:h/capacity*100),status:trial.known[0]>capacity?'low-case-gap':trial.known[1]>capacity?'central-case-gap':trial.known[2]>capacity?'high-case-gap':'unresolved'};})};
 }));
 const unallocated=contexts.filter(x=>x.relatedTaskId===null).length;
 return {status:'partial-empirical-work-trial',year:2025,population:915,taskRows,scopeCounts,selected,componentCount:trial.details.length,calculatedTasks:taskRows.filter(t=>t.componentHours!==null).length,completeTasks:0,measuredTasks:0,knownLocalScenarioHours:trial.known,trial,regionalContext:{cells:regional.rows.length,nationalCells:national.rows.length,unassignedNationalCells:unallocated,taskCount:taskRows.filter(x=>x.regionalCells+x.nationalCells>0).length,allocatedHours:null},fteComparison,sensitivity,excluded:[{id:'milk-enterprise',reason:'Hele kommunens kommersielle leveransevolum er ikke innbyggernes forsyning; årsarbeid kan ikke allokeres uten vareflyt og produksjonsgrense.'},{id:'meal-days',reason:'Tjenestedøgn er ikke måltider; tidsfaktor mangler.'},{id:'kindergarten',reason:'Normårsverk er ikke utførte persontimer eller komplett barnehage/SFO-arbeid.'}],actualWorkMinutes:null,fullRequiredHours:null,actualExternalHours:null,verifiedMinimumWeeklyHours:null,overallFeasibility:null};
}
