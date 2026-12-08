export function validateSimplifications(reg,packages,measurement){
 if(reg?.status!=='hypotheses-not-gains'||reg.region!=='4224'||reg.year!=='2025'||!Array.isArray(reg.rows)||!Array.isArray(packages?.packages)||!Array.isArray(measurement?.rows)||reg.actualSavedMinutes!==null)throw Error('Ugyldig hypoteseregister');
 const ids=new Set(),tasks=new Set(measurement.rows.map(r=>r.id)),categories=new Set(['styring','rettssikkerhet','okonomi','personell','anskaffelser','digital','samordning','ovrig']);
 for(const r of reg.rows){const p=packages.packages.find(p=>p.id===r.packageId);
 if(!r.id||ids.has(r.id)||!p||!Array.isArray(r.taskIds)||!r.taskIds.length||new Set(r.taskIds).size!==r.taskIds.length||r.taskIds.some(t=>!tasks.has(t)||!p.tasks.includes(t))||!categories.has(r.adminCategory)||r.status!=='hypothesis'||['baselineMinutes','recurringMinutes','transitionMinutes','savedMinutes','source'].some(k=>r[k]!==null)||['name','hypothesis','measurement','safeguard'].some(k=>typeof r[k]!=='string'||!r[k].trim()))throw Error('Ugyldig hypotese '+r.id);ids.add(r.id);}
 return {count:ids.size,packages:[...new Set(reg.rows.map(r=>r.packageId))],actualSavedMinutes:null};
}
