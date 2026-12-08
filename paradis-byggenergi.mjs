export function readBuildingEnergy(d){
 if(d?.version!==1||d.municipality!=='4224'||d.year!==2025||d.status!=='reported-table-excerpt'||d.directApiVerified!==false||!Array.isArray(d.rows)||d.rows.length!==6)throw Error('Ugyldig referanse');
 const ids=['institution','culture','school','administration','sports','kindergarten'];
 if(d.rows.some((x,i)=>x.code!==ids[i]||typeof x.label!=='string'||!Number.isSafeInteger(x.mwh)||x.mwh<0)||!Number.isSafeInteger(d.totalMWh)||d.rows.reduce((a,x)=>a+x.mwh,0)!==d.totalMWh)throw Error('Avvik i energisum');
 return {rows:d.rows.map(x=>({...x,kWh:x.mwh*1000})),totalKWh:d.totalMWh*1000,verifiedSavings:null};
}
export function buildingScenario(d,percent,selected){
 const x=readBuildingEnergy(d);
 if(!Number.isSafeInteger(percent)||percent<0||percent>100||!Array.isArray(selected)||!selected.length||new Set(selected).size!==selected.length||selected.some(id=>!x.rows.some(r=>r.code===id)))throw Error('Ugyldig scenario');
 const baseline=x.rows.filter(r=>selected.includes(r.code)).reduce((s,r)=>s+r.kWh,0);
 return {basis:'illustration',baselineKWh:baseline,assumedPercent:percent,illustrativeReductionKWh:baseline*percent/100,illustrativeAfterKWh:baseline*(100-percent)/100,verifiedSavings:null,investmentNok:null,netGainNok:null};
}
