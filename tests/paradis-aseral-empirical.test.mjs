import {readFileSync} from 'node:fs';
import * as a from '../paradis-aseral-empirical.mjs';
const d=Object.fromEntries(Object.entries(a.empiricalRegisters).map(([k,p])=>[k,JSON.parse(readFileSync(new URL('../docs/'+p,import.meta.url),'utf8'))]));
function regression(a,d){
 let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++},r=a.empiricalSociety(d);
 ok(r.population===915,'population');ok(r.power.consumptionKWh===27776976.463,'annual');ok(r.power.months.length===12,'months');ok(r.power.maxMonth.month===1,'max');ok(r.power.minMonth.month===7,'min');ok(r.power.maxMonth.kWh===3897045.008,'max amount');ok(r.power.minMonth.kWh===1238847.196,'min amount');ok(r.power.actualPeakKW===null&&r.power.actualGenerationKWh===null,'not power or production');
 ok(r.food.milkLiters===860496,'milk');ok(r.food.slaughterKg===161111.7,'slaughter');ok(r.food.woolKg===12050.7,'wool');ok(r.food.goatMilkLiters===null,'unknown');ok(r.food.arableDaa===0&&r.food.meadowDaa===9749,'land');ok(r.food.actualEdibleLocalKcal===null,'not edible supply');
 ok(r.labor.historicHours===78000,'historic');ok(r.labor.byCategory.Brukarar===63000,'operators');ok(r.labor.byCategory.Familie===12000,'family');ok(r.labor.byCategory.AnnaHjelp===4000,'other');ok(r.labor.componentHours===79000&&r.labor.roundingDifferenceHours===1000,'rounding');ok(r.labor.actual2025WorkHours===null,'not current');
 ok(r.balances.every(b=>b.status==='unresolved'),'unknown balances');ok(r.balances[0].knownOutgoing===27776976.463,'known use');ok(r.balances[0].difference===null,'no false gap');ok(r.missingFlows===14,'missing streams');ok(r.overallFeasibility===null&&r.actualSelfSufficiency===null,'not proven');
 const rec=(value,unit='kWh',extra={})=>({value,unit,year:2025,region:'4224',basis:'verified-local-observation',source:'Synthetic test',boundary:'test',...extra});
 const p={generation:rec(100),imports:rec(10),exports:rec(20),netLoss:rec(5),ownUse:rec(5),meteredUse:rec(80)};
 ok(a.checkEmpiricalFlow('power',p).difference===0,'flow');ok(a.checkEmpiricalFlow('power',{...p,exports:rec(21)}).status==='gap','negative');ok(a.checkEmpiricalFlow('power',{...p,exports:null}).status==='unresolved','null');
 for(const extra of [{region:'42'},{year:2020},{basis:'reference'},{unit:'GWh'},{boundary:'other'}]){let fail=false;try{a.checkEmpiricalFlow('power',{...p,exports:rec(20,'kWh',extra)})}catch{fail=true}ok(fail,'reject scope');}
 ok(a.checkEmpiricalFlow('labor',{available:rec(100,'hours'),required:rec(101,'hours')}).status==='gap','labor shortage');ok(a.checkEmpiricalFlow('labor',{available:rec(100,'hours'),required:rec(50,'hours')}).status==='observed-margin','labor margin');return n;
}
console.log('R27–30: '+regression(a,d)+' kontroller bestått');
