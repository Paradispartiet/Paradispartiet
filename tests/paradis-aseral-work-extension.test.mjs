import {readFileSync} from 'node:fs';
import {extendAseralTrial,extendedRegisters} from '../paradis-aseral-work-extension.mjs';
const d=Object.fromEntries(Object.entries(extendedRegisters).map(([k,p])=>[k,JSON.parse(readFileSync(new URL('../docs/'+p,import.meta.url),'utf8'))]));
function regression(run,d){
 let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++},r=run(d),near=(a,b)=>Math.abs(a-b)<1e-6,by=id=>r.additions.find(x=>x.id===id);
 ok(r.calculatedTasks===8,'8 tasks');ok(r.additions.length===5,'5 components');ok(r.taskRows.length===49,'49');ok(r.taskRows.filter(x=>x.componentHours===null).length===41,'41');ok(r.completeTasks===0&&r.measuredTasks===0,'none complete');
 ok(by('practical-assistance').quantity[0]===8625,'care');ok(near(by('practical-assistance').hours[1],8625/.8),'share');ok(near(by('practical-assistance').hours[2],8625/.6),'high');ok(by('kindergarten-basic').hours[1]===17000,'staff');ok(near(by('school-cleaning').hours[1],3610*.75*190/270),'cleaning');ok(by('library-open').hours[1]===1152,'library');ok(near(by('meal-preparation').hours[1],2941*20/60),'meals');ok(r.opening.kindergartenWeekly===48.75&&r.opening.libraryWeekly===24,'opening');ok(r.opening.kindergartenActualOpenHours===null,'not actual');ok(r.fire.includedInLocalTotal===false&&near(r.fire.illustrativeHours[1],.74*.915*1700),'fire separate');
 for(let i=0;i<3;i++)ok(near(r.known[i],r.previousKnown[i]+r.additions.reduce((s,c)=>s+c.hours[i],0)),'subtotal');
 ok(r.trial.total.every(x=>x===null)&&r.trial.frame.every(x=>x.status==='unresolved'),'unknown');ok(r.overallFeasibility===null&&r.actualWorkMinutes===null,'not measured');
 const bad=JSON.parse(JSON.stringify(d));bad.opening.library.days[0]=6;let fail=false;try{run(bad)}catch{fail=true}ok(fail,'schedule revision');return n;
}
console.log('R56: '+regression(extendAseralTrial,d)+' kontroller bestått');
