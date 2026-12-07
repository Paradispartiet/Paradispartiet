const text=x=>typeof x==='string'&&x.trim().length>0;
const check=x=>{if(!x)throw Error('Ugyldig omstillingsanalyse');};
export const approaches=['videreføre','forenkle','samordne','automatisere'];
export function readAnalysis(d,master){
 const ids=new Set(master.tasks.map(t=>t.id)),groups=new Set(master.groups.map(g=>g.id));
 check(d?.version===1&&d.sourceRegister==='REGJERING-OPPGAVEREGISTER-1000.json'&&Array.isArray(d.assessments)&&d.assessments.length===ids.size&&Array.isArray(d.proposals)&&Array.isArray(d.unresolved));
 const used=new Set(),rows=d.assessments.map(r=>{check(ids.has(r.id)&&!used.has(r.id)&&approaches.includes(r.approach)&&[r.hypothesis,r.measure,r.safeguard].every(text)&&r.savedMinutes===null&&r.savedNok===null);used.add(r.id);return {...r};});
 const newIds=new Set(),proposals=d.proposals.map(p=>{check(text(p.id)&&!ids.has(p.id)&&!newIds.has(p.id)&&groups.has(p.group)&&p.id.startsWith(p.group+'-')&&[p.name,p.costRef,p.boundary,p.measurement].every(text)&&p.status==='forslag');newIds.add(p.id);return {...p};});
 const unresolved=d.unresolved.map(r=>{check(text(r.id)&&text(r.reason));return {...r};});
 return {rows,proposals,unresolved,counts:Object.fromEntries(approaches.map(k=>[k,rows.filter(r=>r.approach===k).length])),savedMinutes:null,savedNok:null};
}
