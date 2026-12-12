import {reconcileIndustry,reconcileInfrastructure,plantFields,processFields,componentFields,productFields,waterFields} from './paradis-industry-infrastructure.mjs';
import {shared} from './paradis-shared-browser.mjs';
const el=id=>document.getElementById(id),make=(tag,t)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e;};
const fmt=v=>v===null?'Ukjent':v.toLocaleString('nb-NO',{maximumFractionDigits:2});
let society=null,materials=null,industry=null,serial=0;
const clear=(id)=>{el(id+'-result').replaceChildren();el(id+'-status').textContent='Ikke beregnet.';};
function clearWater(){clear('infrastructure');document.dispatchEvent(new CustomEvent('paradis-infrastructure-scenario',{detail:null}));}
function clearIndustry(){industry=null;clear('industry');document.dispatchEvent(new CustomEvent('paradis-industry-scenario',{detail:null}));clearWater();el('infrastructure-industry-link').textContent='Intet aktivt industriregnskap.';}
function section(p,title,open=false){const d=make('details');d.open=open;d.append(make('summary',title));p.append(d);return d;}
function field(p,k,label,kind='number'){
 const l=make('label',label+' '),i=make(kind==='select'?'select':'input');i.dataset.productionField=k;
 if(kind!=='select'){i.type=kind;if(kind==='number'){i.min='0';i.step='any';i.placeholder='Ukjent';i.inputMode='decimal';}}
 i.style.maxWidth='100%';i.style.boxSizing='border-box';l.append(i);p.append(l);return i;
}
const read=i=>i.type==='checkbox'?i.checked:i.type==='number'?(i.validity.badInput?NaN:i.value.trim()===''?null:Number(i.value)):i.value.trim();
const readAll=o=>Object.fromEntries(Object.entries(o).map(([k,i])=>[k,read(i)]));
const nums=(p,o)=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,field(p,k,v)]));
const source=p=>field(p,'source','Kilde eller scenarioforutsetning','text');
const button=(p,t,fn,clearFn)=>{const b=make('button',t);b.type='button';b.addEventListener('click',()=>{fn();clearFn();});p.append(b);};
function common(p,extras){const d=section(p,'Felles år og systemgrense',true);const f={period:field(d,'period','År/periode','text'),boundary:field(d,'boundary','Systemgrense','text')};for(const [k,v] of Object.entries({disjointWork:'Persontid telles bare én gang',disjointResources:'Ressurser telles bare én gang',completeBoundary:'Alle relevante strømmer er behandlet, også ukjente',...extras}))f[k]=field(d,k,v,'checkbox');return f;}
const ih=el('industry-fields'),wh=el('infrastructure-fields');
const ib=common(ih,{sameMaterialBasis:'Material-ID og kvalitet samsvarer med R18',disjointProducts:'Produktenheter overlapper ikke'}),wb=common(wh,{sameWaterBasis:'Samme vannvolumgrunnlag',disjointWater:'Adskilte vannstrømmer'});
const lists={plants:[],products:[],processes:[]};
function choices(i,entries){const previous=i.value;i.replaceChildren();for(const [id,label] of [['','Velg'],...entries.map(e=>[e.id,e.f.label.value.trim()||e.id])]){const o=make('option',label);o.value=id;i.append(o);}i.value=entries.some(e=>e.id===previous)?previous:'';}
function refresh(){for(const x of lists.processes){choices(x.f.plantId,lists.plants);choices(x.f.productId,lists.products);}}
function dynamic(p,key,caption,build){if(lists[key].length>=300)return;const id=key+'-'+(++serial),d=section(p,caption+' '+serial,true);d.dataset.industryRow=key;const x={id,d,components:[]};x.f=build(d,x);lists[key].push(x);x.f.label.addEventListener('input',refresh);button(d,'Fjern '+caption.toLowerCase(),()=>{lists[key].splice(lists[key].indexOf(x),1);d.remove();refresh();},clearIndustry);refresh();}
const plants=section(ih,'Maskinpark'),products=section(ih,'Produkter og ferdigvarelager'),processes=section(ih,'Produksjonsprosesser');
button(plants,'Legg til maskin',()=>dynamic(plants,'plants','Maskin',d=>({label:field(d,'label','Navn','text'),source:source(d),...nums(d,plantFields)})),clearIndustry);
button(products,'Legg til produkt',()=>dynamic(products,'products','Produkt',d=>({label:field(d,'label','Navn','text'),specification:field(d,'specification','Funksjon og kvalitet','text'),source:source(d),...nums(d,productFields)})),clearIndustry);
button(processes,'Legg til prosess',()=>dynamic(processes,'processes','Prosess',(d,x)=>{
 const f={label:field(d,'label','Navn','text'),source:source(d),plantId:field(d,'plantId','Maskin','select'),productId:field(d,'productId','Produkt','select'),...nums(d,processFields)};
 const c=section(d,'Materialer per produksjonsserie',true);
 button(c,'Legg til materiallinje',()=>{if(x.components.length>=300)return;const id='component-'+(++serial),box=section(c,'Materiallinje',true),entry={id,f:{materialId:field(box,'materialId','Material-ID fra R18 eller egen ID','text'),specification:field(box,'specification','Eksakt materialkvalitet','text'),source:source(box),...nums(box,componentFields)}};x.components.push(entry);button(box,'Fjern materiallinje',()=>{x.components.splice(x.components.indexOf(entry),1);box.remove();},clearIndustry);},clearIndustry);return f;
}),clearIndustry);
const ws=source(wh),wf={};
const groups=[['Råvann og behandling',0,8],['Rentvann og fordeling',8,19],['Behov og retur',19,25],['Avløpsnett og rensing',25,32],['Anleggskapasitet og ressurser',32,38]];
for(const [label,start,end] of groups)Object.assign(wf,nums(section(wh,label),Object.fromEntries(Object.entries(waterFields).slice(start,end))));
ih.addEventListener('input',clearIndustry);ih.addEventListener('change',clearIndustry);wh.addEventListener('input',clearWater);wh.addEventListener('change',clearWater);
function sync(){el('industry-link').textContent=(society?'R17 tilkoblet':'R17 ikke tilkoblet')+' · '+(materials?'R18 tilkoblet':'R18 ikke tilkoblet');clearIndustry();}
document.addEventListener('paradis-society-scenario',e=>{society=e.detail||null;sync();});
document.addEventListener('paradis-material-scenario',e=>{materials=e.detail||null;sync();});
el('lab-population').addEventListener('change',()=>{society=null;materials=null;sync();});
function copy(f,r){if(!r)return;f.period.value=r.period;f.boundary.value=r.boundary;}
el('industry-copy').addEventListener('click',()=>{copy(ib,society||materials);clearIndustry();});
el('infrastructure-copy').addEventListener('click',()=>{copy(wb,industry||society);clearWater();});
const plan=f=>({basis:'scenario',days:365,population:shared.input.population,...readAll(f)});
function render(id,r,entries){const s=el(id+'-status'),out=el(id+'-result');if(r.status==='incomplete'){s.textContent=r.issues.join(' · ');return false;}s.textContent=r.status.includes('-gap-')?'Avvik i scenario':r.status.startsWith('partial-')?'Delvis scenario – ukjent grunnlag':'Avstemt årsscenario – ikke målt kapasitet';const dl=make('dl');for(const [label,v,unit=''] of entries){dl.append(make('dt',label),make('dd',fmt(v)+(v===null?'':' '+unit)));}out.append(dl);return true;}
el('industry-calculate').addEventListener('click',()=>{
 clearIndustry();const p=plan(ib);for(const [k,a] of Object.entries(lists))p[k]=a.map(x=>({id:x.id,...readAll(x.f),...(k==='processes'?{components:x.components.map(c=>({id:c.id,...readAll(c.f)}))}:{})}));
 const r=reconcileIndustry(p,society,materials);
 const rows=r.totals?[['Maskintimer',r.totals.hours.value,'timer'],['Persontimer',r.totals.personHours.value,'timer'],['Strøm',r.totals.electricityKWh.value,'kWh'],['Vann',r.totals.waterM3.value,'m³'],['R17 arbeidsmargin',r.budget.workMargin,'timer'],['R17 strømmargin',r.budget.powerMargin,'kWh'],...r.capacity.map(x=>[x.label+' · maskinmargin',x.margin,'timer']),...r.productBalances.flatMap(x=>[[x.label+' · lageravvik',x.difference,'enheter'],[x.label+' · leveransemargin',x.deliveryMargin,'enheter']]),...r.materialBalances.flatMap(x=>[[x.id+' · masseavvik',x.differenceKg,'kg'],[x.id+' · R18 råvaremargin',x.materialBudgetMargin,'kg']])]:[];
 if(render('industry',r,rows)){industry=r;document.dispatchEvent(new CustomEvent('paradis-industry-scenario',{detail:r}));el('infrastructure-industry-link').textContent='Industriregnskap tilkoblet – vannbruk kontrolleres.';}
});
el('infrastructure-calculate').addEventListener('click',()=>{
 clearWater();const r=reconcileInfrastructure({...plan(wb),source:read(ws),water:readAll(wf)},society,industry);
 const names={raw:'Råvann',treatment:'Vannbehandling',distribution:'Fordeling',return:'Retur fra bruk',sewer:'Avløpsnett',wastewater:'Avløpsrensing',external:'Ytre volum'};
 const marginNames={housing:'Bolig',agriculture:'Jordbruk',industry:'Industri',services:'Tjenester',waterCapacity:'Årskapasitet vannbehandling',sewerCapacity:'Årskapasitet avløpsrensing',industryBudget:'R20 industrivann',work:'R17 arbeidsmargin',power:'R17 strømmargin'};
 const rows=r.totals?[['Vannbruk',r.totals.waterUse.value,'m³'],['Overløp før rensing',r.totals.overflowM3,'m³'],...Object.entries(r.balances).map(([k,v])=>[names[k]+' · volumavvik',v,'m³']),...Object.entries(r.margins).map(([k,v])=>[marginNames[k]+' · margin',v,k==='work'?'timer':k==='power'?'kWh':'m³'])]:[];
 if(render('infrastructure',r,rows))document.dispatchEvent(new CustomEvent('paradis-infrastructure-scenario',{detail:r}));
});
