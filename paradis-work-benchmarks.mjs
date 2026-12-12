const req=(x,m)=>{if(!x)throw Error(m)};
const text=x=>typeof x==='string'&&x.trim().length>0;
const q=x=>x===null||(typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=1e12);
const mul=(...a)=>a.includes(null)?null:a.reduce((p,x)=>p*x,1);
const sum=a=>({value:a.includes(null)?null:a.reduce((p,x)=>p+x,0),knownSubtotal:a.reduce((p,x)=>p+(x??0),0),unknown:a.filter(x=>x===null).length});
export function readWorkFactors(ref,services,livestock){
 req(ref?.status==='external-benchmarks-not-local-observations'&&ref.actualWorkMinutes===null,'Ugyldig faktorregister');
 req(ref.milk.sample===25&&ref.milk.annualHours===3789&&ref.milk.annualCows===31.8&&ref.milk.soldLitres===222963&&ref.sheep.sample===126&&ref.sheep.annualHours===2285&&ref.sheep.winterFedSheep===149&&ref.cleaning.low===240&&ref.cleaning.high===300&&ref.bus.kmPerVehicleHour===28,'Endrede faktorer krever kildekontroll');
 req([ref.milk,ref.sheep,ref.cleaning,ref.bus].every(x=>text(x.source)&&text(x.scope)&&text(x.locator)),'Kilde mangler');
 req(services.region==='4224'&&services.year==='2025','Ulik geografi/periode');
 const area=id=>{const a=services.rows.filter(x=>x.id===id);req(a.length===1&&a[0].unit.base==='m2'&&q(a[0].value)&&a[0].value!==null,'Mangler arealreferanse');return a[0].value;};
 const total=area('11906:0'),areas=Array.from({length:6},(_,i)=>area('11906:'+(i+1)));req(sum(areas).value===total,'Arealavvik');
 req(livestock&&q(livestock.milkLiters)&&livestock.milkLiters!==null,'Mangler validert melkeleveranse');
 return {milkHoursPerCow:ref.milk.annualHours/ref.milk.annualCows,milkHoursPerLitre:ref.milk.annualHours/ref.milk.soldLitres,sheepHoursPerAnimal:ref.sheep.annualHours/ref.sheep.winterFedSheep,cleaningRates:[ref.cleaning.low,ref.cleaning.high],busSpeed:ref.bus.kmPerVehicleHour,municipalAreaM2:total,localMilkLitres:livestock.milkLiters,referenceMilkEnterpriseHours:livestock.milkLiters/ref.milk.soldLitres*ref.milk.annualHours,actualWorkMinutes:null};
}
export function calculateWorkBenchmark(f,p){
 try{
  req(p?.basis==='scenario'&&p.year===2025&&p.region==='4224'&&text(p.boundary)&&text(p.serviceSpec)&&p.disjointComponents===true&&p.sameService===true&&p.localWork===true,'Bekreft felles scenario, tjenestekrav og adskilt lokalt arbeid');
  req(Number.isSafeInteger(p.population)&&p.population>0&&p.population<=10000&&q(p.participants)&&p.participants!==null&&p.participants<=100&&q(p.weekly)&&p.weekly!==null&&p.weekly>=10&&p.weekly<=15&&Number.isSafeInteger(p.weeks)&&p.weeks>=1&&p.weeks<=52,'Ugyldig arbeidsramme');
  req(p.milk&&p.sheep&&p.cleaning&&p.bus&&p.freight,'Alle fem delregnskap må behandles');
  const fields=(o,keys)=>req(keys.every(k=>Object.hasOwn(o,k)&&q(o[k])),'Ugyldig mengde');
  fields(p.milk,['volume']);fields(p.sheep,['winterFed']);fields(p.cleaning,['area','passes','supportHours']);fields(p.bus,['vehicleKm','workersPerVehicleHour','supportHours']);fields(p.freight,['vehicleKm','kmPerVehicleHour','workersPerVehicleHour','stops','minutesPerStop','supportHours']);
  for(const o of [p.milk,p.sheep,p.cleaning,p.bus,p.freight])req(text(o.source)&&text(o.scope),'Hvert delregnskap krever kilde og omfang');
  req(['litres','annual-cows'].includes(p.milk.method),'Velg én melkeberegning');
  req(p.cleaning.area===null||p.cleaning.area<=f.municipalAreaM2,'Valgt areal overstiger kommunal referanse');
  req(f.cleaningRates.includes(p.cleaning.rate),'Velg dokumentert kalkulasjonsrate');
  req(p.bus.workersPerVehicleHour===null||p.bus.workersPerVehicleHour>=1,'Buss krever minst én person per vogntime');
  req(p.freight.kmPerVehicleHour===null||p.freight.kmPerVehicleHour>0,'Positiv logistikkhastighet kreves');
  req(p.freight.workersPerVehicleHour===null||p.freight.workersPerVehicleHour>=1,'Kjøretøy krever minst én person');
  const milk=mul(p.milk.volume,p.milk.method==='litres'?f.milkHoursPerLitre:f.milkHoursPerCow),sheep=mul(p.sheep.winterFed,f.sheepHoursPerAnimal);
  const cleaningDirect=mul(p.cleaning.area,p.cleaning.passes,1/p.cleaning.rate),cleaning=sum([cleaningDirect,p.cleaning.supportHours]);
  const busVehicleHours=mul(p.bus.vehicleKm,1/f.busSpeed),busDirect=mul(busVehicleHours,p.bus.workersPerVehicleHour),bus=sum([busDirect,p.bus.supportHours]);
  const freightVehicleHours=p.freight.kmPerVehicleHour===null?null:mul(p.freight.vehicleKm,1/p.freight.kmPerVehicleHour),freightDirect=mul(freightVehicleHours,p.freight.workersPerVehicleHour),handling=mul(p.freight.stops,p.freight.minutesPerStop,1/60),freight=sum([freightDirect,handling,p.freight.supportHours]);
  const parts=[{id:'milk',taskId:'MAT-01',hours:sum([milk])},{id:'sheep',taskId:'MAT-01',hours:sum([sheep])},{id:'cleaning',taskId:'BOL-03',hours:cleaning},{id:'bus',taskId:'TRA-01',hours:bus},{id:'freight',taskId:'TRA-02',hours:freight}];
  const knownSubtotal=parts.reduce((a,b)=>a+b.hours.knownSubtotal,0),selectedTotal=parts.some(x=>x.hours.value===null)?null:sum(parts.map(x=>x.hours.value)).value;
  const contributors=Math.floor(p.population*p.participants/100),capacity=contributors*p.weekly*p.weeks;
  return {status:knownSubtotal>capacity?'partial-budget-exceeded-scenario':'partial-work-benchmark-scenario',parts,cleaningDirect,busVehicleHours,freightVehicleHours,handling,knownSubtotal,selectedTotal,contributors,capacity,selectedSharePct:capacity===0?null:knownSubtotal/capacity*100,unallocatedCapacityAfterKnown:capacity-knownSubtotal,completeTaskCount:0,actualWorkMinutes:null,totalSocietyHours:null,minimumWeeklyHours:null,overallFeasibility:null};
 }catch(e){return {status:'incomplete',issues:[e.message],actualWorkMinutes:null,totalSocietyHours:null,overallFeasibility:null};}
}