// R13.5–R16.0: explicit annual scenario, never an observed farm budget.
const text=v=>typeof v==='string'&&v.trim().length>0;
const finite=v=>Number.isFinite(v)&&v>=0&&v<=1e12;
const quantity=v=>v===null||finite(v);
const sum=vs=>vs.reduce((s,v)=>s+v,0);
const tally=vs=>({value:vs.every(v=>v!==null)?sum(vs):null,knownSubtotal:sum(vs.filter(v=>v!==null)),unknown:vs.filter(v=>v===null).length});
const mul=(...vs)=>vs.some(v=>v===null)?null:vs.reduce((a,b)=>a*b,1);
const delta=(a,b)=>a===null||b===null?null:a-b;
const eq=(a,b)=>Math.abs(a-b)<=Math.max(1e-7,Math.max(Math.abs(a),Math.abs(b))*1e-12);
const fail=msg=>{throw Error(msg)};
const req=(condition,msg)=>{if(!condition)fail(msg)};
const unique=(rows,label)=>{req(Array.isArray(rows),label+' må være en liste');req(rows.every(r=>r&&text(r.id))&&new Set(rows.map(r=>r.id)).size===rows.length,'Manglende eller duplisert ID: '+label)};
const fields=(r,keys,label)=>req(r&&keys.every(k=>Object.hasOwn(r,k)&&quantity(r[k])), 'Ugyldig eller manglende mengde: '+label);
const classes=['dairy-cows','suckler-cows','other-cattle','sheep','other-animals'];
export const machineClasses=Object.freeze(['tractor','harvester','forage-equipment','transport','feeding','manure-equipment','other']);
const energySystems=['NEL','ME','NE'],proteinSystems=['AAT','MP','PDI'];
export function biologicalNeeds(p,feed=null){
 unique(p,'Dyregrupper');
 const rows=p.map(r=>{
  req(classes.includes(r.group)&&text(r.species)&&text(r.stage)&&text(r.model)&&text(r.source),'Arts-, fase- og modellgrunnlag kreves');
  fields(r,['animalDays','energyNeedMJDay','energySupplyMJDay','proteinNeedGDay','proteinSupplyGDay'],'dyregruppe '+r.id);
  req(r.animalDays===null||Number.isSafeInteger(r.animalDays),'Dyredøgn skal være heltall');
  req(energySystems.includes(r.energySystem)&&proteinSystems.includes(r.proteinSystem),'Biologiske systemer kreves; bruttoenergi og råprotein kan ikke brukes');
  req(r.sameModel===true,'Behov og tilførsel må være fra samme modell og enheter');
  const eNeed=mul(r.animalDays,r.energyNeedMJDay),eSupply=mul(r.animalDays,r.energySupplyMJDay),pNeed=mul(r.animalDays,r.proteinNeedGDay,.001),pSupply=mul(r.animalDays,r.proteinSupplyGDay,.001);
  return {...r,energyNeedMJ:eNeed,energySupplyMJ:eSupply,energyDifferenceMJ:delta(eSupply,eNeed),proteinNeedKg:pNeed,proteinSupplyKg:pSupply,proteinDifferenceKg:delta(pSupply,pNeed)};
 });
 const groupDays=Object.fromEntries(classes.map(c=>[c,tally(rows.filter(r=>r.group===c).map(r=>r.animalDays))]));
 let feedLink='not-linked';
 if(feed){
  req(feed.status==='balanced-feed-scenario'&&Array.isArray(feed.groups)&&feed.groups.length===5,'Krever avstemt R13.0-grunnlag');
  for(const c of classes){const g=feed.groups.filter(x=>x.id===c);req(g.length===1&&finite(g[0].animalDays),'Ugyldig dyredøgn i fôrgrunnlag');req(groupDays[c].value!==null&&eq(groupDays[c].value,g[0].animalDays),'Dyredøgn avviker fra fôrregnskap: '+c)}
  feedLink='matched-animal-days';
 }
 return {rows,groupDays,feedLink,biologicalAdequacy:null,actualIntake:null,note:'Kun sammenligning av eksterne modellverdier; ingen NorFor-beregning, anbefaling eller vurdering av dyrevelferd.'};
}
export function machineAccount(p,days){
 req(Number.isSafeInteger(days)&&[365,366].includes(days),'Hele år kreves');
 unique(p?.fleet,'Maskiner');unique(p?.operations,'Maskinoperasjoner');
 const fleet=p.fleet.map(r=>{req(machineClasses.includes(r.type)&&text(r.label)&&text(r.source),'Maskintype og grunnlag kreves');fields(r,['count','availableHoursPerMachine'],'maskin '+r.id);req(r.count===null||Number.isSafeInteger(r.count),'Maskinantall må være heltall');req(r.availableHoursPerMachine===null||r.availableHoursPerMachine<=days*24,'Årskapasitet overstiger kalenderår');return {...r,capacityHours:mul(r.count,r.availableHoursPerMachine)}});
 const rows=p.operations.map(r=>{
  req(fleet.some(f=>f.id===r.machineId)&&text(r.label)&&text(r.source)&&['daa','tonne','job'].includes(r.unit)&&['diesel','electric','other','none'].includes(r.carrier),'Ugyldig maskinoperasjon');
  fields(r,['amount','hoursPerUnit','workersPerMachine','dieselLitresPerHour','electricKWhPerHour'],'operasjon '+r.id);
  req(r.carrier==='diesel'||r.dieselLitresPerHour===0,'Diesel skal bare stå på dieseloperasjoner');
  req(r.carrier==='electric'||r.electricKWhPerHour===0,'Strøm skal bare stå på strømoperasjoner');
  const machineHours=mul(r.amount,r.hoursPerUnit);
  return {...r,machineHours,personHours:mul(machineHours,r.workersPerMachine),dieselLitres:r.carrier==='diesel'?mul(machineHours,r.dieselLitresPerHour):0,electricKWh:r.carrier==='electric'?mul(machineHours,r.electricKWhPerHour):0};
 });
 const balances=fleet.map(f=>{const demand=tally(rows.filter(r=>r.machineId===f.id).map(r=>r.machineHours));return {...f,demandHours:demand,remainingHours:delta(f.capacityHours,demand.value)}});
 return {rows,balances,machineHours:tally(rows.map(r=>r.machineHours)),personHours:tally(rows.map(r=>r.personHours)),dieselLitres:tally(rows.map(r=>r.dieselLitres)),electricKWh:tally(rows.map(r=>r.electricKWh)),otherEnergyUnquantified:rows.some(r=>r.carrier==='other'&&(r.machineHours===null||r.machineHours>0)),seasonalFeasibility:null,actualWorkMinutes:null};
}
export function dieselAccount(p,machine){
 const keys=['openingLitres','purchasedLitres','otherInLitres','closingLitres','soldLitres','lossLitres','stationaryUseLitres','otherUseLitres','lowerHeatingMJPerLitre'];
 fields(p,keys,'diesel');req(text(p.source),'Dieselgrunnlag kreves');
 req(p.lowerHeatingMJPerLitre===null||(p.lowerHeatingMJPerLitre>0&&p.lowerHeatingMJPerLitre<=100),'Ugyldig brennverdi');
 const machineLitres=machine.dieselLitres.value;
 const consumption=tally([machineLitres,p.stationaryUseLitres,p.otherUseLitres]);
 const supply=tally([p.openingLitres,p.purchasedLitres,p.otherInLitres]);
 const withdrawal=tally([consumption.value,p.closingLitres,p.soldLitres,p.lossLitres]);
 return {machineLitres,consumption,supply,withdrawal,differenceLitres:delta(supply.value,withdrawal.value),finalFuelEnergyMJ:mul(consumption.value,p.lowerHeatingMJPerLitre),actualUse:null};
}
export function electricityAccount(p,machine){
 fields(p,['gridImportKWh','onsiteGenerationKWh','gridExportKWh','openingStoredKWh','closingStoredKWh','storageAndNetworkLossKWh'],'strøm');
 const useKeys=['milkingCooling','ventilationHeating','feedHandling','dryingStorage','processing','other'];
 fields(p.uses,useKeys,'strømformål');req(text(p.source),'Strømgrunnlag kreves');
 const consumption=tally([machine.electricKWh.value,...useKeys.map(k=>p.uses[k])]);
 const supply=tally([p.gridImportKWh,p.onsiteGenerationKWh,p.openingStoredKWh]);
 const withdrawal=tally([consumption.value,p.gridExportKWh,p.closingStoredKWh,p.storageAndNetworkLossKWh]);
 return {machineKWh:machine.electricKWh.value,consumption,supply,withdrawal,differenceKWh:delta(supply.value,withdrawal.value),finalElectricityMJ:mul(consumption.value,3.6),peakPowerKW:null,actualUse:null};
}
export function fertilizerAccount(p){
 const nutrients=['N','P','K'];
 req(p&&Object.keys(p).length===3&&nutrients.every(n=>Object.hasOwn(p,n)),'N, P og K må behandles separat');
 const rows=nutrients.map(n=>{
  const r=p[n];req(text(r?.source),'Kildegrunnlag kreves: '+n);
  fields(r,['openingManureKg','generatedManureKg','importedManureKg','closingManureKg','exportedManureKg','manureLossKg','appliedManureKg','appliedMineralKg','appliedOtherKg','manureAvailableFraction','mineralAvailableFraction','otherAvailableFraction','cropFertilizerNeedKg','externalFeedKg','externalOtherKg','externalProductExportKg','externalOtherExportKg'],'gjødsel '+n);
  for(const k of ['manureAvailableFraction','mineralAvailableFraction','otherAvailableFraction'])req(r[k]===null||r[k]<=1,'Virkningsgrad må være 0–1');
  const manureIn=tally([r.openingManureKg,r.generatedManureKg,r.importedManureKg]);
  const manureOut=tally([r.closingManureKg,r.exportedManureKg,r.manureLossKg,r.appliedManureKg]);
  const fieldTotal=tally([r.appliedManureKg,r.appliedMineralKg,r.appliedOtherKg]);
  const effective=tally([mul(r.appliedManureKg,r.manureAvailableFraction),mul(r.appliedMineralKg,r.mineralAvailableFraction),mul(r.appliedOtherKg,r.otherAvailableFraction)]);
  // Gate surplus is not an environmental loss. Internal manure, field application and feed are not new imports.
  const externalIn=tally([r.externalFeedKg,r.externalOtherKg,r.importedManureKg]);
  const externalOut=tally([r.externalProductExportKg,r.externalOtherExportKg,r.exportedManureKg]);
  return {nutrient:n,manureIn,manureOut,manureDifferenceKg:delta(manureIn.value,manureOut.value),fieldTotal,effective,scenarioNeedKg:r.cropFertilizerNeedKg,fieldDifferenceKg:delta(effective.value,r.cropFertilizerNeedKg),externalIn,externalOut,gateSurplusKg:delta(externalIn.value,externalOut.value),environmentalLossKg:null};
 });
 return {rows,actualApplication:null,note:'Ekstern annen tilførsel omfatter kjøpt mineralgjødsel, ikke intern resirkulering. Effektiv næring er antatt virkning, ikke målt planteopptak. Ingen gjødslingsanbefaling.'};
}
export function reconcileAgriculture(plan,feed=null){
 const blank=issue=>({status:'incomplete',issues:[issue],sections:null,actualWorkMinutes:null,physicalSupply:null,selfSufficiency:null});
 try{
  req(plan?.basis==='scenario'&&text(plan.period)&&text(plan.boundary)&&[365,366].includes(plan.days),'Angi helår og felles systemgrense');
  req(plan.disjointOperations===true&&plan.disjointEnergy===true&&plan.disjointNutrients===true&&plan.disjointAnimalGroups===true&&plan.completeBoundary===true,'Bekreft komplette, adskilte strømmer og grupper');
  const biology=biologicalNeeds(plan.biology,feed),machine=machineAccount(plan.machines,plan.days),diesel=dieselAccount(plan.diesel,machine),electricity=electricityAccount(plan.electricity,machine),fertilizer=fertilizerAccount(plan.fertilizer);
  fields(plan,['otherFinalEnergyMJ','otherPersonHours'],'øvrig ressursbruk');
  req(!machine.otherEnergyUnquantified||plan.otherFinalEnergyMJ===null||plan.otherFinalEnergyMJ>0,'Annen maskinenergi må inkluderes eksplisitt');
  const finalEnergy=tally([diesel.finalFuelEnergyMJ,electricity.finalElectricityMJ,plan.otherFinalEnergyMJ]);
  const personHours=tally([machine.personHours.value,plan.otherPersonHours]);
  const differences=[diesel.differenceLitres,electricity.differenceKWh,...fertilizer.rows.map(r=>r.manureDifferenceKg)];
  const capacityExceeded=machine.balances.some(r=>r.remainingHours!==null&&r.remainingHours< -1e-7);
  const knownImbalance=differences.some(v=>v!==null&&!eq(v,0))||capacityExceeded;
  const missing=differences.some(v=>v===null)||finalEnergy.value===null||personHours.value===null||machine.balances.some(r=>r.remainingHours===null)||biology.feedLink!=='matched-animal-days'||biology.rows.some(r=>r.energyDifferenceMJ===null||r.proteinDifferenceKg===null)||fertilizer.rows.some(r=>r.fieldDifferenceKg===null||r.gateSurplusKg===null);
  return {status:knownImbalance?'unbalanced-resource-scenario':missing?'partial-resource-scenario':'reconciled-resource-scenario',issues:[],period:plan.period,boundary:plan.boundary,days:plan.days,sections:{biology,machine,diesel,electricity,fertilizer},finalEnergy,personHours,capacityExceeded,actualWorkMinutes:null,physicalSupply:null,selfSufficiency:null,biologicalAdequacy:null,seasonalFeasibility:null};
 }catch(e){return blank(String(e.message||e));}
}
