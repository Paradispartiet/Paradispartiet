import {readFoodLibrary,filterFoodLibrary} from './paradis-food-library.mjs';
import {mountNutritionScenario} from './paradis-nutrition-scenario-ui.mjs';
const el=id=>document.getElementById(id),make=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const fmt=n=>new Intl.NumberFormat('nb-NO',{maximumFractionDigits:6}).format(n);
async function init(){
 const read=async file=>{const r=await fetch('docs/'+file);if(!r.ok)throw Error('Mangler næringsregister');return r.json();};
 const registers=await Promise.all([read('REGJERING-NAERINGSREFERANSER-R112.json'),read('REGJERING-MIKRONAERING-REFERANSER-R118.json'),read('REGJERING-NAERINGSUTVIDELSE-R121.json'),read('REGJERING-MATVAREBIBLIOTEK-R123.json')]);
 const data=readFoodLibrary(...registers);
 const select=el('nutrition-profile-select'),host=el('nutrition-profile-details');
 const filter=el('nutrition-group-select'),search=el('nutrition-profile-search');
 for(const [key,label] of new Map(data.profiles.map(f=>[f.group,f.groupLabel]))){const opt=make('option',label);opt.value=key;filter.append(opt);}
 function refill(){const prev=select.value,items=filterFoodLibrary(data,filter.value,search.value);select.replaceChildren();for(const f of items){const opt=make('option',f.groupLabel+' · '+f.name);opt.value=f.id;select.append(opt);}if(items.some(f=>f.id===prev))select.value=prev;select.disabled=!items.length;if(items.length)render();else host.replaceChildren(make('p','Ingen matvarer samsvarer med søket.'));}
 filter.addEventListener('change',refill);search.addEventListener('input',refill);filter.disabled=false;search.disabled=false;
 function render(){
  const f=data.profiles.find(f=>f.id===select.value);if(!f)return;
  const card=make('article');card.className='lab-module local-reference-card';card.dataset.nutritionProfile=f.id;
  card.append(make('h3',f.name),make('p','Matvare-ID '+f.id+' · næringsmengde per 100 g spiselig mat. Spiselig andel er et separat felt.'));
  if(f.flags.length){const p=make('p','Kildeavvik: EPA og DHA overstiger samlet omega-3. De tre verdiene er sperret for automatisk beregning.');p.setAttribute('role','note');card.append(p);}
  const groups=[['Energi og grunninnhold',['energy-kcal','edible-part','protein','fat','carbohydrate','fiber','water']],['Vitaminer',['vitamin-a','vitamin-d','vitamin-e','vitamin-b1','vitamin-b2','vitamin-b6','vitamin-b12','vitamin-c','folate','niacin-equivalent']],['Mineraler',['calcium','iron','iodine','selenium','zinc','magnesium','potassium','sodium','phosphorus','copper']],['Fettsyrer, salt og sukker',['omega-3','omega-6','epa','dha','saturated-fat','monounsaturated-fat','polyunsaturated-fat','salt','sugars']]];
  for(const [title,keys] of groups){
   const details=make('details');details.open=title==='Energi og grunninnhold';details.append(make('summary',title+' · '+keys.length));
   const dl=make('dl');
   for(const key of keys){const r=f.rows.find(x=>x.metric===key);
   const dt=make('dt',r.label),dd=make('dd',r.value===null?'Ukjent – ikke oppgitt':fmt(r.value)+' '+r.unit);dd.dataset.nutritionMetric=r.metric;
   if(r.sourceId!==null)dd.append(make('small',' · Kilde-ID '+r.sourceId));
   if(r.qualityFlag)dd.append(make('small',' · Kildeavvik'));
   dl.append(dt,dd);
  }
   details.append(dl);card.append(details);
  }
  card.append(make('p','Salt og natrium overlapper. Sukkerarter inngår i karbohydrater. Fettklasser og omega-fraksjoner inngår i fettinnholdet. Ikke summer disse.'));host.replaceChildren(card);
 }
 select.addEventListener('change',render);refill();
 mountNutritionScenario(data,registers);
 el('nutrition-profile-status').textContent='51 matvareprofiler · 1 832 numeriske verdier · 4 manglende felt · 3 flaggede verdier. Kun referanser.';
}
init().catch(()=>{el('nutrition-profile-status').textContent='Næringsregistrene kunne ikke avstemmes. Ingen verdier beregnet.';});
