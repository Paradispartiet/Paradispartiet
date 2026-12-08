const nonempty=v=>typeof v==='string'&&v.trim().length>0;
const check=v=>{if(!v)throw Error('Ugyldig måleregister');};
export function readMeasurements(d,master,work){
 check(d?.version===1&&d.status==='measurement-plan-not-results'&&master?.tasks?.length===49&&work?.tasks?.length===49&&d.rows?.length===49);
 const tasks=new Map(master.tasks.map(t=>[t.id,t])),observations=new Map(work.tasks.map(t=>[t.taskId,t]));
 check(tasks.size===49&&observations.size===49&&new Set(d.rows.map(r=>r.id)).size===49);
 check(Array.isArray(d.sourceCatalog)&&new Set(d.sourceCatalog.map(s=>s.id)).size===d.sourceCatalog.length);
 const sources=new Map(d.sourceCatalog.map(s=>{check(nonempty(s.name)&&nonempty(s.scope)&&/^2026-12-08$/.test(s.checked)&&/^https:\/\/(www\.ssb\.no|www\.udir\.no|wisgsi\.udir\.no)\//.test(s.url));return [s.id,s];}));
 const rows=d.rows.map(r=>{const t=tasks.get(r.id),w=observations.get(r.id);check(t&&w&&w.group===t.group&&Array.isArray(w.evidence)&&nonempty(w.nextMeasurement)&&[r.activity,r.unit,r.owner,r.boundary,r.targetPeriod].every(nonempty)&&['P1','P2'].includes(r.priority)&&r.workUnit==='minutter'&&Array.isArray(r.sourceIds)&&new Set(r.sourceIds).size===r.sourceIds.length&&r.sourceIds.every(id=>sources.has(id))&&r.actualWorkMinutes===null&&r.actualActivity===null&&r.allocatedCostNok===null);return {...r,name:t.name,group:t.group,deliveryScope:w.deliveryScope,accountingType:w.accountingType,existingReferences:w.evidence.length,nextMeasurement:w.nextMeasurement,sources:r.sourceIds.map(id=>sources.get(id))};});
 return {rows,groups:master.groups.map(g=>({id:g.id,name:g.name})),priorityCount:rows.filter(r=>r.priority==='P1').length,sourceCount:sources.size,sourceLinked:rows.filter(r=>r.sources.length).length,existingReferenceCount:rows.filter(r=>r.existingReferences>0).length,completedMeasurements:0,verifiedWorkMinutes:null};
}
export function measurementRows(m,{group='all',priority='all',query=''}={}){
 const q=query.trim().toLowerCase();
 return m.rows.filter(r=>(group==='all'||r.group===group)&&(priority==='all'||r.priority===priority)&&(!q||[r.id,r.name,r.activity,r.owner,r.nextMeasurement].join(' ').toLowerCase().includes(q)));
}
