const text=v=>typeof v==='string'&&v.trim().length>0;
const check=x=>{if(!x)throw Error('Ugyldig gjennomførbarhetsgrunnlag');};
const report=v=>typeof v==='string'&&/^REGJERING-[A-Z0-9-]+\.md$/.test(v);
export function readReadiness(d,master,work,cost){
 check(d?.version===1&&d.status==='readiness-review-not-approval'&&Array.isArray(master?.groups)&&master.groups.length===9&&Array.isArray(master.tasks)&&master.tasks.length===49);
 const ids=new Set(master.tasks.map(t=>t.id)),groupIds=new Set(master.groups.map(g=>g.id));check(ids.size===49&&groupIds.size===9&&master.tasks.every(t=>groupIds.has(t.group)));
 check(Array.isArray(work?.tasks)&&work.tasks.length===49&&new Set(work.tasks.map(t=>t.taskId)).size===49&&work.tasks.every(t=>ids.has(t.taskId)&&Array.isArray(t.evidence)&&t.group===master.tasks.find(m=>m.id===t.taskId).group));
 check(Array.isArray(d.domains)&&d.domains.length===9&&new Set(d.domains.map(g=>g.id)).size===9);
 const domains=d.domains.map(g=>{check(groupIds.has(g.id)&&text(g.reference)&&text(g.missing)&&report(g.report));const tasks=work.tasks.filter(t=>t.group===g.id);return {...g,name:master.groups.find(x=>x.id===g.id).name,taskCount:tasks.length,referenceLinked:tasks.filter(t=>t.evidence.length>0).length,recordedExistingHours:tasks.filter(t=>Number.isFinite(t.existingDeliveredHours)&&t.existingDeliveredHours>=0).length};});
 check(Array.isArray(cost?.rows)&&cost.rows.length===16&&cost.rows.every((r,i)=>r.id==='F'+String(i+1).padStart(2,'0')&&Array.isArray(r.taskIds)&&r.taskIds.every(id=>ids.has(id))&&r.allocatedNok===null));
 const unlinkedCostGroups=cost.rows.filter(r=>!r.taskIds.length).map(r=>({id:r.id,note:r.note}));
 check(Array.isArray(d.projects)&&d.projects.length===7&&new Set(d.projects.map(p=>p.anchor)).size===7);
 const projects=d.projects.map((p,i)=>{check(p.id==='R08.'+(i+1)&&text(p.name)&&/^[a-z][a-z-]+$/.test(p.anchor)&&['provisional','reference','scenario'].includes(p.level)&&text(p.missing)&&report(p.report)&&p.verifiedGain===null);return {...p};});
 check(Array.isArray(d.gates)&&d.gates.length===7&&d.gates.every((g,i)=>g.id==='G'+(i+1)&&text(g.name)&&text(g.missing)));
 return {domains,projects,gates:d.gates.map(g=>({...g,status:'not-assessed'})),taskCount:ids.size,referenceLinked:domains.reduce((n,g)=>n+g.referenceLinked,0),recordedExistingHours:domains.reduce((n,g)=>n+g.recordedExistingHours,0),costGroupCount:cost.rows.length,linkedCostGroups:cost.rows.length-unlinkedCostGroups.length,unlinkedCostGroups,verifiedProjectGains:0,overallFeasibility:null,aggregateScore:null};
}
