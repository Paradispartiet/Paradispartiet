// R22–24: explicit land and environmental limits, cross-ledger diagnostic and finite candidate comparison.
const req=(v,m)=>{if(!v)throw Error(m)};
const text=v=>typeof v==='string'&&v.trim().length>0;
const q=v=>v===null||(Number.isFinite(v)&&v>=0&&v<=1e15);
const signed=v=>v===null||(typeof v==='number'&&Number.isFinite(v));
const sum=a=>({value:a.includes(null)?null:a.reduce((s,v)=>s+v,0),knownSubtotal:a.reduce((s,v)=>s+(v??0),0)});
const diff=(a,b)=>a===null||b===null?null:a-b;
const gap=v=>v!==null&&v< -1e-6;
const off=v=>v!==null&&Math.abs(v)>1e-6;
const fields=(o,ks)=>req(o&&ks.every(k=>Object.hasOwn(o,k)&&q(o[k])),'Ugyldige eller manglende mengder');
const scope=(p,r)=>r&&r.period===p.period&&r.boundary===p.boundary&&r.population===p.population;
const ids=a=>Array.isArray(a)&&a.length<=300&&a.every(x=>x&&text(x.id))&&new Set(a.map(x=>x.id)).size===a.length;
const basis=p=>req(p?.basis==='scenario'&&p.days===365&&text(p.period)&&text(p.boundary)&&Number.isSafeInteger(p.population)&&p.population>0,'Felles helår, grense og befolkning kreves');
const invalid=e=>({status:'incomplete',issues:[e.message||String(e)],actualCapacity:null,legalApproval:null});
export const landClasses={built:'Bebygd',agriculture:'Jordbruksareal',forest:'Skog',open:'Åpen fastmark',wetland:'Åpen myr',bare:'Bart fjell og blokkmark',ice:'Snø, is og bre',freshwater:'Ferskvann'};
export const natureFields={totalAreaM2:'Samlet areal (m²)',excludedUnionM2:'Geografisk union av ekskluderte arealer (m²)',candidateAreaM2:'Kartlagt kandidatflate utenfor unionen (m²)',requiredCandidateM2:'Nødvendig kandidatflate (m²)',maxNewBuiltM2:'Øvre scenario-grense for brutto overgang til bebygd (m²)',maxAgriculturalLossM2:'Øvre grense for brutto avgang av jordbruksareal (m²)',maxWetlandLossM2:'Øvre grense for brutto avgang av myr (m²)',maxWaterWithdrawalM3:'Øvre scenario-grense for vannuttak (m³/år)',waterWithdrawalM3:'Vannuttak (m³/år; fra R21 dersom tilkoblet)',maxGHGTonnes:'Øvre scenario-grense for klimagassutslipp (tonn CO₂e)',ghgTonnes:'Klimagassutslipp innen angitt grense (tonn CO₂e)'};
export function reconcileNature(p,infrastructure=null){
 try{
  basis(p);req(p.disjointLand===true&&p.unionVerified===true&&p.sameClassification===true&&p.sameEmissionBoundary===true&&text(p.source),'Arealavgrensning, geografisk union, utslippsgrense og kilde må bekreftes');
  fields(p,Object.keys(natureFields));req(p.classes&&Object.keys(p.classes).length===Object.keys(landClasses).length,'Alle arealklasser kreves');
  for(const k of Object.keys(landClasses))fields(p.classes[k],['openingM2','closingM2']);
  req(ids(p.transitions),'Ugyldige eller dupliserte arealoverganger');
  const pairs=new Set();
  for(const t of p.transitions){req(Object.hasOwn(landClasses,t.from)&&Object.hasOwn(landClasses,t.to)&&t.from!==t.to&&q(t.areaM2)&&text(t.source),'Ugyldig arealovergang');const key=t.from+'>'+t.to;req(!pairs.has(key),'Duplisert overgang');pairs.add(key);}
  req(p.totalAreaM2===null||p.excludedUnionM2===null||p.excludedUnionM2<=p.totalAreaM2,'Eksklusjonsunion overstiger samlet areal');
  const unexcluded=diff(p.totalAreaM2,p.excludedUnionM2);
  req(unexcluded===null||p.candidateAreaM2===null||p.candidateAreaM2<=unexcluded,'Kandidatflate overstiger areal utenfor union');
  if(infrastructure)req(scope(p,infrastructure)&&['reconciled-infrastructure-scenario','partial-infrastructure-scenario','infrastructure-gap-scenario'].includes(infrastructure.status)&&q(infrastructure.totals?.withdrawalM3),'R21 har annen grense eller mangler vannuttak');
  const withdrawal=infrastructure?infrastructure.totals.withdrawalM3:p.waterWithdrawalM3;
  if(infrastructure&&p.waterWithdrawalM3!==null&&withdrawal!==null)req(Math.abs(p.waterWithdrawalM3-withdrawal)<=1e-6,'Oppgitt vannuttak avviker fra R21');
  const rows=Object.keys(landClasses).map(id=>{const r=p.classes[id],incoming=sum(p.transitions.filter(t=>t.to===id).map(t=>t.areaM2)),outgoing=sum(p.transitions.filter(t=>t.from===id).map(t=>t.areaM2));return {id,...r,incoming,outgoing,stockMargin:diff(r.openingM2,outgoing.value),difference:diff(sum([r.openingM2,incoming.value]).value,sum([r.closingM2,outgoing.value]).value)};});
  const landBalances={opening:diff(sum(rows.map(r=>r.openingM2)).value,p.totalAreaM2),closing:diff(sum(rows.map(r=>r.closingM2)).value,p.totalAreaM2)};
  const margins={candidate:diff(p.candidateAreaM2,p.requiredCandidateM2),newBuilt:diff(p.maxNewBuiltM2,rows.find(r=>r.id==='built').incoming.value),agriculture:diff(p.maxAgriculturalLossM2,rows.find(r=>r.id==='agriculture').outgoing.value),wetland:diff(p.maxWetlandLossM2,rows.find(r=>r.id==='wetland').outgoing.value),water:diff(p.maxWaterWithdrawalM3,withdrawal),ghg:diff(p.maxGHGTonnes,p.ghgTonnes)};
  const bs=[...Object.values(landBalances),...rows.map(r=>r.difference)],ms=[...Object.values(margins),...rows.map(r=>r.stockMargin)];
  const status=bs.some(off)||ms.some(gap)?'nature-gap-scenario':bs.includes(null)||ms.includes(null)||unexcluded===null?'partial-nature-scenario':'reconciled-nature-scenario';
  return {status,issues:[],period:p.period,boundary:p.boundary,population:p.population,rows,landBalances,margins,totals:{newBuiltM2:rows.find(r=>r.id==='built').incoming.value,waterWithdrawalM3:withdrawal,ghgTonnes:p.ghgTonnes},infrastructureStatus:infrastructure?.status??'not-linked',actualCapacity:null,legalApproval:null,ecologicalSustainability:null,buildableAreaM2:null};
 }catch(e){return invalid(e)}
}
export const modules={society:['annual-society-scenario','partial-society-scenario','resource-gap-scenario'],materials:['reconciled-material-scenario','partial-material-scenario','material-gap-scenario'],transport:['reconciled-transport-scenario','partial-transport-scenario','transport-gap-scenario'],industry:['reconciled-industry-scenario','partial-industry-scenario','industry-gap-scenario'],infrastructure:['reconciled-infrastructure-scenario','partial-infrastructure-scenario','infrastructure-gap-scenario'],nature:['reconciled-nature-scenario','partial-nature-scenario','nature-gap-scenario']};
export const objectives={workHours:'Samlet arbeidsbehov (timer)',electricityKWh:'Samlet strømbehov (kWh)',materialInputKg:'Råvare til produksjon (kg)',waterM3:'Vannuttak (m³)',newBuiltM2:'Ny overgang til bebygd (m²)',ghgTonnes:'Klimagassutslipp (tonn CO₂e)'};
export function reconcileWhole(p,results){
 try{
  basis(p);req(p.sameBoundary===true&&p.noDoubleCount===true&&text(p.serviceSpec),'Bekreft felles grense, ingen dobbeltføring og beskriv tjenestekrav');
  const rows=[],constraints=[];
  function add(module,id,unit,value,kind='margin'){req(signed(value),'Ugyldig resultat: '+module+' '+id);constraints.push({module,id,unit,value,kind,state:value===null?'unknown':(kind==='balance'?off(value):gap(value))?'gap':'ok'});}
  function linked(module,ok){if(!ok)rows.push({module:module+'-link',status:'unknown'});}
  for(const [k,states] of Object.entries(modules)){
   const r=results?.[k];
   if(!r){rows.push({module:k,status:'unknown'});continue;}
   req(states.includes(r.status)&&scope(p,r),'Ugyldig eller ulik grense: '+k);
   rows.push({module:k,status:r.status===states[2]?'gap':r.status===states[1]?'unknown':'ok'});
   if(k==='society'){add(k,'arbeid','timer',r.labor.marginHours);add(k,'strøm','kWh',r.electricity.marginKWh);add(k,'mat','kcal',r.food.marginKcal);}
   if(k==='materials'){linked(k,results.society&&r.societyStatus===results.society.status);for(const x of r.rows){for(const [id,v] of Object.entries(x.accounts))add(k,x.id+':'+id,'kg',v.differenceKg,'balance');for(const [id,v] of Object.entries(x.needs))add(k,x.id+':'+id,'kg',v);}}
   if(k==='transport'){linked(k,results.society&&r.societyStatus===results.society.status);for(const x of r.sectorTotals){add(k,x.id+':arbeid','timer',x.workBudgetMargin);add(k,x.id+':strøm','kWh',x.powerBudgetMargin);}for(const x of r.fleet)add(k,x.id+':kapasitet','timer',x.marginHours);for(const x of r.legs){add(k,x.id+':kapasitet',x.kind==='freight'?'kg':'plasskm',x.capacityMargin);add(k,x.id+':persontransport','personkm',x.passengerMarginKm);}for(const x of r.stocks){add(k,x.id+':lager','kg',x.differenceKg,'balance');add(k,x.id+':behov','kg',x.consumptionMarginKg);}for(const x of r.commodities)add(k,x.commodity+':ytre','kg',x.differenceKg,'balance');add(k,'diesel øvre grense','liter',r.dieselUpperMargin);}
   if(k==='industry'){linked(k,results.society&&results.materials&&r.societyStatus===results.society.status&&r.materialStatus===results.materials.status);add(k,'arbeid','timer',r.budget.workMargin);add(k,'strøm','kWh',r.budget.powerMargin);for(const x of r.capacity)add(k,x.id+':maskin','timer',x.margin);for(const x of r.productBalances){add(k,x.id+':lager','enheter',x.difference,'balance');add(k,x.id+':leveranse','enheter',x.deliveryMargin);}for(const x of r.materialBalances){add(k,x.id+':masse','kg',x.differenceKg,'balance');add(k,x.id+':R18','kg',x.materialBudgetMargin);}}
   if(k==='infrastructure'){linked(k,results.society&&results.industry&&r.societyStatus===results.society.status&&r.industryStatus===results.industry.status);for(const [id,v] of Object.entries(r.balances))add(k,id,'m³',v,'balance');for(const [id,v] of Object.entries(r.margins))add(k,id,id==='work'?'timer':id==='power'?'kWh':'m³',v);}
   if(k==='nature'){linked(k,results.infrastructure&&r.infrastructureStatus===results.infrastructure.status);for(const [id,v] of Object.entries(r.landBalances))add(k,id,'m²',v,'balance');for(const x of r.rows){add(k,x.id+':areal','m²',x.difference,'balance');add(k,x.id+':brutto','m²',x.stockMargin);}for(const [id,v] of Object.entries(r.margins))add(k,id,id==='water'?'m³':id==='ghg'?'tonn CO₂e':'m²',v);}
  }
  const metrics={workHours:results?.society?.labor?.required?.value??null,electricityKWh:results?.society?.electricity?.required?.value??null,materialInputKg:results?.materials?.totals?.manufacturingInput?.value??null,waterM3:results?.nature?.totals?.waterWithdrawalM3??null,newBuiltM2:results?.nature?.totals?.newBuiltM2??null,ghgTonnes:results?.nature?.totals?.ghgTonnes??null};
  req(Object.values(metrics).every(q),'Ugyldige måltall');
  const gaps=constraints.filter(x=>x.state==='gap'),unknowns=constraints.filter(x=>x.state==='unknown');
  const status=rows.some(x=>x.status==='gap')||gaps.length?'whole-gap-scenario':rows.some(x=>x.status==='unknown')||unknowns.length||Object.values(metrics).includes(null)?'partial-whole-scenario':'reconciled-whole-scenario';
  return {status,issues:[],period:p.period,boundary:p.boundary,population:p.population,serviceSpec:p.serviceSpec,rows,constraints,gaps,unknowns,metrics,actualCapacity:null,legalApproval:null,overallFeasibility:null};
 }catch(e){return invalid(e)}
}
export function compareCandidates(candidates,goal){
 try{
  req(Object.hasOwn(objectives,goal)&&ids(candidates)&&candidates.length>=2&&candidates.length<=50,'Velg mål og 2–50 unike alternativer');
  const first=candidates[0].result;req(first&&text(first.serviceSpec),'Tjenestekrav mangler');
  for(const c of candidates){const r=c.result;req(text(c.label)&&scope(first,r)&&r.serviceSpec===first.serviceSpec&&['whole-gap-scenario','partial-whole-scenario','reconciled-whole-scenario'].includes(r.status),'Alternativer må ha samme befolkning, periode, grense og tjenestekrav');req(r.metrics&&Object.keys(objectives).every(k=>q(r.metrics[k])),'Ugyldige måltall');}
  const eligible=candidates.filter(c=>c.result.status==='reconciled-whole-scenario'&&Object.keys(objectives).every(k=>c.result.metrics[k]!==null));
  const dominates=(a,b)=>Object.keys(objectives).every(k=>a.result.metrics[k]<=b.result.metrics[k])&&Object.keys(objectives).some(k=>a.result.metrics[k]<b.result.metrics[k]);
  const pareto=eligible.filter(a=>!eligible.some(b=>dominates(b,a))).map(x=>x.id);
  const best=eligible.length?Math.min(...eligible.map(c=>c.result.metrics[goal])):null;
  const selected=eligible.filter(c=>c.result.metrics[goal]===best).map(c=>c.id);
  return {status:eligible.length?'compared-candidates':'no-eligible-candidate',issues:[],goal,best,selected,pareto,rows:candidates.map(c=>({id:c.id,label:c.label,status:c.result.status,eligible:eligible.includes(c),metrics:c.result.metrics})),globalOptimum:null,verifiedGain:null};
 }catch(e){return invalid(e)}
}
