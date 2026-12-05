import {calculateSector,parseMillions} from './paradis-economy.mjs';
export {parseMillions};
export const moneyFields=[
 ['baseline','Eksisterende offentlig drift'],['retained','Beholdt offentlig drift og ytelser'],
 ['basic','Ny drift i BasicMarked'],['otherOps','Øvrig ny drift (inkl. renter)'],
 ['transition','Midlertidig overgangsdrift'],['investment','Netto ekstra investering'],
 ['taxChange','Endring i skatter og avgifter'],['otherRevenue','Endring i øvrige ordinære inntekter'],
 ['newRecurring','Ny ekstern driftsfinansiering uten lån'],['newCapital','Ny ekstern investeringsfinansiering uten lån'],
 ['draw','Nye låneopptak'],['repay','Avdrag på nye lån']
];
const signed=new Set(['investment','taxChange','otherRevenue']);
const limit=1e13;
export function calculateYear(row){
 const missing=[],invalid=[];
 for(const [key] of moneyFields){
  const v=row?.[key];
  if(v==null)missing.push(key);
  else if(!Number.isSafeInteger(v)||Math.abs(v)>limit||(!signed.has(key)&&v<0))invalid.push(key);
 }
 const hoursAvailable=row?.hoursAvailable,hoursRequired=row?.hoursRequired;
 const validHours=v=>Number.isSafeInteger(v)&&v>=0&&v<=1e9;
 const labor=validHours(hoursAvailable)&&validHours(hoursRequired)?{available:hoursAvailable,required:hoursRequired,margin:hoursAvailable-hoursRequired}:null;
 const protection=row?.protection===true;
 if(missing.length||invalid.length)return {complete:false,missing,invalid,labor,protection};
 const x=calculateSector({baseline:row.baseline,retained:row.retained,newOps:row.basic+row.otherOps,transition:row.transition,investment:row.investment,revenueChange:row.taxChange+row.otherRevenue,newRecurring:row.newRecurring,newCapital:row.newCapital});
 if(!x.complete)throw Error('avstemming');
 return {...x,missing,invalid,labor,protection,beforeDebt:x.yearGap,cashGap:x.yearGap+row.repay-row.draw,draw:row.draw,repay:row.repay};
}
export function calculateTransition(rows){
 if(!Array.isArray(rows)||rows.length<1||rows.length>10)throw RangeError('år');
 let debt=0,cumulative=0,valid=true,peak=null;
 const detail=rows.map((row,index)=>{
  const year=calculateYear(row);let debtError=false;
  if(!year.complete)valid=false;
  if(valid){
   if(year.repay>debt+year.draw){debtError=true;valid=false;}
   else{debt+=year.draw-year.repay;cumulative+=year.cashGap;peak=peak===null?year.cashGap:Math.max(peak,year.cashGap);}
  }
  return {...year,year:index+1,debtError,debt:valid?debt:null,cumulative:valid?cumulative:null};
 });
 const readiness=detail.every(y=>y.complete&&!y.debtError&&y.labor!==null&&y.labor.margin>=0&&y.protection);
 return {detail,complete:detail.filter(y=>y.complete).length,totals:valid?{cumulativeCashGap:cumulative,peakAnnualCashGap:peak,endingNewDebt:debt,beforeDebt:detail.reduce((s,y)=>s+y.beforeDebt,0)}:null,readiness};
}
export function parseHours(raw){const s=String(raw??'').trim();return !s?null:/^\d+$/.test(s)?Number(s):NaN;}
