const check=(x,m)=>{if(!x)throw Error(m);};
const nulls=['actualWorkMinutes','localShare','physicalSupply','selfSufficiency'];
const sections=[
 {id:'indicators',title:'Publiserte nasjonale indikatorer',kinds:['published-national-indicator'],unit:'prosent',count:3,notice:'Helsedirektoratets foreløpige 2025-tall på energibasis. Ikke Paradismodellens resultat eller lokal forsyningsgrad.'},
 {id:'wholesale',title:'Engrosforbruk',kinds:['wholesale-food','wholesale-fish-weight'],unit:'kg/person/år',count:22,notice:'Engrosmengder, ikke faktisk kostinntak. Fiskens tre vektgrunnlag overlapper; ingen sum av matvaregruppene.'},
 {id:'industry-waste',title:'Matsvinn i mat- og serveringsbransjen',kinds:['industry-food-waste'],unit:'tonn',count:6,notice:'Sektorer og publisert total overlapper. Ikke hele matkjeden eller husholdningene.'},
 {id:'household-waste',title:'Matavfall fra husholdninger',kinds:['household-food-waste-context'],unit:'tonn',count:1,notice:'Matavfall, ikke isolert spiselig matsvinn. Må ikke legges til bransjetallene som ett matsvinnmål.'}
];
export function readFoodContext(reg){
 check(reg?.version===1&&reg.year==='2025'&&reg.region==='NO'&&reg.scope==='published-national-food-context'&&reg.status==='manually-source-checked'&&nulls.every(k=>reg[k]===null),'Ugyldig nasjonalt referanseregister');
 check(reg.rows?.length===34&&new Set(reg.rows.map(r=>r.id)).size===34,'Ugyldig referanseantall');
 const sourceKeys=['diet','self','waste','ssb'];
 check(Object.keys(reg.sources).length===4&&sourceKeys.every(k=>typeof reg.sources[k]?.url==='string'&&reg.sources[k].url.startsWith('https://')&&reg.sources[k].date&&reg.sources[k].status),'Mangler kilder');
 const expectedSources={ 'wholesale-food':'diet','wholesale-fish-weight':'diet','population':'diet','published-national-indicator':'self','industry-food-waste':'waste','industry-food-waste-per-capita':'waste','household-food-waste-context':'ssb'};
 check(reg.rows.every(r=>r.year==='2025'&&r.id.startsWith('R111:')&&Number.isFinite(r.value)&&r.value>=0&&nulls.every(k=>r[k]===null)&&r.source===expectedSources[r.kind]&&r.boundary&&r.locator&&r.label),'Ugyldig kildeverdi');
 const byId=id=>reg.rows.find(r=>r.id===id);
 const present=r=>({...r,sourceDetails:reg.sources[r.source]});
 const cards=sections.map(s=>{
 const rows=reg.rows.filter(r=>s.kinds.includes(r.kind));
 check(rows.length===s.count&&rows.every(r=>r.unit===s.unit&&(s.unit!=='prosent'||r.value<=100)),'Ugyldig enhet eller antall '+s.id);
 return {...s,rows:rows.map(present)};
 });
 const pop=byId('R111:diet:population'),per=byId('R111:waste:per-person');
 check(pop?.kind==='population'&&pop.unit==='1000 personer'&&per?.kind==='industry-food-waste-per-capita'&&per.unit==='kg/person/år','Ugyldig kontekst');
 cards.find(c=>c.id==='wholesale').context=present(pop);
 cards.find(c=>c.id==='industry-waste').context=present(per);
 check(['retail','industry','kbs','wholesale','service'].reduce((s,k)=>s+byId('R111:waste:'+k).value,0)===byId('R111:waste:total').value,'Bransjetotal avviker');
 check(['fish-round','fish-product','fish-fillet'].every(k=>byId('R111:diet:'+k).unit==='kg/person/år'),'Fiskens vektgrunnlag mangler');
 return {cards,sourceReferences:34,sourceCount:4,year:'2025',actualWorkMinutes:null,localShare:null,physicalSupply:null,selfSufficiency:null};
}
