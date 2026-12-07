import {readEnergyReference} from './paradis-energy-reference.mjs';
import {readElhubReference,elhubSeries} from './paradis-elhub-reference.mjs';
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
  for(const b of m.balance){const row=make('div',undefined,'energy-balance-row');row.dataset.energyBalance=b.id;row.append(make('span',b.label+' ('+b.unit+')'),make('strong','Ukjent'));el('energy-reference-balance').append(row);}
  mode.disabled=false;mode.addEventListener('change',draw);draw();status.textContent=m.plants.length+' NVE-poster · utvalg, ikke komplett kommuneregnskap';
  await loadElhub();
 }catch{status.textContent='Energiregisteret kunne ikke lastes eller avstemmes. Ingen kapasitet er beregnet.';mode.disabled=true;list.replaceChildren();}
}
init();

async function loadElhub(){
 const status=el('elhub-status'),filter=el('elhub-group'),chart=el('elhub-months'),fmtGwh=wh=>(wh/1e9).toLocaleString('nb-NO',{maximumFractionDigits:3})+' GWh';
 try{
  const response=await fetch('docs/REGJERING-ASERAL-ELHUB-2025.json');if(!response.ok)throw Error('Elhub');
  const m=readElhubReference(await response.json());
  el('energy-actual-use').textContent=fmtGwh(m.totalWh)+' (2025)';
  document.querySelector('[data-energy-balance="netLocalElectricityUseGWh"] strong').textContent=fmtGwh(m.totalWh)+' (2025)';
  for(const k of ['private','business','industry'])el('elhub-'+k).textContent=fmtGwh(m.groups[k]);
  const names=['Jan','Feb','Mar','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Des'];
  const render=()=>{const rows=elhubSeries(m,filter.value),max=Math.max(1,...rows.map(r=>r.wh));chart.replaceChildren();for(const r of rows){const row=make('div',undefined,'housing-chart-row');row.dataset.elhubMonth=String(r.month);const track=make('div',undefined,'housing-chart-track');track.setAttribute('aria-hidden','true');const bar=make('div',undefined,'housing-chart-fill');bar.style.width=r.wh/max*100+'%';track.append(bar);row.append(make('span',names[r.month-1]),track,make('strong',fmtGwh(r.wh)));chart.append(row);}};
  filter.disabled=false;filter.addEventListener('change',render);render();status.textContent='Elhub · 2025 · 12 avstemte måneder · 8 760 timer per gruppe';
 }catch{status.textContent='Målt forbruk kunne ikke avstemmes. Forbruk står som ukjent.';filter.disabled=true;chart.replaceChildren();el('energy-actual-use').textContent='Ukjent';const balance=document.querySelector('[data-energy-balance="netLocalElectricityUseGWh"] strong');if(balance)balance.textContent='Ukjent';for(const k of ['private','business','industry'])el('elhub-'+k).textContent='Ukjent';}
}
