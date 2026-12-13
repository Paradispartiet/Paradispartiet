export function externalWorkContext(m,r,t,w){
 const req=(v,s)=>{if(!v)throw Error(s)};
 req(m.tasks.length===49&&new Set(m.tasks.map(x=>x.id)).size===49&&r.region==='42'&&r.year==='2025'&&r.rows.length===30&&r.actualWorkMinutes===null&&r.localShare===null,'Regional boundary');
 req(t.region==='NO'&&t.year==='2025'&&t.status==='derived-trade-mass-country-audited'&&t.groups.length===22&&t.actualWorkMinutes===null&&t.localShare===null,'Trade boundary');
 req(w.status==='independent-archive-verified-employment-reference'&&w.source.independentlyDownloaded===true&&w.actualWorkMinutes===null,'Employment source');
 const get=(id,unit)=>{const a=r.rows.filter(x=>x.id===id);req(a.length===1&&a[0].unit.base===unit&&a[0].localShare===null&&a[0].actualWorkMinutes===null&&Number.isFinite(a[0].value)&&a[0].value>=0,'Regional cell '+id);return a[0].value;};
 const contexts=[{taskId:'TRA-01',indicator:'Regional vehicle hours',value:get('06670:1','1 000 timer')*1000,unit:'vehicle-hours',localAllocatedHours:null},{taskId:'HEL-02',indicator:'Regional hospital contacts',value:get('14824:3','antall'),unit:'contacts',localAllocatedHours:null},{taskId:'HEL-02',indicator:'Regional inpatient days',value:get('14824:6','antall'),unit:'days',localAllocatedHours:null},{taskId:'UTD-02',indicator:'County contracted FTE',value:get('11900:1','antall'),unit:'FTE',localAllocatedHours:null},{taskId:'UTD-02',indicator:'County FTE excluding long absence',value:get('11900:2','antall'),unit:'FTE',localAllocatedHours:null}];
 const commuters=Object.fromEntries(['Bosatt','Innpendlere','Utpendlere','Arbeidssted'].map(code=>[code,w.rows.filter(x=>x.table==='11616'&&x.codes.Alder==='15-74'&&x.codes.ContentsCode===code).reduce((n,x)=>n+x.value,0)]));req(commuters.Bosatt===515&&commuters.Innpendlere===255&&commuters.Utpendlere===191&&commuters.Arbeidssted===579,'Commuters');
 const mass=t.groups.filter(x=>x.direction==='1').map(x=>{req(x.unit==='kg'&&x.missingRows===0&&x.localShare===null&&x.actualWorkMinutes===null&&Number.isSafeInteger(x.value)&&x.value>=0,'Trade mass');return {id:x.id,label:x.label,kg:x.value,localImportsKg:null,embeddedHours:null};});req(mass.length===11&&new Set(mass.map(x=>x.id)).size===11,'Trade rows');
 return {status:'regional-and-trade-context-not-local-attribution',contexts,commuters,mass,actualExternalHours:null,actualImportedHours:null,commuterHours:null,overallFeasibility:null};
}
export function allocateSupplierWork(m,p){
 const req=(v,s)=>{if(!v)throw Error(s)},str=x=>typeof x==='string'&&x.trim().length>0,num=x=>Number.isFinite(x)&&x>=0&&x<=1e12,unique=a=>new Set(a).size===a.length,sum=a=>a.reduce((v,x)=>v+x,0);
 req(m.tasks.length===49&&unique(m.tasks.map(x=>x.id)),'Task register');
 req(['synthetic','declared-aggregate-scenario'].includes(p.basis)&&p.region==='4224'&&str(p.period)&&str(p.source)&&p.disjointSupplierPools===true&&p.samePeriod===true&&p.sameBoundary===true&&p.finalDemandOnly===true&&p.excludesLocalWork===true,'Boundary');
 req(Array.isArray(p.pools)&&p.pools.length>0&&unique(p.pools.map(x=>x.id))&&unique(p.pools.map(x=>x.sourceId)),'Unique pools');
 const allowed=new Set(m.tasks.filter(x=>x.accountingType==='serviceDelivery').map(x=>x.id));
 const rows=p.pools.map(x=>{
  req(str(x.id)&&str(x.sourceId)&&str(x.boundary)&&['domestic-outside-municipality','foreign'].includes(x.location)&&['direct-only','full-chain-disjoint-geographic-pool'].includes(x.method)&&num(x.totalHours)&&num(x.totalOutput)&&x.totalOutput>0&&str(x.unit)&&Array.isArray(x.allocations)&&unique(x.allocations.map(y=>y.taskId)),'Pool');
  for(const a of x.allocations)req(allowed.has(a.taskId)&&num(a.quantity),'Allocation');
  const quantity=sum(x.allocations.map(a=>a.quantity));req(quantity<=x.totalOutput+1e-9,'Allocation exceeds pool');
  return {...x,allocatedHours:x.allocations.map(a=>({taskId:a.taskId,hours:x.totalHours*a.quantity/x.totalOutput})),remainingOutput:x.totalOutput-quantity};
 });
 // Direct-only and full-chain estimates may overlap. Require a single method across pools;
 // even full-chain geographic pools require explicitly disjoint declared work boundaries.
 req(new Set(rows.map(x=>x.method)).size===1,'Mixed direct and chain accounting');
 const byTask=m.tasks.map(t=>({id:t.id,regionalHours:sum(rows.filter(x=>x.location==='domestic-outside-municipality').flatMap(x=>x.allocatedHours.filter(a=>a.taskId===t.id).map(a=>a.hours))),foreignHours:sum(rows.filter(x=>x.location==='foreign').flatMap(x=>x.allocatedHours.filter(a=>a.taskId===t.id).map(a=>a.hours))),completeHours:null}));
 const regional=sum(byTask.map(t=>t.regionalHours)),foreign=sum(byTask.map(t=>t.foreignHours));
 return {status:'declared-partial-supplier-allocation-not-measured',method:rows[0].method,pools:rows,byTask,regional,foreign,combined:regional+foreign,actualExternalHours:null,actualImportedHours:null,verifiedTotalHours:null,overallFeasibility:null};
}
