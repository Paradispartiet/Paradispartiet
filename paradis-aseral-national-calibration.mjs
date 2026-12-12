import {calibrateAseral,registers as previousRegisters} from './paradis-aseral-calibration.mjs';
import {readMunicipalEvidence} from './paradis-aseral-work-measurement.mjs';
export const registers=Object.freeze({...previousRegisters,nationalWork:'REGJERING-NASJONALE-TIMEVERK-R640.json'});
const req=(v,m)=>{if(!v)throw Error(m)};
const valid=v=>typeof v==='number'&&Number.isFinite(v)&&v>0;
export function nationalRates(reg){
 req(reg.status==='manually-transcribed-published-table-not-api-validated'&&reg.year===2025&&reg.region==='NO'&&reg.table==='09174'&&reg.actualLocalWorkMinutes===null&&reg.fteMeasure==='Årsverk, heltidsekvivalenter, for lønnstakere og selvstendige (1 000 årsverk)'&&reg.hoursMeasure==='Utførte timeverk for lønnstakere og selvstendige (mill. timeverk)'&&reg.source.startsWith('https://www.ssb.no/statbank/table/09174'),'Kildegrense og måleenheter');
 req(reg.rows.length===21&&new Set(reg.rows.map(x=>x.id)).size===21&&reg.rows.every(x=>valid(x.fteThousands)&&valid(x.hoursMillions)&&['industry','subindustry','aggregate','institutional'].includes(x.kind)&&typeof x.label==='string'&&x.label.length>0),'Næringsregister');
 return reg.rows.map(x=>{const rate=x.hoursMillions*1000/x.fteThousands;req(rate<=8760,'Timeverksforhold');return {...x,hoursPerFte:rate,differenceFrom1700:rate-1700};});
}
export function calibrateNational(d){
 const c=calibrateAseral(d),m=readMunicipalEvidence(d.municipal),rates=nationalRates(d.nationalWork);
 const rate=id=>{const a=rates.filter(x=>x.id===id);req(a.length===1,'Mangler næring '+id);return a[0].hoursPerFte;};
 // Alternatives to previous illustrative references; not additions or replacements in the task model.
 const specs=[['school-teachers','Lærerårsverk',c.school.teacher,'education'],['school-total','Samlede skoleårsverk',c.school.total,'education'],['kindergarten-basic','Barnehagens grunnbemanning',c.kindergarten.basic,'education'],['kindergarten-total','Barnehagens totalbemanning',c.kindergarten.total,'education'],['care','Omsorgsårsverk',c.care.careFte,'health'],['municipal-all','Kommunens avtalte årsverk',m.contracted,'municipal']];
 const comparisons=specs.map(([id,label,fte,sector])=>({id,label,fte,sector,nationalHoursPerFte:rate(sector),previousIllustrativeHours:fte*1700,nationalProxyHours:fte*rate(sector),difference:fte*(rate(sector)-1700),actualWorkHours:null,addedToScenario:false}));
 const defence={nationalFteThousands:rates.find(x=>x.id==='defence').fteThousands,nationalHoursMillions:rates.find(x=>x.id==='defence').hoursMillions,referencePopulation:5594340,allocatedProxyHours:rates.find(x=>x.id==='defence').hoursMillions*1e6*915/5594340,actualAllocatedHours:null,addedToScenario:false};
 return {status:'national-reference-calibration-not-local-measurement',rates,comparisons,defence,comparisonSum:null,actualLocalWorkMinutes:null,verifiedMinimumHours:null,overallFeasibility:null,sourceImportStatus:'manual-published-table-review-api-pending'};
}