import {calculateTaskDemand} from './paradis-task-demand.mjs';
import {readTimeBenchmarks} from './paradis-time-benchmarks.mjs';
const req=(v,m)=>{if(!v)throw Error(m)};
const text=v=>typeof v==='string'&&v.trim().length>0;
const q=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=1e12;
const range=v=>v===null||Array.isArray(v)&&v.length===3&&v.every(q)&&v[0]<=v[1]&&v[1]<=v[2];
const fixed=x=>[x,x,x];
const valid=(r,k)=>req(range(r),'Ugyldig intervall: '+k);
export const recipes=Object.freeze({
 'MAT-03':{phase:'R46',method:'volume',unit:'kg spiselig vare eller måltider (velg én)',scope:'Foredling, pakking eller storkjøkken; adskilte arbeidskomponenter, ikke råvareleveranse.'},
 'MAT-04':{phase:'R46',method:'volume',unit:'varelinjer',scope:'Innkjøp og ernæringsplanlegging; skill fra lagerarbeid.'},
 'MAT-05':{phase:'R46',method:'volume',unit:'leveranser',scope:'Mottak, lager, kjølekjede; ikke transporttid ført annet sted.'},
 'MAT-06':{phase:'R46',method:'coverage',unit:'åpningstimer',scope:'Utlevering og hjelp; ikke legg aktiv kundetid oppå bemannet vakt.'},
 'MAT-07':{phase:'R46',method:'volume',unit:'varepartier',scope:'Svinnmåling og omfordeling.'},
 'HEL-03':{phase:'R47',method:'share',unit:'tildelte timer',scope:'En-til-en som eksplisitt scenario; indirekte tid inngår, ikke dobbelttell HEL-07.'},
 'HEL-04':{phase:'R47',method:'coverage',unit:'funksjonstimer',scope:'Døgnbemanning, ikke institusjonsdøgn ganger 24 uten avstemt funksjonsgrense.'},
 'HEL-06':{phase:'R47',method:'volume',unit:'oppdrag',scope:'Praktisk bistand, adskilt fra pleie.'},
 'HEL-07':{phase:'R47',method:'direct',unit:'persontimer',scope:'Kun koordinering/dokumentasjon som ikke inngår i andre komponenter.'},
 'DIG-01':{phase:'R48',method:'volume',unit:'enheter',scope:'Produksjon og anskaffelse; avstem prosessarbeid og regional andel.'},
 'DIG-02':{phase:'R48',method:'volume',unit:'reparasjoner',scope:'Reparasjon og reservedeler.'},
 'ENE-01':{phase:'R48',method:'direct',unit:'persontimer',scope:'Driftsarbeid; ikke automatisk kWh til arbeidstid.'},
 'ENE-02':{phase:'R48',method:'direct',unit:'persontimer',scope:'Vann/avløp; bruk avstemte R21-scenariotimer, ikke m³ som tidsfaktor.'},
 'ENE-03':{phase:'R48',method:'volume',unit:'kg per materialstrøm',scope:'Materialhåndtering med eksplisitt tidsfaktor.'},
 'ENE-04':{phase:'R48',method:'volume',unit:'driftsoppdrag',scope:'Teknisk ettersyn, adskilt fra energi/vann.'},
 'SAM-01':{phase:'R49',method:'volume',unit:'saker',scope:'Veiledning, ikke dobbelttell annen saksbehandling.'},
 'SAM-02':{phase:'R49',method:'volume',unit:'oppfølgingssaker',scope:'Oppgaveformidling og tilrettelegging.'},
 'SAM-05':{phase:'R49',method:'direct',unit:'persontimer',scope:'Regnskap og styring; ingen automatisk reduksjon fra R34.'},
 'VER-01':{phase:'R49',method:'volume',unit:'saker',scope:'Klage, kontroll og rettighetsvern.'},
 'VER-02':{phase:'R49',method:'volume',unit:'prosesser',scope:'Demokratiske prosesser, ikke bare møtetid.'},
 'VER-03':{phase:'R49',method:'coverage',unit:'funksjonstimer',scope:'Beredskapsdekning; utrykning i vakt ikke tillegg.'}
});
export function referenceOptions(d){
 const h=d.home;req(h.status==='historical-financing-assumptions-not-observed-work'&&h.actualWorkMinutes===null&&JSON.stringify(h.directShare)===JSON.stringify([0.5,0.6,1])&&text(h.source),'Ugyldig hjemmetjenestereferanse');
 const b=readTimeBenchmarks(d.imported,d.factors,d.school,d.gp);
 req(d.care.region==='4224'&&d.care.year==='2025','Feil omsorgsperiode');
 const cell=d.care.rows.filter(r=>r.id==='11643:9'&&r.unit.base==='timer'&&r.codes.Tid==='2025'&&(r.codes.Region??r.codes.KOKkommuneregion0000)==='4224');
 req(cell.length===1&&q(cell[0].value),'Mangler omsorgstimer');
 const milk=d.milk;req(milk.status==='external-benchmarks-not-local-observations'&&milk.milk.annualHours===3789&&milk.milk.soldLitres===222963&&milk.actualWorkMinutes===null,'Ugyldig melkereferanse');
 // No automatically adopted quantities or combined scenario: selection is explicit.
 return [
 {id:'home-care',taskId:'HEL-03',label:'Tildelt helsetjeneste i hjemmet',method:'share',quantity:fixed(cell[0].value),factor:[50,60,100],unit:'tildelte brukertimer',source:h.source+' ; SSB 11643',scope:h.limitation+' Anta utført vedtakstid, én ansatt per bruker og sammenlignbar direkte andel.',period:'2025',overlap:'home-care'},
 {id:'gp',taskId:'HEL-01',label:'Fastlegekonsultasjoner i bostedskommune',method:'volume',quantity:fixed(b.gp.consultations),factor:fixed(b.gp.referenceMinutes),unit:'konsultasjoner',source:b.sources.find(x=>x.id==='gp-qualicopc').source+' ; SSB 12005',scope:'Selvrapportert historisk tidsreferanse, ikke alle konsultasjoner eller administrasjon.',period:'2025',overlap:'gp'},
 {id:'teacher',taskId:'UTD-01',label:'Ordinære lærerårstimer, alternative fagårsrammer',method:'direct',quantity:[Math.min(...b.education.teacherScenarios.map(x=>x.annualHours)),b.education.teacherScenarios.find(x=>x.annualTeaching===664).annualHours,Math.max(...b.education.teacherScenarios.map(x=>x.annualHours))],factor:null,unit:'avtalte timer',source:b.sources.find(x=>x.id==='teacher-sfs').source+' ; SSB/GSI',scope:'Alternative fagårsrammer, ikke statistisk intervall. Krever eksplisitt avstemming av skoleårs- og kalenderårsgrense.',period:'skoleår 2025',overlap:'teacher'},
 {id:'meal-days',taskId:'MAT-03',label:'Matombringing – tjenestedøgn',method:'volume',quantity:fixed(b.care.mealServiceDays),factor:null,unit:'tjenestedøgn',source:'https://www.ssb.no/statbank/table/11644/',scope:'Ikke antall måltider. Faktor må uttrykkes i persontidsminutter per tjenestedøgn; avstem kjøkken mot transport og omsorg.',period:'2025',overlap:'meal-days'},
 {id:'milk-enterprise',taskId:'MAT-01',label:'Arbeid per liter omsatt melk, referansebruk',method:'volume',quantity:null,factor:fixed(milk.milk.annualHours/milk.milk.soldLitres*60),unit:'liter',source:milk.milk.source,scope:'Hele melk/storfeforetaket; ikke bare melking. Oppgi selv sammenlignbart volum og avgrens annet jordbruksarbeid.',period:'2024 referanse',overlap:'milk-enterprise'}
 ];
}
export function calculateRangeWork(master,p){
 try{
  req(p?.basis==='scenario'&&p.period==='2025'&&p.region==='4224'&&p.population===915&&p.disjointTime===true&&p.sameService===true&&p.completeBoundary===true,'Bekreft Åseral 2025 (915), adskilte komponenter og tjenestekrav');
  req(Array.isArray(p.tasks)&&p.tasks.length===49&&new Set(p.tasks.map(x=>x.taskId)).size===49&&master.tasks.every(t=>p.tasks.some(x=>x.taskId===t.id)),'Alle 49 oppgaver kreves');
  const ids=new Set(),overlaps=new Set(),details=[];
  for(const t of p.tasks){
   req(['unknown','partial','complete','zero'].includes(t.mode)&&Array.isArray(t.components)&&t.components.length<=98,'Ugyldig oppgave '+t.taskId);
   req(t.mode==='zero'?text(t.zeroReason)&&t.components.length===0:t.mode==='unknown'?t.components.length===0:t.components.length>0,'Ugyldig dekning '+t.taskId);
   if(t.mode==='complete')req(text(t.completenessEvidence),'Full oppgavedekning krever begrunnelse '+t.taskId);
   for(const c of t.components){
    req(text(c.id)&&!ids.has(c.id)&&text(c.label)&&text(c.source)&&text(c.scope)&&text(c.unit)&&text(c.overlap)&&!overlaps.has(c.overlap)&&['local','outside','unknown'].includes(c.location)&&['base','support','reserve'].includes(c.purpose),'Unik komponent, overlappsgruppe, kilde, omfang og arbeidssted kreves');
    ids.add(c.id);overlaps.add(c.overlap);
    req(['volume','coverage','share','direct'].includes(c.method),'Ukjent metode');
    valid(c.quantity,c.id);valid(c.factor,c.id);valid(c.extra,c.id);
    req(c.method!=='direct'||c.factor===null,'Direkte timer har ingen tidsfaktor');
    req(c.method!=='share'||c.factor===null||c.factor.every(v=>v>0&&v<=100),'Direkte andel må være >0 og <=100');
    req(c.method!=='coverage'||c.factor===null||c.factor.every(v=>Number.isSafeInteger(v)&&v>0),'Samtidig bemanning må være positivt heltall');
    req(c.method!=='volume'||c.factor===null||c.quantity===null||c.quantity[2]===0||c.factor[0]>0,'Positivt volum krever tidsfaktor');
    const base=c.quantity===null||c.method!=='direct'&&c.factor===null?null:[0,1,2].map(i=>c.method==='direct'?c.quantity[i]:c.method==='share'?c.quantity[i]/(c.factor[2-i]/100):c.quantity[i]*c.factor[i]/(c.method==='volume'?60:1));
    const hours=base===null||c.extra===null?null:base.map((v,i)=>v+c.extra[i]);
    req(hours===null||range(hours),'Beregnet mengde for stor');
    details.push({...c,taskId:t.taskId,hours});
   }
  }
  const rowsAt=i=>p.tasks.map(t=>{
   if(t.mode==='zero'||t.mode==='unknown')return {taskId:t.taskId,mode:t.mode,zeroReason:t.zeroReason,components:[]};
   const direct=(id,label,source,scope,location,purpose,hours)=>({id,label,source,scopeNote:scope,method:'direct',purpose,workLocation:location,volume:null,volumeUnit:'',minutesPerUnit:null,coverageHours:null,simultaneousStaff:null,directHours:hours,attributionPct:100});
   const cs=details.filter(c=>c.taskId===t.taskId).map(c=>direct('range:'+c.id,c.label,c.source,c.scope,c.location,c.purpose,c.hours===null?null:c.hours[i]));
   if(t.mode==='partial')cs.push(direct('remainder:'+t.taskId,'Uavklart restarbeid','Oppgave ikke komplett','Rest utenfor de valgte komponentene','unknown','base',null));
   return {taskId:t.taskId,mode:'components',components:cs};
  });
  const trials=[0,1,2].map(i=>calculateTaskDemand(master,{...p,rows:rowsAt(i)}));
  req(trials.every(x=>x.status!=='incomplete'),trials.find(x=>x.status==='incomplete')?.issues.join(' · ')??'R32 feilet');
  const known=trials.map(x=>x.commitments.local.knownSubtotal),total=trials.map(x=>x.commitments.local.value),external=trials.map(x=>x.commitments.external.value);
  const completeTasks=trials[0].rows.filter(t=>t.localHours.value!==null&&t.externalHours.value!==null).length;
  const frame=Array.from({length:11},(_,i)=>10+i/2).map(weekly=>{
   const capacity=trials[0].contributors*p.weeks*weekly;
   return {weekly,capacity,status:known[0]>capacity+1e-6?'low-case-gap':known[1]>capacity+1e-6?'central-case-gap':known[2]>capacity+1e-6?'high-case-gap':total.includes(null)||external.includes(null)?'unresolved':'aggregate-hours-fit-only',margins:total.map(v=>v===null?null:capacity-v)};
  });
  return {status:completeTasks===49?'complete-range-scenario':'partial-range-scenario',details,trials,known,total,external,completeTasks,unresolvedTasks:49-completeTasks,frame,actualWorkMinutes:null,verifiedMinimumHours:null,overallFeasibility:null};
 }catch(e){return {status:'incomplete',issues:[e.message],actualWorkMinutes:null,overallFeasibility:null}}
}
