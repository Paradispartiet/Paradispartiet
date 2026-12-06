import {areas} from './paradis-build.mjs';
import {resources,skills,calculateDelivery} from './paradis-delivery.mjs';
import {scopeFor} from './paradis-shared.mjs';
import {shared,persist,showShared} from './paradis-shared-browser.mjs';
const el=id=>document.getElementById(id),scope=scopeFor(shared);
const fmt=(n,u='')=>n==null||!Number.isFinite(n)?'–':n.toLocaleString('nb-NO',{maximumFractionDigits:3})+(u?' '+u:'');
const make=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;};
let active='housing',state=null;
const projectFields=new Map(),capFields=new Map(),checks=new Map();
const plan=()=>scope.delivery;
const row=()=>plan().projects[active]??(plan().projects[active]={});
for(const [id,name] of areas){const o=make('option',name);o.value=id;el('delivery-sector').append(o);}
function field(parent,map,key,label,prefix,update){const l=make('label',label),i=make('input');i.id=prefix+key;i.inputMode='decimal';i.maxLength=200;i.placeholder='Ukjent';l.append(i);el(parent).append(l);map.set(key,i);i.addEventListener('input',()=>{update(key,i.value);persist();render();});}
for(const [k,name,unit] of resources)field('delivery-caps',capFields,k,name+' ('+unit+'/mnd)','cap-',(key,v)=>plan().caps[key]=v);
for(const [k,label] of [['duration','Varighet (hele måneder)'],...resources.slice(2).map(([k,name])=>[k,name+' (totaltimer)'])])field('delivery-project',projectFields,k,label,'project-',(key,v)=>row()[key]=v);
for(const [id,name] of areas){const l=make('label',undefined,'delivery-check'),i=make('input');i.type='checkbox';i.id='dep-'+id;l.append(i,document.createTextNode(name));el('delivery-deps').append(l);checks.set(id,{i,l});i.addEventListener('change',()=>{row().dependencies=[...checks].filter(([key,c])=>key!==active&&c.i.checked).map(([key])=>key);persist();render();});}
function loadMonth(){const m=state?.months.find(x=>x.month===Number(el('delivery-month').value));const parent=el('delivery-load');parent.replaceChildren();if(!m)return;for(const [k,name,u] of resources){const item=make('div',undefined,'delivery-load');item.append(make('span',name),make('strong',fmt(m.used[k],u)+' / '+fmt(state.caps[k],u)));const track=make('div',undefined,'delivery-track'),bar=make('div',undefined,'delivery-bar');bar.style.width=(state.caps[k]>0?Math.min(100,m.used[k]/state.caps[k]*100):0)+'%';track.append(bar);item.append(track);parent.append(item);}}
function render(){
 state=calculateDelivery(shared.input,scope);
 const {projects,scheduled,blocked,months}=state,valid=state.status==='complete'||state.status==='partial';
 el('delivery-count').textContent=valid?scheduled.length+' / '+projects.length:'–';
 el('delivery-finish').textContent=valid?fmt(state.finish):'–';el('delivery-parallel').textContent=valid?fmt(state.peakParallel):'–';el('delivery-blocked').textContent=valid?fmt(blocked.length):'–';
 const ref=state.build.detail.find(x=>x.id===active);
 el('delivery-reference').textContent='V6: '+fmt(ref.cost,'kr')+' · '+fmt(ref.hours,'timer')+' · '+fmt(ref.material,'tonn')+'. '+(projects.some(p=>p.id===active)?'Aktiv pakke.':'Ingen kjent aktiv pakke; kontroller V6.');
 el('delivery-status').textContent=state.status==='complete'?(projects.length?'Alle aktive pakker har en beregnet plass i scenarioet.':'Ingen aktive tiltak i utfylt V6.'):state.status==='partial'?'Kun deler av planen kan gjennomføres innen oppgitte grenser.':'Ingen samlet plan: manglende eller inkonsistent grunnlag.';
 const problems=el('delivery-problems');problems.replaceChildren();for(const p of state.problems)problems.append(make('p',p,'delivery-problem'));
 for(const b of blocked)problems.append(make('p',(areas.find(a=>a[0]===b.id)?.[1]??b.id)+': '+b.reason,'delivery-problem'));
 const timeline=el('delivery-timeline');timeline.replaceChildren();
 for(const p of scheduled){const line=make('div',undefined,'delivery-line');line.append(make('strong',p.name),make('p','Måned '+p.start+'–'+p.end+(p.delay?' · '+p.delay+' mnd kapasitetsforsinkelse':'')));const track=make('div',undefined,'delivery-track'),bar=make('div',undefined,'delivery-bar');bar.style.left=(p.start-1)/Math.max(1,state.finish)*100+'%';bar.style.width=p.duration/Math.max(1,state.finish)*100+'%';track.append(bar);line.append(track);timeline.append(line);}
 el('delivery-gaps').textContent=state.uncovered.length?'V6 har fortsatt kapasitetsgap i: '+state.uncovered.join(', ')+'. Planen løser ikke dette automatisk.':'Ingen kjente positive V6-gap blant avstemte områder; ukjente områder og faktisk tjenestekvalitet kan fortsatt gjenstå.';
 const select=el('delivery-month'),old=Number(select.value);select.replaceChildren();for(const m of months){const o=make('option','Måned '+m.month);o.value=m.month;select.append(o);}select.disabled=!months.length;if(months.some(m=>m.month===old))select.value=old;loadMonth();
}
function select(id){active=id;el('delivery-sector').value=id;for(const [k,i] of projectFields)i.value=row()[k]??'';el('delivery-source').value=row().source??'';for(const [k,c] of checks){c.l.hidden=k===id;c.i.checked=k!==id&&(row().dependencies??[]).includes(k);}render();}
function load(){for(const [k,i] of capFields)i.value=plan().caps[k]??'';el('delivery-boundary').value=plan().boundary??'';el('delivery-confirmed').checked=plan().confirmed===true;select('housing');}
el('delivery-sector').addEventListener('change',()=>select(el('delivery-sector').value));el('delivery-month').addEventListener('change',loadMonth);
el('delivery-boundary').addEventListener('input',()=>{plan().boundary=el('delivery-boundary').value;persist();render();});
el('delivery-confirmed').addEventListener('change',()=>{plan().confirmed=el('delivery-confirmed').checked;persist();render();});
el('delivery-source').addEventListener('input',()=>{row().source=el('delivery-source').value;persist();render();});
el('delivery-reset').addEventListener('click',()=>{scope.delivery={projects:{},caps:{}};persist();load();});
showShared();load();
