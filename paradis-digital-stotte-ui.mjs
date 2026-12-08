import {annualFields,changeFields,compareDigital} from './paradis-digital-stotte.mjs';
const el=id=>document.getElementById(id),fmt=n=>n.toLocaleString('nb-NO',{maximumFractionDigits:2});
const num=id=>{const s=el(id).value.trim();return /^\d+$/.test(s)?Number(s):null;};
for(const [side,fields] of [['before',annualFields],['after',annualFields],['transition',changeFields]])for(const [k,label] of fields){
 const l=document.createElement('label');l.textContent=label;const i=document.createElement('input');i.id='dig-'+side+'-'+k;i.inputMode='numeric';i.maxLength=15;l.append(i);el('dig-'+side).append(l);
}
function render(){
 const p={priceYear:num('dig-priceYear'),...Object.fromEntries(['process','boundary','beforePeriod','afterPeriod','transitionPeriod','source'].map(k=>[k,el('dig-'+k).value])),...Object.fromEntries(['equalScope','rights','privacy','access','disjoint'].map(k=>[k,el('dig-'+k).checked]))};
 for(const [side,fields] of [['before',annualFields],['after',annualFields],['transition',changeFields]])p[side]=Object.fromEntries(fields.map(([k])=>[k,num('dig-'+side+'-'+k)]));
 const x=compareDigital(p),t=x.totals;el('dig-status').textContent=t?'Avstemt regneeksempel – ikke målt gevinst.':'Ufullstendig grunnlag: '+x.issues.join('; ');
 for(const [k,unit,div] of [['staffGain','timer',60],['userGain','timer',60],['totalGain','timer',60],['cashGain','kr',1],['yearStaffGain','timer',60],['yearUserGain','timer',60],['yearTotalGain','timer',60],['yearCashGain','kr',1],['reworkReduction','saker',1]])el('dig-result-'+k).textContent=t?fmt(t[k]/div)+' '+unit:'Ukjent';
 el('dig-warning').textContent=x.warnings?.join(' · ')||'';
}
el('digital-support').addEventListener('input',render);el('digital-support').addEventListener('change',render);render();el('dig-load').textContent='Digitalt arbeidsregnskap klart – ingen forhåndsutfylte tall.';
