import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const r=JSON.parse(readFileSync(new URL('../docs/REGJERING-MATFORBRUK-SVINN-R111.json',import.meta.url),'utf8'));
assert.equal(r.year,'2025');assert.equal(r.region,'NO');assert.equal(r.scope,'published-national-food-context');
assert.equal(r.rows.length,34);assert.equal(new Set(r.rows.map(x=>x.id)).size,34);
assert.equal(Object.keys(r.sources).length,4);
for(const x of r.rows){assert.ok(r.sources[x.source]?.url.startsWith('https://'));assert.equal(x.year,'2025');assert.ok(Number.isFinite(x.value)&&x.value>=0);assert.ok(x.boundary&&x.locator&&x.unit);for(const k of ['actualWorkMinutes','localShare','physicalSupply','selfSufficiency'])assert.equal(x[k],null);}
const v=id=>r.rows.find(x=>x.id===id).value;
assert.equal(['retail','industry','kbs','wholesale','service'].reduce((a,id)=>a+v('R111:waste:'+id),0),v('R111:waste:total'));
assert.equal(v('R111:self:self'),40.7);assert.equal(v('R111:self:feed-adjusted'),35.7);assert.equal(v('R111:self:coverage'),78.3);
assert.equal(r.rows.filter(x=>x.id==='R111:diet:fish-round').length,1);
assert.equal(r.rows.find(x=>x.id==='R111:waste:household').kind,'household-food-waste-context');
assert.equal(r.rows.find(x=>x.id==='R111:diet:light-margarine').boundary.includes('ikke additiv'),true);
console.log('R11.1: kilde-, enhets- og overlappskontroller bestått');
