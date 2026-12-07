import {readFoodReference,foodRows} from './paradis-food-reference.mjs';
const el=id=>document.getElementById(id),fmt=n=>n.toLocaleString('nb-NO',{maximumFractionDigits:2});
const make=(tag,value,cls)=>{const n=document.createElement(tag);if(value!==undefined)n.textContent=value;if(cls)n.className=cls;return n;};
async function init(){
 const status=el('food-reference-status'),filter=el('food-reference-filter'),list=el('food-reference-rows');
 try{
  const response=await fetch('docs/REGJERING-ASERAL-MATREGNSKAP-R03.json');if(!response.ok)throw Error('register');
  const m=readFoodReference(await response.json());
  for(const [id,v] of [['food-ref-area',fmt(m.area)+' daa'],['food-ref-milk',fmt(m.milk)+' liter'],['food-ref-meat',fmt(m.totalMeat)+' kg'],['food-ref-need',fmt(m.annual)+' kcal/år'],['food-ref-reserve',fmt(m.reserve)+' kcal'],['food-ref-coverage','Ukjent']])el(id).textContent=v;
  for(const g of [{id:'all',label:'Alle referanseposter'},...m.groups]){const o=make('option',g.label);o.value=g.id;filter.append(o);}
  function draw(){const rows=foodRows(m,filter.value);list.replaceChildren();status.textContent=rows.length+' / '+m.rows.length+' referanseposter · 2025';
   for(const r of rows){const card=make('article',undefined,'lab-module local-reference-card');card.dataset.foodId=r.id;card.append(make('span',r.id+' · '+r.status,'lab-state'),make('h3',r.indicator),make('strong',fmt(r.value)+' '+r.unit),make('p',r.period+' · '+r.boundary),make('p',r.note));const a=make('a',r.sourceName);a.href=r.sourceUrl;card.append(a);list.append(card);}
  }
  filter.value='deliveries';filter.disabled=false;filter.addEventListener('change',draw);draw();
 }catch{status.textContent='Matregisteret kunne ikke lastes eller avstemmes. Ingen matdekning er beregnet.';filter.disabled=true;list.replaceChildren();}
}
init();
