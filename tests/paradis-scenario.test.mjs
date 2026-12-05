import assert from 'node:assert/strict';
import {scenario,defaults} from '../paradis-scenario.mjs';
const x=scenario(defaults);
assert.equal(x.annualHours,403000);assert.equal(x.area,60000);assert.equal(x.homeEnergyKwh,3600000);assert.equal(x.foodKcal,894250000);assert.equal(scenario({...defaults,participants:0}).annualHours,0);assert.equal(scenario({...defaults,weeks:46}).annualHours,356500);assert.ok(Math.abs(x.allocation.reduce((a,b)=>a+b.hours,0)-x.annualHours)<1e-7);assert.throws(()=>scenario({...defaults,hours:16}),RangeError);assert.throws(()=>scenario({...defaults,population:NaN}),RangeError);assert.equal(scenario({...defaults,population:2000}).area,120000);console.log('10 scenariokontroller bestått');
