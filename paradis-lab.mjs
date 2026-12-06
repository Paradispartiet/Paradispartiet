import {scenario} from './paradis-scenario.mjs';
import {calculateEconomy,fields,sectors,parseMillions} from './paradis-economy.mjs';
import {calculateTransition,moneyFields,parseHours} from './paradis-transition.mjs';
import {localAssessment} from './paradis-reality.mjs';
import {calculateBuild,areas} from './paradis-build.mjs';
import {calculateDelivery} from './paradis-delivery.mjs';
import {calculateOperation,shockDefaults} from './paradis-operation.mjs';
import {calculateMarket} from './paradis-market.mjs';
import {national} from './paradis-national-data.mjs';
import {cleanScope} from './paradis-shared.mjs';
const eps=1e-7;
export function snapshot(input,scope){scenario(input);return {input:{...input},scope:cleanScope(scope)};}
export function assessLab(input,scope){
 const physical=scenario(input);
 const rows=Object.fromEntries(sectors.map(([id])=>[id,Object.fromEntries(fields.map(([key])=>[key,parseMillions(scope.economy?.[id]?.[key]??'')]))]));
 const economy=calculateEconomy(rows);
 const transition=calculateTransition(scope.transition.slice(0,scope.duration).map(row=>({...Object.fromEntries(moneyFields.map(([key])=>[key,parseMillions(row[key]??'')])),hoursAvailable:parseHours(row.hoursAvailable??''),hoursRequired:parseHours(row.hoursRequired??''),protection:row.protection===true})));
 const reality=localAssessment(input,scope.reality);
 const build=calculateBuild(input,scope);
 const delivery=calculateDelivery(input,scope);
 const operation=calculateOperation(input,scope.operation);
 const normal=calculateOperation(input,{...scope.operation,shock:{...shockDefaults}});
 const market=calculateMarket(input,scope);
 const gaps=reality.filter(x=>x.gap!==null&&x.gap>eps).length;
 const buildGaps=build.detail.filter(x=>x.gap!==null&&x.gap>eps).length;
 const op=operation.summary;
 const opGap=op&&[op.foodGap,op.energyGap,op.ordinaryGap,op.maintenanceBacklog,op.reserveDaysBelow,op.publicGap].some(x=>x>eps);
 const marketGap=(market.money?.publicGap??0)>0||market.time?.overallocated||(market.time?.directGap??0)>eps||market.comparison&&Object.values(market.comparison).some(x=>Math.abs(x)>eps);
 const checks=[
 {id:'society',version:'V1',name:'Samfunn',href:'paradis-simulator.html',status:'reference',detail:'Ressursbehov er scenario, ikke målt kapasitet.'},
 {id:'economy',version:'V2',name:'Økonomi',href:'paradis-economy.html',status:!economy.totals?'unknown':economy.totals.yearGap>0?'gap':'calculated',detail:economy.complete+' / '+sectors.length+' sektorer utfylt.'},
 {id:'transition',version:'V3',name:'Overgang',href:'paradis-transition.html',status:transition.detail.some(y=>y.debtError||y.cashGap>0||y.labor?.margin<0)?'gap':!transition.totals?'unknown':!transition.readiness||transition.totals.cumulativeCashGap>0?'gap':'calculated',detail:transition.complete+' / '+scope.duration+' år med gyldige økonomifelter; rettigheter og kapasitet må også avklares.'},
 {id:'shared',version:'V4',name:'Felles motor',href:'paradis-simulator.html',status:'reference',detail:'Felles parametere og lokal øktlagring. Budsjett skaleres ikke automatisk.'},
 {id:'reality',version:'V5',name:'Virkelighetsmodell',href:'paradis-reality.html',status:gaps?'gap':reality.some(x=>x.gap===null)?'unknown':'calculated',detail:reality.filter(x=>x.gap!==null).length+' / '+reality.length+' lokale regnskap med underlag; '+gaps+' positive gap. '+national.length+' nasjonale referanser.'},
 {id:'build',version:'V6',name:'Bygging',href:'paradis-build.html',status:buildGaps?'gap':build.ready!==areas.length||!build.commonBoundary||[build.cost,build.hours,build.material].some(x=>x===null)?'unknown':'calculated',detail:build.ready+' / '+areas.length+' kapasitetsregnskap; '+buildGaps+' positive gap.'},
 {id:'delivery',version:'V7',name:'Gjennomføring',href:'paradis-delivery.html',status:delivery.status==='partial'||delivery.status==='cycle'||delivery.uncovered.length?'gap':delivery.status==='complete'?'calculated':'unknown',detail:delivery.scheduled.length+' / '+delivery.projects.length+' identifiserte aktive pakker planlagt; ukjente pakker kan gjenstå.'},
 {id:'operation',version:'V8',name:'Drift og beredskap',href:'paradis-operation.html',status:!op?'unknown':opGap?'gap':'calculated',detail:op?'365 dager beregnet; underskudd og reserveavvik vises.':'Driftsgrunnlag eller stressperiode mangler.'},
 {id:'market',version:'V9',name:'BasicMarked og FriMarked',href:'paradis-market.html',status:market.time?.overallocated||marketGap?'gap':!market.money||!market.time?'unknown':'calculated',detail:'Pengekretsløp og timeregnskap vurderes separat.'}
 ];
 return {checks,physical,economy,transition,reality,build,delivery,operation,normal,market,metrics:[
 ['population','Innbyggere',input.population,'personer'],['hours','Teoretisk samfunnsinnsats',physical.annualHours,'t/år'],['area','Boligrettighetsareal',physical.area,'m²'],['food','Matbehov',physical.foodKcal/1e6,'mill. kcal/år'],['energy','Boligenergi',physical.homeEnergyKwh/1e6,'GWh/år'],['economy','V2 netto merbehov',economy.totals?.yearGap??null,'kr/år'],['transition','V3 akkumulert kontantmerbehov',transition.totals?.cumulativeCashGap??null,'kr'],['build','V6 prosjektutgift',build.cost,'kr'],['delivery','V7 siste planlagte måned',delivery.status==='complete'?delivery.finish:null,'mnd.'],['foodGap','V8 dager med matunderskudd',op?.foodShortageDays??null,'dager'],['energyGap','V8 dager med energiunderskudd',op?.energyShortageDays??null,'dager'],['backlog','V8 vedlikeholdsetterslep',op?.maintenanceBacklog??null,'t'],['market','V9 offentlig finansieringsgap',market.money?.publicGap??null,'kr/år']
 ]};
}
export function stressComparison(assessment){
 const normal=assessment.normal.summary,stress=assessment.operation.summary;
 if(!normal||!stress)return null;
 return ['foodShortageDays','energyShortageDays','reserveDaysBelow','ordinaryGap','maintenanceBacklog','finalStock'].map(key=>({key,normal:normal[key],stress:stress[key],difference:stress[key]-normal[key]}));
}
