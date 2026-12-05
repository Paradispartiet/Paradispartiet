import {areas,calculateBuild} from './paradis-build.mjs';
import {parseQuantity} from './paradis-reality.mjs';
export const resources=[['cost','Finansielt utgiftsrom','kr'],['material','Materialleveranse','tonn'],['construction','Byggfag','t'],['technical','Tekniske fag','t'],['other','Øvrig prosjektarbeid','t']];
export const skills=resources.slice(2).map(x=>x[0]);
const valid=n=>Number.isFinite(n)&&n>=0;
const q=s=>parseQuantity(s??'');
const tol=n=>Math.max(1e-7,Math.abs(n)*1e-10);
export function projectInputs(input,scope){
 const build=calculateBuild(input,scope),plan=scope.delivery??{},rows=plan.projects??{};
 const problems=[];
 if(build.ready!==areas.length||!build.commonBoundary||[build.cost,build.hours,build.material].some(x=>x===null))problems.push('V6 må ha fullstendig kapasitet, felles avgrensning og innsatsfaktorer.');
 const projects=[];
 for(const item of build.detail){
  if(item.gap===null)continue;
  const active=item.loss>0||Object.values(item.amounts).some(x=>x>0);
  if(!active)continue;
  const row=rows[item.id]??{},duration=q(row.duration),split=Object.fromEntries(skills.map(k=>[k,q(row[k])]));
  const deps=Array.isArray(row.dependencies)?row.dependencies:[];
  if(!Number.isInteger(duration)||duration<1||duration>120)problems.push(item.name+': varighet må være 1–120 hele måneder.');
  if(!skills.every(k=>valid(split[k]))||!valid(item.hours)||Math.abs(skills.reduce((s,k)=>s+split[k],0)-item.hours)>tol(item.hours))problems.push(item.name+': fagtimer må summeres til V6s prosjekttimer.');
  if(!row.source?.trim())problems.push(item.name+': kilde eller begrunnelse for varighet og kompetanse mangler.');
  projects.push({id:item.id,name:item.name,duration,deps,resources:{cost:item.cost,material:item.material,...split}});
 }
 const caps=Object.fromEntries(resources.map(([id])=>[id,q(plan.caps?.[id])]));
 if(!resources.every(([id])=>valid(caps[id])))problems.push('Oppgi alle fem månedlige kapasitetsgrenser, også eksplisitte nuller.');
 if(!plan.boundary?.trim()||plan.boundary.trim()!==scope.build?.housing?.period?.trim()||plan.confirmed!==true)problems.push('Bruk identisk felles prisår, geografi og analyseperiode som V6, og bekreft at kapasitet er netto etter ordinær drift og ikke overlapper.');
 return {projects,caps,problems,build,uncovered:build.detail.filter(x=>x.gap!==null&&x.gap>0).map(x=>x.name)};
}
export function scheduleProjects(projects,caps,horizon=120){
 const problems=[],ids=new Set(projects.map(p=>p.id));
 if(ids.size!==projects.length)problems.push('Duplikat prosjekt-ID.');
 if(!Number.isInteger(horizon)||horizon<1||horizon>120)problems.push('Ugyldig planhorisont.');
 if(!resources.every(([k])=>valid(caps?.[k])))problems.push('Ukjent eller ugyldig kapasitetsgrense.');
 for(const p of projects){
  if(!Number.isInteger(p.duration)||p.duration<1||p.duration>120)problems.push(p.id+': ugyldig varighet.');
  if(!Array.isArray(p.deps)||new Set(p.deps).size!==p.deps.length||p.deps.some(d=>!ids.has(d)||d===p.id))problems.push(p.id+': ugyldig avhengighet (inkludert inaktiv pakke).');
  if(!resources.every(([k])=>valid(p.resources?.[k])))problems.push(p.id+': ukjent eller ugyldig ressursbehov.');
 }
 if(problems.length)return {status:'invalid',problems,scheduled:[],months:[],blocked:[]};
 const pending=[...projects],ordered=[];
 while(pending.length){const i=pending.findIndex(p=>p.deps.every(d=>ordered.some(x=>x.id===d)));if(i<0)return {status:'cycle',problems:['Sirkulære prosjektavhengigheter.'],scheduled:[],months:[],blocked:pending.map(p=>({id:p.id,reason:'Avhengighetssyklus eller følge av den.'}))};ordered.push(pending.splice(i,1)[0]);}
 const months=Array.from({length:horizon},(_,i)=>({month:i+1,active:[],used:Object.fromEntries(resources.map(([k])=>[k,0]))}));
 const scheduled=[],blocked=[];
 for(const p of ordered){
  if(p.deps.some(d=>!scheduled.some(x=>x.id===d))){blocked.push({id:p.id,reason:'Forutgående prosjekt er ikke planlagt.'});continue;}
  const rates=Object.fromEntries(resources.map(([k])=>[k,p.resources[k]/p.duration]));
  const impossible=resources.filter(([k])=>rates[k]>caps[k]+tol(caps[k])).map(([,name])=>name);
  if(impossible.length){blocked.push({id:p.id,reason:'Månedlig grense: '+impossible.join(', ')});continue;}
  const first=Math.max(0,...p.deps.map(d=>scheduled.find(x=>x.id===d).end));
  let start=-1;
  for(let i=first;i+p.duration<=horizon;i++){
   if(months.slice(i,i+p.duration).every(m=>resources.every(([k])=>m.used[k]+rates[k]<=caps[k]+tol(caps[k])))){start=i;break;}
  }
  if(start<0){blocked.push({id:p.id,reason:'Ingen sammenhengende plass innen planhorisonten.'});continue;}
  const end=start+p.duration;
  scheduled.push({id:p.id,name:p.name,start:start+1,end,dependencyStart:first+1,delay:start-first,duration:p.duration});
  for(let i=start;i<end;i++){months[i].active.push(p.id);for(const [k] of resources)months[i].used[k]+=rates[k];}
 }
 const finish=Math.max(0,...scheduled.map(p=>p.end));
 return {status:blocked.length?'partial':'complete',problems:[],scheduled,blocked,months:months.slice(0,finish),finish,peakParallel:Math.max(0,...months.map(m=>m.active.length))};
}
export function calculateDelivery(input,scope){
 const base=projectInputs(input,scope);
 if(base.problems.length)return {...base,status:'invalid',scheduled:[],blocked:[],months:[]};
 return {...base,...scheduleProjects(base.projects,base.caps)};
}
