import {readTimeBenchmarks} from './paradis-time-benchmarks.mjs';
import {readMunicipalEvidence} from './paradis-aseral-work-measurement.mjs';
export const registers=Object.freeze({imported:'REGJERING-ASERAL-TJENESTEUTTREKK-R410.json',factors:'REGJERING-TIDSFAKTORER-R410.json',school:'REGJERING-ASERAL-TJENESTEREFERANSER-R092.json',gp:'REGJERING-ASERAL-EMPIRISKE-REFERANSER-R101.json',care:'REGJERING-ASERAL-TJENESTEOMFANG-R094.json',municipal:'REGJERING-ASERAL-KILDEUTTREKK-R310.json'});
const req=(v,m)=>{if(!v)throw Error(m)};
const sum=a=>a.reduce((s,x)=>s+x,0);
const cell=(d,id,unit)=>{req(d.region==='4224'&&d.year==='2025','Kildegrense');const a=d.rows.filter(x=>x.id===id);req(a.length===1&&a[0].unit.base===unit&&Number.isFinite(a[0].value)&&a[0].value>=0&&a[0].codes.Tid==='2025'&&(a[0].codes.Region??a[0].codes.KOKkommuneregion0000)==='4224','Mangler '+id);return a[0].value;};
export function calibrateAseral(d){
 const b=readTimeBenchmarks(d.imported,d.factors,d.school,d.gp),m=readMunicipalEvidence(d.municipal);
 const f=id=>cell(d.school,id,'årsverk'),h=id=>cell(d.school,id,'antall');
 const teacher=f('school.teachers'),assistants=f('school.assistants'),allSchool=f('school.total'),adjusted=f('school.excludingLongAbsence');
 const annual=d.factors.references.find(x=>x.id==='teacher-sfs').annualHours;
 req(annual===1687.5&&teacher>0&&allSchool>=teacher+assistants&&allSchool>=adjusted,'Skolegrunnlag');
 const basic=f('kindergarten.basicStaff'),total=f('kindergarten.total');req(total>=basic,'Barnehagegrunnlag');
 const rows=Array.from({length:11},(_,i)=>({id:String(i+1),hours:cell(d.care,'11643:'+(i+1),'timer')}));
 const home=rows.find(x=>x.id==='9').hours,practical=sum(rows.filter(x=>['1','2','3'].includes(x.id)).map(x=>x.hours));
 const careFte=f('care.total'),occupations=['nurses','healthWorkers','homeHelpers','leaders','kitchen','office'].map(id=>({id,fte:f('care.'+id)}));
 req(sum(occupations.map(x=>x.fte))<=careFte,'Yrkesgrupper');
 const broader=m.groups.find(x=>x.id==='FGK19');req(broader,'Kommunal gruppe');
 return {status:'reference-calibration-not-actual-work',school:{ordinary:h('school.regularTeaching'),individual:h('school.individualTeaching'),norwegian:h('school.norwegianTeaching'),outside:h('school.outsideTeaching'),teacher,assistants,total:allSchool,adjusted,teacherContractProxy:teacher*annual,ordinaryScenarios:b.education.teacherScenarios,referenceSum:null,actualWorkHours:null},kindergarten:{basic,total,normFte:b.kindergarten.normFte,otherFteDifference:total-basic,basicScenario:[1500,1700,1900].map(x=>x*basic),totalScenario:[1500,1700,1900].map(x=>x*total),actualWorkHours:null},care:{home,practical,selected:home+practical,compensation:rows.find(x=>x.id==='8').hours,allServiceHours:cell(d.care,'11643:0','timer'),rows,careFte,occupations,unlistedOrRoundedFte:careFte-sum(occupations.map(x=>x.fte)),broader:broader.contracted,broaderAdjusted:broader.adjusted,fteScenario:[1500,1700,1900].map(x=>x*careFte),unreconciledRemainder:null,actualWorkHours:null},housing:{secondaryCompletedDwellings:7,actualAreaM2:null,actualConstructionHours:null},national:{table:'09174',hoursPerFte:null},actualWorkMinutes:null,verifiedMinimumHours:null,overallFeasibility:null};
}