import {readFarmReference,calculateLandScenario} from './paradis-farm-reference.mjs';
import {mountHarvestFlow} from './paradis-harvest-flow-ui.mjs';
import {mountFarmWork} from './paradis-farm-work-ui.mjs';
import {mountFeedBalance} from './paradis-feed-balance-ui.mjs';
const el=id=>document.getElementById(id),make=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;},fmt=n=>new Intl.NumberFormat('nb-NO',{maximumFractionDigits:2}).format(n);
async function init(){
 const read=async n=>{const r=await fetch('docs/'+n);if(!r.ok)throw Error(n);return r.json();};
 const [reg,national]=await Promise.all([read('REGJERING-ASERAL-JORDBRUK-R125.json'),read('REGJERING-NASJONALE-FYSISKE-REFERANSER-R107.json')]);
 const data=readFarmReference(reg,national),host=el('farm-reference-rows'),out=el('farm-scenario-result'),inputs=el('farm-scenario-inputs'),calc=el('farm-scenario-calculate'),status=el('farm-scenario-status');
 el('farm-reference-status').textContent='30 kildeverdier · 2025 areal og husdyr, 2020 arbeidsinnsats. Ikke målt produksjonskapasitet.';
 for(const [table,source] of Object.entries(reg.sources)){
  const details=make('details'),link=make('a',source.title+' ('+source.year+')');link.href=source.url;
  details.append(make('summary',source.title+' · '+source.year),link);
  const dl=make('dl');for(const r of data.rows.filter(x=>x.table===table)){dl.append(make('dt',r.label+(r.sex?' · '+r.sex:'')));const dd=make('dd',fmt(r.value)+' '+({'count':'bedrifter','animals':'dyr','1000 h':'tusen timer'}[r.unit]||r.unit));dd.dataset.farmRef=r.metric;dl.append(dd);}details.append(dl);host.append(details);
 }
 host.append(make('p','Historisk arbeidsinnsats: omtrent '+fmt(data.historicLaborHours)+' timer i 2020, beregnet fra avrundede kildeverdier. Ikke et 2025-timetall.'));
 const harvestFlow=mountHarvestFlow(),farmWork=mountFarmWork(),feedBalance=mountFeedBalance(reg,national);
 const areaInputs={};
 for(const r of data.yields){const l=make('label',r.label+' (nasjonal avling '+fmt(r.kgPerDaa)+' kg/daa) '),input=make('input');input.type='number';input.min='0';input.step='any';input.value='0';input.dataset.crop=r.id;l.append(input);inputs.append(l);areaInputs[r.id]=input;}
 const controls=[el('farm-convertible'),el('farm-suitability-note'),el('farm-yield-confirm'),el('farm-feed-confirm'),el('farm-disjoint-confirm'),...Object.values(areaInputs)];
 const clear=()=>{harvestFlow.reset();farmWork.reset();feedBalance.reset();out.replaceChildren();status.textContent='Ikke beregnet.';};
 controls.forEach(n=>{n.disabled=false;n.addEventListener('input',clear);n.addEventListener('change',clear);});calc.disabled=false;
 calc.addEventListener('click',()=>{
  clear();const area=el('farm-convertible'),readNum=n=>n.value.trim()===''?null:Number(n.value);
  const r=calculateLandScenario(data,{basis:'scenario',assumedConvertibleDaa:readNum(area),suitabilityNote:el('farm-suitability-note').value,acceptNationalYield:el('farm-yield-confirm').checked,acceptLostFeedArea:el('farm-feed-confirm').checked,disjointAreas:el('farm-disjoint-confirm').checked,areas:Object.fromEntries(Object.entries(areaInputs).map(([k,v])=>[k,readNum(v)]))});
  if(r.status!=='hypothetical-land-conversion'){status.textContent=r.issues.join(' · ');return;}
  harvestFlow.show(r);farmWork.show(r);feedBalance.show(r);
  status.textContent='Hypotetisk omlegging · '+fmt(r.convertedDaa)+' daa. Ingen lokal avlingsprognose.';
  for(const x of r.harvests){const p=make('p',x.label+': '+fmt(x.grossHarvestKg)+' kg brutto');p.dataset.farmHarvest=x.id;out.append(p);}
  const p=make('p','Brutto avlingsmasse: '+fmt(r.grossHarvestKg)+' kg');p.dataset.farmHarvest='total';out.append(p,make('p','Spiselig mengde, arbeidsbehov, tapt fôrproduksjon og faktisk selvforsyning er ukjent. Ikke overfør brutto avling direkte til næringsscenariet.'));
 });
}
init().catch(()=>{el('farm-reference-status').textContent='Jordbruksgrunnlaget kunne ikke avstemmes.';});
