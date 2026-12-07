import {fields} from './paradis-economy.mjs';
export const workFields=[['existing','Eksisterende arbeid'],['retained','Beholdt arbeid'],['released','Frigjort arbeid'],['added','Nytt varig arbeid'],['transition','Midlertidig omstillingsarbeid']];
export const draftKey='paradispartiet.omstillingslaboratorium.r07';
const moneyFields=fields.map(([k])=>k);
const strings=(obj,keys)=>Object.fromEntries(keys.map(k=>[k,typeof obj?.[k]==='string'?obj[k].slice(0,2000):'']));
export function cleanDraft(raw,master){
 const d={...strings(raw,['period','boundary','source','baselineControlSource','baselineControlNok']),basis:['scenario','observed'].includes(raw?.basis)?raw.basis:'scenario',disjointVerified:raw?.disjointVerified===true,rightsProtected:raw?.rightsProtected===true,rows:{}};
 for(const t of master.tasks){const r=raw?.rows?.[t.id];if(!r||typeof r!=='object'||Array.isArray(r))continue;d.rows[t.id]={...strings(r,['source','period','boundary','workComponentIds','costComponentIds','careKind']),work:strings(r.work,workFields.map(([k])=>k)),money:strings(r.money,moneyFields)};}
 return d;
}
export function parseInteger(raw){
 if(typeof raw!=='string')return NaN;
 const s=raw.trim();if(!s)return null;
 if(!/^-?\d+$/.test(s))return NaN;const n=Number(s);return Number.isSafeInteger(n)?n:NaN;
}
const ids=s=>s.split(/[,;\n]/).map(x=>x.trim()).filter(Boolean);
export function toPlan(raw,master){
 const d=cleanDraft(raw,master);
 return {...d,baselineControlNok:parseInteger(d.baselineControlNok),rows:Object.fromEntries(Object.entries(d.rows).map(([id,r])=>[id,{...r,workComponentIds:ids(r.workComponentIds),costComponentIds:ids(r.costComponentIds),work:Object.fromEntries(Object.entries(r.work).map(([k,v])=>[k,parseInteger(v)])),money:Object.fromEntries(Object.entries(r.money).map(([k,v])=>[k,parseInteger(v)]))}]))};
}
export function readDraft(storage,master){try{return {draft:cleanDraft(JSON.parse(storage.getItem(draftKey)||'null'),master),persistent:true};}catch{return {draft:cleanDraft(null,master),persistent:false};}}
export function saveDraft(storage,d,master){try{storage.setItem(draftKey,JSON.stringify(cleanDraft(d,master)));return true;}catch{return false;}}
