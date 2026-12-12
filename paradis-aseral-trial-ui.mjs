import {runAseralTrial,registers} from './paradis-aseral-trial.mjs';
const el=id=>document.getElementById(id),make=(t,s)=>{const e=document.createElement(t);if(s!==undefined)e.textContent=s;return e;};
const fmt=v=>v===null?'Ukjent':v.toLocaleString('nb-NO',{maximumFractionDigits:3});
(async()=>{try{
 const d=Object.fromEntries(await Promise.all(Object.entries(registers).map(async([k,p])=>{const r=await fetch('docs/'+p);if(!r.ok)throw Error(p);return [k,await r.json()]})));
 const r=runAseralTrial(d);el('aseral-trial-status').textContent='Kilderegistre avstemt – ikke fullstendig lokal kapasitetsprøve.';
 const out=el('aseral-trial-result');out.append(make('p',r.cells.unique+' unike SSB-celler i avgrenset utvalg · '+r.cells.conflicts.length+' konflikter · '+r.missing.length+' uavklarte modellområder'));
 const dl=make('dl');for(const x of r.needs){dl.append(make('dt',x.label+' (scenario)'),make('dd',fmt(x.value)+' '+x.unit));}out.append(dl);
 const details=make('details');details.append(make('summary','Lokale observasjoner og separate referanser'));for(const x of r.references){const p=make('p',x.label+': '+fmt(x.value)+(x.value===null?'':' '+x.unit)+' · '+x.period+' · '+x.note+' '),a=make('a','Register');a.href='docs/'+x.source;p.append(a);details.append(p);}out.append(details);
 const missing=make('details');missing.open=true;missing.append(make('summary','Uavklarte empiriske ressursstrømmer'));for(const x of r.missing){missing.append(make('h3',x.id+' – '+x.label),make('p',x.required));}out.append(missing);
}catch(e){el('aseral-trial-status').textContent='Kilderegistrene kunne ikke avstemmes: '+e.message;}})();
