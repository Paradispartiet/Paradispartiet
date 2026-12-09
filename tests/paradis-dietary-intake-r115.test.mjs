import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const r=JSON.parse(readFileSync(new URL('../docs/REGJERING-KOSTINNTAK-R115.json',import.meta.url),'utf8'));
assert.equal(r.period,'2022-2023');assert.equal(r.scope,'adult-dietary-survey-not-supply');assert.equal(r.region,'NO');
assert.equal(r.rows.length,129);assert.equal(new Set(r.rows.map(x=>x.id)).size,129);
assert.equal(r.survey.men+r.survey.women,r.survey.participants);
assert.equal(r.survey.responsePercent,40);
const groups={all:1964,men:915,women:1049};
const seen=new Map();
for(const x of r.rows){
 assert.equal(x.period,r.period);assert.equal(x.n,groups[x.group]);assert.ok(Number.isFinite(x.value)&&x.value>=0);
 assert.ok(['MJ','g','mg','µg','RE'].includes(x.unit));assert.ok(['day','week'].includes(x.interval));
 assert.ok(r.sources[x.source]?.url.startsWith('https://www.helsedirektoratet.no/'));
 for(const k of ['physicalSupply','selfSufficiency','actualWorkMinutes','localShare'])assert.equal(x[k],null);
 if(x.source==='nutrients'){assert.equal(x.basis,'weighted-reported-intake-including-supplements');assert.equal(x.interval,'day');assert.ok(Number.isFinite(x.sd)&&x.sd>=0);}
 else{assert.equal(x.source,'food');assert.equal(x.basis,'reported-food-intake');assert.equal(x.sd,null);}
 const key=x.source+':'+x.metric;const a=seen.get(key)||[];a.push(x);seen.set(key,a);
}
assert.equal(seen.size,43);
for(const a of seen.values()){assert.equal(a.length,3);assert.equal(new Set(a.map(x=>x.group)).size,3);assert.equal(new Set(a.map(x=>x.unit+':'+x.interval)).size,1);}
const value=id=>r.rows.find(x=>x.id===id).value;
assert.equal(value('R115:n:energy:all'),9.3);assert.equal(value('R115:n:protein:all'),94);assert.equal(value('R115:n:wholegrain:all'),57);
assert.equal(value('R115:f:fish:all'),231);assert.equal(value('R115:f:fruit-veg:all'),299);
assert.equal(r.rows.filter(x=>x.metric==='wholegrain').length,3);
assert.equal(r.rows.filter(x=>x.source==='nutrients').length,111);assert.equal(r.rows.filter(x=>x.source==='food').length,18);
console.log('R11.5: 129 kildeverdier, 43 måleområder, periode-/gruppe-/enhetskontroller bestått');
