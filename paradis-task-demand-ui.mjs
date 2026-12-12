import {calculateTaskDemand,methods} from './paradis-task-demand.mjs';
import {shared} from './paradis-shared-browser.mjs';
const el=id=>document.getElementById(id),make=(t,s)=>{const e=document.createElement(t);if(s!==undefined)e.textContent=s;return e;};
const fmt=v=>v===null?'Ukjent':v.toLocaleString('nb-NO',{maximumFractionDigits:2});
(async()=>{try{
 const load=async p=>{const r=await fetch('docs/'+p);if(!r.ok)throw Error(p);return r.json();};
 const [master,work]=await Promise.all(['REGJERING-OPPGAVEREGISTER-1000.json','REGJERING-ASERAL-OPPGAVEREGNSKAP-R051.json'].map(load));
 const host=el('demand-fields'),result=el('demand-result'),status=el('demand-status');let serial=0;
 const clear=()=>{result.replaceChildren();status.textContent='Ikke beregnet.';document.dispatchEvent(new CustomEvent('paradis-task-demand',{detail:null}));};
 function section(p,t){const d=make('details');d.append(make('summary',t));p.append(d);return d;}
 function field(p,k,t,kind='number',options={}){const l=make('label',t+' '),i=make(kind==='select'?'select':'input');i.dataset.demandField=k;if(kind==='select'){for(const [v,n] of Object.entries(options)){const o=make('option',n);o.value=v;i.append(o);}}else{i.type=kind;if(kind==='number'){i.min='0';i.step='any';i.placeholder='Ukjent';i.inputMode='decimal';}}i.style.maxWidth='100%';i.style.boxSizing='border-box';l.append(i);p.append(l);return i;}
 const read=i=>i.type==='checkbox'?i.checked:i.type==='number'?(i.validity.badInput?NaN:i.value.trim()===''?null:Number(i.value)):i.value.trim();
 const readAll=o=>Object.fromEntries(Object.entries(o).map(([k,i])=>[k,read(i)]));
 const button=(p,t,fn)=>{const b=make('button',t);b.type='button';b.addEventListener('click',()=>{fn();clear();});p.append(b);return b;};
 const b=section(host,'Scenario og arbeidsramme');b.open=true;
 const basis={period:field(b,'period','År/periode','text'),boundary:field(b,'boundary','Systemgrense','text'),serviceSpec:field(b,'serviceSpec','Tjenestekrav og kvalitet','text'),participantsPct:field(b,'participantsPct','Deltakere (%)'),hoursPerWeek:field(b,'hoursPerWeek','Timer per uke (10–15)'),weeks:field(b,'weeks','Uker per år'),disjointTime:field(b,'disjointTime','Arbeidskomponentene er adskilt','checkbox'),completeBoundary:field(b,'completeBoundary','Alle relevante oppgaver er behandlet','checkbox'),sameService:field(b,'sameService','Arbeidet dekker de angitte tjenestekravene','checkbox')};
 button(b,'Hent illustrativ V1-arbeidsramme',()=>{basis.participantsPct.value=shared.input.participants;basis.hoursPerWeek.value=shared.input.hours;basis.weeks.value=shared.input.weeks;});
 const tasks=[];
 for(const group of master.groups){const gd=section(host,group.name);
 for(const t of master.tasks.filter(x=>x.group===group.id)){
  const d=section(gd,t.id+' · '+t.name);d.dataset.demandTask=t.id;
  d.append(make('p',t.deliveryScope+' · '+t.volumeUnit+' · '+(work.tasks.find(x=>x.taskId===t.id)?.nextMeasurement??'')));
  const mode=field(d,'mode','Grunnlag','select',{unknown:'Ukjent',zero:'Ingen timer – begrunnet',components:'Beregn komponenter'}),zeroReason=field(d,'zeroReason','Begrunnelse ved null','text'),list=make('div'),entry={taskId:t.id,mode,zeroReason,components:[]};d.append(list);tasks.push(entry);
  const add=button(d,'Legg til arbeidskomponent',()=>{
   if(entry.components.length>=100)return;
   const c=section(list,'Arbeidskomponent');c.open=true;const id=field(c,'id','Unik tidskomponent-ID','text');id.value='component-'+(++serial);
   const f={id,label:field(c,'label','Navn','text'),source:field(c,'source','Kilde eller scenarioforutsetning','text'),scopeNote:field(c,'scopeNote','Avgrensning mot andre oppgaver','text'),method:field(c,'method','Beregningsmåte','select',methods),purpose:field(c,'purpose','Formål','select',{base:'Grunnarbeid',support:'Separat støtte',reserve:'Separat reservearbeid'}),workLocation:field(c,'workLocation','Hvor arbeidet utføres','select',{unknown:'Ukjent',local:'Innenfor lokal arbeidsramme',outside:'Utenfor lokal arbeidsramme'}),attributionPct:field(c,'attributionPct','Andel av arbeid til scenario (%)'),volume:field(c,'volume','Årsvolum ('+t.volumeUnit+')'),minutesPerUnit:field(c,'minutesPerUnit','Persontidsminutter per enhet'),coverageHours:field(c,'coverageHours','Årlige funksjonstimer'),simultaneousStaff:field(c,'simultaneousStaff','Samtidig bemanning'),directHours:field(c,'directHours','Direkte persontimer')};
   const active={volume:['volume','minutesPerUnit'],coverage:['coverageHours','simultaneousStaff'],direct:['directHours']};
   const sync=()=>{for(const k of ['volume','minutesPerUnit','coverageHours','simultaneousStaff','directHours']){const enabled=active[f.method.value].includes(k);f[k].disabled=!enabled;f[k].parentElement.hidden=!enabled;if(!enabled)f[k].value='';}};
   f.method.addEventListener('change',sync);sync();
   const item={f,volumeUnit:t.volumeUnit};entry.components.push(item);button(c,'Fjern komponent',()=>{entry.components.splice(entry.components.indexOf(item),1);c.remove();});
  });
  const sync=()=>{zeroReason.parentElement.hidden=mode.value!=='zero';list.hidden=mode.value!=='components';add.hidden=mode.value!=='components';};mode.addEventListener('change',sync);sync();
 }}
 host.addEventListener('input',clear);host.addEventListener('change',clear);el('lab-population').addEventListener('change',clear);
 el('demand-calculate').addEventListener('click',()=>{
  clear();const p={basis:'scenario',population:shared.input.population,...readAll(basis),rows:tasks.map(t=>({taskId:t.taskId,mode:read(t.mode),zeroReason:read(t.zeroReason),components:read(t.mode)==='components'?t.components.map(c=>({...readAll(c.f),volumeUnit:c.volumeUnit})):[]}))};
  const r=calculateTaskDemand(master,p);if(r.status==='incomplete'){status.textContent=r.issues.join(' · ');return;}
  document.dispatchEvent(new CustomEvent('paradis-task-demand',{detail:r}));
  status.textContent=r.status==='task-budget-gap-scenario'?'Arbeidsrammen er overskredet i scenariet':r.status==='partial-task-demand-scenario'?'Delvis scenario – manglende grunnlag':'Fullstendig regnet scenario – ikke dokumentert gjennomførbarhet';
  const dl=make('dl');function row(label,v,unit='timer'){dl.append(make('dt',label),make('dd',fmt(v)+(v===null?'':' '+unit)));}
  for(const [k,label] of [['serviceDelivery','Leveransearbeid'],['careSeparateAssessment','Separat omsorg'],['creditedLearning','Godskrevet læring']]){const x=r.byType[k];row(label+' – lokalt',x.local.value);row(label+' – utenfor lokal ramme',x.external.value);}
  row('Samlede lokale tidsforpliktelser',r.commitments.local.value);row('Kjent lokal delsum',r.commitments.local.knownSubtotal);row('Lokal reserve (del av leveransearbeid)',r.reserveLocalHours.value);row('Teoretisk arbeidsramme',r.theoreticalHours);row('Margin i årsrammen',r.marginHours);row('Beregnet uketid per bidragsyter',r.requiredWeeklyHours,'timer/uke');result.append(dl);
  for(const g of r.groups)result.append(make('p',g.name+' · lokalt leveransearbeid '+fmt(g.local.value)+' · utenfor '+fmt(g.external.value)));
  result.append(make('p','Arbeidssted, leveranseandel, tjenestekrav og komponentavgrensning er brukeroppgitt. Årsrammen beviser ikke bemanning, kompetanse, sesongdekning eller at en gitt arbeidsuke er tilstrekkelig.'));
 });
 host.dataset.ready='true';
 status.textContent='49 oppgaver klare for beregning.';
}catch(e){el('demand-status').textContent='Kunne ikke laste oppgaveregister: '+e.message;}})();
