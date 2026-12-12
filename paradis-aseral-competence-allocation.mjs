export function competenceRegister(m,s){
 const req=(v,msg)=>{if(!v)throw Error(msg)};
 req(m.tasks.length===49&&new Set(m.tasks.map(t=>t.id)).size===49&&m.tasks.every(t=>typeof t.competence==='string'&&t.competence.trim()&&['lokal','regional','ekstern'].includes(t.deliveryScope)),'Task register');
 req(s.region==='4224'&&s.year==='2025'&&s.actualWorkMinutes===null,'Staff boundary');
 const links={"HEL-01":[],"HEL-03":["care.total","care.nurses","care.healthWorkers"],"HEL-04":["care.total","care.nurses","care.healthWorkers"],"HEL-06":["care.homeHelpers"],"UTD-01":["school.total","school.teachers","school.assistants"],"UTD-03":["kindergarten.total","kindergarten.teacherEducation","kindergarten.childYouthQualification","kindergarten.basicStaff"]};
 const tasks=m.tasks.map(t=>({id:t.id,name:t.name,competence:t.competence,deliveryScope:t.deliveryScope,context:(links[t.id]||[]).map(id=>{const a=s.rows.filter(x=>x.id===id);req(a.length===1&&a[0].unit.base==='årsverk'&&Number.isFinite(a[0].value)&&a[0].value>=0,'Staff cell '+id);return {id,value:a[0].value,unit:'årsverk',boundary:a[0].boundary};}),qualifiedAvailablePeople:null,availableHours:null,rosterVerified:null}));
 return {status:'competence-requirements-not-verified-supply',tasks,taskCount:tasks.length,contextTasks:tasks.filter(t=>t.context.length).length,actualQualifiedHours:null,actualRoster:null,overallFeasibility:null};
}
export function allocateCoverage(m,p){
 const req=(v,msg)=>{if(!v)throw Error(msg)},integer=(v,lo,hi)=>Number.isSafeInteger(v)&&v>=lo&&v<=hi,unique=a=>new Set(a).size===a.length,nonempty=v=>typeof v==='string'&&v.trim().length>0;
 req(m.tasks.length===49&&unique(m.tasks.map(t=>t.id)),'Task register');
 req(p.basis==='synthetic'||p.basis==='declared-aggregate-scenario','Scenario only');
 req(p.region==='4224'&&nonempty(p.period)&&nonempty(p.scope)&&nonempty(p.source)&&p.disjointPools===true&&p.qualificationsDeclared===true&&p.existingCommitmentsDeducted===true&&p.sameTaskBoundary===true,'Pool assumptions');
 req(integer(p.windowHours,1,168)&&Array.isArray(p.pools)&&p.pools.length<=100&&Array.isArray(p.demands)&&p.demands.length<=2000&&p.demands.length>0,'Size');
 const taskIds=new Set(m.tasks.filter(t=>t.accountingType==='serviceDelivery').map(t=>t.id));
 req(unique(p.pools.map(x=>x.id)),'Duplicate pools');
 for(const pool of p.pools){req(nonempty(pool.id)&&integer(pool.people,0,1000)&&integer(pool.budget,0,pool.people*p.windowHours)&&Array.isArray(pool.tasks)&&unique(pool.tasks)&&pool.tasks.every(id=>taskIds.has(id))&&Array.isArray(pool.available)&&pool.available.length===p.windowHours&&pool.available.every(v=>integer(v,0,pool.people)),'Invalid pool');}
 req(unique(p.demands.map(d=>d.taskId+':'+d.hour)),'Duplicate demand');
 for(const d of p.demands)req(taskIds.has(d.taskId)&&integer(d.hour,0,p.windowHours-1)&&integer(d.staff,1,1000),'Invalid demand');
 // Integer max-flow: source -> pool budget -> pool/hour -> task/hour -> sink.
 const graph=[[],[]],node=()=>{graph.push([]);return graph.length-1;},edge=(a,b,cap)=>{const e={to:b,rev:graph[b].length,cap,initial:cap};graph[a].push(e);graph[b].push({to:a,rev:graph[a].length-1,cap:0,initial:0});return e;};
 const demands=p.demands.map(d=>{const n=node();return {...d,n,out:edge(n,1,d.staff)};});
 const allocations=[],poolNodes=[];
 for(const pool of p.pools){const pn=node(),budgetEdge=edge(0,pn,pool.budget);poolNodes.push({id:pool.id,budgetEdge,budget:pool.budget});for(let h=0;h<p.windowHours;h++){const count=pool.available[h];if(!count)continue;const hn=node();edge(pn,hn,count);for(const d of demands.filter(d=>d.hour===h&&pool.tasks.includes(d.taskId)))allocations.push({poolId:pool.id,taskId:d.taskId,hour:h,e:edge(hn,d.n,Math.min(count,d.staff))});}}
 let total=0;
 while(true){const level=Array(graph.length).fill(-1),queue=[0];level[0]=0;for(let i=0;i<queue.length;i++)for(const e of graph[queue[i]])if(e.cap>0&&level[e.to]<0){level[e.to]=level[queue[i]]+1;queue.push(e.to);}if(level[1]<0)break;
 const ix=Array(graph.length).fill(0);function dfs(v,f){if(v===1)return f;for(;ix[v]<graph[v].length;ix[v]++){const e=graph[v][ix[v]];if(e.cap>0&&level[e.to]===level[v]+1){const z=dfs(e.to,Math.min(f,e.cap));if(z){e.cap-=z;graph[e.to][e.rev].cap+=z;return z;}}}return 0;}
 let flow;while((flow=dfs(0,1e9))>0)total+=flow;
 }
 const rows=demands.map(d=>({taskId:d.taskId,hour:d.hour,required:d.staff,covered:d.out.initial-d.out.cap,gap:d.out.cap}));const required=rows.reduce((v,x)=>v+x.required,0);
 return {status:total===required?'aggregate-scenario-covered':'aggregate-scenario-gap',requiredPersonHours:required,coveredPersonHours:total,gapPersonHours:required-total,rows,pools:poolNodes.map(x=>({id:x.id,budget:x.budget,used:x.budgetEdge.initial-x.budgetEdge.cap})),allocations:allocations.filter(x=>x.e.initial>x.e.cap).map(x=>({poolId:x.poolId,taskId:x.taskId,hour:x.hour,staff:x.e.initial-x.e.cap})),actualRoster:null,individualRestCompliance:null,actualQualificationCoverage:null,verifiedReserve:null,overallFeasibility:null};
}
