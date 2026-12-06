// Årlig kapasitetsmodell. Ingen persondata. Ingen automatisk beslutning om rettigheter.
export function calculateWorkforce(register, supply) {
  const errors=[], missing=[], rows=[];
  const isNumber=x=>typeof x==="number"&&Number.isFinite(x)&&x>=0;
  const hasText=x=>typeof x==="string"&&x.trim().length>0;
  const near=(a,b)=>Math.abs(a-b)<1e-7;
  const tasks=register?.tasks;
  if(!Array.isArray(tasks)||!tasks.length) return {status:"invalid",errors:["Oppgaveregister mangler"]};
  const ids=new Set(), components=new Set();
  for(const t of tasks){
    if(!hasText(t.id)||ids.has(t.id)){errors.push("Duplisert eller manglende oppgave-ID: "+t.id);continue;}
    ids.add(t.id);
    if(!["serviceDelivery","careSeparateAssessment","creditedLearning"].includes(t.accountingType)) {errors.push(t.id+": ukjent regnskapstype");continue;}
    if(!["lokal","regional","ekstern"].includes(t.deliveryScope)){errors.push(t.id+": ukjent leveranseområde");continue;}
    if(t.accountingType==="creditedLearning"||t.accountingType==="careSeparateAssessment"){
      if(t.accountingType==="careSeparateAssessment"&&t.careClassification!=="separateCredit"&&t.careClassification!=="serviceDelivery"){missing.push(t.id+": omsorg må klassifiseres");continue;}
      if(t.accountingType==="creditedLearning"||t.careClassification==="separateCredit"){
        if(!isNumber(t.creditedHours)||!hasText(t.source)||!hasText(t.period)||!hasText(t.measurementBoundary)){missing.push(t.id+": godskrevet innsats eller kildegrunnlag mangler");continue;}
        rows.push({id:t.id,kind:"credit",hours:t.creditedHours,scope:t.deliveryScope});continue;
      }
    }
    let base;
    switch(t.calculationMethod){
      case "volume":
        if(isNumber(t.annualVolume)&&isNumber(t.minutesPerUnit))base=t.annualVolume*t.minutesPerUnit/60;
        break;
      case "coverage":
        if(isNumber(t.coverageHours)&&isNumber(t.simultaneousStaff)&&Number.isInteger(t.simultaneousStaff))base=t.coverageHours*t.simultaneousStaff;
        break;
      case "measured":
        if(isNumber(t.directHours))base=t.directHours;
        break;
    }
    const share=t.deliveryScope==="lokal"?1:t.attributableShare;
    if(t.deliveryScope==="lokal"&&t.attributableShare!=null&&t.attributableShare!==1){errors.push(t.id+": lokal andel må være 1");continue;}
    if(!isNumber(base)||!isNumber(t.additionalSupportHours)||!isNumber(share)||share>1||!hasText(t.source)||!hasText(t.period)||!hasText(t.measurementBoundary)||!Array.isArray(t.workComponentIds)||!t.workComponentIds.length||!t.workComponentIds.every(hasText)){
      missing.push(t.id+": arbeidsmengde, støtte, andel, kilde, periode, grense eller komponent-ID mangler");continue;
    }
    for(const key of t.workComponentIds){if(components.has(key))errors.push("Overlappende arbeidskomponent: "+key);components.add(key);}
    const hours=(base+t.additionalSupportHours)*share;
    if(!isNumber(hours)){errors.push(t.id+": ugyldig timeberegning");continue;}
    rows.push({id:t.id,kind:"service",hours,scope:t.deliveryScope});
  }
  const period=supply?.period;
  if(!hasText(period))missing.push("Felles periode mangler");
  if(hasText(period)&&tasks.some(t=>hasText(t.period)&&t.period!==period))errors.push("Ulike måleperioder");
  if(register?.rules?.aggregationAllowed!==true)missing.push("Aggregering er ikke godkjent i registeret");
  if(supply?.disjointPoolsVerified!==true)missing.push("Uavhengige kapasitetspuljer er ikke bekreftet");
  if(supply?.netOfCreditsAndReserve!==true)missing.push("Kapasiteten er ikke bekreftet netto etter godskrevet innsats og reserve");
  if(supply?.workBoundariesVerified!==true)missing.push("Arbeidskomponenter og underleveranser er ikke avstemt");
  if(!["scenario","observed"].includes(supply?.basis))missing.push("Datagrunnlag må være scenario eller observed");
  const pools=supply?.pools, poolIds=new Set(), validPools=[];
  if(!Array.isArray(pools)||!pools.length)missing.push("Kapasitetspuljer mangler");
  else for(const p of pools){
    if(!hasText(p.id)||poolIds.has(p.id)){errors.push("Duplisert eller manglende pulje-ID");continue;}
    poolIds.add(p.id);
    if(!["lokal","regional","ekstern"].includes(p.scope)||!isNumber(p.availableHours)||!hasText(p.source)||p.period!==period||!Array.isArray(p.eligibleTaskIds)||!p.eligibleTaskIds.length||new Set(p.eligibleTaskIds).size!==p.eligibleTaskIds.length||p.eligibleTaskIds.some(id=>!ids.has(id))){
      errors.push(p.id+": ugyldig kapasitet, periode eller kvalifikasjon");continue;
    }
    if(p.eligibleTaskIds.some(id=>tasks.find(t=>t.id===id).deliveryScope!==p.scope)){errors.push(p.id+": kapasitet blandes på tvers av leveransenivå");continue;}
    validPools.push(p);
  }
  const service=rows.filter(r=>r.kind==="service"),credits=rows.filter(r=>r.kind==="credit");
  if(errors.length||missing.length)return {status:errors.length?"invalid":"incomplete",errors,missing,completedRows:rows.length,totalRows:tasks.length,requiredHours:null,allocatedHours:null,uncoveredHours:null,creditedHours:null,allocation:null};
  // Edmonds–Karp: one capacity pool may cover several eligible tasks, but each hour is used at most once.
  const n=2+validPools.length+service.length, start=0,end=n-1;
  const graph=Array.from({length:n},()=>[]);
  function edge(a,b,cap){const e={to:b,rev:graph[b].length,cap,initial:cap};graph[a].push(e);graph[b].push({to:a,rev:graph[a].length-1,cap:0,initial:0});return e;}
  const demand=service.reduce((s,t)=>s+t.hours,0);
  const supplyHours=validPools.reduce((s,p)=>s+p.availableHours,0);
  const creditedHours=credits.reduce((s,t)=>s+t.hours,0);
  if(![demand,supplyHours,creditedHours].every(isNumber))return {status:"invalid",errors:["Ugyldig totalsum"],missing:[]};
  const taskEdges=[], assignments=[];
  for(let i=0;i<validPools.length;i++)edge(start,1+i,validPools[i].availableHours);
  for(let j=0;j<service.length;j++){
    const target=1+validPools.length+j;
    taskEdges.push(edge(target,end,service[j].hours));
    for(let i=0;i<validPools.length;i++)if(validPools[i].eligibleTaskIds.includes(service[j].id)){
      assignments.push({poolId:validPools[i].id,taskId:service[j].id,edge:edge(1+i,target,service[j].hours)});
    }
  }
  let flow=0;
  while(true){
    const prev=Array(n).fill(null),q=[start];prev[start]=[-1,-1];
    for(let k=0;k<q.length&&prev[end]===null;k++)for(let i=0;i<graph[q[k]].length;i++){
      const e=graph[q[k]][i];if(e.cap>1e-9&&prev[e.to]===null){prev[e.to]=[q[k],i];q.push(e.to);}
    }
    if(prev[end]===null)break;
    let aug=Infinity;
    for(let v=end;v!==start;){const [a,i]=prev[v];aug=Math.min(aug,graph[a][i].cap);v=a;}
    for(let v=end;v!==start;){const [a,i]=prev[v],e=graph[a][i];e.cap-=aug;graph[v][e.rev].cap+=aug;v=a;}
    flow+=aug;
  }
  return {status:near(flow,demand)?"coveredInModel":"shortfallInModel",basis:supply.basis,errors,missing,completedRows:rows.length,totalRows:tasks.length,requiredHours:demand,availableHours:supplyHours,allocatedHours:flow,uncoveredHours:Math.max(0,demand-flow),unusedHours:Math.max(0,supplyHours-flow),creditedHours,byTask:service.map((t,j)=>({id:t.id,requiredHours:t.hours,uncoveredHours:Math.max(0,taskEdges[j].cap)})),allocation:assignments.map(a=>({poolId:a.poolId,taskId:a.taskId,hours:a.edge.initial-a.edge.cap})).filter(a=>a.hours>1e-9),limitations:"Årlig time- og kompetansemodell, ikke turnus, finansiering, lovgrunnlag eller verifisert tjenestekvalitet."};
}
