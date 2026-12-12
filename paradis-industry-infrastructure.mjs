// R20–21: annual physical scenario, not measured capacity or compliance.
const req=(v,m)=>{if(!v)throw Error(m)};
const text=v=>typeof v==='string'&&v.trim().length>0;
const q=v=>v===null||(Number.isFinite(v)&&v>=0&&v<=1e12);
const integer=v=>v===null||(q(v)&&Number.isSafeInteger(v));
const sum=a=>({value:a.includes(null)?null:a.reduce((s,v)=>s+v,0),knownSubtotal:a.reduce((s,v)=>s+(v??0),0),unknown:a.filter(v=>v===null).length});
const mul=(...a)=>a.includes(null)?null:a.reduce((s,v)=>s*v,1);
const diff=(a,b)=>a===null||b===null?null:a-b;
const balance=(a,b)=>diff(sum(a).value,sum(b).value);
const fields=(o,keys,label)=>req(o&&keys.every(k=>Object.hasOwn(o,k)&&q(o[k])),'Ugyldig mengde: '+label);
const list=(a,label)=>req(Array.isArray(a)&&a.length<=300&&a.every(r=>r&&text(r.id))&&new Set(a.map(r=>r.id)).size===a.length,'Ugyldig eller duplisert ID: '+label);
const mismatch=v=>v!==null&&Math.abs(v)>1e-6;
const shortage=v=>v!==null&&v< -1e-6;
const blank=e=>({status:'incomplete',issues:[e.message||String(e)],totals:null,actualCapacity:null,actualWorkMinutes:null,compliance:null,selfSufficiency:null});
function boundary(p,society){
 req(p?.basis==='scenario'&&p.days===365&&text(p.period)&&text(p.boundary)&&Number.isSafeInteger(p.population)&&p.population>0,'Angi felles helår, befolkning og systemgrense');
 req(p.disjointWork===true&&p.disjointResources===true&&p.completeBoundary===true,'Bekreft adskilte ressurser og fullstendig grense');
 if(society)req(['annual-society-scenario','partial-society-scenario','resource-gap-scenario'].includes(society.status)&&society.period===p.period&&society.boundary===p.boundary&&society.population===p.population,'R17 har annen grense');
}
function budget(society,id,h,e){
 if(!society)return {workMargin:null,powerMargin:null};
 const s=society.labor?.sectors?.find(x=>x.id===id);
 req(s&&q(s.personHours)&&q(s.electricityKWh),'R17 mangler sektor '+id);
 return {workMargin:diff(s.personHours,h),powerMargin:diff(s.electricityKWh,e)};
}
export const plantFields={count:'Antall maskiner',availableHours:'Tilgjengelige timer per maskin i året'};
export const processFields={batches:'Antall produksjonsserier',hoursPerBatch:'Maskintimer per serie',workersPerMachineHour:'Persontimer per maskintime',otherPersonHours:'Øvrig persontid (timer)',electricityPerBatch:'Strøm per serie (kWh)',otherFinalEnergyMJ:'Annen sluttenergi (MJ)',waterPerBatchM3:'Vann per serie (m³)',goodUnitsPerBatch:'Godkjente enheter per serie',rejectUnitsPerBatch:'Kasserte enheter per serie'};
export const componentFields={inputKgPerBatch:'Innsats per serie (kg)',productKgPerBatch:'I godkjente produkter (kg/serie)',wasteKgPerBatch:'Produksjonsavfall (kg/serie)',lossKgPerBatch:'Annet massetap (kg/serie)'};
export const productFields={openingUnits:'Inngående ferdigvarelager',importUnits:'Eksterne ferdigvarer',closingUnits:'Utgående ferdigvarelager',exportUnits:'Eksporterte enheter',deliveredUnits:'Levert til bruk',demandUnits:'Behov for enheter'};
export function reconcileIndustry(p,society=null,materials=null){
 try{
  boundary(p,society);req(p.sameMaterialBasis===true&&p.disjointProducts===true,'Bekreft materialkvalitet og separate produkter');
  if(materials)req(['reconciled-material-scenario','partial-material-scenario','material-gap-scenario'].includes(materials.status)&&materials.period===p.period&&materials.boundary===p.boundary&&materials.population===p.population,'R18 har annen grense');
  for(const k of ['plants','processes','products'])list(p[k],k);
  req(p.plants.length&&p.processes.length&&p.products.length,'Registrer maskiner, prosesser og produkter');
  const plants=p.plants.map(r=>{req(text(r.label)&&text(r.source),'Maskinnavn og kilde kreves');fields(r,Object.keys(plantFields),r.id);req(integer(r.count)&&(r.availableHours===null||r.availableHours<=8760),'Ugyldig maskinkapasitet');return {...r,capacity:mul(r.count,r.availableHours)}});
  const products=p.products.map(r=>{req(text(r.label)&&text(r.specification)&&text(r.source),'Produktspesifikasjon og kilde kreves');fields(r,Object.keys(productFields),r.id);req(Object.keys(productFields).every(k=>integer(r[k])),'Produktenheter må være heltall');return r});
  const processes=p.processes.map(r=>{
   req(text(r.label)&&text(r.source)&&plants.some(x=>x.id===r.plantId)&&products.some(x=>x.id===r.productId),'Prosess krever registrert maskin og produkt');
   fields(r,Object.keys(processFields),r.id);req(['batches','goodUnitsPerBatch','rejectUnitsPerBatch'].every(k=>integer(r[k])),'Serier og enheter må være heltall');
   req(r.batches===null||r.batches===0||r.hoursPerBatch===null||r.hoursPerBatch>0,'Positiv produksjon krever maskintid');
   list(r.components,'materialer');req(r.components.length>0,'Prosess krever materiallinjer');
   req(new Set(r.components.map(x=>x.materialId)).size===r.components.length,'Duplisert materialklasse i prosess');
   const components=r.components.map(c=>{
    req(text(c.materialId)&&text(c.specification)&&text(c.source),'Material-ID, kvalitet og kilde kreves');fields(c,Object.keys(componentFields),c.id);
    const input=mul(r.batches,c.inputKgPerBatch),product=mul(r.batches,c.productKgPerBatch),waste=mul(r.batches,c.wasteKgPerBatch),loss=mul(r.batches,c.lossKgPerBatch);
    const perBatchBalance=balance([c.inputKgPerBatch],[c.productKgPerBatch,c.wasteKgPerBatch,c.lossKgPerBatch]);
    return {...c,input,product,waste,loss,perBatchBalance,differenceKg:balance([input],[product,waste,loss])};
   });
   const hours=mul(r.batches,r.hoursPerBatch);
   return {...r,components,hours,personHours:sum([mul(hours,r.workersPerMachineHour),r.otherPersonHours]).value,electricityKWh:mul(r.batches,r.electricityPerBatch),waterM3:mul(r.batches,r.waterPerBatchM3),goodUnits:mul(r.batches,r.goodUnitsPerBatch),rejectUnits:mul(r.batches,r.rejectUnitsPerBatch)};
  });
  const capacity=plants.map(r=>({...r,usedHours:sum(processes.filter(x=>x.plantId===r.id).map(x=>x.hours)),margin:diff(r.capacity,sum(processes.filter(x=>x.plantId===r.id).map(x=>x.hours)).value)}));
  const productBalances=products.map(r=>{
   const produced=sum(processes.filter(x=>x.productId===r.id).map(x=>x.goodUnits));
   return {...r,produced,difference:balance([r.openingUnits,r.importUnits,produced.value],[r.closingUnits,r.exportUnits,r.deliveredUnits]),deliveryMargin:diff(r.deliveredUnits,r.demandUnits)};
  });
  const all=processes.flatMap(r=>r.components);
  const materialBalances=[...new Set(all.map(c=>c.materialId))].map(id=>{
   const a=all.filter(c=>c.materialId===id);req(new Set(a.map(c=>c.specification.trim())).size===1,'Ulik materialspesifikasjon for '+id);
   const input=sum(a.map(c=>c.input)),product=sum(a.map(c=>c.product)),waste=sum(a.map(c=>c.waste)),loss=sum(a.map(c=>c.loss));
   const ref=materials?.rows?.find(x=>x.id===id);
   if(materials)req(ref&&ref.specification===a[0].specification&&q(ref.manufacturingInputKg),'R18-material mangler eller har annen kvalitet: '+id);
   return {id,specification:a[0].specification,input,product,waste,loss,differenceKg:balance([input.value],[product.value,waste.value,loss.value]),materialBudgetMargin:materials?diff(ref.manufacturingInputKg,input.value):null};
  });
  const totals=Object.fromEntries(['hours','personHours','electricityKWh','otherFinalEnergyMJ','waterM3','goodUnits','rejectUnits'].map(k=>[k,sum(processes.map(r=>r[k]))]));
  // Unit counts for different products are administrative counts, not equivalent service.
  const b=budget(society,'industry',totals.personHours.value,totals.electricityKWh.value);
  const balances=[...all.flatMap(c=>[c.perBatchBalance,c.differenceKg]),...productBalances.map(r=>r.difference),...materialBalances.map(r=>r.differenceKg)];
  const margins=[...capacity.map(r=>r.margin),...productBalances.map(r=>r.deliveryMargin),...(materials?materialBalances.map(r=>r.materialBudgetMargin):[]),...(society?[b.workMargin,b.powerMargin]:[])];
  const status=balances.some(mismatch)||margins.some(shortage)?'industry-gap-scenario':balances.includes(null)||margins.includes(null)||Object.values(totals).some(t=>t.value===null)?'partial-industry-scenario':'reconciled-industry-scenario';
  return {status,issues:[],period:p.period,boundary:p.boundary,population:p.population,capacity,processes,productBalances,materialBalances,totals,budget:b,societyStatus:society?.status??'not-linked',materialStatus:materials?.status??'not-linked',actualCapacity:null,actualWorkMinutes:null,compliance:null,selfSufficiency:null};
 }catch(e){return blank(e)}
}
export const waterFields={rawOpening:'Inngående råvannslager (m³)',withdrawal:'Uttak fra kilde (m³)',rawImport:'Ekstern råvanntilførsel (m³)',rawClosing:'Utgående råvannslager (m³)',rawLoss:'Råvannstap (m³)',treatmentInput:'Til behandling (m³)',treated:'Behandlet vann (m³)',treatmentLoss:'Behandlingstap (m³)',treatedOpening:'Inngående rentvannslager (m³)',treatedImport:'Eksternt behandlet vann (m³)',treatedClosing:'Utgående rentvannslager (m³)',networkLoss:'Nettap (m³)',treatedExport:'Ekstern leveranse (m³)',housingUse:'Boligbruk (m³)',agricultureUse:'Jordbruk (m³)',industryUse:'Industribruk (m³)',servicesUse:'Øvrig bruk (m³)',housingNeed:'Boligbehov (m³)',agricultureNeed:'Jordbruksbehov (m³)',industryNeed:'Industribehov (m³)',servicesNeed:'Øvrig behov (m³)',nonSewerReturn:'Forbruk/retur utenfor avløpsnett (m³)',sewerGenerated:'Avløp fra bruk (m³)',sewerInfiltration:'Infiltrasjon/overvann (m³)',sewerOpening:'Inngående avløpslager (m³)',sewerClosing:'Utgående avløpslager (m³)',sewerOverflow:'Overløp/utslipp før rensing (m³)',sewerTreatment:'Til avløpsrensing (m³)',treatedEffluent:'Renset avløpsvann (m³)',sewerProcessLoss:'Annen volumendring i rensing (m³)',waterCapacityM3Day:'Vannbehandling, nominell m³/dag',sewerCapacityM3Day:'Avløpsrensing, nominell m³/dag',operatingDays:'Tilgjengelige driftsdager',personHours:'Drift og vedlikehold (persontimer)',electricityKWh:'Strøm til drift (kWh)',otherEnergyMJ:'Annen sluttenergi (MJ)'};
export function reconcileInfrastructure(p,society=null,industry=null){
 try{
  boundary(p,society);req(p.sameWaterBasis===true&&p.disjointWater===true&&text(p.source),'Bekreft sammenlignbart volum, adskilte vannstrømmer og kilde');
  fields(p.water,Object.keys(waterFields),'vann og avløp');const w=p.water;
  req(integer(w.operatingDays)&&(w.operatingDays===null||w.operatingDays<=365),'Ugyldig antall driftsdager');
  if(industry)req(['reconciled-industry-scenario','partial-industry-scenario','industry-gap-scenario'].includes(industry.status)&&industry.period===p.period&&industry.boundary===p.boundary&&industry.population===p.population&&q(industry.totals?.waterM3?.value),'R20 har annen grense eller ugyldig vannverdi');
  const use=sum([w.housingUse,w.agricultureUse,w.industryUse,w.servicesUse]);
  const balances={
   raw:balance([w.rawOpening,w.withdrawal,w.rawImport],[w.rawClosing,w.rawLoss,w.treatmentInput]),
   treatment:balance([w.treatmentInput],[w.treated,w.treatmentLoss]),
   distribution:balance([w.treatedOpening,w.treated,w.treatedImport],[w.treatedClosing,w.networkLoss,w.treatedExport,use.value]),
   return:balance([use.value],[w.nonSewerReturn,w.sewerGenerated]),
   sewer:balance([w.sewerOpening,w.sewerGenerated,w.sewerInfiltration],[w.sewerClosing,w.sewerOverflow,w.sewerTreatment]),
   wastewater:balance([w.sewerTreatment],[w.treatedEffluent,w.sewerProcessLoss]),
   external:balance([w.rawOpening,w.withdrawal,w.rawImport,w.treatedOpening,w.treatedImport,w.sewerOpening,w.sewerInfiltration],[w.rawClosing,w.rawLoss,w.treatmentLoss,w.treatedClosing,w.networkLoss,w.treatedExport,w.nonSewerReturn,w.sewerClosing,w.sewerOverflow,w.treatedEffluent,w.sewerProcessLoss])
  };
  const margins={housing:diff(w.housingUse,w.housingNeed),agriculture:diff(w.agricultureUse,w.agricultureNeed),industry:diff(w.industryUse,w.industryNeed),services:diff(w.servicesUse,w.servicesNeed),waterCapacity:diff(mul(w.waterCapacityM3Day,w.operatingDays),w.treatmentInput),sewerCapacity:diff(mul(w.sewerCapacityM3Day,w.operatingDays),w.sewerTreatment)};
  if(industry)margins.industryBudget=diff(w.industryUse,industry.totals.waterM3.value);
  const b=budget(society,'services-other',w.personHours,w.electricityKWh);
  if(society){margins.work=b.workMargin;margins.power=b.powerMargin;}
  const gap=Object.values(balances).some(mismatch)||Object.values(margins).some(shortage);
  const missing=Object.values(balances).includes(null)||Object.values(margins).includes(null)||[w.personHours,w.electricityKWh,w.otherEnergyMJ].includes(null);
  return {status:gap?'infrastructure-gap-scenario':missing?'partial-infrastructure-scenario':'reconciled-infrastructure-scenario',issues:[],period:p.period,boundary:p.boundary,population:p.population,balances,margins,societyStatus:society?.status??'not-linked',industryStatus:industry?.status??'not-linked',totals:{withdrawalM3:w.withdrawal,waterUse:use,personHours:w.personHours,electricityKWh:w.electricityKWh,otherEnergyMJ:w.otherEnergyMJ,overflowM3:w.sewerOverflow},budget:b,actualCapacity:null,actualWorkMinutes:null,compliance:null,waterQuality:null,peakCapacity:null,selfSufficiency:null};
 }catch(e){return blank(e)}
}
