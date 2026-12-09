const check=(v,msg)=>{if(!v)throw Error(msg);};
const unknown=(r,keys)=>keys.every(k=>r[k]===null);
const nulls=['actualWorkMinutes','localShare','selfSufficiency'];
const groups=[
 ['grain','Korn',['07479:1','07479:2','07479:3','07479:4'],['1001','1003','1004'],'Avlingsvekt og handelsvekt; såkorn, fôr, meslin, kvaliteter og lagerendringer må avstemmes.'],
 ['potato','Poteter',['13648:4'],['0701'],'Avling versus fersk/kjølt handelsvare; bearbeiding, såpotet, lager og svinn gjenstår.'],
 ['beef','Storfe',['03551:1'],['0201','0202'],'Slaktevekt versus produktvekt; ben, fett, bearbeiding og andre varekoder mangler.'],
 ['pork','Svin',['03551:3'],['0203'],'Slaktevekt versus produktvekt; bearbeiding og lagerendringer gjenstår.'],
 ['poultry','Fjørfe',['03551:4'],['0207'],'Slaktevekt versus kjøtt og spiselig slakteavfall; avgrensning må avstemmes.'],
 ['seafood','Fisk og sjømat',[],['0302','0303','0304'],'Solgt oppdrettsmengde og fangstens rundvekt versus produktvekt; fangstuttrekket er ufullstendig og tare er ikke automatisk mat.']
];
// Convert decimal source quantities to kg without binary floating-point noise.
const kg=r=>{
 const u=r.unit.base.replace(/\s/g,'').toLowerCase(),factor=u==='1000tonn'?1e6:u==='tonn'?1000:null;
 if(factor===null)return null;
 const value=r.value*factor,rounded=Math.round(value);
 check(Number.isSafeInteger(rounded)&&Math.abs(value-rounded)<1e-6,'Kildemengden kan ikke representeres som hele kg');
 return rounded;
};
export function readFoodBalance(production,trade,catchReg){
 check(production?.region==='NO'&&production.year==='2025'&&production.status==='source-cell-checked-physical-reference'&&production.rows.length===35&&production.missingTables.length===0&&unknown(production,[...nulls,'physicalSupply']),'Ugyldig produksjonsregister');
 check(trade?.region==='NO'&&trade.year==='2025'&&trade.status==='derived-trade-mass-country-audited'&&trade.countryAudit?.count===141&&trade.groups.length===22&&unknown(trade,nulls),'Ugyldig handelsregister');
 check(catchReg?.region==='NO'&&catchReg.year==='2025'&&catchReg.status==='source-cell-checked-positive-catch-reference'&&catchReg.aggregation==='none'&&catchReg.rows.length===199&&catchReg.missingCells===9636&&unknown(catchReg,[...nulls,'physicalSupply']),'Ugyldig fangstregister');
 const valid=(r,more=[])=>Number.isFinite(r.value)&&r.value>=0&&unknown(r,[...nulls,...more]);
 check(new Set(production.rows.map(r=>r.id)).size===35&&production.rows.every(r=>valid(r,['physicalSupply'])&&r.scope==='national-physical-production-reference'&&r.codes?.[r.table==='A06001'?'År':'Tid']==='2025'&&['kg','tonn','Tonn','1000 tonn','1 000 tonn'].includes(r.unit?.base)),'Ugyldig produksjonscelle');
 check(new Set(trade.groups.map(r=>r.id)).size===22&&trade.groups.every(r=>valid(r)&&r.id==='08801:2025:'+r.hs4+':'+r.direction&&r.unit==='kg'&&r.missingRows===0&&['1','2'].includes(r.direction)&&r.status==='complete-selected-rows'),'Ugyldig handelscelle');
 check(new Set(catchReg.rows.map(r=>r.id)).size===199&&catchReg.rows.every(r=>valid(r,['physicalSupply'])&&r.value>0&&r.codes?.Fangstår==='2025'&&r.codes['Statistisk variabel']==='Rundvekt (tonn)'&&r.codes.Redskap!=='90 Oppdrett'&&r.unit?.base==='tonn'),'Ugyldig fangstcelle');
 const cards=groups.map(([id,label,ids,hs4,boundary])=>{
 const p=id==='seafood'?production.rows.filter(r=>r.table==='A06001'):ids.map(k=>production.rows.find(r=>r.id===k));
 check(p.every(r=>r&&r.quantityKind!=='yield-per-decare'&&kg(r)!==null),'Mangler fysisk produksjon');
 const flows=hs4.map(code=>{const i=trade.groups.find(r=>r.hs4===code&&r.direction==='1'),e=trade.groups.find(r=>r.hs4===code&&r.direction==='2');check(i&&e,'Mangler handelspar');return {code,label:i.label,importKg:i.value,exportKg:e.value,importId:i.id,exportId:e.id};});
 return {id,label,boundary,production:p.map(r=>({id:r.id,label:r.labels['Art.']||r.labels.GodkjSlakt||r.labels.VekstarDekar||r.labels.ContentsCode,kg:kg(r),originalValue:r.value,originalUnit:r.unit.base,url:production.tables[r.table].url})),flows,catchRows:id==='seafood'?catchReg.rows.map(r=>({id:r.id,label:r.codes.Art,landing:r.codes.Landingsnasjon,gear:r.codes.Redskap,tonnes:r.value})):[],missing:['Sammenlignbart produkt- og vektgrunnlag','Lagerendring','Bearbeiding og ikke-matbruk','Svinn','Spiselig mengde og næringsinnhold','Faktisk matforbruk'],physicalSupply:null,selfSufficiency:null,actualWorkMinutes:null,localShare:null};
 });
 return {cards,productionReferences:35,tradeAggregates:22,catchReferences:199,sourceRun:{production:production.sourceRun,trade:trade.sourceRun,catch:catchReg.sourceRun},physicalSupply:null,selfSufficiency:null,actualWorkMinutes:null,localShare:null};
}
