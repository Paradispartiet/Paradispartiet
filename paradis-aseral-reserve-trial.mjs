export const evidenceRegisters={
  "staff": "REGJERING-ASERAL-TJENESTEREFERANSER-R092.json",
  "electricity": "REGJERING-ASERAL-ELHUB-2025.json",
  "audit": "REGJERING-ASERAL-KVALITETSKONTROLL-R620.json"
};
export function reserveScenario({posts=1,days=365,nominalHours=1700,unavailablePct=10,activeHours=null}={}){
 const req=(v,m)=>{if(!v)throw Error(m)};
 req(Number.isSafeInteger(posts)&&posts>=1&&posts<=100&&Number.isSafeInteger(days)&&days>=1&&days<=366&&Number.isFinite(nominalHours)&&nominalHours>0&&nominalHours<=8784&&Number.isFinite(unavailablePct)&&unavailablePct>=0&&unavailablePct<100,'Scenario assumptions');
 req(activeHours===null||(Number.isFinite(activeHours)&&activeHours>=0),'Active hours');
 const coverageHours=posts*days*24,availablePerFte=nominalHours*(1-unavailablePct/100),fte=coverageHours/availablePerFte;
 return {status:'hypothetical-continuous-coverage-not-roster',posts,days,nominalHours,unavailablePct,coverageHours,availablePerFte,requiredFte:fte,activeHours,uncoveredActiveHours:activeHours===null?null:Math.max(0,activeHours-coverageHours),conditionalAdditionalDutyHours:activeHours===null?null:Math.max(0,coverageHours-activeHours),rosterFeasible:null,qualificationCoverage:null,verifiedReserve:null};
}
export function reserveEvidence({staff:s,electricity:e,audit:a}){
 const req=(v,m)=>{if(!v)throw Error(m)},sum=a=>a.reduce((v,x)=>v+x,0),near=(a,b)=>Math.abs(a-b)<1e-5;
 req(s.region==='4224'&&String(s.year)==='2025'&&s.actualWorkMinutes===null,'Staff boundary');
 const cell=id=>{const r=s.rows.filter(x=>x.id===id);req(r.length===1&&r[0].unit.base==='årsverk'&&Number.isFinite(r[0].value)&&r[0].value>=0,'Staff '+id);return r[0].value;};
 const school=cell('school.total'),schoolEx=cell('school.excludingLongAbsence'),care=cell('care.total'),nurses=cell('care.nurses'),health=cell('care.healthWorkers');req(school>0&&schoolEx<=school&&nurses+health<=care,'Staff subsets');
 req(e.geography==='4224 Åseral'&&e.year===2025&&e.months.length===12&&e.completeMonths===12&&e.hoursPerGroup===8760,'Electricity boundary');
 const keys=['business','industry','private'],months=e.months.map((m,i)=>{req(m.month===i+1&&Number.isSafeInteger(m.hoursPerGroup)&&m.hoursPerGroup>0,'Month');const values=keys.map(k=>{const v=m.annualContributionKWh[k];req(typeof v==='string'&&/^\d+\.\d{3}$/.test(v),'Energy precision');return Math.round(Number(v)*1000);});const kWh=sum(values)/1000;return {month:m.month,hours:m.hoursPerGroup,kWh,meanKW:kWh/m.hoursPerGroup};});
 req(sum(months.map(x=>x.hours))===8760&&near(sum(months.map(x=>x.kWh)),Number(e.totalKWh)),'Annual energy');
 const high=months.reduce((a,b)=>a.meanKW>b.meanKW?a:b),low=months.reduce((a,b)=>a.meanKW<b.meanKW?a:b);
 req(a.status==='manual-scenario-quality-review-not-source-reverification'&&a.actualWorkMinutes===null&&a.entries.length===50&&new Set(a.entries.map(x=>x.id)).size===50,'Audit');
 const duty=a.risks.filter(x=>x.id==='care-duty');req(duty.length===1&&duty[0].components.length===3&&['institution-active','rehab-active','acute-active'].every(id=>duty[0].components.includes(id)),'Care duty overlap');
 return {status:'reserve-context-not-verified-capacity',staff:{schoolAgreedFte:school,schoolExcludingLongAbsenceFte:schoolEx,schoolDifferenceFte:Math.round((school-schoolEx)*10)/10,schoolDifferencePct:100*(school-schoolEx)/school,careTotalFte:care,nurseFte:nurses,healthWorkerFte:health,qualifiedAvailableFte:null},electricity:{months,high,low,meanRatio:high.meanKW/low.meanKW,peakDemandKW:null,firmSupplyKW:null,backupKWh:null},overlapIds:duty[0].components,actualReserve:null,actualWorkMinutes:null};
}
export function careDutyComparison(s,e,options={}){
 const req=(v,m)=>{if(!v)throw Error(m)};
 req(s.status==='alternative-partial-scenario'&&s.completeTasks===0&&s.measuredTasks===0&&s.fullRequiredHours===null&&s.overallFeasibility===null&&s.actualLocalWorkMinutes===null,'Partial scenario');
 req(s.trial.details.length===50&&new Set(s.trial.details.map(x=>x.id)).size===50,'Components');
 const rows=e.overlapIds.map(id=>{const r=s.trial.details.filter(x=>x.id===id);req(r.length===1&&r[0].location==='local'&&r[0].hours.length===3&&r[0].hours.every(v=>Number.isFinite(v)&&v>=0),'Care component '+id);return r[0];});
 const active=[0,1,2].map(i=>rows.reduce((v,x)=>v+x.hours[i],0));
 return {status:'conditional-pooled-duty-comparison-not-addition',activeHours:active,scenarios:active.map(activeHours=>reserveScenario({...options,activeHours})),assumption:'All selected active work can occur inside the same qualified coverage, without simultaneous excess demand; not verified.',addedToR65Hours:null,actualCoverage:null,actualReserve:null,overallFeasibility:null};
}
