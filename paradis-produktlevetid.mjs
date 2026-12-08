export const productFields=[['life','Levetid (hele år)'],['purchaseNok','Innkjøp per enhet (kr)'],['maintenanceNok','Årlig vedlikehold per enhet (kr)'],['purchaseMinutes','Arbeid ved anskaffelse (min)'],['maintenanceMinutes','Årlig vedlikeholdsarbeid (min)'],['operatingKWh','Årlig driftsenergi (kWh)'],['materialGrams','Valgt materiale per ny enhet (g)'],['maintenanceGrams','Valgt materiale til årlig vedlikehold (g)']];
const valid=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
export function compareProducts(p={}){
 const issues=[];
 if(!valid(p.years,1,50)||!valid(p.units,1,100000))issues.push('Antall enheter og analyseår');
 for(const k of ['function','material','boundary','source'])if(typeof p[k]!=='string'||!p[k].trim())issues.push('Mangler '+k);
 if(!valid(p.priceYear,1900,2200))issues.push('Felles prisår');
 if(p.equalService!==true||p.safe!==true||p.disjoint!==true)issues.push('Likeverdig funksjon, sikkerhet og avgrensede komponenter må bekreftes');
 for(const side of ['before','after'])for(const [k] of productFields)if(!valid(p[side]?.[k],k==='life'?1:0,k==='life'?100:1e7))issues.push(side+': '+k);
 if(issues.length)return {status:'incomplete',issues,totals:null};
 function calculate(s){
  const purchasesPerUnit=Math.ceil(p.years/s.life),purchases=purchasesPerUnit*p.units,unitYears=p.units*p.years;
  const cash=purchases*s.purchaseNok+unitYears*s.maintenanceNok,minutes=purchases*s.purchaseMinutes+unitYears*s.maintenanceMinutes,energy=unitYears*s.operatingKWh,materialGrams=purchases*s.materialGrams+unitYears*s.maintenanceGrams;
  return {purchases,replacements:purchases-p.units,retirements:purchases-p.units,cash,minutes,energy,materialGrams,remainingLifeYears:purchasesPerUnit*s.life-p.years};
 }
 const before=calculate(p.before),after=calculate(p.after);
 const keys=['purchases','replacements','retirements','cash','minutes','energy','materialGrams'];
 return {status:'scenario',issues:[],before,after,totals:Object.fromEntries(keys.map(k=>[k,before[k]-after[k]])),actualGain:null,availableWorkMinutes:null,netLifecycleValueNok:null};
}
