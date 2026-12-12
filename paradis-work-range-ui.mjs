import {referenceOptions,calculateRangeWork,recipes} from './paradis-work-range.mjs';
const el=id=>document.getElementById(id),make=(t,s)=>{const e=document.createElement(t);if(s!==undefined)e.textContent=s;return e;};
const fmt=v=>v===null?'Ukjent':v.toLocaleString('nb-NO',{maximumFractionDigits:1});
(async()=>{try{
 const names={master:'REGJERING-OPPGAVEREGISTER-1000.json',home:'REGJERING-HJEMMETJENESTEFAKTOR-R470.json',imported:'REGJERING-ASERAL-TJENESTEUTTREKK-R410.json',factors:'REGJERING-TIDSFAKTORER-R410.json',school:'REGJERING-ASERAL-TJENESTEREFERANSER-R092.json',gp:'REGJERING-ASERAL-EMPIRISKE-REFERANSER-R101.json',care:'REGJERING-ASERAL-TJENESTEOMFANG-R094.json',milk:'REGJERING-ARBEIDSFAKTORER-R450.json'};
 const d=Object.fromEntries(await Promise.all(Object.entries(names).map(async([k,p])=>{const r=await fetch('docs/'+p);if(!r.ok)throw Error(p);return [k,await r.json()]})));
 const opts=referenceOptions(d),host=el('range-work-fields'),out=el('range-work-result'),clear=()=>out.replaceChildren(),entries=[];let serial=0;
 function field(p,label,type='text',options={}){const l=make('label',label+' '),i=make(type==='select'?'select':'input');if(type==='select'){for(const [k,v] of Object.entries(options)){const o=make('option',v);o.value=k;i.append(o);}}else{i.type=type;if(type==='number'){i.min='0';i.step='any';i.placeholder='Ukjent';}}i.style.maxWidth='100%';i.style.boxSizing='border-box';l.append(i);p.append(l);return i;}
 const read=i=>i.type==='checkbox'?i.checked:i.type==='number'?(i.validity.badInput?NaN:i.value.trim()===''?null:Number(i.value)):i.value.trim();
 function interval(p,label,v){const row=make('div');row.append(make('p',label+' (lav / midt / høy)'));const a=['Lav','Midt','Høy'].map((s,i)=>{const f=field(row,s,'number');if(v!==null)f.value=v[i];return f;});p.append(row);return a;}
 const ir=a=>{const v=a.map(read);return v.every(x=>x===null)?null:v;};
 function button(p,label,fn){const b=make('button',label);b.type='button';b.addEventListener('click',()=>{fn();clear();});p.append(b);}
 const methodNames={direct:'Direkte persontimer',volume:'Volum × minutter/enhet',coverage:'Funksjonstimer × samtidig bemanning',share:'Tildelte timer / direkte andel (%)'};
 for(const g of d.master.groups){const gd=make('details');gd.append(make('summary',g.name));host.append(gd);for(const t of d.master.tasks.filter(x=>x.group===g.id)){
  const x=make('details');x.dataset.rangeTask=t.id;x.append(make('summary',t.id+' · '+t.name));gd.append(x);const recipe=recipes[t.id];x.append(make('p',recipe?recipe.phase+' · '+recipe.scope:t.deliveryScope));
  const mode=field(x,'Dekning','select',{unknown:'Ukjent',partial:'Delvis',complete:'Komplett scenario',zero:'Begrunnet null'}),reason=field(x,'Begrunnelse for komplett/null'),list=make('div'),entry={id:t.id,mode,reason,components:[]};x.append(list);entries.push(entry);
  const add=op=>{
   if(entry.components.length>=98)return;
   mode.value='partial';const z=make('details');z.open=true;z.append(make('summary',op?.label??'Arbeidskomponent'));list.append(z);
   const f={id:'c'+(++serial),label:field(z,'Navn'),source:field(z,'Kilde/forutsetning'),scope:field(z,'Omfang, periode og en-til-en/overlapp'),unit:field(z,'Enhet'),overlap:field(z,'Unik overlappsgruppe'),method:field(z,'Metode','select',methodNames),location:field(z,'Arbeidssted','select',{unknown:'Ukjent',local:'Lokal arbeidsramme',outside:'Utenfor'}),purpose:field(z,'Formål','select',{base:'Grunnarbeid',support:'Støtte',reserve:'Reserve'}),quantity:interval(z,'Mengde / timer',op?.quantity??null),factor:interval(z,'Faktor (min/enhet, bemanning eller direkte prosent)',op?.factor??null),extra:interval(z,'Separat tilleggstid i timer (0 må angis)',null)};
   for(const k of ['label','source','scope','unit','overlap','method'])if(op&&op[k]!==undefined)f[k].value=op[k];if(!op){f.method.value=recipe?.method??'direct';f.unit.value=recipe?.unit??t.volumeUnit;}
   if(op)f.scope.value=op.period+' · '+op.scope;
   entry.components.push(f);button(z,'Fjern',()=>{entry.components.splice(entry.components.indexOf(f),1);z.remove();});
  };
  button(x,'Legg til egen komponent',()=>add(null));for(const op of opts.filter(o=>o.taskId===t.id))button(x,'Velg referanse: '+op.label,()=>add(op));
 }}
 host.addEventListener('input',clear);host.addEventListener('change',clear);
 for(const k of ['range-boundary','range-service','range-participants','range-weeks','range-disjoint','range-same','range-complete'])el(k).addEventListener('change',clear);
 el('range-work-calculate').addEventListener('click',()=>{clear();const tasks=entries.map(t=>({taskId:t.id,mode:read(t.mode),zeroReason:read(t.reason),completenessEvidence:read(t.reason),components:t.components.map(c=>({id:c.id,...Object.fromEntries(['label','source','scope','unit','overlap','method','location','purpose'].map(k=>[k,read(c[k])])),quantity:ir(c.quantity),factor:ir(c.factor),extra:ir(c.extra)}))}));
 const r=calculateRangeWork(d.master,{basis:'scenario',period:'2025',region:'4224',population:915,participantsPct:read(el('range-participants')),weeks:read(el('range-weeks')),hoursPerWeek:12.5,boundary:read(el('range-boundary')),serviceSpec:read(el('range-service')),disjointTime:read(el('range-disjoint')),sameService:read(el('range-same')),completeBoundary:read(el('range-complete')),tasks});
 if(r.status==='incomplete'){out.append(make('p',r.issues.join(' · ')));return;}
 out.append(make('p',r.completeTasks+'/49 fullstendig behandlet i scenariet · '+r.unresolvedTasks+' uavklarte oppgaver'),make('p','Kjente lokale timer (lav / midt / høy): '+r.known.map(fmt).join(' / ')),make('p','Samlet lokalt behov: '+r.total.map(fmt).join(' / ')),make('p','Eksternt arbeid: '+r.external.map(fmt).join(' / ')));
 for(const c of r.details)out.append(make('p',c.taskId+' · '+c.label+' · '+(c.hours===null?'Ukjent':c.hours.map(fmt).join(' / '))+' t'));
 const labels={'low-case-gap':'Lavt scenario overskrider','central-case-gap':'Midtscenario overskrider','high-case-gap':'Høyt scenario overskrider','unresolved':'Uavklart','aggregate-hours-fit-only':'Årstimer innenfor – bemanning uavklart'};
 for(const a of r.frame)out.append(make('p',fmt(a.weekly)+' t/uke · '+fmt(a.capacity)+' t · '+labels[a.status]));
 out.append(make('p','Tre valgte scenarioer, ikke statistisk konfidensintervall. Faktiske timer, kompetanse og gjennomførbarhet er ikke verifisert. Ingen automatisk gevinst eller samordning av alternative kilder.'));
 });
 el('range-work-status').textContent='49 oppgaver, 21 sektormaler og fem valgbare kildereferanser klare.';
}catch(e){el('range-work-status').textContent='Kildekontroll feilet: '+e.message;}})();
