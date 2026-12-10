import {readNutritionProfiles} from './paradis-nutrition-profiles.mjs';
const defs=[["vitamin-a","Vitamin A","RAE","Vit A"],["vitamin-e","Vitamin E","mg-ATE","Vit E"],["vitamin-b1","Vitamin B1","mg","Vit B1"],["vitamin-b2","Vitamin B2","mg","Vit B2"],["vitamin-b6","Vitamin B6","mg","Vit B6"],["niacin-equivalent","Niacinekvivalenter","mg","NIAEQ"],["copper","Kobber","mg","Cu"],["saturated-fat","Mettet fett","g","Mettet"],["monounsaturated-fat","Enumettet fett","g","Enumet"],["polyunsaturated-fat","Flerumettet fett","g","Flerum"],["salt","Salt","g","NaCl"],["sugars","Sukkerarter","g","Mono+Di"]];
function appendAdditionalNutrition(base,macro,extra){
 const check=(ok,msg)=>{if(!ok)throw Error(msg);};
 const nulls=["physicalSupply","selfSufficiency","actualWorkMinutes","localShare"];
 check(base.fields===480&&base.numericValues===476&&base.missingValues===4&&base.flaggedValues===3&&base.profiles.length===20,"Ugyldig grunnregister");
 check(extra?.version===1&&extra.scope==="food-composition-additional-reference-not-production"&&extra.status==="source-cell-checked-food-composition-extension"&&extra.fields===240&&extra.numericValues===240&&extra.missingValues===0&&extra.rows?.length===240&&nulls.every(k=>extra[k]===null),"Ugyldig tilleggsregister");
 check(extra.baselineSourceRun===macro.sourceRun&&extra.baselineSourceCommit===macro.sourceCommit&&extra.baselineArtifact?.id===macro.artifact.id&&extra.baselineArtifact.sha256===macro.artifact.sha256,"Ulik kildeversjon");
 check(["foods","nutrients","sources"].every(k=>extra.sources?.[k]?.sha256===macro.sources[k].sha256),"Ulik rådatafil");
 check(extra.metrics?.length===12&&defs.every(([metric,,unit,nutrientId])=>extra.metrics.some(d=>d.metric===metric&&d.unit===unit&&d.nutrientId===nutrientId)),"Ulik måledefinisjon");
 check(extra.sourceIds?.length===28&&new Set(extra.sourceIds).size===28,"Ugyldige kilde-ID-er");
 const profiles=base.profiles.map(f=>({...f,rows:[...f.rows]})),byId=new Map(profiles.map(f=>[f.id,f]));
 const seen=new Set(profiles.flatMap(f=>f.rows.map(r=>r.id))),used=new Set();
 for(const row of extra.rows){
  const d=defs.find(x=>x[0]===row.metric),f=byId.get(row.foodId);
  check(d&&f&&f.name===row.foodName&&f.group===row.group&&row.id==="MVT:"+row.foodId+":"+row.metric&&!seen.has(row.id),"Ugyldig eller duplisert matvarefelt");
  check(row.unit===d[2]&&row.nutrientId===d[3]&&row.basis==="per-100g-edible-food"&&row.status==="source-numeric"&&Number.isFinite(row.value)&&row.value>=0&&(row.unit!=="g"||row.value<=100)&&extra.sourceIds.includes(row.sourceId)&&nulls.every(k=>row[k]===null),"Ugyldig næringsverdi "+row.id);
  seen.add(row.id);used.add(row.sourceId);f.rows.push({...row,label:d[1],calculationAllowed:false});
 }
 check(seen.size===720&&used.size===28&&profiles.every(f=>f.rows.length===36),"Ufullstendig næringsprofil");
 return {...base,profiles,fields:720,numericValues:716};
}
export function readExtendedNutritionProfiles(macro,micro,extra){return appendAdditionalNutrition(readNutritionProfiles(macro,micro),macro,extra);}
