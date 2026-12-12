import {readFileSync} from 'node:fs';
import * as a from '../paradis-work-range.mjs';
const j=p=>JSON.parse(readFileSync(new URL('../docs/'+p,import.meta.url),'utf8'));
const d={home:j('REGJERING-HJEMMETJENESTEFAKTOR-R470.json'),imported:j('REGJERING-ASERAL-TJENESTEUTTREKK-R410.json'),factors:j('REGJERING-TIDSFAKTORER-R410.json'),school:j('REGJERING-ASERAL-TJENESTEREFERANSER-R092.json'),gp:j('REGJERING-ASERAL-EMPIRISKE-REFERANSER-R101.json'),care:j('REGJERING-ASERAL-TJENESTEOMFANG-R094.json'),milk:j('REGJERING-ARBEIDSFAKTORER-R450.json')};
function regression(a,m,d){
 let n=0;const ok=(v,s)=>{if(!v)throw Error(s);n++},close=(v,w)=>Math.abs(v-w)<1e-6;
 const options=a.referenceOptions(d);ok(options.length===5,'options');ok(options[0].quantity[0]===9572,'care');ok(options[3].quantity[0]===2941&&options[3].factor===null,'meal days');ok(options[4].quantity===null,'milk quantity not assumed');
 const p=()=>({basis:'scenario',period:'2025',region:'4224',population:915,participantsPct:62,hoursPerWeek:12.5,weeks:52,boundary:'Synthetic',serviceSpec:'Synthetic',disjointTime:true,sameService:true,completeBoundary:true,tasks:m.tasks.map(t=>({taskId:t.id,mode:'unknown',components:[]}))});
 const adopt=(p,op,mode='partial')=>{const t=p.tasks.find(t=>t.taskId===op.taskId);t.mode=mode;t.completenessEvidence='Synthetic test';t.components.push({...op,extra:[0,0,0],location:'local',purpose:'base'});};
 let x=p();adopt(x,options[0]);let r=a.calculateRangeWork(m,x);ok(r.status==='partial-range-scenario','partial');ok(r.total.every(v=>v===null),'unknown total');ok(close(r.known[0],9572)&&close(r.known[1],9572/.6)&&close(r.known[2],19144),'share inversion');ok(r.completeTasks===0,'partial not complete');ok(r.frame.every(v=>v.status==='unresolved'),'frame unknown');ok(r.frame[0].capacity===294840,'capacity');ok(r.overallFeasibility===null,'not feasible');
 adopt(x,options[1]);r=a.calculateRangeWork(m,x);ok(close(r.known[1],9572/.6+664.02),'additive local');x=p();adopt(x,options[3]);r=a.calculateRangeWork(m,x);ok(r.details[0].hours===null&&r.known[0]===0,'missing factor');
 x=p();adopt(x,options[0]);x.tasks.find(t=>t.taskId==='HEL-03').components[0].extra=null;ok(a.calculateRangeWork(m,x).details[0].hours===null,'unknown extra');
 x=p();adopt(x,options[0]);adopt(x,{...options[0],id:'duplicate'});ok(a.calculateRangeWork(m,x).status==='incomplete','overlap');
 x=p();adopt(x,{...options[0],factor:[0,60,100]});ok(a.calculateRangeWork(m,x).status==='incomplete','zero share');
 x=p();adopt(x,{...options[1],quantity:[3,2,1]});ok(a.calculateRangeWork(m,x).status==='incomplete','reversed');
 x=p();for(const t of x.tasks){t.mode='zero';t.zeroReason='Synthetic only';}adopt(x,{...options[1],quantity:[100,100,100],factor:[60,60,60]},'complete');r=a.calculateRangeWork(m,x);ok(r.completeTasks===49&&r.total[1]===100,'complete');ok(r.frame.every(v=>v.status==='aggregate-hours-fit-only'),'not feasibility');
 x=p();adopt(x,{...options[1],quantity:[400000,400000,400000],factor:[60,60,60]});r=a.calculateRangeWork(m,x);ok(r.frame[0].status==='low-case-gap','partial gap');ok(r.frame[10].status==='unresolved','higher unknown');
 x=p();adopt(x,{...options[1],quantity:[100,100,100],factor:[60,60,60]},'complete');x.tasks.find(t=>t.taskId==='HEL-01').completenessEvidence='';ok(a.calculateRangeWork(m,x).status==='incomplete','complete basis');
 x=p();adopt(x,options[1]);x.tasks.find(t=>t.taskId==='HEL-01').components[0].location='outside';r=a.calculateRangeWork(m,x);ok(r.known[1]===0,'outside not local');
 ok(Object.keys(a.recipes).length===21,'sector templates');ok(r.actualWorkMinutes===null,'actual');return n;
}
console.log('R46–50: '+regression(a,j('REGJERING-OPPGAVEREGISTER-1000.json'),d)+' kontroller bestått');
