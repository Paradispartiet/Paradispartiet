import {readHousingReference,housingSensitivity} from './paradis-housing-reference.mjs';
const el=id=>document.getElementById(id);
const fmt=(n,d=0)=>n.toLocaleString('nb-NO',{maximumFractionDigits:d});
const make=(tag,value,cls)=>{const n=document.createElement(tag);if(value!==undefined)n.textContent=value;if(cls)n.className=cls;return n;};
async function init(){
 const status=el('housing-reference-status'),share=el('housing-share'),mode=el('housing-mode'),list=el('housing-reference-classes');
 try{
  const response=await fetch('docs/REGJERING-ASERAL-BOLIGAREAL-R02.json');if(!response.ok)throw Error('register');
  const data=await response.json(),m=readHousingReference(data);
  for(const [id,value] of [['housing-total',fmt(m.total)],['housing-known',fmt(m.known)+' / '+fmt(m.total)],['housing-lower',fmt(m.lower)+' m²'],['housing-need',fmt(m.need)+' m²'],['housing-available','Ukjent'],['housing-threshold',fmt(m.threshold,2)+' %']])el(id).textContent=value;
  const distribution=()=>{
   const area=mode.value==='area',max=Math.max(1,...m.rows.map(r=>area?(r.minimumContributionM2??0):r.count));
   list.replaceChildren();
   for(const r of m.rows){
    const value=area?r.minimumContributionM2:r.count,row=make('div',undefined,'housing-chart-row');
    row.dataset.housingClass=r.id;const label=make('span',r.label+(r.minimumAreaM2===null?'':' m²'));
    const track=make('div',undefined,'housing-chart-track');track.setAttribute('aria-hidden','true');
    const bar=make('div',undefined,'housing-chart-fill');bar.style.width=(value===null?0:value/max*100)+'%';track.append(bar);
    const number=make('strong',value===null?'Ukjent':fmt(value)+(area?' m²':' boliger'));
    row.append(label,track,number);list.append(row);
   }
  };
  const sensitivity=()=>{
   const s=housingSensitivity(m,Number(share.value));
   el('housing-share-value').textContent=fmt(s.share,1)+' %';
   el('housing-example-area').textContent=fmt(s.illustrativeArea,1)+' m²';
   el('housing-example-rest').textContent=fmt(s.remaining,1)+' m²';
   el('housing-example-coverage').textContent=fmt(s.coverage,1)+' %';
  };
  mode.disabled=false;share.disabled=false;mode.addEventListener('change',distribution);share.addEventListener('input',sensitivity);
  el('housing-example-reset').disabled=false;el('housing-example-reset').addEventListener('click',()=>{share.value='80';sensitivity();});
  distribution();sensitivity();status.textContent=m.rows.length+' arealklasser · '+m.total+' registrerte boliger · SSB 2026. Kildeutdrag kontrollert; API-uttrekk gjenstår.';
 }catch{status.textContent='Boligregisteret kunne ikke lastes eller avstemmes. Ingen kapasitet er beregnet.';list.replaceChildren();share.disabled=true;mode.disabled=true;}
}
init();
