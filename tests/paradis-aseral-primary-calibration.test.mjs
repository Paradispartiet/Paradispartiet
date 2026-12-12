import {readFileSync} from 'node:fs';
import * as a from '../paradis-aseral-primary-calibration.mjs';
const d=Object.fromEntries(Object.entries(a.registers).map(([k,p])=>[k,JSON.parse(readFileSync(new URL('../docs/'+p,import.meta.url),'utf8'))]));
function sourceTests(a,reg,manual){let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++},e=a.readPrimaryCalibration(reg,manual),near=(a,b)=>Math.abs(a-b)<1e-6;
ok(e.rates.length===23,'23');ok(e.manualCheckedCells===42&&e.differences.length===0,'42 matches');ok(e.housing.length===21&&e.totals.completed===7,'7');ok(e.totals.completedM2===1262&&e.totals.permits===5&&e.totals.permitM2===1475,'area');ok(near(e.meanM2,1262/7),'mean');ok(near(e.rates.find(x=>x.id==='careKindergarten').employeeRate,468900/323.2),'employee');ok(near(e.rates.find(x=>x.id==='careKindergarten').allRate,470000/323.8),'all');ok(e.actualLocalWorkMinutes===null,'not local');let bad=JSON.parse(JSON.stringify(reg));bad.rows[0].codes.Tid='2024';let fail=false;try{a.readPrimaryCalibration(bad,manual)}catch{fail=true}ok(fail,'year');bad=JSON.parse(JSON.stringify(manual));bad.rows[0].fteThousands++;ok(a.readPrimaryCalibration(reg,bad).differences.length===1,'discrepancy');return n;}
const n=sourceTests(a,d.primary,d.manual),r=a.calibratePrimary(d).scenario;
if(r.substitutions[0].after[1]!==1262*12||Math.abs(r.substitutions[1].after[1]-10*468900/323.2)>1e-6||r.completeTasks!==0||r.trial.total.some(x=>x!==null)||r.trial.details.length!==50)throw Error('Integrated substitutions');
console.log('R65: '+n+' source checks plus integrated substitution checks passed');
