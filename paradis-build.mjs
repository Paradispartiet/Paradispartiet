import {localAssessment,parseQuantity} from './paradis-reality.mjs';
export const areas=[
 ['housing','Bolig','m² rettighetsareal'],['food','Mat, lager og distribusjon','tonn leveringskapasitet/år'],['energy','Energi','kW dimensjonerende effekt'],['water','Vann og avløp','m³/døgn'],['education','Skole og læring','plasser'],['health','Helse og omsorg','plasser'],['community','Fellesbygg','m² bruksareal']
];
export const modes=[['reuse','Gjenbruk uten tilvekst'],['rehab','Rehabilitering uten tilvekst'],['convert','Ombygging med netto tilvekst'],['build','Nybygg / ny kapasitet']];
export const numericFields=['need','existing','loss',...modes.flatMap(([id])=>[id+'Qty',id+'Cost',id+'Hours',id+'Material'])];
const quantity=v=>parseQuantity(v??'');
const valid=n=>Number.isFinite(n)&&n>=0;
export function buildingReference(input,records){
 const row=localAssessment(input,records).find(x=>x.id==='housing');
 return {need:row.need,existing:row.gap===null?null:row.available};
}
export function calculateArea(row={},housingRef=null){
 const need=housingRef?housingRef.need:quantity(row.need),existing=housingRef?housingRef.existing:quantity(row.existing);
 const loss=quantity(row.loss);
 const amounts=Object.fromEntries(modes.map(([id])=>[id,quantity(row[id+'Qty'])]));
 const numbers=[need,existing,loss,...Object.values(amounts)];
 const metadata=Boolean(row.source?.trim()&&row.period?.trim()&&row.comparable===true);
 const capacityValid=numbers.every(valid)&&metadata;
 const overlap=[existing,loss,amounts.reuse,amounts.rehab].every(valid)&&(loss+amounts.reuse+amounts.rehab>existing);
 const final=capacityValid&&!overlap?existing-loss+amounts.convert+amounts.build:null;
 // Reuse and rehabilitation preserve capacity already in existing. Conversion is net gain only.
 const outcomes={};
 for(const [key,suffix] of [['cost','Cost'],['hours','Hours'],['material','Material']]){
  let total=0,complete=true;
  for(const [id] of modes){
   const q=amounts[id],rate=quantity(row[id+suffix]);
   if(!valid(q)){complete=false;continue;}
   if(q===0)continue;
   if(!valid(rate)){complete=false;continue;}
   total+=q*rate;
  }
  outcomes[key]=complete&&metadata&&!overlap&&Number.isFinite(total)&&total<=Number.MAX_SAFE_INTEGER?total:null;
 }
 return {need,existing,loss,amounts,overlap,final,gap:final===null?null:need-final,...outcomes};
}
export function calculateBuild(input,scope){
 const housing=buildingReference(input,scope.reality);
 const detail=areas.map(([id,name,unit])=>({id,name,unit,...calculateArea(scope.build?.[id],id==='housing'?housing:null)}));
 const ready=detail.filter(x=>x.gap!==null).length;
 const boundaries=areas.map(([id])=>scope.build?.[id]?.period?.trim()??'');
 const commonBoundary=boundaries.every(b=>b&&b===boundaries[0]);
 const aggregate=key=>{if(ready!==areas.length||!commonBoundary||detail.some(x=>x[key]===null))return null;const sum=detail.reduce((s,x)=>s+x[key],0);return Number.isFinite(sum)&&sum<=Number.MAX_SAFE_INTEGER?sum:null;};
 return {detail,ready,commonBoundary,cost:aggregate('cost'),hours:aggregate('hours'),material:aggregate('material')};
}
