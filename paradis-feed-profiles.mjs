// R13.3: reference composition profiles, not measured local feed.
export function buildFeedProfileIndex(data){
 const keys=['grossEnergyMJPerKgDM','crudeProteinGPerKgDM','calciumGPerKgDM','phosphorusGPerKgDM'];
 const fail=m=>{throw Error(m)},valid=n=>Number.isFinite(n)&&n>=0;
 if(data?.scope!=='international-reference-not-local'||!Array.isArray(data.profiles)||!data.profiles.length)fail('Invalid profile library');
 const index=new Map(),refs=new Set();
 for(const p of data.profiles){
  if(typeof p.id!=='string'||!p.id||index.has(p.id)||!['roughage','concentrate','other'].includes(p.feedClass)||!/^https:\/\/www\.feedipedia\.org\/node\/\d+$/.test(p.source)||typeof p.table!=='string'||!p.table||!p.metrics||Object.keys(p.metrics).length!==keys.length)fail('Invalid profile');
  for(const k of keys){
   const q=p.metrics[k],unit=k===keys[0]?'MJ/kg DM':k===keys[1]?'% DM':'g/kg DM',scale=k===keys[1]?10:1;
   if(!q||q.sourceUnit!==unit||!valid(q.sourceAverage)||!valid(q.value)||Math.abs(q.value-q.sourceAverage*scale)>1e-8||q.value>(k===keys[0]?100:1000)||!valid(q.min)||!valid(q.max)||q.min>q.sourceAverage||q.max<q.sourceAverage||!Number.isSafeInteger(q.n)||q.n<1||typeof q.id!=='string'||!q.id||refs.has(q.id))fail('Invalid reference '+p.id+'/'+k);
   refs.add(q.id);
  }
  if(keys.slice(1).reduce((s,k)=>s+p.metrics[k].value,0)>1000)fail('Invalid chemical mass');
  index.set(p.id,p);
 }
 return index;
}
export function mixFeedProfiles(data,feedClass,parts,expectedKgDM){
 const keys=['grossEnergyMJPerKgDM','crudeProteinGPerKgDM','calciumGPerKgDM','phosphorusGPerKgDM'];
 const index=buildFeedProfileIndex(data);
 const fail=m=>{throw Error(m)},valid=n=>Number.isFinite(n)&&n>=0&&n<=1e10;
 if(!['roughage','concentrate','other'].includes(feedClass)||!valid(expectedKgDM)||!Array.isArray(parts))fail('Invalid mixture');
 let mass=0;const seen=new Set();
 for(const p of parts){
  if(!p||!valid(p.kgDM)||p.kgDM===0||seen.has(p.profileId))fail('Invalid component');
  if(p.profileId!==null&&index.get(p.profileId)?.feedClass!==feedClass)fail('Wrong or unknown feed class');
  seen.add(p.profileId);mass+=p.kgDM;
 }
 if(Math.abs(mass-expectedKgDM)>1e-6)fail('Unreconciled mixture mass');
 if(!mass)return {status:'zero-flow',profile:null,knownKgDM:0,totalKgDM:0};
 const known=parts.filter(p=>p.profileId!==null),knownKgDM=known.reduce((s,p)=>s+p.kgDM,0);
 if(knownKgDM===0||parts.some(p=>p.profileId===null))return {status:'incomplete',profile:null,knownKgDM,totalKgDM:mass};
 const profile=Object.fromEntries(keys.map(k=>[k,{value:known.reduce((s,p)=>s+p.kgDM*index.get(p.profileId).metrics[k].value,0)/mass,basis:'table',source:known.map(p=>{const q=index.get(p.profileId);return `${q.metrics[k].id} ${q.source} (${q.table}; ${p.kgDM} kg DM)`}).join('; ')}]));
 return {status:'reference-mixture',profile,knownKgDM,totalKgDM:mass};
}
