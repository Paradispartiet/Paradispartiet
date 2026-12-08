export const services=['A','B','C'];
export const serviceFields=[['need','Minimumsbehov per time'],['dedicated','Gjenværende egen forsyning per time'],['allocation','Tildelt felles reserve per time']];
const integer=(v,min=0,max=1e9)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
export function assessReserve(p={}){
 const issues=[],rows=[];
 for(const k of ['resource','unit','boundary','scenario','source'])if(typeof p[k]!=='string'||!p[k].trim())issues.push('Mangler '+k);
 if(!integer(p.hours,1,168))issues.push('Analyseperiode må være 1–168 hele timer');
 for(const k of ['stock','protectedStock','rate'])if(!integer(p[k]))issues.push('Mangler eller ugyldig '+k);
 if(integer(p.stock)&&integer(p.protectedStock)&&p.protectedStock>p.stock)issues.push('Beskyttet restlager overstiger lager');
 for(const k of ['compatible','disjoint','operable','approved'])if(p[k]!==true)issues.push('Bekreftelse mangler: '+k);
 if(Object.keys(p.services??{}).some(k=>!services.includes(k)))issues.push('Ukjent tjeneste');
 const names=new Set();
 for(const id of services){
  const s=p.services?.[id]??{},start=issues.length;
  if(typeof s.name!=='string'||!s.name.trim())issues.push(id+': tjenestenavn mangler');
  else {const key=s.name.trim().toLowerCase();if(names.has(key))issues.push(id+': duplisert tjeneste');names.add(key);}
  for(const [k] of serviceFields)if(!integer(s[k]))issues.push(id+': '+k);
  if(issues.length!==start)continue;
  const gap=Math.max(0,s.need-s.dedicated);
  if(s.allocation>gap){issues.push(id+': tildelt reserve overstiger udekket minimumsbehov');continue;}
  if(integer(p.hours,1,168))rows.push({id,name:s.name,need:s.need*p.hours,dedicated:Math.min(s.need,s.dedicated)*p.hours,allocated:s.allocation*p.hours,uncovered:(gap-s.allocation)*p.hours,gapPerHour:gap-s.allocation,allocationPerHour:s.allocation});
 }
 const used=rows.reduce((a,b)=>a+b.allocated,0),hourly=rows.reduce((a,b)=>a+b.allocationPerHour,0);
 if(integer(p.stock)&&integer(p.protectedStock)&&used>p.stock-p.protectedStock)issues.push('Tildelinger overstiger disponibelt lager i analyseperioden');
 if(integer(p.rate)&&hourly>p.rate)issues.push('Samtidige tildelinger overstiger leveringskapasiteten per time');
 if(issues.length)return {status:'incomplete',issues,rows,totals:null};
 const totals={...Object.fromEntries(['need','dedicated','allocated','uncovered'].map(k=>[k,rows.reduce((s,r)=>s+r[k],0)])),hourlyAllocation:hourly,remainingStock:p.stock-used,remainingUsableStock:p.stock-p.protectedStock-used};
 return {status:'scenario',issues:[],rows,totals,coverage:totals.need?(totals.need-totals.uncovered)/totals.need:null,allMinimumsCovered:totals.uncovered===0,verifiedReadiness:null,actualReserve:null,approvedAllocation:null,savingsNok:null};
}
