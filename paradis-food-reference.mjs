const groups=[['land','Jordbruk og areal',1,11],['crops','Vekster og beite',12,23],['animals','Husdyrbestand',24,32],['delivery','Råvareleveranser',33,42]];
const nonempty=x=>typeof x==='string'&&x.trim().length>0;
const safeUrl=x=>typeof x==='string'&&/^https:\/\/(?:www\.ssb\.no|data\.ssb\.no|www\.nibio\.no|data\.norge\.no|github\.com)\//.test(x)&&!/[\\\s]/.test(x);
export function readFoodReference(data){
 if(data?.version!==1||data.geography!=='4224 Åseral'||!Array.isArray(data.observations)||data.observations.length!==42)throw Error('Ugyldig matregister');
 const rows=data.observations.map((row,i)=>{
  const n=i+1,source=data.sources?.[row.source],group=groups.find(g=>n>=g[2]&&n<=g[3]);
  if(row.id!=='M'+String(n).padStart(2,'0')||!Number.isFinite(row.value)||row.value<0||!nonempty(row.indicator)||!nonempty(row.unit)||!nonempty(row.period)||!nonempty(row.boundary)||!nonempty(row.note)||!['publisert statistikk','avledet fra offentlige rådata'].includes(row.status)||!nonempty(source?.name)||!safeUrl(source?.url)||!nonempty(source?.verification))throw Error('Ugyldig matpost '+row.id);
  return {...row,group:group[0],sourceName:source.name,sourceUrl:source.url,verification:source.verification};
 });
 const val=id=>rows.find(r=>r.id===id).value;
 const equal=(a,b)=>Math.abs(a-b)<1e-6;
 if(!equal(val('M07'),val('M08')+val('M09'))||!equal(val('M21'),val('M22')+val('M23'))||!equal(val('M01'),val('M21'))||!equal(val('M24'),val('M25')+val('M28'))||!equal(val('M25'),val('M26')+val('M27'))||!equal(val('M41'),rows.slice(34,40).reduce((s,r)=>s+r.value,0)))throw Error('Matregisteret er ikke avstemt');
 const a=data.derived?.scenario;
 if(!a||!Number.isSafeInteger(a.population)||a.population<=0||a.kcalPerPersonDay!==2450||a.reserveDaysIllustrative!==45||a.dailyKcal!==a.population*a.kcalPerPersonDay||a.annualKcal!==a.dailyKcal*365||a.reserveKcal!==a.dailyKcal*45)throw Error('Ugyldig behovsscenario');
 const missing=['productionEdibleKcal','externalDeliveriesKcal','externalDispatchKcal','openingStockKcal','closingStockKcal','lossKcal','otherNonFoodUsesKcal','localDeliveredKcal','coverage'];
 if(missing.some(k=>data.foodBalance?.[k]!==null))throw Error('Uavklart matbalanse må ikke erstattes med råvaredata');
 return {rows,groups:groups.map(([id,label])=>({id,label})),scenario:{...a},milkLitres:val('M33'),slaughterKg:val('M41'),slaughter:rows.slice(34,40),farmArea:val('M01'),farms:val('M04'),coverage:null,localDeliveredKcal:null,unknown:missing};
}
export function foodRows(model,group='all'){return model.rows.filter(r=>group==='all'||r.group===group);}
