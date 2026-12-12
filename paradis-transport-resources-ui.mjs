import {reconcileTransport,modes,sectors,carriers,fleetFields,legFields,stockFields} from './paradis-transport-resources.mjs';
import {shared} from './paradis-shared-browser.mjs';
const el=id=>document.getElementById(id),make=(tag,t)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e;};
const host=el('transport-resource-fields'),status=el('transport-resource-status'),result=el('transport-resource-result');
let society=null,serial=0;
const clear=()=>{result.replaceChildren();status.textContent='Ikke beregnet.';document.dispatchEvent(new CustomEvent('paradis-transport-scenario',{detail:null}));};
function section(p,label,open=false){const d=make('details');d.open=open;d.append(make('summary',label));p.append(d);return d;}
function field(p,k,label,kind='number',options={}){
 const l=make('label',label+' '),i=make(kind==='select'?'select':'input');i.dataset.transportField=k;
 if(kind==='select'){for(const [v,t] of [['','Velg'],...Object.entries(options)]){const o=make('option',t);o.value=v;i.append(o);}}
 else{i.type=kind;if(kind==='number'){i.min='0';i.step='any';i.placeholder='Ukjent';i.inputMode='decimal';}}
 i.style.maxWidth='100%';i.style.boxSizing='border-box';l.append(i);p.append(l);return i;
}
const read=i=>i.type==='checkbox'?i.checked:i.type==='number'?(i.validity.badInput?NaN:i.value.trim()===''?null:Number(i.value)):i.value.trim();
const readAll=o=>Object.fromEntries(Object.entries(o).map(([k,i])=>[k,read(i)]));
const nums=(p,labels)=>Object.fromEntries(Object.entries(labels).map(([k,v])=>[k,field(p,k,v)]));
const source=p=>field(p,'source','Kilde eller scenarioforutsetning','text');
const button=(p,t,fn)=>{const b=make('button',t);b.type='button';b.addEventListener('click',()=>{fn();clear();});p.append(b);return b;};
const lists={fleet:[],nodes:[],legs:[],stocks:[]};
const b=section(host,'1 · År og avgrensning',true);
const basis={period:field(b,'period','År/periode','text'),boundary:field(b,'boundary','Systemgrense','text')};
for(const [k,v] of Object.entries({disjointTrips:'Transportledd og tomkjøring overlapper ikke',disjointWork:'Arbeid og energi er ikke også ført i jordbruk eller andre sektorer',disjointGoods:'Vareklasser og leveranser overlapper ikke',sameMassBasis:'Varemasse har samme grunnlag i hele kjeden',completeBoundary:'Alle relevante strømmer er behandlet, også ukjente'}))basis[k]=field(b,k,v,'checkbox');
function choices(i,entries){const previous=i.value;i.replaceChildren();for(const [id,label] of [['','Velg'],...entries.map(e=>[e.id,e.f.label.value.trim()||e.id])]){const o=make('option',label);o.value=id;i.append(o);}i.value=entries.some(e=>e.id===previous)?previous:'';}
function refresh(){for(const x of lists.legs){choices(x.f.fleetId,lists.fleet);choices(x.f.from,lists.nodes);choices(x.f.to,lists.nodes);}for(const x of lists.stocks)choices(x.f.nodeId,lists.nodes);}
function dynamic(p,key,caption,build){
 if(lists[key].length>=500)return;
 const id=key+'-'+(++serial),d=section(p,caption+' '+serial,true);d.dataset.transportRow=key;
 const item={id,d,f:{},goods:[]};item.f=build(d,item);lists[key].push(item);
 if(item.f.label)item.f.label.addEventListener('input',refresh);
 button(d,'Fjern '+caption.toLowerCase(),()=>{lists[key].splice(lists[key].indexOf(item),1);d.remove();refresh();});refresh();return item;
}
const fleet=section(host,'2 · Kjøretøy og kapasitet');
button(fleet,'Legg til kjøretøygruppe',()=>dynamic(fleet,'fleet','Kjøretøygruppe',d=>({label:field(d,'label','Navn','text'),source:source(d),mode:field(d,'mode','Transportmåte','select',modes),carrier:field(d,'carrier','Energibærer','select',carriers),...nums(d,fleetFields)})));
const nodes=section(host,'3 · Steder og terminaler');
button(nodes,'Legg til sted',()=>dynamic(nodes,'nodes','Sted',d=>({label:field(d,'label','Navn','text')})));
const legs=section(host,'4 · Transportledd');
legs.append(make('p','Hvert ledd har egen retning. Retur og tomkjøring angis eksplisitt. Påstigninger er ikke unike reisende. Skriv 0 for ikke relevante energi- og passasjerfelt.'));
button(legs,'Legg til transportledd',()=>dynamic(legs,'legs','Transportledd',(d,item)=>{
 const f={label:field(d,'label','Navn','text'),source:source(d),fleetId:field(d,'fleetId','Kjøretøygruppe','select'),from:field(d,'from','Fra','select'),to:field(d,'to','Til','select'),sector:field(d,'sector','Sektor','select',sectors),kind:field(d,'kind','Type','select',{freight:'Gods',passenger:'Persontransport'}),...nums(d,legFields)};
 const g=section(d,'Varer per godsledd',true);
 button(g,'Legg til vare',()=>{if(item.goods.length>=100)return;const box=section(g,'Vare',true),x={box,f:{commodity:field(box,'commodity','Eksakt vare-ID (samme som i lager)','text'),sentKg:field(box,'sentKg','Sendt kg'),receivedKg:field(box,'receivedKg','Mottatt kg')}};item.goods.push(x);button(box,'Fjern vare',()=>{item.goods.splice(item.goods.indexOf(x),1);box.remove();});});return f;
}));
const stocks=section(host,'5 · Lager og vareflyt');
stocks.append(make('p','Én rad per vare-ID og sted. Interne ankomster og avganger hentes fra transportleddene. Ikke før dem som ekstern tilførsel.'));
button(stocks,'Legg til lagerpost',()=>dynamic(stocks,'stocks','Lagerpost',d=>({nodeId:field(d,'nodeId','Sted','select'),commodity:field(d,'commodity','Eksakt vare-ID','text'),sector:field(d,'sector','Sektor','select',sectors),source:source(d),...nums(d,stockFields)})));
function unlink(){society=null;el('transport-society-link').textContent='Intet aktivt samfunnsregnskap. Kan beregnes selvstendig.';clear();}
document.addEventListener('paradis-society-scenario',e=>{if(!e.detail){unlink();return;}society=e.detail;el('transport-society-link').textContent='Samfunnsregnskap tilkoblet · '+society.period+' · '+society.boundary;clear();});
el('lab-population').addEventListener('change',unlink);
el('transport-copy-boundary').addEventListener('click',()=>{if(!society)return;basis.period.value=society.period;basis.boundary.value=society.boundary;clear();});
host.addEventListener('input',clear);host.addEventListener('change',clear);
const fmt=v=>v===null?'Ukjent':v.toLocaleString('nb-NO',{maximumFractionDigits:2});
el('transport-resource-calculate').addEventListener('click',()=>{
 clear();
 const p={basis:'scenario',days:365,population:shared.input.population,...readAll(basis)};
 for(const [key,items] of Object.entries(lists))p[key]=items.map(x=>({id:x.id,...readAll(x.f),...(key==='legs'?{goods:x.goods.map(y=>readAll(y.f))}:{})}));
 const r=reconcileTransport(p,society);if(r.status==='incomplete'){status.textContent=r.issues.join(' · ');return;}
 status.textContent=({'transport-gap-scenario':'Avvik i transport- eller varebalanse','partial-transport-scenario':'Delvis scenario – ukjente strømmer','reconciled-transport-scenario':'Avstemt årsscenario – ikke dokumentert kapasitet'})[r.status];
 document.dispatchEvent(new CustomEvent('paradis-transport-scenario',{detail:r}));
 const dl=make('dl');function row(d,k,t,v,u){d.append(make('dt',t));const dd=make('dd',fmt(v)+(v===null?'':' '+u));dd.dataset.transportResult=k;d.append(dd);}
 const names={vehicleKm:['Kjøretøykm','km'],vehicleHours:['Kjøretøytimer','timer'],personHours:['Persontimer inkl. lager','timer'],electricityKWh:['Strøm inkl. lager','kWh'],dieselLitres:['Diesel','liter'],passengerKm:['Persontransportarbeid','personkm'],boardings:['Påstigninger',''],tonneKm:['Godstransportarbeid','tonnkm'],transitLossKg:['Tap under transport','kg']};
 for(const [k,x] of Object.entries(r.totals)){row(dl,k,names[k][0],x.value,names[k][1]);if(x.value===null)row(dl,k+'-known','Kjent delsum',x.knownSubtotal,names[k][1]);}result.append(dl);
 for(const s of r.sectorTotals){const d=section(result,sectors[s.id],true),x=make('dl');row(x,s.id+'-work','R17 arbeidsmargin',s.workBudgetMargin,'timer');row(x,s.id+'-power','R17 strømmargin',s.powerBudgetMargin,'kWh');d.append(x);}
 for(const f of r.fleet){const d=section(result,f.label),x=make('dl');row(x,f.id+'-capacity','Årlig restkapasitet',f.marginHours,'timer');d.append(x);}
 for(const l of r.legs){const d=section(result,l.label),x=make('dl');row(x,l.id+'-capacity','Årlig last-/plassmargin',l.capacityMargin,l.kind==='freight'?'kg':'plasskm');if(l.kind==='passenger')row(x,l.id+'-service','Leveranse minus behov',l.passengerMarginKm,'personkm');d.append(x);}
 for(const s of r.stocks){const d=section(result,s.commodity+' · '+s.nodeId),x=make('dl');row(x,s.id+'-balance','Masseavvik',s.differenceKg,'kg');row(x,s.id+'-need','Leveranse minus behov',s.consumptionMarginKg,'kg');d.append(x);}
 for(const s of r.commodities){const d=section(result,s.commodity+' · samlet ytre balanse'),x=make('dl');row(x,s.commodity+'-external','Masseavvik',s.differenceKg,'kg');d.append(x);}
 result.append(make('p','Ingen ruteoptimalisering, rutetabell, utslippsberegning, rushtidskapasitet eller målt forsyning. R17 sammenlignes; ressursene legges ikke til på nytt.'));
});
