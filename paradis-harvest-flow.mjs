import {reconcileFoodStream} from './paradis-food-stream.mjs';
import {calculateLibraryNutrients} from './paradis-nutrition-balance.mjs';
export const harvestFlowKeys=Object.freeze(["seed","feed","loss","otherNonFood","closingStock","humanFood","processingOut"]);
const flowKeys=harvestFlowKeys;
const conversionKeys=["edible","byproduct","loss"];
export const harvestCropForms=Object.freeze({"wheat":{"direct":"05.009","processed":null},"barley":{"direct":null,"processed":"05.001"},"oats":{"direct":null,"processed":"05.003"},"potato":{"direct":"06.004","processed":null}});
const cropForms=harvestCropForms;
function allocateHarvest(land,plan={},reconcile){
 const blank=issues=>({status:"incomplete",issues,balances:null,lots:null,edibleKg:null,grossHarvestKg:null,actualWorkMinutes:null,physicalSupply:null,selfSufficiency:null,localShare:null});
 const nonempty=s=>typeof s==="string"&&s.trim().length>0;
 const mass=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e12;
 if(land?.status!=="hypothetical-land-conversion"||!Array.isArray(land.harvests)||land.harvests.length!==4||new Set(land.harvests.map(x=>x.id)).size!==4||land.harvests.some(x=>!Object.hasOwn(cropForms,x.id)||!mass(x.grossHarvestKg))||!mass(land.grossHarvestKg)||land.harvests.reduce((s,x)=>s+x.grossHarvestKg,0)!==land.grossHarvestKg)return blank(["Krever gyldig avlingsscenario i hele kg, uten skjult avrunding"]);
 if(plan.basis!=="scenario"||!nonempty(plan.period)||!nonempty(plan.geography)||!nonempty(plan.boundary)||plan.disjointFlows!==true||plan.noAddedMass!==true)return blank(["Angi periode, geografi, systemgrense og bekreft masseavgrensning"]);
 const active=land.harvests.filter(h=>h.grossHarvestKg>0);
 if(!active.length)return blank(["Ingen positiv avling å fordele"]);
 if(!plan.crops||Object.keys(plan.crops).length!==active.length||active.some(h=>!Object.hasOwn(plan.crops,h.id)))return blank(["Alle og bare aktive vekster må fordeles"]);
 const issues=[],balances=[],lots=[];
 for(const h of active){
  const p=plan.crops[h.id],forms=cropForms[h.id];
  if(!p||!nonempty(p.note)||!p.flows||Object.keys(p.flows).length!==flowKeys.length||flowKeys.some(k=>!mass(p.flows[k]))){issues.push(h.id+": alle sju strømmer og forklaring må angis");continue;}
  const context={productId:h.id,weightBasis:"harvest-mass-as-referenced",period:plan.period,geography:plan.geography,boundary:plan.boundary};
  const values={production:h.grossHarvestKg,imports:0,openingStock:0,exports:0,...p.flows};
  const flows=Object.fromEntries(Object.entries(values).map(([k,kg])=>[k,{id:h.id+":"+k,kg,...context,note:["imports","openingStock","exports"].includes(k)?"Avgrenset til årets hypotetiske egenavling":p.note}]));
  const r=reconcile({...context,basis:"scenario",scope:"local",sameProduct:true,sameWeightBasis:true,disjointFlows:true,stockBoundaryReviewed:true,flows});
  if(r.status!=="scenario-balance"){issues.push(h.id+": "+r.status+"; avvik "+(r.unallocatedKg??"ukjent")+" kg");continue;}
  const conversions=[];
  for(const [kind,flow] of [["direct","humanFood"],["processed","processingOut"]]){
   const input=p.flows[flow],v=p[kind];
   if(input===0){if(v!==null){issues.push(h.id+": nullstrøm krever ingen omregning");}continue;}
   if(!v||!nonempty(v.note)||v.inputFormConfirmed!==true||v.foodId!==forms[kind]||!forms[kind]||!v.outputs||Object.keys(v.outputs).length!==conversionKeys.length||conversionKeys.some(k=>!mass(v.outputs[k]))){issues.push(h.id+": dokumenter scenarioets vareform og alle tre omregningsmengder for "+kind);continue;}
   if(conversionKeys.reduce((s,k)=>s+v.outputs[k],0)!==input){issues.push(h.id+": omregningen av "+kind+" er ikke masseavstemt");continue;}
   conversions.push({kind,inputKg:input,foodId:v.foodId,...v.outputs,note:v.note});
   if(v.outputs.edible>0)lots.push({id:h.id+":"+kind,foodId:v.foodId,kg:v.outputs.edible,weightBasis:"edible-as-described",sameFoodForm:true,mappingNote:v.note,period:plan.period,geography:plan.geography,boundary:plan.boundary});
  }
  balances.push({crop:h.id,grossHarvestKg:h.grossHarvestKg,flows:{...p.flows},conversions});
 }
 if(issues.length)return blank(issues);
 return {status:"hypothetical-edible-harvest",issues:[],grossHarvestKg:land.grossHarvestKg,balances,lots,edibleKg:lots.reduce((s,x)=>s+x.kg,0),nutritionPlan:lots.length?{basis:"scenario",period:plan.period,geography:plan.geography,boundary:plan.boundary,disjointLots:true,lots}:null,actualWorkMinutes:null,physicalSupply:null,selfSufficiency:null,localShare:null};
}
export function reconcileHarvest(land,plan){return allocateHarvest(land,plan,reconcileFoodStream);}
export function calculateHarvestNutrition(land,plan,registers){
 const harvest=reconcileHarvest(land,plan);
 if(harvest.status!=="hypothetical-edible-harvest"||!harvest.nutritionPlan)return {harvest,nutrition:null};
 return {harvest,nutrition:calculateLibraryNutrients(...registers,harvest.nutritionPlan)};
}
