export const evidenceRegisters={
  "trade": "REGJERING-NASJONAL-FORSYNINGSHANDEL-R106.json",
  "regional": "REGJERING-AGDER-REGIONALE-REFERANSER-R103.json",
  "master": "REGJERING-OPPGAVEREGISTER-1000.json"
};
export function externalEvidence({trade:t,regional:r,master:m}){
 const req=(v,msg)=>{if(!v)throw Error(msg)},sum=a=>a.reduce((s,v)=>s+v,0);
 req(t.region==='NO'&&t.year==='2025'&&t.table==='08819'&&t.status==='matched-trade-values-not-physical-supply'&&t.actualWorkMinutes===null&&t.localShare===null&&t.physicalSupply===null,'Trade boundary');
 req(t.groups.length===49&&t.summary.matchedImports===49&&t.summary.newExports===49&&t.summary.changedImports===0&&t.summary.missing===0&&new Set(t.groups.map(g=>g.code)).size===49,'Trade coverage');
 req(Array.isArray(m.tasks)&&m.tasks.length===49&&new Set(m.tasks.map(x=>x.id)).size===49,'Task register');
 const map=new Map(m.tasks.map(x=>[x.id,x]));
 const groups=t.groups.map(g=>{req((g.code==='-'||/^\d{3}$/.test(g.code))&&(g.relatedTaskId===null||map.has(g.relatedTaskId))&&g.actualWorkMinutes===null&&g.localShare===null&&g.physicalSupply===null,'Trade group');const pair=[g.importVerification,g.exportReference];for(let i=0;i<2;i++){const x=pair[i];req(x.codes.ImpEks===String(i+1)&&x.codes.SITC===g.code&&x.codes.Tid==='2025'&&x.codes.ContentsCode==='Verdi'&&x.unit.base==='1 000 kr'&&x.status===null&&Number.isSafeInteger(x.value)&&x.value>=0,'Trade cell');}req(pair[0].baselineMatched===true,'Import check');return {code:g.code,label:g.label,referenceTaskId:g.relatedTaskId,importThousandNok:pair[0].value,exportThousandNok:pair[1].value,localQuantity:null,embeddedHours:null};});
 const total=groups.find(g=>g.code==='-');req(total&&total.referenceTaskId===null,'Trade aggregate');
 const leaves=groups.filter(g=>g.code!=='-');const selected={importThousandNok:sum(leaves.map(g=>g.importThousandNok)),exportThousandNok:sum(leaves.map(g=>g.exportThousandNok))};req(selected.importThousandNok<=total.importThousandNok&&selected.exportThousandNok<=total.exportThousandNok,'Trade aggregate reconciliation');
 req(r.region==='42'&&r.year==='2025'&&r.status==='source-cell-checked-regional-context'&&r.localShare===null&&r.actualWorkMinutes===null&&r.rows.length===30&&new Set(r.rows.map(x=>x.id)).size===30,'Regional boundary');
 const regionalTableTasks={'06670':'TRA-01','14824':'HEL-02','12274':'UTD-02','11900':'UTD-02'};
 const regional=r.rows.map(x=>{const authority=['12274','11900'].includes(x.table);req(regionalTableTasks[x.table]===x.relatedTaskId&&map.get(x.relatedTaskId)?.deliveryScope==='regional'&&x.codes.Tid==='2025'&&(authority?x.codes.KOKfylkesregion0000==='4200':x.codes.Region==='42')&&x.localShare===null&&x.actualWorkMinutes===null&&x.allocatedCostNok===null&&Number.isFinite(x.value)&&x.value>=0&&x.scope==='county-context-not-local-allocation','Regional cell');return {id:x.id,taskId:x.relatedTaskId,region:authority?'4200':'42',label:x.labels.ContentsCode,value:x.value,unit:x.unit.base,localAllocation:null,actualHours:null};});
 const tasks=m.tasks.filter(x=>['regional','ekstern'].includes(x.deliveryScope)).map(x=>({id:x.id,scope:x.deliveryScope,regionalCells:regional.filter(y=>y.taskId===x.id).length,tradeGroups:leaves.filter(y=>y.referenceTaskId===x.id).length,verifiedLocalAllocation:null,verifiedExternalHours:null}));
 req(tasks.length===23&&tasks.filter(x=>x.scope==='regional').length===20&&tasks.filter(x=>x.scope==='ekstern').length===3,'Scope counts');
 return {status:'external-context-not-local-allocation',trade:{total,selected,groups:leaves,source:t.source},regional:{rows:regional,referenceTasks:new Set(regional.map(x=>x.taskId)).size},tasks,contextTasks:tasks.filter(x=>x.regionalCells+x.tradeGroups>0).length,actualImports:null,actualExports:null,actualExternalHours:null,verifiedLocalAllocation:null};
}
export function reconcileExternalScenario(s,m){
 const req=(v,msg)=>{if(!v)throw Error(msg)},close=(a,b)=>Math.abs(a-b)<1e-6,valid=a=>Array.isArray(a)&&a.length===3&&a.every(x=>Number.isFinite(x)&&x>=0),sum=(rows)=>[0,1,2].map(i=>rows.reduce((a,x)=>a+x.hours[i],0));
 req(s.status==='alternative-partial-scenario'&&s.completeTasks===0&&s.measuredTasks===0&&s.fullRequiredHours===null&&s.overallFeasibility===null&&s.actualLocalWorkMinutes===null,'Scenario boundary');
 req(m.tasks.length===49&&new Set(m.tasks.map(t=>t.id)).size===49,'Tasks');
 const rows=s.trial.details, map=new Map(m.tasks.map(t=>[t.id,t]));req(rows.length===50&&new Set(rows.map(x=>x.id)).size===50&&new Set(rows.map(x=>x.taskId)).size===49&&rows.every(x=>map.has(x.taskId)&&['local','outside'].includes(x.location)&&valid(x.hours)),'Component coverage');
 req(s.trial.total.every(x=>x===null)&&s.trial.external.every(x=>x===null)&&valid(s.knownLocal)&&valid(s.knownExternal)&&valid(s.knownCombined),'Incomplete totals');
 const scopes=['lokal','regional','ekstern'];req(m.tasks.every(t=>scopes.includes(t.deliveryScope)),'Delivery scope');
 const matrix=scopes.map(scope=>{const sub=rows.filter(x=>map.get(x.taskId).deliveryScope===scope),local=sub.filter(x=>x.location==='local'),outside=sub.filter(x=>x.location==='outside');return {scope,localCount:local.length,outsideCount:outside.length,localHours:sum(local),outsideHours:sum(outside)}});
 const local=sum(rows.filter(x=>x.location==='local')),outside=sum(rows.filter(x=>x.location==='outside'));req(local.every((x,i)=>close(x,s.knownLocal[i])&&close(outside[i],s.knownExternal[i])&&close(x+outside[i],s.knownCombined[i])),'Scenario reconciliation');
 return {status:'external-partial-scenario-not-measurement',componentCount:rows.length,localCount:rows.filter(x=>x.location==='local').length,outsideCount:rows.filter(x=>x.location==='outside').length,localHours:local,outsideHours:outside,matrix,outsideComponents:rows.filter(x=>x.location==='outside').map(x=>({id:x.id,taskId:x.taskId,hours:x.hours,deliveryScope:map.get(x.taskId).deliveryScope})),actualExternalHours:null,embeddedImportHours:null,commuterHours:null,totalRequiredHours:null,overallFeasibility:null};
}
