const keys=['business','industry','private'],hours=[744,672,743,720,744,720,744,744,720,745,720,744],dataset='consumption_per_group_municipality_hour';
function wh(s){if(typeof s!=='string'||!/^\d{1,12}(?:\.\d{1,3})?$/.test(s))throw Error('Ugyldig kWh');const [a,b='']=s.split('.'),v=Number(a)*1000+Number(b.padEnd(3,'0'));if(!Number.isSafeInteger(v))throw Error('Ugyldig presisjon');return v;}
function sum(a){const v=a.reduce((s,x)=>s+x,0);if(!Number.isSafeInteger(v))throw Error('Ugyldig sum');return v;}
function groupValues(o){if(!o||Object.keys(o).sort().join(',')!==keys.join(','))throw Error('Ugyldige grupper');return Object.fromEntries(keys.map(k=>[k,wh(o[k])]));}
export function readElhubReference(d){
 if(d?.version!==1||d.dataset!==dataset||d.geography!=='4224 Åseral'||d.year!==2025||d.source!=='Elhub, CC BY 4.0'||d.mode!=='download'||d.completeMonths!==12||d.hoursPerGroup!==8760||!Array.isArray(d.months)||d.months.length!==12||!Number.isSafeInteger(d.provenance?.workflowRun)||!Number.isSafeInteger(d.provenance?.artifactId)||!/^sha256:[a-f0-9]{64}$/.test(d.provenance?.archiveDigest||''))throw Error('Ugyldig Elhub-register');
 const months=d.months.map((m,i)=>{const month=i+1,url='https://data.elhub.no/download/'+dataset+'/2025/'+dataset+'-all-no-2025-'+String(month).padStart(2,'0')+'-00.csv';if(m.month!==month||m.hoursPerGroup!==hours[i]||m.source!==url||!/^[a-f0-9]{64}$/.test(m.sha256DecodedCsv))throw Error('Ugyldig måned');const groups=groupValues(m.annualContributionKWh);return {month,groups,totalWh:sum(Object.values(groups))};});
 const groups=groupValues(d.groupsKWh),totalWh=wh(d.totalKWh);
 if(keys.some(k=>sum(months.map(m=>m.groups[k]))!==groups[k])||sum(Object.values(groups))!==totalWh||sum(months.map(m=>m.totalWh))!==totalWh)throw Error('Elhub-regnskap ikke avstemt');
 return {year:d.year,groups,totalWh,months,hoursPerGroup:d.hoursPerGroup};
}
export function elhubSeries(m,g='all'){if(g!=='all'&&!keys.includes(g))throw Error('Ukjent gruppe');return m.months.map(r=>({month:r.month,wh:g==='all'?r.totalWh:r.groups[g]}));}
