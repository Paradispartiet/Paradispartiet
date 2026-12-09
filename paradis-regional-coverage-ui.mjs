import {readRegionalCoverage} from './paradis-regional-coverage.mjs';
const el=id=>document.getElementById(id),make=(tag,t)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n;};
async function init(){
 const [reg,master]=await Promise.all(['REGJERING-AGDER-REGIONALE-REFERANSER-R103','REGJERING-OPPGAVEREGISTER-1000'].map(async n=>{const r=await fetch('docs/'+n+'.json');if(!r.ok)throw Error('Mangler register');return r.json();}));
 const data=readRegionalCoverage(reg,master),filter=el('regional-filter'),host=el('regional-rows');
 const render=()=>{const list=data.tasks.filter(t=>filter.value==='all'||(filter.value==='linked'?t.rows.length>0:filter.value==='missing'?t.rows.length===0:t.scope===filter.value));host.replaceChildren();
 for(const t of list){const c=make('article');c.className='lab-module local-reference-card';c.dataset.regionalTask=t.id;c.append(make('h3',t.id+' · '+t.name),make('p',t.scope==='regional'?'Regional leveranse':'Ekstern leveranse'),make('strong',t.rows.length?'Regional kontekst – ikke lokal allokering':'Mangler regionale referanser i R10.3'),make('p','Åserals tjenesteandel: ukjent · Faktisk arbeidstid: ukjent'));
 if(t.rows.length){const details=make('details');details.append(make('summary',t.rows.length+' kildeverdier'));for(const r of t.rows){const a=make('a','SSB '+r.id.split(':')[0]);a.href=r.url;const p=make('p',r.label+': '+new Intl.NumberFormat('nb-NO',{maximumFractionDigits:3}).format(r.value)+' '+r.unit+' · '+r.scope+' · ');p.append(a);details.append(p,make('p',r.boundary));}c.append(details);}host.append(c);}
 el('regional-count').textContent=list.length+' av '+data.tasks.length+' oppgaver';};
 el('regional-status').textContent=data.sourceCells+' regionale kildeverdier · '+data.referenceTasks+' oppgaver med regional kontekst · '+data.regionalTasks+' regionale og '+data.externalTasks+' eksterne oppgaver. Lokal dekning uendret.';
 filter.disabled=false;filter.addEventListener('change',render);render();
}
init().catch(()=>{el('regional-status').textContent='Regionalt register kunne ikke avstemmes. Ingen lokal allokering.';});
