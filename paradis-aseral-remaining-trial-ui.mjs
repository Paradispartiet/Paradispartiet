import {extendRemainingTrial,registers} from './paradis-aseral-remaining-trial.mjs';
const el=id=>document.getElementById(id),make=(t,s)=>{const e=document.createElement(t);if(s!==undefined)e.textContent=s;return e;},fmt=x=>x===null?'Ukjent':x.toLocaleString('nb-NO',{maximumFractionDigits:1});
(async()=>{try{
 const d=Object.fromEntries(await Promise.all(Object.entries(registers).map(async([k,p])=>{const r=await fetch('docs/'+p);if(!r.ok)throw Error(p);return [k,await r.json()]})));
 const r=extendRemainingTrial(d),out=el('remaining-trial-result');
 const section=(t,lines)=>{const s=make('details');s.append(make('summary',t));for(const l of lines)s.append(make('p',l));out.append(s);return s;};
 section('15 nye delkomponenter',r.added.map(c=>c.taskId+' · '+c.label+' · '+(c.anchor==='design-only'?'Hypotetisk utforming':'Kildemengde med antatt faktor')+' · '+c.location+' · '+c.hours.map(fmt).join(' / ')+' timer · '+c.scope));
 section('Separate regnskapstyper',['Lokalt tjenestearbeid: '+r.serviceLocal.map(fmt).join(' / ')+' timer','Separat omsorgsvurdering: '+r.careLocal.map(fmt).join(' / ')+' timer','Betinget godskrevet opplæring: '+r.learningLocal.map(fmt).join(' / ')+' timer','Lokale tidsforpliktelser: '+r.knownLocal.map(fmt).join(' / ')+' timer','Eksternt tjenestearbeid: '+r.knownExternalScenario.map(fmt).join(' / ')+' timer. Ingen faktisk allokering.']);
 section('Alle 49 oppgaver',r.taskRows.map(t=>t.id+' · '+t.name+' · '+t.componentHours.map(fmt).join(' / ')+' deltimer · '+t.nextMeasurement));
 section('Uavklart fullstendighet',['49/49 delberegnet, 0/49 komplett, 0/49 målt. '+r.designOnlyNew+' av de nye komponentene er utformingsscenarioer; '+r.quantityAnchoredNew+' har kildemengde, men ikke målt tidsfaktor. Alle 49 har ukjent restarbeid.','Ingen dokumentert arbeidsuke, fysisk kapasitet eller tilstrekkelig bemanning.']);
 for(const ref of [d.remaining.defence,d.remaining.digital,d.remaining.transport]){const a=make('a',ref.scope);a.href=ref.source;out.append(a);}
 el('remaining-trial-status').textContent='49 av 49 oppgaver med delberegning; 0 komplette og 0 målte.';
}catch(e){el('remaining-trial-status').textContent='Kildekontroll feilet: '+e.message;}})();