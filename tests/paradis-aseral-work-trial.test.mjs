import {readFileSync} from 'node:fs';
import {buildAseralWorkTrial,trialRegisters} from '../paradis-aseral-work-trial.mjs';
const d=Object.fromEntries(Object.entries(trialRegisters).map(([k,p])=>[k,JSON.parse(readFileSync(new URL('../docs/'+p,import.meta.url),'utf8'))]));
function regression(run,d){
 let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++},r=run(d),close=(a,b)=>Math.abs(a-b)<1e-6;
 ok(r.taskRows.length===49,'49');ok(r.scopeCounts.lokal===26&&r.scopeCounts.regional===20&&r.scopeCounts.ekstern===3,'scope');ok(r.componentCount===3&&r.calculatedTasks===3,'3');ok(r.completeTasks===0&&r.measuredTasks===0,'none complete');ok(r.taskRows.filter(t=>t.status==='unresolved').length===46,'46');ok(r.trial.total.every(v=>v===null),'unknown total');
 ok(close(r.knownLocalScenarioHours[0],9572+664.02+12007/741*1687.5),'low');ok(close(r.knownLocalScenarioHours[1],9572/.6+664.02+12007/664*1687.5),'central');ok(close(r.knownLocalScenarioHours[2],19144+664.02+12007/606*1687.5),'high');
 ok(r.regionalContext.cells===30&&r.regionalContext.nationalCells===90&&r.regionalContext.unassignedNationalCells===30,'contexts');ok(r.regionalContext.taskCount===6,'6 contexts');ok(r.regionalContext.allocatedHours===null&&r.actualExternalHours===null,'not allocated');
 ok(r.fteComparison.contracted===161.3&&r.fteComparison.adjusted===145.3,'fte');ok(close(r.fteComparison.illustrativeHours[1],247010),'fte scenario');ok(r.fteComparison.comparableDifference===null,'no subtraction');ok(r.fteComparison.residentEmployees===515&&r.fteComparison.workplaceEmployees===579,'employment');
 ok(r.sensitivity.length===6&&r.sensitivity.every(x=>x.frames.length===3),'18 cases');ok(r.sensitivity.every(x=>x.frames.every(y=>y.status==='unresolved')),'not fit');ok(r.sensitivity.find(x=>x.participants===62&&x.weeks===52).frames[1].capacity===368550,'frame');
 ok(r.excluded.length===3,'excluded');ok(r.taskRows.every(t=>t.actualWorkHours===null&&t.allocatedExternalHours===null),'no hours');ok(r.verifiedMinimumWeeklyHours===null&&r.overallFeasibility===null,'not feasibility');
 const bad=JSON.parse(JSON.stringify(d));bad.tasks.tasks[0].existingDeliveredHours=1;let fail=false;try{run(bad)}catch{fail=true}ok(fail,'new data review');
 return n;
}
console.log('R51–55: '+regression(buildAseralWorkTrial,d)+' kontroller bestått');
