export const feedAnimalGroups=Object.freeze(["dairy-cows","suckler-cows","other-cattle","sheep","other-animals"]);
export const feedClasses=Object.freeze(["roughage","concentrate","other"]);
const categories=feedAnimalGroups,feeds=feedClasses;
export function readFeedReference(farm,national){
 const check=(v,msg)=>{if(!v)throw Error(msg)};
 check(farm?.region==="4224"&&farm.rows?.length===30&&national?.region==="NO"&&String(national.year)==="2025","Ugyldig kilderegister");
 const row=id=>{const a=farm.rows.filter(r=>r.metric===id&&r.year===2025&&r.region==="4224");check(a.length===1&&Number.isSafeInteger(a[0].value)&&a[0].value>=0,"Ugyldig kilde "+id);return a[0];};
 const area=row("meadow-total"),full=row("fully-cultivated-meadow"),other=row("other-meadow");
 check([area,full,other].every(r=>r.unit==="daa")&&area.value===full.value+other.value,"Arealavvik");
 const stocks=categories.slice(0,4).map(id=>row(id));check(stocks.every(r=>r.unit==="animals")&&stocks.slice(0,3).reduce((s,r)=>s+r.value,0)===row("cattle").value,"Bestandsavvik");
 const y=national.rows.filter(r=>r.id==="13648:1");check(y.length===1&&y[0].quantityKind==="yield-per-decare"&&y[0].unit.base==="kg"&&y[0].codes.Tid==="2025"&&y[0].labels.VekstarDekar==="Eng til slått rekna som tørrstoff"&&Number.isFinite(y[0].value)&&y[0].value>0,"Ugyldig avlingsreferanse");
 return {meadowDaa:area.value,fullDaa:full.value,otherDaa:other.value,stocks:stocks.map(r=>({id:r.metric,label:r.label,pointCount:r.value,referenceId:r.id})),cutYieldKgDMPerDaa:y[0].value,yieldReferenceId:y[0].id,actualWorkMinutes:null,physicalSupply:null,selfSufficiency:null,localShare:null};
}
export function reconcileFeedScenario(data,plan={}){
 const blank=issues=>({status:"incomplete",issues,area:null,groups:null,balances:null,cutGrossKgDM:null,displacedCutKgDM:null,actualWorkMinutes:null,physicalSupply:null,selfSufficiency:null,localShare:null});
 const num=n=>Number.isFinite(n)&&n>=0&&n<=1e10,nonempty=s=>typeof s==="string"&&s.trim().length>0,exact=(obj,keys)=>obj&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k)),sum=xs=>xs.reduce((s,v)=>s+v,0),eq=(a,b)=>Math.abs(a-b)<=1e-6;
 if(plan.basis!=="scenario"||!nonempty(plan.period)||!nonempty(plan.boundary)||!Number.isSafeInteger(plan.days)||plan.days<1||plan.days>366||plan.disjointLand!==true||plan.disjointAnimalGroups!==true||plan.disjointFeedFlows!==true||plan.completeFeedBoundary!==true||plan.acceptNonLocalCutYield!==true)return blank(["Angi periode, avgrensning og bekreft at areal, dyregrupper og fôrstrømmer ikke overlapper"]);
 const a=plan.area;
 const areaKeys=["cutFull","pastureFull","otherFull","cutOther","pastureOther","otherOther","convertedCut","convertedPasture","convertedOther"];
 if(!exact(a,areaKeys)||areaKeys.some(k=>!num(a[k]))||!eq(sum([a.cutFull,a.pastureFull,a.otherFull]),data.fullDaa)||!eq(sum([a.cutOther,a.pastureOther,a.otherOther]),data.otherDaa)||a.convertedCut>a.cutFull||a.convertedPasture>a.pastureFull||a.convertedOther>a.otherFull)return blank(["Fordel hele engarealet og angi omlegging innenfor hver fulldyrket kategori"]);
 if(plan.landConversionDaa!==null&&(!num(plan.landConversionDaa)||!eq(plan.landConversionDaa,a.convertedCut+a.convertedPasture+a.convertedOther)))return blank(["Omlegging samsvarer ikke med arealscenario"]);
 const cutDaa=a.cutFull+a.cutOther-a.convertedCut,pastureDaa=a.pastureFull+a.pastureOther-a.convertedPasture;
 const cutGrossKgDM=cutDaa*data.cutYieldKgDMPerDaa,displacedCutKgDM=a.convertedCut*data.cutYieldKgDMPerDaa;
 if(!num(plan.cutLossKgDM)||plan.cutLossKgDM>cutGrossKgDM||!num(plan.pastureIntakeKgDM)||!nonempty(plan.pastureNote)||(pastureDaa===0&&plan.pastureIntakeKgDM!==0))return blank(["Angi tap ved slått/lagring og eksplisitt antatt opptak på beite"]);
 if(!exact(plan.animals,categories))return blank(["Alle fem adskilte dyregrupper må behandles"]);
 const groups=[];
 for(const id of categories){
  const g=plan.animals[id];
  if(!g||!num(g.animalDays)||g.animalDays>plan.days*1e7||!nonempty(g.note)||!exact(g.kgDMPerAnimalDay,feeds)||feeds.some(k=>!num(g.kgDMPerAnimalDay[k]))||(g.animalDays>0&&sum(feeds.map(k=>g.kgDMPerAnimalDay[k]))===0)||(g.animalDays===0&&feeds.some(k=>g.kgDMPerAnimalDay[k]!==0)))return blank(["Ugyldig dyredøgn eller fôrrasjon for "+id]);
  const demand=Object.fromEntries(feeds.map(k=>[k,g.animalDays*g.kgDMPerAnimalDay[k]]));
  if(Object.values(demand).some(v=>!num(v)))return blank(["Fôrbehov utenfor beregningsgrense"]);
  groups.push({id,animalDays:g.animalDays,demandKgDM:demand});
 }
 if(!exact(plan.flows,feeds))return blank(["Alle tre fôrtyper må avstemmes"]);
 const balances=[];
 for(const id of feeds){
  const f=plan.flows[id],keys=["openingStock","purchased","otherLocal","closingStock","sold","postSupplyLoss"];
  if(!exact(f,keys)||keys.some(k=>!num(f[k]))||!nonempty(plan.flowNotes?.[id]))return blank(["Alle fôrstrømmer og forutsetninger må angis for "+id]);
  const harvested=id==="roughage"?cutGrossKgDM-plan.cutLossKgDM:0,pasture=id==="roughage"?plan.pastureIntakeKgDM:0,demand=sum(groups.map(g=>g.demandKgDM[id]));
  // Pasture is intake, not inventory: cannot be sold, stored or lost again.
  if(pasture>demand+1e-6)return blank(["Beiteopptak overstiger grovfôrbehov"]);
  const available=harvested+f.openingStock+f.purchased+f.otherLocal;
  const required=demand-pasture+f.closingStock+f.sold+f.postSupplyLoss;
  const difference=available-required;
  balances.push({id,unit:"kg dry matter",harvested,pasture,demand,available,required,difference:Math.abs(difference)<=1e-6?0:difference});
 }
 return {status:balances.every(x=>x.difference===0)?"balanced-feed-scenario":"unbalanced-feed-scenario",issues:[],area:{cutDaa,pastureDaa,convertedDaa:a.convertedCut+a.convertedPasture+a.convertedOther},groups,balances,cutGrossKgDM,displacedCutKgDM,actualWorkMinutes:null,physicalSupply:null,selfSufficiency:null,localShare:null};
}
