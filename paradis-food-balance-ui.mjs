import {readFoodBalance} from './paradis-food-balance.mjs';
const el=id=>document.getElementById(id),make=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const fmt=n=>new Intl.NumberFormat('nb-NO',{maximumFractionDigits:3}).format(n);
async function init(){
 const refs=await Promise.all(['REGJERING-NASJONALE-FYSISKE-REFERANSER-R107','REGJERING-NASJONALE-HANDELSMENGDER-R108','REGJERING-NASJONALE-FANGSTREFERANSER-R109'].map(async n=>{const r=await fetch('docs/'+n+'.json');if(!r.ok)throw Error('Mangler register');return r.json();}));
 const data=readFoodBalance(...refs);
 el('food-balance-status').textContent=data.productionReferences+' produksjonsreferanser · '+data.tradeAggregates+' beregnede handelsmengder · '+data.catchReferences+' positive fangstceller. Ingen beregnet selvforsyning.';
 const host=el('food-balance-rows');
 for(const c of data.cards){
 const a=make('article');a.className='lab-module local-reference-card';a.dataset.foodBalanceId=c.id;
 a.append(make('h3',c.label),make('strong','Faktisk tilgjengelig menneskemat: ukjent'),make('p',c.boundary));
 const prod=make('details');prod.append(make('summary','Produksjonsreferanser ('+c.production.length+')'));
 for(const p of c.production){const link=make('a','Kilde '+p.id);link.href=p.url;const row=make('p',p.label+': '+fmt(p.originalValue)+' '+p.originalUnit+' · ');row.append(link);prod.append(row);}
 a.append(prod);
 const trade=make('details');trade.append(make('summary','Import og eksport – kg ('+c.flows.length+' varegrupper)'));
 for(const f of c.flows)trade.append(make('p',f.code+' · '+f.label+' – import '+fmt(f.importKg)+' kg · eksport '+fmt(f.exportKg)+' kg'));
 const source=make('a','SSB 08801 – kontrollert handelsuttrekk');source.href=data.sourceRun.trade;trade.append(source);a.append(trade);
 if(c.catchRows.length){const details=make('details');details.append(make('summary',c.catchRows.length+' positive fangstceller – ingen total'));
 for(const r of c.catchRows)details.append(make('p',r.label+' · '+r.landing+' · '+r.gear+': '+fmt(r.tonnes)+' tonn rundvekt'));
 const l=make('a','Fiskeridirektoratet – kontrollert uttrekk');l.href=data.sourceRun.catch;details.append(l);a.append(details);}
 const missing=make('details');missing.append(make('summary','Gjenstående målebehov'));const list=make('ul');for(const m of c.missing)list.append(make('li',m));missing.append(list);a.append(missing);
 host.append(a);}
}
init().catch(()=>{el('food-balance-status').textContent='Matregnskapet kunne ikke avstemmes. Ingen beregnet forsyning.';});
