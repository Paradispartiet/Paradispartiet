import {scenario} from './paradis-scenario.mjs';
import {parseQuantity} from './paradis-reality.mjs';
import {calculateOperation} from './paradis-operation.mjs';
export const actors=[['public','Offentlig sektor / BasicMarked'],['households','Husholdninger'],['firms','FriMarked / bedrifter'],['foreign','Utenlandske aktører']];
export const flows=[
 ['basicWages','BasicMarked: lønn til husholdninger','public','households'],
 ['basicPurchases','BasicMarked: kjøp fra bedrifter','public','firms'],
 ['basicImports','BasicMarked: direkte import','public','foreign'],
 ['otherWages','Øvrig offentlig lønn','public','households'],
 ['otherPurchases','Øvrige offentlige kjøp fra bedrifter','public','firms'],
 ['otherImports','Øvrig offentlig import','public','foreign'],
 ['transfers','Offentlige pengeytelser','public','households'],
 ['wages','FriMarked: lønn','firms','households'],
 ['profits','Utbetalt overskudd til husholdninger','firms','households'],
 ['consumption','Husholdningenes innenlandske markedskjøp','households','firms'],
 ['householdImports','Husholdningenes direkte import','households','foreign'],
 ['firmImports','Bedriftenes import','firms','foreign'],
 ['exports','Bedriftenes eksport','foreign','firms'],
 ['householdTax','Husholdningenes skatter og avgifter','households','public'],
 ['firmTax','Bedriftenes skatter og avgifter','firms','public'],
 ['externalPublicRevenue','Ordinære offentlige inntekter fra utlandet','foreign','public'],
 ['externalHouseholdRevenue','Ordinære husholdningsinntekter fra utlandet','foreign','households']
];
export const timeFields=[
 ['available','Samlet disponibel tid til disse aktivitetene (t/år)'],
 ['basicService','Direkte BasicMarked-innsats (t/år)'],
 ['otherPublic','Øvrig offentlig tjenestearbeid (t/år)'],
 ['freeWork','FriMarked-arbeid (t/år)'],
 ['care','Godskrevet omsorg utenfor direkte tjenestetimer (t/år)'],
 ['learning','Godskrevet opplæring utenfor direkte tjenestetimer (t/år)'],
 ['basicNeed','Nødvendig direkte BasicMarked-innsats (t/år)']
];
const q=v=>parseQuantity(v??'');
const valid=n=>Number.isFinite(n)&&n>=0;
export function calculateMarket(input,scope){
 const ref=scenario(input),plan=scope.market??{},problems=[];
 const annual=Object.fromEntries(flows.map(([k])=>[k,q(plan.money?.[k])]));
 const t=Object.fromEntries(timeFields.map(([k])=>[k,q(plan.time?.[k])]));
 const boundary=Boolean(plan.boundary?.trim()&&plan.moneySource?.trim()&&plan.timeSource?.trim()&&plan.confirmed===true);
 const moneyValid=boundary&&Object.values(annual).every(valid);
 const timeValid=boundary&&Object.values(t).every(valid);
 if(!boundary)problems.push('Felles avgrensning, underlag og bekreftelse på ikke-overlappende poster mangler.');
 if(!Object.values(annual).every(valid))problems.push('Pengekretsløpet har ukjente eller ugyldige poster.');
 if(!Object.values(t).every(valid))problems.push('Timeregnskapet har ukjente eller ugyldige poster.');
 let money=null,time=null,comparison=null;
 if(moneyValid){
  const balances=Object.fromEntries(actors.map(([id])=>[id,{in:0,out:0,balance:0}]));
  // Inndata i millioner kr, maksimalt tre desimaler. Avstem i hele kroner.
  const nok=Object.fromEntries(Object.entries(annual).map(([k,v])=>[k,Math.round(v*1e6)]));
  if(Object.values(nok).some(v=>!Number.isSafeInteger(v)||v>1e13)){problems.push('Pengebeløp overstiger beregningsgrensen.');}
  else{
   for(const [k,,from,to] of flows){balances[from].out+=nok[k];balances[to].in+=nok[k];}
   for(const a of Object.values(balances))a.balance=a.in-a.out;
   const basic=nok.basicWages+nok.basicPurchases+nok.basicImports;
   const imports=nok.basicImports+nok.otherImports+nok.householdImports+nok.firmImports;
   money={balances,basic,imports,exports:nok.exports,tradeBalance:nok.exports-imports,tax:nok.householdTax+nok.firmTax,publicGap:-balances.public.balance,closure:Object.values(balances).reduce((s,a)=>s+a.balance,0)};
  }
 }
 if(timeValid){
  const allocated=t.basicService+t.otherPublic+t.freeWork+t.care+t.learning;
  time={allocated,available:t.available,remaining:t.available-allocated,credited:t.basicService+t.care+t.learning,directGap:t.basicNeed-t.basicService,overallocated:allocated>t.available,theoretical:ref.annualHours};
  if(time.overallocated)problems.push('Fordelt tid overstiger oppgitt samlet disponibel tid.');
 }
 const op=calculateOperation(input,scope.operation);
 if(money&&op.summary&&plan.boundary?.trim()===scope.operation?.boundary?.trim()&&plan.compareOperation===true){
  comparison={basicDifference:money.basic-Math.round(q(scope.operation.rows.finance.basic)*365),publicGapDifference:money.publicGap-op.summary.publicGap};
 }
 return {money,time,comparison,problems,theoreticalHours:ref.annualHours};
}
