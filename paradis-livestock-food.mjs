import {calculateLibraryNutrients} from './paradis-nutrition-balance.mjs';
const groups={"beef":["kalv_kg","ku_kg","kvige_kg","okse_kg","ungokse_kastrat_kg","ungku_kg"],"sheep":["lam_kg","lam_villsau_kg","sau_kg","ungsau_kg","vaer_kg"],"pig":["gris_kg","purke_kg","raane_kg"],"goat":["geit_kg","kje_kg"],"poultry":["and_kg","gaas_kg","hane_kg","hons_kg","kalkun_kg","kylling_kg"],"horse":["hest_foll_kg"]},names={"beef":"Storfe","sheep":"Sau og lam","pig":"Svin","goat":"Geit og kje","poultry":"Fjørfe","horse":"Hest","milk":"Kumelk"},allowed={"beef":["03.126","03.280"],"sheep":["03.211"],"pig":["03.086"],"goat":[],"poultry":["03.332"],"horse":[],"milk":["01.236","01.229","01.011","01.039"]};
export const livestockFoodForms=Object.freeze(allowed);
export function readLivestockDeliveries(reg,plan){
 const check=(v,m)=>{if(!v)throw Error(m)},nullKeys=["actualWorkMinutes","physicalSupply","selfSufficiency","localShare"];
 check(reg?.version===1&&reg.status==="source-aggregate-checked"&&reg.scope===plan.scope&&reg.region==="4224"&&reg.year===2025&&reg.sourceCommit===plan.sourceCommit&&reg.datasets?.length===2&&nullKeys.every(k=>reg[k]===null),"Ugyldig leveranseregister");
 const map=new Map();
 for(const d of reg.datasets){
  const p=plan.datasets.find(x=>x.id===d.id);
  check(p&&d.gitBlobSha===p.gitBlobSha&&d.bytes===p.bytes&&d.unit===p.unit&&/^[0-9a-f]{64}$/.test(d.sha256)&&d.url==="https://raw.githubusercontent.com/"+plan.sourceRepository+"/"+plan.sourceCommit+"/"+p.path&&Number.isSafeInteger(d.localRows)&&d.localRows>0&&Number.isSafeInteger(d.allRows)&&d.allRows>=d.localRows&&d.unassignedRegionRows===0&&d.fields?.length===p.fields.length,"Ugyldig kildegrunnlag");
  for(const r of d.fields){
   check(p.fields.includes(r.field)&&!map.has(r.field)&&[r.numeric,r.blank,r.zero].every(n=>Number.isSafeInteger(n)&&n>=0)&&r.numeric+r.blank===d.localRows&&r.zero<=r.numeric,"Ugyldig celletelling");
   const parse=s=>typeof s==="string"&&/^\d+(?:\.\d)?$/.test(s)&&Number.isSafeInteger(Math.round(Number(s)*10))&&Number(s)<=1e10?Math.round(Number(s)*10):null;
   const n=parse(r.reportedSum),complete=parse(r.completeReportedSum);
   check((r.numeric===0?r.reportedSum===null:n!==null)&&(r.blank===0?complete===n&&complete!==null:r.completeReportedSum===null)&&!(r.numeric>0&&r.zero===r.numeric&&n!==0),"Ugyldig rapportert mengde");
   map.set(r.field,{...r,unit:d.unit,value:complete===null?null:complete/10,tenths:complete});
  }
 }
 check(map.size===26&&[...map.values()].filter(x=>x.value!==null).length===25,"Ugyldig dekning");
 const slaughter=Object.entries(groups).map(([id,fields])=>{const rows=fields.map(k=>map.get(k));check(rows.every(x=>x?.unit==="kg"&&x.tenths!==null),"Manglende slaktefelt");return {id,label:names[id],unit:"kg",value:rows.reduce((s,x)=>s+x.tenths,0)/10,fields};});
 const milk=map.get("kumelk_liter"),goat=map.get("geitemelk_liter"),wool=map.get("ull_kg");
 check(milk.unit==="liter"&&goat.unit==="liter"&&wool.unit==="kg","Ulik enhet");
 return {slaughter,slaughterTotalKg:slaughter.reduce((s,x)=>s+Math.round(x.value*10),0)/10,milkLiters:milk.value,goatMilkLiters:goat.value,woolKg:wool.value,fields:[...map.values()],actualWorkMinutes:null,physicalSupply:null,selfSufficiency:null,localShare:null};
}
export function reconcileLivestockFood(data,plan={}){
 const blank=issues=>({status:"incomplete",issues,balances:null,lots:null,edibleKg:null,nutritionPlan:null,actualWorkMinutes:null,physicalSupply:null,selfSufficiency:null,localShare:null});
 const nonempty=x=>typeof x==="string"&&x.trim().length>0;
 const mass=x=>Number.isFinite(x)&&x>=0&&x<=1e10&&Math.abs(x*10-Math.round(x*10))<1e-5;
 const sum=xs=>xs.reduce((s,x)=>s+Math.round(x*10),0)/10;
 if(plan.basis!=="scenario"||!nonempty(plan.period)||!nonempty(plan.geography)||!nonempty(plan.boundary)||plan.sameDeliveryPeriod!==true||plan.disjointInputs!==true||plan.disjointOutputs!==true||plan.noAddedMass!==true)return blank(["Bekreft periode, avgrensning, ikke-overlapp og ingen tilført masse"]);
 const input=Object.fromEntries(data.slaughter.map(x=>[x.id,x.value]));
 if(data.milkLiters!==null)input.milk=data.milkLiters;
 const keys=Object.keys(input),selected=plan.allocations;
 if(!selected||Object.keys(selected).length!==keys.length||keys.some(k=>!Object.hasOwn(selected,k)))return blank(["Alle leveransegrupper må behandles, også nullgrupper"]);
 const balances=[],lots=[];
 for(const k of keys){
  const a=selected[k],v=input[k];
  if(!a||!mass(a.selectedQuantity)||a.selectedQuantity>v||!nonempty(a.note)||!mass(a.byproductKg)||!mass(a.lossKg)||!mass(a.nonFoodKg)||!Array.isArray(a.products)||a.products.length>50)return blank(["Ugyldig eller manglende avgrensning for "+k]);
  let inputKg=a.selectedQuantity;
  if(k==="milk"&&a.selectedQuantity>0){
   if(!Number.isFinite(a.kgPerLiter)||a.kgPerLiter<=0||a.kgPerLiter>2||!nonempty(a.densityNote))return blank(["Kumelk krever uttrykkelig antatt kg/liter og begrunnelse"]);
   inputKg=a.selectedQuantity*a.kgPerLiter;
   if(!mass(inputKg))return blank(["Melkemasse må kunne avstemmes i tidels kg uten skjult avrunding"]);
  }
  const ids=new Set();
  for(const p of a.products){
   if(!p||!nonempty(p.id)||ids.has(p.id)||!allowed[k].includes(p.foodId)||!mass(p.kg)||p.kg<=0||p.sameFoodForm!==true||!nonempty(p.mappingNote))return blank(["Ugyldig spiselig produkt eller vareform for "+k]);
   ids.add(p.id);
   lots.push({id:k+":"+p.id,foodId:p.foodId,kg:p.kg,weightBasis:"edible-as-described",sameFoodForm:true,mappingNote:p.mappingNote,period:plan.period,geography:plan.geography,boundary:plan.boundary});
  }
  const edibleKg=sum(a.products.map(p=>p.kg));
  if(sum([edibleKg,a.byproductKg,a.lossKg,a.nonFoodKg])!==Math.round(inputKg*10)/10)return blank(["Masseavvik for "+k]);
  balances.push({id:k,selectedQuantity:a.selectedQuantity,deliveryQuantity:v,deliveryUnit:k==="milk"?"liter":"kg",inputKg:Math.round(inputKg*10)/10,edibleKg,byproductKg:a.byproductKg,lossKg:a.lossKg,nonFoodKg:a.nonFoodKg});
 }
 return {status:"hypothetical-livestock-food",issues:[],balances,lots,edibleKg:sum(lots.map(x=>x.kg)),nutritionPlan:lots.length?{basis:"scenario",period:plan.period,geography:plan.geography,boundary:plan.boundary,disjointLots:true,lots}:null,excluded:{goatMilkLiters:data.goatMilkLiters,woolKg:data.woolKg},actualWorkMinutes:null,physicalSupply:null,selfSufficiency:null,localShare:null};
}
export function calculateLivestockNutrition(data,plan,registers){const food=reconcileLivestockFood(data,plan);return {food,nutrition:food.nutritionPlan?calculateLibraryNutrients(...registers,food.nutritionPlan):null};}
