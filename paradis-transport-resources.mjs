// R19.0 – annual transport and inventory ledger, not a timetable.
const req=(v,m)=>{if(!v)throw Error(m)};
const text=v=>typeof v==='string'&&v.trim().length>0;
const q=v=>v===null||(Number.isFinite(v)&&v>=0&&v<=1e12);
const whole=v=>v===null||(q(v)&&Number.isSafeInteger(v));
const tally=a=>({value:a.includes(null)?null:a.reduce((s,v)=>s+v,0),knownSubtotal:a.reduce((s,v)=>s+(v??0),0),unknown:a.filter(v=>v===null).length});
const mul=(...a)=>a.includes(null)?null:a.reduce((s,v)=>s*v,1);
const diff=(a,b)=>a===null||b===null?null:a-b;
const fields=(r,ks,label)=>req(r&&ks.every(k=>Object.hasOwn(r,k)&&q(r[k])),'Ugyldig mengde: '+label);
const list=(r,label)=>req(Array.isArray(r)&&r.length<=500&&r.every(x=>x&&text(x.id))&&new Set(r.map(x=>x.id)).size===r.length,'Ugyldig liste eller duplisert ID: '+label);
export const modes={road:'Vei',rail:'Jernbane',sea:'Sjø',air:'Luft',cycle:'Sykkel',walk:'Gange',other:'Annet'};
export const sectors={transport:'Transport utenom matkjeden','food-chain':'Matkjeden etter jordbruket'};
export const carriers={diesel:'Diesel',electric:'Elektrisitet',other:'Annen',none:'Ingen'};
export const fleetFields={count:'Antall kjøretøy',availableHours:'Tilgjengelige timer per kjøretøy',payloadKg:'Nyttelast per tur (kg)',seats:'Passasjerplasser'};
export const legFields={loadedTrips:'Lastede turer',emptyTrips:'Tomturer',loadedKmPerTrip:'Km per lastet tur',emptyKmPerTrip:'Km per tomtur',hoursPerLoadedTrip:'Timer per lastet tur',hoursPerEmptyTrip:'Timer per tomtur',workersPerHour:'Personer i arbeid per kjøretøytime',dieselLPerKm:'Diesel (liter/km)',electricKWhPerKm:'Strøm (kWh/km)',passengerBoardings:'Påstigninger',passengerKm:'Levererte personkm',passengerKmNeed:'Behov for personkm'};
export const stockFields={openingKg:'Inngående lager (kg)',externalInKg:'Ekstern tilførsel (kg)',localProductionKg:'Lokal produksjon inn (kg)',closingKg:'Utgående lager (kg)',externalOutKg:'Ekstern utførsel (kg)',consumedKg:'Levert til sluttbruk (kg)',lossKg:'Lokalt svinn (kg)',consumptionNeedKg:'Behov ved sluttbruk (kg)',handlingHours:'Lagerarbeid (persontimer)',storageKWh:'Lagerstrøm (kWh)',handlingDieselLitres:'Øvrig lagerdiesel (liter)'};
export function reconcileTransport(p,society=null){
 const blank=issue=>({status:'incomplete',issues:[issue],fleet:null,legs:null,stocks:null,totals:null,actualTransportHours:null,actualDelivery:null,seasonalFeasibility:null,emissions:null});
 try{
  req(p?.basis==='scenario'&&p.days===365&&text(p.period)&&text(p.boundary)&&Number.isSafeInteger(p.population)&&p.population>0,'Felles helår, befolkning og grense kreves');
  req(['disjointTrips','disjointWork','disjointGoods','sameMassBasis','completeBoundary'].every(k=>p[k]===true),'Bekreft adskilte turer, arbeid, varestrømmer og komplett grense');
  if(society)req(['annual-society-scenario','partial-society-scenario','resource-gap-scenario'].includes(society.status)&&society.period===p.period&&society.boundary===p.boundary&&society.population===p.population,'Samfunnsregnskap har annen grense');
  for(const k of ['fleet','nodes','legs','stocks'])list(p[k],k);
  req(p.fleet.length>0&&p.legs.length>0&&p.nodes.length>0,'Registrer transportledd, kjøretøy og steder');
  const nodes=new Set(p.nodes.map(n=>{req(text(n.label),'Stedsnavn kreves');return n.id}));
  const fleet=p.fleet.map(f=>{
   req(text(f.label)&&text(f.source)&&Object.hasOwn(modes,f.mode)&&Object.hasOwn(carriers,f.carrier),'Kjøretøytype og grunnlag kreves');
   fields(f,Object.keys(fleetFields),'kjøretøy '+f.id);
   req(whole(f.count)&&whole(f.seats)&&(f.availableHours===null||f.availableHours<=8760),'Ugyldig antall, plasser eller årskapasitet');
   return {...f,capacityHours:mul(f.count,f.availableHours)};
  });
  const legs=p.legs.map(l=>{
   const f=fleet.find(x=>x.id===l.fleetId);
   req(f&&nodes.has(l.from)&&nodes.has(l.to)&&l.from!==l.to&&text(l.source)&&text(l.label)&&Object.hasOwn(sectors,l.sector),'Ugyldig transportledd: '+l.id);
   req(['freight','passenger'].includes(l.kind),'Velg gods eller persontransport');
   fields(l,Object.keys(legFields),'transportledd '+l.id);
   req(whole(l.loadedTrips)&&whole(l.emptyTrips),'Turer må være heltall');
   for(const prefix of ['loaded','empty']){const trips=l[prefix+'Trips'],km=l[prefix+'KmPerTrip'],h=l['hoursPer'+prefix[0].toUpperCase()+prefix.slice(1)+'Trip'];req(trips===null||trips===0||((km===null||km>0)&&(h===null||h>0)),'Positiv tur krever distanse og tid');}
   req(f.carrier==='diesel'||l.dieselLPerKm===0,'Diesel uten dieselkjøretøy');
   req(f.carrier==='electric'||l.electricKWhPerKm===0,'Strøm uten elkjøretøy');
   req(Array.isArray(l.goods)&&l.goods.length<=100&&new Set(l.goods.map(g=>g.commodity)).size===l.goods.length,'Duplisert vare i transportledd');
   for(const g of l.goods)req(text(g.commodity)&&q(g.sentKg)&&q(g.receivedKg)&&(g.sentKg===null||g.receivedKg===null||g.receivedKg<=g.sentKg),'Ugyldig varemasse eller økning under transport');
   req(l.kind==='freight'?(l.goods.length>0&&l.passengerBoardings===0&&l.passengerKm===0&&l.passengerKmNeed===0):l.goods.length===0,'Person- og godstrømmer må skilles');
   req(l.kind!=='passenger'||l.passengerBoardings===null||l.passengerKm===null||(l.passengerBoardings===0)===(l.passengerKm===0),'Påstigninger og personkm må samsvare');
   const loadedKm=mul(l.loadedTrips,l.loadedKmPerTrip),emptyKm=mul(l.emptyTrips,l.emptyKmPerTrip),km=tally([loadedKm,emptyKm]),hours=tally([mul(l.loadedTrips,l.hoursPerLoadedTrip),mul(l.emptyTrips,l.hoursPerEmptyTrip)]);
   const sent=tally(l.goods.map(g=>g.sentKg)),received=tally(l.goods.map(g=>g.receivedKg));
   const capacityMargin=l.kind==='freight'?diff(mul(f.payloadKg,l.loadedTrips),sent.value):diff(mul(f.seats,loadedKm),l.passengerKm);
   return {...l,loadedKm,emptyKm,km,hours,personHours:mul(hours.value,l.workersPerHour),dieselLitres:f.carrier==='diesel'?mul(km.value,l.dieselLPerKm):0,electricityKWh:f.carrier==='electric'?mul(km.value,l.electricKWhPerKm):0,otherEnergyUnknown:f.carrier==='other'&&(km.value===null||km.value>0),sent,received,transitLossKg:diff(sent.value,received.value),tonneKm:l.kind==='freight'?mul(sent.value,l.loadedKmPerTrip,.001):0,capacityMargin,passengerMarginKm:l.kind==='passenger'?diff(l.passengerKm,l.passengerKmNeed):0};
  });
  const capacities=fleet.map(f=>{const used=tally(legs.filter(l=>l.fleetId===f.id).map(l=>l.hours.value));return {...f,usedHours:used,marginHours:diff(f.capacityHours,used.value)}});
  const stockKeys=new Set();
  const stocks=p.stocks.map(s=>{
   req(nodes.has(s.nodeId)&&text(s.commodity)&&text(s.source)&&Object.hasOwn(sectors,s.sector),'Ugyldig lagersted, sektor eller vare');
   const key=JSON.stringify([s.nodeId,s.commodity]);req(!stockKeys.has(key),'Duplisert lager for vare og sted');stockKeys.add(key);
   fields(s,Object.keys(stockFields),'lager '+s.id);
   const inbound=tally(legs.filter(l=>l.to===s.nodeId).flatMap(l=>l.goods.filter(g=>g.commodity===s.commodity).map(g=>g.receivedKg)));
   const outbound=tally(legs.filter(l=>l.from===s.nodeId).flatMap(l=>l.goods.filter(g=>g.commodity===s.commodity).map(g=>g.sentKg)));
   const incoming=tally([s.openingKg,s.externalInKg,s.localProductionKg,inbound.value]),outgoing=tally([s.closingKg,s.externalOutKg,s.consumedKg,s.lossKg,outbound.value]);
   return {...s,inbound,outbound,incoming,outgoing,differenceKg:diff(incoming.value,outgoing.value),consumptionMarginKg:diff(s.consumedKg,s.consumptionNeedKg)};
  });
  for(const l of legs)for(const g of l.goods)for(const nodeId of [l.from,l.to])req(stockKeys.has(JSON.stringify([nodeId,g.commodity])),'Mangler lageravstemming for transportert vare: '+g.commodity);
  const commodities=[...new Set(stocks.map(s=>s.commodity))].map(commodity=>{
   const ss=stocks.filter(s=>s.commodity===commodity),gg=legs.flatMap(l=>l.goods.filter(g=>g.commodity===commodity));
   const transitLoss=tally(gg.map(g=>diff(g.sentKg,g.receivedKg)));
   const incoming=tally(ss.flatMap(s=>[s.openingKg,s.externalInKg,s.localProductionKg])),outgoing=tally([...ss.flatMap(s=>[s.closingKg,s.externalOutKg,s.consumedKg,s.lossKg]),transitLoss.value]);
   return {commodity,incoming,outgoing,transitLoss,differenceKg:diff(incoming.value,outgoing.value)};
  });
  const sectorTotals=Object.keys(sectors).map(id=>{
   const ls=legs.filter(l=>l.sector===id),ss=stocks.filter(s=>s.sector===id);
   const personHours=tally([...ls.map(l=>l.personHours),...ss.map(s=>s.handlingHours)]),electricityKWh=tally([...ls.map(l=>l.electricityKWh),...ss.map(s=>s.storageKWh)]),dieselLitres=tally([...ls.map(l=>l.dieselLitres),...ss.map(s=>s.handlingDieselLitres)]);
   const ref=society?.labor?.sectors?.find(s=>s.id===id);
   if(society)req(ref&&q(ref.personHours)&&q(ref.electricityKWh),'Samfunnets sektorgrunnlag mangler');
   return {id,personHours,electricityKWh,dieselLitres,workBudgetMargin:society?diff(ref.personHours,personHours.value):null,powerBudgetMargin:society?diff(ref.electricityKWh,electricityKWh.value):null};
  });
  const totals={vehicleKm:tally(legs.map(l=>l.km.value)),vehicleHours:tally(legs.map(l=>l.hours.value)),personHours:tally([...legs.map(l=>l.personHours),...stocks.map(s=>s.handlingHours)]),electricityKWh:tally([...legs.map(l=>l.electricityKWh),...stocks.map(s=>s.storageKWh)]),dieselLitres:tally([...legs.map(l=>l.dieselLitres),...stocks.map(s=>s.handlingDieselLitres)]),passengerKm:tally(legs.map(l=>l.passengerKm)),boardings:tally(legs.map(l=>l.passengerBoardings)),tonneKm:tally(legs.map(l=>l.tonneKm)),transitLossKg:tally(legs.map(l=>l.transitLossKg))};
  const diesel=society?.imports?.find(r=>r.id==='diesel')?.totalUse??null;
  req(q(diesel),'Ugyldig dieseltotal i R17');
  const dieselUpperMargin=society?diff(diesel,totals.dieselLitres.value):null;
  const margins=[...capacities.map(f=>f.marginHours),...legs.flatMap(l=>[l.capacityMargin,l.passengerMarginKm]),...stocks.map(s=>s.consumptionMarginKg),...(society?[...sectorTotals.flatMap(s=>[s.workBudgetMargin,s.powerBudgetMargin]),dieselUpperMargin]:[])];
  const balances=[...stocks.map(s=>s.differenceKg),...commodities.map(s=>s.differenceKg)];
  const gap=margins.some(v=>v!==null&&v< -1e-6)||balances.some(v=>v!==null&&Math.abs(v)>1e-6);
  const missing=margins.includes(null)||balances.includes(null)||Object.values(totals).some(v=>v.value===null)||legs.some(l=>l.otherEnergyUnknown);
  return {status:gap?'transport-gap-scenario':missing?'partial-transport-scenario':'reconciled-transport-scenario',issues:[],fleet:capacities,legs,stocks,commodities,sectorTotals,totals,dieselUpperMargin,societyStatus:society?.status??'not-linked',period:p.period,boundary:p.boundary,population:p.population,actualTransportHours:null,actualDelivery:null,seasonalFeasibility:null,emissions:null};
 }catch(e){return blank(e.message||String(e))}
}
