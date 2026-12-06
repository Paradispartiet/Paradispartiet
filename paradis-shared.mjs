import {scenario,defaults} from './paradis-scenario.mjs';
import {sectors,fields,calculateEconomy,parseMillions} from './paradis-economy.mjs';
import {moneyFields} from './paradis-transition.mjs';
export const storageKey='paradispartiet.simulators.v4';
const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const raw=(x,keys)=>Object.fromEntries(keys.filter(k=>record(x)&&own(x,k)&&typeof x[k]==='string'&&x[k].length<=200).map(k=>[k,x[k]]));
const sectorIds=sectors.map(([id])=>id);
const ecoKeys=fields.map(([key])=>key);
const trKeys=[...moneyFields.map(([key])=>key),'hoursAvailable','hoursRequired'];
const note=x=>typeof x==='string'?x.slice(0,2000):'';
export function emptyScope(){return {economy:Object.fromEntries(sectorIds.map(id=>[id,{}])),economyNotes:{},transition:Array.from({length:10},()=>({})),duration:5,reality:{},build:{},delivery:{projects:{},caps:{}},operation:{rows:{}},market:{money:{},time:{}}};}
export function cleanScope(x){
 const out=emptyScope();
 if(!record(x))return out;
 for(const id of sectorIds){out.economy[id]=raw(x.economy?.[id],ecoKeys);const n=note(x.economyNotes?.[id]);if(n)out.economyNotes[id]=n;}
 if(Array.isArray(x.transition))for(let i=0;i<10;i++){const row=x.transition[i];out.transition[i]={...raw(row,trKeys),protection:row?.protection===true,notes:note(row?.notes)};}
 for(const id of ['housing','food','energy','work']){const row=x.reality?.[id];if(record(row))out.reality[id]={...raw(row,['available','need','period']),source:note(row.source),comparable:row.comparable===true};}
 for(const id of ['housing','food','energy','water','education','health','community']){const row=x.build?.[id];if(record(row))out.build[id]={...raw(row,['need','existing','loss','period',...['reuse','rehab','convert','build'].flatMap(k=>[k+'Qty',k+'Cost',k+'Hours',k+'Material'])]),source:note(row.source),comparable:row.comparable===true};}
 if(record(x.delivery)){out.delivery.caps=raw(x.delivery.caps,['cost','material','construction','technical','other']);out.delivery.boundary=note(x.delivery.boundary);out.delivery.confirmed=x.delivery.confirmed===true;for(const id of ['housing','food','energy','water','education','health','community']){const row=x.delivery.projects?.[id];if(record(row))out.delivery.projects[id]={...raw(row,['duration','construction','technical','other']),source:note(row.source),dependencies:Array.isArray(row.dependencies)?row.dependencies.filter(d=>['housing','food','energy','water','education','health','community'].includes(d)).slice(0,7):[]};}}
 if(record(x.operation)){out.operation.boundary=note(x.operation.boundary);out.operation.confirmed=x.operation.confirmed===true;if(record(x.operation.shock))out.operation.shock=raw(x.operation.shock,['start','duration','imports','absence','demand']);for(const id of ['food','energy','health','technical','other','finance']){const row=x.operation.rows?.[id];if(record(row))out.operation.rows[id]={...raw(row,['production','imports','loss','initial','capacity','reserveDays','available','required','maintenance','basic','other','tax','revenue']),source:note(row.source)};}}
 if(record(x.market)){out.market.money=raw(x.market.money,['basicWages','basicPurchases','basicImports','otherWages','otherPurchases','otherImports','transfers','wages','profits','consumption','householdImports','firmImports','exports','householdTax','firmTax','externalPublicRevenue','externalHouseholdRevenue']);out.market.time=raw(x.market.time,['available','basicService','otherPublic','freeWork','care','learning','basicNeed']);for(const k of ['boundary','moneySource','timeSource'])out.market[k]=note(x.market[k]);out.market.confirmed=x.market.confirmed===true;out.market.compareOperation=x.market.compareOperation===true;}
 if(Number.isInteger(x.duration)&&x.duration>=1&&x.duration<=10)out.duration=x.duration;
 return out;
}
export function cleanState(x){
 if(!record(x)||x.version!==4)throw Error('versjon');
 const input=Object.fromEntries(Object.keys(defaults).map(k=>[k,x.input?.[k]]));
 scenario(input);
 const scopes={};
 if(record(x.scopes))for(const [k,v] of Object.entries(x.scopes)){const n=Number(k);if(Number.isInteger(n)&&n>=100&&n<=10000&&String(n)===k)scopes[k]=cleanScope(v);}
 const reference=x.labReference;let labReference=null;
 if(record(reference)){try{const saved=Object.fromEntries(Object.keys(defaults).map(k=>[k,reference.input?.[k]]));scenario(saved);labReference={input:saved,scope:cleanScope(reference.scope)};}catch{}}
 return {version:4,input,scopes,labReference};
}
export function openScenarioStore(storage){
 let state={version:4,input:{...defaults},scopes:{}};
 let issue=storage?'':'Lokal øktlagring er utilgjengelig. Data kan gå tapt ved sideskifte.';
 if(storage)try{const value=storage.getItem(storageKey);if(value!==null)state=cleanState(JSON.parse(value));}catch{issue='Lagrede scenariodata kunne ikke leses. Standardscenario er åpnet.';}
 return {state,get issue(){return issue;},save(){if(!storage)return false;try{storage.setItem(storageKey,JSON.stringify(state));issue='';return true;}catch{issue='Lokal øktlagring mislyktes. Data kan gå tapt ved sideskifte.';return false;}}};
}
export function scopeFor(state){
 const id=String(state.input.population);
 if(!own(state.scopes,id))state.scopes[id]=emptyScope();
 return state.scopes[id];
}
// Register only explicitly activated population scenarios. Never reset existing accounts.
export function activateScenario(state,input){
 scenario(input);
 state.input={...input};
 return scopeFor(state);
}
export function economicsReference(scope){
 const rows=Object.fromEntries(sectorIds.map(id=>[id,Object.fromEntries(ecoKeys.map(k=>[k,parseMillions(scope.economy[id]?.[k]??'')]))]));
 const checked=calculateEconomy(rows);
 if(!checked.totals)return {complete:checked.complete,values:null};
 return {complete:checked.complete,values:Object.fromEntries(ecoKeys.map(k=>[k,sectorIds.reduce((sum,id)=>sum+rows[id][k],0)]))};
}
const direct=['baseline','retained','transition','investment','newRecurring','newCapital'];
const split=['basic','otherOps','taxChange','otherRevenue'];
export function transferEconomy(scope,row){
 const ref=economicsReference(scope);
 if(!ref.values)return {ok:false,reason:'Alle ni sektorer i V2 må ha gyldige tall.'};
 if([...direct,...split].some(k=>String(row[k]??'').trim()!==''))return {ok:false,reason:'Året har allerede økonomitall. Ingen felt er overskrevet.'};
 if(direct.some(k=>Math.abs(ref.values[k])>1e13)||Math.abs(ref.values.newOps)>2e13||Math.abs(ref.values.revenueChange)>2e13)return {ok:false,reason:'Beløpet overstiger V3s feltgrenser.'};
 for(const k of direct)row[k]=String(ref.values[k]/1e6);
 return {ok:true,reason:'Seks felt overført. Fordel ny drift og ordinære inntektsendringer manuelt. Lån og timer må avklares separat.'};
}
export function splitMatches(ref,row){
 if(!ref?.values)return null;
 const a=['basic','otherOps','taxChange','otherRevenue'].map(k=>parseMillions(row[k]??''));
 if(a.some(v=>!Number.isSafeInteger(v)))return null;
 return a[0]+a[1]===ref.values.newOps&&a[2]+a[3]===ref.values.revenueChange;
}
