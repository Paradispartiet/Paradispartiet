import {initAdminReference} from './paradis-admin-reference-ui.mjs';
import {initServiceWork} from './paradis-service-work-ui.mjs';
import {readMeasurements,measurementRows} from './paradis-maaleregister.mjs';
const el=id=>document.getElementById(id),make=(tag,t,c)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(c)n.className=c;return n;};
const get=async n=>{const r=await fetch('docs/'+n+'.json');if(!r.ok)throw Error('Register utilgjengelig');return r.json();};
async function init(){
 const m=readMeasurements(...await Promise.all(['REGJERING-MAALEREGISTER-R091','REGJERING-OPPGAVEREGISTER-1000','REGJERING-ASERAL-OPPGAVEREGNSKAP-R051'].map(get)));
 const g=el('measure-group'),priority=el('measure-priority'),search=el('measure-search');for(const group of m.groups){const o=make('option',group.name);o.value=group.id;g.append(o);}
 el('measure-count').textContent=String(m.rows.length);el('measure-p1').textContent=String(m.priorityCount);el('measure-sources').textContent=String(m.sourceCount);el('measure-completed').textContent='0 / '+m.rows.length;
 function render(){const rows=measurementRows(m,{group:g.value,priority:priority.value,query:search.value});const list=el('measure-rows');list.replaceChildren();el('measure-filter-status').textContent=rows.length+' av '+m.rows.length+' oppgaver';
  for(const r of rows){const card=make('article',undefined,'lab-module local-reference-card');card.dataset.measureId=r.id;card.append(make('h3',r.id+' · '+r.name),make('strong',r.priority+' · '+r.deliveryScope),make('p','Aktivitetsmål: '+r.activity+' ('+r.unit+')'),make('p','Arbeidsmåling: '+r.nextMeasurement+' · registreres i minutter.'),make('p','Foreslått dataansvarlig: '+r.owner),make('p','Avgrensning: '+r.boundary),make('p',r.targetPeriod),make('p','Eksisterende referanser: '+r.existingReferences+' · Faktisk arbeidstid og tilordnet kostnad: ukjent.'));
   for(const s of r.sources){const a=make('a',s.name);a.href=s.url;card.append(a,make('p',s.scope));}
   list.append(card);
  }
  if(!rows.length)list.append(make('p','Ingen oppgaver samsvarer med filteret.'));
 }
 for(const x of [g,priority,search]){x.disabled=false;x.addEventListener(x===search?'input':'change',render);}render();el('measure-load').textContent='49 måleplaner · 12 førsteprioriterte · ingen nye måleverdier.';
}
init().catch(()=>{el('measure-load').textContent='Måleregisteret kunne ikke avstemmes. Ingen måleverdier.';});

initServiceWork();

initAdminReference();
