// R18.0 – mass ledger for disjoint material classes, all quantities in kg.
const q=v=>v===null||(Number.isFinite(v)&&v>=0&&v<=1e15);
const text=v=>typeof v==='string'&&v.trim().length>0;
const req=(v,m)=>{if(!v)throw Error(m)};
const sum=a=>({value:a.includes(null)?null:a.reduce((s,v)=>s+v,0),knownSubtotal:a.reduce((s,v)=>s+(v??0),0),unknown:a.filter(v=>v===null).length});
const delta=(a,b)=>a===null||b===null?null:a-b;
const balance=(a,b)=>({in:sum(a),out:sum(b),differenceKg:delta(sum(a).value,sum(b).value)});
const diff=v=>v!==null&&Math.abs(v)>1e-6;
export const materialFields=Object.freeze({
 raw:{rawOpening:'Inngående råvarelager',extraction:'Lokalt uttak av brukbar råvare',rawImports:'Råvareimport',rawClosing:'Utgående råvarelager',rawExports:'Råvareeksport',manufacturingInput:'Råvare til produksjon'},
 manufacturing:{manufactured:'Brukbar produsert materialmasse',manufacturingWaste:'Produksjonsavfall',manufacturingLoss:'Annet massetap i produksjon'},
 product:{productOpening:'Inngående produktlager',productImports:'Produktimport (valgt materialmasse)',productClosing:'Utgående produktlager',productExports:'Produkteksport (valgt materialmasse)',buildInstalled:'Installert i bygg og infrastruktur',industryInstalled:'Installert i industriutstyr',otherInstalled:'Installert i øvrige varige produkter',repairInstalled:'Materiale installert ved reparasjon'},
 use:{useOpening:'Materiale i bruk ved årets start',useClosing:'Materiale i bruk ved årets slutt',retired:'Uttatt fra bruk (inkl. utskiftede deler)',useLoss:'Annet massetap fra bruk',directReuse:'Direkte ombruk av uttatt materiale',discarded:'Uttatt materiale til avfall'},
 waste:{wasteOpening:'Inngående avfallslager',wasteImports:'Importert avfall',wasteClosing:'Utgående avfallslager',wasteExports:'Eksportert avfall',recyclingInput:'Avfall inn i gjenvinningsprosess',energyRecovery:'Til energiutnyttelse',landfill:'Til deponi',otherDisposal:'Annen sluttbehandling'},
 recycling:{recoveredRaw:'Faktisk gjenvunnet brukbar råvare',recyclingResidue:'Gjenvinningsrest til separat sluttbehandling',recyclingLoss:'Annet massetap ved gjenvinning'},
 demand:{buildNeed:'Bygg og infrastruktur – materialbehov',industryNeed:'Industriutstyr – materialbehov',otherNeed:'Øvrige varige produkter – materialbehov',repairNeed:'Reparasjoner – materialbehov'}
});
const keys=Object.values(materialFields).flatMap(Object.keys);
export function reconcileMaterials(p,society=null){
 const blank=issue=>({status:'incomplete',issues:[issue],rows:null,totals:null,actualMaterialUse:null,actualRecyclingRate:null,selfSufficiency:null,avoidedProductionKg:null});
 try{
  req(p?.basis==='scenario'&&p.days===365&&text(p.period)&&text(p.boundary)&&Number.isSafeInteger(p.population)&&p.population>0,'Angi 365-dagers scenario, befolkning, periode og grense');
  req(p.disjointMaterials===true&&p.sameMassBasis===true&&p.completeBoundary===true&&p.disjointDisposal===true,'Bekreft adskilte materialer, samme massegrunnlag, fullstendig grense og separate sluttstrømmer');
  if(society)req(['annual-society-scenario','partial-society-scenario','resource-gap-scenario'].includes(society.status)&&society.period===p.period&&society.boundary===p.boundary&&society.population===p.population,'Samfunnsregnskapet har annen periode, befolkning eller grense');
  req(Array.isArray(p.materials)&&p.materials.length>0&&p.materials.length<=60,'Registrer 1–60 materialklasser');
  req(new Set(p.materials.map(r=>r.id)).size===p.materials.length,'Duplisert material-ID');
  req(new Set(p.materials.map(r=>String(r.label).trim().toLowerCase())).size===p.materials.length,'Duplisert materialnavn');
  const rows=p.materials.map(r=>{
   req(text(r.id)&&text(r.label)&&text(r.specification)&&text(r.source),'Materialnavn, kvalitet, massegrunnlag og kilde kreves');
   req(r.values&&Object.keys(r.values).length===keys.length&&keys.every(k=>Object.hasOwn(r.values,k)&&q(r.values[k])),'Ugyldig eller manglende mengde: '+r.label);
   const v=r.values;
   const installed=sum([v.buildInstalled,v.industryInstalled,v.otherInstalled,v.repairInstalled]);
   const accounts={
    raw:balance([v.rawOpening,v.extraction,v.rawImports,v.recoveredRaw],[v.rawClosing,v.rawExports,v.manufacturingInput]),
    manufacturing:balance([v.manufacturingInput],[v.manufactured,v.manufacturingWaste,v.manufacturingLoss]),
    product:balance([v.productOpening,v.manufactured,v.productImports,v.directReuse],[v.productClosing,v.productExports,installed.value]),
    use:balance([v.useOpening,installed.value],[v.useClosing,v.retired,v.useLoss]),
    retirement:balance([v.retired],[v.directReuse,v.discarded]),
    waste:balance([v.wasteOpening,v.manufacturingWaste,v.discarded,v.wasteImports],[v.wasteClosing,v.wasteExports,v.recyclingInput,v.energyRecovery,v.landfill,v.otherDisposal]),
    recycling:balance([v.recyclingInput],[v.recoveredRaw,v.recyclingResidue,v.recyclingLoss]),
    external:balance([v.rawOpening,v.productOpening,v.useOpening,v.wasteOpening,v.extraction,v.rawImports,v.productImports,v.wasteImports],[v.rawClosing,v.productClosing,v.useClosing,v.wasteClosing,v.rawExports,v.productExports,v.wasteExports,v.manufacturingLoss,v.useLoss,v.energyRecovery,v.landfill,v.otherDisposal,v.recyclingResidue,v.recyclingLoss])
   };
   const needs={build:delta(v.buildInstalled,v.buildNeed),industry:delta(v.industryInstalled,v.industryNeed),other:delta(v.otherInstalled,v.otherNeed),repair:delta(v.repairInstalled,v.repairNeed)};
   const recycleYield=v.recyclingInput===null||v.recoveredRaw===null||v.recyclingInput===0||v.recoveredRaw>v.recyclingInput?null:v.recoveredRaw/v.recyclingInput;
   const newProductSupply=sum([v.manufactured,v.productImports,v.directReuse]);
   const reuseShare=v.directReuse===null||newProductSupply.value===null||newProductSupply.value===0?null:v.directReuse/newProductSupply.value;
   return {id:r.id,label:r.label,specification:r.specification,source:r.source,accounts,needs,installed,manufacturingInputKg:v.manufacturingInput,recoveredKg:v.recoveredRaw,directReuseKg:v.directReuse,repairInstalledKg:v.repairInstalled,recycleYield,reuseShare,netStockAdditionKg:delta(v.useClosing,v.useOpening)};
  });
  const discrepancies=rows.flatMap(r=>Object.entries(r.accounts).filter(([k,b])=>diff(b.differenceKg)).map(([k,b])=>({id:r.id,stage:k,differenceKg:b.differenceKg})));
  const shortages=rows.flatMap(r=>Object.entries(r.needs).filter(([k,v])=>v!==null&&v< -1e-6).map(([k,v])=>({id:r.id,sector:k,shortageKg:-v})));
  const missing=rows.some(r=>Object.values(r.accounts).some(b=>b.differenceKg===null)||Object.values(r.needs).includes(null));
  const totals={installed:sum(rows.map(r=>r.installed.value)),recovered:sum(rows.map(r=>r.recoveredKg)),directReuse:sum(rows.map(r=>r.directReuseKg)),repair:sum(rows.map(r=>r.repairInstalledKg)),manufacturingInput:sum(rows.map(r=>r.manufacturingInputKg)),netStockAddition:sum(rows.map(r=>r.netStockAdditionKg))};
  return {status:discrepancies.length||shortages.length?'material-gap-scenario':missing?'partial-material-scenario':'reconciled-material-scenario',issues:[],rows,totals,discrepancies,shortages,societyStatus:society?.status??'not-linked',period:p.period,boundary:p.boundary,population:p.population,actualMaterialUse:null,actualRecyclingRate:null,selfSufficiency:null,avoidedProductionKg:null};
 }catch(e){return blank(e.message||String(e))}
}
