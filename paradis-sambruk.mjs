export const bands=[['day','Hverdager 08–16',40],['evening','Hverdager 16–22',30],['weekend','Helg 08–22',28]];
export const capacityFields=[['open','Planlagt åpne romtimer'],['occupied','Eksisterende bruk'],['turnover','Renhold og klargjøring'],['reserve','Beskyttet reserve og tilsynsbegrensning'],['unsuitable','Øvrig uegnet eller utilgjengelig kapasitet'],['demand','Nytt behov i samme romkategori']];
const valid=(v,min=0,max=1e8)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
export function compareRooms(p={}){
 const issues=[],rows=[];
 for(const k of ['category','boundary','period','source'])if(typeof p[k]!=='string'||!p[k].trim())issues.push('Mangler '+k);
 if(!valid(p.roomCount,1,10000))issues.push('Antall rom');
 for(const k of ['compatible','protected','disjoint','accessible'])if(p[k]!==true)issues.push('Bekreftelse mangler: '+k);
 if(Object.keys(p.bands??{}).some(k=>!bands.some(b=>b[0]===k)))issues.push('Ukjent tidsgruppe');
 for(const [id,label,maxHours] of bands){
  const x=p.bands?.[id]??{},start=issues.length;
  for(const [k] of capacityFields)if(!valid(x[k]))issues.push(label+': '+k+' mangler eller er ugyldig');
  if(issues.length!==start)continue;
  if(valid(p.roomCount,1,10000)&&x.open>p.roomCount*maxHours)issues.push(label+': åpne romtimer overstiger fysisk tidsgrense');
  const unavailable=x.occupied+x.turnover+x.reserve+x.unsuitable;
  if(unavailable>x.open)issues.push(label+': fratrekk overstiger åpne romtimer');
  if(issues.length!==start)continue;
  const available=x.open-unavailable,possible=Math.min(available,x.demand);
  rows.push({id,label,open:x.open,unavailable,available,demand:x.demand,possible,uncovered:x.demand-possible,unused:available-possible});
 }
 if(issues.length)return {status:'incomplete',issues,rows,totals:null};
 const totals=Object.fromEntries(['open','unavailable','available','demand','possible','uncovered','unused'].map(k=>[k,rows.reduce((s,r)=>s+r[k],0)]));
 return {status:'scenario',issues:[],rows,totals,coverage:totals.demand===0?null:totals.possible/totals.demand,verifiedBookableHours:null,avoidedConstructionM2:null,verifiedSavingsNok:null,availableWorkMinutes:null};
}
