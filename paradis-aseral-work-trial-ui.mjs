import {buildAseralWorkTrial,trialRegisters} from './paradis-aseral-work-trial.mjs';
const el=id=>document.getElementById(id),make=(t,s)=>{const e=document.createElement(t);if(s!==undefined)e.textContent=s;return e;},fmt=v=>v===null?'Ukjent':v.toLocaleString('nb-NO',{maximumFractionDigits:1});
(async()=>{try{
 const d=Object.fromEntries(await Promise.all(Object.entries(trialRegisters).map(async([k,p])=>{const r=await fetch('docs/'+p);if(!r.ok)throw Error(p);return [k,await r.json()]})));
 const r=buildAseralWorkTrial(d),host=el('aseral-work-trial-result');
 function section(title,lines){const s=make('details');s.append(make('summary',title));for(const l of lines)s.append(make('p',l));host.append(s);return s;}
 section('R51 · Tre beregnede delkomponenter',[...r.trial.details.map(x=>x.taskId+' · '+x.label+' · '+x.hours.map(fmt).join(' / ')+' timer · '+x.scope),'Kjent illustrativ delsum (lav / midt / høy): '+r.knownLocalScenarioHours.map(fmt).join(' / ')+' timer. Ingen komplett oppgave eller faktisk måling.']);
 const list=section('Alle 49 oppgaver',['3 med delberegning, 46 uten beregnet delkomponent. Alle 49 har uavklart total.']);
 for(const t of r.taskRows){const s=make('details');s.dataset.aseralWorkTrialTask=t.id;s.append(make('summary',t.id+' · '+t.name),make('p',t.deliveryScope+' · '+t.status+' · '+(t.componentHours===null?'Ukjent':t.componentHours.map(fmt).join(' / '))+' · Regionale/nasjonale kildeceller '+t.regionalCells+'/'+t.nationalCells),make('p',t.nextMeasurement));list.append(s);}
 section('R52 · Eksterne avhengigheter',['26 lokale, 20 regionale og 3 eksterne leveranseområder; dette er modellklassifisering, ikke faktisk arbeidssted.',r.regionalContext.cells+' regionale og '+r.regionalContext.nationalCells+' nasjonale kontekstceller. '+r.regionalContext.unassignedNationalCells+' nasjonale celler uten oppgavekobling. Ingen allokerte eksterne timer.']);
 section('R53 · Kommunale årsverk',[fmt(r.fteComparison.contracted)+' avtalte, '+fmt(r.fteComparison.adjusted)+' eksklusive lange fravær.',...r.fteComparison.hoursPerFte.map((h,i)=>fmt(h)+' t/årsverk → '+fmt(r.fteComparison.illustrativeHours[i])+' timer'),...r.fteComparison.groups.map(g=>g.label+' · '+fmt(g.adjusted)+' justerte årsverk'),'Ingen subtraksjon eller direkte sammenligning med annen tjenestegrense.']);
 const sens=section('R54 · Følsomhet',['18 arbeidsrammer; lav/midt/høy delbehov fra R50.']);
 for(const s of r.sensitivity)for(const f of s.frames)sens.append(make('p',s.participants+' % · '+s.weeks+' uker · '+f.weekly+' t/uke · '+fmt(f.capacity)+' t · delbehov '+f.partialSharesPct.map(fmt).join(' / ')+' % · '+(f.status==='unresolved'?'Uavklart':f.status)));
 section('R55 · Samlet prøve',['Alle 49 oppgavetotaler er uavklart. Ingen minimumsuke kan beregnes.',...r.excluded.map(x=>x.id+' · '+x.reason),'Ingen faktisk arbeidstid, individuell turnus, regional allokering eller gjennomførbarhet dokumentert.']);
 el('aseral-work-trial-status').textContent='49 oppgaver behandlet · 3 delberegninger · 0 komplette oppgaver';
}catch(e){el('aseral-work-trial-status').textContent='Kildekontroll feilet: '+e.message;}})();
