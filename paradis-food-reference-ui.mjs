import {readFoodReference,foodRows} from './paradis-food-reference.mjs';
const el=id=>document.getElementById(id),make=(tag,value,cls)=>{const n=document.createElement(tag);if(value!==undefined)n.textContent=value;if(cls)n.className=cls;return n;};
const fmt=n=>n.toLocaleString('nb-NO',{maximumFractionDigits:3});
async function init(){
 const status=el('food-reference-status'),filter=el('food-reference-filter'),list=el('food-reference-rows');
 try{
  const response=await fetch('docs/REGJERING-ASERAL-MATREGNSKAP-R03.json');if(!response.ok)throw Error('register');
  const m=readFoodReference(await response.json());
  for(const [id,v] of [['food-farms',fmt(m.farms)],['food-farm-area',fmt(m.farmArea)+' daa'],['food-milk',fmt(m.milkLitres)+' liter'],['food-slaughter',fmt(m.slaughterKg)+' kg'],['food-annual-need',fmt(m.scenario.annualKcal)+' kcal/år'],['food-reserve',fmt(m.scenario.reserveKcal)+' kcal'],['food-local-delivery','Ukjent'],['food-coverage','Ukjent']])el(id).textContent=v;
  const chart=el('food-slaughter-chart'),max=Math.max(1,...m.slaughter.map(r=>r.value));
  for(const r of m.slaughter){const row=make('div',undefined,'housing-chart-row');const track=make('div',undefined,'housing-chart-track');track.setAttribute('aria-hidden','true');const bar=make('div',undefined,'housing-chart-fill');bar.style.width=(100*r.value/max)+'%';track.append(bar);row.append(make('span',r.indicator.replace('Slakt, ','')),track,make('strong',fmt(r.value)+' kg'));chart.append(row);}
  for(const g of [{id:'all',label:'Alle referanseposter'},...m.groups]){const option=make('option',g.label);option.value=g.id;filter.append(option);}
  const render=()=>{const rows=foodRows(m,filter.value);status.textContent=rows.length+' / '+m.rows.length+' referanseposter · Åseral · 2025';list.replaceChildren();
   for(const r of rows){const card=make('article',undefined,'lab-module local-reference-card');card.dataset.foodId=r.id;card.append(make('span',r.id+' · '+r.status,'lab-state'),make('h3',r.indicator),make('strong',fmt(r.value)+' '+r.unit),make('p',r.period+' · '+r.boundary),make('p',r.note),make('p',r.verification));const link=make('a',r.sourceName);link.href=r.sourceUrl;card.append(link);list.append(card);}
  };
  filter.disabled=false;filter.addEventListener('change',render);render();
 }catch{status.textContent='Matregisteret kunne ikke lastes eller avstemmes. Ingen kapasitet er beregnet.';list.replaceChildren();filter.disabled=true;}
}
init();
