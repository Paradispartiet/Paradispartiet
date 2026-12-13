import {calibratePrimary} from './paradis-aseral-primary-calibration.mjs';
import {buildAssessment,registerSets} from './paradis-aseral-integrated-assessment.mjs';
import {reviewOverlap,planRegister} from './paradis-aseral-overlap.mjs';
import {readWorkReference} from './paradis-aseral-work-reference.mjs';
import {competenceRegister} from './paradis-aseral-competence-allocation.mjs';
import {supplyContext} from './paradis-aseral-supply-balance.mjs';
export const ledgerRegisters={...registerSets,ledger:{measure:'REGJERING-ASERAL-OPPGAVEREGNSKAP-R051.json',plan:planRegister,municipal:'REGJERING-ASERAL-KILDEUTTREKK-R310.json',work:'REGJERING-ASERAL-ARBEIDSKAPASITET-R670.json',staff:'REGJERING-ASERAL-TJENESTEREFERANSER-R092.json'}};
export function buildWorkLedger(d){
 const master=d.primary.master,scenario=calibratePrimary(d.primary).scenario,assessment=buildAssessment(d),overlap=reviewOverlap(scenario,d.reserve.audit,d.ledger.plan),work=readWorkReference(d.ledger.municipal,d.ledger.work),competence=competenceRegister(master,d.ledger.staff),supply=supplyContext(d.ledger.municipal,assessment.physical);
 return summarizeWork({master,measure:d.ledger.measure,scenario,assessment,overlap,work,competence,supply});
}
export function summarizeWork({master:m,measure:q,scenario:s,assessment:a,overlap:o,work:w,competence:c,supply:p}){
 const req=(v,msg)=>{if(!v)throw Error(msg)},valid=v=>Array.isArray(v)&&v.length===3&&v.every(x=>Number.isFinite(x)&&x>=0),near=(a,b)=>Math.abs(a-b)<1e-6,unique=v=>new Set(v).size===v.length,sum=xs=>[0,1,2].map(i=>xs.reduce((v,x)=>v+x.hours[i],0));
 req(m.tasks.length===49&&unique(m.tasks.map(t=>t.id))&&q.geography==='4224 Åseral'&&q.tasks.length===49&&unique(q.tasks.map(t=>t.taskId)),'Task register');
 req(s.status==='alternative-partial-scenario'&&s.completeTasks===0&&s.measuredTasks===0&&s.fullRequiredHours===null&&s.actualLocalWorkMinutes===null&&s.overallFeasibility===null,'Scenario boundary');
 req(a.status==='undetermined-partial-scenario'&&a.overallFeasibility===null&&a.minimumWorkweek===null&&a.fullRequiredHours===null&&a.verifiedSpareHours===null,'R70 boundary');
 req(o.status==='measurement-plan-ready-not-closed'&&o.riskCount===12&&o.closedRisks===0&&o.actualAnnualOverlapMinutes===null,'R71 boundary');
 req(w.status==='existing-api-log-reference-crosscheck'&&w.numericCells===450&&w.matchedR67Totals===2&&w.commutingApiVerified===false&&w.availableHours===null,'R72 boundary');
 req(c.status==='competence-requirements-not-verified-supply'&&c.taskCount===49&&c.actualQualifiedHours===null&&c.actualRoster===null,'R73 boundary');
 req(p.status==='physical-reference-crosschecks-not-complete-balances'&&p.water.deliveredM3===null&&p.food.edibleSupply===null&&p.electricity.actualGenerationGWh===null&&p.overallFeasibility===null,'R74 boundary');
 const rows=s.trial.details,ids=rows.map(x=>x.id),tasks=new Set(m.tasks.map(t=>t.id));
 req(rows.length===50&&unique(ids)&&rows.every(x=>tasks.has(x.taskId)&&['local','outside'].includes(x.location)&&valid(x.hours))&&new Set(rows.map(x=>x.taskId)).size===49,'Components');
 const held=new Set(o.risks.flatMap(x=>x.hold));req(held.size===11&&[...held].every(id=>ids.includes(id)),'Hold set');
 const out=m.tasks.map(t=>{
  const x=q.tasks.find(x=>x.taskId===t.id),k=c.tasks.find(x=>x.id===t.id),r=rows.filter(x=>x.taskId===t.id);
  req(x&&k&&k.competence===t.competence&&k.deliveryScope===t.deliveryScope&&x.deliveryScope===t.deliveryScope&&x.accountingType===t.accountingType&&x.existingDeliveredHours===null&&x.retainedHours===null&&x.addedHours===null&&x.transitionHours===null&&x.freedHours===null&&typeof x.nextMeasurement==='string'&&x.nextMeasurement.trim()&&k.availableHours===null,'Measurement boundary '+t.id);
  const local=r.filter(x=>x.location==='local'),outside=r.filter(x=>x.location==='outside');
  return {id:t.id,name:t.name,group:t.group,deliveryScope:t.deliveryScope,accountingType:t.accountingType,competence:t.competence,contextCount:k.context.length,components:r.map(x=>x.id),riskIds:o.risks.filter(x=>x.components.some(id=>r.some(v=>v.id===id))).map(x=>x.id),heldIds:r.filter(x=>held.has(x.id)).map(x=>x.id),local:sum(local),outside:sum(outside),alternativeLocal:sum(local.filter(x=>!held.has(x.id))),alternativeOutside:sum(outside.filter(x=>!held.has(x.id))),nextMeasurement:x.nextMeasurement,measuredExistingHours:null,completeRequiredHours:null,qualifiedAvailableHours:null,verifiedFreedHours:null,transitionHours:null,status:'partial-scenario-measurement-required'};
 });
 const aggregate=xs=>Object.fromEntries(['local','outside','alternativeLocal','alternativeOutside'].map(k=>[k,[0,1,2].map(i=>xs.reduce((v,x)=>v+x[k][i],0))]));
 const totals=aggregate(out);req(totals.local.every((v,i)=>near(v,a.local[i])&&near(v,s.knownLocal[i])&&near(totals.outside[i],a.outside[i])&&near(totals.outside[i],s.knownExternal[i])&&near(totals.alternativeLocal[i],a.retainedLocal[i])&&near(totals.alternativeOutside[i],a.retainedOutside[i])),'Totals');
 const groups=[...new Set(out.map(x=>x.group))].map(group=>{const x=out.filter(t=>t.group===group);return {group,tasks:x.length,...aggregate(x)}});
 const accounting=[...new Set(out.map(x=>x.accountingType))].map(type=>{const x=out.filter(t=>t.accountingType===type);return {type,tasks:x.length,...aggregate(x)}});
 const rank=[...out].sort((x,y)=>(y.local[1]+y.outside[1])-(x.local[1]+x.outside[1])||x.id.localeCompare(y.id)).map((x,i)=>({id:x.id,name:x.name,rank:i+1,scenarioMid:x.local[1]+x.outside[1],nextMeasurement:x.nextMeasurement}));
 return {status:'unresolved-work-ledger',taskCount:49,componentCount:50,measuredTasks:0,completeTasks:0,heldComponents:held.size,risks:o.riskCount,closedRisks:o.closedRisks,qualifiedContextTasks:c.contextTasks,referenceWorkCells:w.numericCells,rows:out,groups,accounting,rank,totals,frames:a.frames,gates:a.gates,sourceImport:'R72 existing reference checked; new API extract not integrated',actualWorkMinutes:null,fullRequiredHours:null,verifiedAvailableHours:null,verifiedFreedHours:null,minimumWorkweek:null,overallFeasibility:null};
}
