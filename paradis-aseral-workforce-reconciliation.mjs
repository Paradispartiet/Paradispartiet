export const registers={
  "legacy": "REGJERING-ASERAL-ARBEIDSREGNSKAP-R05.json",
  "local": "REGJERING-LOKAL-REFERANSE-ASERAL.json",
  "staff": "REGJERING-ASERAL-TJENESTEREFERANSER-R092.json",
  "primary": "REGJERING-ASERAL-ARBEIDSKAPASITET-R670.json"
};
export function reconcileWorkforce({legacy,local,staff,primary}){
 const req=(v,m)=>{if(!v)throw Error(m)},sum=a=>a.reduce((s,v)=>s+v,0),round=v=>Math.round(v*1000)/1000;
 req(legacy.geography==='4224 Åseral'&&local.geography===legacy.geography&&staff.region==='4224'&&String(staff.year)==='2025'&&staff.actualWorkMinutes===null,'Region or period');
 req(primary.region==='4224'&&primary.year===2025&&primary.quarter===4&&primary.table==='11616'&&primary.apiVerified===false,'Source scope');
 const {resident,incoming,outgoing,workplace}=primary.counts;req([resident,incoming,outgoing,workplace].every(v=>Number.isSafeInteger(v)&&v>=0)&&resident>0&&workplace>0&&outgoing<=resident&&incoming<=workplace&&resident-outgoing+incoming===workplace,'Commuting reconciliation');
 const lookup=(rows,id,unit,period)=>{const a=rows.filter(r=>r.id===id);req(a.length===1&&Number.isFinite(a[0].value)&&a[0].value>=0&&(typeof a[0].unit==='string'?a[0].unit:a[0].unit.base)===unit&&(!period||a[0].period===period),'Invalid '+id);return a[0].value};
 const w=id=>lookup(legacy.observations,id,'personer','2025'),l=id=>lookup(local.observations,id,'personer','2025'),s=id=>lookup(staff.rows,id,'årsverk');
 req(l('A02')===outgoing&&l('A03')===incoming,'Historical commuter discrepancy');
 const sectors=[w('W13'),w('W14'),w('W15'),w('W16')];req(sum(sectors)===w('W12'),'Secondary sector reconciliation');
 const school=s('school.total'),schoolEx=s('school.excludingLongAbsence'),teachers=s('school.teachers'),assistants=s('school.assistants');req(school>0&&schoolEx<=school&&teachers+assistants<=school+1e-6,'School subsets');
 const kg=s('kindergarten.total'),basic=s('kindergarten.basicStaff'),ped=s('kindergarten.teacherEducation'),child=s('kindergarten.childYouthQualification');req(kg>0&&basic<=kg&&ped+child<=kg+1e-6,'Kindergarten subsets');
 const care=s('care.total'),roles=Object.fromEntries(['nurses','healthWorkers','homeHelpers','leaders','kitchen','office'].map(k=>[k,s('care.'+k)]));req(care>0&&Object.values(roles).every(x=>x<=care),'Care subsets');
 return {status:'workforce-reference-not-available-capacity',primary:{...primary.counts,sameMunicipality:resident-outgoing,netIncoming:incoming-outgoing,incomingSharePct:round(100*incoming/workplace),outgoingSharePct:round(100*outgoing/resident)},secondary:{resident:w('W01'),industryWorkplace:w('W11'),sectorWorkplace:w('W12'),residentDifference:resident-w('W01'),industryDifference:workplace-w('W11'),sectorDifference:workplace-w('W12'),sectors,sectorShareOfPrimary:null},staff:{school:{agreedFte:school,excludingLongAbsenceFte:schoolEx,reportedDifferenceFte:round(school-schoolEx),reportedDifferencePct:round(100*(school-schoolEx)/school),teachersFte:teachers,assistantsFte:assistants},kindergarten:{totalFte:kg,basicFte:basic,teacherEducationFte:ped,childYouthFte:child},care:{totalFte:care,rolesFte:roles,roundedDifference:round(care-sum(Object.values(roles)))},totalDistinctFte:null},availableHours:null,actualLocalWorkMinutes:null,qualifiedAvailableByTask:null,reserveHours:null,minimumWorkweek:null};
}
