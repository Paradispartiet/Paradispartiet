import {readNutritionProfiles} from './paradis-nutrition-profiles.mjs';
import {readFoodLibrary} from './paradis-food-library.mjs';
function calculateNutrientScenario(reg,plan={},definitions=null){
 const blank=(issues)=>({status:"incomplete",issues,edibleKg:null,totals:null,physicalSupply:null,selfSufficiency:null,actualWorkMinutes:null,localShare:null});
 const issues=[],nonempty=s=>typeof s==="string"&&s.trim().length>0;
 if(plan.basis!=="scenario"||!nonempty(plan.period)||!nonempty(plan.geography)||!nonempty(plan.boundary)||plan.disjointLots!==true)return blank(["Avgrenset scenario og kontroll mot dobbelttelling kreves"]);
 if(!Array.isArray(plan.lots)||!plan.lots.length||plan.lots.length>1000)return blank(["Angi minst én matvarepost"]);
 const metrics=["energy-kcal","protein","fat","carbohydrate","fiber","water","vitamin-d","vitamin-b12","vitamin-c","folate","calcium","iron","iodine","selenium","zinc","magnesium","potassium","sodium","phosphorus","omega-3","omega-6","epa","dha"];
 const units=Object.fromEntries(metrics.map(k=>[k,k==="energy-kcal"?"kcal":["vitamin-d","vitamin-b12","folate","iodine","selenium"].includes(k)?"µg":["vitamin-c","calcium","iron","zinc","magnesium","potassium","sodium","phosphorus"].includes(k)?"mg":"g"]));
 if(definitions){metrics.splice(0,metrics.length,...definitions.map(d=>d.metric));for(const d of definitions)units[d.metric]=d.unit;}
 const seen=new Set(),items=[];
 for(const lot of plan.lots){
  const f=reg.profiles.find(p=>p.id===lot.foodId);
  if(!f||!nonempty(lot.id)||seen.has(lot.id)||!nonempty(lot.mappingNote)||lot.sameFoodForm!==true||lot.period!==plan.period||lot.geography!==plan.geography||lot.boundary!==plan.boundary||!Number.isFinite(lot.kg)||lot.kg<0||lot.kg>1e9){issues.push("Ugyldig eller ikke avstemt matvarepost "+String(lot.id));continue;}
  seen.add(lot.id);
  let edibleKg=null;
  if(lot.weightBasis==="edible-as-described")edibleKg=lot.kg;
  else if(lot.weightBasis==="as-described-before-trimming"){
   const pct=f.rows.find(r=>r.metric==="edible-part")?.value;
   if(Number.isFinite(pct)&&pct>=0&&pct<=100)edibleKg=lot.kg*pct/100;
  }
  if(edibleKg===null){issues.push("Spiselig vekt eller dokumentert spiselig andel mangler for "+lot.id);continue;}
  items.push({id:lot.id,foodId:lot.foodId,edibleKg,rows:f.rows});
 }
 if(issues.length)return blank(issues);
 const totals=metrics.map(metric=>{
  const missing=[],flagged=[];let amount=0;
  for(const item of items){
   const row=item.rows.find(r=>r.metric===metric);
   if(!row||row.value===null||!Number.isFinite(row.value)||row.value<0||row.unit!==units[metric]||row.basis!=="per-100g-edible-food"){missing.push(item.id);continue;}
   if(row.qualityFlag){flagged.push(item.id);continue;}
   amount+=item.edibleKg*10*row.value;
  }
  return {metric,unit:units[metric],value:missing.length||flagged.length?null:amount,missingLots:missing,flaggedLots:flagged};
 });
 return {status:"planning-scenario",issues:[],edibleKg:items.reduce((s,r)=>s+r.edibleKg,0),totals,physicalSupply:null,selfSufficiency:null,actualWorkMinutes:null,localShare:null};
}
export function calculateFoodNutrients(macro,micro,plan){return calculateNutrientScenario(readNutritionProfiles(macro,micro),plan);}

export function calculateLibraryNutrients(macro,micro,extra,extension,plan){const lib=readFoodLibrary(macro,micro,extra,extension);return calculateNutrientScenario(lib,plan,lib.profiles[0].rows.filter(r=>r.metric!=='edible-part'));}
