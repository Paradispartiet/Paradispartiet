export const activityRegisters={"archive":"REGJERING-ASERAL-AKTIVITETSKILDER-R830.json","old":"REGJERING-ASERAL-ARBEIDSREFERANSER-R820.json","admin":"REGJERING-ADMINISTRASJONSREGNSKAP-R095.json","request":"REGJERING-ASERAL-MALEPLAN-R810.json","plan":"REGJERING-ASERAL-AKTIVITETSPLAN-R830.json","master":"REGJERING-OPPGAVEREGISTER-1000.json"};
export function readActivityEvidence(d){
 const {archive:r,old,admin,request,plan:p,master}=d,req=(v,m)=>{if(!v)throw Error(m)};
 req(r.status==='independently-verified-reference-not-local-work'&&r.source.artifact===16837767814&&r.source.verifiedFiles===20&&r.source.rawComparedCells===289&&r.rows.length===289&&r.actualLocalWorkMinutes===null,'Archive boundary');
 const a=[...r.rows].sort((a,b)=>a.table.localeCompare(b.table)||a.index-b.index);
 const ident=x=>JSON.stringify([x.table,x.index,Object.entries(x.codes).sort(([a],[b])=>a<b?-1:a>b?1:0),x.unit.base,x.unit.decimals,x.value,x.status]);
 const c='['+a.map(ident).join(',')+']';let h=2166136261;for(let i=0;i<c.length;i++)h=Math.imul(h^c.charCodeAt(i),16777619)>>>0;req(h===4093029892&&c.length===38707,'Raw archive fingerprint');
 req(new Set(a.map(x=>x.table+':'+x.index)).size===289&&a.filter(x=>x.value===null).length===8&&a.filter(x=>Number.isFinite(x.value)).length===281,'Cells');
 req(a.every(x=>x.table==='12451'?x.codes.Region==='4224'&&/^2025K[1-4]$/.test(x.codes.Tid):x.table==='07855'?x.codes.Tid==='2025'&&!Object.hasOwn(x.codes,'Region'):x.codes.KOKkommuneregion0000==='EAK'&&x.codes.Tid==='2025'),'Geography');
 req(a.filter(x=>x.value===null).every(x=>x.table==='12656'&&x.status==='.'&&x.index>=12&&x.index<=19),'Missing');
 req(old.status==='independent-archive-verified-work-reference'&&old.rows.length===228&&old.actualLocalWorkMinutes===null,'Prior reference');
 const prior=new Set(old.rows.map(ident));req(prior.size===228&&a.filter(x=>prior.has(ident(x))).length===228,'Previous cells unchanged');
 const get=(table,index,unit)=>{const x=a.filter(x=>x.table===table&&x.index===index);req(x.length===1&&x[0].unit.base===unit&&Number.isFinite(x[0].value),'Measure');return x[0].value;};
 const national={careUsers:get('12652',0,'antall'),assignedWeeklyHours:get('12657',6,'antall'),noPrivateHelp:get('12657',5,'antall'),privateHelp15Plus:get('12657',3,'antall'),homeCareStart31PlusPct:get('12656',23,'prosent'),localAllocation:null};
 req(admin.status==='measurement-plan-not-results'&&admin.categories.length===8&&admin.actualWorkMinutes===null&&admin.categories.every(x=>x.actualMinutes===null&&x.source===null),'Admin plan');
 req(p.status==='classification-plan-not-observed-work'&&p.region==='4224'&&p.year===2025&&p.actualWorkMinutes===null&&p.categories.map(x=>x.id).join(',')==='direct,preparation,travel,administration,operations,reserve,training,other','Activity plan');
 req(request.status==='collection-plan-not-measured-hours'&&request.taskRequests.length===49&&request.contactMade===false&&request.verifiedTasks===0&&request.actualWorkMinutes===null&&master.tasks.length===49&&new Set(request.taskRequests.map(x=>x.taskId)).size===49,'Task requests');
 const tasks=request.taskRequests.map(x=>{const t=master.tasks.find(y=>y.id===x.taskId);req(t&&t.accountingType===x.accountingType&&t.deliveryScope===x.scope&&x.actualPersonMinutes===null&&x.status==='not-requested','Task');return {id:x.taskId,scope:x.scope,accountingType:x.accountingType,measurement:x.measurement,minutes:Object.fromEntries(p.categories.map(c=>[c.id,null])),totalMinutes:null};});
 return {status:'activity-classification-unmeasured',sourceCells:289,unchangedCells:228,additionalNumeric:53,missing:8,national,categories:p.categories,tasks,taskCount:49,classifiedTasks:0,actualDirectMinutes:null,actualIndirectMinutes:null,actualAdminMinutes:null,actualWorkMinutes:null,verifiedFreedHours:null,minimumWorkweek:null};
}
