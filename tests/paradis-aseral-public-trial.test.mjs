import {readFileSync} from 'node:fs';
import {extendPublicTrial,registers} from '../paradis-aseral-public-trial.mjs';
const d=Object.fromEntries(Object.entries(registers).map(([k,p])=>[k,JSON.parse(readFileSync(new URL('../docs/'+p,import.meta.url),'utf8'))]));
function regression(run,d){
 let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++},r=run(d),near=(a,b)=>Math.abs(a-b)<1e-6,by=id=>r.additions.find(x=>x.id===id);
 ok(r.taskRows.length===49,'49');ok(r.calculatedTasks===34,'34');ok(r.outstanding.length===15,'15');ok(r.componentCount===35&&r.additions.length===8,'35 components');
 ok(r.references.ordinary===1540&&r.references.rehab===140&&r.references.acute===14,'disjoint service days');ok(r.references.combinedDays===1694,'days');
 ok(by('institution-active').hours[1]===6160,'institution');ok(by('rehab-active').hours[1]===700,'rehab');ok(by('acute-active').hours[1]===112,'acute');
 ok(near(by('somatic-contact').hours[1],915*1674/1000),'specialist');ok(by('housing-build').hours[1]===9240,'construction');ok(near(by('waste-handling').hours[1],915*314.9*.2/60),'waste');ok(by('monthly-accounts').hours[1]===192,'accounting');ok(by('council-participation').hours[1]===765,'council');
 for(let i=0;i<3;i++){ok(near(r.knownLocal[i],r.previousLocal[i]+r.additions.filter(x=>x.location==='local').reduce((a,x)=>a+x.hours[i],0)),'local');ok(near(r.knownExternalScenario[i],r.previousExternal[i]+r.additions.filter(x=>x.location==='outside').reduce((a,x)=>a+x.hours[i],0)),'external');ok(near(r.knownCombinedScenario[i],r.knownLocal[i]+r.knownExternalScenario[i]),'combined');}
 ok(r.trial.total.every(x=>x===null)&&r.trial.external.every(x=>x===null),'unresolved');ok(r.measuredTasks===0&&r.completeTasks===0&&r.overallFeasibility===null,'not feasible');const bad=JSON.parse(JSON.stringify(d));bad.publicServices.somatic.contactsPer1000=0;let failed=false;try{run(bad)}catch{failed=true}ok(failed,'source change');return n;
}
console.log('R60: '+regression(extendPublicTrial,d)+' kontroller bestått');
