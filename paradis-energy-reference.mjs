const text=x=>typeof x==='string'&&x.trim().length>0;
const positive=x=>Number.isFinite(x)&&x>0;
const eq=(a,b)=>Number.isFinite(a)&&Math.abs(a-b)<1e-8;
const safeSource=x=>typeof x==='string'&&/^https:\/\/(www\.nve\.no|www\.aenergi\.no)\//.test(x)&&!/[\\\s]/.test(x);
export const balanceFields=[['actualLocalGenerationGWh','Målt årsproduksjon','GWh'],['gridImportsGWh','Tilført gjennom nettet','GWh'],['gridExportsGWh','Levert ut gjennom nettet','GWh'],['netLocalElectricityUseGWh','Målt lokalt strømforbruk','GWh'],['householdsGWh','Husholdninger','GWh'],['cabinsGWh','Hytter','GWh'],['industryGWh','Industri','GWh'],['servicesGWh','Tjenesteyting','GWh'],['gridLossGWh','Nettap','GWh'],['localAvailablePowerMW','Tilgjengelig lokal effekt','MW'],['peakDemandMW','Maksimal samtidig last','MW'],['backupEnergyGWh','Reserveenergi','GWh'],['localAvailableEnergyGWh','Tilgjengelig lokal energi','GWh']];
export function readEnergyReference(d){
 if(d?.version!==1||d.geography!=='4224 Åseral'||!Array.isArray(d.plants)||!d.plants.length||!Array.isArray(d.projects)||!Array.isArray(d.excluded))throw Error('Ugyldig energiregister');
 const ids=new Set(),names=new Set();
 const plants=d.plants.map(p=>{
  if(!text(p.name)||!text(p.id)||ids.has(p.nveId)||names.has(p.name)||!Number.isSafeInteger(p.nveId)||p.nveId<=0||!Number.isSafeInteger(p.commissioned)||!positive(p.maxMW)||!positive(p.normalGWh)||p.normalPeriod!=='1991–2020'||p.status!=='registrert kraftverk'||p.actual2025GWh!==null||!safeSource(p.source))throw Error('Ugyldig kraftverkspost');
  ids.add(p.nveId);names.add(p.name);return {...p};
 });
 const projects=d.projects.map(p=>{
  if(!text(p.name)||names.has(p.name)||!['under utbygging','driftsstatus ikke bekreftet'].includes(p.status)||!positive(p.expectedGWh)||!(p.maxMW===null||positive(p.maxMW))||!safeSource(p.source)||!text(p.note))throw Error('Ugyldig prosjektpost');
  if(p.reportedMW!==undefined&&(!Array.isArray(p.reportedMW)||p.reportedMW.length<2||p.reportedMW.some(v=>!positive(v))||p.maxMW!==null))throw Error('Motstridende effekt må stå uavklart');
  names.add(p.name);return {...p,reportedMW:p.reportedMW?[...p.reportedMW]:undefined};
 });
 const excluded=d.excluded.map(p=>{if(!text(p.name)||!text(p.note)||!safeSource(p.source)||!Number.isSafeInteger(p.nveId)||ids.has(p.nveId))throw Error('Ugyldig utelatt post');ids.add(p.nveId);return {...p};});
 const normalGWh=plants.reduce((s,p)=>s+p.normalGWh,0),maxMW=plants.reduce((s,p)=>s+p.maxMW,0),a=d.derived?.scenario;
 if(d.derived?.selectedPlants!==plants.length||!eq(d.derived.normalGWh,normalGWh)||!eq(d.derived.maxMW,maxMW)||!a||!Number.isSafeInteger(a.population)||a.population<=0||a.areaM2!==a.population*60||a.kwhPerM2Year!==60||a.homeEnergyKWh!==a.areaM2*a.kwhPerM2Year||!eq(a.homeEnergyGWh,a.homeEnergyKWh/1e6))throw Error('Energitall er ikke avstemt');
 if(d.energyBalance?.period!==null||balanceFields.some(([id])=>d.energyBalance?.[id]!==null))throw Error('Målt balanse krever eget kildegrunnlag');
 return {plants,projects,excluded,normalGWh:Math.round(normalGWh*10)/10,maxMW:Math.round(maxMW*10)/10,scenario:{...a},balance:balanceFields.map(([id,label,unit])=>({id,label,unit,value:null}))};
}
