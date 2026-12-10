import {reconcileAgriculture,machineClasses} from './paradis-agriculture-resources.mjs';
const host=document.getElementById('agriculture-resource-fields');
const status=document.getElementById('agriculture-resource-status');
const result=document.getElementById('agriculture-resource-result');
const make=(t,s)=>{const e=document.createElement(t);if(s!==undefined)e.textContent=s;return e;};
const fmt=v=>v===null?'Ukjent':typeof v==='number'?v.toLocaleString('nb-NO',{maximumFractionDigits:3}):String(v);
let feed=null,serial=0;
function clear(){result.replaceChildren();status.textContent='Ikke beregnet.';document.dispatchEvent(new CustomEvent('paradis-agriculture-scenario',{detail:null}));}
const groupNames={'dairy-cows':'Melkekyr','suckler-cows':'Ammekyr','other-cattle':'Andre storfe',sheep:'Sauer','other-animals':'Andre dyr'};
const machineNames={tractor:'Traktor',harvester:'Høstemaskin','forage-equipment':'Grovfôrutstyr',transport:'Transport',feeding:'Fôringsutstyr','manure-equipment':'Gjødselutstyr',other:'Annet'};
function section(parent,id,title,open=false){const d=make('details');d.open=open;d.dataset.resourceSection=id;d.append(make('summary',title));parent.append(d);return d;}
function field(parent,key,label,kind='number',options=null,initial=null){
 const l=make('label',label+' '),e=make(kind==='select'?'select':'input');
 e.dataset.resourceField=key;
 if(kind==='select'){
  for(const [value,caption] of options){const o=make('option',caption);o.value=value;e.append(o);}
  e.value=initial??'';
 }else{
  e.type=kind;
  if(kind==='checkbox')e.checked=initial===true;
  else{e.value=initial??'';if(kind==='number'){e.min='0';e.step='any';e.inputMode='decimal';e.placeholder='Ukjent';}}
 }
 if(kind!=='checkbox'){e.style.maxWidth='100%';e.style.minWidth='0';e.style.boxSizing='border-box';}
 l.append(e);parent.append(l);return e;
}
const options=(o)=>[['','Velg'],...Object.entries(o)];
const read=e=>e.type==='checkbox'?e.checked:e.type==='number'?(e.validity.badInput?NaN:e.value.trim()===''?null:Number(e.value)):e.value.trim();
const readFields=f=>Object.fromEntries(Object.entries(f).map(([k,e])=>[k,read(e)]));
const numericFields=(p,labels)=>Object.fromEntries(Object.entries(labels).map(([k,v])=>[k,field(p,k,v)]));
const source=(p)=>field(p,'source','Kilde eller scenarioforutsetning (også når ukjent)','text');
function addButton(p,caption,action){const b=make('button',caption);b.type='button';b.addEventListener('click',()=>{action();clear();});p.append(b);return b;}
const basis=section(host,'basis','1 · År og avgrensning',true);
const base={period:field(basis,'period','År eller periode','text'),boundary:field(basis,'boundary','Geografisk og faglig avgrensning','text'),days:field(basis,'days','Dager i året','select',[['365','365'],['366','366']],'365')};
for(const [k,v] of Object.entries({disjointOperations:'Maskin- og arbeidsoperasjonene overlapper ikke',disjointEnergy:'Energistrømmene overlapper ikke',disjointNutrients:'Næringsstoffstrømmene overlapper ikke',disjointAnimalGroups:'Dyregruppene overlapper ikke',completeBoundary:'Alle relevante strømmer er behandlet, også ukjente'}))base[k]=field(basis,k,v,'checkbox');
const bio=section(host,'biology','2 · Biologiske behov');
bio.append(make('p','Behov og tilførsel må være i samme biologiske modell. Bruttoenergi og råprotein kan ikke brukes her. Legg til alle relevante dyregrupper; tomme lister betyr ingen registrerte grupper i scenariet.'));
const bios=[],fleets=[],ops=[];
function dynamic(parent,list,prefix,caption,create,onChange=()=>{}){
 const id=prefix+'-'+(++serial),d=section(parent,id,caption+' '+serial,true);
 d.dataset.resourceRow=prefix;const f=create(d,id);
 const entry={id,d,f};list.push(entry);
 addButton(d,'Fjern '+caption.toLowerCase(),()=>{list.splice(list.indexOf(entry),1);d.remove();onChange();});
 onChange();return entry;
}
addButton(bio,'Legg til dyregruppe',()=>dynamic(bio,bios,'bio','Dyregruppe',d=>({
 group:field(d,'group','Gruppe','select',options(groupNames)),species:field(d,'species','Art','text'),stage:field(d,'stage','Livs- eller produksjonsfase','text'),model:field(d,'model','Modell og versjon','text'),source:source(d),sameModel:field(d,'sameModel','Behov og tilførsel er fra samme modell','checkbox'),
 animalDays:field(d,'animalDays','Dyredøgn'),energySystem:field(d,'energySystem','Energisystem','select',options({NEL:'NEL',ME:'ME',NE:'NE'})),proteinSystem:field(d,'proteinSystem','Proteinsystem','select',options({AAT:'AAT',MP:'MP',PDI:'PDI'})),
 ...numericFields(d,{energyNeedMJDay:'Energibehov (MJ/dyredøgn)',energySupplyMJDay:'Energitilførsel (MJ/dyredøgn)',proteinNeedGDay:'Proteinbehov (g/dyredøgn)',proteinSupplyGDay:'Proteintilførsel (g/dyredøgn)'})})));
const machines=section(host,'machines','3 · Maskinpark og maskintimer');
machines.append(make('p','Maskintimer og persontimer er forskjellige. Legg til maskiner før operasjoner. Årlig kapasitet sier ikke om sesongarbeidet kan gjennomføres.'));
const fleet=section(machines,'fleet','Maskinpark',true),operations=section(machines,'operations','Arbeidsoperasjoner',true);
function refreshMachineChoices(){
 for(const x of ops){
  const e=x.f.machineId,previous=e.value;e.replaceChildren();
  for(const [id,name] of [['','Velg maskin'],...fleets.map(x=>[x.id,x.f.label.value.trim()||x.id])]){const o=make('option',name);o.value=id;e.append(o);}
  e.value=fleets.some(x=>x.id===previous)?previous:'';
 }
}
addButton(fleet,'Legg til maskin',()=>dynamic(fleet,fleets,'machine','Maskin',d=>{
 const f={type:field(d,'type','Maskintype','select',options(machineNames)),label:field(d,'label','Navn','text'),source:source(d),...numericFields(d,{count:'Antall maskiner',availableHoursPerMachine:'Tilgjengelige timer per maskin i året'})};
 f.label.addEventListener('input',refreshMachineChoices);return f;
},refreshMachineChoices));
addButton(operations,'Legg til operasjon',()=>dynamic(operations,ops,'operation','Operasjon',d=>{
 const f={machineId:field(d,'machineId','Maskin','select',[['','Velg maskin']]),label:field(d,'label','Arbeidsoperasjon','text'),source:source(d),unit:field(d,'unit','Mengdeenhet','select',options({daa:'Dekar',tonne:'Tonn',job:'Oppdrag'})),...numericFields(d,{amount:'Mengde',hoursPerUnit:'Maskintimer per enhet',workersPerMachine:'Personer per maskin'}),carrier:field(d,'carrier','Energibærer','select',options({diesel:'Diesel',electric:'Elektrisitet',other:'Annen energi',none:'Ingen energi'})),dieselLitresPerHour:field(d,'dieselLitresPerHour','Diesel (liter/maskintime)'),electricKWhPerHour:field(d,'electricKWhPerHour','Strøm (kWh/maskintime)')};
 const update=()=>{f.dieselLitresPerHour.disabled=f.carrier.value!=='diesel';f.electricKWhPerHour.disabled=f.carrier.value!=='electric';};f.carrier.addEventListener('change',update);update();return f;
},refreshMachineChoices));
const dieselPanel=section(host,'diesel','4 · Diesel og lager');
dieselPanel.append(make('p','Maskinforbruk overføres fra maskinoperasjonene. Angi bare øvrig forbruk separat.'));
const diesel={source:source(dieselPanel),...numericFields(dieselPanel,{openingLitres:'Inngående lager (liter)',purchasedLitres:'Kjøpt (liter)',otherInLitres:'Annen tilførsel (liter)',closingLitres:'Utgående lager (liter)',soldLitres:'Salg (liter)',lossLitres:'Tap (liter)',stationaryUseLitres:'Stasjonært forbruk (liter)',otherUseLitres:'Øvrig forbruk (liter)',lowerHeatingMJPerLitre:'Nedre brennverdi (MJ/liter)'})};
const electricPanel=section(host,'electricity','5 · Elektrisitet');
electricPanel.append(make('p','Maskinstrøm overføres fra operasjonene. Ikke tell den igjen som øvrig strømbruk.'));
const electricity={source:source(electricPanel),...numericFields(electricPanel,{gridImportKWh:'Import fra nett (kWh)',onsiteGenerationKWh:'Egen produksjon (kWh)',gridExportKWh:'Eksport til nett (kWh)',openingStoredKWh:'Inngående energilager (kWh)',closingStoredKWh:'Utgående energilager (kWh)',storageAndNetworkLossKWh:'Lager- og nettap (kWh)'})};
const uses=numericFields(section(electricPanel,'uses','Strømformål utenom maskinforbruk',true),{milkingCooling:'Melking og kjøling (kWh)',ventilationHeating:'Ventilasjon og varme (kWh)',feedHandling:'Fôrhåndtering (kWh)',dryingStorage:'Tørking og lager (kWh)',processing:'Foredling (kWh)',other:'Annet (kWh)'});
const fertilizerPanel=section(host,'fertilizer','6 · Gjødsel og næringsstoffer');
fertilizerPanel.append(make('p','Angi kg av selve næringsstoffet, ikke kg gjødselprodukt. Virkningsgrad 0–100 %. Intern gjødsel er ikke ny import.'));
const fertilizer={};
for(const [n,title] of Object.entries({N:'Nitrogen (N)',P:'Fosfor (P)',K:'Kalium (K)'})){
 const d=section(fertilizerPanel,n,title),f={source:source(d)};
 Object.assign(f,numericFields(section(d,'manure','Husdyrgjødsel og lager',true),{openingManureKg:'Inngående lager (kg)',generatedManureKg:'Produsert (kg)',importedManureKg:'Importert (kg)',closingManureKg:'Utgående lager (kg)',exportedManureKg:'Eksportert (kg)',manureLossKg:'Tap (kg)',appliedManureKg:'Spredt (kg)'}));
 Object.assign(f,numericFields(section(d,'field','Tilførsel og scenariobehov',true),{appliedMineralKg:'Mineralgjødsel (kg)',appliedOtherKg:'Annen gjødsel (kg)',manureAvailableFraction:'Husdyrgjødsel, virkningsgrad (%)',mineralAvailableFraction:'Mineralgjødsel, virkningsgrad (%)',otherAvailableFraction:'Annen gjødsel, virkningsgrad (%)',cropFertilizerNeedKg:'Antatt behov (kg)'}));
 for(const k of ['manureAvailableFraction','mineralAvailableFraction','otherAvailableFraction'])f[k].max='100';
 Object.assign(f,numericFields(section(d,'gate','Ekstern gårdsgrense',true),{externalFeedKg:'Næringsstoff i importert fôr (kg)',externalOtherKg:'Annen ekstern tilførsel inkl. mineralgjødsel (kg)',externalProductExportKg:'Næringsstoff i eksporterte produkter (kg)',externalOtherExportKg:'Annen ekstern utførsel (kg)'}));
 fertilizer[n]=f;
}
const otherPanel=section(host,'other','7 · Øvrig energi og arbeid');
const other=numericFields(otherPanel,{otherFinalEnergyMJ:'Øvrig sluttenergi (MJ)',otherPersonHours:'Øvrige persontimer'});
function scenario(){
 const p={basis:'scenario',...readFields(base)};p.days=Number(p.days);
 p.biology=bios.map(x=>({id:x.id,...readFields(x.f)}));
 p.machines={fleet:fleets.map(x=>({id:x.id,...readFields(x.f)})),operations:ops.map(x=>{const r={id:x.id,...readFields(x.f)};if(r.carrier!=='diesel')r.dieselLitresPerHour=0;if(r.carrier!=='electric')r.electricKWhPerHour=0;return r;})};
 p.diesel=readFields(diesel);p.electricity={...readFields(electricity),uses:readFields(uses)};
 p.fertilizer=Object.fromEntries(Object.entries(fertilizer).map(([n,f])=>{const r=readFields(f);for(const k of ['manureAvailableFraction','mineralAvailableFraction','otherAvailableFraction'])if(r[k]!==null)r[k]/=100;return [n,r];}));return {...p,...readFields(other)};
}
host.addEventListener('input',clear);host.addEventListener('change',clear);
document.addEventListener('paradis-feed-scenario',e=>{feed=e.detail?.status==='balanced-feed-scenario'?e.detail:null;clear();document.getElementById('agriculture-feed-link').textContent=feed?'Fôrscenario tilkoblet – dyredøgn kontrolleres.':'Intet avstemt fôrscenario tilkoblet.';});
document.getElementById('agriculture-resource-calculate').addEventListener('click',()=>{
 clear();const p=scenario();
 const r=reconcileAgriculture(p,feed);if(r.status==='incomplete'){status.textContent=r.issues.join(' · ');return;}
 status.textContent=({'partial-resource-scenario':'Delvis scenario – ukjente grunnlag','unbalanced-resource-scenario':'Avvik i ressursregnskap','reconciled-resource-scenario':'Avstemt scenario – ikke faktisk lokal kapasitet'})[r.status];
 document.dispatchEvent(new CustomEvent('paradis-agriculture-scenario',{detail:r}));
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
