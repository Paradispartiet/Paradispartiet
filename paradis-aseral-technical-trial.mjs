import {extendSupplyTrial,registers as previousRegisters} from './paradis-aseral-supply-trial.mjs';
import {calculateRangeWork} from './paradis-work-range.mjs';
export const registers=Object.freeze({...previousRegisters,housing:'REGJERING-ASERAL-BOLIGAREAL-R02.json',energy:'REGJERING-ASERAL-ENERGIREGNSKAP-R04.json',technical:'REGJERING-ASERAL-TEKNISK-KONTEKST-R590.json'});
const req=(v,m)=>{if(!v)throw Error(m)};
const fixed=v=>[v,v,v],sum=a=>a.reduce((s,v)=>s+v,0);
const num=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0;
export function technicalReferences(d){
 const h=d.housing,e=d.energy,t=d.technical;
 req(h.geography==='4224 Åseral'&&h.period==='2026'&&h.classes.length===15&&h.classes.every(x=>Number.isSafeInteger(x.count)&&x.count>=0)&&sum(h.classes.map(x=>x.count))===512&&h.derived.totalDwellings===512,'Boligbestand');
 req(h.localAvailableHousingM2===null,'Boligtilgang krever ny kontroll');
 req(e.geography==='4224 Åseral'&&e.plants.length===4&&new Set(e.plants.map(x=>x.nveId)).size===4&&e.plants.every(x=>x.actual2025GWh===null&&num(x.normalGWh))&&Math.abs(sum(e.plants.map(x=>x.normalGWh))-1290.5)<1e-6,'Kraftreferanse');
 const p=d.municipal.rows.filter(x=>x.table==='13144'&&x.codes.ContentsCode==='KOSAVLOPANTPUMP0000'&&x.codes.KOKkommuneregion0000==='4224'&&x.codes.Tid==='2025');
 req(p.length===1&&p[0].unit.base==='antall'&&num(p[0].value),'Pumpestasjoner');
 const plans=d.buildings.rows.filter(x=>x.id==='14304:0'&&x.codes.Tid==='2025'&&(x.codes.Region??x.codes.KOKkommuneregion0000)==='4224');
 req(plans.length===1&&plans[0].unit.base==='antall'&&num(plans[0].value),'Plansaker');
 req(t.status==='context-not-local-work-observation'&&t.workshop.employees===6&&t.actualWorkMinutes===null&&t.workshop.source.startsWith('https://'),'Verkstedreferanse');
 return {dwellingsProxy:512,proxyYear:2026,pumpStations:p[0].value,privatePlans:plans[0].value,selectedPlants:e.plants.length,normalGWh:1290.5,workshopEmployees:t.workshop.employees,actualGeneration:null,actualProductStock:null,actualWorkMinutes:null};
}
export function extendTechnicalTrial(d){
 const prev=extendSupplyTrial(d),s=technicalReferences(d),population=prev.references.population,massKg=prev.references.produceKg;
 // Explicit steady-state single-product scenario: no actual appliance inventory or measured industrial factor.
 const lives=[15,12,8],manufacturingHours=[1,2,4],repairRate=[.1,.2,.3],repairHours=[.5,1,2];
 const replacements=lives.map(v=>s.dwellingsProxy/v),repairEvents=repairRate.map(v=>v*s.dwellingsProxy);
 // Equivalent full loads, not actual integer trips. Return distance included; separate vehicle driving only.
 const freight=[{payload:8000,roundTripKm:100,speed:60},{payload:5000,roundTripKm:200,speed:50},{payload:3000,roundTripKm:300,speed:40}].map(x=>({...x,loadEquivalents:massKg/x.payload,vehicleKm:massKg/x.payload*x.roundTripKm,personHours:massKg/x.payload*x.roundTripKm/x.speed}));
 const common={extra:fixed(0),purpose:'base'};
 const part=(id,taskId,label,quantity,method,factor,unit,location,source,scope)=>({...common,id,overlap:id,taskId,label,quantity,method,factor,unit,location,source,scope});
 const adds=[
 part('washer-manufacturing','DIG-01','Erstatningsproduksjon av vaskemaskiner',replacements,'volume',manufacturingHours.map(h=>60*h),'enheter/år','outside','R02 boligbestand 2026; hypotetisk produktbestand, levetid og produksjonstid','Anta én maskin per registrert bolig (også ubebodd), 2026 som 2025-proxy, stabil bestand med jevn aldersfordeling. 15/12/8 års levetid og 1/2/4 direkte timer per ny maskin. Bare valgt sluttproduksjon, ikke komponenter, råvarer, frakt eller faktisk kjøp.'),
 part('washer-repair','DIG-02','Reparasjon av vaskemaskiner',repairEvents,'volume',repairHours.map(h=>60*h),'reparasjoner/år','local','R02 boligbestand; hypotetisk reparasjonsfrekvens og tidsfaktor','Samme antatte bestand. 0,1/0,2/0,3 reparasjoner per maskin per år, 0,5/1/2 timer per reparasjon. Hendelsene forutsettes separate fra utskifting. Ikke faktisk verkstedaktivitet, reservedeler eller dokumentert levetidsgevinst.'),
 part('produce-freight','TRA-02','Kjøretid for valgt grønt-, frukt- og potetstrøm',freight.map(x=>x.personHours),'direct',null,'persontimer','outside','R58 engrosproxy; hypotetisk nyttelast, tur-retur-distanse og hastighet','157746 kg referansemengde. 8/5/3 tonn nyttelast, 100/200/300 km tur-retur, 60/50/40 km/t, én fører. Hele kjørearbeidet antas utenfor lokal arbeidsramme; arbeidssted ikke kontrollert. Lasting, lossing, lager og kjølekjede ikke med. Ikke antall faktiske turer.'),
 part('residential-network','ENE-01','Avgrenset nett- og målerrelatert kundedrift',fixed(s.dwellingsProxy),'volume',[15,30,60],'antatte målerpunkter','outside','R02 boligbestand 2026; hypotetisk én måler per bolig og tidsfaktor','0,25/0,5/1 time per antatt målerpunkt per år. Kun valgt nettadministrasjon, ikke kraftproduksjon, fysisk nettvedlikehold, strømforbruk eller dokumentert målerbestand. Ekstern utførelse antas.'),
 part('pump-maintenance','ENE-04','Separat teknisk tilsyn av pumpestasjoner',fixed(s.pumpStations),'volume',[12*30,26*45,52*60],'stasjoner/år','local','SSB 13144 KOSAVLOPANTPUMP0000; hypotetisk inspeksjonsfrekvens og tid','12/26/52 ettersyn × 30/45/60 minutter. Kun pumpestasjoner utenfor vann- og avløpsanleggenes R57-rutiner, forutsatt at all valgt tid er adskilt. Ikke faktisk ettersynskrav eller feilretting.'),
 part('digital-support','DIG-05','Avgrenset digital brukerstøtte',[.25,.5,1].map(x=>x*population),'volume',[15,30,60],'supportsaker','local','R117 befolkning; hypotetisk saksfrekvens og tid','0,25/0,5/1 supportsak per innbygger per år × 15/30/60 min. Kun separat teknisk brukerstøtte, ikke biblioteksbemanning eller saksbehandling som allerede er ført. Ikke faktisk saksmengde.'),
 part('private-plan-review','BOL-04','Arealvurdering av privat detaljregulering',fixed(s.privatePlans),'volume',[8*60,16*60,32*60],'plansaker','local','SSB 14304:0; hypotetisk tidsfaktor','8/16/32 persontimer for avgrenset areal- og naturvurdering per vedtatt privat detaljregulering; ikke hele saksbehandlingen eller alle arealsaker. Lokal utførelse antas.')
 ];
 const components=[...prev.trial.details,...adds];
 const p={basis:'scenario',period:'2025',region:'4224',population:915,participantsPct:62,hoursPerWeek:12.5,weeks:52,boundary:prev.trial.trials[0].boundary,serviceSpec:'R59: valgte delkomponenter og hypotetisk boligbasert produktbestand, ukjent restarbeid.',disjointTime:true,sameService:true,completeBoundary:true,tasks:d.master.tasks.map(t=>{const c=components.filter(x=>x.taskId===t.id);return {taskId:t.id,mode:c.length?'partial':'unknown',components:c};})};
 const trial=calculateRangeWork(d.master,p);req(trial.status==='partial-range-scenario'&&trial.completeTasks===0&&trial.total.every(v=>v===null),'Ufullstendig teknisk prøve');
 const taskRows=prev.taskRows.map(t=>{const c=trial.details.filter(x=>x.taskId===t.id);return {...t,componentIds:c.map(x=>x.id),componentHours:c.length?[0,1,2].map(i=>sum(c.map(x=>x.hours[i]))):null,localComponentHours:c.length?[0,1,2].map(i=>sum(c.filter(x=>x.location==='local').map(x=>x.hours[i]))):null,externalComponentHours:c.length?[0,1,2].map(i=>sum(c.filter(x=>x.location==='outside').map(x=>x.hours[i]))):null,status:c.length?'partial-calculated-component':'unresolved'};});
 const external=[0,1,2].map(i=>sum(trial.details.filter(c=>c.location==='outside').map(c=>c.hours[i])));
 return {status:'partial-technical-scenario',references:s,product:{assumedStock:s.dwellingsProxy,lives,replacements,repairEvents,actualStock:null},freight,previousLocal:prev.knownLocal,previousExternal:prev.knownExternalScenario,knownLocal:trial.known,knownExternalScenario:external,knownCombinedScenario:trial.known.map((v,i)=>v+external[i]),trial,additions:trial.details.filter(x=>adds.some(a=>a.id===x.id)),taskRows,componentCount:trial.details.length,calculatedTasks:taskRows.filter(t=>t.componentHours!==null).length,completeTasks:0,measuredTasks:0,actualWorkMinutes:null,fullRequiredHours:null,actualExternalHours:null,overallFeasibility:null};
}