import {calculatePopulationFoodReference,compareEnergyScenario} from './paradis-population-food.mjs';
const el=id=>document.getElementById(id),make=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const fmt=n=>new Intl.NumberFormat('nb-NO',{maximumFractionDigits:1}).format(n);
export async function mountPopulationFood(){
 const status=el('population-food-status'),out=el('population-food-result'),comparison=el('population-food-comparison');
 const pal=el('population-food-pal'),days=el('population-food-days'),infants=el('population-food-infants'),adjust=el('population-food-adjust'),confirm=el('population-food-confirm'),calc=el('population-food-calculate'),compare=el('population-food-compare');
 let population=null,food=null;
 const invalidateComparison=()=>{comparison.replaceChildren();compare.disabled=!population||!food;};
 function clear(){population=null;out.replaceChildren();status.textContent='Velg forutsetninger. Ikke beregnet.';confirm.checked=false;invalidateComparison();}
 for(const n of [pal,days,infants,adjust])n.addEventListener('change',clear);
 confirm.addEventListener('change',invalidateComparison);
 document.addEventListener('paradis:nutrition-scenario-change',event=>{food=event.detail?.result??null;confirm.checked=false;invalidateComparison();});
 try{
  const read=async name=>{const r=await fetch('docs/'+name);if(!r.ok)throw Error('Mangler register');return r.json();};
  const [d,e]=await Promise.all([read('REGJERING-ASERAL-BEFOLKNING-R117.json'),read('REGJERING-ENERGIBEHOV-R116.json')]);
  for(const n of [pal,days,infants,adjust,calc,confirm])n.disabled=false;
  calc.addEventListener('click',()=>{
   clear();try{
    const r=calculatePopulationFoodReference(d,e,{days:Number(days.value),adultPal:Number(pal.value),acknowledgeExcludedInfants:infants.checked,acknowledgeNoPregnancyLactationAdjustment:adjust.checked});
    if(r.status!=='partial-population-planning-scenario'){status.textContent=r.issues.join(' · ');return;}
    population=r;status.textContent='Illustrativt delregnskap · '+r.coveredPopulation+' av '+r.population+' personer · '+r.days+' dager.';
    const dl=make('dl');for(const [key,label,value] of [['daily-mj','Energi per dag',fmt(r.dailyMJ)+' MJ'],['period-kcal','Energi i perioden',fmt(r.periodKcal)+' kcal'],['person-kcal','Per person per dag',fmt(r.meanKcalPerPersonDay)+' kcal']]){dl.append(make('dt',label));const dd=make('dd',value);dd.dataset.populationMetric=key;dl.append(dd);}
    const details=make('details');details.append(make('summary','Se 15 alders- og kjønnskohorter'));for(const c of r.selected)details.append(make('p',c.id+' · '+c.count+' personer · '+fmt(c.dailyMJ)+' MJ/dag · '+c.referenceId));
    out.append(dl,details,make('p',r.excludedInfants+' spedbarn er ikke beregnet. Graviditet og amming er ikke særskilt modellert. Dette er ikke et målt energibehov.'));
    invalidateComparison();
   }catch{status.textContent='Befolknings- eller energiregisteret kunne ikke avstemmes.';}
  });
  compare.addEventListener('click',()=>{
   comparison.replaceChildren();
   const r=compareEnergyScenario(population,food,{samePopulationAndPeriod:confirm.checked,humanEdibleBasket:confirm.checked,population:population?.coveredPopulation,days:population?.days});
   if(r.status!=='illustrative-energy-comparison'){comparison.append(make('p',r.issues.join(' · ')));return;}
   comparison.append(make('p','Matvarescenario: '+fmt(r.scenarioFoodKcal)+' kcal · Referansescenario: '+fmt(r.referenceKcal)+' kcal'));
   const p=make('p','Illustrativt energiforhold: '+fmt(r.ratioPercent)+' %');p.dataset.populationComparison='ratio';comparison.append(p,make('p','Differanse: '+fmt(r.differenceKcal)+' kcal. Ikke selvforsyning, faktisk forsyning eller full næringsdekning.'));
  });
  clear();
 }catch{status.textContent='Befolknings- og energigrunnlag kunne ikke lastes.';}
}
mountPopulationFood();
