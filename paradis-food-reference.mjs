// Reference only: do not infer delivered edible energy from raw material.
const groups=[['land','Jordbruk og areal',1,23],['animals','Husdyrbestand',24,32],['deliveries','Råvareleveranser',33,42]];
export function readFoodReference(data){
 if(data?.version!==1||data.geography!=='4224 Åseral'||!Array.isArray(data.observations)||data.observations.length<42)throw Error('Ugyldig matregister');
 const rows=new Map();
 for(const r of data.observations){
  if(!/^M\d{2,}$/.test(r.id)||rows.has(r.id)||!Number.isFinite(r.value)||r.value<0||!['daa','prosent','bedrifter','dyr','liter','kg','foretak'].includes(r.unit)||!r.indicator||!r.period||!r.boundary||!r.note||!r.status||!data.sources?.[r.source]?.name||!/^https:\/\/(?:www\.ssb\.no|data\.ssb\.no|www\.nibio\.no|data\.norge\.no)\//.test(data.sources[r.source].url))throw Error('Ugyldig matpost '+r.id);
  rows.set(r.id,{...r,sourceName:data.sources[r.source].name,sourceUrl:data.sources[r.source].url});
 }
 const get=(i,unit)=>{const r=rows.get('M'+String(i).padStart(2,'0'));if(!r||r.unit!==unit)throw Error('Mangler matpost '+i);return r.value;};
 for(let i=1;i<=42;i++)if(!rows.has('M'+String(i).padStart(2,'0')))throw Error('Manglende matpost');
 const area=get(1,'daa'),mapped=get(7,'daa'),subsidized=get(8,'daa'),possible=get(9,'daa');
 const cattle=get(24,'dyr'),cows=get(25,'dyr'),milkCows=get(26,'dyr'),otherCows=get(27,'dyr');
 const meat=[35,36,37,38,39,40].map(i=>get(i,'kg')),totalMeat=get(41,'kg');
 if(mapped!==subsidized+possible||get(21,'daa')!==area||get(22,'daa')+get(23,'daa')!==area||milkCows+otherCows!==cows||cows+get(28,'dyr')!==cattle||Math.abs(meat.reduce((s,v)=>s+v,0)-totalMeat)>0.00001)throw Error('Matregister ikke avstemt');
 const s=data.derived?.scenario;
 if(!s||!Number.isSafeInteger(s.population)||s.population<=0||s.kcalPerPersonDay!==2450||s.dailyKcal!==s.population*s.kcalPerPersonDay||s.annualKcal!==s.dailyKcal*365||s.reserveDaysIllustrative!==45||s.reserveKcal!==s.dailyKcal*45)throw Error('Ugyldig behovsscenario');
 if(!data.foodBalance||data.foodBalance.localDeliveredKcal!==null||data.foodBalance.coverage!==null)throw Error('Panelet er ikke et kapasitetsregnskap');
 return {rows:[...rows.values()],groups:groups.map(([id,label])=>({id,label})),area,mapped,possible,milk:get(33,'liter'),totalMeat,daily:s.dailyKcal,annual:s.annualKcal,reserve:s.reserveKcal,population:s.population,coverage:null};
}
export function foodRows(model,group='all'){
 if(group==='all')return model.rows;
 const range=groups.find(g=>g[0]===group);if(!range)return [];
 return model.rows.filter(r=>Number(r.id.slice(1))>=range[2]&&Number(r.id.slice(1))<=range[3]);
}
