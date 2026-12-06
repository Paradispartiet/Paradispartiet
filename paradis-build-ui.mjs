import {areas,modes,calculateBuild} from './paradis-build.mjs';
import {scopeFor} from './paradis-shared.mjs';
import {shared,persist,showShared} from './paradis-shared-browser.mjs';
const el=id=>document.getElementById(id),scope=scopeFor(shared);
const fmt=(n,u)=>n==null||!Number.isFinite(n)?'–':n.toLocaleString('nb-NO',{maximumFractionDigits:2})+' '+u;
const controls=new Map();let active='housing';
for(const [id,name] of areas){const o=document.createElement('option');o.value=id;o.textContent=name;el('build-sector').append(o);}
function field(key,label,parent){const l=document.createElement('label');l.textContent=label;const input=document.createElement('input');input.id='b-'+key;input.inputMode='decimal';input.placeholder='Ukjent';input.maxLength=200;l.append(input);parent.append(l);controls.set(key,{input,label:l});input.addEventListener('input',()=>{row()[key]=input.value;persist();render();});}
function row(){return scope.build[active]??(scope.build[active]={});}
for(const [k,l] of [['need','Behov'],['existing','Eksisterende kapasitet'],['loss','Kapasitet som bortfaller']])field(k,l,el('build-fields'));
for(const [id,name] of modes){const section=document.createElement('section');section.className='build-mode';const h=document.createElement('h3');h.textContent=name;section.append(h);const group=document.createElement('div');group.className='econ-fields';for(const [suffix,label] of [['Qty','Tiltaksmengde'],['Cost','Kr per enhet'],['Hours','Arbeidstimer per enhet'],['Material','Materialtonn per enhet']])field(id+suffix,label,group);section.append(group);el('build-modes').append(section);}
function render(){
 const x=calculateBuild(shared.input,scope),s=x.detail.find(d=>d.id===active);
 el('build-ready').textContent=x.ready+' / '+areas.length;
 el('build-total-status').textContent=x.ready!==areas.length?'Samlet prosjektinnsats avventer alle kapasitetsregnskap.':!x.commonBoundary?'Samlet prosjektinnsats avventer identisk felles geografi, periode og prisår.':'Felles avgrensning oppgitt; ukjente innsatsfaktorer blokkerer fortsatt den aktuelle summen.';
 for(const [id,key,unit] of [['build-cost','cost','kr'],['build-hours','hours','t'],['build-material','material','tonn']])el(id).textContent=fmt(x[key],unit);
 for(const [id,key,unit] of [['build-need','need',s.unit],['build-existing','existing',s.unit],['build-final','final',s.unit],['build-gap','gap',s.unit],['sector-cost','cost','kr'],['sector-hours','hours','t'],['sector-material','material','tonn']])el(id).textContent=fmt(s[key],unit);
 el('build-warning').textContent=s.overlap?'Tap, gjenbruk og rehabilitering overstiger eksisterende kapasitet.':s.gap===null?'Kapasitetsgap ukjent: fyll ut mengder, kilde, periode og avgrensning.':s.gap>0?'Behov gjenstår etter tiltak.':'Beregnet kapasitet dekker modellbehovet; faktisk tilgang og kvalitet er ikke dokumentert.';
 const list=el('build-overview');list.replaceChildren();for(const d of x.detail){const b=document.createElement('button');b.type='button';b.className='econ-row';b.setAttribute('aria-current',String(d.id===active));const a=document.createElement('span'),v=document.createElement('span');a.textContent=d.name;v.textContent=d.gap===null?'Ukjent gap':fmt(d.gap,d.unit);b.append(a,v);b.addEventListener('click',()=>{select(d.id);el('build-sector').focus();});list.append(b);}
}
function select(id){active=id;el('build-sector').value=id;const d=areas.find(a=>a[0]===id);el('build-unit').textContent='Kapasitetsenhet: '+d[2];el('housing-ref').textContent=id==='housing'?'Behov og eksisterende sammenlignbart areal hentes fra V1/V5.':'Behov og eksisterende kapasitet må oppgis i samme enhet.';
 for(const [k,{input,label}] of controls){input.value=row()[k]??'';label.hidden=id==='housing'&&(k==='need'||k==='existing');}
 el('build-period').value=row().period??'';el('build-source').value=row().source??'';el('build-comparable').checked=row().comparable===true;render();}
el('build-sector').addEventListener('change',()=>select(el('build-sector').value));
for(const k of ['period','source'])el('build-'+k).addEventListener('input',()=>{row()[k]=el('build-'+k).value;persist();render();});
el('build-comparable').addEventListener('change',()=>{row().comparable=el('build-comparable').checked;persist();render();});
el('reset-build').addEventListener('click',()=>{scope.build={};persist();select('housing');});
showShared();select('housing');
