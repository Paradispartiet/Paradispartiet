import {reconcileSocietyResources,otherSectors,importGoods} from './paradis-society-resources.mjs';
import {shared} from './paradis-shared-browser.mjs';
const el=id=>document.getElementById(id),make=(t,s)=>{const e=document.createElement(t);if(s!==undefined)e.textContent=s;return e;};
const host=el('society-resource-fields'),status=el('society-resource-status'),result=el('society-resource-result');
let agriculture=null,linkedPopulation=null;
function clear(){result.replaceChildren();status.textContent='Ikke beregnet.';document.dispatchEvent(new CustomEvent('paradis-society-scenario',{detail:null}));}
const field=(p,k,label,kind='number')=>{const l=make('label',label+' '),i=make('input');i.type=kind;i.dataset.societyField=k;if(kind==='number'){i.min='0';i.step='any';i.placeholder='Ukjent';i.inputMode='decimal';}i.style.maxWidth='100%';l.append(i);p.append(l);return i;};
const read=i=>i.type==='checkbox'?i.checked:i.type==='number'?(i.validity.badInput?NaN:i.value.trim()===''?null:Number(i.value)):i.value.trim();
const readAll=o=>Object.fromEntries(Object.entries(o).map(([k,i])=>[k,read(i)]));
const section=(p,id,label,open=false)=>{const d=make('details');d.dataset.societySection=id;d.open=open;d.append(make('summary',label));p.append(d);return d;};
const fields=(p,o)=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,field(p,k,v)]));
const source=p=>field(p,'source','Kilde eller scenarioforutsetning','text');
const b=section(host,'basis','Felles avgrensning',true);
const basis={period:field(b,'period','År/periode','text'),boundary:field(b,'boundary','Samme systemgrense som jordbruket','text'),otherAvailableWorkHours:field(b,'otherAvailableWorkHours','Annen tilgjengelig persontid, uten overlapp (timer)'),workSource:field(b,'workSource','Arbeidsgrunnlag','text'),housingElectricityKWh:field(b,'housingElectricityKWh','Boligenes strømbruk (kWh, ikke all boligenergi)'),housingSource:field(b,'housingSource','Boligstrømgrunnlag','text')};
for(const [k,v] of Object.entries({disjointSectors:'Sektorene dekker ikke samme arbeid eller strøm',disjointFood:'Spiselig mat er avgrenset ved samme leveringsledd',disjointElectricity:'Strømforsyning, lager og forbruk overlapper ikke',sameAgricultureBoundary:'Jordbruket gjelder samme år og samfunnsgrense',completeBoundary:'Alle relevante strømmer er angitt, også ukjente'}))basis[k]=field(b,k,v,'checkbox');
const sectorNames={'food-chain':'Matkjeden etter jordbruket','transport':'Transport utenom jordbruket og matkjeden','industry':'Industri utenom jordbruket og matkjeden','services-other':'Alle øvrige tjenester og arbeid'};
const sectors={},s=section(host,'sectors','Arbeid og strøm i øvrige sektorer');
for(const id of otherSectors){const d=section(s,id,sectorNames[id]);sectors[id]={source:source(d),...fields(d,{personHours:'Personarbeid (timer)',electricityKWh:'Strøm (kWh)'})};}
function flow(id,label,unit){const p=section(host,id,label);return {source:source(p),...fields(p,Object.fromEntries(Object.entries({opening:'Inngående lager',local:'Lokal leveranse',imports:'Ekstern tilførsel',closing:'Utgående lager',exports:'Utgående leveranse',loss:'Tap før sluttbruk'}).map(([k,v])=>[k,v+' ('+unit+')'])))};}
const electricity=flow('electricity','Samfunnets strømforsyning','kWh'),food=flow('food','Spiselig mat ved felles leveringsledd','kcal');
const imports={},imp=section(host,'imports','Vareavhengighet etter opprinnelse');
const names={'diesel':'Diesel (liter)','roughage-dm':'Grovfôr (kg TS)','concentrate-dm':'Kraftfôr (kg TS)','mineral-fertilizer-N':'Mineralgjødsel N (kg)','mineral-fertilizer-P':'Mineralgjødsel P (kg)','mineral-fertilizer-K':'Mineralgjødsel K (kg)'};
for(const id of importGoods){const d=section(imp,id,names[id]);imports[id]={source:source(d),...fields(d,{totalUse:'Samlet bruk',externalOriginUse:'Herav med ekstern opprinnelse'})};}
function resetLink(){agriculture=null;linkedPopulation=null;el('society-agriculture-link').textContent='Intet aktivt jordbruksregnskap.';clear();}
document.addEventListener('paradis-agriculture-scenario',e=>{if(!e.detail){resetLink();return;}agriculture=e.detail;linkedPopulation=shared.input.population;el('society-agriculture-link').textContent='Jordbruksscenario tilkoblet · '+agriculture.period+' · '+agriculture.boundary;clear();});
el('lab-population').addEventListener('change',resetLink);
host.addEventListener('input',clear);host.addEventListener('change',clear);
el('society-copy-boundary').addEventListener('click',()=>{if(!agriculture)return;basis.period.value=agriculture.period;basis.boundary.value=agriculture.boundary;basis.sameAgricultureBoundary.checked=false;clear();});
const fmt=v=>v===null?'Ukjent':v.toLocaleString('nb-NO',{maximumFractionDigits:2});
el('society-resource-calculate').addEventListener('click',()=>{
 clear();if(linkedPopulation!==shared.input.population){resetLink();status.textContent='Beregn jordbruksregnskap for aktiv befolkning først.';return;}
 const p={basis:'scenario',days:365,population:shared.input.population,...readAll(basis),sectors:Object.fromEntries(Object.entries(sectors).map(([id,f])=>[id,readAll(f)])),electricity:readAll(electricity),food:readAll(food),imports:Object.fromEntries(Object.entries(imports).map(([id,f])=>[id,readAll(f)]))};
 const r=reconcileSocietyResources(shared.input,agriculture,p);
 if(r.status==='incomplete'){status.textContent=r.issues.join(' · ');return;}
 status.textContent=({'resource-gap-scenario':'Beregnet avvik i scenario','partial-society-scenario':'Delvis avstemt scenario','annual-society-scenario':'Årsregnskap uten påvist underskudd i de angitte strømmer'})[r.status];
 document.dispatchEvent(new CustomEvent('paradis-society-scenario',{detail:r}));
 const dl=make('dl');const row=(k,label,v,u)=>{dl.append(make('dt',label));const d=make('dd',fmt(v)+(v===null?'':' '+u));d.dataset.societyResult=k;dl.append(d);};
 row('labor','Teoretisk og annen tilgjengelig arbeidstid',r.labor.available.value,'timer');row('labor-required','Samlet arbeidsbehov',r.labor.required.value,'timer');row('labor-known','Kjent delsum arbeidsbehov',r.labor.required.knownSubtotal,'timer');row('labor-margin','Arbeidsmargin',r.labor.marginHours,'timer');
 row('power-required','Samlet strømbehov',r.electricity.required.value,'kWh');row('power-known','Kjent delsum strømbehov',r.electricity.required.knownSubtotal,'kWh');row('power-margin','Strømmargin',r.electricity.marginKWh,'kWh');row('food-required','Matbehov',r.food.requiredKcal,'kcal');row('food-margin','Matmargin',r.food.marginKcal,'kcal');
 for(const [id,x] of [['food',r.food],['electricity',r.electricity]])row(id+'-external',id==='food'?'Ekstern andel ny mattilførsel':'Ekstern andel ny strømtilførsel',x.importShareOfNewSupply===null?null:x.importShareOfNewSupply*100,'%');
 for(const x of r.imports)row(x.id+'-external',names[x.id]+' · ekstern andel av bruk',x.externalUseShare===null?null:x.externalUseShare*100,'%');
 result.append(dl,make('p','Årsberegning, ikke målt selvforsyning, faktisk kapasitet, sesongdekning eller makseffekt. Matenergi og strømenergi summeres ikke.'));
});
