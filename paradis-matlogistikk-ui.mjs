import {logisticsReference,compareRoutes} from './paradis-matlogistikk.mjs';
const el=id=>document.getElementById(id),fmt=n=>n.toLocaleString('nb-NO',{maximumFractionDigits:2});
const fields=[['delivered','Levert mengde'],['trips','Årlige turer'],['km','Samlede km inkl. tomkjøring'],['minutes','Samlede arbeidminutter'],['fuelDecilitres','Drivstoff, desiliter']];
const n=id=>{const s=el(id).value.trim();return s!==''&&/^\d+$/.test(s)?Number(s):null;};
function run(){
 const stream=el('log-stream').value;
 el('log-unit').textContent=stream==='milk'?'liter':'kg';
 const plan={stream,boundary:el('log-boundary').value,period:el('log-period').value,sameDelivery:el('log-same').checked,qualityProtected:el('log-quality').checked,overlapReviewed:el('log-overlap').checked};
 for(const side of ['before','after'])plan[side]=Object.fromEntries(fields.map(([k])=>[k,n('log-'+side+'-'+k)]));
 const x=compareRoutes(plan);el('log-status').textContent=x.totals?'Avstemt regneeksempel, ikke faktisk gevinst.':'Ufullstendig scenario: '+x.issues.join('; ');
 for(const [id,v,unit] of [['log-trips',x.totals?.tripReduction,'turer'],['log-km',x.totals?.kmReduction,'km'],['log-hours',x.totals?x.totals.minuteReduction/60:null,'timer'],['log-fuel',x.totals?x.totals.fuelDecilitreReduction/10:null,'liter']])el(id).textContent=v==null?'Ukjent':fmt(v)+' '+unit;
}
async function init(){
 const res=await fetch('docs/REGJERING-ASERAL-MATREGNSKAP-R03.json');if(!res.ok)throw Error('Matregister utilgjengelig');
 const ref=logisticsReference(await res.json()),list=el('log-ref');
 for(const r of ref.rows){const card=document.createElement('article');card.className='lab-module local-reference-card';card.dataset.logRef=r.id;const h=document.createElement('h3');h.textContent=r.indicator;const v=document.createElement('strong');v.textContent=fmt(r.value)+' '+r.unit;const p=document.createElement('p');p.textContent=r.period+' · '+r.boundary+'. '+r.note;const a=document.createElement('a');a.href=r.sourceUrl;a.textContent='Registrert kilde';card.append(h,v,p,a);list.append(card);}
 for(const side of ['before','after']){const parent=el('log-'+side);for(const [k,label] of fields){const l=document.createElement('label');l.textContent=label;const i=document.createElement('input');i.id='log-'+side+'-'+k;i.inputMode='numeric';i.maxLength=12;l.append(i);parent.append(l);}}
 el('food-logistics').addEventListener('input',run);el('food-logistics').addEventListener('change',run);el('log-load').textContent='6 referanser fra R03 · ingen lokale rutedata';run();
}
init().catch(()=>{el('log-load').textContent='Referansegrunnlag utilgjengelig. Ingen beregning.';});
