import {readFileSync} from 'node:fs';
import {extendTechnicalTrial,registers} from '../paradis-aseral-technical-trial.mjs';
const d=Object.fromEntries(Object.entries(registers).map(([k,p])=>[k,JSON.parse(readFileSync(new URL('../docs/'+p,import.meta.url),'utf8'))]));
function regression(run,d){
 let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++},r=run(d),near=(a,b)=>Math.abs(a-b)<1e-6,by=id=>r.additions.find(x=>x.id===id);
 ok(r.taskRows.length===49,'49');ok(r.calculatedTasks===26,'26');ok(r.componentCount===27,'27');ok(r.additions.length===7,'7');
 ok(r.references.dwellingsProxy===512&&r.references.proxyYear===2026,'housing proxy');ok(r.references.pumpStations===21&&r.references.privatePlans===1,'technical');ok(r.references.workshopEmployees===6&&r.references.actualWorkMinutes===null,'workshop');ok(r.references.selectedPlants===4&&r.references.actualGeneration===null,'energy');
 ok(near(r.product.replacements[1],512/12),'replacement');ok(near(by('washer-manufacturing').hours[1],512/12*2),'manufacturing');ok(near(by('washer-repair').hours[1],512*.2),'repair');ok(near(by('produce-freight').hours[1],157746/5000*200/50),'freight');ok(by('residential-network').hours[1]===256,'network');ok(near(by('pump-maintenance').hours[1],21*26*45/60),'pump');ok(near(by('digital-support').hours[1],915*.5*30/60),'support');ok(by('private-plan-review').hours[1]===16,'plan');
 for(let i=0;i<3;i++){ok(near(r.knownLocal[i],r.previousLocal[i]+r.additions.filter(x=>x.location==='local').reduce((a,x)=>a+x.hours[i],0)),'local');ok(near(r.knownExternalScenario[i],r.previousExternal[i]+r.additions.filter(x=>x.location==='outside').reduce((a,x)=>a+x.hours[i],0)),'external');ok(near(r.knownCombinedScenario[i],r.knownLocal[i]+r.knownExternalScenario[i]),'sum');}
 ok(r.product.actualStock===null&&r.actualExternalHours===null,'not observed');ok(r.trial.total.every(x=>x===null)&&r.trial.external.every(x=>x===null),'unknown totals');ok(r.completeTasks===0&&r.measuredTasks===0&&r.overallFeasibility===null,'not feasibility');return n;
}
console.log('R59: '+regression(extendTechnicalTrial,d)+' kontroller bestått');
