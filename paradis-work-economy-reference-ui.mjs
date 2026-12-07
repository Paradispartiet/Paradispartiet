import {readWorkReference,workTasks,readEconomyReference} from './paradis-work-economy-reference.mjs';
const el=id=>document.getElementById(id),make=(tag,value,cls)=>{const n=document.createElement(tag);if(value!==undefined)n.textContent=value;if(cls)n.className=cls;return n;};
const fmt=n=>n.toLocaleString('nb-NO',{maximumFractionDigits:2}),mill=n=>fmt(n/1e6)+' mill. kr';
const load=async path=>{const r=await fetch('docs/'+path+'.json');if(!r.ok)throw Error('Register utilgjengelig');return r.json();};
const local=load('REGJERING-LOKAL-REFERANSE-ASERAL');
function set(entries){for(const [id,value] of entries)el(id).textContent=value;}
function bar(list,label,value,max,suffix,id){const row=make('div',undefined,'housing-chart-row');row.dataset.refId=id;const track=make('div',undefined,'housing-chart-track'),fill=make('div',undefined,'housing-chart-fill');track.setAttribute('aria-hidden','true');fill.style.width=value/max*100+'%';track.append(fill);row.append(make('span',label),track,make('strong',fmt(value)+suffix));list.append(row);}
async function work(){
 const status=el('work-ref-status'),filter=el('work-task-filter'),only=el('work-linked-only'),list=el('work-task-list');
 try{
  const [w,t,master,l]=await Promise.all([load('REGJERING-ASERAL-ARBEIDSREGNSKAP-R05'),load('REGJERING-ASERAL-OPPGAVEREGNSKAP-R051'),load('REGJERING-OPPGAVEREGISTER-1000'),local]),m=readWorkReference(w,t,master,l);
  set([['work-resident',fmt(m.resident)],['work-net',fmt(m.net)],['work-workplace',fmt(m.workplace)],['work-sector',fmt(m.sectorTotal)],['work-avvik',fmt(m.delta)],['work-linked',m.linked+' / '+m.tasks.length],['work-theory',fmt(m.scenario.annualHours)+' t/år']]);
  for(const r of m.rows){const card=make('article',undefined,'lab-module local-reference-card'),a=make('a',r.sourceName);a.href=r.sourceUrl;card.dataset.workId=r.id;card.append(make('h3',r.indicator),make('strong',fmt(r.value)+' '+r.unit),make('p',r.period+' · '+r.status),make('p',r.note),a);el('work-indicators').append(card);}
  for(const g of m.groups){const o=make('option',g.name);o.value=g.id;filter.append(o);}
  const render=()=>{list.replaceChildren();const rows=workTasks(m,filter.value,only.checked);for(const r of rows){const card=make('article',undefined,'lab-module local-reference-card');card.dataset.taskId=r.taskId;card.append(make('h3',r.taskId+' · '+r.name),make('p',r.deliveryScope+' · '+r.evidenceStatus),make('p',r.evidence.length?'Referanser: '+r.evidence.join(', '):'Ressursreferanse mangler'),make('p','Neste måling: '+r.nextMeasurement),make('strong','Utførte timer: ukjent'));list.append(card);}status.textContent=rows.length+' av '+m.tasks.length+' oppgaver · '+m.linked+' med referansekobling · 0 med verifiserte timer';};
  filter.disabled=false;only.disabled=false;filter.addEventListener('change',render);only.addEventListener('change',render);render();
 }catch{status.textContent='Arbeidsregisteret kunne ikke avstemmes.';filter.disabled=true;only.disabled=true;list.replaceChildren();}
}
async function economy(){
 const status=el('economy-ref-status'),chart=el('economy-ref-services');
 try{
  const [d,l]=await Promise.all([load('REGJERING-ASERAL-OKONOMIREGNSKAP-R06'),local]),m=readEconomyReference(d,l);
  set([['economy-ref-revenue',mill(m.revenue)],['economy-ref-expense',mill(m.expense)],['economy-ref-net',mill(m.net)],['economy-ref-gross',mill(m.gross)],['economy-ref-percent',fmt(m.netPercent)+' %'],['economy-ref-bridge',mill(m.bridge)],['economy-ref-service-sum',fmt(m.rounded)+' mill. kr'],['economy-ref-service-reported',fmt(m.reported)+' mill. kr'],['economy-ref-other-percent',fmt(m.other.netResultPercent)+' %']]);
  const max=Math.max(1,...m.rows.map(r=>r.millionNok));for(const r of m.rows)bar(chart,r.name,r.millionNok,max,' mill.',r.id);
  const link=make('a','Kilde: foreløpig tjenestevisning');link.href=m.sourceUrl;el('economy-ref-source').append(link);
  status.textContent='2025 · 904 innbyggere ved årsslutt · avstemming mot registrerte nøkkeltall, ikke ny primærkontroll';
 }catch{status.textContent='Økonomiregisteret kunne ikke avstemmes.';chart.replaceChildren();}
}
work();economy();
