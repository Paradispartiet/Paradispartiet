const kinds=['minutes','kWh','nok','materials'];
const text=x=>typeof x==='string'&&x.trim().length>0;
const value=(v,signed=false)=>Number.isSafeInteger(v)&&Math.abs(v)<=1e12&&(signed||v>=0);
const token=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9_-]{0,79}$/.test(x);
export const gainKinds=Object.freeze([...kinds]);
export function reconcileGains(registry,plan={}){
 const missing=[],invalid=[],detail=[];
 const ids=registry?.packages?.map(p=>p.id);
 if(!Array.isArray(ids)||ids.length!==8||new Set(ids).size!==ids.length||ids.some((id,i)=>id!=='S'+String(i+1).padStart(2,'0')))throw Error('Ugyldig samordningsregister');
 const selected=plan.selected;
 if(!Array.isArray(selected)||!selected.length)return {status:'incomplete',missing:['Velg minst én samordningspakke'],invalid,detail,totals:null};
 if(new Set(selected).size!==selected.length||selected.some(id=>!ids.includes(id)))return {status:'invalid',missing,invalid:['Ugyldig pakkevalg'],detail,totals:null};
 if(!text(plan.boundary)||!text(plan.baselinePeriod)||!text(plan.comparisonPeriod)||!text(plan.transitionPeriod)||!Number.isSafeInteger(plan.priceYear)||plan.priceYear<1900||plan.priceYear>2200||!['scenario','observed'].includes(plan.basis))missing.push('Felles grense, før-/etterperiode, overgangsperiode, prisår og datagrunnlag');
 if(!text(plan.source)||plan.comparable!==true||plan.qualityProtected!==true||plan.overlapReviewed!==true)missing.push('Kilde, sammenlignbarhet, tjenestekvalitet og overlappskontroll');
 const records=plan.rows??{};
 if(typeof records!=='object'||Array.isArray(records)||Object.keys(records).some(id=>!selected.includes(id)))return {status:'invalid',missing,invalid:['Ukjent eller ikke valgt pakke i regnskapet'],detail,totals:null};
 const used=new Set();
 function measured(row,kind,prefix,material=null){
  if(!row||typeof row!=='object'){missing.push(prefix+': målepost');return null;}
  const before=missing.length+invalid.length;
  if(!text(row.source)||!text(row.definition))missing.push(prefix+': kilde og måleavgrensning');
  if(!Array.isArray(row.componentIds)||!row.componentIds.length||row.componentIds.length>100||!row.componentIds.every(token))missing.push(prefix+': avstemte komponent-ID-er');
  else for(const id of row.componentIds){
   const key=kind+':'+(material||'')+':'+id;
   if(used.has(key))invalid.push(prefix+': overlapp '+key);
   used.add(key);
  }
  for(const k of ['baseline','recurring','transition',...(kind==='nok'?['investment']:[])]){
   if(row[k]==null)missing.push(prefix+': '+k);
   else if(!value(row[k],k==='investment'))invalid.push(prefix+': ugyldig '+k);
  }
  if(kind!=='nok'&&row.investment!=null)invalid.push(prefix+': investering i kroner føres bare i pengeregnskapet');
  if(before!==missing.length+invalid.length)return null;
  const investment=kind==='nok'?row.investment:0;
  return {baseline:row.baseline,recurring:row.recurring,transition:row.transition,...(kind==='nok'?{investment}:{}),steadyGain:row.baseline-row.recurring,yearGain:row.baseline-row.recurring-row.transition-investment};
 }
 for(const id of selected){
  const record=records[id],before=missing.length+invalid.length,out={id,metrics:{}};
  if(!record||typeof record!=='object'){missing.push(id+': regnskap');detail.push({...out,status:'incomplete'});continue;}
  if(record.boundary!==plan.boundary||record.baselinePeriod!==plan.baselinePeriod||record.comparisonPeriod!==plan.comparisonPeriod||record.transitionPeriod!==plan.transitionPeriod||record.priceYear!==plan.priceYear)invalid.push(id+': ulik periode, prisår eller grense');
  if(Object.keys(record.metrics??{}).some(k=>!kinds.includes(k)))invalid.push(id+': ukjent måleart');
  for(const kind of kinds){
   const entry=record.metrics?.[kind],prefix=id+': '+kind;
   if(!entry){missing.push(prefix);continue;}
   if(entry.state==='na'){
    if(!text(entry.reason))missing.push(prefix+': begrunnelse for ikke relevant');
    if(['baseline','recurring','transition','investment','items','componentIds'].some(k=>entry[k]!=null))invalid.push(prefix+': ikke relevant kan ikke inneholde måleverdier');
    out.metrics[kind]={state:'na',reason:entry.reason};continue;
   }
   if(entry.state!=='measured'){invalid.push(prefix+': ukjent måletilstand');continue;}
   if(kind==='materials'){
    if(!Array.isArray(entry.items)||!entry.items.length||entry.items.length>30){missing.push(prefix+': materialtyper');continue;}
    const codes=new Set(),items=[];
    for(const item of entry.items){
     if(!token(item?.material)||codes.has(item.material)){invalid.push(prefix+': ugyldig eller duplisert materialkode');continue;}
     codes.add(item.material);
     const result=measured(item,kind,prefix+': '+item.material,item.material);
     if(result)items.push({material:item.material,...result});
    }
    out.metrics[kind]={state:'measured',items};continue;
   }
   const result=measured(entry,kind,prefix);
   if(result)out.metrics[kind]={state:'measured',...result};
  }
  detail.push({...out,status:before===missing.length+invalid.length?'complete':'incomplete'});
 }
 if(missing.length||invalid.length)return {status:invalid.length?'invalid':'incomplete',missing,invalid,detail,totals:null};
 const sum=(rows,money=false)=>{
  if(!rows.length)return null;
  return Object.fromEntries(['baseline','recurring','transition',...(money?['investment']:[]),'steadyGain','yearGain'].map(k=>[k,rows.reduce((s,r)=>s+r[k],0)]));
 };
 const totals=Object.fromEntries(['minutes','kWh','nok'].map(k=>[k,sum(detail.map(r=>r.metrics[k]).filter(r=>r.state==='measured'),k==='nok')]));
 const materials=detail.flatMap(r=>r.metrics.materials.state==='measured'?r.metrics.materials.items:[]);
 totals.materials=materials.length?Object.fromEntries([...new Set(materials.map(r=>r.material))].sort().map(code=>[code,sum(materials.filter(r=>r.material===code))])):null;
 if(Object.values(totals).every(v=>v===null))return {status:'incomplete',missing:['Ingen målt eller antatt ressursvirkning registrert'],invalid,detail,totals:null};
 return {status:'reconciled',basis:plan.basis,selected:[...selected],detail,missing,invalid,totals,availableWorkMinutes:null,limitations:'Kun valgte pakker og oppgitt sammenligningsgrunnlag. Avstemming er ikke uavhengig verifikasjon. Ingen summering på tvers av enheter eller automatisk overføring til andre regnskap.'};
}
