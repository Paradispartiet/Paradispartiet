import {scenario} from './paradis-scenario.mjs';
const text=v=>typeof v==='string'&&v.trim().length>0;
const statuses=new Set(['publisert statistikk','kommunal opplysning','planlagt prosjekt']);
const safeSource=v=>{try{const u=new URL(v);return u.protocol==='https:'&&['www.ssb.no','www.aseral.kommune.no','aseral.kommune.no'].includes(u.hostname)&&!u.username&&!u.password;}catch{return false;}};
export function readLocalReference(data){
 if(data?.version!==1||!text(data.geography)||!Array.isArray(data.observations)||!data.observations.length)throw Error('Ugyldig referanseregister');
 const seen=new Set();
 for(const row of data.observations){
  if(!/^A\d{2,}$/.test(row.id)||seen.has(row.id)||!text(row.sector)||!text(row.indicator)||!Number.isFinite(row.value)||!text(row.unit)||!text(row.period)||!text(row.note)||!text(row.checked)||row.geography!==data.geography||!statuses.has(row.status)||!safeSource(row.source)||(row.tableUrl&&!safeSource(row.tableUrl)))throw Error('Ugyldig referansepost: '+row.id);
  seen.add(row.id);
 }
 const population=data.observations.find(r=>r.id==='A01'&&r.unit==='personer'&&r.status==='publisert statistikk')?.value;
 const a=data.derived?.scenario?.assumptions;
 if(!a||a.sqmPerPerson!==60||a.days!==365)throw Error('Ukjente scenarioforutsetninger');
 const input={population,participants:a.contributorsShare*100,hours:a.weeklyHours,weeks:a.weeks,energy:a.kwhPerSqmYear,kcal:a.kcalPerPersonDay};
 const result=scenario(input);
 if(['housing','food','energy','work'].some(k=>data.localCapacity?.[k]!==null))throw Error('Referansepanelet støtter ikke innlasting av kapasitet');
 return {geography:data.geography,rows:data.observations.map(r=>({...r})),sectors:[...new Set(data.observations.map(r=>r.sector))],input,result,unknownCapacity:4};
}
export function referenceRows(model,sector='all'){return model.rows.filter(r=>sector==='all'||r.sector===sector);}
