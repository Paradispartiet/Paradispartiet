import {buildFeedProfileIndex,mixFeedProfiles} from './paradis-feed-profiles.mjs';
import {calculateFeedNutrients} from './paradis-feed-nutrients.mjs';
export function reconcileFeedComposition(feed,library,selection){
 const groups=['dairy-cows','suckler-cows','other-cattle','sheep','other-animals'],classes=['roughage','concentrate','other'];
 const metrics={grossEnergyMJPerKgDM:{unit:'MJ',factor:1},crudeProteinGPerKgDM:{unit:'kg',factor:.001},calciumGPerKgDM:{unit:'kg',factor:.001},phosphorusGPerKgDM:{unit:'kg',factor:.001}};
 const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
 const blank=issue=>({status:'incomplete',issues:[issue],groups:null,totals:null,biologicalAdequacy:null,actualIntake:null,selfSufficiency:null});
 try{
  buildFeedProfileIndex(library);
  if(!exact(selection,groups))return blank('Alle fem dyregrupper må avstemmes.');
  const empty=Object.fromEntries(groups.map(id=>[id,Object.fromEntries(classes.map(k=>[k,null]))]));
  const baseline=calculateFeedNutrients(feed,empty);
  if(baseline.status==='incomplete')return blank(baseline.issues.join(' · '));
  const profiles={},rows=[];
  for(const id of groups){
   if(!exact(selection[id],classes))return blank('Manglende fôrklasse: '+id);
   profiles[id]={};const g=feed.groups.find(x=>x.id===id);
   for(const feedClass of classes){
    const parts=selection[id][feedClass],mass=g.demandKgDM[feedClass],mix=mixFeedProfiles(library,feedClass,parts,mass);
    profiles[id][feedClass]=mix.profile;
    const known=mixFeedProfiles(library,feedClass,parts.filter(p=>p.profileId!==null),mix.knownKgDM);
    rows.push({id,feedClass,kgDM:mass,knownKgDM:mix.knownKgDM,parts:parts.map(p=>({...p})),knownProfile:known.profile,totals:Object.fromEntries(Object.entries(metrics).map(([k,m])=>{const subtotal=known.profile?known.profile[k].value*mix.knownKgDM*m.factor:0;return [k,{unit:m.unit,knownSubtotal:subtotal,value:mix.status==='incomplete'?null:subtotal}]}))});
   }
  }
  const engine=calculateFeedNutrients(feed,profiles);
  if(engine.status==='incomplete')return blank(engine.issues.join(' · '));
  const aggregate=rs=>Object.fromEntries(Object.entries(metrics).map(([k,m])=>{
   const knownKgDM=rs.reduce((s,x)=>s+x.knownKgDM,0),totalKgDM=rs.reduce((s,x)=>s+x.kgDM,0),knownSubtotal=rs.reduce((s,x)=>s+x.totals[k].knownSubtotal,0),complete=rs.every(x=>x.totals[k].value!==null);
   return [k,{unit:m.unit,knownKgDM,totalKgDM,knownSubtotal,value:complete?knownSubtotal:null,complete}];
  }));
  const totals=aggregate(rows);
  for(const [k,v] of Object.entries(totals))if(v.complete&&(engine.totals[k].value===null||Math.abs(v.value-engine.totals[k].value)>Math.max(1e-6,Math.abs(v.value)*1e-12)))return blank('Avvik mellom næringsmotor og blandingsregnskap: '+k);
  return {status:Object.values(totals).every(x=>x.complete)?'complete-reference-composition':'partial-reference-composition',issues:[],groups:groups.map(id=>({id,rows:rows.filter(x=>x.id===id),totals:aggregate(rows.filter(x=>x.id===id))})),totals,biologicalAdequacy:null,actualIntake:null,selfSufficiency:null};
 }catch(e){return blank(String(e.message||e));}
}
