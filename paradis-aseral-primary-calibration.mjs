import {extendRemainingTrial,registers as priorRegisters} from './paradis-aseral-remaining-trial.mjs';
import {calculateRangeWork} from './paradis-work-range.mjs';
export const registers=Object.freeze({...priorRegisters,manual:'REGJERING-NASJONALE-TIMEVERK-R640.json',primary:'REGJERING-ASERAL-KALIBRERINGSUTTREKK-R650.json'});
const req=(v,m)=>{if(!v)throw Error(m)};
const sum=a=>a.reduce((s,v)=>s+v,0),fixed=v=>[v,v,v],near=(a,b)=>Math.abs(a-b)<1e-6;
const codes=Object.freeze({"all":"nr23_6","farm":"pub2X01_02","fish":"pub2X03","industry":"nr23ind","food":"pub2X10_12","repair":"pub2X33","power":"pub2X35","water":"pub2X36_39","construction":"pub2X41_43","retail":"pub2X45_47","transport":"pub2X49A_52","post":"pub2X53","hospitality":"pub2X55_56","ict":"pub2X58_63","administration":"pub2X84","education":"pub2X85","health":"pub2X86_88","culture":"pub2X90_97","government":"nr24_5","municipal":"nr25_","defence":"nr2482","careKindergarten":"A38NP2X87_88","healthServices":"A38NP2X86"});
export function readPrimaryCalibration(reg,manual){
 req(reg.status==='validated-import-log-numeric-snapshot'&&reg.year===2025&&reg.actualLocalWorkMinutes===null&&reg.runId===49021761016&&reg.rawArtifactIndependentlyDownloaded===false,'Importbelegg');
 req(JSON.stringify(reg.codes)===JSON.stringify(codes)&&reg.rows.length===176&&new Set(reg.rows.map(x=>JSON.stringify([x.table,Object.entries(x.codes).sort()]))).size===176,'Kildeidentitet');
 req(reg.rows.every(x=>x.codes.Tid==='2025'&&Number.isFinite(x.value)&&x.value>=0&&x.status===null&&reg.tables[x.table]&&/^[a-f0-9]{64}$/.test(reg.tables[x.table].sha256)),'Ugyldig kildecelle');
 const get=(table,filter,unit)=>{const a=reg.rows.filter(x=>x.table===table&&Object.entries(filter).every(([k,v])=>x.codes[k]===v));req(a.length===1&&a[0].unit.base===unit,'Mangler '+JSON.stringify(filter));return a[0].value;};
 const rates=Object.entries(codes).map(([id,NACE])=>{
 const fte=get('09174',{NACE,ContentsCode:'SysselsattNorm'},'1 000 årsverk'),hours=get('09174',{NACE,ContentsCode:'Timeverk'},'mill. timeverk'),employees=get('09174',{NACE,ContentsCode:'SysselsatteNormL'},'1 000 årsverk'),employeeHours=get('09174',{NACE,ContentsCode:'TimeverkL'},'mill. timeverk');
 req(fte>0&&employees>0&&employees<=fte&&employeeHours<=hours,'Ugyldig årsverk');
 return {id,NACE,fte,hours,employees,employeeHours,allRate:1000*hours/fte,employeeRate:1000*employeeHours/employees};
 });
 req(manual.rows.length===21&&new Set(manual.rows.map(x=>x.id)).size===21,'R64 register');
 const differences=manual.rows.flatMap(x=>{const r=rates.find(y=>y.id===x.id);req(r,'R64 ukjent næring');return [['fte',x.fteThousands,r.fte],['hours',x.hoursMillions,r.hours]].filter(a=>a[1]!==a[2]).map(([measure,old,value])=>({id:x.id,measure,old,value}));});
 const h=reg.rows.filter(x=>x.table==='05940');req(h.length===84&&h.every(x=>x.codes.Region==='4224'),'Boliggrense');
 const types=[...new Set(h.map(x=>x.codes.Byggeareal))];req(types.length===21&&types.every(x=>/^[0-9]{3}$/.test(x)),'Bygningstyper');
 const housing=types.map(Byggeareal=>({code:Byggeareal,completed:get('05940',{Byggeareal,ContentsCode:'Fullforte'},'boliger'),completedM2:get('05940',{Byggeareal,ContentsCode:'BruksarealFullfort'},'m²'),permits:get('05940',{Byggeareal,ContentsCode:'Igangsatte'},'boliger'),permitM2:get('05940',{Byggeareal,ContentsCode:'BruksarealIgang'},'m²')}));
 const totals=Object.fromEntries(['completed','completedM2','permits','permitM2'].map(k=>[k,sum(housing.map(x=>x[k]))]));
 req(totals.completed>0&&totals.completedM2>0,'Ingen fullførte boliger');
 return {status:'primary-log-calibration',rates,manualCheckedCells:42,differences,housing,totals,meanM2:totals.completedM2/totals.completed,actualLocalWorkMinutes:null};
}
export function substituteScenario(prev,master,e,basicFte){
 req(prev.status==='all-tasks-partial-scenario'&&prev.trial.details.length===50&&prev.completeTasks===0&&e.differences.length===0&&Number.isFinite(basicFte)&&basicFte>0,'Kalibreringsgrunnlag');
 const rate=e.rates.find(x=>x.id==='careKindergarten').employeeRate;
 const old=prev.trial.details;
 const components=old.map(c=>c.id==='housing-build'?{...c,quantity:fixed(e.totals.completedM2),source:'SSB 05940, primæruttrekk R65; fortsatt valgte persontimer/m²',scope:'Registrert bruksareal fullførte boliger. 8/12/16 timer/m² er hypotetiske, ikke målt. Arbeid kan være utført i flere år og av eksterne arbeidstakere; samme lokale årsallokering antas bare i scenariet.'}:c.id==='kindergarten-basic'?{...c,quantity:fixed(basicFte*rate),source:'R092 grunnbemanningsårsverk; SSB 09174 A38NP2X87_88, lønnstakere',scope:'Alternativt fast nasjonalt gjennomsnitt for pleie/omsorg/barnehager/SFO, ikke særskilt barnehager eller lokal måling. Ingen usikkerhetsbredde rundt denne valgte faktoren; ikke bevis på minimum.'}:c);
 const p={basis:'scenario',period:'2025',region:'4224',population:915,participantsPct:62,hoursPerWeek:12.5,weeks:52,boundary:prev.trial.trials[0].boundary,serviceSpec:'R65 alternativ til R61: kun bruksareal og grunnbemanningsfaktor erstattet, øvrige antakelser uendret. Alle restoppgaver ukjente.',disjointTime:true,sameService:true,completeBoundary:true,tasks:master.tasks.map(t=>({taskId:t.id,mode:'partial',components:components.filter(c=>c.taskId===t.id)}))};
 const trial=calculateRangeWork(master,p);req(trial.status==='partial-range-scenario'&&trial.completeTasks===0&&trial.total.every(x=>x===null)&&trial.external.every(x=>x===null),'Restarbeid må beholdes');
 const substitutions=['housing-build','kindergarten-basic'].map(id=>({id,before:old.find(x=>x.id===id).hours,after:trial.details.find(x=>x.id===id).hours}));
 const external=[0,1,2].map(i=>sum(trial.details.filter(x=>x.location==='outside').map(x=>x.hours[i])));
 req(external.every((v,i)=>near(v,prev.knownExternalScenario[i]))&&trial.known.every((v,i)=>near(v,prev.knownLocal[i]+sum(substitutions.map(x=>x.after[i]-x.before[i])))),'Avstemming av erstatninger');
 return {status:'alternative-partial-scenario',trial,substitutions,priorLocal:prev.knownLocal,knownLocal:trial.known,knownExternal:external,knownCombined:trial.known.map((v,i)=>v+external[i]),calculatedTasks:49,completeTasks:0,measuredTasks:0,actualLocalWorkMinutes:null,fullRequiredHours:null,overallFeasibility:null};
}
export function calibratePrimary(d){
 const evidence=readPrimaryCalibration(d.primary,d.manual);
 const staff=d.school.rows.filter(x=>x.id==='kindergarten.basicStaff');req(staff.length===1&&d.school.region==='4224'&&d.school.year==='2025'&&staff[0].unit.base==='årsverk','Grunnbemanning');
 return {evidence,scenario:substituteScenario(extendRemainingTrial(d),d.master,evidence,staff[0].value)};
}
