export const sectors=[['school','Grunnskole','school.total'],['kindergarten','Barnehage','kindergarten.total'],['care','Omsorg','care.total']];
export function readFte(register){
 if(register?.region!=='4224'||register?.year!=='2025'||!Array.isArray(register.rows))throw Error('Ugyldig register');
 const get=id=>{const a=register.rows.filter(r=>r.id===id);if(a.length!==1||a[0].unit?.base!=='årsverk'||!Number.isFinite(a[0].value)||a[0].value<0||a[0].codes?.Tid!=='2025'||a[0].codes?.KOKkommuneregion0000!=='4224')throw Error('Ugyldig årsverk '+id);return a[0].value;};
 return sectors.map(([id,label,key])=>({id,label,fte:get(key),alternativeFte:id==='school'?get('school.excludingLongAbsence'):null}));
}
export function scenario(rows,inputs={}){
 if(!Array.isArray(rows)||rows.length!==3||sectors.some(([id])=>rows.filter(r=>r.id===id).length!==1))throw Error('Ufullstendig grunnlag');
 const result=rows.map(r=>{const a=inputs[r.id]??{},fte=r.id==='school'&&a.excludeLongAbsence===true?r.alternativeFte:r.fte,h=a.hoursPerFte;
 if(!Number.isFinite(fte)||fte<0||h!=null&&(!Number.isFinite(h)||h<=0||h>8784))throw Error('Ugyldig forutsetning');
 return {id:r.id,fte,scenarioHours:h==null?null:fte*h,actualWorkMinutes:null};});
 return {rows:result,totalScenarioHours:result.every(r=>r.scenarioHours!==null)?result.reduce((s,r)=>s+r.scenarioHours,0):null,actualWorkMinutes:null};
}
