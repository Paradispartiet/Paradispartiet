import {calculateSector,fields} from './paradis-economy.mjs';
const text=x=>typeof x==='string'&&x.trim().length>0;
const minutes=['existing','retained','released','added','transition'];
const moneyKeys=fields.map(([key])=>key);
const validMinute=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e10;
const validMoney=(n,signed)=>Number.isSafeInteger(n)&&Math.abs(n)<=1e12&&(signed||n>=0);
const add=(rows,key)=>rows.reduce((s,r)=>s+r[key],0);
export function reconcileTasks(master,plan={}){
 const invalid=[],missing=[],detail=[];
 const tasks=master?.tasks;
 if(!Array.isArray(tasks)||!tasks.length||tasks.length>100||tasks.some(t=>!text(t.id)||!['serviceDelivery','careSeparateAssessment','creditedLearning'].includes(t.accountingType))||new Set(tasks.map(t=>t.id)).size!==tasks.length)throw Error('Ugyldig oppgaveregister');
 const ids=new Set(tasks.map(t=>t.id));
 const records=plan.rows??{};
 if(typeof records!=='object'||Array.isArray(records)||Object.keys(records).some(id=>!ids.has(id)))return {status:'invalid',invalid:['Ukjent oppgave-ID'],missing:[],detail:[],totals:null};
 if(!text(plan.period)||!text(plan.boundary)||!['scenario','observed'].includes(plan.basis))missing.push('Felles periode, grense og datagrunnlag');
 if(!text(plan.source)||plan.disjointVerified!==true||plan.rightsProtected!==true)missing.push('Kilde, kontroll av overlapp og rettighetsvern');
 const workIds=new Set(),costIds=new Set();
 const unique=(values,used,label,id)=>{
  if(!Array.isArray(values)||!values.length||!values.every(text)){missing.push(id+': '+label);return;}
  for(const v of values){if(used.has(v))invalid.push(id+': overlapp '+label+' '+v);used.add(v);}
 };
 for(const task of tasks){
  const id=task.id,r=records[id],before=missing.length+invalid.length;
  if(!r||typeof r!=='object'){missing.push(id+': oppgaveregnskap');detail.push({id,status:'incomplete'});continue;}
  let kind=task.accountingType==='creditedLearning'?'credit':'service';
  if(task.accountingType==='careSeparateAssessment'){
   if(!['service','credit'].includes(r.careKind))missing.push(id+': omsorgsklassifisering');
   else kind=r.careKind;
  }
  if(!text(r.source)||!text(r.period)||!text(r.boundary))missing.push(id+': kilde, periode eller grense');
  else if(r.period!==plan.period||r.boundary!==plan.boundary)invalid.push(id+': ulik periode eller grense');
  unique(r.workComponentIds,workIds,'arbeidskomponenter',id);
  unique(r.costComponentIds,costIds,'kostnadskomponenter',id);
  for(const k of minutes){
   const v=r.work?.[k];if(v==null)missing.push(id+': '+k+' minutter');else if(!validMinute(v))invalid.push(id+': ugyldige '+k+' minutter');
  }
  for(const [k,,signed] of fields){
   const v=r.money?.[k];if(v==null)missing.push(id+': '+k+' kroner');else if(!validMoney(v,signed))invalid.push(id+': ugyldig '+k);
  }
  if(minutes.every(k=>validMinute(r.work?.[k]))&&r.work.retained+r.work.released!==r.work.existing)invalid.push(id+': beholdt + frigjort må avstemme eksisterende');
  if(before!==missing.length+invalid.length){detail.push({id,kind,status:'incomplete'});continue;}
  const {existing,retained,released,added,transition}=r.work;
  const money=calculateSector(r.money);
  detail.push({id,kind,status:'complete',existing,retained,released,added,transition,ordinary:retained+added,netOrdinary:added-released,netYear:added-released+transition,money:{...money},baselineNok:r.money.baseline});
 }
 const completed=detail.filter(x=>x.status==='complete').length;
 if(completed===tasks.length){
  if(plan.baselineControlNok==null||!text(plan.baselineControlSource))missing.push('Uavhengig kontrollsum for eksisterende kostnad i samme grense');
  else if(!Number.isSafeInteger(plan.baselineControlNok)||plan.baselineControlNok<0||plan.baselineControlNok!==add(detail,'baselineNok'))invalid.push('Eksisterende kostnad avviker fra kontrollsummen');
 }
 if(missing.length||invalid.length)return {status:invalid.length?'invalid':'incomplete',missing,invalid,completed,total:tasks.length,detail,totals:null};
 const sumWork=kind=>Object.fromEntries(['existing','retained','released','added','transition','ordinary','netOrdinary','netYear'].map(k=>[k,add(detail.filter(r=>r.kind===kind),k)]));
 const money=Object.fromEntries(['operatingChange','steadyOperatingChange','annualGap','investmentGap','yearGap'].map(k=>[k,add(detail.map(r=>r.money),k)]));
 return {status:'reconciled',basis:plan.basis,completed,total:tasks.length,missing,invalid,detail,totals:{serviceMinutes:sumWork('service'),creditMinutes:sumWork('credit'),money,availableWorkMinutes:null,baselineNok:plan.baselineControlNok},limitations:'Avstemt regnegrunnlag, ikke verifisert gjennomførbarhet, ledige timer eller finansiering. Uavhengige komponent-ID-er og bekreftelser er nødvendige, men ikke bevis for faktisk avgrensning.'};
}
