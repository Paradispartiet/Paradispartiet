import {readBuildingEnergy,buildingScenario} from './paradis-byggenergi.mjs';
const e=id=>document.getElementById(id),fmt=n=>n.toLocaleString('nb-NO');
async function init(){
 const response=await fetch('docs/REGJERING-ASERAL-BYGGENERGI-R081.json');if(!response.ok)throw Error('Kilde utilgjengelig');
 const d=await response.json(),x=readBuildingEnergy(d),list=e('building-energy-rows');
 for(const r of x.rows){const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.value=r.code;c.checked=true;l.append(c,document.createTextNode(' '+r.label+' · '+fmt(r.mwh)+' MWh'));list.append(l);}
 const render=()=>{const selected=[...list.querySelectorAll('input:checked')].map(c=>c.value);e('building-energy-percent-label').textContent=e('building-energy-percent').value+' %';if(!selected.length){e('building-energy-result').textContent='Velg minst én bygningskategori.';return;}const s=buildingScenario(d,Number(e('building-energy-percent').value),selected);e('building-energy-result').textContent='Valgt referanse: '+fmt(s.baselineKWh)+' kWh. Illustrativ reduksjon: '+fmt(s.illustrativeReductionKWh)+' kWh/år. Illustrativt etterforbruk: '+fmt(s.illustrativeAfterKWh)+' kWh/år.';};
 list.addEventListener('change',render);e('building-energy-percent').addEventListener('input',render);e('building-energy-percent').disabled=false;render();e('building-energy-status').textContent='2025 · rapportert tabellutdrag · 1 728 MWh';
}
init().catch(()=>{e('building-energy-status').textContent='Referansen kunne ikke avstemmes. Ingen beregning.';});
