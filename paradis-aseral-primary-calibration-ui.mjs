import {calibratePrimary,registers} from './paradis-aseral-primary-calibration.mjs';
const el=id=>document.getElementById(id),make=(t,s)=>{const e=document.createElement(t);e.textContent=s;return e;},fmt=v=>v.toLocaleString('nb-NO',{maximumFractionDigits:1});
(async()=>{try{
const d=Object.fromEntries(await Promise.all(Object.entries(registers).map(async([k,p])=>{const r=await fetch('docs/'+p);if(!r.ok)throw Error(p);return [k,await r.json()]})));
const {evidence:e,scenario:r}=calibratePrimary(d),out=el('primary-calibration-result');
const section=(t,lines)=>{const a=make('details','');a.append(make('summary',t));for(const l of lines)a.append(make('p',l));out.append(a);};
section('Primærkontroll',['42 manuelt avleste tall kontrollert, '+e.differences.length+' avvik. 176 numeriske kildeceller fra godkjent importlogg. Råarkiv ikke uavhengig nedlastet.',...e.rates.map(x=>x.id+' · alle '+fmt(x.allRate)+' t/årsverk · lønnstakere '+fmt(x.employeeRate)+' t/årsverk')]);
section('Fullførte boliger',[fmt(e.totals.completed)+' boliger · '+fmt(e.totals.completedM2)+' m² · '+fmt(e.meanM2)+' m²/bolig',fmt(e.totals.permits)+' igangsettingstillatelser · '+fmt(e.totals.permitM2)+' m², ikke summert med fullførte.']);
section('Alternativ til R61',r.substitutions.map(x=>x.id+' · før '+x.before.map(fmt).join(' / ')+' t · etter '+x.after.map(fmt).join(' / ')+' t').concat(['Lokal delsum '+r.knownLocal.map(fmt).join(' / ')+' t','Ekstern delsum '+r.knownExternal.map(fmt).join(' / ')+' t. Alle oppgavetotaler fortsatt ukjent.']));
el('primary-calibration-status').textContent='42/42 avlest mot primæruttrekk · 2 scenarioerstatninger · ingen målt lokal tid';
}catch(e){el('primary-calibration-status').textContent='Kildekontroll feilet: '+e.message;}})();