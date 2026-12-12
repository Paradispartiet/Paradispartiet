import {extendTechnicalTrial,registers} from './paradis-aseral-technical-trial.mjs';
const el=id=>document.getElementById(id),make=(t,s)=>{const e=document.createElement(t);e.textContent=s;return e;},fmt=x=>x===null?'Ukjent':x.toLocaleString('nb-NO',{maximumFractionDigits:1});
(async()=>{try{
 const d=Object.fromEntries(await Promise.all(Object.entries(registers).map(async([k,p])=>{const r=await fetch('docs/'+p);if(!r.ok)throw Error(p);return [k,await r.json()]})));
 const r=extendTechnicalTrial(d),out=el('technical-trial-result');
 const section=(t,lines)=>{const s=make('details');s.append(make('summary',t));for(const l of lines)s.append(make('p',l));out.append(s);};
 section('Syv nye delkomponenter',r.additions.map(c=>c.taskId+' · '+c.label+' · '+c.location+' · '+c.hours.map(fmt).join(' / ')+' timer · '+c.scope));
 section('Produktlevetid og frakt',['Antatt maskinbestand '+r.product.assumedStock+' (2026 boligproxy). Årlige erstatningsenheter: '+r.product.replacements.map(fmt).join(' / '),'Reparasjoner: '+r.product.repairEvents.map(fmt).join(' / '),...r.freight.map(x=>'Nyttelast '+fmt(x.payload)+' kg · '+fmt(x.loadEquivalents)+' lastekvivalenter · '+fmt(x.vehicleKm)+' km · '+fmt(x.personHours)+' timer')]);
 section('Fysiske referanser',[r.references.pumpStations+' pumpestasjoner; '+r.references.privatePlans+' privat detaljregulering.',r.references.selectedPlants+' utvalgte kraftverk, '+fmt(r.references.normalGWh)+' GWh normalproduksjon. Faktisk 2025-produksjon ukjent, ingen kraftverksarbeid allokert.',r.references.workshopEmployees+' ansatte ved omtalt verksted; ikke årsverk, lokal andel eller tilgjengelig kapasitet.']);
 const a=make('a','Kommunens bedriftsomtale');a.href=d.technical.workshop.source;out.append(a);
 section('Lokalt og eksternt arbeid',['Lokalt: '+r.knownLocal.map(fmt).join(' / ')+' timer','Eksternt: '+r.knownExternalScenario.map(fmt).join(' / ')+' timer','Samlet delscenario: '+r.knownCombinedScenario.map(fmt).join(' / ')+' timer. Ukjent samlet behov.']);
 section('Alle 49 oppgaver',r.taskRows.map(t=>t.id+' · '+t.name+' · '+(t.componentHours===null?'Ukjent':'Lokal '+t.localComponentHours.map(fmt).join(' / ')+'; ekstern '+t.externalComponentHours.map(fmt).join(' / ')+' t')+' · '+t.nextMeasurement));
 el('technical-trial-status').textContent='26 av 49 oppgaver med delberegning; ingen komplette eller målte oppgaver.';
}catch(e){el('technical-trial-status').textContent='Kildekontroll feilet: '+e.message;}})();