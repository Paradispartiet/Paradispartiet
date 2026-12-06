import {scenario,defaults} from './paradis-scenario.mjs';
import {shared,persist,showShared} from './paradis-shared-browser.mjs';
import {activateScenario} from './paradis-shared.mjs';
import {calculateWorkforce} from './tools/paradis-workforce.mjs';
const byId=id=>document.getElementById(id);
const fmt=(n,d=0)=>n.toLocaleString('nb-NO',{maximumFractionDigits:d});
const put=(id,value)=>{byId(id).textContent=value;};
function draw(save=true){
  try{
    const input=Object.fromEntries(Object.keys(defaults).map(k=>[k,Number(byId(k).value)]));
    const x=scenario(input);
    const firstVisit=!Object.prototype.hasOwnProperty.call(shared.scopes,String(input.population));
    activateScenario(shared,input);if(save||firstVisit)persist();else showShared();
    for(const k of Object.keys(defaults))put(k+'-value',fmt(input[k],1)+byId(k).dataset.suffix);
    put('annual',fmt(x.annualHours));put('area',fmt(x.area));put('food',fmt(x.foodKcal/1e6,2));put('energy-result',fmt(x.homeEnergyKwh/1e6,2));
    const container=byId('allocation');container.replaceChildren();
    for(const item of x.allocation){const row=document.createElement('div');row.className='sim-bar-row';const label=document.createElement('span');label.textContent=item.name;const track=document.createElement('div');track.className='sim-track';track.setAttribute('aria-hidden','true');const fill=document.createElement('div');fill.className='sim-fill';fill.style.width=(item.share*100)+'%';track.append(fill);const count=document.createElement('strong');count.textContent=fmt(item.hours)+' t';row.append(label,track,count);container.append(row);}
    const delta=(a,b)=>{const d=a-b;return d<0?fmt(-d)+' t under referansen':fmt(d)+' t over / lik referansen';};
    put('health-ref',fmt(x.health)+' t');put('edu-ref',fmt(x.education)+' t');put('health-diff',delta(x.allocation[2].hours,x.health));put('edu-diff',delta(x.allocation[3].hours,x.education));put('remaining',fmt(x.remaining)+' t');
    put('health-nok',fmt(x.healthPublicNok/1e6,2)+' mill. kr/år');put('edu-nok',fmt(x.educationPublicNok/1e6,2)+' mill. kr/år');byId('sim-error').hidden=true;
  }catch{byId('sim-error').hidden=false;}
}
function demo(){
  const a=Number(byId('skill').value);put('skill-value',fmt(a)+' t');
  const period='demonstrasjon';
  const tasks=['A','B'].map(id=>({id,accountingType:'serviceDelivery',deliveryScope:'lokal',calculationMethod:'measured',directHours:50,additionalSupportHours:0,source:'syntetisk',period,measurementBoundary:id,workComponentIds:[id]}));
  const pools=[['A',a],['B',100-a]].map(([id,availableHours])=>({id,availableHours,scope:'lokal',eligibleTaskIds:[id],source:'syntetisk',period}));
  const result=calculateWorkforce({rules:{aggregationAllowed:true},tasks},{period,basis:'scenario',disjointPoolsVerified:true,netOfCreditsAndReserve:true,workBoundariesVerified:true,pools});
  for(const [id,key] of [['covered','allocatedHours'],['uncovered','uncoveredHours'],['unused','unusedHours']])put(id,typeof result[key]==='number'?fmt(result[key])+' t':'ikke beregnet');
}
for(const k of Object.keys(defaults)){byId(k).value=shared.input[k];byId(k).addEventListener('input',draw);}
showShared();
byId('skill').addEventListener('input',demo);
byId('reset').addEventListener('click',()=>{for(const [k,v] of Object.entries(defaults))byId(k).value=v;byId('skill').value=100;draw();demo();});
draw(false);demo();
fetch('docs/REGJERING-OPPGAVEREGISTER-1000.json').then(r=>{if(!r.ok)throw Error('register');return r.json();}).then(register=>{const result=calculateWorkforce(register,null);put('register-state',register.tasks.length+' oppgavekategorier · '+(result.completedRows??0)+' med beregningsgrunnlag · ingen samlet kapasitetskonklusjon.');}).catch(()=>put('register-state','Oppgaveregisteret kunne ikke lastes. Ingen samlet kapasitetskonklusjon.'));
