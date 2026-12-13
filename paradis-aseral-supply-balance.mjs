export function supplyContext(r,p){
 const req=(v,m)=>{if(!v)throw Error(m)},near=(a,b)=>Math.abs(a-b)<1e-6;
 req(r.status==='validated-import-log-numeric-snapshot'&&r.year===2025&&r.actualWorkMinutes===null&&p.status==='physical-observations-not-supply-balance'&&p.region==='4224'&&p.year===2025&&p.population===915&&p.food.edibleSupply===null&&p.electricity.actualGenerationGWh===null,'Reference boundary');
 const get=(table,code,unit,extra={})=>{const rows=r.rows.filter(x=>x.table===table&&x.codes.ContentsCode===code&&Object.entries(extra).every(([k,v])=>x.codes[k]===v));req(rows.length===1,'Missing '+table+' '+code);const a=rows[0];req((a.codes.Region??a.codes.KOKkommuneregion0000)==='4224'&&a.codes.Tid==='2025'&&a.unit.base===unit&&Number.isFinite(a.value)&&a.value>=0&&a.status===null,'Source cell');return a.value;};
 const connected=get('11787','KOSVREGAntperson0000','antall'),connected2=get('11786','KOSVREGAntperson0000','antall'),connected3=get('13143','KOSVREGAntperson0000','antall'),ground=get('11786','KOSVREGgrunnvann0000','antall'),surface=get('11786','KOSVREGoverflate0000','antall');
 req(connected===connected2&&connected===connected3&&ground+surface===connected,'Water connection reconciliation');
 const personHours=get('11787','KOSVREGInnbygger0003','timer'),uninterrupted=get('11787','KOSVREGInnbygger0001','timer'),interrupted=get('11787','KOSVREGInnbygger0004','timer');req(personHours===uninterrupted+interrupted&&personHours===connected*8760,'Reported water service hours');
 const storage=get('11787','KOSVREGkapasitet0000','m3'),waterPercent=get('13143','KOSVREGAntperson0001','prosent');
 const sewerConnected=get('11793','KOSAVLOPAnttilkn0001','antall'),sewerConnected2=get('13144','KOSAVLOPAnttilkn0001','antall'),sewerMet=get('11793','KOSAVLOPtilknopp0001','antall'),sewerNotMet=get('11793','KOSAVLOPtilknikk0005','antall'),municipalSewer=get('13144','KOSAVLOPTILKNYTT0000','antall');req(sewerConnected===sewerConnected2&&sewerMet+sewerNotMet===sewerConnected&&municipalSewer<=sewerConnected,'Sewer reconciliation');
 const ssbGWh=get('14490','Forbruk','GWh',{Forbrukargruppe:'0'}),elhubGWh=p.electricity.annualKWh/1e6;
 req(Number.isFinite(elhubGWh)&&elhubGWh>0&&near(Math.round(elhubGWh*10)/10,ssbGWh),'Electricity rounded comparison');
 return {status:'physical-reference-crosschecks-not-complete-balances',water:{connected,ground,surface,publishedConnectionPct:waterPercent,personHours,uninterrupted,interrupted,nominalStorageM3:storage,actualWaterProductionM3:null,deliveredM3:null,lossesM3:null,usableReserveM3:null},sewer:{connected:sewerConnected,municipalConnected:municipalSewer,requirementsMet:sewerMet,requirementsNotMet:sewerNotMet,actualWastewaterM3:null},electricity:{ssbGWh,elhubGWh,differenceGWh:ssbGWh-elhubGWh,roundedMatch:true,actualGenerationGWh:null,netGridFlowGWh:null},food:{cowMilkLitres:p.food.cowMilkLitres,slaughterKg:p.food.slaughterKg,edibleSupply:null,localConsumption:null},actualWorkMinutes:null,overallFeasibility:null};
}
export function physicalBalance(p){
 const req=(v,m)=>{if(!v)throw Error(m)},str=v=>typeof v==='string'&&v.trim().length>0;
 const kinds=['openingStock','production','imports','exports','finalUse','intermediateUse','losses','closingStock'];
 req(p.basis==='synthetic'||p.basis==='declared-aggregate-scenario','Scenario basis');
 req(p.region==='4224'&&str(p.period)&&str(p.product)&&str(p.unit)&&str(p.boundary)&&str(p.source)&&p.sameProductBasis===true&&p.disjointFlows===true&&p.samePeriod===true,'Balance boundary');
 req(Array.isArray(p.flows)&&p.flows.length===kinds.length&&new Set(p.flows.map(x=>x.kind)).size===kinds.length&&kinds.every(k=>p.flows.some(x=>x.kind===k)),'Complete category register');
 const ids=new Set(),v={};for(const x of p.flows){req(x.quantity===null||(Number.isFinite(x.quantity)&&x.quantity>=0&&x.quantity<=1e12&&str(x.sourceId)&&!ids.has(x.sourceId)),'Invalid or duplicated quantity');if(x.quantity!==null)ids.add(x.sourceId);v[x.kind]=x.quantity;}
 const missing=kinds.filter(k=>v[k]===null),complete=missing.length===0;
 const supply=complete?v.openingStock+v.production+v.imports:null,uses=complete?v.exports+v.finalUse+v.intermediateUse+v.losses+v.closingStock:null;
 const residual=complete?supply-uses:null;
 return {status:!complete?'incomplete-balance-scenario':Math.abs(residual)<=1e-6?'balanced-scenario':'unreconciled-scenario',missing,supply,uses,residual,values:v,actualSupply:null,verifiedSelfSufficiency:null,actualWorkMinutes:null,overallFeasibility:null};
}
