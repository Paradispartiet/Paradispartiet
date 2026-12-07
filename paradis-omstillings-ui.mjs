import {fields} from './paradis-economy.mjs';
import {reconcileTasks} from './paradis-omstillingslaboratorium.mjs';
import {taskEvidence} from './paradis-omstillings-evidence.mjs';
import {readCostLinks,taskCostLinks} from './paradis-omstillings-cost.mjs';
import {readAnalysis} from './paradis-omstillings-analysis.mjs';
import {readCoordination,taskCoordination,packageOverlaps} from './paradis-omstillings-coordination.mjs';
import {workFields,draftKey,cleanDraft,toPlan,parseInteger,readDraft,saveDraft} from './paradis-omstillings-draft.mjs';
const el=id=>document.getElementById(id),make=(tag,v,cls)=>{const n=document.createElement(tag);if(v!==undefined)n.textContent=v;if(cls)n.className=cls;return n;};
const globalKeys=['period','boundary','source','baselineControlSource','baselineControlNok','basis'],flags=['disjointVerified','rightsProtected'],metaKeys=['period','boundary','source','workComponentIds','costComponentIds'];
const fmt=n=>n.toLocaleString('nb-NO',{maximumFractionDigits:2}),hours=n=>fmt(n/60),unknown='Ukjent';
const get=async path=>{const r=await fetch('docs/'+path+'.json');if(!r.ok)throw Error('Register utilgjengelig');return r.json();};
const storage={getItem:k=>sessionStorage.getItem(k),setItem:(k,v)=>sessionStorage.setItem(k,v)};
async function init(){
 const [master,reference]=await Promise.all([get('REGJERING-OPPGAVEREGISTER-1000'),get('REGJERING-ASERAL-OPPGAVEREGNSKAP-R051')]);
 if(master.tasks.length!==49||!Array.isArray(master.groups))throw Error('Ugyldig register');
 const names={local:'REGJERING-LOKAL-REFERANSE-ASERAL',housing:'REGJERING-ASERAL-BOLIGAREAL-R02',food:'REGJERING-ASERAL-MATREGNSKAP-R03',energy:'REGJERING-ASERAL-ENERGIREGNSKAP-R04',elhub:'REGJERING-ASERAL-ELHUB-2025'};
 const registers={reference,...Object.fromEntries(await Promise.all(Object.entries(names).map(async ([k,p])=>[k,await get(p).catch(()=>null)])))};
 function showEvidence(id){
  const result=taskEvidence(id,registers),list=el('r07-evidence-cards');list.replaceChildren();
  for(const c of result.cards){
   const item=make('article',undefined,'lab-module local-reference-card');item.dataset.evidenceRef=c.ref;
   item.append(make('h3',c.indicator),make('strong',c.value===null?'Ukjent / tjenestebeskrivelse':fmt(c.value)+' '+c.unit),make('p',c.period+' · '+c.status),make('p',c.note));
   const report=make('a','Register '+c.ref);report.href=c.report;item.append(report);
   if(c.source){const a=make('a','Oppgitt kilde');a.href=c.source;item.append(a);}
   list.append(item);
  }
  el('r07-evidence-status').textContent=result.cards.length+' referansekort'+(result.unresolved.length?' · '+result.unresolved.length+' kunne ikke lastes: '+result.unresolved.join(', '):result.cards.length?' · ikke avstemte timer eller kostnader':' · ingen ressursreferanser registrert');
 }

 let costModel=null;
 try{const [map,economy]=await Promise.all([get('REGJERING-ASERAL-KOSTNADSKOBLING-R072'),get('REGJERING-ASERAL-OKONOMIREGNSKAP-R06')]);costModel=readCostLinks(map,economy,master);}catch{}
 function showCosts(id){
  const list=el('r07-cost-cards'),status=el('r07-cost-status');list.replaceChildren();
  if(!costModel){status.textContent='Kostnadskobling kunne ikke avstemmes.';return;}
  const rows=taskCostLinks(costModel,id);
  for(const r of rows){const item=make('article',undefined,'lab-module local-reference-card');item.dataset.costId=r.id;item.append(make('h3',r.id+' · '+r.name),make('strong',fmt(r.nok/1e6)+' mill. kr (hele gruppen)'),make('p','2025 · Foreløpig sekundærkilde · '+r.note),make('p','Tilordnet valgt oppgave: ukjent'));list.append(item);}
  status.textContent=rows.length?rows.length+' relevante grupper · ikke summerbare per oppgave':'Ingen relevant kostnadsgruppe kartlagt.';
 }
 function showCostOverview(){
  const list=el('r07-cost-overview');list.replaceChildren();if(!costModel){el('r07-cost-overview-status').textContent='Kostnadskobling utilgjengelig.';return;}
  el('r07-cost-overview-status').textContent=costModel.rows.length+' unike grupper · '+fmt(costModel.sum/1e6)+' mill. kr i avrundet gruppesum · '+costModel.linkedGroups+' tematisk koblet · '+costModel.unlinkedGroups+' ufordelte grupper. Ingen kostnad er fordelt til oppgaver.';
  for(const r of costModel.rows){const item=make('div',undefined,'energy-balance-row');item.dataset.costOverview=r.id;item.append(make('span',r.id+' · '+r.name+(r.taskIds.length?'':' · Ufordelt')),make('strong',fmt(r.nok/1e6)+' mill. kr'));list.append(item);}
 }
 showCostOverview();
 let analysis=null;
 try{analysis=readAnalysis(await get('REGJERING-OMSTILLINGSANALYSE-R073'),master);}catch{}
 const proposalList=el('r07-proposals');
 if(analysis){
  for(const p of analysis.proposals){const item=make('article',undefined,'lab-module local-reference-card');item.dataset.proposalId=p.id;item.append(make('h3',p.id+' · '+p.name),make('p','Forslag, ikke aktiv oppgave · '+p.costRef),make('p',p.boundary),make('p',p.measurement));proposalList.append(item);}
  for(const p of analysis.unresolved)proposalList.append(make('p',p.id+' · '+p.reason));
 }
 function showAnalysis(id){
  const list=el('r07-analysis-card');list.replaceChildren();const a=analysis?.rows.find(r=>r.id===id);
  if(!a){list.append(make('p','Omstillingshypotese utilgjengelig.'));return;}
  list.dataset.approach=a.approach;
  list.append(make('h3','Første hypotese: '+a.approach),make('p',a.hypothesis),make('p','Mål før og etter: '+a.measure),make('p','Vern: '+a.safeguard),make('strong','Dokumentert besparelse: ukjent'));
 }
 let coordination=null;
 try{coordination=readCoordination(await get('REGJERING-OMSTILLINGSSAMORDNING-R074'),master);}catch{}
 const coordFilter=el('r07-coord-filter');
 function showCoordination(id){
  const list=el('r07-coord-cards');list.replaceChildren();
  if(!coordination){el('r07-coord-status').textContent='Samordningsregister utilgjengelig.';return;}
  const related=taskCoordination(coordination,id),rows=coordFilter.value==='all'?coordination.rows:related;
  el('r07-coord-status').textContent=related.length+' pakker knyttet til valgt oppgave · '+coordination.rows.length+' pakker totalt · '+coordination.taskCount+' unike oppgaver. Mulige gevinster er ukjente.';
  for(const p of rows){
   const item=make('article',undefined,'lab-module local-reference-card');item.dataset.coordId=p.id;
   const overlaps=packageOverlaps(coordination,p.id).map(o=>(o.a===p.id?o.b:o.a)+' ('+[...o.tasks,...o.resources].join(', ')+')');
   item.append(make('h3',p.id+' · '+p.name),make('p',p.hypothesis),make('p','Berørte oppgaver: '+p.tasks.join(', ')),make('p','Førmåling: '+p.baseline),make('p','Etterkontroll: '+p.measurement),make('p','Vern: '+p.safeguard),make('p','Avgrensning: '+p.boundary),make('p','Mulig overlapp med: '+(overlaps.join('; ')||'ingen identifisert i registeret')),make('strong','Målt netto gevinst: ukjent'));
   list.append(item);
  }
 }
 let draft=readDraft(storage,master).draft,selected=master.tasks[0].id;
 coordFilter.disabled=!coordination;coordFilter.addEventListener('change',()=>showCoordination(selected));
 const group=el('r07-group'),taskSelect=el('r07-task'),row=el('r07-row');
 const task=()=>master.tasks.find(t=>t.id===selected);
 const empty=()=>({source:'',period:'',boundary:'',workComponentIds:'',costComponentIds:'',careKind:'',work:Object.fromEntries(workFields.map(([k])=>[k,''])),money:Object.fromEntries(fields.map(([k])=>[k,'']))});
 const ensure=()=>draft.rows[selected]??(draft.rows[selected]=empty());
 const store=()=>{el('r07-storage').textContent=saveDraft(storage,draft,master)?'Kladd lagret i denne nettleserfanens økt. Ingen data sendes.':'Lokal lagring er utilgjengelig. Kladden beholdes bare på denne siden.';};
 function numericInput(parent,section,key,label,signed=false){const box=make('label',label),input=make('input');input.id='r07-'+section+'-'+key;input.inputMode=signed?'decimal':'numeric';input.maxLength=20;input.autocomplete='off';box.append(input);parent.append(box);input.addEventListener('input',()=>{ensure()[section][key]=input.value;mark(input,signed);update();});}
 function mark(input,signed){const n=parseInteger(input.value);input.setAttribute('aria-invalid',String(n!==null&&(!Number.isSafeInteger(n)||(!signed&&n<0))));}
 for(const [k,label] of workFields)numericInput(el('r07-work'),'work',k,label);
 for(const [k,label,signed] of fields)numericInput(el('r07-money'),'money',k,label,signed);
 for(const g of master.groups){const opt=make('option',g.name);opt.value=g.id;group.append(opt);}
 function loadGlobals(){for(const k of globalKeys)el('r07-'+k).value=draft[k];for(const k of flags)el('r07-'+k).checked=draft[k];mark(el('r07-baselineControlNok'),false);}
 function loadRow(){
  const t=task(),r=draft.rows[selected]||empty(),ref=reference.tasks.find(x=>x.taskId===selected);
  el('r07-task-note').textContent=t.deliveryScope+' · '+t.competence+' · '+(t.accountingType==='creditedLearning'?'Godskrevet opplæring (separat)':t.accountingType==='careSeparateAssessment'?'Omsorg må klassifiseres':'Ordinær tjenesteleveranse');
  el('r07-evidence').textContent=ref?'Neste måling: '+ref.nextMeasurement:'Lokal referanse mangler.';
  showEvidence(selected);
  showCosts(selected);
  showAnalysis(selected);
  showCoordination(selected);
  el('r07-care').hidden=t.accountingType!=='careSeparateAssessment';el('r07-care-kind').value=r.careKind||'';
  for(const k of metaKeys)el('r07-row-'+k).value=r[k]||'';
  for(const [section,keys] of [['work',workFields],['money',fields]])for(const [k,,signed] of keys){const input=el('r07-'+section+'-'+k);input.value=r[section]?.[k]||'';mark(input,!!signed);}
  row.hidden=false;
 }
 function visibleTasks(){return master.tasks.filter(t=>group.value==='all'||t.group===group.value);}
 function options(){const tasks=visibleTasks();if(!tasks.some(t=>t.id===selected))selected=tasks[0].id;taskSelect.replaceChildren();for(const t of tasks){const o=make('option',t.id+' · '+t.name);o.value=t.id;taskSelect.append(o);}taskSelect.value=selected;loadRow();}
 function render(){
  const x=reconcileTasks(master,toPlan(draft,master)),tot=x.totals;
  el('r07-completed').textContent=(x.completed??0)+' / '+master.tasks.length;
  el('r07-net-hours').textContent=tot?hours(tot.serviceMinutes.netOrdinary):unknown;el('r07-year-hours').textContent=tot?hours(tot.serviceMinutes.netYear):unknown;el('r07-gap').textContent=tot?fmt(tot.money.yearGap):unknown;el('r07-credit').textContent=tot?hours(tot.creditMinutes.netOrdinary)+' t':unknown;
  el('r07-status').textContent=x.status==='invalid'?'Avstemmingsfeil. Samlet resultat holdes tilbake.':x.status==='reconciled'?'Regnegrunnlaget er avstemt. Ikke verifisert gjennomførbarhet.':'Ufullstendig grunnlag. Samlet resultat holdes tilbake.';
  const details=new Map(x.detail.map(r=>[r.id,r])),current=details.get(selected);
  el('r07-selected-result').textContent=current?.status==='complete'?'Valgt oppgave: netto varig '+hours(current.netOrdinary)+' t; overgangsår '+hours(current.netYear)+' t; netto finansieringsendring '+fmt(current.money.yearGap)+' kr. Egenoppgitt delregnskap.':'Valgt oppgave: mangler eller avvik må avklares.';
  const issueList=el('r07-issues');issueList.replaceChildren();for(const issue of [...x.invalid,...x.missing])issueList.append(make('li',issue));
  const overview=el('r07-overview');overview.replaceChildren();for(const t of visibleTasks()){const b=make('button',undefined,'econ-row');b.type='button';b.dataset.taskId=t.id;b.setAttribute('aria-current',String(t.id===selected));b.append(make('span',t.id+' · '+t.name),make('span',details.get(t.id)?.status==='complete'?'Avstemt':'Mangler'));b.addEventListener('click',()=>{selected=t.id;taskSelect.value=selected;loadRow();render();taskSelect.focus();});overview.append(b);}
 }
 const update=()=>{store();render();};
 for(const k of globalKeys){const input=el('r07-'+k);input.addEventListener(k==='basis'?'change':'input',()=>{draft[k]=input.value;if(k==='baselineControlNok')mark(input,false);update();});}
 for(const k of flags)el('r07-'+k).addEventListener('change',()=>{draft[k]=el('r07-'+k).checked;update();});
 for(const k of metaKeys)el('r07-row-'+k).addEventListener('input',()=>{ensure()[k]=el('r07-row-'+k).value;update();});
 el('r07-care-kind').addEventListener('change',()=>{ensure().careKind=el('r07-care-kind').value;update();});
 el('r07-copy-boundary').addEventListener('click',()=>{const r=ensure();r.period=draft.period;r.boundary=draft.boundary;loadRow();update();});
 el('r07-clear-task').addEventListener('click',()=>{if(!confirm('Tøm valgt oppgave?'))return;delete draft.rows[selected];loadRow();update();});
 el('r07-clear-all').addEventListener('click',()=>{if(!confirm('Nullstill hele R07-kladden? Andre simulatorer påvirkes ikke.'))return;draft=cleanDraft(null,master);group.value='all';selected=master.tasks[0].id;loadGlobals();options();update();});
 group.addEventListener('change',()=>{options();render();});taskSelect.addEventListener('change',()=>{selected=taskSelect.value;loadRow();render();});
 loadGlobals();options();group.disabled=false;taskSelect.disabled=false;el('r07-load').textContent='49 oppgaver · 9 samfunnsområder · eget kladderegister';store();render();
}
init().catch(()=>{el('r07-load').textContent='Oppgaveregisteret kunne ikke lastes. Beregning er ikke tilgjengelig.';});
