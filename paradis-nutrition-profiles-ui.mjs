import {readNutritionProfiles} from './paradis-nutrition-profiles.mjs';
const el=id=>document.getElementById(id),make=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const fmt=n=>new Intl.NumberFormat('nb-NO',{maximumFractionDigits:6}).format(n);
async function init(){
 const read=async file=>{const r=await fetch('docs/'+file);if(!r.ok)throw Error('Mangler næringsregister');return r.json();};
 const data=readNutritionProfiles(...await Promise.all([read('REGJERING-NAERINGSREFERANSER-R112.json'),read('REGJERING-MIKRONAERING-REFERANSER-R118.json')]));
 const select=el('nutrition-profile-select'),host=el('nutrition-profile-details');
 for(const f of data.profiles){const opt=make('option',f.groupLabel+' · '+f.name);opt.value=f.id;select.append(opt);}
 function render(){
  const f=data.profiles.find(f=>f.id===select.value);if(!f)return;
  const card=make('article');card.className='lab-module local-reference-card';card.dataset.nutritionProfile=f.id;
  card.append(make('h3',f.name),make('p','Matvare-ID '+f.id+' · næringsmengde per 100 g spiselig mat. Spiselig andel er et separat felt.'));
  if(f.flags.length){const p=make('p','Kildeavvik: EPA og DHA overstiger samlet omega-3. De tre verdiene er sperret for automatisk beregning.');p.setAttribute('role','note');card.append(p);}
  const dl=make('dl');
  for(const r of f.rows){
   const dt=make('dt',r.label),dd=make('dd',r.value===null?'Ukjent – ikke oppgitt':fmt(r.value)+' '+r.unit);dd.dataset.nutritionMetric=r.metric;
   if(r.sourceId!==null)dd.append(make('small',' · Kilde-ID '+r.sourceId));
   if(r.qualityFlag)dd.append(make('small',' · Kildeavvik'));
   dl.append(dt,dd);
  }
  card.append(dl);host.replaceChildren(card);
 }
 select.addEventListener('change',render);select.disabled=false;render();
 el('nutrition-profile-status').textContent='20 matvareprofiler · 476 numeriske verdier · 4 manglende felt · 3 flaggede verdier. Kun referanser.';
}
init().catch(()=>{el('nutrition-profile-status').textContent='Næringsregistrene kunne ikke avstemmes. Ingen verdier beregnet.';});
