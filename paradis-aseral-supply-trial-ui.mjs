import {extendSupplyTrial,registers} from './paradis-aseral-supply-trial.mjs';
const el=id=>document.getElementById(id),make=(t,s)=>{const e=document.createElement(t);if(s!==undefined)e.textContent=s;return e;},fmt=x=>x===null?'Ukjent':x.toLocaleString('nb-NO',{maximumFractionDigits:1});
(async()=>{try{
 const d=Object.fromEntries(await Promise.all(Object.entries(registers).map(async([k,p])=>{const r=await fetch('docs/'+p);if(!r.ok)throw Error(p);return [k,await r.json()]})));
 const r=extendSupplyTrial(d),out=el('supply-trial-result');
 const section=(t,lines)=>{const s=make('details');s.append(make('summary',t));for(const l of lines)s.append(make('p',l));out.append(s);};
 section('Seks nye komponenter',r.additions.map(c=>c.taskId+' · '+c.label+' · '+c.location+' · '+c.hours.map(fmt).join(' / ')+' timer · '+c.scope));
 section('Fysisk forsyningsreferanse',[...r.references.produce.map(x=>x.id+' · '+fmt(x.kgScenario)+' kg/år, engrosproxy'),fmt(r.references.fishRoundKg)+' kg rundvekt, ikke spiselig mengde',fmt(r.references.potatoYield)+' kg/daa, nasjonal avling. Ikke faktisk lokal forsyning.']);
 section('Arbeid – separate scenariodelsummer',['Lokalt: '+r.knownLocal.map(fmt).join(' / ')+' timer','Eksternt: '+r.knownExternalScenario.map(fmt).join(' / ')+' timer','Samlet valgt delmengde: '+r.knownCombinedScenario.map(fmt).join(' / ')+' timer. Ingen komplett oppgave. Ekstern arbeidstid skal ikke trekkes fra lokal ramme.']);
 section('Industri og vareproduksjon – ukjent',[fmt(r.industry.nationalImports.value)+' '+r.industry.nationalImports.unit+' nasjonal materialimport, '+r.industry.nationalImports.year,r.industry.reason]);
 section('Alle 49 oppgaver',r.taskRows.map(t=>t.id+' · '+t.name+' · '+(t.componentHours===null?'Ukjent':'Lokal '+t.localComponentHours.map(fmt).join(' / ')+'; ekstern '+t.externalComponentHours.map(fmt).join(' / ')+' t i delscenario')+' · '+t.nextMeasurement));
 el('supply-trial-status').textContent='19 av 49 oppgaver med delberegning; ingen komplette eller målte oppgaver.';
}catch(e){el('supply-trial-status').textContent='Kildekontroll feilet: '+e.message;}})();