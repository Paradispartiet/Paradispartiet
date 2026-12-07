import {readLocalReference,referenceRows} from './paradis-local-reference.mjs';
const el=id=>document.getElementById(id);
const make=(tag,content,cls)=>{const n=document.createElement(tag);if(content!==undefined)n.textContent=content;if(cls)n.className=cls;return n;};
const fmt=n=>n.toLocaleString('nb-NO',{maximumFractionDigits:3});
async function init(){
 const status=el('local-reference-status'),filter=el('local-reference-filter'),container=el('local-reference-rows');
 try{
  const response=await fetch('docs/REGJERING-LOKAL-REFERANSE-ASERAL.json');
  if(!response.ok)throw Error('HTTP '+response.status);
  const m=readLocalReference(await response.json());
  const kpis=el('local-reference-kpis');kpis.replaceChildren();
  for(const [label,value] of [['Folketall (SSB, 3. kv. 2026)',fmt(m.input.population)],['Beregnet rettighetsareal',fmt(m.result.area)+' m²'],['Beregnet matbehov',fmt(m.result.foodKcal/1e6)+' mill. kcal/år'],['Beregnet boligdriftsenergi',fmt(m.result.homeEnergyKwh/1e6)+' GWh/år'],['Teoretisk samfunnsinnsats',fmt(m.result.annualHours)+' t/år'],['Lokale kapasiteter ikke kartlagt',m.unknownCapacity+' / 4']]){
   const item=make('div',label);item.append(make('strong',value));kpis.append(item);
  }
  el('local-reference-assumptions').textContent='Scenario: '+fmt(m.input.participants)+' % mulige bidragsytere, '+fmt(m.input.hours)+' t/uke, '+m.input.weeks+' uker, '+fmt(m.input.kcal)+' kcal/person/dag, '+fmt(m.input.energy)+' kWh/m²/år og 60 m² per innbygger.';
  for(const s of ['all',...m.sectors]){const option=make('option',s==='all'?'Alle sektorer':s[0].toUpperCase()+s.slice(1));option.value=s;filter.append(option);}
  const draw=()=>{const rows=referenceRows(m,filter.value);status.textContent=rows.length+' / '+m.rows.length+' referanseposter · '+m.geography;container.replaceChildren();
   for(const r of rows){const card=make('article',undefined,'lab-module local-reference-card');card.dataset.referenceId=r.id;card.append(make('span',r.id+' · '+r.status,'lab-state'),make('h3',r.indicator),make('strong',fmt(r.value)+' '+r.unit),make('p',r.period+' · kildeoppslag '+r.checked),make('p',r.note));const link=make('a','Kilde');link.href=r.source;card.append(link);if(r.tableUrl){const table=make('a','SSB-tabell '+r.table);table.href=r.tableUrl;card.append(table);}container.append(card);}
  };
  filter.disabled=false;filter.addEventListener('change',draw);draw();
 }catch{status.textContent='Det lokale referanseregisteret kunne ikke lastes eller valideres. Ingen tall er overført.';filter.disabled=true;container.replaceChildren();}
}
init();
