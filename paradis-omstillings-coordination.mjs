const text=x=>typeof x==='string'&&x.trim().length>0;
const check=x=>{if(!x)throw Error('Ugyldig samordningsregister');};
const shared=(a,b)=>a.filter(v=>b.includes(v));
export function readCoordination(d,master){
 const taskMap=new Map(master.tasks.map(t=>[t.id,t]));
 check(d?.version===1&&d.sourceRegister==='REGJERING-OPPGAVEREGISTER-1000.json'&&Array.isArray(d.packages)&&d.packages.length===8);
 const rows=d.packages.map((p,i)=>{
  check(p.id==='S'+String(i+1).padStart(2,'0')&&[p.name,p.hypothesis,p.baseline,p.measurement,p.safeguard,p.boundary].every(text)&&Array.isArray(p.tasks)&&p.tasks.length>=2&&new Set(p.tasks).size===p.tasks.length&&p.tasks.every(id=>taskMap.has(id))&&Array.isArray(p.resources)&&p.resources.length&&p.resources.every(text)&&new Set(p.resources).size===p.resources.length&&p.savedMinutes===null&&p.savedNok===null&&p.savedEnergyKWh===null);
  const groups=[...new Set(p.tasks.map(id=>taskMap.get(id).group))];check(groups.length>=2);return {...p,tasks:[...p.tasks],resources:[...p.resources],groups};
 });
 const overlaps=[];for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){const a=rows[i],b=rows[j],tasks=shared(a.tasks,b.tasks),resources=shared(a.resources,b.resources);if(tasks.length||resources.length)overlaps.push({a:a.id,b:b.id,tasks,resources});}
 return {rows,overlaps,taskCount:new Set(rows.flatMap(r=>r.tasks)).size,groupCount:new Set(rows.flatMap(r=>r.groups)).size,totals:null};
}
export function taskCoordination(m,id){return m.rows.filter(r=>r.tasks.includes(id));}
export function packageOverlaps(m,id){return m.overlaps.filter(r=>r.a===id||r.b===id);}
