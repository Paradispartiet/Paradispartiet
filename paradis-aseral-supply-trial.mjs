import {extendDeliveryTrial,registers as previousRegisters} from './paradis-aseral-delivery-trial.mjs';
import {calculateRangeWork} from './paradis-work-range.mjs';
export const registers=Object.freeze({...previousRegisters,diet:'REGJERING-MATFORBRUK-SVINN-R111.json',population:'REGJERING-ASERAL-BEFOLKNING-R117.json',physical:'REGJERING-NASJONALE-FYSISKE-REFERANSER-R107.json',farm:'REGJERING-ASERAL-JORDBRUK-R125.json',farmRefs:'REGJERING-JORDBRUK-ARBEIDSREFERANSER-R128.json',materials:'REGJERING-MATERIALREFERANSER-R180.json'});
const req=(v,m)=>{if(!v)throw Error(m)};
const num=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
const fixed=v=>[v,v,v],sum=a=>a.reduce((s,v)=>s+v,0);
const close=(a,b)=>Math.abs(a-b)<1e-6;
function row(reg,id,unit){const a=reg.rows.filter(x=>x.id===id);req(a.length===1&&(a[0].unit?.base??a[0].unit)===unit&&num(a[0].value),'Mangler '+id);return a[0];}
export function supplyReferences(d){
 req(d.diet.region==='NO'&&d.diet.year==='2025'&&d.diet.status==='manually-source-checked','Kostholdsreferanse');
 req(d.population.region==='4224'&&String(d.population.year)==='2025'&&d.population.rows.length===212&&d.population.totalReference.value===915,'Befolkningsreferanse');
 const pop=d.population.rows;req(pop.every(x=>x.codes.Region==='4224'&&x.codes.Tid==='2025'&&num(x.value))&&new Set(pop.map(x=>x.codes.Kjonn+':'+x.codes.Alder)).size===212&&sum(pop.map(x=>x.value))===915,'Befolkning avviker');
 const youth=pop.filter(x=>['016','017','018'].includes(x.codes.Alder));req(youth.length===6,'Aldersceller');
 const age16to18=sum(youth.map(x=>x.value));
 const diet=id=>{const x=row(d.diet,'R111:diet:'+id,'kg/person/år');req(x.year==='2025'&&x.kind==='wholesale-food'&&x.localShare===null,'Engrosgrense');return x.value;};
 const produce=['veg','fruit','potato'].map(id=>({id,kgPerPerson:diet(id),kgScenario:915*diet(id)}));
 const produceKg=sum(produce.map(x=>x.kgScenario)),potatoKg=produce.find(x=>x.id==='potato').kgScenario,fishRoundKg=915*diet('fish-round');
 req(d.physical.region==='NO'&&d.physical.year==='2025','Avlingsgrense');
 const y=row(d.physical,'13648:5','kg');req(y.quantityKind==='yield-per-decare'&&y.codes.ContentsCode==='AvlingPrDekar'&&y.codes.VekstarDekar==='10','Potetavling');
 const potatoYield=y.value;req(potatoYield>0,'Avlingsfaktor');
 const f=d.farm.rows.filter(x=>x.metric==='potato'&&x.year===2025&&x.region==='4224'&&x.unit==='daa');req(f.length===1&&num(f[0].value),'Lokalt potetareal');
 const provisional=d.farmRefs.referenceFarms.find(x=>x.production==='potato'&&x.unit==='h/daa'&&x.number===7);req(d.farmRefs.status==='text-table-transcribed-pending-visual-review'&&provisional?.rate===17,'Foreløpig NIBIO-referanse krever ny kontroll');
 req(d.regional.region==='42'&&d.regional.year==='2025','Agder');
 const vehicleHours=1000*row(d.regional,'06670:1','1 000 timer').value,boardings=1000*row(d.regional,'06670:5','1 000 passasjerer').value;
 req(boardings>0,'Buss');
 const youngTotal=row(d.regional,'12274:0','antall').value,youngInSchool=row(d.regional,'12274:2','antall').value,teacherRatio=row(d.regional,'11900:8','antall').value;
 req(youngTotal>0&&youngInSchool<=youngTotal&&teacherRatio>0,'Videregående');
 req(d.materials.scope==='national-context-not-local-flow','Materialgrense');
 const materialImports=row(d.materials,'MFA2024:import:total','1000 tonn');
 return {population:915,age16to18,produce,produceKg,potatoKg,fishRoundKg,potatoYield,localPotatoArea:f[0].value,provisionalPotatoHoursPerDaa:provisional.rate,vehicleHours,boardings,busVehicleMinutesPerBoarding:vehicleHours/boardings*60,youngTotal,youngInSchool,schoolParticipation:youngInSchool/youngTotal,teacherRatio,materialImports:{value:materialImports.value,unit:materialImports.unit,year:materialImports.year},actualLocalSupply:null,actualExternalHours:null};
}
export function extendSupplyTrial(d){
 const prev=extendDeliveryTrial(d),s=supplyReferences(d);
 const common={extra:fixed(0),purpose:'base'};
 const component=(id,taskId,label,method,quantity,factor,unit,location,source,scope)=>({...common,id,overlap:id,taskId,label,method,quantity,factor,unit,location,source,scope});
 // Three explicitly assumed scenarios, not empirical bounds. All new location assignments conditional.
 const adds=[
 component('potato-supply','MAT-01','Potetproduksjon for illustrativt engrosbehov','direct',[10,17,25].map((h,i)=>s.potatoKg/(s.potatoYield*[1.2,1,.8][i])*h),null,'persontimer','outside','R111 engros matpotet; SSB 13648; foreløpig NIBIO R128 nr.7','Anta eksternt dyrket matpotet, 100 % avling til valgt engrosmengde, avling 120/100/80 % av nasjonal avling og 10/17/25 t/daa. Midtfaktor er foreløpig tekstuttrekk uten visuell kontroll. Sortering, svinn og foredling ikke inkludert; lokal dyrking er ikke umulig.'),
 component('seafood-supply','MAT-02','Sjømat, valgt rundvektsbehov','volume',fixed(s.fishRoundKg),[.25,.5,1],'kg rundvekt','outside','R111 engros fisk, rundvekt; hypotetisk tidsfaktor','Anta ekstern råvareproduksjon 0,25/0,5/1 persontidsminutt/kg rundvekt. Ikke dokumentert fiskeri-/oppdrettsproduktivitet, ikke spiselig vekt; fôr og videreforedling ukjent.'),
 component('produce-receipt','MAT-05','Mottak og lager av grønt, frukt og matpoteter','volume',fixed(s.produceKg),[.1,.2,.4],'kg engrosmengde','local','R111 tre ikke-overlappende engrosgrupper; hypotetisk tidsfaktor','Anta at hele den valgte engrosmengden går gjennom lokal mottaks-/lagerfunksjon én gang. 0,1/0,2/0,4 min/kg. Ikke transport, kundehjelp eller øvrig varevolum.'),
 component('produce-customer','MAT-06','Utlevering og kundehjelp for valgte varer','volume',[26,52,78].map(x=>x*915),[1,2,3],'besøk','local','Befolkning R117; hypotetisk besøksfrekvens og tidsfaktor','Anta 26/52/78 besøk per innbygger/år, 1/2/3 persontidsminutter per besøk. Ikke faktisk kundestrøm, ikke bemannet åpningstid; adskilt fra mottak.'),
 component('bus-allocation','TRA-01','Regional buss – fordelt vogntid','direct',[20,40,60].map(x=>915*x*s.vehicleHours/s.boardings),null,'persontimer','outside','SSB 06670 Agder 2025; hypotetiske påstigninger','Anta 20/40/60 påstigninger per innbygger, fylkets gjennomsnittlige vogntid per påstigning og én person per vogntime. Fordelingsproxy, ikke Åserals ruteplan eller faktisk sjåførarbeid. Ekstern utførelse er scenario, ikke målt arbeidssted.'),
 component('upper-school','UTD-02','Videregående – illustrativ lærerandel','direct',[.85,s.schoolParticipation,1].map((q,i)=>s.age16to18*q/s.teacherRatio*[1500,1687.5,1900][i]),null,'persontimer','outside','SSB 07459, 12274 og 11900; SFS 2213 og valgte årsrammer','Anta 85 % / fylkets andel / 100 % i videregående og fylkets elever per lærerårsverk; 1500/1687,5/1900 t/årsverk. Ikke faktisk elevtall eller årsverk i Åseral; opplæring utenfor aldersgruppen og øvrig skolearbeid ukjent.')
 ];
 const components=[...prev.trial.details,...adds];
 const p={basis:'scenario',period:'2025',region:'4224',population:915,participantsPct:62,hoursPerWeek:12.5,weeks:52,boundary:'R57 lokal delprøve pluss eksplisitt betingede forsynings- og tjenestekomponenter for Åserals innbyggere. Ikke komplett bostedsforbruk eller stedlig produksjon.',serviceSpec:'Valgte delkomponenter med antatt fravær av overlapp og separate lokale/eksterne arbeidssteder; restarbeid ukjent.',disjointTime:true,sameService:true,completeBoundary:true,tasks:d.master.tasks.map(t=>{const c=components.filter(x=>x.taskId===t.id);return {taskId:t.id,mode:c.length?'partial':'unknown',components:c};})};
 const trial=calculateRangeWork(d.master,p);req(trial.status==='partial-range-scenario'&&trial.completeTasks===0&&trial.total.every(x=>x===null),'Ufullstendig forsyningsprøve');
 const taskRows=prev.taskRows.map(t=>{const c=trial.details.filter(x=>x.taskId===t.id);return {...t,componentIds:c.map(x=>x.id),componentHours:c.length?[0,1,2].map(i=>sum(c.map(x=>x.hours[i]))):null,localComponentHours:c.length?[0,1,2].map(i=>sum(c.filter(x=>x.location==='local').map(x=>x.hours[i]))):null,externalComponentHours:c.length?[0,1,2].map(i=>sum(c.filter(x=>x.location==='outside').map(x=>x.hours[i]))):null,status:c.length?'partial-calculated-component':'unresolved'};});
 const external=[0,1,2].map(i=>sum(trial.details.filter(c=>c.location==='outside').map(c=>c.hours[i])));
 const combined=trial.known.map((v,i)=>v+external[i]);
 const additions=trial.details.filter(c=>adds.some(a=>a.id===c.id));
 return {status:'partial-supply-scenario',references:s,previousKnown:prev.known,knownLocal:trial.known,knownExternalScenario:external,knownCombinedScenario:combined,trial,additions,taskRows,componentCount:trial.details.length,calculatedTasks:taskRows.filter(t=>t.componentHours!==null).length,completeTasks:0,measuredTasks:0,industry:{taskId:'DIG-01',nationalImports:s.materialImports,localProductDemand:null,unitWork:null,allocatedHours:null,reason:'Nasjonal materialimport er ikke lokal etterspørsel etter bestemte industriprodukter. Må ha produktenhet, leveranse, levetid, produksjonsprosess og allokeringsnøkkel.'},actualWorkMinutes:null,fullRequiredHours:null,actualExternalHours:null,overallFeasibility:null};
}