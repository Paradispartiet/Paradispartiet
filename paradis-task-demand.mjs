// R32 – demand-side task accounting, scenario only.
const req=(v,m)=>{if(!v)throw Error(m)};
const text=v=>typeof v==='string'&&v.trim().length>0;
const q=v=>v===null||(Number.isFinite(v)&&v>=0&&v<=1e12);
const sum=a=>({value:a.includes(null)?null:a.reduce((s,v)=>s+v,0),knownSubtotal:a.reduce((s,v)=>s+(v??0),0),unknown:a.filter(v=>v===null).length});
const mul=(...a)=>a.includes(null)?null:a.reduce((s,v)=>s*v,1);
const diff=(a,b)=>a===null||b===null?null:a-b;
export const methods={volume:'Årsvolum × minutter per enhet',coverage:'Funksjonstimer × samtidig bemanning',direct:'Direkte oppgitte persontimer'};
export const accountingTypes=['serviceDelivery','careSeparateAssessment','creditedLearning'];
export function calculateTaskDemand(master,plan){
 try{
  req(master?.tasks?.length===49&&new Set(master.tasks.map(t=>t.id)).size===49&&master.groups?.length===9&&new Set(master.groups.map(g=>g.id)).size===9&&master.tasks.every(t=>accountingTypes.includes(t.accountingType)&&master.groups.some(g=>g.id===t.group)&&text(t.volumeUnit)),'Ugyldig oppgaveregister');
  req(plan?.basis==='scenario'&&Number.isSafeInteger(plan.population)&&plan.population>=100&&plan.population<=10000&&text(plan.period)&&text(plan.boundary)&&text(plan.serviceSpec),'Angi scenario, befolkning, år, systemgrense og tjenestekrav');
  req(plan.disjointTime===true&&plan.completeBoundary===true&&plan.sameService===true,'Bekreft adskilte tidskomponenter, komplett grense og tjenestekrav');
  req(q(plan.participantsPct)&&plan.participantsPct!==null&&plan.participantsPct<=100&&q(plan.hoursPerWeek)&&plan.hoursPerWeek!==null&&plan.hoursPerWeek>=10&&plan.hoursPerWeek<=15&&Number.isSafeInteger(plan.weeks)&&plan.weeks>=1&&plan.weeks<=52,'Ugyldig teoretisk arbeidsramme');
  req(Array.isArray(plan.rows)&&plan.rows.length===49&&new Set(plan.rows.map(r=>r.taskId)).size===49&&master.tasks.every(t=>plan.rows.some(r=>r.taskId===t.id)),'Alle 49 oppgaver må behandles');
  const componentIds=new Set(),rows=master.tasks.map(t=>{
   const r=plan.rows.find(x=>x.taskId===t.id);
   req(['unknown','zero','components'].includes(r.mode)&&Array.isArray(r.components)&&r.components.length<=100,'Ugyldig oppgavestatus '+t.id);
   if(r.mode!=='components'){
    req(!r.components.length,'Ukjent/nulloppgave kan ikke ha komponenter');
    if(r.mode==='zero')req(text(r.zeroReason),'Null timer krever begrunnelse '+t.id);
    const h=r.mode==='zero'?0:null;
    return {id:t.id,group:t.group,name:t.name,accountingType:t.accountingType,deliveryScope:t.deliveryScope,mode:r.mode,components:[],localHours:sum([h]),externalHours:sum([h]),attributedHours:sum([h])};
   }
   req(r.components.length>0,'Oppgave mangler komponenter '+t.id);
   const components=r.components.map(c=>{
    req(text(c.id)&&!componentIds.has(c.id)&&text(c.label)&&text(c.source)&&text(c.scopeNote),'Unik komponent-ID, navn, kilde og avgrensning kreves '+t.id);componentIds.add(c.id);
    req(Object.hasOwn(methods,c.method)&&['local','outside','unknown'].includes(c.workLocation)&&['base','support','reserve'].includes(c.purpose),'Ugyldig metode eller arbeidssted '+t.id);
    req(['volume','minutesPerUnit','coverageHours','simultaneousStaff','directHours','attributionPct'].every(k=>Object.hasOwn(c,k)&&q(c[k]))&&(c.attributionPct===null||c.attributionPct<=100),'Ugyldig mengde '+t.id);
    req(c.method==='volume'?(c.coverageHours===null&&c.simultaneousStaff===null&&c.directHours===null&&c.volumeUnit===t.volumeUnit):c.method==='coverage'?(c.volume===null&&c.minutesPerUnit===null&&c.directHours===null):(c.volume===null&&c.minutesPerUnit===null&&c.coverageHours===null&&c.simultaneousStaff===null),'Metoder kan ikke overlappe eller bruke feil enhet '+t.id);
    req(c.method!=='coverage'||c.simultaneousStaff===null||Number.isSafeInteger(c.simultaneousStaff),'Samtidig bemanning må være heltall');
    req(c.method!=='volume'||c.volume===null||c.volume===0||c.minutesPerUnit===null||c.minutesPerUnit>0,'Positivt volum krever positiv tidsfaktor');
    req(c.method!=='coverage'||c.coverageHours===null||c.coverageHours===0||c.simultaneousStaff===null||c.simultaneousStaff>0,'Positiv dekning krever bemanning');
    const gross=c.method==='volume'?mul(c.volume,c.minutesPerUnit,1/60):c.method==='coverage'?mul(c.coverageHours,c.simultaneousStaff):c.directHours;
    const hours=mul(gross,c.attributionPct,0.01);
    return {...c,grossHours:gross,attributedHours:hours,localHours:c.workLocation==='local'?hours:c.workLocation==='outside'?0:hours===0?0:null,externalHours:c.workLocation==='outside'?hours:c.workLocation==='local'?0:hours===0?0:null};
   });
   return {id:t.id,group:t.group,name:t.name,accountingType:t.accountingType,deliveryScope:t.deliveryScope,mode:r.mode,components,localHours:sum(components.map(c=>c.localHours)),externalHours:sum(components.map(c=>c.externalHours)),attributedHours:sum(components.map(c=>c.attributedHours))};
  });
  const aggregate=rr=>{const a=key=>({value:rr.some(r=>r[key].value===null)?null:rr.reduce((s,r)=>s+r[key].value,0),knownSubtotal:rr.reduce((s,r)=>s+r[key].knownSubtotal,0),unknown:rr.reduce((s,r)=>s+r[key].unknown,0)});return {local:a('localHours'),external:a('externalHours'),attributed:a('attributedHours')};};
  const byType=Object.fromEntries(accountingTypes.map(k=>[k,aggregate(rows.filter(r=>r.accountingType===k))]));
  const groups=master.groups.map(g=>({id:g.id,name:g.name,...aggregate(rows.filter(r=>r.group===g.id&&r.accountingType==='serviceDelivery'))}));
  const service=byType.serviceDelivery,commitments=aggregate(rows);
  const reserve=sum(rows.filter(r=>r.accountingType==='serviceDelivery').flatMap(r=>r.mode==='unknown'?[null]:r.components.filter(c=>c.purpose==='reserve').map(c=>c.localHours)));
  const contributors=Math.floor(plan.population*plan.participantsPct/100),theoreticalHours=contributors*plan.hoursPerWeek*plan.weeks;
  const margin=diff(theoreticalHours,commitments.local.value),requiredWeekly=commitments.local.value===null||contributors===0?null:commitments.local.value/(contributors*plan.weeks);
  const incomplete=commitments.local.value===null||commitments.external.value===null||commitments.attributed.value===null;
  const status=margin!==null&&margin<0?'task-budget-gap-scenario':incomplete?'partial-task-demand-scenario':'complete-task-demand-scenario';
  return {status,issues:[],rows,groups,byType,service,commitments,reserveLocalHours:reserve,contributors,weeks:plan.weeks,hoursPerWeek:plan.hoursPerWeek,theoreticalHours,marginHours:margin,requiredWeeklyHours:requiredWeekly,period:plan.period,boundary:plan.boundary,population:plan.population,serviceSpec:plan.serviceSpec,actualWorkMinutes:null,verifiedMinimumHours:null,actualAvailableHours:null,skillCoverage:null,seasonalFeasibility:null,overallFeasibility:null};
 }catch(e){return {status:'incomplete',issues:[e.message||String(e)],actualWorkMinutes:null,verifiedMinimumHours:null,overallFeasibility:null}}
}
