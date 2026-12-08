const check=(condition,message)=>{if(!condition)throw Error(message);};
const mapping={'06670':'TRA-01','14824':'HEL-02','12274':'UTD-02','11900':'UTD-02'};
export function readRegionalCoverage(reg,master){
 check(reg?.version===1&&reg.status==='source-cell-checked-regional-context'&&reg.region==='42'&&reg.regionName==='Agder'&&reg.year==='2025'&&reg.actualWorkMinutes===null&&reg.localShare===null&&Array.isArray(reg.missingTables)&&reg.missingTables.length===0&&Array.isArray(reg.rows),'Ugyldig regionalt register');
 check(Array.isArray(master?.tasks)&&master.tasks.length===49&&new Set(master.tasks.map(t=>t.id)).size===49,'Ugyldig oppgaveregister');
 const rows=[],seen=new Set();
 for(const r of reg.rows){const t=master.tasks.find(t=>t.id===r.relatedTaskId),source=reg.tables?.[r.table],authority=['12274','11900'].includes(r.table);
 check(t&&t.deliveryScope==='regional'&&mapping[r.table]===t.id&&r.id===r.table+':'+r.index&&Number.isSafeInteger(r.index)&&r.index>=0&&!seen.has(r.id)&&r.codes?.Tid==='2025'&&r.scope==='county-context-not-local-allocation'&&r.localShare===null&&r.actualWorkMinutes===null&&r.allocatedCostNok===null&&Number.isFinite(r.value)&&r.value>=0&&typeof r.unit?.base==='string'&&typeof r.labels?.ContentsCode==='string'&&typeof r.boundary==='string'&&r.boundary.trim()&&source?.url==='https://www.ssb.no/statbank/table/'+r.table+'/'&&/^[a-f0-9]{64}$/.test(source.sha256),'Ugyldig regional kildecelle');
 check(authority?(r.codes.KOKfylkesregion0000==='4200'&&r.labels.KOKfylkesregion0000==='Agder fylkeskommune'&&r.codes.Region===undefined):(r.codes.Region==='42'&&r.labels.Region==='Agder'&&r.codes.KOKfylkesregion0000===undefined),'Ugyldig geografisk grense');
 if(r.table==='12274')check(r.codes.KOKinnvandringka0000==='0','Ikke totalbefolkning');
 if(r.table==='11900')check(r.index!==3,'Uavklart nevner');
 seen.add(r.id);rows.push({id:r.id,taskId:t.id,scope:authority?'Agder fylkeskommune (4200)':'Agder fylke (42)',label:[r.labels.KOKutdstatus0000,r.labels.ContentsCode].filter(Boolean).join(' · '),value:r.value,unit:r.unit.base,boundary:r.boundary,url:source.url});}
 check(Object.keys(mapping).every(table=>rows.some(r=>r.id.startsWith(table+':'))),'Mangler regional kildetabell');
 const tasks=master.tasks.filter(t=>t.deliveryScope==='regional'||t.deliveryScope==='ekstern').map(t=>({id:t.id,name:t.name,scope:t.deliveryScope,rows:rows.filter(r=>r.taskId===t.id),localShare:null,actualWorkMinutes:null}));
 return {tasks,regionalTasks:tasks.filter(t=>t.scope==='regional').length,externalTasks:tasks.filter(t=>t.scope==='ekstern').length,referenceTasks:tasks.filter(t=>t.rows.length).length,sourceCells:rows.length,localShare:null,actualWorkMinutes:null,localCoverageAdded:0};
}
