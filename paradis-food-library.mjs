import {readExtendedNutritionProfiles} from './paradis-nutrition-profiles-extended.mjs';
const labels={"grain":"Korn","potato":"Potet","beef":"Storfe","pork":"Svin","poultry":"Fjørfe","seafood":"Sjømat","pulses":"Belgfrukter","vegetables":"Grønnsaker","fruit":"Frukt og bær","eggs":"Egg","dairy":"Meieri","nuts":"Nøtter","oils":"Oljer og fett","lamb":"Lam"};
function appendFoodLibrary(existing,macro,extension){
 const check=(ok,msg)=>{if(!ok)throw Error(msg)},nullKeys=["physicalSupply","selfSufficiency","actualWorkMinutes","localShare"];
 check(existing.fields===720&&existing.numericValues===716&&existing.profiles.length===20,"Ugyldig opprinnelig bibliotek");
 check(extension?.version===1&&extension.scope==="food-composition-library-not-production"&&extension.status==="source-cell-checked-food-composition-extension"&&extension.profileCount===31&&extension.fields===1116&&extension.numericValues===1116&&extension.missingValues===0&&nullKeys.every(k=>extension[k]===null),"Ugyldig matvareutvidelse");
 check(extension.baselineSourceRun===macro.sourceRun&&extension.baselineSourceCommit===macro.sourceCommit&&extension.baselineArtifact?.id===macro.artifact.id&&extension.baselineArtifact?.sha256===macro.artifact.sha256,"Ulik kildeversjon");
 check(["foods","nutrients","sources"].every(k=>extension.sources?.[k]?.sha256===macro.sources[k].sha256),"Ulik rådatafil");
 const original=existing.profiles[0].rows;
 check(extension.metrics?.length===36&&extension.metrics.every((d,i)=>d.metric===original[i].metric&&d.unit===original[i].unit&&d.nutrientId===original[i].nutrientId),"Feil måledefinisjoner");
 check(extension.sourceIds?.length===56&&new Set(extension.sourceIds).size===56&&extension.profiles?.length===31,"Ugyldig registerdekning");
 const seen=new Set(existing.profiles.map(f=>f.id)),used=new Set(),result=[...existing.profiles];
 for(const f of extension.profiles){
  check(/^\d{2}\.\d{3}$/.test(f.foodId)&&!seen.has(f.foodId)&&Object.hasOwn(labels,f.group)&&typeof f.foodName==="string"&&f.foodName.trim()&&f.cells?.length===36,"Ugyldig matvareidentitet");
  seen.add(f.foodId);
  const rows=f.cells.map((cell,i)=>{
   const d=original[i];check(Array.isArray(cell)&&cell.length===2,"Ugyldig celle");
   const [value,sourceId]=cell;
   check(Number.isFinite(value)&&value>=0&&(!["g","%"].includes(d.unit)||value<=100)&&extension.sourceIds.includes(sourceId),"Ugyldig verdi "+f.foodId+" "+d.metric);
   used.add(sourceId);
   return {id:"MVT:"+f.foodId+":"+d.metric,foodId:f.foodId,foodName:f.foodName,group:f.group,metric:d.metric,nutrientId:d.nutrientId,unit:d.unit,basis:d.metric==="edible-part"?"percent-of-food-as-described":"per-100g-edible-food",value,sourceId,status:"source-numeric",label:d.label,calculationAllowed:false,physicalSupply:null,selfSufficiency:null,actualWorkMinutes:null,localShare:null};
  });
  const value=k=>rows.find(r=>r.metric===k).value;
  check(value("epa")+value("dha")<=value("omega-3")+0.015,"Nytt fettsyreavvik krever eksplisitt kontroll");
  result.push({id:f.foodId,name:f.foodName,group:f.group,groupLabel:labels[f.group],rows,flags:[]});
 }
 check(result.length===51&&used.size===56,"Ufullstendig matvarebibliotek");
 return {...existing,profiles:result,fields:1836,numericValues:1832};
}
export function filterFoodLibrary(data,group="",query=""){
 const q=String(query).trim().toLocaleLowerCase("nb-NO");
 return data.profiles.filter(f=>(!group||group===f.group)&&(!q||(f.name+" "+f.groupLabel+" "+f.id).toLocaleLowerCase("nb-NO").includes(q)));
}
export function readFoodLibrary(macro,micro,extra,extension){return appendFoodLibrary(readExtendedNutritionProfiles(macro,micro,extra),macro,extension);}
