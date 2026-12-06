import {openScenarioStore} from './paradis-shared.mjs';
import {scenario} from './paradis-scenario.mjs';
let storage=null;
try{storage=window.sessionStorage;}catch{}
export const store=openScenarioStore(storage);
export const shared=store.state;
const format=n=>n.toLocaleString('nb-NO',{maximumFractionDigits:2});
export function showShared(){
 const x=scenario(shared.input);
 for(const [id,value] of [['shared-population',format(shared.input.population)+' innbyggere'],['shared-hours',format(x.annualHours)+' teoretiske t/år'],['shared-health',format(x.healthPublicNok/1e6)+' mill. kr/år'],['shared-education',format(x.educationPublicNok/1e6)+' mill. kr/år'],['shared-status',store.issue||'Felles scenario i denne nettleserfanen. Ingen data sendes til en server.']]){const el=document.getElementById(id);if(el)el.textContent=value;}
}
export function persist(){store.save();showShared();}
window.addEventListener('pageshow',event=>{if(event.persisted&&storage)window.location.reload();});
