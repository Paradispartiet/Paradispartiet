import {reconcileDemography} from './paradis-demography-energy.mjs';
import {readElhubReference} from './paradis-elhub-reference.mjs';
import {readFarmReference} from './paradis-farm-reference.mjs';
import {readLivestockDeliveries} from './paradis-livestock-food.mjs';
import {readHousingReference} from './paradis-housing-reference.mjs';
import {scenario} from './paradis-scenario.mjs';
export const registers=Object.freeze({"population":"REGJERING-ASERAL-BEFOLKNING-R117.json","power":"REGJERING-ASERAL-ELHUB-2025.json","farm":"REGJERING-ASERAL-JORDBRUK-R125.json","national":"REGJERING-NASJONALE-FYSISKE-REFERANSER-R107.json","livestock":"REGJERING-ASERAL-HUSDYRLEVERANSER-R129.json","livestockPlan":"REGJERING-HUSDYR-KILDEPLAN-R129.json","housing":"REGJERING-ASERAL-BOLIGAREAL-R02.json","services1":"REGJERING-ASERAL-EMPIRISKE-REFERANSER-R101.json","services2":"REGJERING-ASERAL-EMPIRISKE-REFERANSER-R102.json","generation":"REGJERING-ASERAL-ENERGIREGNSKAP-R04.json","local":"REGJERING-LOKAL-REFERANSE-ASERAL.json"});
const req=(v,m)=>{if(!v)throw Error(m)};
const num=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
const sum=a=>a.reduce((s,v)=>s+v,0);
export function auditSourceCells(d){
 const seen=new Map(),conflicts=[],duplicates=[];
 const entries=[['population',d.population.rows],['population-total',[d.population.totalReference]],['farm-api',d.farm.apiCells],['services1',d.services1.rows],['services2',d.services2.rows]];
 for(const [reg,rows] of entries){req(Array.isArray(rows),'Mangler kildeceller: '+reg);for(const r of rows){
  req(r&&typeof r.table==='string'&&r.codes&&Object.keys(r.codes).length>0&&(r.value===null||typeof r.value==='number'&&Number.isFinite(r.value)),'Ugyldig kildecelle '+reg);
  const id=JSON.stringify([r.table,Object.entries(r.codes).sort(([a],[b])=>a.localeCompare(b))]);
  const v={id,reg,table:r.table,value:r.value,unit:r.unit?.base??null,status:r.status??null};
  if(seen.has(id)){const old=seen.get(id);if(old.value!==v.value||old.unit!==v.unit||old.status!==v.status)conflicts.push({first:old,second:v});else duplicates.push({first:old,second:v});}else seen.set(id,v);
 }}
 const unique=[...seen.values()];return {entries:sum(entries.map(x=>x[1].length)),unique:unique.length,numeric:unique.filter(x=>x.value!==null).length,missing:unique.filter(x=>x.value===null).length,duplicates,conflicts,scope:'selected-local-ssb-cells-only',globalReferenceCount:null};
}
export function runAseralTrial(d){
 const demo=reconcileDemography(d.population),elhub=readElhubReference(d.power),farm=readFarmReference(d.farm,d.national),livestock=readLivestockDeliveries(d.livestock,d.livestockPlan),housing=readHousingReference(d.housing);
 req(d.services1.region==='4224'&&d.services2.region==='4224'&&d.services1.year==='2025'&&d.services2.year==='2025','Ulikt tjenestegrunnlag');
 const service=id=>{const r=d.services2.rows.filter(x=>x.id===id);req(r.length===1&&num(r[0].value),'Mangler tjenestereferanse '+id);return r[0].value;};
 const water={works:service('11787:0'),plans:service('11787:1'),connected:service('11787:2'),residentHours:service('11787:4'),uninterruptedHours:service('11787:5'),interruptedHours:service('11787:6')};
 req(water.plans<=water.works&&water.residentHours===water.uninterruptedHours+water.interruptedHours,'Vannreferanser avviker');
 req(d.generation.geography==='4224 Åseral'&&d.generation.plants.length===4&&d.generation.plants.every(x=>x.normalPeriod==='1991–2020'&&num(x.normalGWh)&&num(x.maxMW)&&x.actual2025GWh===null),'Ugyldig kraftreferanse');
 const normalGWh=sum(d.generation.plants.map(x=>Math.round(x.normalGWh*10)))/10,maxMW=sum(d.generation.plants.map(x=>Math.round(x.maxMW*10)))/10;
 req(normalGWh===d.generation.derived.normalGWh&&maxMW===d.generation.derived.maxMW,'Kraftreferanser avviker');
 const recent=d.local.observations.find(x=>x.id==='A01');req(recent?.period==='3. kvartal 2026'&&num(recent.value),'Nyere befolkningsreferanse mangler');
 const parameters={population:demo.population,participants:62,hours:12.5,weeks:52,energy:60,kcal:2450},model=scenario(parameters);
 const cells=auditSourceCells(d);req(cells.conflicts.length===0,'Konflikt i valgte SSB-celler');
 const row=(id,label,value,unit,period,kind,source,note)=>({id,label,value,unit,period,kind,source:registers[source],note});
 const references=[
 row('population','Bosatte 1. januar',demo.population,'personer','2025-01-01','local','population','Punktmåling, ikke års-gjennomsnitt'),
 row('population-recent','Nyere folketall',recent.value,'personer',recent.period,'local','local','Ikke brukt i 2025-scenario'),
 row('power','Målt elektrisitetsuttak',elhub.totalWh/1000,'kWh','2025','local','power','Alle tre forbruksgrupper, ikke all energi'),
 ...Object.entries(elhub.groups).map(([k,v])=>row('power-'+k,({private:'Privat (bolig og hytter)',industry:'Industri inkl. primærnæring',business:'Næring øvrig'})[k],v/1000,'kWh','2025','local','power','Elhub-gruppe, ikke identisk med R17-sektor')),
 row('generation','Normalproduksjon, fire kraftverk',normalGWh,'GWh','1991–2020','reference','generation','Ikke faktisk 2025-produksjon eller disponibel strøm'),
 row('capacity','Registrert makseffekt, fire kraftverk',maxMW,'MW','Register','reference','generation','Ikke målt tilgjengelig effekt'),
 row('farmland','Jordbruksareal i drift',farm.areaTotal,'daa','2025','local','farm','Ikke all dyrkbar jord'),
 row('arable','Åker og hage',farm.arable,'daa','2025','local','farm','Registrert bruk, ikke egnethet'),
 row('farms','Jordbruksforetak',farm.farms,'foretak','2025','local','farm','Ikke tilgjengelige årsverk'),
 row('cattle','Storfe',farm.cattle,'dyr','2025','local','farm','Bestand, ikke dyredøgn'),
 row('sheep','Sau',farm.sheep,'dyr','2025','local','farm','Bestand, ikke dyredøgn'),
 row('farm-work','Historisk jordbruksarbeid',farm.historicLaborHours,'timer',String(farm.historicLaborYear),'reference','farm','Ikke 2025-arbeid'),
 row('milk','Kumelkleveranser',livestock.milkLiters,'liter','2025','local','livestock','Ikke spiselig lokal tilførsel'),
 row('slaughter','Slakteleveranser',livestock.slaughterTotalKg,'kg','2025','local','livestock','Slaktevekt, ikke spiselig mat'),
 row('wool','Ull',livestock.woolKg,'kg','2025','local','livestock','Ikke mat'),
 row('goatmilk','Geitemelk',livestock.goatMilkLiters,'liter','2025','unknown','livestock','Blanke kildeceller, ikke null leveranse'),
 row('homes','Registrerte boliger',housing.total,'boliger','2026','local','housing','Ikke disponibel boligkapasitet'),
 row('housing-area','Nedre registrerte arealgrense',housing.lower,'m²','2026','reference','housing','Bebodde og ubebodde; ikke tilgjengelig areal'),
 row('unknown-homes','Boliger uten kjent arealklasse',housing.unknown,'boliger','2026','local','housing','Utelatt fra nedre arealgrense'),
 row('waterworks','Kommunale vannverk',water.works,'anlegg','2025','local','services2','Ikke kapasitet i m³'),
 row('waterplans','Vannverk med beredskapsplan',water.plans,'anlegg','2025','local','services2','Ikke målt beredskap'),
 row('water-connected','Tilknyttede innbyggere',water.connected,'personer','2025','local','services2','Kommunalt nett, ikke hele kommunen'),
 row('water-interruption','Innbyggertimer med avbrudd',water.interruptedHours,'innbyggertimer','2025','local','services2','Ikke personarbeid')];
 const needs=[{id:'work',label:'Teoretisk samfunnsinnsats',value:model.annualHours,unit:'timer/år'},{id:'housing',label:'Boligrettighetsareal',value:model.area,unit:'m²'},{id:'food',label:'Illustrativt matenergibehov',value:model.foodKcal,unit:'kcal/år'},{id:'home-energy',label:'Illustrativ boligdriftsenergi',value:model.homeEnergyKwh,unit:'kWh/år'}];
 const missing=[['R16','Jordbruk','Dyredøgn, faktisk fôropptak, avling, arbeids- og maskintimer, diesel, strøm og gjødselstrømmer'],['R17','Samfunn','Netto arbeidstid, faktisk strømproduksjon/import/eksport, spiselig mattilførsel og sektorspesifikke data'],['R18','Materialer','Lokal beholdning, uttak, handel, produksjon, ombruk og gjenvinningsutbytte'],['R19','Transport','Godsmengde per rute, personkm, kjøretøykm, tomkjøring, bemanning, lager og tap'],['R20','Industri','Materiallister, produksjonsserier, maskin- og persontimer, energi og vann'],['R21','Vann og avløp','Uttak, behandling, nettap, sektorforbruk, avløpsmengde og kapasitet i m³'],['R22','Natur','Arealovergang, geografisk eksklusjonsunion, naturtilstand og begrunnede grenser'],['R23','Samfunnsbalanse','Komplette delregnskap med samme periode, geografi og befolkning'],['R24','Alternativer','Minst to komplette scenarioer med samme tjenestekrav og kjente måltall']].map(([id,label,required])=>({id,label,required,actualCapacity:null,status:'unknown'}));
 return {status:'reference-trial-not-complete',population:demo.population,parameters,references,needs,missing,cells,actualWorkMinutes:null,actualEnergyAvailable:null,physicalSupply:null,selfSufficiency:null,overallFeasibility:null,globalReferenceCount:null};
}
