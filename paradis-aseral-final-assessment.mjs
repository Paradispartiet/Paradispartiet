import {buildWorkLedger,ledgerRegisters} from './paradis-aseral-work-ledger.mjs';
import {verifiedEmployment} from './paradis-aseral-verified-employment.mjs';
import {farmWorkEvidence} from './paradis-aseral-farm-work.mjs';
import {externalWorkContext} from './paradis-aseral-external-work.mjs';
import {efficiencyPlan} from './paradis-aseral-efficiency.mjs';
export const assessmentRegisters={...ledgerRegisters,final:{employment:'REGJERING-ASERAL-ARBEIDSKILDER-R760.json',farm:'REGJERING-ASERAL-JORDBRUK-R125.json',historic:'REGJERING-ASERAL-ARBEIDSFORDELING-R127.json',bench:'REGJERING-JORDBRUK-ARBEIDSREFERANSER-R128.json',resources:'REGJERING-JORDBRUK-RESSURSREFERANSER-R160.json',farmPlan:'REGJERING-ASERAL-JORDBRUKSARBEID-R770.json',archive:'REGJERING-ASERAL-JORDBRUKSKILDER-R800.json',mass:'REGJERING-NASJONALE-HANDELSMENGDER-R108.json',oldEfficiency:'REGJERING-FORENKLINGSREGISTER-R096.json',efficiency:'REGJERING-ASERAL-EFFEKTIVISERING-R790.json',packages:'REGJERING-OMSTILLINGSSAMORDNING-R074.json'}};
export function buildFinalAssessment(d){const q=d.final,m=d.primary.master;return finalAssessment({ledger:buildWorkLedger(d),employment:verifiedEmployment(q.employment,d.ledger.municipal),farm:farmWorkEvidence(q.farm,q.historic,q.bench,q.resources,q.farmPlan),archive:farmArchive(q.archive),external:externalWorkContext(m,d.external.regional,q.mass,q.employment),efficiency:efficiencyPlan(m,q.oldEfficiency,q.efficiency,q.packages)});}
export function farmArchive(r){
 const req=(v,s)=>{if(!v)throw Error(s)};
 req(r.status==='independently-checked-historical-and-regional-farm-work'&&r.source.artifact===16687080430&&r.source.verifiedFiles===16&&r.source.rawComparedCells===188&&r.actual2025WorkMinutes===null&&r.rows.length===188,'Archive boundary');
 const rows=[...r.rows].sort((a,b)=>a.table.localeCompare(b.table)||a.codes.Tid.localeCompare(b.codes.Tid)||a.index-b.index);req(new Set(rows.map(x=>x.table+':'+x.codes.Tid+':'+x.index)).size===188&&rows.every(x=>x.unit.base==='1 000 timar'&&Number.isSafeInteger(x.value)&&x.value>=0&&x.status===null),'Archive cells');
 const canonical=JSON.stringify(rows.map(x=>[x.table,x.codes.Tid,x.index,Object.entries(x.codes).sort(([a],[b])=>a<b?-1:a>b?1:0),x.unit.base,x.unit.decimals,x.value,x.status]));let hash=2166136261;for(let i=0;i<canonical.length;i++)hash=Math.imul(hash^canonical.charCodeAt(i),16777619)>>>0;req(hash===543970799&&canonical.length===20402,'Archive fingerprint');
 const sum=(table,criteria)=>rows.filter(x=>x.table===table&&Object.entries(criteria).every(([k,v])=>x.codes[k]===v)).reduce((s,x)=>s+x.value*1000,0);
 const local=['1999','2010'].map(year=>({year:Number(year),hours:sum('13199',{Region:'4224',Tid:year,ContentsCode:'ArbInnsats'})}));const agder=sum('10271',{Region:'42',Tid:'2023',ContentsCode:'ArbInnsats'}),national=sum('10271',{Region:'0',Tid:'2023',ContentsCode:'ArbInnsats'});
 req(local[0].hours===130000&&local[1].hours===80000&&agder===3138000&&national===81180000,'Published totals');
 return {status:'historical-and-regional-only',local,agder,national,actual2025Hours:null};
}
export function finalAssessment({ledger:l,employment:e,farm:f,archive:a,external:x,efficiency:g}){
 const req=(v,s)=>{if(!v)throw Error(s)},near=(a,b)=>Math.abs(a-b)<1e-6;
 req(l.status==='unresolved-work-ledger'&&l.taskCount===49&&l.componentCount===50&&l.measuredTasks===0&&l.completeTasks===0&&l.heldComponents===11&&l.risks===12&&l.closedRisks===0&&l.fullRequiredHours===null&&l.minimumWorkweek===null&&l.overallFeasibility===null,'R75 boundary');
 req(e.status==='verified-employment-reference-not-actual-hours'&&e.commutingApiVerified===true&&e.actualWorkMinutes===null&&e.municipal.actualPerformedHours===null&&e.qualifiedAvailableHours===null,'R76 boundary');
 req(f.status==='historical-work-and-current-production-references-not-current-work'&&f.current.actualHours===null&&f.seasonalCapacity===null&&a.status==='historical-and-regional-only'&&a.actual2025Hours===null,'R77 boundary');
 req(x.status==='regional-and-trade-context-not-local-attribution'&&x.actualExternalHours===null&&x.actualImportedHours===null&&x.commuterHours===null,'R78 boundary');
 req(g.status==='measurement-plan-not-gains'&&g.hypotheses.length===14&&g.actualSavedMinutes===null&&g.verifiedFreedHours===null,'R79 boundary');
 req(l.frames.length===3&&l.gates.length===8&&l.gates.every(v=>v.status==='unknown'),'Unresolved gates');
 const local=l.totals.local,outside=l.totals.outside,held=local.map((v,i)=>v-l.totals.alternativeLocal[i]);
 req([local,outside,held].every(v=>v.length===3&&v.every(n=>Number.isFinite(n)&&n>=0)),'Scenario totals');
 const frames=l.frames.map((v,i)=>{const weekly=[10,12.5,15][i],capacity=567*52*weekly;req(v.weekly===weekly&&v.capacity===capacity&&v.verifiedSpareHours===null&&v.partialLocalPct.every((p,j)=>near(p,100*local[j]/capacity)),'Frame');return {weekly,participants:567,weeks:52,assumedCapacity:capacity,partialLocalHours:local,partialOutsideHours:outside,heldLocalHours:held,partialLocalPct:local.map(h=>100*h/capacity),arithmeticRemainder:local.map(h=>capacity-h),verifiedSpareHours:null,verifiedRequiredWeeklyHours:null,feasibility:null};});
 const history=[...a.local,{year:2020,hours:f.historic.total}];
 const gates=l.gates.map(v=>({...v,reason:({work:'49 delscenarioer, ingen komplett målt oppgave; kommunale årsverk og historisk jordbruk er ikke utførte timer i 2025.',skills:'Pendling er API-verifisert; kvalifiserte disponible timer er ukjent.',external:'Regionalt leveranseomfang er kjent, men allokerte lokale, nasjonale og utenlandske persontimer mangler.',transition:'14 målehypoteser; ingen verifisert netto gevinst eller overgangstid.'})[v.id]||v.reason}));
 gates.push({id:'season',label:'Sesongarbeid',reason:'Historiske årssummer og regionale utvalg er ikke dokumenterte månedlige arbeidsbehov og kapasiteter.',status:'unknown'});
 return {status:'overall-assessment-undetermined',frames,gates,history,regionalFarm2023:a.agder,nationalFarm2023:a.national,employment:{residents:e.all.Bosatt,workplace:e.all.Arbeidssted,incoming:e.all.Innpendlere,outgoing:e.all.Utpendlere,municipalFte:e.municipal.totalFte},efficiencyHypotheses:g.hypotheses.length,actualSavedMinutes:null,actualWorkMinutes:null,fullRequiredHours:null,verifiedAvailableHours:null,minimumWorkweek:null,overallFeasibility:null};
}
