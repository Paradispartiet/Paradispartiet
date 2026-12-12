import {readFileSync} from 'node:fs';
import {extendSupplyTrial,registers} from '../paradis-aseral-supply-trial.mjs';
const d=Object.fromEntries(Object.entries(registers).map(([k,p])=>[k,JSON.parse(readFileSync(new URL('../docs/'+p,import.meta.url),'utf8'))]));
function regression(run,d){
 let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++},r=run(d),near=(a,b)=>Math.abs(a-b)<1e-6,by=id=>r.additions.find(x=>x.id===id);
 ok(r.taskRows.length===49,'49');ok(r.calculatedTasks===19,'19');ok(r.componentCount===20,'20');ok(r.additions.length===6,'6');
 ok(r.references.age16to18===32,'age');ok(near(r.references.produceKg,915*(74.3+81.4+16.7)),'produce');ok(r.references.potatoYield===3164&&r.references.localPotatoArea===0,'potato');ok(r.references.fishRoundKg===26535,'fish');ok(near(by('potato-supply').hours[1],915*16.7/3164*17),'potato time');ok(near(by('seafood-supply').hours[1],26535*.5/60),'fish time');ok(near(by('produce-receipt').hours[1],r.references.produceKg*.2/60),'receipt');ok(by('produce-customer').hours[1]===1586,'customer');ok(near(by('bus-allocation').hours[1],915*40*681000/21340000),'bus');ok(near(by('upper-school').hours[1],32*12059/12969/7.8*1687.5),'school');
 for(let i=0;i<3;i++){ok(near(r.knownLocal[i],r.previousKnown[i]+r.additions.filter(x=>x.location==='local').reduce((a,x)=>a+x.hours[i],0)),'local');ok(near(r.knownExternalScenario[i],r.additions.filter(x=>x.location==='outside').reduce((a,x)=>a+x.hours[i],0)),'external');ok(near(r.knownCombinedScenario[i],r.knownLocal[i]+r.knownExternalScenario[i]),'sum');}
 ok(r.industry.allocatedHours===null&&r.actualExternalHours===null,'industry');ok(r.trial.total.every(x=>x===null)&&r.trial.external.every(x=>x===null),'unknown');ok(r.completeTasks===0&&r.measuredTasks===0&&r.overallFeasibility===null,'not measured');
 let bad=JSON.parse(JSON.stringify(d));bad.regional.rows.find(x=>x.id==='06670:5').value=0;let fail=false;try{run(bad)}catch{fail=true}ok(fail,'zero denominator');return n;
}
console.log('R58: '+regression(extendSupplyTrial,d)+' kontroller bestått');
