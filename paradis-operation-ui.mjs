import {sections,shockFields,shockDefaults,calculateOperation} from './paradis-operation.mjs';
import {scopeFor} from './paradis-shared.mjs';
import {shared,persist,showShared} from './paradis-shared-browser.mjs';
const el=id=>document.getElementById(id),scope=scopeFor(shared),plan=()=>scope.operation;
const fmt=(n,u='')=>n==null||!Number.isFinite(n)?'–':n.toLocaleString('nb-NO',{maximumFractionDigits:2})+(u?' '+u:'');
const make=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;};
let active='food',result;
const row=()=>plan().rows[active]??(plan().rows[active]={});
function addField(parent,key,label,value,prefix,update){const l=make('label',label),i=make('input');i.id=prefix+key;i.value=value??'';i.placeholder='Ukjent';i.inputMode='decimal';i.maxLength=200;l.append(i);parent.append(l);i.addEventListener('input',()=>{update(i.value);persist();render();});}
for(const [id,name] of sections){const o=make('option',name);o.value=id;el('op-section').append(o);}
function lines(id,rows){const p=el(id);p.replaceChildren();for(const [label,value] of rows){const line=make('div',undefined,'op-line');line.append(make('span',label),make('strong',value));p.append(line);}}
function dayDetail(){const d=result?.days[Number(el('op-day').value)-1];lines('op-detail',d?[['Matbehov',fmt(d.foodNeed,'kcal')],['Udekket matenergi',fmt(d.foodGap,'kcal')],['Lager ved dagens slutt',fmt(d.stock,'kcal')],['Udekket boligenergi',fmt(d.energyGap,'kWh')],...d.labor.flatMap(l=>[[l.name+' – udekket ordinær drift',fmt(l.ordinaryGap,'t')],[l.name+' – etterslep',fmt(l.backlog,'t')]])]:[]);}
function chart(){const parent=el('op-chart');parent.replaceChildren();if(!result.summary)return;const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 350 105');svg.setAttribute('class','op-chart');svg.setAttribute('role','img');svg.setAttribute('aria-label','Matlager ved slutten av hver dag');const max=Math.max(1,...result.days.map(d=>d.stock));const line=document.createElementNS(ns,'polyline');line.setAttribute('points',result.days.map((d,i)=>(5+i*340/364)+','+(85-d.stock/max*76)).join(' '));line.setAttribute('fill','none');line.setAttribute('stroke','#87a995');line.setAttribute('stroke-width','2');svg.append(line);for(const [x,label] of [[5,'Dag 1'],[300,'Dag 365']]){const t=document.createElementNS(ns,'text');t.setAttribute('x',x);t.setAttribute('y',102);t.textContent=label;svg.append(t);}parent.append(svg);}
function render(){
 result=calculateOperation(shared.input,plan());const s=result.summary;
 el('op-status').textContent=s?'365 dager beregnet. Scenario, ikke verifisert drift.':'Ingen samlet beregning før alle delregnskap er utfylt.';
 el('op-problems').replaceChildren(...result.problems.map(p=>make('p',p,'op-warning')));
 for(const [id,key,u] of [['op-food-days','foodShortageDays',''],['op-energy-days','energyShortageDays',''],['op-hours','ordinaryGap','t'],['op-backlog','maintenanceBacklog','t']])el(id).textContent=fmt(s?.[key],u);
 lines('op-summary',[['Matbehov normaldag',fmt(result.reference.food,'kcal')],['Boligenergi normaldag',fmt(result.reference.energy,'kWh')],['Matunderskudd totalt',fmt(s?.foodGap,'kcal')],['Dager under ønsket reserve',fmt(s?.reserveDaysBelow)],['Første dag med matunderskudd',fmt(s?.firstFoodShortage)],['Lager ved årets slutt',fmt(s?.finalStock,'kcal')],['Tap i ny mattilførsel',fmt(s?.foodLoss,'kcal')],['Overskytende mengde utenfor lager',fmt(s?.overflow,'kcal')],['Energiunderskudd totalt',fmt(s?.energyGap,'kWh')]]);
 lines('op-finance',[['Årlige driftsutgifter',fmt(s?.expenses,'kr')],['Årlige ordinære inntekter',fmt(s?.income,'kr')],['Netto driftsfinansieringsgap',fmt(s?.publicGap,'kr')]]);
 const select=el('op-day'),old=select.value;select.replaceChildren();for(const d of result.days){const o=make('option','Dag '+d.day);o.value=d.day;select.append(o);}select.disabled=!s;if(old&&s)select.value=old;chart();dayDetail();
}
function select(id){active=id;el('op-section').value=id;el('op-fields').replaceChildren();for(const [key,label] of sections.find(x=>x[0]===id)[2])addField(el('op-fields'),key,label,row()[key],'op-',v=>row()[key]=v);el('op-source').value=row().source??'';render();}
function load(){if(!plan().shock)plan().shock={...shockDefaults};el('op-shock').replaceChildren();for(const [k,l] of shockFields)addField(el('op-shock'),k,l,plan().shock[k],'shock-',v=>plan().shock[k]=v);el('op-boundary').value=plan().boundary??'';el('op-confirmed').checked=plan().confirmed===true;select('food');}
el('op-section').addEventListener('change',()=>select(el('op-section').value));el('op-day').addEventListener('change',dayDetail);
el('op-source').addEventListener('input',()=>{row().source=el('op-source').value;persist();render();});
el('op-boundary').addEventListener('input',()=>{plan().boundary=el('op-boundary').value;persist();render();});
el('op-confirmed').addEventListener('change',()=>{plan().confirmed=el('op-confirmed').checked;persist();render();});
el('op-reset').addEventListener('click',()=>{scope.operation={rows:{},shock:{...shockDefaults}};persist();load();});
showShared();load();
