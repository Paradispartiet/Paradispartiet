export function readWorkReference(r,w){
 const req=(v,m)=>{if(!v)throw Error(m)},sum=a=>a.reduce((x,y)=>x+y,0);
 req(r.year===2025&&r.actualWorkMinutes===null&&r.status==='validated-import-log-numeric-snapshot'&&w.region==='4224'&&w.year===2025&&w.apiVerified===false,'Source boundary');
 const rows=r.rows.filter(x=>x.table==='12540');req(rows.length===450&&new Set(rows.map(x=>JSON.stringify(Object.entries(x.codes).sort()))).size===450&&rows.every(x=>x.codes.Region==='4224'&&x.codes.Tid==='2025'&&x.unit.base==='personer'&&Number.isSafeInteger(x.value)&&x.value>=0),'Source cells');
 const bands=['01-09','10-19','20-29','30-34','35-37','38+'],pct=['P000-019','P020-039','P040-059','P060-079','P080-099','P100'];
 const employment=['LonnstakerBosted','LonnstakerArbSted'].map(code=>{const get=id=>{const a=rows.filter(x=>x.codes.Kjonn==='0'&&x.codes.Alder==='15-74'&&x.codes.ArbeidsTidRen===id&&x.codes.ContentsCode===code);req(a.length===1,'Missing '+id);return a[0].value;};const total=get('P000-100'),hours=bands.map(id=>({id,count:get(id)})),fteBands=pct.map(id=>({id,count:get(id)})),full=get('H'),part=get('D');return {code,total,hours,fteBands,full,part,hourBandDifference:sum(hours.map(x=>x.count))-total,fteBandDifference:sum(fteBands.map(x=>x.count))-total,fullPartDifference:full+part-total};});
 req(employment[0].total===w.counts.resident&&employment[1].total===w.counts.workplace,'R67 discrepancy; review');
 return {status:'existing-api-log-reference-crosscheck',numericCells:rows.length,employment,matchedR67Totals:2,commutingApiVerified:false,actualWorkMinutes:null,availableHours:null,qualifiedAvailableHours:null,overallFeasibility:null};
}
