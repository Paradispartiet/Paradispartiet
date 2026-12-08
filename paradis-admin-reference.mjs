export function readAdminReference(register){
 if(register?.region!=='4224'||register?.year!=='2025'||!Array.isArray(register.rows))throw Error('Ugyldig grunnlag');
 const get=(fn,measure)=>{const a=register.rows.filter(r=>r.table==='11918'&&r.codes?.KOKkommuneregion0000==='4224'&&r.codes?.Tid==='2025'&&r.codes?.KOKkostraomfang0000==='A'&&r.codes?.KOKfunksjon0000===fn&&r.codes?.ContentsCode===measure);if(a.length!==1||a[0].unit?.base!=='antall'||!Number.isFinite(a[0].value)||a[0].value<0)throw Error('Ugyldig referansecelle');return a[0].value;};
 const admin=get('FGK1','KOSarsverkA0000'),total=get('FG2','KOSarsverkA0000'),adminExcluding=get('FGK1','KOSarsverkAKOR0000'),totalExcluding=get('FG2','KOSarsverkAKOR0000');
 if(total<=0||totalExcluding<=0||admin>total||adminExcluding>totalExcluding)throw Error('Uavstemt referanse');
 return {admin,total,adminExcluding,totalExcluding,share:100*admin/total,shareExcluding:100*adminExcluding/totalExcluding,actualWorkMinutes:null};
}
export function reconcileMinutes(plan, entries={}, total=null){
 if(!Array.isArray(plan?.categories)||!plan.categories.length||new Set(plan.categories.map(c=>c.id)).size!==plan.categories.length)throw Error('Ugyldig måleplan');
 const valid=v=>v===null||Number.isSafeInteger(v)&&v>=0;
 if(!valid(total)||Object.keys(entries).some(k=>!plan.categories.some(c=>c.id===k)))throw Error('Ugyldig omfang');
 const rows=plan.categories.map(c=>{const minutes=entries[c.id]??null;if(!valid(minutes))throw Error('Ugyldige minutter');return {id:c.id,minutes};});
 const complete=rows.every(r=>r.minutes!==null),sum=rows.reduce((s,r)=>s+(r.minutes??0),0);
 if(!Number.isSafeInteger(sum))throw Error('Ugyldig sum');
 return {rows,knownMinutes:sum,classifiedMinutes:complete?sum:null,unallocatedMinutes:total===null?null:total-sum,status:total!==null&&sum>total?'overallocated':!complete||total===null?'incomplete':sum===total?'balanced':'unallocated',actualWorkMinutes:null};
}
