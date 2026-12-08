import {gainKinds} from './paradis-omstillings-gains.mjs';
export const gainDraftKey='paradispartiet.gevinstlaboratorium.r076';
export const metaKeys=['boundary','baselinePeriod','comparisonPeriod','transitionPeriod','priceYear'];
export const flagKeys=['comparable','qualityProtected','overlapReviewed'];
const str=v=>typeof v==='string'?v.slice(0,2000):'';
const fields=(v,keys)=>Object.fromEntries(keys.map(k=>[k,str(v?.[k])]));
const num=v=>!v.trim()?null:/^-?\d+$/.test(v.trim())&&Number.isSafeInteger(Number(v))?Number(v):NaN;
const itemFields=['material','source','definition','componentIds','baseline','recurring','transition','investment'];
export const emptyMetric=()=>({state:'',reason:'',...fields(null,itemFields),items:[]});
export const emptyRow=()=>({...fields(null,metaKeys),metrics:Object.fromEntries(gainKinds.map(k=>[k,emptyMetric()]))});
export function cleanGainDraft(raw,registry){
 const ids=registry.packages.map(p=>p.id);
 const d={...fields(raw,[...metaKeys,'source']),basis:raw?.basis==='observed'?'observed':'scenario',...Object.fromEntries(flagKeys.map(k=>[k,raw?.[k]===true])),selected:ids.filter(id=>Array.isArray(raw?.selected)&&raw.selected.includes(id)),rows:{}};
 for(const id of ids){
  const row=raw?.rows?.[id];if(!row||typeof row!=='object')continue;
  const out=emptyRow();Object.assign(out,fields(row,metaKeys));
  for(const k of gainKinds){const e=row.metrics?.[k];if(!e)continue;out.metrics[k]={...fields(e,[...itemFields,'reason']),state:['','measured','na'].includes(e.state)?e.state:'',items:k==='materials'&&Array.isArray(e.items)?e.items.slice(0,30).map(x=>fields(x,itemFields)):[]};}
  d.rows[id]=out;
 }
 return d;
}
function measure(e,money){return {...fields(e,['source','definition']),componentIds:e.componentIds.split(/[,;\n]/).map(x=>x.trim()).filter(Boolean),baseline:num(e.baseline),recurring:num(e.recurring),transition:num(e.transition),...(money?{investment:num(e.investment)}:{})};}
export function toGainPlan(raw,registry){
 const d=cleanGainDraft(raw,registry);
 const meta=x=>({...fields(x,metaKeys),priceYear:num(x.priceYear)});
 const rows={};for(const id of d.selected){const row=d.rows[id];if(!row)continue;const metrics={};for(const k of gainKinds){const e=row.metrics[k];if(e.state==='na')metrics[k]={state:'na',reason:e.reason};else if(e.state==='measured')metrics[k]=k==='materials'?{state:'measured',items:e.items.map(x=>({material:x.material.trim(),...measure(x,false)}))}:{state:'measured',...measure(e,k==='nok')};}rows[id]={...meta(row),metrics};}
 return {...meta(d),basis:d.basis,source:d.source,...Object.fromEntries(flagKeys.map(k=>[k,d[k]])),selected:d.selected,rows};
}
export function readGainDraft(storage,registry){try{return cleanGainDraft(JSON.parse(storage.getItem(gainDraftKey)||'null'),registry);}catch{return cleanGainDraft(null,registry);}}
export function saveGainDraft(storage,d,registry){try{storage.setItem(gainDraftKey,JSON.stringify(cleanGainDraft(d,registry)));return true;}catch{return false;}}
