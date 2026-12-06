import {scenario} from './paradis-scenario.mjs';
import {parseQuantity} from './paradis-reality.mjs';
export const groups=[['health','Helse og omsorg'],['technical','Teknisk drift og vedlikehold'],['other','Øvrig tjenestearbeid']];
export const sections=[
 ['food','Mat og BasicMarked',[['production','Lokal mattilførsel (kcal/dag)'],['imports','Ekstern mattilførsel (kcal/dag)'],['loss','Tap av ny tilførsel (%)'],['initial','Startlager (kcal)'],['capacity','Lagerkapasitet (kcal)'],['reserveDays','Ønsket reserve (dager)']]],
 ['energy','Boligenergi',[['production','Lokal leverbar energi (kWh/dag)'],['imports','Ekstern leverbar energi (kWh/dag)']]],
 ...groups.map(([id,name])=>[id,name,[['available','Netto tilgjengelige timer/dag før scenariofravær'],['required','Nødvendige ordinære timer/dag'],['maintenance','Nødvendige vedlikeholds-/fornyelsestimer/dag']]]),
 ['finance','Offentlig driftsregnskap',[['basic','BasicMarked-utgifter (kr/dag)'],['other','Øvrige offentlige driftsutgifter (kr/dag)'],['maintenance','Vedlikeholdsutgifter, ikke inkludert ovenfor (kr/dag)'],['tax','Skatte- og avgiftsinntekter inkl. FriMarked (kr/dag)'],['revenue','Øvrige ordinære inntekter (kr/dag)']]]
];
export const shockFields=[['start','Første dag med svikt'],['duration','Varighet (dager)'],['imports','Reduksjon ekstern tilførsel (%)'],['absence','Reduksjon netto fagkapasitet (%)'],['demand','Økning mat-/energibehov (%)']];
export const shockDefaults={start:'1',duration:'0',imports:'0',absence:'0',demand:'0'};
const valid=n=>Number.isFinite(n)&&n>=0;
const q=s=>parseQuantity(s??'');
const percent=n=>valid(n)&&n<=100;
const eps=1e-7;
export function calculateOperation(input,plan={}){
 const base=scenario(input),shock=Object.fromEntries(shockFields.map(([k])=>[k,q((plan.shock??shockDefaults)[k]??'')]));
 const problems=[],data={};
 if(!Number.isInteger(shock.start)||shock.start<1||shock.start>365||!Number.isInteger(shock.duration)||shock.duration<0||shock.start+shock.duration>366||!['imports','absence','demand'].every(k=>percent(shock[k])))problems.push('Ugyldig stressperiode eller prosentverdi.');
 if(!plan.boundary?.trim()||plan.confirmed!==true)problems.push('Felles geografi, prisår, periode og ikke-overlappende regnskapsgrenser må avklares.');
 for(const [id,name,fields] of sections){
  const row=plan.rows?.[id]??{},v=Object.fromEntries(fields.map(([k])=>[k,q(row[k])]));
  if(!Object.values(v).every(valid)||!row.source?.trim()){problems.push(name+': mangler gyldige tall eller kilde.');continue;}
  if(id==='food'&&(!percent(v.loss)||v.initial>v.capacity||v.reserveDays>365)){problems.push(name+': ugyldig tap, startlager eller reserve.');continue;}
  data[id]=v;
 }
 const reference={food:base.foodKcal/365,energy:base.homeEnergyKwh/365,hours:base.annualHours};
 if(problems.length)return {status:'invalid',problems,reference,days:[],summary:null};
 const food=data.food,energy=data.energy;
 let stock=food.initial,backlogs=Object.fromEntries(groups.map(([id])=>[id,0]));
 const days=[];
 for(let day=1;day<=365;day++){
  const stress=day>=shock.start&&day<shock.start+shock.duration;
  const importsFactor=stress?1-shock.imports/100:1,absence=stress?1-shock.absence/100:1,demandFactor=stress?1+shock.demand/100:1;
  const foodNeed=reference.food*demandFactor,energyNeed=reference.energy*demandFactor;
  const gross=food.production+food.imports*importsFactor,loss=gross*food.loss/100,usable=gross-loss;
  const served=Math.min(foodNeed,stock+usable),after=stock+usable-served,overflow=Math.max(0,after-food.capacity);
  stock=Math.max(0,after-overflow);
  const energySupply=energy.production+energy.imports*importsFactor;
  const labor=groups.map(([id,name])=>{
   const v=data[id],available=v.available*absence,ordinary=Math.min(v.required,available),ordinaryGap=v.required-ordinary;
   const maintenance=Math.min(backlogs[id]+v.maintenance,Math.max(0,available-ordinary));
   backlogs[id]=Math.max(0,backlogs[id]+v.maintenance-maintenance);
   return {id,name,available,ordinaryGap,maintenance,backlog:backlogs[id]};
  });
  days.push({day,stress,foodNeed,foodServed:served,foodGap:foodNeed-served,foodLoss:loss,overflow,stock,reserveGap:Math.max(0,reference.food*food.reserveDays-stock),energyNeed,energyGap:Math.max(0,energyNeed-energySupply),labor});
 }
 const sum=fn=>days.reduce((s,d)=>s+fn(d),0);
 const fin=data.finance,expenses=(fin.basic+fin.other+fin.maintenance)*365,income=(fin.tax+fin.revenue)*365;
 const summary={foodGap:sum(d=>d.foodGap),foodShortageDays:days.filter(d=>d.foodGap>eps).length,reserveDaysBelow:days.filter(d=>d.reserveGap>eps).length,finalStock:stock,foodLoss:sum(d=>d.foodLoss),overflow:sum(d=>d.overflow),energyGap:sum(d=>d.energyGap),energyShortageDays:days.filter(d=>d.energyGap>eps).length,ordinaryGap:sum(d=>d.labor.reduce((s,l)=>s+l.ordinaryGap,0)),maintenanceBacklog:Object.values(backlogs).reduce((s,n)=>s+n,0),expenses,income,publicGap:expenses-income,firstFoodShortage:days.find(d=>d.foodGap>eps)?.day??null};
 return {status:'complete',problems,reference,days,summary};
}
