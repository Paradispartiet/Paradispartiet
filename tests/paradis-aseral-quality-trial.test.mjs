import {readFileSync} from 'node:fs';
import {reviewAseral,registers} from '../paradis-aseral-quality-trial.mjs';
const d=Object.fromEntries(Object.entries(registers).map(([k,p])=>[k,JSON.parse(readFileSync(new URL('../docs/'+p,import.meta.url),'utf8'))]));
function regression(run,d){
 let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++},r=run(d),near=(a,b)=>Math.abs(a-b)<1e-6;
 ok(r.rows.length===50&&r.rank.length===49,'50/49');ok(Object.values(r.quantityCounts).reduce((a,b)=>a+b,0)===50,'quantity count');ok(r.timeCounts['external-time-reference']===4&&r.timeCounts['provisional-factor']===1&&r.timeCounts['assumed-factor']===45,'time classes');ok(r.risks.length===12&&r.heldIds.length===11,'risk register');ok(new Set(r.heldIds).size===r.heldIds.length,'dedup hold');
 for(const loc of ['local','outside'])for(let i=0;i<3;i++)ok(near(r.full[loc][i],r.heldTotals[loc][i]+r.retained[loc][i]),'partition');
 ok(r.rank.every((x,i)=>x.rank===i+1&&(i===0||r.rank[i-1].midScenario>=x.midScenario)),'rank');ok(r.rank[0].id==='UTD-01','first');ok(r.rank.every(x=>x.actualHours===null&&x.restHours===null&&!x.verifiedComplete),'unknown');ok(r.verifiedLocationComponents===0&&r.verifiedActualTimeComponents===0&&r.overallFeasibility===null,'not verified');
 const bad=JSON.parse(JSON.stringify(d));bad.audit.entries[0].id='invalid';let fail=false;try{run(bad)}catch{fail=true}ok(fail,'missing audit');
 return n;
}
console.log('R62: '+regression(reviewAseral,d)+' kontroller bestått');
