import {reconcileMaterials,materialFields} from './paradis-material-resources.mjs';
import {shared} from './paradis-shared-browser.mjs';
const el=id=>document.getElementById(id),make=(t,s)=>{const e=document.createElement(t);if(s!==undefined)e.textContent=s;return e;};
const host=el('material-fields'),status=el('material-status'),result=el('material-result');
let society=null,serial=0;
const entries=[];
const clear=()=>{result.replaceChildren();status.textContent='Ikke beregnet.';document.dispatchEvent(new CustomEvent('paradis-material-scenario',{detail:null}));};
const section=(p,title,open=false)=>{const d=make('details');d.open=open;d.append(make('summary',title));p.append(d);return d;};
function field(p,k,label,kind='number'){const l=make('label',label+' '),i=make('input');i.type=kind;i.dataset.materialField=k;if(kind==='number'){i.min='0';i.step='any';i.placeholder='Ukjent';i.inputMode='decimal';}i.style.maxWidth='100%';i.style.boxSizing='border-box';l.append(i);p.append(l);return i;}
const read=i=>i.type==='checkbox'?i.checked:i.type==='number'?(i.validity.badInput?NaN:i.value.trim()===''?null:Number(i.value)):i.value.trim();
const readAll=o=>Object.fromEntries(Object.entries(o).map(([k,i])=>[k,read(i)]));
const b=section(host,'Felles periode og avgrensning',true);
const basis={period:field(b,'period','År/periode','text'),boundary:field(b,'boundary','Systemgrense','text')};
for(const [k,label] of Object.entries({disjointMaterials:'Materialklassene overlapper ikke',sameMassBasis:'Alle strømmer bruker samme materialkvalitet og massegrunnlag',completeBoundary:'Alle relevante strømmer er behandlet, også ukjente',disjointDisposal:'Gjenvinningsrester er ikke ført på nytt som annen sluttbehandling'}))basis[k]=field(b,k,label,'checkbox');
const list=section(host,'Materialklasser',true);
const groups={raw:'Råvarer og lager',manufacturing:'Produksjon',product:'Produktlager og installasjon',use:'Materialer i bruk og ombruk',waste:'Avfall og sluttbehandling',recycling:'Gjenvinningsprosess',demand:'Materialbehov etter formål'};
el('material-add').addEventListener('click',()=>{
 if(entries.length>=60)return;
 const id='material-'+(++serial),d=section(list,'Ny materialklasse',true);d.dataset.materialRow=id;
 const meta={label:field(d,'label','Materialnavn (f.eks. konstruksjonsvirke)','text'),specification:field(d,'specification','Kvalitet og massegrunnlag','text'),source:field(d,'source','Kilde eller scenarioforutsetning','text')};
 meta.label.addEventListener('input',()=>{d.querySelector('summary').textContent=meta.label.value.trim()||'Ny materialklasse';});
 const values={};for(const [key,fs] of Object.entries(materialFields)){const group=section(d,groups[key]);for(const [k,label] of Object.entries(fs))values[k]=field(group,k,label+' (kg)');}
 const remove=make('button','Fjern materialklasse');remove.type='button';const entry={id,d,meta,values};remove.addEventListener('click',()=>{entries.splice(entries.indexOf(entry),1);d.remove();clear();});d.append(remove);entries.push(entry);clear();
});
function unlink(){society=null;el('material-society-link').textContent='Intet aktivt samfunnsregnskap. Materialscenario kan beregnes selvstendig.';clear();}
document.addEventListener('paradis-society-scenario',e=>{if(!e.detail){unlink();return;}society=e.detail;el('material-society-link').textContent='Samfunnsregnskap tilkoblet · '+society.period+' · '+society.boundary;clear();});
el('lab-population').addEventListener('change',unlink);
el('material-copy-boundary').addEventListener('click',()=>{if(!society)return;basis.period.value=society.period;basis.boundary.value=society.boundary;clear();});
host.addEventListener('input',clear);host.addEventListener('change',clear);
const fmt=v=>v===null?'Ukjent':v.toLocaleString('nb-NO',{maximumFractionDigits:2});
el('material-calculate').addEventListener('click',()=>{
 clear();
 const p={basis:'scenario',days:365,population:shared.input.population,...readAll(basis),materials:entries.map(x=>({id:x.id,...readAll(x.meta),values:readAll(x.values)}))};
 const r=reconcileMaterials(p,society);
 if(r.status==='incomplete'){status.textContent=r.issues.join(' · ');return;}
 status.textContent=({'material-gap-scenario':'Masseavvik eller udekket materialbehov','partial-material-scenario':'Delvis materialscenario – ukjente strømmer','reconciled-material-scenario':'Avstemt materialscenario – ikke målt kapasitet'})[r.status];
 document.dispatchEvent(new CustomEvent('paradis-material-scenario',{detail:r}));
 const dl=make('dl');function row(p,k,label,v,unit='kg'){p.append(make('dt',label));const d=make('dd',fmt(v)+(v===null?'':' '+unit));d.dataset.materialResult=k;p.append(d);}
 const names={installed:'Installert materialmasse',recovered:'Gjenvunnet brukbar råvare',directReuse:'Direkte ombruk',repair:'Installert ved reparasjon',manufacturingInput:'Råvare til produksjon',netStockAddition:'Netto endring i materiallager i bruk'};
 for(const [k,t] of Object.entries(r.totals)){row(dl,k,names[k],t.value);if(t.value===null)row(dl,k+'-known','Kjent delsum',t.knownSubtotal);}
 result.append(dl);
 for(const x of r.rows){const d=section(result,x.label,true),a=make('dl');for(const [k,v] of Object.entries(x.accounts))row(a,x.id+'-'+k,({raw:'Råvarelager',manufacturing:'Produksjon',product:'Produktlager',use:'Materiale i bruk',retirement:'Uttak fra bruk',waste:'Avfall',recycling:'Gjenvinning',external:'Samlet ytre massebalanse'})[k]+' – avvik',v.differenceKg);for(const [k,v] of Object.entries(x.needs))row(a,x.id+'-need-'+k,({build:'Bygg',industry:'Industri',other:'Øvrige produkter',repair:'Reparasjon'})[k]+' – installert minus behov',v);row(a,x.id+'-yield','Andel faktisk tilbakeført i scenariet',x.recycleYield===null?null:x.recycleYield*100,'%');d.append(a);}
 result.append(make('p','Massebalanse viser ikke materialkvalitet, sertifisering, sesongkapasitet eller faktisk selvforsyning. Ombruk gir ikke automatisk beregnet spart nyproduksjon.'));
});
(async()=>{const h=el('material-reference-rows');try{const response=await fetch('docs/REGJERING-MATERIALREFERANSER-R180.json');if(!response.ok)throw Error();const data=await response.json();if(data.scope!=='national-context-not-local-flow'||data.rows.length!==27)throw Error();for(const x of data.rows){const p=make('p',x.year+' · '+(x.flow?({extraction:'Uttak',import:'Import',export:'Eksport'})[x.flow]+' · ':'')+x.metric+': '+fmt(x.value)+' '+x.unit+' '),a=make('a','SSB');a.href=x.source;p.append(a);h.append(p);}}catch{h.textContent='Referanser kunne ikke lastes.';}})();
