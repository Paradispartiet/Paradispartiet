import {productFields,compareProducts} from './paradis-produktlevetid.mjs';
const el=id=>document.getElementById(id),fmt=n=>n.toLocaleString('nb-NO',{maximumFractionDigits:3});
const num=id=>{const s=el(id).value.trim();return /^\d+$/.test(s)?Number(s):null;};
for(const side of ['before','after'])for(const [k,label] of productFields){const l=document.createElement('label');l.textContent=label;const i=document.createElement('input');i.id='prod-'+side+'-'+k;i.inputMode='numeric';i.maxLength=10;l.append(i);el('prod-'+side).append(l);}
function render(){
 const p={years:num('prod-years'),units:num('prod-units'),priceYear:num('prod-priceYear'),...Object.fromEntries(['function','material','boundary','source'].map(k=>[k,el('prod-'+k).value])),...Object.fromEntries(['equalService','safe','disjoint'].map(k=>[k,el('prod-'+k).checked]))};
 for(const side of ['before','after'])p[side]=Object.fromEntries(productFields.map(([k])=>[k,num('prod-'+side+'-'+k)]));
 const x=compareProducts(p);el('prod-status').textContent=x.totals?'Avstemt regneeksempel – ikke målt gevinst.':'Ufullstendig: '+x.issues.join('; ');
 for(const [k,unit,div] of [['purchases','enheter',1],['cash','kr',1],['minutes','timer',60],['energy','kWh',1],['materialGrams','kg',1000]])el('prod-result-'+k).textContent=x.totals?fmt(x.totals[k]/div)+' '+unit:'Ukjent';
 el('prod-residual').textContent=x.totals?'Gjenstående modellert levetid ved slutten: før '+x.before.remainingLifeYears+' år, etter '+x.after.remainingLifeYears+' år. Restverdi er ikke beregnet.':'';
}
el('product-life').addEventListener('input',render);el('product-life').addEventListener('change',render);render();el('prod-load').textContent='Produktregnskap klart – ingen forhåndsutfylte tall.';
