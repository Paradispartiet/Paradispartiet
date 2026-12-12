const req=(v,m)=>{if(!v)throw Error(m)};
const num=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
const text=v=>typeof v==='string'&&v.trim().length>0;
const sum=a=>a.reduce((s,v)=>s+v,0);
const close=(a,b)=>Math.abs(a-b)<1e-6;
const ids=a=>new Set(a).size===a.length;
export function readMunicipalEvidence(reg){
 req(reg?.status==='validated-import-log-numeric-snapshot'&&reg.year===2025&&reg.rows?.length===722&&Object.keys(reg.tables).length===11&&reg.actualWorkMinutes===null,'Ugyldig kildeutvalg');
 req(ids(reg.rows.map(x=>JSON.stringify([x.table,Object.entries(x.codes).sort()]))),'Duplisert kildecelle');
 for(const r of reg.rows){const geo=r.codes.Region??r.codes.KOKkommuneregion0000;req(['4224','42'].includes(geo)&&r.codes.Tid==='2025'&&typeof r.value==='number'&&Number.isFinite(r.value)&&text(r.unit?.base)&&reg.tables[r.table]&&/^[a-f0-9]{64}$/.test(reg.tables[r.table].sha256),'Ugyldig celle');}
 function get(table,codes,unit){const a=reg.rows.filter(r=>r.table===table&&Object.entries(codes).every(([k,v])=>r.codes[k]===v));req(a.length===1&&a[0].unit.base===unit&&num(a[0].value),'Ugyldig kildevalg '+table+JSON.stringify(codes));return a[0];}
 const fte=(functionCode,corrected)=>get('11918',{KOKkostraomfang0000:'A',KOKfunksjon0000:functionCode,ContentsCode:corrected?'KOSarsverkAKOR0000':'KOSarsverkA0000'},'antall');
 const groups=[['FGK1','Administrasjon og fellesutgifter'],['FGK19','Helse, omsorg, barnevern og sosial'],['FGK2','Kultur'],['FGK20','Tekniske tjenester'],['FGK7','Barnehage'],['FGK8','Grunnskole'],['FG3','Annet']].map(([id,label])=>({id,label,contracted:fte(id,false).value,adjusted:fte(id,true).value}));
 const contracted=fte('FG2',false).value,adjusted=fte('FG2',true).value;
 req(close(sum(groups.map(x=>x.contracted)),contracted)&&close(sum(groups.map(x=>x.adjusted)),adjusted),'Årsverksgruppene avviker');
 const bands=['01-09','10-19','20-29','30-34','35-37','38+'];
 const employment=['LonnstakerBosted','LonnstakerArbSted'].map(code=>{
  const read=id=>get('12540',{Kjonn:'0',Alder:'15-74',ArbeidsTidRen:id,ContentsCode:code},'personer').value;
  const total=read('P000-100'),rows=bands.map(id=>({id,count:read(id)})),full=read('H'),part=read('D');
  return {id:code,total,rows,full,part,bandDifference:sum(rows.map(x=>x.count))-total,fullPartDifference:full+part-total};
 });
 const power=Object.fromEntries(['0','1','2','3','4','4.1','4.2'].map(id=>[id,get('14490',{Forbrukargruppe:id,ContentsCode:'Forbruk'},'GWh').value]));
 const water=get('11787',{ContentsCode:'KOSVREGkapasitet0000'},'m3').value;
 const sewer=get('13144',{ContentsCode:'KOSAVLOPLEDNNETT0002'},'m').value,pumps=get('13144',{ContentsCode:'KOSAVLOPANTPUMP0000'},'antall').value;
 const land=['15-16','17','18','19','20','21','22'].map(id=>{const r=get('09594',{ArealKlasse:id,ContentsCode:'Areal'},'km²');return {id,label:r.labels.ArealKlasse,km2:r.value};});
 return {contracted,adjusted,groups,employment,power,waterStorageM3:water,sewerLengthM:sewer,pumps,land,actualWorkMinutes:null,globalReferenceCount:null};
}
export function fteScenario(e,hoursPerFte,kind){
 req(['contracted','adjusted'].includes(kind)&&num(hoursPerFte)&&hoursPerFte<=8760,'Angi timeforutsetning og årsverksgrunnlag');
 return {basis:'illustrative-fte-conversion',hoursPerFte,kind,hours:e[kind]*hoursPerFte,groups:e.groups.map(g=>({id:g.id,hours:g[kind]*hoursPerFte})),actualWorkMinutes:null};
}
export function reconcileTaskHours(master,plan){
 req(master?.tasks?.length===49&&ids(master.tasks.map(t=>t.id)),'Ugyldig oppgaveregister');
 req(plan?.year===2025&&plan.region==='4224'&&text(plan.boundary)&&plan.disjointTime===true&&plan.allTasksReviewed===true,'Bekreft periode, omfang og adskilte timer');
 req(Array.isArray(plan.rows)&&plan.rows.length===49&&ids(plan.rows.map(r=>r.taskId))&&master.tasks.every(t=>plan.rows.some(r=>r.taskId===t.id)),'Alle oppgaver må behandles');
 const components=[];
 const rows=plan.rows.map(r=>{
  if(r.measurement===null)return {taskId:r.taskId,hours:null};
  const m=r.measurement;req(text(m.componentId)&&text(m.source)&&m.basis==='verified-aggregate-observation'&&num(m.hours)&&m.hours<=1e9,'Ugyldig måling '+r.taskId);
  components.push(m.componentId);return {taskId:r.taskId,hours:m.hours};
 });
 req(ids(components),'Samme tidskomponent er ført flere ganger');
 const known=rows.filter(r=>r.hours!==null);
 return {status:known.length===49?'complete-recorded-task-scenario':'partial-recorded-task-scenario',knownHours:sum(known.map(r=>r.hours)),totalHours:known.length===49?sum(known.map(r=>r.hours)):null,recordedTasks:known.length,missingTasks:49-known.length,rows,actualWorkMinutes:null,verifiedMinimumHours:null,overallFeasibility:null};
}
