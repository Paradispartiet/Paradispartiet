import {calibratePrimary,registers as primary} from './paradis-aseral-primary-calibration.mjs';
import {reconcilePhysical,registers as physical} from './paradis-aseral-physical-reconciliation.mjs';
import {reconcileWorkforce,registers as workforce} from './paradis-aseral-workforce-reconciliation.mjs';
import {externalEvidence,reconcileExternalScenario,evidenceRegisters as external} from './paradis-aseral-external-reconciliation.mjs';
import {reserveEvidence,careDutyComparison,evidenceRegisters as reserve} from './paradis-aseral-reserve-trial.mjs';
export const registerSets={primary,physical,workforce,external,reserve};
export function buildAssessment(d){
 const scenario=calibratePrimary(d.primary).scenario,physical=reconcilePhysical(d.physical),workforce=reconcileWorkforce(d.workforce),context=externalEvidence(d.external),external=reconcileExternalScenario(scenario,d.primary.master),reserve=reserveEvidence(d.reserve),care=careDutyComparison(scenario,reserve),audit=d.reserve.audit;
 return {...assessPartial({scenario,physical,workforce,external,reserve,care,audit}),context,physical,workforce,reserve,care};
}

export function assessPartial({scenario:s,physical:p,workforce:w,external:x,reserve:r,audit:a,care:c}){
 const req=(v,m)=>{if(!v)throw Error(m)},near=(a,b)=>Math.abs(a-b)<1e-6,valid=v=>Array.isArray(v)&&v.length===3&&v.every(x=>Number.isFinite(x)&&x>=0),sum=rows=>[0,1,2].map(i=>rows.reduce((v,x)=>v+x.hours[i],0));
 req(s.status==='alternative-partial-scenario'&&s.calculatedTasks===49&&s.completeTasks===0&&s.measuredTasks===0&&s.fullRequiredHours===null&&s.actualLocalWorkMinutes===null&&s.overallFeasibility===null,'R65 boundary');
 req(p.status==='physical-observations-not-supply-balance'&&p.region==='4224'&&p.year===2025&&p.population===915&&p.food.edibleSupply===null&&p.electricity.actualGenerationGWh===null&&p.actualWorkMinutes===null,'R66 boundary');
 req(w.status==='workforce-reference-not-available-capacity'&&w.availableHours===null&&w.qualifiedAvailableByTask===null&&w.actualLocalWorkMinutes===null,'R67 boundary');
 req(x.status==='external-partial-scenario-not-measurement'&&x.actualExternalHours===null&&x.totalRequiredHours===null&&x.embeddedImportHours===null,'R68 boundary');
 req(r.status==='reserve-context-not-verified-capacity'&&r.actualReserve===null&&r.electricity.peakDemandKW===null&&r.electricity.backupKWh===null&&c.status==='conditional-pooled-duty-comparison-not-addition'&&c.addedToR65Hours===null&&c.actualCoverage===null,'R69 boundary');
 const rows=s.trial.details,ids=new Set(rows.map(v=>v.id));req(rows.length===50&&ids.size===50&&new Set(rows.map(v=>v.taskId)).size===49&&rows.every(v=>valid(v.hours)&&['local','outside'].includes(v.location)),'Component register');
 req(s.trial.total.every(v=>v===null)&&s.trial.external.every(v=>v===null)&&valid(s.knownLocal)&&valid(s.knownExternal)&&valid(s.knownCombined),'Unknown totals');
 const local=sum(rows.filter(v=>v.location==='local')),outside=sum(rows.filter(v=>v.location==='outside'));
 req(local.every((v,i)=>near(v,s.knownLocal[i])&&near(v,x.localHours[i])&&near(outside[i],s.knownExternal[i])&&near(outside[i],x.outsideHours[i])&&near(v+outside[i],s.knownCombined[i])),'Scenario sums');
 req(a.status==='manual-scenario-quality-review-not-source-reverification'&&a.actualWorkMinutes===null&&a.entries.length===50&&new Set(a.entries.map(v=>v.id)).size===50&&a.entries.every(v=>ids.has(v.id))&&a.risks.length===12&&new Set(a.risks.map(v=>v.id)).size===12&&a.risks.every(v=>v.components.every(id=>ids.has(id))&&v.hold.every(id=>v.components.includes(id))),'Risk register');
 const held=new Set(a.risks.flatMap(v=>v.hold));const heldLocal=sum(rows.filter(v=>v.location==='local'&&held.has(v.id))),heldOutside=sum(rows.filter(v=>v.location==='outside'&&held.has(v.id)));
 const retainedLocal=sum(rows.filter(v=>v.location==='local'&&!held.has(v.id))),retainedOutside=sum(rows.filter(v=>v.location==='outside'&&!held.has(v.id)));
 req(local.every((v,i)=>near(v,heldLocal[i]+retainedLocal[i])&&near(outside[i],heldOutside[i]+retainedOutside[i])),'Overlap partition');
 const participants=Math.floor(p.population*.62),weeks=52;
 const frames=[10,12.5,15].map(weekly=>{const capacity=participants*weeks*weekly;return {weekly,capacity,partialLocalPct:local.map(v=>100*v/capacity),unassignedScenarioArithmetic:local.map(v=>capacity-v),verifiedSpareHours:null,status:'undetermined'};});
 const gates=[
 ['work','Fullstendig oppgavearbeid','49 delvis modellerte oppgaver; resttimer ukjent'],
 ['overlap','Arbeid uten dobbeltelling',a.risks.length+' uavklarte overlappsrisikoer'],
 ['skills','Kvalifisert og disponibel arbeidskraft','Ingen dokumentert kapasitet per oppgave'],
 ['food','Fysisk matforsyning','Råvareleveranser, ikke lokal spiselig forsyning'],
 ['power','Leverbar energi og effekt','Årsforbruk og normalproduksjon, ikke sikker leveranse'],
 ['external','Regional og ekstern forsyning','Ingen avstemt lokal allokering eller importert arbeid'],
 ['reserve','Turnus og beredskap','Ingen verifisert vaktdekning eller reserve'],
 ['transition','Omstilling og kvalitet','Ingen verifisert overgangsplan med samme tjenestekvalitet']
 ].map(([id,label,reason])=>({id,label,reason,status:'unknown'}));
 return {status:'undetermined-partial-scenario',population:p.population,participants,weeks,local,outside,combined:local.map((v,i)=>v+outside[i]),components:rows.length,completeTasks:0,measuredTasks:0,heldCount:held.size,heldLocal,heldOutside,retainedLocal,retainedOutside,frames,gates,actualWorkMinutes:null,fullRequiredHours:null,verifiedAvailableHours:null,verifiedSpareHours:null,minimumWorkweek:null,overallFeasibility:null};
}
