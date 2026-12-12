import {readFileSync} from 'node:fs';
import {extendRemainingTrial,registers} from '../paradis-aseral-remaining-trial.mjs';
const d=Object.fromEntries(Object.entries(registers).map(([k,p])=>[k,JSON.parse(readFileSync(new URL('../docs/'+p,import.meta.url),'utf8'))]));
function regression(run,d){
 let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++},r=run(d),near=(a,b)=>Math.abs(a-b)<1e-6,by=id=>r.added.find(x=>x.id===id);
 ok(r.calculatedTasks===49&&r.taskRows.length===49,'49');ok(r.componentCount===50&&r.added.length===15,'50');ok(r.designOnlyNew===10&&r.quantityAnchoredNew===5,'evidence classes');
 ok(by('common-room').hours[1]===192,'room');ok(by('assortment-review').hours[1]===104,'assortment');ok(near(by('food-waste-review').hours[1],915*24.9*.25/60),'waste');ok(by('care-review').hours[1]===59,'care review');ok(by('adult-course').hours[1]===72,'course');ok(by('accessible-transport').hours[1]===183,'transport');ok(by('shared-software').hours[1]===91.5,'software');ok(by('shared-cloud').hours[1]===45.75,'cloud');ok(by('participant-coordination').hours[1]===283.5,'coordination');ok(r.careLocal[1]===1031&&r.learningLocal[1]===2268,'separate commitments');ok(by('independent-review').hours[1]===20,'appeal');ok(near(by('fire-allocated').hours[1],.74*.915*1700),'fire');ok(by('external-evaluation').hours[1]===80,'evaluation');ok(near(by('defence-share').hours[1],24281*915/5594340*1700),'defence');
 for(let i=0;i<3;i++){ok(near(r.knownLocal[i],r.previousLocal[i]+r.added.filter(c=>c.location==='local').reduce((s,c)=>s+c.hours[i],0)),'local');ok(near(r.knownExternalScenario[i],r.previousExternal[i]+r.added.filter(c=>c.location==='outside').reduce((s,c)=>s+c.hours[i],0)),'external');ok(near(r.serviceLocal[i]+r.careLocal[i]+r.learningLocal[i],r.knownLocal[i]),'types');}
 ok(r.trial.total.every(x=>x===null)&&r.trial.external.every(x=>x===null),'unknown');ok(r.completeTasks===0&&r.measuredTasks===0&&r.overallFeasibility===null,'not feasible');ok(r.taskRows.every(t=>t.status==='partial-calculated-component'),'partial only');return n;
}
console.log('R61: '+regression(extendRemainingTrial,d)+' kontroller bestått');
