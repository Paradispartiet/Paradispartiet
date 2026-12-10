// R13.2: additive chemical composition only; never a ration optimizer.
export function calculateFeedNutrients(feed,profiles){
 const ids=['dairy-cows','suckler-cows','other-cattle','sheep','other-animals'], classes=['roughage','concentrate','other'];
 const metrics={grossEnergyMJPerKgDM:{unit:'MJ',factor:1,max:100},crudeProteinGPerKgDM:{unit:'kg',factor:.001,max:1000},calciumGPerKgDM:{unit:'kg',factor:.001,max:1000},phosphorusGPerKgDM:{unit:'kg',factor:.001,max:1000}};
 const keys=Object.keys(metrics),exact=(obj,ks)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===ks.length&&ks.every(k=>Object.hasOwn(obj,k)),num=(v,max)=>Number.isFinite(v)&&v>=0&&v<=max, sum=a=>a.reduce((s,v)=>s+v,0), eq=(a,b)=>Math.abs(a-b)<=1e-6;
 const blank=issue=>({status:'incomplete',issues:[issue],groups:null,totals:null,biologicalAdequacy:null,actualIntake:null,selfSufficiency:null});
 if(feed?.status!=='balanced-feed-scenario'||!Array.isArray(feed.groups)||feed.groups.length!==ids.length||!ids.every(id=>feed.groups.filter(g=>g?.id===id).length===1)||!Array.isArray(feed.balances)||feed.balances.length!==classes.length)return blank('Krever avstemt tørrstoffscenario med fem dyregrupper og tre fôrtyper');
 if(!exact(profiles,ids))return blank('Alle dyregrupper må behandles');
 for(const g of feed.groups){if(!exact(g.demandKgDM,classes)||classes.some(c=>!num(g.demandKgDM[c],1e10)))return blank('Ugyldig tørrstoffbehov');}
 for(const c of classes){const rows=feed.balances.filter(b=>b?.id===c);if(rows.length!==1||rows[0].difference!==0||!num(rows[0].demand,5e10)||!eq(rows[0].demand,sum(feed.groups.map(g=>g.demandKgDM[c]))))return blank('Avvik i tørrstoffregnskap: '+c);}
 const groups=[];
 for(const id of ids){
  const g=feed.groups.find(x=>x.id===id),p=profiles[id];
  if(!exact(p,classes))return blank('Alle fôrtyper må behandles for '+id);
  const rows=[];
  for(const c of classes){
   const dm=g.demandKgDM[c],profile=p[c];
   if(dm===0){if(profile!==null)return blank('Bruk null for fôrstrøm uten tørrstoff: '+id+'/'+c);rows.push({id:c,dm,values:Object.fromEntries(keys.map(k=>[k,0]))});continue;}
   if(profile===null){rows.push({id:c,dm,values:Object.fromEntries(keys.map(k=>[k,null]))});continue;}
   if(!exact(profile,keys))return blank('Ugyldig næringsprofil: '+id+'/'+c);
   const values={},sources={};
   for(const k of keys){
    const q=profile[k];if(q===null){values[k]=null;continue;}
    if(!exact(q,['value','basis','source'])||!num(q.value,metrics[k].max)||!['scenario','table','analysis'].includes(q.basis)||typeof q.source!=='string'||!q.source.trim())return blank('Ugyldig verdi eller kilde: '+id+'/'+c+'/'+k);
    values[k]=dm*q.value*metrics[k].factor;sources[k]={...q};
   }
   if(sum(['crudeProteinGPerKgDM','calciumGPerKgDM','phosphorusGPerKgDM'].map(k=>profile[k]?.value??0))>1000)return blank('Næringsmasse overstiger tørrstoff');
   rows.push({id:c,dm,values,sources});
  }
  groups.push({id,rows});
 }
 const aggregate=rows=>Object.fromEntries(keys.map(k=>{
  const known=rows.filter(r=>r.values[k]!==null),knownDM=sum(known.map(r=>r.dm)),totalDM=sum(rows.map(r=>r.dm)),knownSubtotal=sum(known.map(r=>r.values[k])),complete=rows.every(r=>r.values[k]!==null);
  return [k,{unit:metrics[k].unit,value:complete?knownSubtotal:null,knownSubtotal,knownDM,totalDM,complete}];
 }));
 for(const g of groups)g.totals=aggregate(g.rows);
 const totals=aggregate(groups.flatMap(g=>g.rows));
 return {status:keys.every(k=>totals[k].complete)?'complete-composition-scenario':'partial-composition-scenario',issues:[],groups,totals,biologicalAdequacy:null,actualIntake:null,selfSufficiency:null};
}
