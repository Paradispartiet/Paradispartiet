import {reconcileAgriculture,machineClasses} from './paradis-agriculture-resources.mjs';
const host=document.getElementById('agriculture-resource-fields');
const status=document.getElementById('agriculture-resource-status');
const result=document.getElementById('agriculture-resource-result');
const make=(t,s)=>{const e=document.createElement(t);if(s!==undefined)e.textContent=s;return e;};
const fmt=v=>v===null?'Ukjent':typeof v==='number'?v.toLocaleString('nb-NO',{maximumFractionDigits:3}):String(v);
const template={basis:'scenario',period:'',boundary:'',days:365,disjointOperations:false,disjointEnergy:false,disjointNutrients:false,disjointAnimalGroups:false,completeBoundary:false,biology:[],machines:{fleet:[],operations:[]},diesel:{source:'',openingLitres:null,purchasedLitres:null,otherInLitres:null,closingLitres:null,soldLitres:null,lossLitres:null,stationaryUseLitres:null,otherUseLitres:null,lowerHeatingMJPerLitre:null},electricity:{source:'',gridImportKWh:null,onsiteGenerationKWh:null,gridExportKWh:null,openingStoredKWh:null,closingStoredKWh:null,storageAndNetworkLossKWh:null,uses:{milkingCooling:null,ventilationHeating:null,feedHandling:null,dryingStorage:null,processing:null,other:null}},fertilizer:Object.fromEntries(['N','P','K'].map(n=>[n,{source:'',openingManureKg:null,generatedManureKg:null,importedManureKg:null,closingManureKg:null,exportedManureKg:null,manureLossKg:null,appliedManureKg:null,appliedMineralKg:null,appliedOtherKg:null,manureAvailableFraction:null,mineralAvailableFraction:null,otherAvailableFraction:null,cropFertilizerNeedKg:null,externalFeedKg:null,externalOtherKg:null,externalProductExportKg:null,externalOtherExportKg:null}])),otherFinalEnergyMJ:null,otherPersonHours:null};
const fields={};
const panels=[['basis','Grunnlag og systemgrense',['basis','period','boundary','days','disjointOperations','disjointEnergy','disjointNutrients','disjointAnimalGroups','completeBoundary']],['biology','R13.5 Biologiske behov',['biology']],['machines','R14.0 Maskiner og timer',['machines']],['diesel','R14.1 Diesel',['diesel']],['electricity','R14.2 Elektrisitet',['electricity']],['fertilizer','R15.0 Gjødsel og N/P/K',['fertilizer']],['other','R16.0 Øvrig energi og arbeid',['otherFinalEnergyMJ','otherPersonHours']]];
let feed=null;
function clear(){result.replaceChildren();status.textContent='Ikke beregnet.';}
for(const [id,label,keys] of panels){
 const d=make('details');d.open=id==='basis';d.append(make('summary',label));
 const a=make('textarea');a.rows=id==='fertilizer'?12:7;a.style.width='100%';a.setAttribute('aria-label',label+' (JSON)');a.dataset.resourceSection=id;
 a.value=JSON.stringify(Object.fromEntries(keys.map(k=>[k,template[k]])),null,2);a.addEventListener('input',clear);d.append(a);host.append(d);fields[id]=a;
 if(id==='biology'||id==='machines'){
  const b=make('button','Vis felteksempel');b.type='button';b.addEventListener('click',()=>{
   const data=id==='biology'?{biology:[{id:'gruppe-1',group:'dairy-cows',species:'storfe',stage:'laktasjon',model:'',source:'',sameModel:false,animalDays:null,energySystem:'NEL',proteinSystem:'AAT',energyNeedMJDay:null,energySupplyMJDay:null,proteinNeedGDay:null,proteinSupplyGDay:null}]}:{machines:{fleet:[{id:'maskin-1',type:machineClasses[0],label:'Traktor',source:'',count:null,availableHoursPerMachine:null}],operations:[{id:'operasjon-1',machineId:'maskin-1',label:'Slått',source:'',unit:'daa',amount:null,hoursPerUnit:null,workersPerMachine:null,carrier:'diesel',dieselLitresPerHour:null,electricKWhPerHour:0}]}};
   if(a.value!==JSON.stringify(Object.fromEntries(keys.map(k=>[k,template[k]])),null,2))return;
   a.value=JSON.stringify(data,null,2);clear();
  });d.append(b);
 }
}
document.addEventListener('paradis-feed-scenario',e=>{feed=e.detail?.status==='balanced-feed-scenario'?e.detail:null;clear();document.getElementById('agriculture-feed-link').textContent=feed?'Fôrscenario tilkoblet – dyredøgn kontrolleres.':'Intet avstemt fôrscenario tilkoblet.';});
document.getElementById('agriculture-resource-calculate').addEventListener('click',()=>{
 clear();
 let p={};
 try{for(const [id,,keys] of panels){const o=JSON.parse(fields[id].value);if(!o||typeof o!=='object'||Object.keys(o).length!==keys.length||!keys.every(k=>Object.hasOwn(o,k)))throw Error('Ugyldige felt i '+id);p={...p,...o};}}catch(e){status.textContent=e.message;return;}
 const r=reconcileAgriculture(p,feed);if(r.status==='incomplete'){status.textContent=r.issues.join(' · ');return;}
 status.textContent=({'partial-resource-scenario':'Delvis scenario – ukjente grunnlag','unbalanced-resource-scenario':'Avvik i ressursregnskap','reconciled-resource-scenario':'Avstemt scenario – ikke faktisk lokal kapasitet'})[r.status];
 const s=r.sections;
 const dl=make('dl');
 function row(label,v,unit=''){dl.append(make('dt',label));dl.append(make('dd',fmt(v)+(v===null?'':' '+unit)));}
 row('Sluttenergi',r.finalEnergy.value,'MJ');row('Kjent delsum sluttenergi',r.finalEnergy.knownSubtotal,'MJ');row('Personarbeid',r.personHours.value,'timer');row('Maskintimer',s.machine.machineHours.value,'timer');
 row('Dieselbruk',s.diesel.consumption.value,'liter');row('Dieselavvik',s.diesel.differenceLitres,'liter');row('Strømbruk',s.electricity.consumption.value,'kWh');row('Strømavvik',s.electricity.differenceKWh,'kWh');
 for(const x of s.fertilizer.rows){row(x.nutrient+' gjødsellageravvik',x.manureDifferenceKg,'kg');row(x.nutrient+' effektiv tilførsel minus scenariobehov',x.fieldDifferenceKg,'kg');row(x.nutrient+' ekstern nettotilførsel',x.gateSurplusKg,'kg');}
 for(const x of s.biology.rows){row(x.id+' energidifferanse ('+x.energySystem+')',x.energyDifferenceMJ,'MJ');row(x.id+' proteindifferanse ('+x.proteinSystem+')',x.proteinDifferenceKg,'kg');}
 for(const x of s.machine.balances)row(x.label+' restkapasitet',x.remainingHours,'timer');
 result.append(dl,make('p','Ingen faktisk produksjonskapasitet, biologisk tilstrekkelighet eller selvforsyning beregnet. Årskapasitet er ikke sesongkapasitet.'));
});
(async()=>{const e=document.getElementById('agriculture-reference-rows');try{const r=await fetch('docs/REGJERING-JORDBRUK-RESSURSREFERANSER-R160.json');if(!r.ok)throw Error();const d=await r.json();if(d.scope!=='nonlocal-reference-not-local-use'||d.rows.length!==9)throw Error();for(const x of d.rows){const p=make('p',x.region+' · '+x.year+' · '+x.metric+': '+fmt(x.value)+' '+x.unit+' '),a=make('a','Kilde');a.href=x.source;p.append(a);e.append(p);}}catch{e.textContent='Referanser kunne ikke lastes.';}})();
