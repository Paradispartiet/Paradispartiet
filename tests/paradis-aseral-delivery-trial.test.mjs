import {readFileSync} from 'node:fs';
import {extendDeliveryTrial,registers} from '../paradis-aseral-delivery-trial.mjs';
const d=Object.fromEntries(Object.entries(registers).map(([k,p])=>[k,JSON.parse(readFileSync(new URL('../docs/'+p,import.meta.url),'utf8'))]));
function regression(run,d){
 let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++},r=run(d),close=(a,b)=>Math.abs(a-b)<1e-6,by=id=>r.additions.find(x=>x.id===id);
 ok(r.taskRows.length===49,'49');ok(r.calculatedTasks===13,'13');ok(r.componentCount===14,'14');ok(r.additions.length===6,'6');
 ok(by('housing-applications').hours[1]===18,'housing');ok(by('youth-center').hours[1]===420,'youth');ok(by('social-cases').hours[1]===120,'social');ok(close(by('road-inspection').hours[1],25*160/60),'road');ok(by('water-plant-check').hours[1]===520,'water');ok(by('sewer-plant-check').hours[1]===624,'sewer');
 ok(r.taskRows.find(x=>x.id==='ENE-02').componentHours[1]===1144,'aggregate two components');
 for(let i=0;i<3;i++)ok(close(r.known[i],r.previousKnown[i]+r.additions.reduce((s,x)=>s+x.hours[i],0)),'subtotal');
 ok(r.trial.total.every(x=>x===null)&&r.completeTasks===0&&r.measuredTasks===0,'unknown');ok(r.separate.acute.serviceHours===8760&&!r.separate.acute.included&&r.separate.acute.actualHours===null,'acute');ok(r.separate.waste.extendedOpeningDays===100&&!r.separate.waste.included&&r.separate.waste.actualAllocatedHours===null,'waste');ok(r.separate.audit.allocatedFtePct[2]===75&&!r.separate.audit.included,'audit');ok(r.fullRequiredHours===null&&r.overallFeasibility===null,'not feasibility');const bad=JSON.parse(JSON.stringify(d));bad.localContext.waste.ownershipPct=49;let failed=false;try{run(bad)}catch{failed=true}ok(failed,'source review');return n;
}
console.log('R57: '+regression(extendDeliveryTrial,d)+' kontroller bestått');
