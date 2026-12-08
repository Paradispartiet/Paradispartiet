const finite=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
const check=(v,msg)=>{if(!v)throw Error(msg);};
import {validateSimplifications} from './paradis-simplification-register.mjs';
export function readWorkCoverage(master,work,measure,r092,r094,r095,simplifications,packages,r101,r102){
 const validated=validateSimplifications(simplifications,packages,measure);
 const hypotheses=new Map();for(const r of simplifications.rows)for(const task of r.taskIds)hypotheses.set(task,[...(hypotheses.get(task)??[]),r.id]);
 check(Array.isArray(master?.tasks)&&master.tasks.length===49&&Array.isArray(master.groups)&&master.groups.length===9,'Oppgaveregister');
 const ids=new Set(master.tasks.map(t=>t.id));check(ids.size===49,'Duplikat oppgave');
 for(const [rows,key] of [[work?.tasks,'taskId'],[measure?.rows,'id']])check(Array.isArray(rows)&&rows.length===49&&new Set(rows.map(t=>t[key])).size===49&&rows.every(t=>ids.has(t[key])),'Manglende oppgavekobling');
 const refIds=new Set(),links=new Map(),context=[],empiricalDetails=new Map();
 const empiricalTasks={'12005':'HEL-01','12058':'VER-03','12241':'ENE-03','11758':'UTD-05','11814':'TRA-04','11816':'TRA-04','11906':'BOL-03','12905':'BOL-03','14304':'BOL-04','12063':'UTD-06','13995':'SAM-01','11787':'ENE-02'};
 for(const reg of [r101,r102]){
 check(reg?.status==='source-cell-checked-reference-not-work-measurement'&&reg.actualWorkMinutes===null&&Array.isArray(reg.rows),'Ugyldig empirisk register');
 for(const row of reg.rows){const task=empiricalTasks[row.table],table=reg.tables?.[row.table];check(task&&row.relatedTaskId===task&&(row.taskId===null||row.taskId===task)&&row.allocatedCostNok===null&&row.id===row.table+':'+row.index&&typeof row.labels?.ContentsCode==='string'&&typeof row.unit?.base==='string'&&typeof row.boundary==='string'&&table?.url==='https://www.ssb.no/statbank/table/'+row.table+'/'&&/^[a-f0-9]{64}$/.test(table.sha256),'Ugyldig empirisk kildecelle');if(row.taskId!==null)empiricalDetails.set(task,[...(empiricalDetails.get(task)??[]),{id:row.id,label:[row.labels.KOKart0000,row.labels.KOKeieform0000,row.labels.KOKfunksjon0000,row.labels.ContentsCode.trim()].filter(Boolean).join(' · '),value:row.value,unit:row.unit.base,boundary:row.boundary,url:table.url}]);}
 }
 const add=(r,version,taskId)=>{const id=version+':'+r.id;check(typeof r.id==='string'&&!refIds.has(id)&&finite(r.value)&&r.codes?.Tid==='2025'&&(r.codes.Region??r.codes.KOKkommuneregion0000)==='4224'&&r.actualWorkMinutes===null,'Ugyldig referanse');refIds.add(id);
 if(taskId!==null){check(ids.has(taskId),'Ukjent oppgave');links.set(taskId,[...(links.get(taskId)??[]),id]);}else context.push(id);};
 const map={'11643:1':'HEL-06','11643:2':'HEL-06','11643:3':'HEL-06','11643:9':'HEL-03','12293:10':'HEL-04','11642:1':'HEL-06','11642:15':'HEL-03','11642:20':'HEL-04','11642:21':'HEL-04'};
 for(const [version,r] of [['R092',r092],['R094',r094],['R095',r095],['R101',r101],['R102',r102]]){check(r?.region==='4224'&&r.year==='2025'&&Array.isArray(r.rows),'Ugyldig kildegrunnlag');for(const row of r.rows)add(row,version,['R092','R101','R102'].includes(version)?row.taskId??null:map[row.id]??null);}
 const rows=master.tasks.map(t=>{const w=work.tasks.find(x=>x.taskId===t.id),m=measure.rows.find(x=>x.id===t.id);check(Array.isArray(w.evidence)&&w.group===t.group,'Ugyldig arbeidsgrunnlag');
 const fields=['existingDeliveredHours','retainedHours','addedHours','transitionHours','freedHours'];check(fields.every(k=>w[k]===null||finite(w[k])),'Ugyldige timer');
 const references=links.get(t.id)??[];return {id:t.id,group:t.group,name:t.name,accountingType:t.accountingType,legacyReferences:w.evidence,sourceReferences:references,empiricalDetails:empiricalDetails.get(t.id)??[],hasReference:w.evidence.length>0||references.length>0,hypotheses:hypotheses.get(t.id)??[],priority:m.priority,nextMeasurement:w.nextMeasurement,recordedHours:Object.fromEntries(fields.map(k=>[k,w[k]])),verified:false};});
 const groups=master.groups.map(g=>{const a=rows.filter(t=>t.group===g.id);return {id:g.id,name:g.name,tasks:a.length,referenceLinked:a.filter(t=>t.hasReference).length,recordedExisting:a.filter(t=>t.recordedHours.existingDeliveredHours!==null).length};});
 check(groups.reduce((s,g)=>s+g.tasks,0)===49,'Ugyldig gruppefordeling');
 return {rows,groups,hypothesisCount:validated.count,hypothesisTasks:hypotheses.size,taskCount:49,referenceLinked:rows.filter(t=>t.hasReference).length,sourceLinked:links.size,sourceCells:refIds.size,contextCells:context.length,contextReferences:context,recordedExisting:rows.filter(t=>t.recordedHours.existingDeliveredHours!==null).length,verifiedTasks:0,actualWorkMinutes:null,availableWorkMinutes:null,overallFeasibility:null};
}
