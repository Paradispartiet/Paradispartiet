import {extendDeliveryTrial,registers} from './paradis-aseral-delivery-trial.mjs';
const el=id=>document.getElementById(id),make=(t,s)=>{const e=document.createElement(t);if(s!==undefined)e.textContent=s;return e;},fmt=x=>x===null?'Ukjent':x.toLocaleString('nb-NO',{maximumFractionDigits:1});
(async()=>{try{
 const d=Object.fromEntries(await Promise.all(Object.entries(registers).map(async([k,p])=>{const r=await fetch('docs/'+p);if(!r.ok)throw Error(p);return [k,await r.json()]})));
 const r=extendDeliveryTrial(d),out=el('delivery-trial-result');
 const section=(t,lines)=>{const s=make('details');s.append(make('summary',t));for(const l of lines)s.append(make('p',l));out.append(s);return s;};
 section('Seks nye delkomponenter',r.additions.map(c=>c.taskId+' · '+c.label+' · '+c.hours.map(fmt).join(' / ')+' timer · '+c.scope));
 section('Samlet delscenario',['R56: '+r.previousKnown.map(fmt).join(' / ')+' timer','R57: '+r.known.map(fmt).join(' / ')+' timer','13 oppgaver med delberegning, 36 uten. Samlet behov ukjent.']);
 section('Døgnberedskap og renovasjon – ikke inkludert',[r.separate.acute.note,'Hypotetiske dedikerte vakttimer: '+r.separate.acute.dedicatedStaffScenarios.map(fmt).join(' / '),r.separate.waste.note,'Illustrative åpningstimer: '+r.separate.waste.illustrativeSiteHours.map(fmt).join(' / ')]);
 section('Revisjon – historisk kontrollreferanse',[r.separate.audit.scope,...r.separate.audit.years.map((y,i)=>y+' · '+r.separate.audit.registrations[i]+' tinglysingsgebyr · '+r.separate.audit.allocatedFtePct[i]+' % av årsverk henført')]);
 section('Måleplan for 49 oppgaver',r.taskRows.map(t=>t.id+' · '+t.name+' · '+(t.componentHours===null?'Ukjent':t.componentHours.map(fmt).join(' / ')+' deltimer')+' · '+t.nextMeasurement));
 for(const k of ['acute','waste','audit']){const a=make('a',k==='acute'?'Kommunal øyeblikkelig hjelp':k==='waste'?'Interkommunal renovasjon':'Forvaltningsrevisjon selvkost');a.href=d.localContext[k].url;out.append(a,make('p',''));}
 el('delivery-trial-status').textContent='13 av 49 oppgaver med delberegning; ingen komplette eller målte oppgaver.';
}catch(e){el('delivery-trial-status').textContent='Kildekontroll feilet: '+e.message;}})();