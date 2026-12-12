export const planRegister='REGJERING-ASERAL-OVERLAPPSPLAN-R710.json';
export function reviewOverlap(s,a,p){
 const req=(v,m)=>{if(!v)throw Error(m)},sum=(xs)=>[0,1,2].map(i=>xs.reduce((n,x)=>n+x.hours[i],0)),same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
 req(s.status==='alternative-partial-scenario'&&s.completeTasks===0&&s.measuredTasks===0&&s.fullRequiredHours===null&&s.actualLocalWorkMinutes===null,'Scenario');
 req(a.status==='manual-scenario-quality-review-not-source-reverification'&&p.version===1&&p.status==='measurement-plan-no-observations'&&p.region==='4224'&&p.referenceYear===2025&&p.sample===null&&p.actualAnnualOverlapMinutes===null,'Plan boundary');
 const rows=s.trial.details,byId=new Map(rows.map(x=>[x.id,x]));req(rows.length===50&&byId.size===50&&rows.every(x=>Array.isArray(x.hours)&&x.hours.length===3&&x.hours.every(v=>Number.isFinite(v)&&v>=0)&&['local','outside'].includes(x.location)),'Components');
 req(a.risks.length===12&&p.risks.length===12&&new Set(p.risks.map(x=>x.id)).size===12,'Risk count');
 const results=p.risks.map(x=>{const r=a.risks.find(y=>y.id===x.id);req(r&&same(x.components,r.components)&&same(x.hold,r.hold)&&x.components.every(id=>byId.has(id))&&x.hold.every(id=>x.components.includes(id))&&x.observedMinutes===null&&x.reviewStatus==='unmeasured'&&typeof x.evidenceType==='string'&&x.evidenceType.length>0&&typeof x.criterion==='string'&&x.criterion.length>0,'Risk '+x.id);return {...x,heldScenarioHours:sum(x.hold.map(id=>byId.get(id))),affectedScenarioHours:sum(x.components.map(id=>byId.get(id)))};});
 const held=new Set(results.flatMap(x=>x.hold)),affected=new Set(results.flatMap(x=>x.components));return {status:'measurement-plan-ready-not-closed',riskCount:results.length,closedRisks:0,heldCount:held.size,affectedCount:affected.size,heldScenarioHours:sum([...held].map(id=>byId.get(id))),affectedScenarioHours:sum([...affected].map(id=>byId.get(id))),risks:results,actualAnnualOverlapMinutes:null,verifiedSavingsMinutes:null,overallFeasibility:null};
}
export function reconcileSample(p,s){
 const req=(v,m)=>{if(!v)throw Error(m)},text=v=>typeof v==='string'&&v.trim().length>0;
 req(p.status==='measurement-plan-no-observations'&&p.region==='4224'&&p.risks.length===12,'Plan');
 req(s.basis==='synthetic'||s.basis==='submitted-aggregate-sample','Sample basis');
 req(s.region==='4224'&&text(s.period)&&text(s.scope)&&text(s.source)&&s.atomicDisjoint===true&&s.samePersonTimeConfirmed===true&&s.completeForDeclaredSample===true&&Array.isArray(s.blocks)&&s.blocks.length>0,'Sample boundary');
 const allowed=new Set(p.risks.flatMap(x=>x.components)),seen=new Set();
 const riskRows=p.risks.map(r=>({id:r.id,observedBlocks:0,sharedMinutes:0,annualOverlapMinutes:null,status:'not-closed'}));
 let uniqueMinutes=0,componentClaimMinutes=0;
 for(const b of s.blocks){
  req(text(b.id)&&!seen.has(b.id)&&Number.isSafeInteger(b.minutes)&&b.minutes>0&&['local','outside'].includes(b.location)&&Array.isArray(b.components)&&b.components.length>0&&new Set(b.components).size===b.components.length&&b.components.every(x=>allowed.has(x)),'Invalid atomic block');
  seen.add(b.id);uniqueMinutes+=b.minutes;componentClaimMinutes+=b.minutes*b.components.length;
  for(const r of p.risks){const hits=b.components.filter(id=>r.components.includes(id)).length;if(hits>0){const rr=riskRows.find(x=>x.id===r.id);rr.observedBlocks++;if(hits>1)rr.sharedMinutes+=b.minutes;}}
 }
 req(Number.isSafeInteger(uniqueMinutes)&&Number.isSafeInteger(componentClaimMinutes),'Unsafe sum');
 return {status:'sample-arithmetic-not-verified-annual-overlap',basis:s.basis,uniqueMinutes,componentClaimMinutes,duplicateClaimMinutes:componentClaimMinutes-uniqueMinutes,riskRows,closedRisks:0,actualAnnualOverlapMinutes:null,verifiedSavingsMinutes:null,overallFeasibility:null};
}
