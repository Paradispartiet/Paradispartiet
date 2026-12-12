import {reviewAseral,registers} from './paradis-aseral-quality-trial.mjs';
const el=id=>document.getElementById(id),make=(t,s)=>{const e=document.createElement(t);if(s!==undefined)e.textContent=s;return e;},fmt=v=>v.toLocaleString('nb-NO',{maximumFractionDigits:1});
(async()=>{try{
 const d=Object.fromEntries(await Promise.all(Object.entries(registers).map(async([k,p])=>{const r=await fetch('docs/'+p);if(!r.ok)throw Error(p);return [k,await r.json()]})));
 const r=reviewAseral(d),out=el('quality-trial-result');
 const section=(t,lines)=>{const s=make('details');s.append(make('summary',t));for(const l of lines)s.append(make('p',l));out.append(s);return s;};
 const q={'local-2025':'Lokal 2025-referanse (ikke nødvendigvis faktisk volum)','local-other-year':'Lokal referanse annet år','scaled-reference':'Regional/nasjonal skaleringsproxy','design-only':'Utformingsscenario','local-secondary':'Sekundær lokal referanse','local-term':'Lokal flerårig referanse'};
 const time={'external-time-reference':'Ekstern tidsreferanse, ikke lokal måling','assumed-factor':'Valgt hypotetisk faktor','provisional-factor':'Foreløpig tidsreferanse'};
 section('Kildestatus for alle 50 komponenter',[...Object.entries(r.quantityCounts).map(([k,v])=>q[k]+' · '+v),...Object.entries(r.timeCounts).map(([k,v])=>time[k]+' · '+v),...r.rows.map(x=>x.taskId+' · '+x.label+' · '+q[x.quantityBasis]+' · '+time[x.timeBasis]+' · '+x.source)]);
 section('Mulig dobbeltføring – 12 kontrollområder',r.risks.map(x=>x.id+' · '+x.components.join(', ')+' · '+x.reason));
 section('Følsomhet ved å holde komponenter utenfor',[r.heldIds.length+' unike komponenter holdes utenfor én separat prøve. Ikke dokumentert dobbeltføring eller besparelse.',...['local','outside'].map(k=>k+' opprinnelig '+r.full[k].map(fmt).join(' / ')+' t; holdt utenfor '+r.heldTotals[k].map(fmt).join(' / ')+' t; gjenværende '+r.retained[k].map(fmt).join(' / ')+' t.'),'Ingen av delsummer er en påvist nedre grense; restarbeid er ukjent.']);
 section('Måleprioritet – rangert etter midtscenario',r.rank.map(x=>x.rank+'. '+x.id+' · '+x.name+' · '+fmt(x.midScenario)+' t · '+(x.hasRisk?'overlapp må kontrolleres · ':'')+x.nextMeasurement));
 el('quality-trial-status').textContent='50 komponenter klassifisert · 12 overlappskontroller · 49 uavklarte oppgavetotaler';
}catch(e){el('quality-trial-status').textContent='Kildekontroll feilet: '+e.message;}})();