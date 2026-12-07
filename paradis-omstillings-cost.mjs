const text=x=>typeof x==='string'&&x.trim().length>0;
const check=x=>{if(!x)throw Error('Kostnadskobling ikke avstemt');};
export function readCostLinks(mapping,economy,master){
 check(mapping?.version===1&&economy?.version===1&&mapping.geography==='4224 Åseral'&&economy.geography===mapping.geography&&mapping.period==='2025'&&economy.period===mapping.period&&mapping.sourceRegister==='REGJERING-ASERAL-OKONOMIREGNSKAP-R06.json');
 const view=economy.serviceView,ids=new Set(master.tasks.map(t=>t.id));
 check(Array.isArray(mapping.rows)&&mapping.rows.length===16&&Array.isArray(view.rows)&&view.rows.length===16);
 const source=economy.sources[view.source].url;check(typeof source==='string'&&/^https:\/\/avdekk\.no\//.test(source)&&!/[\\\s]/.test(source));
 const rows=mapping.rows.map((m,i)=>{const id='F'+String(i+1).padStart(2,'0'),r=view.rows[i];check(m.id===id&&r.id===id&&m.allocatedNok===null&&Array.isArray(m.taskIds)&&new Set(m.taskIds).size===m.taskIds.length&&m.taskIds.every(x=>ids.has(x))&&text(m.note)&&text(r.name)&&Number.isFinite(r.millionNok)&&r.millionNok>=0&&Math.abs(r.millionNok*10-Math.round(r.millionNok*10))<1e-7);return {id,name:r.name,nok:Math.round(r.millionNok*1e6),taskIds:[...m.taskIds],note:m.note,allocatedNok:null};});
 const sum=rows.reduce((s,r)=>s+r.nok,0),linked=rows.filter(r=>r.taskIds.length),unlinked=rows.filter(r=>!r.taskIds.length);
 check(sum===Math.round(view.sumRoundedRowsMillionNok*1e6)&&Math.round(view.reportedTotalMillionNok*1e6)-sum===Math.round(view.roundingDifferenceMillionNok*1e6)&&view.status==='foreløpig');
 return {rows,source,period:mapping.period,sum,reported:Math.round(view.reportedTotalMillionNok*1e6),linkedGroups:linked.length,unlinkedGroups:unlinked.length,linkedNok:linked.reduce((s,r)=>s+r.nok,0),unlinkedNok:unlinked.reduce((s,r)=>s+r.nok,0),linkedTasks:new Set(rows.flatMap(r=>r.taskIds)).size,allocatedNok:null};
}
export function taskCostLinks(model,id){return model.rows.filter(r=>r.taskIds.includes(id));}
