import {readReadiness} from './paradis-gjennomforbarhet.mjs';
const el=id=>document.getElementById(id),make=(tag,t,c)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(c)n.className=c;return n;};
const get=async name=>{const r=await fetch('docs/'+name+'.json');if(!r.ok)throw Error('Register utilgjengelig');return r.json();};
const label={provisional:'Foreløpig referanse',reference:'Registrerte referanser',scenario:'Kun scenario'};
const link=(url,t)=>{const a=make('a',t);a.href=url;return a;};
async function init(){
 const data=await Promise.all(['REGJERING-GJENNOMFORBARHET-R09','REGJERING-OPPGAVEREGISTER-1000','REGJERING-ASERAL-OPPGAVEREGNSKAP-R051','REGJERING-ASERAL-KOSTNADSKOBLING-R072'].map(get)),m=readReadiness(...data);
 el('r09-tasks').textContent=String(m.taskCount);el('r09-references').textContent=m.referenceLinked+' / '+m.taskCount;el('r09-hours').textContent=m.recordedExistingHours+' / '+m.taskCount;el('r09-costs').textContent=m.linkedCostGroups+' / '+m.costGroupCount;el('r09-gains').textContent=m.verifiedProjectGains+' / '+m.projects.length;
 const domainList=el('r09-domains');for(const d of m.domains){const a=make('article',undefined,'lab-module local-reference-card');a.dataset.domain=d.id;a.append(make('h3',d.name),make('p',d.reference),make('p',d.referenceLinked+' av '+d.taskCount+' oppgaver har referanser · '+d.recordedExistingHours+' med registrerte eksisterende timer'),make('p','Neste måling: '+d.missing),link('docs/'+d.report,'Registrert faggrunnlag'));domainList.append(a);}
 const select=el('r09-project-filter');function renderProjects(){const list=el('r09-projects');list.replaceChildren();for(const p of m.projects.filter(p=>select.value==='all'||p.level===select.value)){const a=make('article',undefined,'lab-module local-reference-card');a.dataset.project=p.id;a.append(make('h3',p.id+' · '+p.name),make('strong',label[p.level]),make('p',p.missing),make('p','Verifisert gevinst: ukjent'),link('#'+p.anchor,'Åpne analysepanel'),make('span',' · '),link('docs/'+p.report,'Måleplan'));list.append(a);}}
 select.disabled=false;select.addEventListener('change',renderProjects);renderProjects();
 for(const g of m.gates){const li=make('li');li.dataset.gate=g.id;li.append(make('strong',g.name+' – ikke avstemt'),make('p',g.missing));el('r09-gates').append(li);}
 for(const g of m.unlinkedCostGroups)el('r09-unlinked').append(make('li',g.id+' · '+g.note));
 el('r09-load').textContent='9 samfunnsområder · 7 omstillingsprosjekter · 7 avstemmingskrav. Gjennomførbarhet ikke fastslått.';
}
init().catch(()=>{el('r09-load').textContent='Gjennomførbarhetsgrunnlaget kunne ikke avstemmes. Ingen konklusjon.';});
