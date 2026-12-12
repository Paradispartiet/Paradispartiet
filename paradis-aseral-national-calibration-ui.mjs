import {calibrateNational,registers} from './paradis-aseral-national-calibration.mjs';
const el=id=>document.getElementById(id),make=(t,s)=>{const e=document.createElement(t);e.textContent=s;return e;},fmt=v=>v.toLocaleString('nb-NO',{maximumFractionDigits:1});
(async()=>{try{
 const d=Object.fromEntries(await Promise.all(Object.entries(registers).map(async([k,p])=>{const r=await fetch('docs/'+p);if(!r.ok)throw Error(p);return [k,await r.json()]})));
 const r=calibrateNational(d),out=el('national-calibration-result');
 const section=(t,lines)=>{const a=make('details','');a.append(make('summary',t));for(const l of lines)a.append(make('p',l));out.append(a);};
 section('21 nasjonale referanseforhold',r.rates.map(x=>x.label+' · '+fmt(x.fteThousands)+' tusen årsverk · '+fmt(x.hoursMillions)+' mill. utførte timeverk · '+fmt(x.hoursPerFte)+' t/årsverk'));
 section('Seks separate omregningsprøver',r.comparisons.map(x=>x.label+' · '+fmt(x.fte)+' årsverk · 1700-faktor '+fmt(x.previousIllustrativeHours)+' t · nasjonal referanse '+fmt(x.nationalProxyHours)+' t. Ikke faktisk lokal tid.'));
 section('Forsvar – alternativt statistisk omfang',['Befolkningsfordelt scenario: '+fmt(r.defence.allocatedProxyHours)+' t. SSBs forsvarsaggregat er ikke det samme som Forsvarets virksomhetsårsverk. Ikke summert med R61.']);
 const a=make('a','SSB tabell 09174, oppdatert 26.11.2026');a.href=d.nationalWork.source;out.append(a);
 el('national-calibration-status').textContent='21 nasjonale forholdstall · 6 separate omregningsprøver · ingen målt lokal tid';
}catch(e){el('national-calibration-status').textContent='Kildekontroll feilet: '+e.message;}})();