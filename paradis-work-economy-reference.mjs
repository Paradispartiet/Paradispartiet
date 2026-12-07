const str=x=>typeof x==='string'&&x.trim().length>0;
const num=x=>Number.isFinite(x)&&x>=0;
const safe=x=>typeof x==='string'&&/^https:\/\/(?:www\.ssb\.no|(?:www\.)?kommuneprofilen\.no|avdekk\.no|www\.aseral\.kommune\.no|omsorgsguiden\.no|morninganalytics\.com)\//.test(x)&&!/[\\\s]/.test(x);
const verify=x=>{if(!x)throw Error('Referanseregisteret er ikke avstemt');};
const base=d=>verify(d?.version===1&&d.geography==='4224 Åseral');
export function readWorkReference(w,t,master,local){
 base(w);base(t);base(local);
 verify(Array.isArray(w.observations)&&w.observations.length===22&&Array.isArray(t.tasks)&&Array.isArray(master.tasks)&&Array.isArray(master.groups)&&t.tasks.length===49&&master.tasks.length===49);
 const rows=w.observations.map((r,i)=>{const s=w.sources?.[r.source];verify(r.id==='W'+String(i+1).padStart(2,'0')&&num(r.value)&&str(r.indicator)&&str(r.unit)&&str(r.status)&&str(r.period)&&str(r.note)&&str(s?.name)&&safe(s?.url));return {...r,sourceName:s.name,sourceUrl:s.url};});
 const v=i=>rows[i-1].value,lv=id=>local.observations.find(x=>x.id===id)?.value;
 const incoming=lv('A03'),outgoing=lv('A02'),net=incoming-outgoing,same=v(1)-outgoing,workplace=same+incoming,delta=v(12)-v(11);
 verify(num(incoming)&&num(outgoing)&&same>=0&&w.derived.netCommuters.value===net&&w.derived.conditionalWorkplaceReconciliation.estimatedWorkplace===workplace&&workplace===v(11)&&w.derived.conditionalWorkplaceReconciliation.differenceToSectorTotal===delta&&v(13)+v(14)+v(15)+v(16)===v(12)&&rows.slice(16).reduce((s,r)=>s+r.value,0)===w.derived.educationTotal.value);
 const a=w.derived.scenario;verify(a.population===lv('A01')&&a.contributors===Math.floor(a.population*a.participantsShare)&&a.annualHours===a.contributors*a.hoursPerWeek*a.weeks);
 const groups=master.groups.map(g=>({id:g.id,name:g.name}));verify(new Set(groups.map(g=>g.id)).size===groups.length);
 const ids=new Set(),tasks=t.tasks.map(r=>{const m=master.tasks.find(x=>x.id===r.taskId);verify(m&&!ids.has(r.taskId)&&m.group===r.group&&groups.some(g=>g.id===r.group)&&m.deliveryScope===r.deliveryScope&&str(r.nextMeasurement)&&str(r.evidenceStatus)&&Array.isArray(r.evidence)&&r.evidence.every(str)&&['existingDeliveredHours','retainedHours','addedHours','transitionHours','freedHours'].every(k=>r[k]===null));ids.add(r.taskId);return {...r,name:m.name,evidence:[...r.evidence]};});
 const linked=tasks.filter(r=>r.evidence.length).length;verify(t.summary.taskCount===tasks.length&&t.summary.referenceLinked===linked&&t.summary.verifiedHours===0&&t.transitionRules.aggregationAllowed===false&&['existingHours','newOrdinaryHours','transitionHours','netChangeHours','verifiedAvailableHours'].every(k=>t.transitionRules[k]===null)&&['actualWorkedHours','existingRequiredHours','verifiedAvailableHours','voluntaryTransitionHours','netAdditionalRequiredHours'].every(k=>w.workBalance[k]===null));
 return {rows,groups,tasks,linked,incoming,outgoing,net,resident:v(1),workplace,sectorTotal:v(12),delta,scenario:{...a},available:null};
}
export function workTasks(m,group='all',linkedOnly=false){return m.tasks.filter(r=>(group==='all'||r.group===group)&&(!linkedOnly||r.evidence.length>0));}
export function readEconomyReference(d,local){
 base(d);base(local);verify(d.period==='2025'&&d.priceBasis==='løpende 2025-kroner');
 const b=d.baseline, val=k=>b[k]?.value,lv=id=>local.observations.find(x=>x.id===id)?.value;
 const pop=val('populationEndYear'),revenue=val('grossOperatingRevenue'),expense=val('grossOperatingExpense'),gross=val('grossOperatingResult'),net=val('netOperatingResult');
 verify([pop,revenue,expense,net].every(num)&&pop>0&&revenue>0&&Number.isSafeInteger(gross)&&gross===revenue-expense&&Math.round(revenue/pop)===lv('A13')&&Math.round(expense/pop)===lv('A12')&&Math.round(net/revenue*1000)/10===lv('A14')&&d.checks.unexplainedBridgeNok===net-gross);
 const s=d.serviceView,other=d.otherSourceView;verify(Array.isArray(s.rows)&&s.rows.length===16&&s.status==='foreløpig'&&safe(d.sources?.[s.source]?.url));
 const rows=s.rows.map((r,i)=>{verify(r.id==='F'+String(i+1).padStart(2,'0')&&str(r.name)&&num(r.millionNok)&&Math.abs(r.millionNok*10-Math.round(r.millionNok*10))<1e-7);return {...r};});
 const rounded=rows.reduce((a,r)=>a+Math.round(r.millionNok*10),0)/10;verify(rounded===s.sumRoundedRowsMillionNok&&Math.round((s.reportedTotalMillionNok-rounded)*10)/10===s.roundingDifferenceMillionNok&&num(s.reportedPowerRightsMillionNok)&&s.reportedPowerRightsMillionNok<=rows[0].millionNok&&str(other.status)&&num(other.netResultPercent)&&['retainedOperatingNok','newOperatingNok','transitionOperatingNok','netInvestmentNok','revenueChangeNok','newRecurringFundingNok','newCapitalFundingNok','netFinancingGapNok'].every(k=>d.transition[k]===null));
 return {pop,revenue,expense,gross,net,netPercent:lv('A14'),bridge:net-gross,rows,rounded,reported:s.reportedTotalMillionNok,rounding:s.roundingDifferenceMillionNok,powerRights:s.reportedPowerRightsMillionNok,other:{...other},sourceUrl:d.sources[s.source].url,gap:null};
}
