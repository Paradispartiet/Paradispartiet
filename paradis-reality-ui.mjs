import {national} from './paradis-national-data.mjs';
import {localMetrics,localAssessment} from './paradis-reality.mjs';
import {scopeFor} from './paradis-shared.mjs';
import {shared,persist,showShared} from './paradis-shared-browser.mjs';
const el=id=>document.getElementById(id),scope=scopeFor(shared),records=scope.reality;
const fmt=(n,u)=>n===null?'Ukjent':n.toLocaleString('nb-NO',{maximumFractionDigits:3})+' '+u;
const make=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;};
function link(url,label){const a=make('a',label);a.href=url;return a;}
const controls=new Map();
for(const m of localMetrics){
 const card=make('article',undefined,'reality-card');card.append(make('h3',m.label),make('p',m.definition,'sim-small'));
 const need=make('p');card.append(need);
 const row=records[m.id]??(records[m.id]={});const inputs={};
 for(const [key,label] of [...(m.id==='work'?[['need','Oppgaveberegnet behov ('+m.unit+')']]:[]),['available','Leverbar kapasitet ('+m.unit+')'],['period','Periode og geografisk avgrensning'],['source','Kilde / dokumentasjon']]){
  const wrapper=make('label',label),input=make(key==='source'?'textarea':'input');
  input.id=m.id+'-'+key;input.value=row[key]??'';if(key==='available'||key==='need')input.inputMode='decimal';input.maxLength=key==='source'?2000:200;
  wrapper.append(input);card.append(wrapper);inputs[key]=input;input.addEventListener('input',()=>{row[key]=input.value;persist();render();});
 }
 const checkLabel=make('label',undefined,'reality-check'),check=make('input');check.type='checkbox';check.id=m.id+'-comparable';check.checked=row.comparable===true;
 checkLabel.append(check,document.createTextNode('Samme enhet, periode, geografi og systemgrense'));card.append(checkLabel);
 check.addEventListener('change',()=>{row.comparable=check.checked;persist();render();});
 const gap=make('p',undefined,'reality-gap');gap.id=m.id+'-gap';gap.setAttribute('aria-live','polite');card.append(gap);
 controls.set(m.id,{need,gap,inputs,check,row});el('local-grid').append(card);
}
function render(){const assessed=localAssessment(shared.input,records);
 el('local-count').textContent=assessed.filter(x=>x.gap!==null).length+' / '+localMetrics.length;
 for(const m of assessed){const c=controls.get(m.id);c.need.textContent='Behov: '+fmt(m.need,m.unit);c.gap.textContent=m.gap!==null?'Scenariogap: '+fmt(m.gap,m.unit):m.status==='ugyldig'?'Ugyldig mengde':'Gap: ukjent';}}
function renderNational(){const filter=el('category').value,grid=el('national-grid');grid.replaceChildren();for(const row of national.filter(r=>!filter||r.sector===filter)){const c=make('article',undefined,'reality-card');c.append(make('h3',row.label),make('strong',fmt(row.value,row.unit)),make('p',row.id+' · '+row.period+' · '+row.status,'sim-small'),make('p',row.geography,'sim-small'),link(row.source,'Kilde'),link(row.document,'Faggrunnlag'));grid.append(c);}}
for(const name of new Set(national.map(x=>x.sector))){const o=make('option',name);o.value=name;el('category').append(o);}
el('category').addEventListener('change',renderNational);
el('clear-local').addEventListener('click',()=>{for(const c of controls.values()){for(const [key,input] of Object.entries(c.inputs)){delete c.row[key];input.value='';}c.row.comparable=false;c.check.checked=false;}persist();render();});
el('national-count').textContent=national.length;showShared();render();renderNational();
