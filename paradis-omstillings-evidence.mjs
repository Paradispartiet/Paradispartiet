const str=x=>typeof x==='string'&&x.trim().length>0;
const safe=x=>typeof x==='string'&&/^https:\/\/(?:www\.ssb\.no|data\.ssb\.no|www\.aseral\.kommune\.no|www\.nve\.no|www\.aenergi\.no|www\.nibio\.no|data\.norge\.no|avdekk\.no|omsorgsguiden\.no|morninganalytics\.com|elhub\.no)\//.test(x)&&!/[\\\s]/.test(x);
const reports={R01:'REGJERING-LOKAL-REFERANSE-ASERAL.md',R02:'REGJERING-ASERAL-BOLIGAREAL-R02.md',R03:'REGJERING-ASERAL-MATREGNSKAP-R03.md',R04:'REGJERING-ASERAL-ENERGIREGNSKAP-R04.md','R04.2':'REGJERING-ASERAL-ELHUB-2025.md','R05.2':'REGJERING-ASERAL-OPPGAVEREGNSKAP-R051.md'};
function card(ref,indicator,value,unit,period,status,note,source){
 if(!str(indicator)||!str(status)||!str(note)||!(value===null||Number.isFinite(value)&&value>=0)||value!==null&&!str(unit))throw Error('Ugyldig referanse '+ref);
 return {ref,indicator,value,unit,period:period||'Måletidspunkt ikke angitt',status,note,source:safe(source)?source:null,report:'docs/'+reports[ref.split(':')[0]]};
}
export function taskEvidence(taskId,registers){
 const {reference,local,housing,food,energy,elhub}=registers;
 const task=reference?.tasks?.find(t=>t.taskId===taskId);
 if(!task||!Array.isArray(task.evidence))return {cards:[],unresolved:['Oppgavereferanse mangler']};
 const cards=[],unresolved=[];
 for(const ref of [...new Set(task.evidence)]){
  try{
   const [prefix,id]=ref.split(':');
   let group=[];
   if(prefix==='R01'&&id==='I01'){
    const x=local.infrastructure.find(x=>x.id===id);
    group=[card(ref,x.name,x.capacity,x.unit,null,x.status,x.description+' '+x.missing,x.source)];
   }else if(prefix==='R01'){
    const x=local.observations.find(x=>x.id===id);
    group=[card(ref,x.indicator,x.value,x.unit,x.period,x.status,x.note,x.source)];
   }else if(prefix==='R02'&&id==='arealfordeling'){
    group=[card(ref,'Nedre beregnede grense for registrert boligflate',housing.derived.lowerBoundM2,'m²',housing.period,'Beregnet referanse; direkte detaljuttrekk gjenstår','Bebodde og ubebodde boliger. Ikke tildelingsklar boligflate.',housing.source.url)];
   }else if(prefix==='R03'){
    const x=food.observations.find(x=>x.id===id);
    group=[card(ref,x.indicator,x.value,x.unit,x.period,x.status,x.note+' Avgrensning: '+x.boundary+'.',food.sources[x.source].url)];
   }else if(prefix==='R04'&&id.startsWith('utvalg')){
    group=[card('R04:normal','Midlere årsproduksjon, fire kraftverk',energy.derived.normalGWh,'GWh/år','1991–2020','Registrert normalproduksjon','Utvalg, ikke faktisk årsproduksjon eller lokal leveringsrett.',energy.plants[0].source),card('R04:effekt','Sum maksimal ytelse, fire kraftverk',energy.derived.maxMW,'MW','Registerverdi','Registrert maksimal ytelse','Ikke garantert samtidig eller lokal effekt.',energy.plants[0].source)];
    if(elhub?.year===2025&&elhub.completeMonths===12&&elhub.hoursPerGroup===8760&&/^\d+\.\d{3}$/.test(elhub.totalKWh))group.push(card('R04.2:forbruk','Målt strømforbruk, alle grupper',Number(elhub.totalKWh)/1e6,'GWh','2025','Avstemt Elhub-register','Nettuttak, ikke samlet energibruk eller tilgjengelig kraft.','https://elhub.no/data-og-innsikt/datakatalog'));
    else unresolved.push('R04.2:forbruk');
   }else if(prefix==='R05.2'){
    const x=reference.serviceEvidenceR052.observations.find(x=>x.id===id&&x.taskId===taskId);
    group=[card(ref,x.indicator,x.value,x.unit,x.period,x.status,x.note,reference.serviceEvidenceR052.sources[x.source].url)];
   }else throw Error('Ukjent referanse');
   cards.push(...group);
  }catch{unresolved.push(ref);}
 }
 return {cards,unresolved};
}
