import {farmWorkStages,readFarmWorkReference,calculateFarmWorkScenario,calculateOperationReference} from './paradis-farm-work.mjs';
const el=id=>document.getElementById(id),make=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;},fmt=n=>new Intl.NumberFormat('nb-NO',{maximumFractionDigits:3}).format(n);
const labels={soil:'Jordarbeiding',planting:'Såing og setting',fertilizer:'Gjødsling',growing:'Vekststell',harvest:'Høsting',transport:'Transport',storage:'Lagring og tørking',processing:'Sortering og foredling',maintenance:'Vedlikehold',administration:'Administrasjon'};
const option=(value,label)=>{const n=make('option',label);n.value=value;return n;};
const label=(name,n)=>{const l=make('label',name+' ');l.append(n);return l;};
const input=(type='number')=>{const n=make('input');n.type=type;if(type==='number'){n.min='0';n.step='any';}return n;};
export function mountFarmWork(){
 const host=el('farm-work-crops'),out=el('farm-work-result'),status=el('farm-work-status'),calc=el('farm-work-calculate'),accept=el('farm-work-accept'),disjoint=el('farm-work-disjoint'),opHost=el('farm-work-operation'),refs=el('farm-work-references');
 let land=null,data=null;const fields=new Map();
 const clear=()=>{out.replaceChildren();status.textContent=land?'Ikke beregnet. Arbeidsledd uten tall forblir ukjente.':'Beregn bruttoavlingsscenario først.';};
 function reset(){land=null;fields.clear();host.replaceChildren();opHost.replaceChildren();calc.disabled=true;accept.disabled=true;disjoint.disabled=true;accept.checked=false;disjoint.checked=false;clear();}
 function render(){
  host.replaceChildren();opHost.replaceChildren();fields.clear();if(!land||!data)return;
  const active=land.harvests.filter(h=>h.areaDaa>0);if(!active.length)return;
  for(const h of active){
   const card=make('details');card.dataset.workCrop=h.id;card.append(make('summary',h.label+' · '+fmt(h.areaDaa)+' daa'));
   const select=make('select');select.dataset.workField='benchmark';select.append(option('','Velg referansebruk'));
   for(const r of data.referenceFarms.filter(r=>r.production===(h.id==='potato'?'potato':'grain')))select.append(option(r.id,r.description+' · '+fmt(r.rate)+' t/daa'));
   card.append(label('Referansebruk',select));const stages={};
   for(const key of farmWorkStages){
    const box=make('details');box.dataset.workStage=key;box.append(make('summary',labels[key]));
    const state=make('select');state.dataset.workField='state';state.append(option('unknown','Ukjent'),option('scenario-person-hours','Antatt persontid'),option('not-applicable','Ikke relevant'));
    const hours=input();hours.dataset.workField='hours';hours.disabled=true;const note=input('text');note.dataset.workField='note';note.disabled=true;
    state.addEventListener('change',()=>{hours.disabled=state.value!=='scenario-person-hours';note.disabled=state.value==='unknown';hours.value='';note.value='';clear();});
    box.append(label('Status',state),label('Persontimer',hours),label('Forutsetning',note));card.append(box);stages[key]={state,hours,note};
   }
   host.append(card);fields.set(h.id,{select,stages});
  }
  const crop=make('select'),method=make('select'),passes=input(),kg=input(),note=input('text'),matches=input('checkbox'),opCalc=make('button','Beregn operasjonsreferanse'),opResult=make('p');
  opCalc.type='button';passes.value='1';opResult.setAttribute('role','status');opResult.dataset.operationResult='true';
  for(const h of active)crop.append(option(h.id,h.label));
  function methods(){method.replaceChildren(option('','Velg metode'));const group=crop.value==='potato'?'potato':'grain';for(const r of data.operations.filter(r=>r.crop==='all'||r.crop===group))method.append(option(r.id,(labels[r.stage]||r.stage)+' · '+r.method+' · '+fmt(r.rate)+' '+r.unit+' ('+r.country+', foreløpig kolonne)'));opResult.textContent='';}
  crop.addEventListener('change',methods);methods();
  for(const n of [method,passes,kg,note,matches]){n.addEventListener('input',()=>{opResult.textContent='';});n.addEventListener('change',()=>{opResult.textContent='';});}
  opCalc.addEventListener('click',()=>{
   const r=calculateOperationReference(data,land,{operationId:method.value,crop:crop.value,passes:Number(passes.value),processedKg:kg.value===''?null:Number(kg.value),note:note.value,methodMatches:matches.checked});
   opResult.textContent=r.status==='operation-reference-scenario'?fmt(r.referenceHours)+' referansetimer. Ikke verifisert persontid; ikke lagt til i arbeidssummen.':r.issues.join(' · ');
  });
  opHost.append(make('p','Enkeltoperasjoner fra nordiske håndbøker. Kun metodeeksempel; ikke legg dem automatisk oppå referansebrukets totale arbeid.'),label('Vekst',crop),label('Metode',method),label('Repetisjoner',passes),label('Behandlet kg (ved tonnbasert metode)',kg),label('Forutsetning',note),label('Metoden samsvarer',matches),opCalc,opResult);
  calc.disabled=false;accept.disabled=false;disjoint.disabled=false;clear();
 }
 function show(next){reset();if(next?.status==='hypothetical-land-conversion'){land=next;render();}}
 host.addEventListener('input',clear);host.addEventListener('change',clear);accept.addEventListener('change',clear);disjoint.addEventListener('change',clear);
 calc.addEventListener('click',()=>{
  clear();if(!data||!land)return;
  const crops={};for(const [id,f] of fields){crops[id]={benchmarkId:f.select.value,stages:Object.fromEntries(Object.entries(f.stages).map(([k,x])=>[k,{status:x.state.value,hours:x.state.value==='unknown'?null:x.state.value==='not-applicable'?0:x.hours.value===''?null:Number(x.hours.value),note:x.note.value}]))};}
  const r=calculateFarmWorkScenario(data,land,{basis:'scenario',period:'Illustrativt avlingsår',boundary:'Areal, arbeidsledd og etterbehandling',acceptNonLocalBenchmark:accept.checked,disjointStages:disjoint.checked,crops});
  if(r.status!=='farm-work-planning-scenario'){status.textContent=r.issues.join(' · ');return;}
  status.textContent='Illustrativt arbeidsregnskap, ikke målt lokal arbeidsinnsats.';
  for(const [k,text] of [['benchmark','Referansebruk: '+fmt(r.benchmarkHours)+' timer'],['subtotal','Oppgitte arbeidsledd: '+fmt(r.stageSubtotalHours)+' persontimer'],['complete',r.completeStageHours===null?'Full leddsum: ukjent ('+r.unknownStages+' ukjente ledd)':'Full leddsum: '+fmt(r.completeStageHours)+' antatte persontimer']]){const p=make('p',text);p.dataset.workResult=k;out.append(p);}
  out.append(make('p','Referansetimer og leddsum er alternative regnskapsnivåer, ikke additive. Ingen frigjort kapasitet eller faktisk arbeidsmengde er beregnet.'));
 });
 const read=async n=>{const r=await fetch('docs/'+n);if(!r.ok)throw Error(n);return r.json();};
 Promise.all(['REGJERING-JORDBRUK-ARBEIDSREFERANSER-R128.json','REGJERING-ASERAL-ARBEIDSFORDELING-R127.json','REGJERING-ASERAL-JORDBRUK-R125.json'].map(read)).then(regs=>{
  data=readFarmWorkReference(...regs);
  const link=make('a',data.source.title+' · trykte s. 165–168');link.href=data.source.url;
  refs.append(link,make('p','Historisk 2020: '+fmt(data.historicalTotal)+' timer, delposter '+fmt(data.historicalComponents)+' timer. Avrundingsforskjellen beholdes.'),make('p','30 referansebruk, 26 operasjoner. Teksttabeller kontrollert; visuell PDF-etterkontroll gjenstår.'));
  for(const [title,rows] of [['Referansebruk',data.referenceFarms],['Operasjoner',data.operations]]){const d=make('details');d.append(make('summary',title+' · '+rows.length));for(const r of rows)d.append(make('p',(r.description||r.method)+' · '+fmt(r.rate)+' '+r.unit+' · '+(r.totalHours?fmt(r.totalHours)+' timer på bruket':r.country+' (foreløpig kolonne)')+' · s. '+r.page));refs.append(d);}
  render();
 }).catch(()=>{refs.textContent='Arbeidsreferansene kunne ikke lastes.';});
 reset();return {show,reset};
}
