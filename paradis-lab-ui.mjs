import {assessLab,snapshot,stressComparison} from './paradis-lab.mjs';
import {scopeFor,activateScenario} from './paradis-shared.mjs';
import {shared,persist,showShared} from './paradis-shared-browser.mjs';
const el=id=>document.getElementById(id),make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const fmt=(n,u='')=>n==null||!Number.isFinite(n)?'Ukjent':n.toLocaleString('nb-NO',{maximumFractionDigits:2})+(u?' '+u:'');
const labels={reference:'Modellreferanse',unknown:'Uavklart grunnlag',gap:'Beregnet avvik',calculated:'Beregnet delregnskap'};
function line(parent,label,a,b,head=false){const row=make('div',undefined,'lab-row'+(head?' lab-head':''));row.append(make('span',label),make('strong',a),make('strong',b));parent.append(row);}
function render(){
 const scope=scopeFor(shared),a=assessLab(shared.input,scope),reference=shared.labReference,ref=reference?assessLab(reference.input,reference.scope):null;
 showShared();
 for(const [id,v,u] of [['lab-pop',shared.input.population,''],['lab-hours',a.physical.annualHours,'t/år'],['lab-area',a.physical.area,'m²'],['lab-food',a.physical.foodKcal/1e6,'mill. kcal/år']])el(id).textContent=fmt(v,u);
 const population=el('lab-population');population.replaceChildren();for(const n of Object.keys(shared.scopes).map(Number).sort((x,y)=>x-y)){const o=make('option',fmt(n,'innbyggere'));o.value=n;population.append(o);}population.value=shared.input.population;
 const list=el('lab-checks');list.replaceChildren();
 for(const c of a.checks){const card=make('article',undefined,'lab-module');const status=make('span',labels[c.status],'lab-state');status.dataset.status=c.status;const link=make('a','Åpne '+c.name);link.href=c.href;card.append(status,make('h3',c.version+' – '+c.name),make('p',c.detail),link);list.append(card);}
 el('lab-status').textContent=a.checks.filter(c=>c.status==='unknown').length+' uavklarte · '+a.checks.filter(c=>c.status==='gap').length+' med avvik · '+a.checks.filter(c=>c.status==='calculated').length+' beregnede · 2 modellreferanser';
 el('lab-reference').textContent=reference?'Referanse lagret: '+fmt(reference.input.population,'innbyggere')+'.':'Ingen referanse lagret.';
 el('lab-clear').disabled=!reference;
 const compare=el('lab-compare');compare.replaceChildren();line(compare,'Indikator','Aktivt','Referanse',true);for(const [id,label,n,u] of a.metrics){const other=ref?.metrics.find(x=>x[0]===id);line(compare,label,fmt(n,u),other?fmt(other[2],u):'–');}
 const stress=stressComparison(a),p=el('lab-stress');p.replaceChildren();el('lab-stress-status').textContent=stress?'Normaldrift og valgt svikt beregnet på samme grunnlag.':'V8 må ha fullstendige driftsdata og gyldige stressparametere.';
 if(stress){const names={foodShortageDays:['Dager med matunderskudd','dager'],energyShortageDays:['Dager med energiunderskudd','dager'],reserveDaysBelow:['Dager under reservegrensen','dager'],ordinaryGap:['Udekkede ordinære timer','t'],maintenanceBacklog:['Vedlikeholdsetterslep','t'],finalStock:['Sluttlager','kcal']};line(p,'Indikator','Normaldrift','Med svikt',true);for(const x of stress)line(p,names[x.key][0],fmt(x.normal,names[x.key][1]),fmt(x.stress,names[x.key][1]));}
}
el('lab-population').addEventListener('change',()=>{activateScenario(shared,{...shared.input,population:Number(el('lab-population').value)});persist();render();});
el('lab-save').addEventListener('click',()=>{shared.labReference=snapshot(shared.input,scopeFor(shared));persist();render();});
el('lab-clear').addEventListener('click',()=>{shared.labReference=null;persist();render();});
render();
