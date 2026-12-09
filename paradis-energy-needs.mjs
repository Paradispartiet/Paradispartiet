// R11.6: energy planning, never an observed need or a supply estimate.
export function readEnergyPlan(reg,scenario={}) {
 const fail=(issues)=>({status:"incomplete",issues,annualMJ:null,annualKcal:null,dailyMJ:null,meanKcalPerPersonDay:null,physicalSupply:null,selfSufficiency:null,actualWorkMinutes:null,localShare:null});
 const keys=["actualWorkMinutes","localShare","physicalSupply","selfSufficiency"];
 const exact=reg?.version===1&&reg.scope==="population-energy-planning-not-intake"&&reg.rows?.length===47&&new Set(reg.rows.map(r=>r.id)).size===47&&keys.every(k=>reg[k]===null)&&reg.rows.every(r=>Number.isFinite(r.value)&&r.value>0&&keys.every(k=>r[k]===null));
 if(!exact)throw Error("Ugyldig energiregister");
 const candidates=reg.rows.filter(r=>r.scope==="scenario-cohort");
 if(candidates.length!==43||candidates.some(r=>r.unit!=="MJ/person/day"||![2,4].includes(r.table)))throw Error("Ugyldige grupper");
 const issues=[];
 if(!Number.isSafeInteger(scenario.population)||scenario.population<=0||scenario.population>1e8)issues.push("Angi total scenario-befolkning");
 if(!Number.isSafeInteger(scenario.days)||scenario.days<1||scenario.days>366)issues.push("Angi antall dager");
 if(scenario.disjointCohorts!==true)issues.push("Bekreft gjensidig utelukkende grupper, inkludert graviditet og amming");
 if(scenario.infantCount!==0)issues.push("Barn under ett år krever eget dokumentert behovsgrunnlag; kan ikke utelates");
 const counts=scenario.counts??{};
 if(Object.keys(counts).length!==43||candidates.some(r=>!Number.isSafeInteger(counts[r.id])||counts[r.id]<0||counts[r.id]>1e8))issues.push("Alle 43 gruppe-/aktivitetsfelt må angis eksplisitt");
 if(!issues.length&&candidates.reduce((s,r)=>s+counts[r.id],0)!==scenario.population)issues.push("Gruppefordeling må avstemmes mot befolkningen");
 if(issues.length)return fail(issues);
 const dailyMJ=candidates.reduce((s,r)=>s+Math.round(r.value*10)*counts[r.id],0)/10;
 const annualMJ=dailyMJ*scenario.days,annualKcal=annualMJ*1000/4.184;
 return {status:"planning-scenario",issues:[],dailyMJ,annualMJ,annualKcal,meanKcalPerPersonDay:dailyMJ*1000/4.184/scenario.population,physicalSupply:null,selfSufficiency:null,actualWorkMinutes:null,localShare:null};
}
