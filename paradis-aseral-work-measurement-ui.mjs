import {readMunicipalEvidence,fteScenario,reconcileTaskHours} from './paradis-aseral-work-measurement.mjs';
const el=id=>document.getElementById(id),make=(t,s)=>{const e=document.createElement(t);if(s!==undefined)e.textContent=s;return e;};
const fmt=x=>x===null?'Ukjent':x.toLocaleString('nb-NO',{maximumFractionDigits:2});
(async()=>{try{
 const load=async p=>{const r=await fetch('docs/'+p);if(!r.ok)throw Error(p);return r.json();};
 const [d,m,w]=await Promise.all(['REGJERING-ASERAL-KILDEUTTREKK-R310.json','REGJERING-OPPGAVEREGISTER-1000.json','REGJERING-ASERAL-OPPGAVEREGNSKAP-R051.json'].map(load));
 const e=readMunicipalEvidence(d),out=el('work-measurement-result');
 const table=make('table'),head=make('tr');for(const s of ['Funksjon','Avtalte årsverk','Ekskl. lange fravær'])head.append(make('th',s));table.append(head);
 for(const g of [...e.groups,{label:'I alt',contracted:e.contracted,adjusted:e.adjusted}]){const tr=make('tr');for(const s of [g.label,fmt(g.contracted),fmt(g.adjusted)])tr.append(make('td',s));table.append(tr);}out.append(table);
 const text=make('p','Arbeidstidsgrupper: '+e.employment.map(x=>(x.id==='LonnstakerBosted'?'Bosatte: ':'Arbeidssted: ')+x.total+' personer (sum intervaller minus total: '+x.bandDifference+')').join(' · '));out.append(text);
 const info=make('p','SSB: boliger '+fmt(e.power['4.1'])+' GWh · hytter '+fmt(e.power['4.2'])+' GWh · høydebasseng '+fmt(e.waterStorageM3)+' m³ · spillvannsnett '+fmt(e.sewerLengthM/1000)+' km. Ikke fullstendige fysiske balanser.');out.append(info);
 const rate=el('work-fte-rate'),kind=el('work-fte-kind'),calc=el('work-fte-result');
 function recalc(){calc.textContent='';if(!rate.value.trim())return;try{const r=fteScenario(e,Number(rate.value),kind.value);calc.textContent=fmt(r.hours)+' timer i illustrativ omregning – ikke utførte timer.';}catch(x){calc.textContent=x.message;}}
 rate.addEventListener('input',recalc);kind.addEventListener('change',recalc);
 const holder=el('work-task-fields'),fields=[];
 function input(p,label,type='text'){const l=make('label',label+' '),i=make('input');i.type=type;i.style.maxWidth='100%';if(type==='number'){i.min='0';i.step='any';i.placeholder='Ukjent';}l.append(i);p.append(l);return i;}
 for(const t of m.tasks){const p=make('details');p.dataset.measurementTask=t.id;p.append(make('summary',t.id+' · '+t.name),make('p',w.tasks.find(x=>x.taskId===t.id)?.nextMeasurement??''));fields.push({taskId:t.id,hours:input(p,'Timer','number'),component:input(p,'Unik aggregert tidskomponent'),source:input(p,'Kilde (ingen personopplysninger)')});holder.append(p);}
 const report=el('work-task-result');function clear(){report.textContent='Ikke beregnet.';}holder.addEventListener('input',clear);for(const k of ['work-boundary','work-disjoint','work-reviewed'])el(k).addEventListener('change',clear);
 el('work-task-calc').addEventListener('click',()=>{try{const rows=fields.map(f=>({taskId:f.taskId,measurement:f.hours.value.trim()===''?null:{hours:Number(f.hours.value),componentId:f.component.value.trim(),source:f.source.value.trim(),basis:'verified-aggregate-observation'}}));const r=reconcileTaskHours(m,{year:2025,region:'4224',boundary:el('work-boundary').value,disjointTime:el('work-disjoint').checked,allTasksReviewed:el('work-reviewed').checked,rows});report.textContent=r.recordedTasks+'/49 registrerte oppgaver · kjent delsum '+fmt(r.knownHours)+' timer · samlet '+fmt(r.totalHours)+'. Kildene er brukeroppgitte, ikke uavhengig verifisert.';}catch(x){report.textContent=x.message;}});
 el('work-measurement-status').textContent='Kildereferanser avstemt – oppgavetimer må registreres separat.';
}catch(x){el('work-measurement-status').textContent=x.message;}})();
