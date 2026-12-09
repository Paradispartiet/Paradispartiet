const metricDefs=[["energy-kcal","Energi","kcal",null],["edible-part","Spiselig andel","%",null],["protein","Protein","g","Protein"],["fat","Fett","g","Fett"],["carbohydrate","Karbohydrat","g","Karbo"],["fiber","Kostfiber","g","Fiber"],["water","Vann","g","Vann"],["vitamin-d","Vitamin D","µg","Vit D"],["vitamin-b12","Vitamin B12","µg","Vit B12"],["vitamin-c","Vitamin C","mg","Vit C"],["folate","Folat","µg","Folat"],["calcium","Kalsium","mg","Ca"],["iron","Jern","mg","Fe"],["iodine","Jod","µg","I"],["selenium","Selen","µg","Se"],["zinc","Sink","mg","Zn"],["magnesium","Magnesium","mg","Mg"],["potassium","Kalium","mg","K"],["sodium","Natrium","mg","Na"],["phosphorus","Fosfor","mg","P"],["omega-3","Omega-3","g","Omega-3"],["omega-6","Omega-6","g","Omega-6"],["epa","EPA","g","C20:5n-3Eikosapentaensyre"],["dha","DHA","g","C22:6n-3Dokosaheksaensyre"]];
export function readNutritionProfiles(macro,micro){
 const check=(v,m)=>{if(!v)throw Error(m);};
 const nulls=["physicalSupply","selfSufficiency","actualWorkMinutes","localShare"];
 const groupLabels={grain:"Korn",potato:"Potet",beef:"Storfe",pork:"Svin",poultry:"Fjørfe",seafood:"Sjømat"};
 check(macro?.version===1&&micro?.version===1&&macro.status==="source-cell-checked-food-composition"&&micro.status==="source-cell-checked-food-composition-extension"&&macro.scope==="food-composition-reference-not-production"&&micro.scope==="food-composition-micronutrients-not-production","Ugyldige næringsregistre");
 check(nulls.every(k=>macro[k]===null&&micro[k]===null),"Ukjente forsyningsverdier må forbli null");
 check(macro.sourceRun===micro.baselineSourceRun&&macro.sourceCommit===micro.baselineSourceCommit&&macro.artifact.id===micro.baselineArtifact.id&&macro.artifact.sha256===micro.baselineArtifact.sha256,"Ulik kildeversjon");
 check(["foods","nutrients","sources"].every(k=>/^[a-f0-9]{64}$/.test(macro.sources[k]?.sha256)&&macro.sources[k].sha256===micro.sources[k]?.sha256),"Ulik rådatafil");
 check(macro.rows.length===140&&micro.rows.length===340&&macro.numericValues===136&&macro.missingValues===4&&micro.numericValues===340&&micro.missingValues===0,"Ugyldig feltantall");
 const defs=new Map(metricDefs.map(([id,label,unit,nutrientId],i)=>[id,{label,unit,nutrientId,macro:i<7}]));
 const profiles=new Map(),seen=new Set();
 for(const [rows,isMacro] of [[macro.rows,true],[micro.rows,false]])for(const r of rows){
  const d=defs.get(r.metric),base=r.metric==="edible-part"?"percent-of-food-as-described":"per-100g-edible-food";
  check(d&&d.macro===isMacro&&r.unit===d.unit&&r.nutrientId===d.nutrientId&&r.basis===base&&r.id==="MVT:"+r.foodId+":"+r.metric&&!seen.has(r.id)&&nulls.every(k=>r[k]===null),"Ugyldig felt "+r.id);
  check(/^\d{2}\.\d{3}$/.test(r.foodId)&&typeof r.foodName==="string"&&r.foodName&&Object.hasOwn(groupLabels,r.group),"Ugyldig matvareidentitet");seen.add(r.id);
  if(r.value===null)check(r.metric==="edible-part"&&r.status==="missing"&&r.sourceId===null,"Uventet manglende felt");
  else check(Number.isFinite(r.value)&&r.value>=0&&(r.unit!=="%"||r.value<=100)&&r.status==="source-numeric"&&(isMacro?Object.hasOwn(macro.sourceRecords,r.sourceId):micro.sourceIds.includes(r.sourceId)),"Ugyldig kildeverdi "+r.id);
  if(!profiles.has(r.foodId))profiles.set(r.foodId,{id:r.foodId,name:r.foodName,group:r.group,groupLabel:groupLabels[r.group],rows:[],flags:[]});
  const f=profiles.get(r.foodId);check(f.name===r.foodName&&f.group===r.group,"Matvareidentiteten avviker");
  f.rows.push({...r,label:d.label,calculationAllowed:false,sourceDescription:macro.sourceRecords[r.sourceId]?.description??null});
 }
 check(profiles.size===20&&seen.size===480&&[...profiles.values()].every(f=>f.rows.length===24),"Ufullstendige profiler");
 check([...profiles.values()].flatMap(f=>f.rows).filter(r=>r.value===null).length===4,"Feil antall manglende verdier");
 check(micro.qualityFlags?.length===1,"Uventet avviksregister");
 const flag=micro.qualityFlags[0],f=profiles.get(flag.foodId);
 check(f&&flag.foodId==="04.114"&&flag.code==="component-sum-exceeds-total"&&flag.calculationAllowed===false&&flag.metrics?.length===3&&["omega-3","epa","dha"].every(k=>flag.metrics.includes(k)),"Ugyldig avviksmerking");
 const val=k=>f.rows.find(r=>r.metric===k).value;
 check(val("omega-3")===flag.total&&Math.abs(val("epa")+val("dha")-flag.components)<1e-9&&flag.components>flag.total,"Kildeavvik stemmer ikke");
 f.flags.push({...flag});for(const r of f.rows)if(flag.metrics.includes(r.metric))r.qualityFlag=flag.code;
 // This view is reference-only: even unflagged source cells are not automatically eligible for supply conversion.
 return {profiles:[...profiles.values()],fields:480,numericValues:476,missingValues:4,flaggedValues:3,sourceRun:macro.sourceRun,retrievedAtUtc:macro.retrievedAtUtc,physicalSupply:null,selfSufficiency:null,actualWorkMinutes:null,localShare:null};
}
