import {readFileSync} from 'node:fs';
import {buildFeedProfileIndex,mixFeedProfiles} from '../paradis-feed-profiles.mjs';
const data=JSON.parse(readFileSync(new URL('../docs/REGJERING-FORPROFILER-R133.json',import.meta.url),'utf8'));
function tests(data,build,mix){
 let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++},near=(a,b)=>Math.abs(a-b)<1e-8,throws=(f,m)=>{let hit=false;try{f()}catch{hit=true}ok(hit,m)};
 const index=build(data);ok(index.size===6,'six profiles');ok([...index.values()].flatMap(p=>Object.values(p.metrics)).length===24,'24 references');
 ok(index.get('timothy-silage').metrics.crudeProteinGPerKgDM.value===139,'protein conversion');
 ok(index.get('barley-grain').metrics.grossEnergyMJPerKgDM.n===304,'sample count');
 const a=mix(data,'roughage',[{profileId:'timothy-silage',kgDM:75},{profileId:'timothy-hay',kgDM:25}],100);
 ok(a.status==='reference-mixture','mixed');ok(near(a.profile.crudeProteinGPerKgDM.value,127),'weighted protein');ok(near(a.profile.grossEnergyMJPerKgDM.value,18.175),'weighted energy');ok(near(a.profile.calciumGPerKgDM.value,3.075),'weighted Ca');ok(near(a.profile.phosphorusGPerKgDM.value,2.625),'weighted P');ok(a.profile.crudeProteinGPerKgDM.source.includes('feedipedia:16936')&&a.profile.crudeProteinGPerKgDM.source.includes('feedipedia:16888'),'provenance');
 const b=mix(data,'roughage',[{profileId:'timothy-silage',kgDM:80},{profileId:null,kgDM:20}],100);
 ok(b.profile===null&&b.knownKgDM===80&&b.totalKgDM===100,'unknown not imputed');
 ok(mix(data,'other',[],0).status==='zero-flow','zero');ok(mix(data,'other',[{profileId:null,kgDM:1}],1).status==='incomplete','unknown only');
 throws(()=>mix(data,'roughage',[{profileId:'barley-grain',kgDM:1}],1),'wrong class');
 throws(()=>mix(data,'roughage',[{profileId:'unknown',kgDM:1}],1),'unknown id');
 throws(()=>mix(data,'roughage',[{profileId:'timothy-hay',kgDM:99}],100),'mass');
 throws(()=>mix(data,'roughage',[{profileId:'timothy-hay',kgDM:1},{profileId:'timothy-hay',kgDM:1}],2),'duplicate');
 throws(()=>mix(data,'roughage',[{profileId:'timothy-hay',kgDM:-1}],1),'negative');
 throws(()=>mix(data,'roughage',[{profileId:'timothy-hay',kgDM:0}],0),'zero component');
 throws(()=>mix(data,'roughage',[{profileId:'timothy-hay',kgDM:NaN}],1),'NaN');
 const clone=()=>JSON.parse(JSON.stringify(data));let d=clone();d.profiles[0].metrics.crudeProteinGPerKgDM.value=13.9;throws(()=>build(d),'conversion');
 d=clone();d.profiles[1].metrics.calciumGPerKgDM.id=d.profiles[0].metrics.calciumGPerKgDM.id;throws(()=>build(d),'duplicate id');
 d=clone();d.profiles[0].metrics.calciumGPerKgDM.n=0;throws(()=>build(d),'sample count');
 d=clone();d.profiles[0].metrics.calciumGPerKgDM.min=4;throws(()=>build(d),'range');
 d=clone();d.scope='local';throws(()=>build(d),'scope');
 return n;
}
console.log('R13.3: '+tests(data,buildFeedProfileIndex,mixFeedProfiles)+' kontroller bestått');
