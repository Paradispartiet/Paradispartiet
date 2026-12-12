export const registers={
  "livestock": "REGJERING-ASERAL-HUSDYRLEVERANSER-R129.json",
  "electricity": "REGJERING-ASERAL-ELHUB-2025.json",
  "energy": "REGJERING-ASERAL-ENERGIREGNSKAP-R04.json",
  "population": "REGJERING-ASERAL-BEFOLKNING-R117.json",
  "farm": "REGJERING-ASERAL-JORDBRUK-R125.json"
};
export function reconcilePhysical({livestock:l,electricity:e,energy:p,population:b,farm:f}){
 const req=(v,m)=>{if(!v)throw Error(m)},sum=a=>a.reduce((s,x)=>s+x,0);
 const dec=(v,s)=>{req(typeof v==='string'&&/^\d+(\.\d+)?$/.test(v),'Missing or invalid decimal');const n=Number(v)*s;req(Number.isSafeInteger(Math.round(n))&&Math.abs(n-Math.round(n))<1e-5,'Precision');return Math.round(n)};
 req(l.region==='4224'&&l.year===2025&&l.scope==='municipal-deliveries-not-edible-supply'&&l.actualWorkMinutes===null,'Livestock boundary');
 req(b.region==='4224'&&String(b.year)==='2025'&&b.referenceDate==='2025-01-01','Population period');
 const pop=b.totalReference.value;req(Number.isInteger(pop)&&pop>0&&pop===b.reconciled.population,'Population reconciliation');
 const fieldset=id=>{const a=l.datasets.filter(x=>x.id===id);req(a.length===1,'Dataset');const z=a[0];req(new Set(z.fields.map(x=>x.field)).size===z.fields.length&&z.fields.every(x=>x.numeric+x.blank===z.localRows),'Field coverage');return z};
 const milk=fieldset('melk'),meat=fieldset('slakt');req(milk.unit==='liter'&&meat.unit==='kg','Units');
 const read=(set,key,s)=>{const a=set.fields.filter(x=>x.field===key);req(a.length===1,'Field '+key);const x=a[0];if(x.blank>0){req(x.completeReportedSum===null,'Incomplete field');return null}req(x.numeric===set.localRows&&x.reportedSum===x.completeReportedSum,'Complete field');return dec(x.completeReportedSum,s)};
 const species={sheep:['lam_kg','lam_villsau_kg','sau_kg','ungsau_kg','vaer_kg'],cattle:['kalv_kg','ku_kg','kvige_kg','okse_kg','ungokse_kastrat_kg','ungku_kg'],pig:['gris_kg','purke_kg','raane_kg'],goat:['geit_kg','kje_kg'],poultry:['and_kg','gaas_kg','hane_kg','hons_kg','kalkun_kg','kylling_kg'],horse:['hest_foll_kg']};
 const keys=Object.values(species).flat();req(new Set(keys).size===keys.length&&meat.fields.length===keys.length+1&&meat.fields.every(x=>keys.includes(x.field)||x.field==='ull_kg'),'Slaughter partition');
 const groups=Object.fromEntries(Object.entries(species).map(([id,ks])=>{const vals=ks.map(k=>read(meat,k,10));return [id,vals.includes(null)?null:sum(vals)]}));
 const total=Object.values(groups).includes(null)?null:sum(Object.values(groups))/10,wool=read(meat,'ull_kg',10);
 req(e.geography==='4224 Åseral'&&e.year===2025&&e.completeMonths===12&&e.hoursPerGroup===8760&&e.months.length===12,'Electricity coverage');
 const eg=['business','industry','private'],months=e.months.map((m,i)=>{req(m.month===i+1&&Number.isInteger(m.hoursPerGroup)&&m.hoursPerGroup>0&&/^[a-f0-9]{64}$/.test(m.sha256DecodedCsv),'Month provenance');const a=eg.map(k=>dec(m.annualContributionKWh[k],1000));return {month:m.month,hours:m.hoursPerGroup,milliKWh:sum(a),groups:a}});
 req(sum(months.map(x=>x.hours))===8760,'Hour coverage');const annual=eg.map((k,i)=>{const n=sum(months.map(x=>x.groups[i]));req(n===dec(e.groupsKWh[k],1000),'Group reconciliation');return n});
 const annualTotal=sum(annual);req(annualTotal===dec(e.totalKWh,1000),'Annual reconciliation');
 req(p.geography==='4224 Åseral'&&p.plants.length===4&&new Set(p.plants.map(x=>x.nveId)).size===4&&p.plants.every(x=>x.actual2025GWh===null&&Number.isFinite(x.normalGWh)&&x.normalGWh>=0&&Number.isFinite(x.maxMW)&&x.maxMW>=0),'Production reference');
 const normalGWh=sum(p.plants.map(x=>x.normalGWh)),installedMW=sum(p.plants.map(x=>x.maxMW));req(Math.abs(normalGWh-p.derived.normalGWh)<1e-6&&Math.abs(installedMW-p.derived.maxMW)<1e-6,'Plant reconciliation');
 req(f.region==='4224','Farm region');const area=id=>{const a=f.rows.filter(x=>x.id==='06462:'+id);req(a.length===1&&a[0].year===2025&&a[0].unit==='daa'&&Number.isFinite(a[0].value)&&a[0].value>=0,'Area');return a[0].value};
 const areaDaa=area('area-total'),cultivatedDaa=area('fully-cultivated');req(cultivatedDaa<=areaDaa,'Area subset');
 return {status:'physical-observations-not-supply-balance',region:'4224',year:2025,population:pop,food:{cowMilkLitres:read(milk,'kumelk_liter',1),goatMilkLitres:read(milk,'geitemelk_liter',1),slaughterKg:total,speciesKg:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v===null?null:v/10])),woolKg:wool===null?null:wool/10,areaDaa,cultivatedDaa,edibleSupply:null,localConsumption:null,imports:null,exports:null,selfSufficiency:null},electricity:{annualKWh:annualTotal/1000,groupsKWh:Object.fromEntries(eg.map((k,i)=>[k,annual[i]/1000])),monthlyKWh:months.map(m=>({month:m.month,kWh:m.milliKWh/1000})),selectedNormalGWh:normalGWh,selectedInstalledMW:installedMW,actualGenerationGWh:null,gridImportsGWh:null,gridExportsGWh:null,peakDemandMW:null,islandOperationMW:null,reserveGWh:null},actualWorkMinutes:null,fullRequiredHours:null,overallFeasibility:null};
}
