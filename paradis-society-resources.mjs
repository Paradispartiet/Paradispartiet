import {scenario} from './paradis-scenario.mjs';
// R17.0: common annual boundary; no automatic conversion of observed production to usable supply.
export const otherSectors=Object.freeze(['food-chain','transport','industry','services-other']);
export const importGoods=Object.freeze(['diesel','roughage-dm','concentrate-dm','mineral-fertilizer-N','mineral-fertilizer-P','mineral-fertilizer-K']);
const text=v=>typeof v==='string'&&v.trim().length>0;
const q=v=>v===null||(Number.isFinite(v)&&v>=0&&v<=1e15);
const req=(v,m)=>{if(!v)throw Error(m)};
const check=(o,ks,m)=>req(o&&ks.every(k=>Object.hasOwn(o,k)&&q(o[k])),m);
const sum=a=>a.reduce((s,v)=>s+v,0);
const tally=a=>({value:a.includes(null)?null:sum(a),knownSubtotal:sum(a.filter(v=>v!==null)),unknown:a.filter(v=>v===null).length});
const delta=(a,b)=>a===null||b===null?null:a-b;
const exact=(o,keys)=>o&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const num=v=>q(v)?v:null;
function flows(r,kind){
 const keys=['opening','local','imports','closing','exports','loss'];
 check(r,keys,'Ugyldig '+kind+'-strøm');req(text(r.source),'Grunnlag mangler: '+kind);
 const supply=tally([r.opening,r.local,r.imports]),outside=tally([r.closing,r.exports,r.loss]);
 const available=delta(supply.value,outside.value);
 return {supply,outside,available,negative:available!==null&&available<0,importShareOfNewSupply:r.local===null||r.imports===null||r.local+r.imports===0?null:r.imports/(r.local+r.imports),source:r.source};
}
export function reconcileSocietyResources(input,ag,p){
 const blank=issue=>({status:'incomplete',issues:[issue],labor:null,electricity:null,food:null,imports:null,actualWorkMinutes:null,selfSufficiency:null,physicalSupply:null});
 try{
  const ref=scenario(input);
  req(p?.basis==='scenario'&&p.days===365&&text(p.period)&&text(p.boundary)&&p.population===input.population,'Felles 365-dagers scenario, befolkning og systemgrense kreves');
  req(p.disjointSectors===true&&p.disjointFood===true&&p.disjointElectricity===true&&p.sameAgricultureBoundary===true&&p.completeBoundary===true,'Bekreft adskilte og fullstendige strømmer, også ukjente');
  req(ag&&['partial-resource-scenario','unbalanced-resource-scenario','reconciled-resource-scenario'].includes(ag.status)&&ag.period===p.period&&ag.boundary===p.boundary&&ag.days===365&&ag.sections?.electricity&&ag.sections?.diesel,'Jordbruksscenario mangler eller har annen periode/systemgrense');
  const aHours=ag.personHours?.value,aPower=ag.sections.electricity.consumption?.value,aDiesel=ag.sections.diesel.consumption?.value;
  req(q(aHours)&&q(aPower)&&q(aDiesel),'Ugyldige jordbruksverdier');
  req(exact(p.sectors,otherSectors),'Alle øvrige sektorer må behandles');
  const sectors=otherSectors.map(id=>{const r=p.sectors[id];check(r,['personHours','electricityKWh'],'Ugyldig sektor: '+id);req(text(r.source),'Grunnlag mangler: '+id);return {id,...r};});
  check(p,['housingElectricityKWh','otherAvailableWorkHours'],'Ugyldig bolig/arbeidsgrunnlag');
  req(text(p.workSource)&&text(p.housingSource),'Arbeids- og boliggrunnlag kreves');
  const workDemand=tally([aHours,...sectors.map(s=>s.personHours)]);
  // The available total is a theoretical contribution scenario, not measured workforce.
  const workAvailable=tally([ref.annualHours,p.otherAvailableWorkHours]);
  const labor={agricultureHours:aHours,sectors,required:workDemand,available:workAvailable,marginHours:delta(workAvailable.value,workDemand.value),theoreticalHours:ref.annualHours};
  const powerDemand=tally([aPower,p.housingElectricityKWh,...sectors.map(s=>s.electricityKWh)]);
  const power=flows(p.electricity,'strøm');
  const electricity={...power,agricultureKWh:aPower,housingKWh:p.housingElectricityKWh,housingEnergyReferenceKWh:ref.homeEnergyKwh,required:powerDemand,marginKWh:delta(power.available,powerDemand.value)};
  // Local food must be usable edible kcal at a single handoff; raw delivery mass is not food availability.
  const f=flows(p.food,'mat');
  const food={...f,requiredKcal:ref.foodKcal,marginKcal:delta(f.available,ref.foodKcal)};
  req(exact(p.imports,importGoods),'Alle importvaregrupper må behandles');
  const imports=importGoods.map(id=>{
   const r=p.imports[id];check(r,['totalUse','externalOriginUse'],'Ugyldig varestrøm: '+id);req(text(r.source),'Importgrunnlag mangler: '+id);
   req(r.totalUse===null||r.externalOriginUse===null||r.externalOriginUse<=r.totalUse,'Ekstern opprinnelse overstiger bruk: '+id);
   return {id,unit:id==='diesel'?'liter':'kg',...r,externalUseShare:r.totalUse===null||r.externalOriginUse===null||r.totalUse===0?null:r.externalOriginUse/r.totalUse};
  });
  const diesel=imports.find(r=>r.id==='diesel');
  req(diesel.totalUse===null||aDiesel===null||diesel.totalUse>=aDiesel,'Samfunnets dieselbruk kan ikke være mindre enn jordbrukets');
  const margins=[labor.marginHours,electricity.marginKWh,food.marginKcal];
  const hasGap=ag.status==='unbalanced-resource-scenario'||power.negative||f.negative||margins.some(v=>v!==null&&v< -1e-7);
  const missing=ag.status!=='reconciled-resource-scenario'||margins.includes(null)||aDiesel===null||diesel.totalUse===null||imports.some(r=>r.totalUse===null||r.externalOriginUse===null);
  return {status:hasGap?'resource-gap-scenario':missing?'partial-society-scenario':'annual-society-scenario',issues:[],period:p.period,boundary:p.boundary,population:p.population,labor,electricity,food,imports,agricultureStatus:ag.status,actualWorkMinutes:null,selfSufficiency:null,physicalSupply:null,seasonalFeasibility:null,peakPowerKW:null};
 }catch(e){return blank(e.message||String(e))}
}
