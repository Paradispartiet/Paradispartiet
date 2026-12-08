import {readAdminReference} from './paradis-admin-reference.mjs';
const make=(tag,t)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n;},nf=new Intl.NumberFormat('nb-NO',{maximumFractionDigits:1});
export async function initAdminReference(){
 const anchor=document.getElementById('measurement-register');if(!anchor)return;
 const s=make('section');s.className='sim-panel sim-lower';s.id='admin-reference';anchor.after(s);
 const status=make('p','Laster referanser …');status.setAttribute('role','status');s.append(make('h2','R09.5 – administrasjonsregnskap'),status);
 try{const get=async file=>{const r=await fetch('docs/'+file);if(!r.ok)throw Error('Mangler kilde');return r.json();};
 const [ref,plan,users]=await Promise.all(['REGJERING-ASERAL-TJENESTEOMFANG-R094.json','REGJERING-ADMINISTRASJONSREGNSKAP-R095.json','REGJERING-ASERAL-OMSORGSBRUKERE-R095.json'].map(get));const r=readAdminReference(ref);
 const box=make('div');box.className='lab-grid';for(const [label,value] of [['Avtalte årsverk i kommunekonsernet',r.total],['Administrasjon, styring og fellesutgifter',r.admin],['Andel av avtalte årsverk (%)',r.share],['Administrasjon ekskl. lange fravær',r.adminExcluding]]){const card=make('article');card.className='lab-module local-reference-card';card.append(make('h3',label),make('strong',nf.format(value)));box.append(card);}s.append(box,make('p','Funksjonsårsverk er ikke en måling av unødvendig arbeid. Faktisk tidsfordeling og gevinst er ukjent.'));
 const details=make('details');details.append(make('summary','Åtte kategorier for faktisk tidsmåling'));for(const c of plan.categories){details.append(make('h3',c.label),make('p',c.scope+' · Faktisk arbeidstid: ukjent.'));}s.append(details);
 const unique=users.rows.find(x=>x.codes?.TenesteType==='00U');if(unique)s.append(make('p',nf.format(unique.value)+' unike omsorgsbrukere gjennom 2025 (SSB 11642). Ikke summer tjenestekategorier.'));
 const link=make('a','Metode og kilder');link.href='docs/REGJERING-ADMINISTRASJONSREGNSKAP-R095.md';s.append(link);status.textContent='Åseral 2025 · SSB 11918 · måleplan SAM-05, ikke målte arbeidstimer.';
 }catch{status.textContent='Referansegrunnlaget er utilgjengelig. Ingen tall beregnet.';}
}
