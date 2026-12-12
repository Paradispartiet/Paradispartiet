// R33–35: aggregate staffing scenario, matched before/after comparisons, weekly frame sensitivity.
const req=(v,m)=>{if(!v)throw Error(m)};
const text=v=>typeof v==='string'&&v.trim().length>0;
const q=v=>v===null||(Number.isFinite(v)&&v>=0&&v<=1e12);
const int=v=>Number.isSafeInteger(v)&&v>=0;
const sum=a=>a.reduce((s,v)=>s+v,0);
const equal=(a,b)=>Math.abs(a-b)<=1e-6;
const unique=a=>new Set(a).size===a.length;
const validDemand=d=>d&&['complete-task-demand-scenario','partial-task-demand-scenario','task-budget-gap-scenario'].includes(d.status)&&Array.isArray(d.rows)&&d.rows.length===49&&int(d.contributors)&&int(d.weeks)&&d.weeks>=1&&d.weeks<=52&&q(d.hoursPerWeek)&&d.hoursPerWeek!==null;
const invalid=e=>({status:'incomplete',issues:[e.message||String(e)],actualWorkMinutes:null,overallFeasibility:null});
export function reconcileStaffing(d,p){
 try{
  req(validDemand(d),'Beregn R32 først');
  req(p?.disjointPools===true&&p.qualificationChecked===true&&p.sameWork===true&&p.calendarChecked===true&&text(p.source),'Bekreft adskilte pooler, fagkrav, samme arbeid og kalender');
  for(const k of ['pools','allocations','shifts'])req(Array.isArray(p[k])&&p[k].length<=10000,'Ugyldig liste '+k);
  const components=d.rows.flatMap(t=>t.components.map(c=>({...c,taskId:t.id})));
  const byId=new Map(components.map(c=>[c.id,c]));
  req(unique(components.map(c=>c.id))&&unique(p.pools.map(x=>x.id)),'Duplisert komponent eller pool');
  const tasks=new Set(d.rows.map(x=>x.id));
  const pools=p.pools.map(x=>{
   req(text(x.id)&&text(x.label)&&text(x.source)&&int(x.people)&&Array.isArray(x.tasks)&&unique(x.tasks)&&x.tasks.every(t=>tasks.has(t)),'Ugyldig pool eller kvalifikasjon');
   req(x.weeklyLimit===null||(q(x.weeklyLimit)&&x.weeklyLimit<=d.hoursPerWeek),'Poolens ukesgrense kan ikke overstige R32');
   return {...x,week:Array(168).fill(0),tail:Array(24).fill(0),allocated:0};
  });
  req(sum(pools.map(x=>x.people))<=d.contributors,'Pooler overstiger bidragsytere');
  const poolMap=new Map(pools.map(x=>[x.id,x]));
  const assigned=new Map(),coverage=new Map(),missing=[],gaps=[];
  const register=(c,x,h)=>{req(c&&x&&c.workLocation==='local'&&x.tasks.includes(c.taskId),'Ukjent eller ukvalifisert arbeidsallokering');assigned.set(c.id,(assigned.get(c.id)??0)+h);};
  const pairs=new Set();
  for(const a of p.allocations){const c=byId.get(a.componentId),x=poolMap.get(a.poolId);req(c&&c.method!=='coverage'&&q(a.hours)&&a.hours!==null,'Bruk vakter for dekningskomponenter');const k=JSON.stringify([a.componentId,a.poolId]);req(!pairs.has(k),'Duplisert allokering');pairs.add(k);register(c,x,a.hours);x.allocated+=a.hours;}
  for(const a of p.shifts){
   const c=byId.get(a.componentId),x=poolMap.get(a.poolId);req(c&&c.method==='coverage'&&['week','tail'].includes(a.pattern)&&int(a.start)&&int(a.end)&&a.end>a.start&&a.end<=(a.pattern==='week'?168:24)&&int(a.staff)&&a.staff>0,'Ugyldig vakt');
   req(c.attributionPct===100,'Delvis allokert vakt må avgrenses som egen lokal dekningskomponent i R32');
   const multiplier=a.pattern==='week'?52:1;
   register(c,x,(a.end-a.start)*a.staff*multiplier);
   if(!coverage.has(c.id))coverage.set(c.id,{week:Array(168).fill(0),tail:Array(24).fill(0)});
   const counts=coverage.get(c.id)[a.pattern];
   for(let i=a.start;i<a.end;i++){x[a.pattern][i]+=a.staff;counts[i]+=a.staff;}
  }
  for(const c of components){
   if(c.localHours===null){missing.push(c.id+' · ukjent lokalt behov');continue;}
   if(c.workLocation!=='local'||c.localHours===0){if((assigned.get(c.id)??0)>0)gaps.push(c.id+' · arbeid uten lokalt behov');continue;}
   const hours=assigned.get(c.id)??0;
   if(!equal(hours,c.localHours))gaps.push(c.id+' · tildelte timer avviker med '+(hours-c.localHours));
   if(c.method==='coverage'){
    if(c.attributionPct!==100){missing.push(c.id+' · lokal vaktandel uavklart');continue;}
    const cv=coverage.get(c.id);
    if(!cv){gaps.push(c.id+' · vaktplan mangler');continue;}
    const active=cv.week.filter(x=>x>0).length*52+cv.tail.filter(x=>x>0).length;
    if(!equal(active,c.coverageHours)||[...cv.week,...cv.tail].some(x=>x>0&&x!==c.simultaneousStaff))gaps.push(c.id+' · funksjonstimer eller samtidig bemanning avviker');
   }
  }
  for(const t of d.rows)if(t.mode==='unknown')missing.push(t.id+' · oppgave ukjent');
  if(d.commitments.local.value===null)missing.push('Samlet lokalt arbeidsbehov ukjent');
  const poolResults=pools.map(x=>{
   const weeklyShiftHours=sum(x.week),tailShiftHours=sum(x.tail),annualHours=weeklyShiftHours*52+tailShiftHours+x.allocated,peakStaff=Math.max(0,...x.week,...x.tail);
   if(peakStaff>x.people)gaps.push(x.id+' · samtidige vakter overstiger personer');
   if(x.weeklyLimit===null)missing.push(x.id+' · ukjent ukesgrense');
   const annualCapacity=x.weeklyLimit===null?null:x.people*x.weeklyLimit*d.weeks;
   if(annualCapacity!==null&&(annualHours>annualCapacity+1e-6||weeklyShiftHours>x.people*x.weeklyLimit+1e-6||tailShiftHours>x.people*x.weeklyLimit+1e-6))gaps.push(x.id+' · arbeidsramme overskredet');
   return {id:x.id,label:x.label,people:x.people,weeklyLimit:x.weeklyLimit,weeklyShiftHours,tailShiftHours,annualHours,annualCapacity,peakStaff,margin:annualCapacity===null?null:annualCapacity-annualHours};
  });
  const status=gaps.length?'staffing-gap-scenario':missing.length?'partial-staffing-scenario':'aggregate-staffing-scenario';
  return {status,issues:[],gaps,missing,pools:poolResults,period:d.period,boundary:d.boundary,population:d.population,serviceSpec:d.serviceSpec,contributors:d.contributors,weeks:d.weeks,hoursPerWeek:d.hoursPerWeek,localDemand:d.commitments.local.value,actualWorkMinutes:null,individualRoster:null,legalRestCompliance:null,overallFeasibility:null};
 }catch(e){return invalid(e)}
}
export function compareSimplificationMeasurements(reg,p){
 try{
  req(reg?.status==='hypotheses-not-gains'&&Array.isArray(reg.rows)&&reg.rows.length===8&&unique(reg.rows.map(r=>r.id)),'Ugyldig hypoteseregister');
  req(p?.sameQuality===true&&p.sameScope===true&&p.disjointComponents===true&&text(p.boundary)&&text(p.period)&&Array.isArray(p.rows)&&p.rows.length<=500,'Bekreft sammenlignbar kvalitet, avgrensning og adskilte komponenter');
  const seen=new Set();
  const rows=p.rows.map(r=>{
   const h=reg.rows.find(x=>x.id===r.hypothesisId);
   req(h&&h.taskIds.includes(r.taskId)&&text(r.componentId)&&!seen.has(r.componentId)&&text(r.sourceBefore)&&text(r.sourceAfter)&&text(r.safeguardEvidence)&&r.safeguardChecked===true,'Ugyldig hypotese, dobbeltføring eller manglende kvalitetssjekk');seen.add(r.componentId);
   req(['sampleUnits','beforeMinutes','afterMinutes','additionalMinutes','annualUnits','transitionMinutes'].every(k=>Object.hasOwn(r,k)&&q(r[k])),'Ugyldige målinger');
   req(r.sampleUnits===null||r.sampleUnits>0,'Utvalg må være positivt');
   const sampleChange=[r.beforeMinutes,r.afterMinutes,r.additionalMinutes].includes(null)?null:r.beforeMinutes-r.afterMinutes-r.additionalMinutes;
   const annualChange=sampleChange===null||r.sampleUnits===null||r.annualUnits===null?null:sampleChange/r.sampleUnits*r.annualUnits;
   const firstYear=annualChange===null||r.transitionMinutes===null?null:annualChange-r.transitionMinutes;
   return {...r,hypothesis:h.name,sampleChangeMinutes:sampleChange,annualScenarioMinutes:annualChange,firstYearScenarioMinutes:firstYear};
  });
  const tally=k=>({value:!rows.length||rows.some(r=>r[k]===null)?null:sum(rows.map(r=>r[k])),knownSubtotal:sum(rows.map(r=>r[k]??0))});
  const covered=new Set(rows.map(r=>r.hypothesisId));
  return {status:!rows.length||rows.some(r=>r.firstYearScenarioMinutes===null)?'partial-simplification-comparison':'matched-sample-comparison',rows,coveredHypotheses:covered.size,sample:tally('sampleChangeMinutes'),annual:tally('annualScenarioMinutes'),firstYear:tally('firstYearScenarioMinutes'),period:p.period,boundary:p.boundary,verifiedSavingsMinutes:null,actualWorkMinutes:null,overallFeasibility:null};
 }catch(e){return invalid(e)}
}
export function testWeeklyFrame(d,s){
 try{
  req(validDemand(d),'Beregn R32 først');
  if(s)req(['staffing-gap-scenario','partial-staffing-scenario','aggregate-staffing-scenario'].includes(s.status)&&['period','boundary','population','serviceSpec','contributors','weeks','hoursPerWeek'].every(k=>s[k]===d[k])&&s.localDemand===d.commitments.local.value,'R33 må være beregnet fra aktivt R32-scenario');
  const need=d.commitments.local.value,known=d.commitments.local.knownSubtotal;
  const rows=Array.from({length:11},(_,i)=>10+i/2).map(weekly=>{
   const capacity=d.contributors*d.weeks*weekly;
   const margin=need===null?null:capacity-need;
   // Smaller budgets can be rejected; increasing the frame never automatically repairs R33 gaps.
   const poolGap=s?.pools.some(p=>p.annualHours>p.people*Math.min(weekly,p.weeklyLimit??weekly)*d.weeks+1e-6||p.weeklyShiftHours>p.people*Math.min(weekly,p.weeklyLimit??weekly)+1e-6||p.tailShiftHours>p.people*Math.min(weekly,p.weeklyLimit??weekly)+1e-6);
   const status=known>capacity+1e-6||poolGap||s?.status==='staffing-gap-scenario'?'gap':need===null||d.commitments.external.value===null||!s||s.status!=='aggregate-staffing-scenario'?'unknown':'aggregate-budget-fits';
   return {weekly,capacity,margin,status};
  });
  return {status:'weekly-frame-sensitivity',rows,knownHours:known,localDemand:need,firstFittingWeekly:rows.find(r=>r.status==='aggregate-budget-fits')?.weekly??null,actualMinimumWeeklyHours:null,verifiedSavingsMinutes:null,actualWorkMinutes:null,overallFeasibility:null};
 }catch(e){return invalid(e)}
}
