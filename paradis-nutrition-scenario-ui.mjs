import {calculateLibraryNutrients} from './paradis-nutrition-balance.mjs';
const el=id=>document.getElementById(id),make=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const fmt=n=>new Intl.NumberFormat('nb-NO',{maximumFractionDigits:3}).format(n);
export function mountNutritionScenario(data,registers){
 const host=el('nutrition-scenario-lots'),out=el('nutrition-scenario-result'),status=el('nutrition-scenario-status'),confirm=el('nutrition-scenario-disjoint'),add=el('nutrition-scenario-add'),calc=el('nutrition-scenario-calculate');
 let serial=0;
 const notify=result=>document.dispatchEvent(new CustomEvent('paradis:nutrition-scenario-change',{detail:{result}}));
 const clear=()=>{notify(null);out.replaceChildren();status.textContent='Ikke beregnet. Angi matvare, mengde og vektgrunnlag.';};
 function addLot(){
  if(host.children.length>=20)return;
  const id='lot-'+(++serial),row=make('fieldset');row.dataset.nutritionLot=id;row.className='lab-module local-reference-card';row.append(make('legend','Matvarepost '+serial));
  const food=make('select');food.dataset.field='food';food.setAttribute('aria-label','Matvare '+serial);const empty=make('option','Velg matvare');empty.value='';food.append(empty);
  for(const p of data.profiles){const opt=make('option',p.groupLabel+' · '+p.name);opt.value=p.id;food.append(opt);}
  const kg=make('input');kg.type='number';kg.min='0.001';kg.max='1000000000';kg.step='any';kg.placeholder='kg';kg.dataset.field='kg';kg.setAttribute('aria-label','Mengde i kg '+serial);
  const basis=make('select');basis.dataset.field='basis';basis.setAttribute('aria-label','Vektgrunnlag '+serial);
  for(const [value,label] of [['','Velg vektgrunnlag'],['edible-as-described','Spiselig mat som beskrevet'],['as-described-before-trimming','Matvare som beskrevet, før rensing']]){const opt=make('option',label);opt.value=value;basis.append(opt);}
  const form=make('input');form.type='checkbox';form.dataset.field='form';const formLabel=make('label');formLabel.append(form,document.createTextNode(' Jeg bekrefter at vareformen samsvarer med valgt profil.'));
  const remove=make('button','Fjern');remove.type='button';remove.addEventListener('click',()=>{row.remove();clear();if(!host.children.length)addLot();add.disabled=false;});
  row.append(food,kg,basis,formLabel,remove);row.addEventListener('input',clear);row.addEventListener('change',clear);host.append(row);add.disabled=host.children.length>=20;clear();
 }
 add.addEventListener('click',addLot);confirm.addEventListener('change',clear);
 calc.addEventListener('click',()=>{
  clear();
  if(!confirm.checked){status.textContent='Bekreft at matvarepostene ikke overlapper.';return;}
  const plan={basis:'scenario',period:'Illustrativt scenario uten kalenderperiode',geography:'Ikke geografisk allokert',boundary:'Matvareformer som beskrevet i Matvaretabellen',disjointLots:true,lots:[]};
  for(const row of host.children){
   const get=k=>row.querySelector('[data-field="'+k+'"]'),kg=Number(get('kg').value);
   if(!get('food').value||!get('basis').value||!get('form').checked||!get('kg').value||!Number.isFinite(kg)||kg<=0||kg>1e9){status.textContent='Alle poster må ha valgt matvare, positiv mengde, vektgrunnlag og bekreftet vareform.';return;}
   plan.lots.push({id:row.dataset.nutritionLot,foodId:get('food').value,kg,weightBasis:get('basis').value,sameFoodForm:true,mappingNote:'Brukerbekreftet scenario, ikke målt varestrøm',period:plan.period,geography:plan.geography,boundary:plan.boundary});
  }
  let result;try{result=calculateLibraryNutrients(...registers,plan);}catch{status.textContent='Kilderegisteret kunne ikke valideres.';return;}
  if(result.status!=='planning-scenario'){status.textContent=result.issues.join(' · ');return;}
  notify(result);
  status.textContent='Illustrativt scenario · '+fmt(result.edibleKg)+' kg spiselig mat · 35 separate næringsmål.';
  const labels=new Map(data.profiles[0].rows.map(r=>[r.metric,r.label])),groups=[['Energi og grunninnhold',['energy-kcal','protein','fat','carbohydrate','fiber','water']],['Vitaminer',['vitamin-a','vitamin-d','vitamin-e','vitamin-b1','vitamin-b2','vitamin-b6','vitamin-b12','vitamin-c','folate','niacin-equivalent']],['Mineraler',['calcium','iron','iodine','selenium','zinc','magnesium','potassium','sodium','phosphorus','copper']],['Fettsyrer, salt og sukker',['omega-3','omega-6','epa','dha','saturated-fat','monounsaturated-fat','polyunsaturated-fat','salt','sugars']]];
  for(const [title,keys] of groups){const details=make('details');details.open=title==='Energi og grunninnhold';details.append(make('summary',title));const dl=make('dl');for(const k of keys){const r=result.totals.find(x=>x.metric===k),dt=make('dt',labels.get(k)),dd=make('dd',r.value===null?'Ukjent eller kildeavvik':fmt(r.value)+' '+r.unit);dd.dataset.scenarioMetric=k;dl.append(dt,dd);}details.append(dl);out.append(details);}
  out.append(make('p','Ingen beregnet lokal forsyning, selvforsyning eller ernæringsmessig behovsdekning. Næringsmål overlapper og skal ikke summeres på tvers.'));
 });
 add.disabled=false;calc.disabled=false;confirm.disabled=false;addLot();
}
