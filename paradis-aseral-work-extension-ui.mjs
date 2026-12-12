import {extendAseralTrial,extendedRegisters} from './paradis-aseral-work-extension.mjs';
const el=id=>document.getElementById(id),make=(t,s)=>{const e=document.createElement(t);if(s!==undefined)e.textContent=s;return e;},fmt=x=>x===null?'Ukjent':x.toLocaleString('nb-NO',{maximumFractionDigits:1});
(async()=>{try{
 const d=Object.fromEntries(await Promise.all(Object.entries(extendedRegisters).map(async([k,p])=>{const r=await fetch('docs/'+p);if(!r.ok)throw Error(p);return [k,await r.json()]})));
 const r=extendAseralTrial(d),out=el('aseral-work-extension-result');
 const section=(t,lines)=>{const s=make('details');s.append(make('summary',t));for(const l of lines)s.append(make('p',l));out.append(s);};
 section('Fem nye delberegninger',r.additions.map(c=>c.taskId+' · '+c.label+' · '+c.hours.map(fmt).join(' / ')+' timer · '+c.scope));
 section('Samlet delscenario',['R55: '+r.previousKnown.map(fmt).join(' / ')+' timer','R56: '+r.known.map(fmt).join(' / ')+' timer','8 oppgaver med delberegning, 41 uten. Samlet behov ukjent.',...r.trial.frame.map(x=>fmt(x.weekly)+' t/uke · '+fmt(x.capacity)+' t/år · uavklart')]);
 section('Driftsreferanser',['Barnehage '+fmt(r.opening.kindergartenWeekly)+' t per normaluke; bibliotek '+fmt(r.opening.libraryWeekly)+' t. Ikke faktisk åpning eller vaktplan.','Brannvern '+fmt(r.fire.ftePer1000)+' årsverk per 1000 innbyggere; separat scenario '+r.fire.illustrativeHours.map(fmt).join(' / ')+' t. '+r.fire.note]);
 section('Måleplan for 49 oppgaver',r.taskRows.map(t=>t.id+' · '+t.name+' · '+(t.componentHours===null?'Ukjent':t.componentHours.map(fmt).join(' / ')+' deltimer')+' · '+t.nextMeasurement));
 for(const [label,url] of [['Barnehagens vedtekter',d.opening.kindergarten.source],['Bibliotekets åpningstid',d.opening.library.source],['SSBs omsorgsdefinisjoner',d.opening.careSource]]){const a=make('a',label);a.href=url;out.append(a,make('p',''));}
 el('aseral-work-extension-status').textContent='8 av 49 oppgaver med delberegning; ingen komplette eller målte oppgaver.';
}catch(e){el('aseral-work-extension-status').textContent='Kildekontroll feilet: '+e.message;}})();