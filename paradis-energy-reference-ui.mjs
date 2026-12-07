import {readEnergyReference} from './paradis-energy-reference.mjs';
const el=id=>document.getElementById(id),make=(tag,value,cls)=>{const n=document.createElement(tag);if(value!==undefined)n.textContent=value;if(cls)n.className=cls;return n;};
const fmt=n=>n.toLocaleString('nb-NO',{maximumFractionDigits:4});
function source(p){const a=make('a','Kilde');a.href=p.source;return a;}
async function init(){
 const status=el('energy-reference-status'),mode=el('energy-reference-mode'),list=el('energy-reference-plants');
 try{
  const response=await fetch('docs/REGJERING-ASERAL-ENERGIREGNSKAP-R04.json');if(!response.ok)throw Error('register');
  const m=readEnergyReference(await response.json());
  for(const [id,v] of [['energy-plant-count',fmt(m.plants.length)],['energy-normal',fmt(m.normalGWh)+' GWh/år'],['energy-power',fmt(m.maxMW)+' MW'],['energy-home-norm',fmt(m.scenario.homeEnergyGWh)+' GWh/år'],['energy-actual-use','Ukjent'],['energy-available','Ukjent']])el(id).textContent=v;
  const draw=()=>{
   const power=mode.value==='power',key=power?'maxMW':'normalGWh',unit=power?' MW':' GWh/år',max=Math.max(1,...m.plants.map(p=>p[key]));list.replaceChildren();
   for(const p of m.plants){const row=make('div',undefined,'housing-chart-row');row.dataset.energyPlant=p.id;const track=make('div',undefined,'housing-chart-track');track.setAttribute('aria-hidden','true');const bar=make('div',undefined,'housing-chart-fill');bar.style.width=p[key]/max*100+'%';track.append(bar);row.append(make('span',p.name),track,make('strong',fmt(p[key])+unit));list.append(row);}
  };
  for(const p of m.plants){const card=make('article',undefined,'lab-module local-reference-card');card.append(make('h3',p.name),make('p','NVE '+p.nveId+' · idriftsatt '+p.commissioned),make('p',fmt(p.normalGWh)+' GWh/år · normalperiode '+p.normalPeriod),make('p',fmt(p.maxMW)+' MW maksimal ytelse'),source(p));el('energy-reference-sources').append(card);}
  for(const p of [...m.projects,...m.excluded]){const card=make('article',undefined,'lab-module local-reference-card');card.append(make('h3',p.name),make('span',p.status||'Utelatt registerpost','lab-state'));if(p.expectedGWh!==undefined)card.append(make('strong',fmt(p.expectedGWh)+' GWh/år (forventet)'));card.append(make('p',p.note),source(p));el('energy-reference-projects').append(card);}
  for(const b of m.balance){const row=make('div',undefined,'energy-balance-row');row.append(make('span',b.label+' ('+b.unit+')'),make('strong','Ukjent'));el('energy-reference-balance').append(row);}
  mode.disabled=false;mode.addEventListener('change',draw);draw();status.textContent=m.plants.length+' NVE-poster · utvalg, ikke komplett kommuneregnskap';
 }catch{status.textContent='Energiregisteret kunne ikke lastes eller avstemmes. Ingen kapasitet er beregnet.';mode.disabled=true;list.replaceChildren();}
}
init();
