import {validateSimplifications} from './paradis-simplification-register.mjs';
const el=id=>document.getElementById(id),make=(tag,t)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n;};
async function init(){
 const get=async name=>{const r=await fetch('docs/'+name+'.json');if(!r.ok)throw Error('Register utilgjengelig');return r.json();};
 const [r,p,m]=await Promise.all(['REGJERING-FORENKLINGSREGISTER-R096','REGJERING-OMSTILLINGSSAMORDNING-R074','REGJERING-MAALEREGISTER-R091'].map(get));
 validateSimplifications(r,p,m);
 const filter=el('simplification-filter'),host=el('simplification-rows'),status=el('simplification-status');
 function render(){const rows=r.rows.filter(x=>filter.value==='all'||x.packageId===filter.value);host.replaceChildren();for(const x of rows){const c=make('article');c.className='lab-module local-reference-card';c.dataset.simplificationId=x.id;c.append(make('h3',x.id+' · '+x.name),make('strong','Hypotese – ikke gevinst'),make('p',x.hypothesis),make('p','Måling: '+x.measurement),make('p','Kvalitetsvern: '+x.safeguard),make('p','Oppgaver: '+x.taskIds.join(', ')+' · '+x.packageId),make('p','Dokumentert frigjort arbeidstid: ukjent'));host.append(c);}status.textContent=rows.length+' av '+r.rows.length+' hypoteser · ingen dokumenterte gevinster.';}
 filter.disabled=false;filter.addEventListener('change',render);render();
}
init().catch(()=>{el('simplification-status').textContent='Forenklingsregisteret kunne ikke avstemmes. Ingen gevinster beregnet.';});
