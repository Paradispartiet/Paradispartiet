export function readFarmReference(reg,national){
 const check=(x,m)=>{if(!x)throw Error(m)},keys=["actualWorkMinutes","physicalSupply","selfSufficiency","localShare"];
 check(reg?.version===1&&reg.region==="4224"&&reg.scope==="agriculture-reference-not-production-capacity"&&reg.status==="manually-source-checked-published-table-cells"&&keys.every(k=>reg[k]===null)&&reg.rows?.length===30,"Ugyldig jordbruksregister");
 const groups={"06462":13,"12658":6,"06447":9,"13199":2};const map=new Map();
 for(const row of reg.rows){check(Object.hasOwn(groups,row.table)&&row.year===(row.table==="13199"?2020:2025)&&row.region==="4224"&&row.id===row.table+":"+row.metric&&!map.has(row.metric)&&Number.isSafeInteger(row.value)&&row.value>=0&&keys.every(k=>row[k]===null),"Ugyldig kildecelle");check(row.unit===(row.table==="06462"?"daa":row.table==="06447"?"animals":row.table==="13199"?"1000 h":row.metric.endsWith("pct")?"%":row.metric.endsWith("farms")||row.metric==="farms"?"count":"daa"),"Ugyldig enhet");map.set(row.metric,row);}
 for(const [id,count] of Object.entries(groups))check(reg.rows.filter(r=>r.table===id).length===count&&reg.sources[id]?.year===(id==="13199"?2020:2025),"Ugyldig kildeomfang");
 const v=k=>{check(map.has(k),"Mangler "+k);return map.get(k).value;};
 check(v("area-total")===v("arable-garden")+v("meadow-total")&&v("meadow-total")===v("fully-cultivated-meadow")+v("other-meadow")&&v("fully-cultivated")===v("fully-cultivated-meadow")&&v("arable-garden")===0&&v("area-total")===v("tenure-total"),"Arealavstemming feilet");
 check(["grain-oil","wheat","barley","oats","potato","green-feed","vegetables"].every(k=>v(k)===0),"Avvikende åkerareal");
 check(v("leased-area")<=v("area-total")&&v("leasing-farms")<=v("farms")&&v("area-total")>0&&v("farms")>0&&Math.round(v("leased-area")/v("area-total")*100)===v("leased-area-pct")&&Math.round(v("leasing-farms")/v("farms")*100)===v("leasing-farms-pct"),"Jordleieavstemming feilet");
 check(v("cattle")===v("cows")+v("other-cattle")&&v("cows")===v("dairy-cows")+v("suckler-cows"),"Husdyravstemming feilet");
 check(map.get("women-hours").sex==="Kvinner"&&map.get("men-hours").sex==="Menn","Ugyldig arbeidsgruppe");
 check(national?.region==="NO"&&String(national.year)==="2025"&&national.status==="source-cell-checked-physical-reference","Ugyldig nasjonalt avlingsregister");
 const defs=[["wheat","07480:0","Hvete"],["barley","07480:1","Bygg"],["oats","07480:2","Havre"],["potato","13648:5","Potet"]];
 const yields=defs.map(([id,ref,label])=>{const r=national.rows.find(x=>x.id===ref);check(r&&r.quantityKind==="yield-per-decare"&&r.unit?.base==="kg"&&r.codes?.Tid==="2025"&&Number.isFinite(r.value)&&r.value>0&&(r.labels.ContentsCode===label||r.labels.VekstarDekar===label),"Ugyldig avlingsreferanse");return {id,referenceId:ref,label,kgPerDaa:r.value,scope:"national-yield-not-local"};});
 return {areaTotal:v("area-total"),arable:v("arable-garden"),fullyCultivatedMeadow:v("fully-cultivated-meadow"),otherMeadow:v("other-meadow"),farms:v("farms"),leasedArea:v("leased-area"),leasingFarms:v("leasing-farms"),cattle:v("cattle"),dairyCows:v("dairy-cows"),sheep:v("sheep"),historicLaborHours:(v("women-hours")+v("men-hours"))*1000,historicLaborYear:2020,rows:reg.rows,yields,actualWorkMinutes:null,physicalSupply:null,selfSufficiency:null,localShare:null};
}
export function calculateLandScenario(data,plan={}){
 const blank=issues=>({status:"incomplete",issues,harvests:null,convertedDaa:null,grossHarvestKg:null,actualWorkMinutes:null,physicalSupply:null,selfSufficiency:null,localShare:null});
 const valid=n=>Number.isFinite(n)&&n>=0;
 if(plan.basis!=="scenario"||plan.acceptNationalYield!==true||plan.acceptLostFeedArea!==true||plan.disjointAreas!==true||typeof plan.suitabilityNote!=="string"||!plan.suitabilityNote.trim()||!valid(plan.assumedConvertibleDaa)||plan.assumedConvertibleDaa>data.fullyCultivatedMeadow)return blank(["Angi antatt egnet engareal, avgrensning og bekreft forutsetningene"]);
 const area=plan.areas;
 if(!area||Object.keys(area).length!==data.yields.length||data.yields.some(r=>!valid(area[r.id])))return blank(["Angi alle fire arealvalg eksplisitt"]);
 const convertedDaa=data.yields.reduce((s,r)=>s+area[r.id],0);
 if(convertedDaa>plan.assumedConvertibleDaa+1e-9)return blank(["Planlagt areal overstiger antatt omleggingsareal"]);
 const harvests=data.yields.map(r=>({...r,areaDaa:area[r.id],grossHarvestKg:area[r.id]*r.kgPerDaa}));
 return {status:"hypothetical-land-conversion",issues:[],convertedDaa,remainingMeadowDaa:data.areaTotal-convertedDaa,harvests,grossHarvestKg:harvests.reduce((s,r)=>s+r.grossHarvestKg,0),humanEdibleKg:null,actualWorkMinutes:null,physicalSupply:null,selfSufficiency:null,localShare:null};
}
