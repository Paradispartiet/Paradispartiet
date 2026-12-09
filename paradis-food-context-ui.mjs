import {readFoodContext} from './paradis-food-context.mjs';
const el=id=>document.getElementById(id),make=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const fmt=n=>new Intl.NumberFormat('nb-NO',{maximumFractionDigits:2}).format(n);
function sourceRow(r){
 const p=make('p',r.label+': '+fmt(r.value)+' '+r.unit+' · ');
 p.dataset.foodContextRef=r.id;
 const link=make('a',r.sourceDetails.title);link.href=r.sourceDetails.url;p.append(link);
 const info=make('p',r.locator+' · '+r.boundary+' · Publisert/oppdatert '+r.sourceDetails.date+' · '+({'preliminary-2025':'Foreløpig 2025','industry-reported-estimate':'Bransjekartlegging / estimat','published-rounded':'Publisert avrundet'}[r.sourceDetails.status]||r.sourceDetails.status));
 const node=make('div');node.append(p,info);return node;
}
async function init(){
 const res=await fetch('docs/REGJERING-MATFORBRUK-SVINN-R111.json');if(!res.ok)throw Error('Mangler register');
 const data=readFoodContext(await res.json());
 el('food-context-status').textContent=data.sourceReferences+' nasjonale referanser · '+data.sourceCount+' kildepublikasjoner · 2025. Ingen egenberegnet selvforsyning.';
 const host=el('food-context-rows');
 for(const c of data.cards){const a=make('article');a.className='lab-module local-reference-card';a.dataset.foodContextId=c.id;
 a.append(make('h3',c.title),make('p',c.notice));
 const details=make('details');details.append(make('summary',(c.rows.length+(c.context?1:0))+' kildeverdier'));
 for(const r of c.rows)details.append(sourceRow(r));
 if(c.context)details.append(sourceRow(c.context));a.append(details);host.append(a);}
}
init().catch(()=>{el('food-context-status').textContent='Matforsyningsreferansene kunne ikke avstemmes. Ingen beregnet forsyning.';});
