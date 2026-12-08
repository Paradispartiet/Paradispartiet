import {competenceFields,compareCompetence} from './paradis-kompetanse.mjs';
const el=id=>document.getElementById(id),fmt=n=>n.toLocaleString('nb-NO',{maximumFractionDigits:2}),num=id=>{const s=el(id).value.trim();return /^\d+$/.test(s)?Number(s):null;};
for(const [k,name] of competenceFields){const l=document.createElement('label'),i=document.createElement('input');l.textContent=name;i.id='skill-'+k;i.inputMode='numeric';i.maxLength=13;l.append(i);el('skill-fields').append(l);}
function render(){
 const p={...Object.fromEntries(['task','qualification','boundary','period','source'].map(k=>[k,el('skill-'+k).value])),...Object.fromEntries(['qualified','voluntary','disjoint','protected'].map(k=>[k,el('skill-'+k).checked])),...Object.fromEntries(competenceFields.map(([k])=>[k,num('skill-'+k)]))},x=compareCompetence(p),t=x.totals;
 el('skill-status').textContent=t?'Avstemt scenario for én kompetansekategori, ikke faktisk kapasitet.':'Ufullstendig: '+x.issues.join('; ');
 for(const k of ['beforeCapacity','afterCapacity','gapBefore','gapAfter','coverageChange','learningMinutes','mentorMinutes','trainingMinutes'])el('skill-result-'+k).textContent=t?fmt(t[k]/60)+' timer':'Ukjent';
 el('skill-coverage').textContent=x.coverageAfter==null?'Ukjent / ikke relevant':fmt(x.coverageAfter*100)+' %';
}
el('skill-project').addEventListener('input',render);el('skill-project').addEventListener('change',render);render();el('skill-load').textContent='Kompetanseregnskap klart – ingen forhåndsutfylte tall.';
