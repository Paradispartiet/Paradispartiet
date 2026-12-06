export const sectors=Object.freeze([
 ['health','Helse og omsorg'],['education','Utdanning'],['housing','Bolig'],['food','Mat'],['transport','Transport'],['energy','Energi'],['technology','Teknologi og varer'],['welfare','Pensjon, trygd og NAV'],['other','FriMarked og øvrig samfunn']
]);
export const fields=Object.freeze([
 ['baseline','Eksisterende offentlig drift (B)',false],['retained','Beholdt drift (R)',false],['newOps','Ny eller utvidet drift (N)',false],['transition','Overgangsdrift i analyseåret (T)',false],['investment','Netto ekstra investeringsutbetaling i året (I)',true],['revenueChange','Endring i ordinære inntekter (ΔS)',true],['newRecurring','Ny, ekstern driftsfinansiering i året (F)',false],['newCapital','Ny, ekstern investeringsfinansiering i året',false]
]);
export function calculateSector(row){
 const missing=[],invalid=[];
 for(const [key,,signed] of fields){
  const n=row?.[key];
  if(n===null||n===undefined){missing.push(key);continue;}
  if(!Number.isSafeInteger(n)||Math.abs(n)>1e14||(!signed&&n<0))invalid.push(key);
 }
 if(missing.length||invalid.length)return {complete:false,missing,invalid};
 const {baseline,retained,newOps,transition,investment,revenueChange,newRecurring,newCapital}=row;
 const operatingChange=retained+newOps+transition-baseline;
 const fundingBefore=operatingChange-revenueChange;
 const annualGap=fundingBefore-newRecurring;
 const investmentGap=investment-newCapital;
 return {complete:true,operatingChange,fundingBefore,annualGap,investmentGap,yearGap:annualGap+investmentGap,steadyOperatingChange:retained+newOps-baseline};
}
export function calculateEconomy(rows){
 const detail=sectors.map(([id,name])=>({id,name,...calculateSector(rows?.[id])}));
 const complete=detail.filter(x=>x.complete).length;
 const keys=['operatingChange','fundingBefore','annualGap','investmentGap','yearGap','steadyOperatingChange'];
 const totals=complete===sectors.length?Object.fromEntries(keys.map(k=>[k,detail.reduce((sum,row)=>sum+row[k],0)])):null;
 return {detail,complete,totals};
}
export function parseMillions(raw){
 if(typeof raw!=='string')return NaN;
 const s=raw.trim().replace(',','.');
 if(!s)return null;
 if(!/^-?\d+(?:\.\d{1,3})?$/.test(s))return NaN;
 return Math.round(Number(s)*1e6);
}
