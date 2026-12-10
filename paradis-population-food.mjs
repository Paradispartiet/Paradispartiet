import {reconcileDemography} from './paradis-demography-energy.mjs';
import {readEnergyPlan} from './paradis-energy-needs.mjs';
function buildPopulationAllocation(demo,reg,plan={}){
 const blank=issues=>({status:"incomplete",issues,population:demo.population,coveredPopulation:null,excludedInfants:demo.infantCount,dailyMJ:null,periodKcal:null,fullPopulationNeed:null,actualWorkMinutes:null,physicalSupply:null,selfSufficiency:null,localShare:null});
 if(!Number.isSafeInteger(plan.days)||plan.days<1||plan.days>366||![1.4,1.6,1.8].includes(plan.adultPal)||plan.acknowledgeExcludedInfants!==true||plan.acknowledgeNoPregnancyLactationAdjustment!==true)return blank(["Velg aktivitet, periode og bekreft de to avgrensningene"]);
 const candidates=reg.rows.filter(r=>r.scope==="scenario-cohort");
 const counts=Object.fromEntries(candidates.map(r=>[r.id,0]));
 const selected=[];
 for(const cohort of demo.cohorts){
  if(cohort.id==="infants")continue;
  const group=candidates.filter(r=>r.group===cohort.id);
  const adult=/^(women|men)-/.test(cohort.id);
  const match=adult?group.filter(r=>r.pal===plan.adultPal):group;
  if(match.length!==1||!Number.isSafeInteger(cohort.count)||cohort.count<0)throw Error("Ugyldig kohortkobling");
  counts[match[0].id]=cohort.count;
  selected.push({id:cohort.id,count:cohort.count,referenceId:match[0].id,pal:match[0].pal,dailyMJ:Math.round(match[0].value*10)*cohort.count/10});
 }
 const coveredPopulation=demo.population-demo.infantCount;
 if(coveredPopulation<=0||selected.reduce((n,r)=>n+r.count,0)!==coveredPopulation)throw Error("Befolkningsavstemming feilet");
 return {status:"allocation",population:demo.population,coveredPopulation,excludedInfants:demo.infantCount,days:plan.days,adultPal:plan.adultPal,selected,counts,energyScenario:{population:coveredPopulation,days:plan.days,disjointCohorts:true,infantCount:0,counts},pregnancyLactationAdjustment:"not-modelled",fullPopulationNeed:null,actualWorkMinutes:null,physicalSupply:null,selfSufficiency:null,localShare:null};
}
function finishAllocation(allocation,calculated){
 if(calculated.status!=="planning-scenario")throw Error("Energiberegning feilet");
 return {...allocation,status:"partial-population-planning-scenario",dailyMJ:calculated.dailyMJ,periodKcal:calculated.annualKcal,periodMJ:calculated.annualMJ,meanKcalPerPersonDay:calculated.meanKcalPerPersonDay};
}
export function compareEnergyScenario(pop,food,confirmation={}){
 const blank=issues=>({status:"incomplete",issues,scenarioFoodKcal:null,referenceKcal:null,ratioPercent:null,differenceKcal:null,fullPopulationNeed:null,actualWorkMinutes:null,physicalSupply:null,selfSufficiency:null,localShare:null});
 if(pop?.status!=="partial-population-planning-scenario"||food?.status!=="planning-scenario"||confirmation.samePopulationAndPeriod!==true||confirmation.humanEdibleBasket!==true||confirmation.population!==pop.coveredPopulation||confirmation.days!==pop.days||!Number.isFinite(pop.periodKcal)||pop.periodKcal<=0)return blank(["Matmengde og referanse må gjelde samme befolkningsgruppe og tidsrom"]);
 const rows=food.totals?.filter(r=>r.metric==="energy-kcal");
 if(rows?.length!==1||rows[0].unit!=="kcal"||!Number.isFinite(rows[0].value)||rows[0].value<0||rows[0].missingLots?.length!==0||rows[0].flaggedLots?.length!==0)return blank(["Mangler gyldig energiinnhold i matvarescenario"]);
 const kcal=rows[0].value;
 return {status:"illustrative-energy-comparison",issues:[],population:pop.coveredPopulation,days:pop.days,scenarioFoodKcal:kcal,referenceKcal:pop.periodKcal,ratioPercent:kcal/pop.periodKcal*100,differenceKcal:kcal-pop.periodKcal,fullPopulationNeed:null,actualWorkMinutes:null,physicalSupply:null,selfSufficiency:null,localShare:null};
}
export function calculatePopulationFoodReference(demography,energy,plan){const demo=reconcileDemography(demography);const allocation=buildPopulationAllocation(demo,energy,plan);if(allocation.status!=='allocation')return allocation;return finishAllocation(allocation,readEnergyPlan(energy,allocation.energyScenario));}
