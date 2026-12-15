export function efficiencyPlan(m,o,p,g){
 const req=(v,s)=>{if(!v)throw Error(s)},ids=x=>new Set(x).size===x.length;
 req(m.tasks.length===49&&ids(m.tasks.map(x=>x.id))&&o.status==='hypotheses-not-gains'&&o.rows.length===8&&o.actualSavedMinutes===null&&p.status==='hypotheses-not-observed-savings'&&p.rows.length===6&&p.actualSavedMinutes===null&&g.packages.length===8,'Register');
 const valid=new Set(m.tasks.map(x=>x.id)),packs=new Set(g.packages.map(x=>x.id));
 const rows=[...o.rows.map(x=>({id:x.id,name:x.name,packages:[x.packageId],tasks:x.taskIds,measure:x.measurement,safeguard:x.safeguard,status:x.status,actualSavedMinutes:x.savedMinutes})),...p.rows];
 req(ids(rows.map(x=>x.id))&&rows.every(x=>x.status==='hypothesis'&&x.actualSavedMinutes===null&&x.tasks.length&&ids(x.tasks)&&x.tasks.every(y=>valid.has(y))&&x.packages.every(y=>packs.has(y))&&x.measure&&x.safeguard),'Hypothesis');
 return {status:'measurement-plan-not-gains',hypotheses:rows,taskCount:new Set(rows.flatMap(x=>x.tasks)).size,actualSavedMinutes:null,verifiedFreedHours:null};
}
export function compareEfficiency(reg,p){
 const req=(v,s)=>{if(!v)throw Error(s)},str=x=>typeof x==='string'&&x.trim().length>0,num=x=>Number.isSafeInteger(x)&&x>=0&&x<=1e12,sum=x=>x.reduce((a,b)=>a+b,0),unique=x=>new Set(x).size===x.length;
 req(reg.status==='measurement-plan-not-gains'&&['synthetic','declared-aggregate-scenario'].includes(p.basis)&&str(p.region)&&str(p.period)&&str(p.boundary)&&str(p.source)&&p.sameServiceVolume===true&&p.sameQuality===true&&p.rightsMaintained===true&&p.safetyMaintained===true&&p.disjointComponents===true&&p.sameWorkBoundary===true,'Comparison boundary');
 req(Array.isArray(p.rows)&&p.rows.length>0&&unique(p.rows.map(x=>x.componentId)),'Unique work components');
 const keys=['local','domesticOutside','foreign','household'],phases=['before','after','transition'];
 const rows=p.rows.map(x=>{req(str(x.componentId)&&str(x.sourceId)&&str(x.definition)&&reg.hypotheses.some(y=>y.id===x.hypothesisId)&&phases.every(k=>x[k]&&Object.keys(x[k]).length===4&&keys.every(j=>num(x[k][j]))),'Incomplete work comparison');const result=Object.fromEntries(keys.map(k=>[k,{before:x.before[k],after:x.after[k],transition:x.transition[k],recurring:x.before[k]-x.after[k],firstYear:x.before[k]-x.after[k]-x.transition[k]}]));return {id:x.componentId,hypothesisId:x.hypothesisId,result};});
 req(unique(p.rows.map(x=>x.sourceId)),'Duplicate source component');
 const totals=Object.fromEntries(keys.map(k=>[k,Object.fromEntries(['before','after','transition','recurring','firstYear'].map(j=>[j,sum(rows.map(x=>x.result[k][j]))]))]));
 const total=Object.fromEntries(['before','after','transition','recurring','firstYear'].map(j=>[j,sum(keys.map(k=>totals[k][j]))]));
 return {status:'scenario-net-work-comparison-not-observed-gain',rows,totals,total,shiftToHouseholds:totals.household.recurring<0,shiftToExternal:totals.domesticOutside.recurring+totals.foreign.recurring<0,actualSavedMinutes:null,verifiedFreedHours:null,minimumWorkweek:null,overallFeasibility:null};
}
