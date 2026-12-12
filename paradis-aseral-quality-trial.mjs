import {extendRemainingTrial,registers as previousRegisters} from './paradis-aseral-remaining-trial.mjs';
export const registers=Object.freeze({...previousRegisters,audit:'REGJERING-ASERAL-KVALITETSKONTROLL-R620.json'});
const req=(v,m)=>{if(!v)throw Error(m)};
const sum=a=>a.reduce((s,v)=>s+v,0),range=v=>Array.isArray(v)&&v.length===3&&v.every(x=>Number.isFinite(x)&&x>=0)&&v[0]<=v[1]&&v[1]<=v[2];
const quantityTypes=['local-2025','local-other-year','scaled-reference','design-only','local-secondary','local-term'];
const timeTypes=['external-time-reference','assumed-factor','provisional-factor'];
export function auditScenario(result,master,audit){
 req(result.status==='all-tasks-partial-scenario'&&result.calculatedTasks===49&&result.completeTasks===0&&result.measuredTasks===0&&result.actualWorkMinutes===null,'R61 delscenario kreves');
 req(audit.status==='manual-scenario-quality-review-not-source-reverification'&&audit.actualWorkMinutes===null,'Feil revisjonsgrunnlag');
 const c=result.trial.details,ids=new Set(c.map(x=>x.id));
 req(c.length===50&&ids.size===50&&c.every(x=>range(x.hours)&&['local','outside'].includes(x.location)),'50 avgrensede delkomponenter kreves');
 req(audit.entries.length===50&&new Set(audit.entries.map(x=>x.id)).size===50&&audit.entries.every(x=>ids.has(x.id)&&quantityTypes.includes(x.quantityBasis)&&timeTypes.includes(x.timeBasis)),'Alle komponenter må kvalitetssjekkes');
 req(master.tasks.length===49&&new Set(master.tasks.map(x=>x.id)).size===49&&master.tasks.every(t=>c.some(x=>x.taskId===t.id)),'Oppgaveregister avviker');
 const riskIds=new Set(),held=new Set();
 for(const r of audit.risks){req(typeof r.id==='string'&&!riskIds.has(r.id)&&typeof r.reason==='string'&&r.reason.length>0&&r.components.length>=2&&new Set(r.components).size===r.components.length&&r.components.every(id=>ids.has(id))&&r.hold.every(id=>r.components.includes(id)),'Ugyldig overlappskontroll');riskIds.add(r.id);r.hold.forEach(id=>held.add(id));}
 const rows=c.map(x=>({...x,...audit.entries.find(e=>e.id===x.id),riskIds:audit.risks.filter(r=>r.components.includes(x.id)).map(r=>r.id),held:held.has(x.id),measuredHours:null,locationVerified:false}));
 const totals=rr=>Object.fromEntries(['local','outside'].map(loc=>[loc,[0,1,2].map(i=>sum(rr.filter(x=>x.location===loc).map(x=>x.hours[i])))]));
 const full=totals(rows),heldTotals=totals(rows.filter(x=>x.held)),retained=totals(rows.filter(x=>!x.held));
 req(full.local.every((v,i)=>Math.abs(v-result.knownLocal[i])<1e-6)&&full.outside.every((v,i)=>Math.abs(v-result.knownExternalScenario[i])<1e-6),'Delsummer avviker');
 const quantityCounts=Object.fromEntries(quantityTypes.map(k=>[k,rows.filter(x=>x.quantityBasis===k).length])),timeCounts=Object.fromEntries(timeTypes.map(k=>[k,rows.filter(x=>x.timeBasis===k).length]));
 const byQuantity=Object.fromEntries(quantityTypes.map(k=>[k,totals(rows.filter(x=>x.quantityBasis===k))]));
 const tasks=master.tasks.map(t=>{const x=rows.filter(c=>c.taskId===t.id),prior=result.taskRows.find(r=>r.id===t.id);req(prior&&typeof prior.nextMeasurement==='string'&&prior.nextMeasurement.length>0,'Måleplan mangler');const hours=totals(x);return {id:t.id,name:t.name,group:t.group,accountingType:t.accountingType,componentIds:x.map(c=>c.id),localScenario:hours.local,externalScenario:hours.outside,midScenario:hours.local[1]+hours.outside[1],hasRisk:x.some(c=>c.riskIds.length),nextMeasurement:prior.nextMeasurement,actualHours:null,restHours:null,verifiedComplete:false};}).sort((a,b)=>b.midScenario-a.midScenario||a.id.localeCompare(b.id));
 const rank=tasks.map((x,i)=>({...x,rank:i+1}));
 const capacity=result.trial.trials[1].theoreticalHours;
 return {status:'quality-reviewed-partial-scenario',rows,quantityCounts,timeCounts,byQuantity,risks:audit.risks,heldIds:[...held],full,heldTotals,retained,rank,capacity,knownOverlapHours:null,actualWorkMinutes:null,fullRequiredHours:null,overallFeasibility:null,verifiedCompleteTasks:0,verifiedLocationComponents:0,verifiedActualTimeComponents:0};
}
export function reviewAseral(d){return auditScenario(extendRemainingTrial(d),d.master,d.audit);}
