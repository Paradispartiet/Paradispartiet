import {readFileSync} from 'node:fs';
const read=p=>JSON.parse(readFileSync(new URL('../docs/'+p,import.meta.url),'utf8'));
function verifyPlan(p,m,q,c,u,v){
 const req=(x,msg)=>{if(!x)throw Error(msg)};
 req(p.region==='4224'&&p.year===2025&&p.actualWorkMinutes===null&&p.verifiedTasks===0&&p.contactMade===false&&p.taskRequests.length===49&&new Set(p.taskRequests.map(x=>x.taskId)).size===49,'Plan boundary');
 req(p.taskRequests.every(x=>{const t=m.tasks.find(y=>y.id===x.taskId),a=q.tasks.find(y=>y.taskId===x.taskId);return t&&a&&x.group===t.group&&x.scope===t.deliveryScope&&x.accountingType===t.accountingType&&x.measurement===a.nextMeasurement&&x.requestOwnerRole&&x.actualPersonMinutes===null&&x.measuredServiceVolume===null&&x.source===null&&x.status==='not-requested'}),'Task request');
 req(p.sourcePlan.map(x=>x.table).join(',')==='12657,12652,12656,12451,07855'&&p.sourcePlan.slice(0,3).every(x=>x.geography==='national-eak')&&p.sourcePlan[3].periods.join(',')==='2025K1,2025K2,2025K3,2025K4'&&p.sourcePlan[4].geography==='national','Source boundaries');
 const get=(r,id)=>{const a=r.rows.filter(x=>x.id===id);req(a.length===1&&a[0].actualWorkMinutes===null,'Source '+id);return a[0].value;};
 req(c.region==='4224'&&c.year==='2025'&&c.actualWorkMinutes===null&&u.region==='4224'&&u.year==='2025'&&u.actualWorkMinutes===null&&v.region==='4224'&&v.year===2025&&v.actualWorkMinutes===null,'Existing sources');
 const values={careHours:get(c,'11643:0'),uniqueUsers:get(u,'11642:0'),homeUsers:get(u,'11642:15')};const d=v.rows.filter(x=>x.table==='11644'&&x.codes.Region==='4224'&&x.codes.Alder==='Ialt'&&x.codes.TenesteType==='00'&&x.codes.ContentsCode==='ForbrukDogn');req(d.length===1,'Care days');values.careDays=d[0].value;
 req(values.careHours===24599&&values.uniqueUsers===98&&values.homeUsers===75&&values.careDays===8066,'Care reference');return values;
}
const p=read('REGJERING-ASERAL-MALEPLAN-R810.json'),m=read('REGJERING-OPPGAVEREGISTER-1000.json'),q=read('REGJERING-ASERAL-OPPGAVEREGNSKAP-R051.json'),c=read('REGJERING-ASERAL-TJENESTEOMFANG-R094.json'),u=read('REGJERING-ASERAL-OMSORGSBRUKERE-R095.json'),v=read('REGJERING-ASERAL-TJENESTEUTTREKK-R410.json');
console.log('R81 sources '+JSON.stringify(verifyPlan(p,m,q,c,u,v)));
for(const mutate of [x=>x.taskRequests.pop(),x=>x.taskRequests[0].actualPersonMinutes=0,x=>x.contactMade=true,x=>x.sourcePlan[4].geography='municipal']){const a=structuredClone(p);mutate(a);let failed=false;try{verifyPlan(a,m,q,c,u,v)}catch{failed=true}if(!failed)throw Error('Rejected invalid plan');}
console.log('R81 plan and four rejection checks passed');
