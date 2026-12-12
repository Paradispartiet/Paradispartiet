import {extendTechnicalTrial,registers as previousRegisters} from './paradis-aseral-technical-trial.mjs';
import {calculateRangeWork} from './paradis-work-range.mjs';
export const registers=Object.freeze({...previousRegisters,publicServices:'REGJERING-ASERAL-FELLESTJENESTER-R600.json'});
const req=(v,m)=>{if(!v)throw Error(m)};
const fixed=v=>[v,v,v],sum=a=>a.reduce((s,v)=>s+v,0);
const num=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
export function publicServiceReferences(d){
 const p=d.publicServices;
 req(p.status==='published-context-not-observed-task-hours'&&p.year===2025&&p.actualWorkMinutes===null&&p.somatic.contactsPer1000===1674&&p.housing.completed===7&&p.council.members===17&&[p.somatic,p.housing,p.council].every(x=>x.source.startsWith('https://')&&x.scope),'Kilderegister må etterkontrolleres');
 const day=id=>{const a=d.imported.rows.filter(x=>x.table==='11644'&&x.codes.Region==='4224'&&x.codes.Tid==='2025'&&x.codes.Alder==='Ialt'&&x.codes.ContentsCode==='ForbrukDogn'&&x.codes.TenesteType===id);req(a.length===1&&a[0].unit.base==='antall'&&num(a[0].value),'Mangler døgn '+id);return a[0].value;};
 const ordinary=sum(['08.2','18','20','21'].map(day)),rehab=day('19'),acute=day('25');
 req(ordinary+rehab+acute===1694,'Institusjonsdøgn avviker');
 const waste=d.gp.rows.filter(x=>x.id==='12241:0');req(d.gp.region==='4224'&&d.gp.year==='2025'&&waste.length===1&&waste[0].unit.base==='kg'&&num(waste[0].value),'Avfallsreferanse');
 return {ordinary,rehab,acute,combinedDays:ordinary+rehab+acute,contactsPer1000:p.somatic.contactsPer1000,contactsProxy:915*p.somatic.contactsPer1000/1000,completedDwellings:p.housing.completed,councilMembers:p.council.members,wasteKgPerAnnualResident:waste[0].value,wasteProxyKg:915*waste[0].value,actualHours:null,actualLocalSpecialistContacts:null};
}
export function extendPublicTrial(d){
 const prev=extendTechnicalTrial(d),s=publicServiceReferences(d),p=d.publicServices;
 const common={extra:fixed(0),purpose:'base'};
 const v=(id,taskId,label,quantity,factor,unit,location,source,scope)=>({...common,id,overlap:id,taskId,label,quantity,factor,method:'volume',unit,location,source,scope});
 // Active work per service-day, not a minimum staffing level. Distinct days/categories.
 const adds=[
 v('institution-active','HEL-04','Aktiv pleie i ordinære institusjonsdøgn',fixed(s.ordinary),[120,240,360],'tjenestedøgn','local','SSB 11644, 08.2/18/20/21','Valgt 2/4/6 persontimer per døgn til aktiv pleie. Antatt lokal utførelse. Ikke total vaktdekning, nattevakt, kjøkken, renhold eller dokumentert pleietyngde. Rehabiliteringsdøgn og KØH holdes utenfor.'),
 v('rehab-active','HEL-05','Aktiv innsats ved rehabiliteringsopphold',fixed(s.rehab),[180,300,480],'tjenestedøgn','local','SSB 11644, 19','Valgt 3/5/8 persontimer per rehabiliteringsdøgn, inklusive avgrenset aktiv pleie i disse døgnene. Ikke all psykisk helse, felles vakt eller faktisk rehabiliteringsintensitet.'),
 v('acute-active','HEL-08','Aktiv innsats ved kommunalt øyeblikkelig hjelp-døgn',fixed(s.acute),[240,480,720],'tjenestedøgn','local','SSB 11644, 25','Valgt 4/8/12 persontimer aktiv innsats per døgn. Ikke dedikert døgnvakt, ambulansedrift eller all akuttberedskap. R57s alternative 8760 vakttimer er fortsatt ekskludert.'),
 v('somatic-contact','HEL-02','Somatiske polikliniske kontakter',fixed(s.contactsProxy),[30,60,120],'kontakter','outside',p.somatic.source,'Nasjonal 2025-rate skalert til 915 innbyggere. Valgt 0,5/1/2 persontimer per kontakt for aktivt personellarbeid, ikke konsultasjonslengde eller dokumentert produktivitet. Sykehusinnleggelser, felles støtte og faktisk lokal bruk ukjent.'),
 v('housing-build','BOL-02','Direkte byggearbeid for fullførte boliger',[80,110,140].map(a=>a*s.completedDwellings),[480,720,960],'antatte m²','local',p.housing.source+' ; '+p.housing.primary,'7 fullførte boliger fra sekundær SSB-visning. Antatt 80/110/140 m² per bolig og 8/12/16 persontimer per m², ikke dokumenterte byggefaktorer. Anta at hele denne direkte byggeinnsatsen faller i den lokale rammen i ett år; faktisk byggetid, arbeid over årsskifte, arbeidssted og materialproduksjon ukjent.'),
 v('waste-handling','ENE-03','Avgrenset behandling av husholdningsavfall',fixed(s.wasteProxyKg),[.1,.2,.4],'kg avfall','outside','SSB 12241:0, 314,9 kg per årsinnbygger','915 som illustrativ årsinnbyggernevner, ikke faktisk avfallstotal. Valgt 0,1/0,2/0,4 persontidsminutt per kg for ekstern behandling. Innsamling, frakt, mottak og materialgjenvinningens fulle arbeid er ikke med. Ingen allokering fra eierandel.'),
 v('monthly-accounts','SAM-05','Månedlig ressurs- og regnskapsavstemming',fixed(12),[480,960,1920],'regnskapsperioder','local','Valgt månedlig arbeidsprosess; R31 kommunale administrasjonsårsverk er separat kontekst','8/16/32 persontimer per månedsavstemming. Hypotetisk prosess, ikke målt regnskapsarbeid eller hele administrasjonen. Ingen automatisk fradrag for forenkling.'),
 v('council-participation','VER-02','Representantenes møte- og forberedelsestid',[6,9,12].map(n=>n*s.councilMembers),[180,300,480],'representant-møter','local',p.council.source,'17 representanter; antatt 6/9/12 møter med 3/5/8 timer møte og forberedelse per representant. Ikke faktisk møtekalender, oppmøte, ansatt sekretariat, eller total demokratisk deltakelse.')
 ];
 const components=[...prev.trial.details,...adds];
 const plan={basis:'scenario',period:'2025',region:'4224',population:915,participantsPct:62,hoursPerWeek:12.5,weeks:52,boundary:prev.trial.trials[0].boundary,serviceSpec:'R60: avgrenset aktiv omsorg, poliklinikk, bygging, avfallsbehandling og fellesprosesser. Ikke komplett tjenestenivå.',disjointTime:true,sameService:true,completeBoundary:true,tasks:d.master.tasks.map(t=>{const c=components.filter(x=>x.taskId===t.id);return {taskId:t.id,mode:c.length?'partial':'unknown',components:c};})};
 const trial=calculateRangeWork(d.master,plan);req(trial.status==='partial-range-scenario'&&trial.completeTasks===0&&trial.total.every(v=>v===null),'Ufullstendig fellestjenesteprøve');
 const taskRows=prev.taskRows.map(t=>{const c=trial.details.filter(x=>x.taskId===t.id);return {...t,componentIds:c.map(x=>x.id),componentHours:c.length?[0,1,2].map(i=>sum(c.map(x=>x.hours[i]))):null,localComponentHours:c.length?[0,1,2].map(i=>sum(c.filter(x=>x.location==='local').map(x=>x.hours[i]))):null,externalComponentHours:c.length?[0,1,2].map(i=>sum(c.filter(x=>x.location==='outside').map(x=>x.hours[i]))):null,status:c.length?'partial-calculated-component':'unresolved'};});
 const external=[0,1,2].map(i=>sum(trial.details.filter(x=>x.location==='outside').map(x=>x.hours[i])));
 const all=trial.known.map((v,i)=>v+external[i]);
 const outstanding=taskRows.filter(x=>x.componentHours===null).map(t=>({id:t.id,name:t.name,scope:t.deliveryScope,nextMeasurement:t.nextMeasurement}));
 return {status:'partial-public-service-scenario',references:s,previousLocal:prev.knownLocal,previousExternal:prev.knownExternalScenario,knownLocal:trial.known,knownExternalScenario:external,knownCombinedScenario:all,trial,additions:trial.details.filter(x=>adds.some(a=>a.id===x.id)),taskRows,outstanding,componentCount:trial.details.length,calculatedTasks:taskRows.length-outstanding.length,completeTasks:0,measuredTasks:0,actualWorkMinutes:null,actualExternalHours:null,fullRequiredHours:null,overallFeasibility:null};
}