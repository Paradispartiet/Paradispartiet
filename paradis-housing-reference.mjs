// Read the existing R02 register; no writes to active scenario or local capacity.
export function readHousingReference(data){
 if(data?.version!==1||data.geography!=='4224 Åseral'||!Array.isArray(data.classes)||data.classes.length!==15||data.localAvailableHousingM2!==null||data.source?.table!=='06513')throw Error('Ugyldig boligregister');
 const seen=new Set(),limits=[0,30,40,50,60,80,100,120,140,160,200,250,300,350,null];
 const rows=data.classes.map((r,i)=>{
  if(r.id!=='B'+String(i+1).padStart(2,'0')||seen.has(r.id)||typeof r.label!=='string'||!r.label.trim()||!Number.isSafeInteger(r.count)||r.count<0||r.minimumAreaM2!==limits[i])throw Error('Ugyldig arealklasse');
  seen.add(r.id);
  const contribution=r.minimumAreaM2===null?null:r.count*r.minimumAreaM2;
  if(contribution!==r.minimumContributionM2||contribution!==null&&!Number.isSafeInteger(contribution))throw Error('Ugyldig arealbidrag');
  return {...r};
 });
 const total=rows.reduce((s,r)=>s+r.count,0),unknown=rows[14].count,known=total-unknown,lower=rows.reduce((s,r)=>s+(r.minimumContributionM2??0),0);
 const population=data.derived?.scenarioPopulation,need=population*60;
 if(!Number.isSafeInteger(population)||population<=0||!Number.isSafeInteger(total)||total<=0||!Number.isSafeInteger(lower)||lower<=0||data.derived.totalDwellings!==total||data.derived.classifiedDwellings!==known||data.derived.unclassifiedDwellings!==unknown||data.derived.lowerBoundM2!==lower||data.derived.scenarioAreaM2!==need||data.derived.differenceM2!==lower-need)throw Error('Boligregisteret er ikke avstemt');
 return {rows,total,known,unknown,lower,population,need,difference:lower-need,threshold:need/lower*100,available:null};
}
export function housingSensitivity(model,share){
 if(!Number.isFinite(share)||share<0||share>100)throw RangeError('Andel');
 const illustrativeArea=model.lower*share/100;
 return {share,illustrativeArea,difference:illustrativeArea-model.need,remaining:Math.max(0,model.need-illustrativeArea),coverage:illustrativeArea/model.need*100};
}
