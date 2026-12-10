import {mountFeedComposition} from './paradis-feed-composition-ui.mjs';
import {feedAnimalGroups,feedClasses,readFeedReference,reconcileFeedScenario} from './paradis-feed-balance.mjs';
const el=id=>document.getElementById(id),make=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;},fmt=n=>new Intl.NumberFormat('nb-NO',{maximumFractionDigits:2}).format(n);
const areas={cutFull:'Fulldyrket eng til slått',pastureFull:'Fulldyrket eng til beite',otherFull:'Annen bruk av fulldyrket eng',cutOther:'Annen eng til slått',pastureOther:'Annen eng til beite',otherOther:'Øvrig bruk av annen eng',convertedCut:'Omlegging fra slått',convertedPasture:'Omlegging fra beite',convertedOther:'Omlegging fra øvrig fulldyrket eng'};
const animalNames={'dairy-cows':'Melkekyr','suckler-cows':'Ammekyr','other-cattle':'Andre storfe','sheep':'Sauer over ett år','other-animals':'Andre dyr, inkludert lam'};
const feedNames={roughage:'Grovfôr',concentrate:'Kraftfôr',other:'Annet fôr'};
const flowNames={openingStock:'Inngående lager',purchased:'Innkjøpt fôr',otherLocal:'Annen lokal tilførsel',closingStock:'Utgående lager',sold:'Salg/utgående fôr',postSupplyLoss:'Tap etter første tilførsel'};
export function mountFeedBalance(farm,national){
 const data=readFeedReference(farm,national),host=el('feed-balance-fields'),status=el('feed-balance-status'),out=el('feed-balance-result'),calc=el('feed-balance-calculate');
 const intro=el('feed-balance-context');
 intro.textContent='Kildegrunnlag: '+fmt(data.fullDaa)+' daa fulldyrket eng, '+fmt(data.otherDaa)+' daa annen eng/beite. Nasjonal slåtteavlingsreferanse: '+fmt(data.cutYieldKgDMPerDaa)+' kg tørrstoff/daa (2025, R10.7). Ikke lokal avling.';
 let land=null,fields={};
 const clear=()=>{out.replaceChildren();document.dispatchEvent(new CustomEvent('paradis-feed-scenario',{detail:null}));status.textContent=land?'Ikke beregnet – alle mengder må angis.':'Beregn et gyldig omleggingsscenario først.';};
 const field=(container,key,label,type='number')=>{const l=make('label',label+' '),n=make('input');n.type=type;n.dataset.feedField=key;if(type==='number'){n.min='0';n.step='any';n.placeholder='Angi, også 0';}l.append(n);container.append(l);return n;};
 const checkbox=(container,key,label)=>{const l=make('label'),n=make('input');n.type='checkbox';n.dataset.feedField=key;l.append(n,document.createTextNode(' '+label));container.append(l);return n;};
 const group=(container,key,title,open=false)=>{const d=make('details');d.dataset.feedGroup=key;d.open=open;d.append(make('summary',title));container.append(d);return d;};
 function reset(){land=null;fields={};host.replaceChildren();calc.disabled=true;clear();}
 function show(next){
  reset();if(next?.status!=='hypothetical-land-conversion')return;land=next;
  const top=group(host,'period','Periode og avgrensning',true);
  top.append(make('p','Omlegging fra arealscenario: '+fmt(land.convertedDaa)+' daa. Fordel arealet før omlegging, og angi hvilken kategori som bygges om.'));
  fields.period=field(top,'period','Scenarioperiode','text');fields.boundary=field(top,'boundary','Avgrensning av dyr og fôr','text');
  const days=make('select');days.dataset.feedField='days';for(const v of ['365','366']){const n=make('option',v+' dager');n.value=v;days.append(n);}const dayLabel=make('label','Årslengde ');dayLabel.append(days);top.append(dayLabel);fields.days=days;
  const area=group(host,'area','Areal og omlegging',true);fields.area={};for(const [k,label] of Object.entries(areas))fields.area[k]=field(area,k,label+' (daa)');
  fields.cutLoss=field(area,'cutLossKgDM','Tap ved slått/lagring (kg tørrstoff)');fields.pasture=field(area,'pastureIntakeKgDM','Antatt beiteopptak (kg tørrstoff)');fields.pastureNote=field(area,'pastureNote','Beitegrunnlag, også ved null','text');
  const animals=group(host,'animals','Dyredøgn og rasjoner');animals.append(make('p','Punktbestand er kun kontekst. Angi faktisk antatte dyredøgn i scenariet, ikke antall dyr på én dato.'));
  fields.animals={};
  for(const id of feedAnimalGroups){
   const stock=data.stocks.find(r=>r.id===id),box=group(animals,id,animalNames[id]+(stock?' · registrert bestand '+stock.pointCount:' · bestand ukjent'));
   const animalDays=field(box,'animalDays','Dyredøgn i perioden'),note=field(box,'note','Forutsetning, også ved null','text'),ration={};
   for(const f of feedClasses)ration[f]=field(box,f,feedNames[f]+' kg tørrstoff/dyredøgn');
   fields.animals[id]={animalDays,note,ration};
  }
  const flows=group(host,'flows','Fôrstrømmer, lager og tap');fields.flows={};
  for(const id of feedClasses){const box=group(flows,id,feedNames[id]),values={};for(const [key,label] of Object.entries(flowNames))values[key]=field(box,key,label+' (kg tørrstoff)');const note=field(box,'note','Forutsetning, også ved null','text');fields.flows[id]={values,note};}
  const confirm=group(host,'confirm','Avgrensninger',true);
  fields.confirm={};for(const [k,label] of Object.entries({disjointLand:'Arealene overlapper ikke.',disjointAnimalGroups:'Alle relevante dyregrupper er behandlet uten overlapp.',disjointFeedFlows:'Fôrstrømmene overlapper ikke; beiteopptak er ikke lager.',completeFeedBoundary:'Alle fôrtyper og strømmer innenfor scenariet er angitt.',acceptNonLocalCutYield:'Jeg bruker nasjonal slåtteavling, ikke målt lokal avling.'}))fields.confirm[k]=checkbox(confirm,k,label);
  calc.disabled=false;clear();
 }
 const n=x=>x.value.trim()===''?null:Number(x.value);
 const numbers=obj=>Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,n(v)]));
 host.addEventListener('input',clear);host.addEventListener('change',clear);
 calc.addEventListener('click',()=>{
  clear();if(!land)return;
  const plan={basis:'scenario',period:fields.period.value,boundary:fields.boundary.value,days:Number(fields.days.value),landConversionDaa:land.convertedDaa,area:numbers(fields.area),cutLossKgDM:n(fields.cutLoss),pastureIntakeKgDM:n(fields.pasture),pastureNote:fields.pastureNote.value,animals:Object.fromEntries(Object.entries(fields.animals).map(([id,g])=>[id,{animalDays:n(g.animalDays),note:g.note.value,kgDMPerAnimalDay:numbers(g.ration)}])),flows:Object.fromEntries(Object.entries(fields.flows).map(([id,f])=>[id,numbers(f.values)])),flowNotes:Object.fromEntries(Object.entries(fields.flows).map(([id,f])=>[id,f.note.value])),...Object.fromEntries(Object.entries(fields.confirm).map(([k,v])=>[k,v.checked]))};
  const r=reconcileFeedScenario(data,plan);
  if(r.status==='incomplete'){status.textContent=r.issues.join(' · ');return;}
  status.textContent=r.status==='balanced-feed-scenario'?'Avstemt tørrstoffscenario – ikke en dokumentert fôrplan.':'Uavstemt tørrstoffscenario – se avvik per fôrtype.';
  for(const [key,label,value] of [['cut','Brutto slåtteavling',r.cutGrossKgDM],['displaced','Antatt tapt slåtteavling',r.displacedCutKgDM]]){const p=make('p',label+': '+fmt(value)+' kg tørrstoff');p.dataset.feedResult=key;out.append(p);}
  for(const row of r.balances){const d=group(out,row.id,feedNames[row.id],true),dl=make('dl');for(const [k,label] of Object.entries({harvested:'Høstet etter tap',pasture:'Beiteopptak',demand:'Antatt opptak',available:'Tilførsel uten beite',required:'Uttak uten beite',difference:'Avvik'})){dl.append(make('dt',label));const dd=make('dd',fmt(row[k])+' kg tørrstoff');dd.dataset.feedResult=row.id+'-'+k;dl.append(dd);}d.append(dl);}
  out.append(make('p','Massebalanse sier ikke om fôret dekker energi, protein, mineraler eller dyrevelferd. Faktisk forsyning, arbeidstid, produksjon og selvforsyning er ikke beregnet.'));
  if(r.status==='balanced-feed-scenario')void mountFeedComposition(out,r);
  if(r.status==='balanced-feed-scenario')document.dispatchEvent(new CustomEvent('paradis-feed-scenario',{detail:r}));
 });
 reset();return {show,reset};
}
