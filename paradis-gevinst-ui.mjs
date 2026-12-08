import {reconcileGains,gainKinds} from './paradis-omstillings-gains.mjs';
import {readCoordination,packageOverlaps} from './paradis-omstillings-coordination.mjs';
import {cleanGainDraft,readGainDraft,saveGainDraft,toGainPlan,emptyRow,metaKeys,flagKeys} from './paradis-gevinst-draft.mjs';
const el=id=>document.getElementById(id),make=(tag,t,c)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(c)n.className=c;return n;};
const names={boundary:'Systemgrense',baselinePeriod:'Førperiode (helt driftsår)',comparisonPeriod:'Etterperiode (helt driftsår)',transitionPeriod:'Overgangens analysevindu',priceYear:'Prisår',source:'Kilde og metode',definition:'Måleavgrensning',componentIds:'Komponent-ID-er (små bokstaver, komma mellom)',baseline:'Førgrunnlag',recurring:'Varig drift etter',transition:'Ekstra overgangsforbruk',investment:'Netto ekstra investering (kr)',material:'Materialkode (små bokstaver)',reason:'Begrunnelse'};
const units={minutes:'minutter',kWh:'kWh',nok:'kr',materials:'kg per materialtype'},labels={minutes:'Arbeid',kWh:'Energi',nok:'Penger',materials:'Materialer'};
const flags={comparable:'Sammenlignbar periode, grense og leveranse er avstemt.',qualityProtected:'Tjenestekvalitet, sikkerhet og grunnrettigheter er ivaretatt.',overlapReviewed:'Overlapp og felleskomponenter er kontrollert.'};
const storage={getItem:k=>sessionStorage.getItem(k),setItem:(k,v)=>sessionStorage.setItem(k,v)};
const get=async n=>{const r=await fetch('docs/'+n+'.json');if(!r.ok)throw Error('Register utilgjengelig');return r.json();};
const fmt=n=>n.toLocaleString('nb-NO',{maximumFractionDigits:2});
async function init(){
 const [registry,master]=await Promise.all([get('REGJERING-OMSTILLINGSSAMORDNING-R074'),get('REGJERING-OPPGAVEREGISTER-1000')]),model=readCoordination(registry,master);
 let d=readGainDraft(storage,registry),current=d.selected[0]||registry.packages[0].id;
 const select=el('gain-package'),rowBox=el('gain-row'),selection=el('gain-selection');
 const row=()=>d.rows[current]??(d.rows[current]=emptyRow());
 const save=()=>{el('gain-storage').textContent=saveGainDraft(storage,d,registry)?'Kladd lagret lokalt i denne nettleserfanens økt.':'Lokal lagring utilgjengelig; kladd beholdes på siden.';render();};
 function field(parent,id,key,obj,unit=''){
  const label=make('label',(names[key]||key)+(unit?' ('+unit+')':'')),input=make(['source','definition','reason','componentIds'].includes(key)?'textarea':'input');input.id=id;input.value=obj[key]||'';input.maxLength=2000;
  if(['baseline','recurring','transition','investment','priceYear'].includes(key)){input.inputMode='numeric';input.maxLength=20;}
  label.append(input);parent.append(label);input.addEventListener('input',()=>{obj[key]=input.value;save();});return input;
 }
 function options(parent,id,items,value,change){const label=make('label'),s=make('select');s.id=id;for(const [k,t] of items){const o=make('option',t);o.value=k;s.append(o);}s.value=value;label.append(s);parent.append(label);s.addEventListener('change',()=>change(s.value));return s;}
 function globals(){const list=el('gain-global');list.replaceChildren();for(const k of [...metaKeys,'source'])field(list,'gain-global-'+k,k,d);
  const b=make('label','Grunnlag');list.append(b);options(b,'gain-basis',[['scenario','Scenario / egne forutsetninger'],['observed','Observert (egenoppgitt)']],d.basis,v=>{d.basis=v;save();});
  const fs=el('gain-flags');fs.replaceChildren();for(const k of flagKeys){const l=make('label',undefined,'r07-check'),i=make('input');i.type='checkbox';i.id='gain-flag-'+k;i.checked=d[k];l.append(i,document.createTextNode(flags[k]));fs.append(l);i.addEventListener('change',()=>{d[k]=i.checked;save();});}}
 function pick(){selection.replaceChildren();select.replaceChildren();for(const p of registry.packages){const l=make('label',undefined,'r07-check'),c=make('input');c.type='checkbox';c.id='gain-select-'+p.id;c.checked=d.selected.includes(p.id);l.append(c,document.createTextNode(p.id+' · '+p.name));selection.append(l);c.addEventListener('change',()=>{d.selected=registry.packages.map(x=>x.id).filter(id=>id===p.id?c.checked:d.selected.includes(id));if(!d.selected.includes(current))current=d.selected[0]||p.id;pick();loadRow();save();});if(d.selected.includes(p.id)){const o=make('option',p.id+' · '+p.name);o.value=p.id;select.append(o);}}select.disabled=!d.selected.length;select.value=current;}
 function metricFields(parent,prefix,e,kind){for(const k of ['source','definition','componentIds','baseline','recurring','transition',...(kind==='nok'?['investment']:[])])field(parent,prefix+'-'+k,k,e,['baseline','recurring','transition'].includes(k)?(kind==='materials'?'kg':units[kind]):'');}
 function metrics(){
  const list=el('gain-metrics');list.replaceChildren();
  for(const k of gainKinds){const e=row().metrics[k],details=make('details');details.id='gain-metric-'+k;details.open=true;details.append(make('summary',labels[k]+' · '+units[k]));const fields=make('div',undefined,'r07-form');details.append(fields);list.append(details);
   options(fields,'gain-state-'+k,[['','Uavklart'],['measured','Målepost / scenariotall'],['na','Ikke relevant']],e.state,v=>{e.state=v;metrics();save();});
   if(e.state==='na')field(fields,'gain-'+k+'-reason','reason',e);
   if(e.state!=='measured')continue;
   if(k!=='materials'){metricFields(fields,'gain-'+k,e,k);continue;}
   e.items.forEach((item,i)=>{const set=make('fieldset');set.append(make('legend','Materiale '+(i+1)));const form=make('div',undefined,'r07-form');set.append(form);field(form,'gain-material-'+i+'-material','material',item);metricFields(form,'gain-material-'+i,item,k);const del=make('button','Fjern materialpost');del.type='button';del.addEventListener('click',()=>{e.items.splice(i,1);metrics();save();});set.append(del);fields.append(set);});
   const add=make('button','Legg til materialtype');add.type='button';add.id='gain-add-material';add.disabled=e.items.length>=30;add.addEventListener('click',()=>{e.items.push({material:'',source:'',definition:'',componentIds:'',baseline:'',recurring:'',transition:'',investment:''});metrics();save();});fields.append(add);
  }
 }
 function loadRow(){rowBox.hidden=!d.selected.includes(current);if(rowBox.hidden){el('gain-hypothesis').textContent='Velg minst én pakke.';el('gain-boundary-note').textContent='';return;}const p=registry.packages.find(p=>p.id===current);el('gain-hypothesis').textContent=p.hypothesis;el('gain-boundary-note').textContent=p.boundary+' Vern: '+p.safeguard;const list=el('gain-row-meta');list.replaceChildren();for(const k of metaKeys)field(list,'gain-row-'+k,k,row());metrics();}
 function render(){const x=reconcileGains(registry,toGainPlan(d,registry)),tot=x.totals;el('gain-count').textContent=x.detail.filter(r=>r.status==='complete').length+' / '+d.selected.length+' valgte pakker avstemt';el('gain-status').textContent=x.status==='reconciled'?'Avstemt '+(x.basis==='scenario'?'scenario':'egenoppgitt målegrunnlag')+' – ikke verifisert gevinst.':x.status==='invalid'?'Avstemmingsfeil – samlet resultat holdes tilbake.':'Ufullstendig grunnlag – samlet resultat holdes tilbake.';
  const list=el('gain-results');list.replaceChildren();function result(name,unit,v,div=1){const b=make('div',undefined,'gain-result');b.append(make('span',name),make('strong',v?fmt(v.steadyGain/div)+' '+unit:'Ukjent / ikke relevant'),make('span',v?'Første driftsår: '+fmt(v.yearGain/div)+' '+unit:'Første driftsår: ukjent'));list.append(b);}
  result('Varig arbeidsgevinst','timer',tot?.minutes,60);result('Varig energigevinst','kWh',tot?.kWh);result('Varig utbetalingsgevinst','kr',tot?.nok);if(tot?.materials){for(const [code,v] of Object.entries(tot.materials))result('Materiale: '+code,'kg',v);}else result('Materialer','kg',null);
  const issues=el('gain-issues');issues.replaceChildren();for(const issue of [...x.invalid,...x.missing])issues.append(make('li',issue));
  const overlaps=el('gain-overlaps');overlaps.replaceChildren();const pairs=model.overlaps.filter(o=>d.selected.includes(o.a)&&d.selected.includes(o.b));for(const o of pairs)overlaps.append(make('p',o.a+' / '+o.b+' · '+[...o.tasks,...o.resources].join(', ')));if(!pairs.length)overlaps.append(make('p','Ingen registrerte pakkeoverlapp i valgt utvalg.'));
 }
 select.addEventListener('change',()=>{current=select.value;loadRow();render();});
 el('gain-copy').addEventListener('click',()=>{for(const k of metaKeys)row()[k]=d[k];loadRow();save();});
 el('gain-reset').addEventListener('click',()=>{if(!confirm('Nullstill bare gevinstkladden?'))return;d=cleanGainDraft(null,registry);current=registry.packages[0].id;globals();pick();loadRow();save();});
 globals();pick();loadRow();save();el('gain-load').textContent='8 samordningspakker · 4 målearter · separat kladd';
}
init().catch(()=>{el('gain-load').textContent='Registeret kunne ikke lastes. Beregning utilgjengelig.';});
