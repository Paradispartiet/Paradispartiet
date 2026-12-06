import {scenario} from './paradis-scenario.mjs';
export const localMetrics=[
 {id:'housing',label:'Boligareal',unit:'m²',definition:'Tilgjengelig sammenlignbart rettighetsareal. Ikke brutto byggeareal eller antall boliger.'},
 {id:'food',label:'Matenergi',unit:'kcal/år',definition:'Spiselig levert energi til innbyggerne, inkludert regionale leveranser. Ikke produksjonsvekt.'},
 {id:'energy',label:'Boligdriftsenergi',unit:'kWh/år',definition:'Dokumentert leverbar energi til boligdrift innen samme systemgrense. Ikke samlet kraftproduksjon eller effekt.'},
 {id:'work',label:'Netto arbeidskapasitet',unit:'timer/år',definition:'Netto disponibel tid og oppgaveberegnet behov etter kompetanse, fravær og overlapp. V1s bruttotimer er ikke netto.'}
];
export function parseQuantity(value){
 if(typeof value!=='string'||!value.trim())return null;
 const s=value.trim().replace(',','.');
 if(!/^\d+(?:\.\d{1,3})?$/.test(s))return NaN;
 const n=Number(s);return Number.isFinite(n)&&n<=1e13?n:NaN;
}
export function localAssessment(input,records={}){
 const x=scenario(input);
 const needs={housing:x.area,food:x.foodKcal,energy:x.homeEnergyKwh,work:parseQuantity(records.work?.need??'')};
 return localMetrics.map(metric=>{
  const row=records[metric.id]??{},need=needs[metric.id],available=parseQuantity(row.available??'');
  const metadata=Boolean(row.source?.trim()&&row.period?.trim()&&row.comparable===true);
  const valid=Number.isFinite(need)&&Number.isFinite(available)&&metadata;
  return {...metric,need:Number.isFinite(need)?need:null,available:Number.isFinite(available)?available:null,gap:valid?need-available:null,status:valid?'scenario':Number.isNaN(available)||Number.isNaN(need)?'ugyldig':'ukjent'};
 });
}
