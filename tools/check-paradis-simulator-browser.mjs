import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
const base='http://127.0.0.1:8765/Paradispartiet/';
const digits=s=>Number(s.replace(/[^0-9]/g,''));
for(const [engine,launcher,sizes] of [['chromium',chromium,[[390,844],[1440,900]]],['webkit',webkit,[[820,1180],[1180,820]]]]){
 const browser=await launcher.launch();
 try{
  for(const [width,height] of sizes){
   const page=await browser.newPage({viewport:{width,height},serviceWorkers:'block'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'regjering.html');
   await page.locator('a[href="paradis-simulator.html"]').click();
   await page.waitForURL('**/paradis-simulator.html');
   await page.waitForFunction(()=>document.querySelector('#allocation').children.length===5);
   await page.waitForFunction(()=>document.querySelector('#register-state').textContent.includes('49 oppgavekategorier'));
   const number=async id=>digits(await page.locator('#'+id).textContent());
   assert.equal(await number('annual'),403000);
   assert.equal(await number('area'),60000);
   assert.equal(await number('uncovered'),50);
   await page.locator('#skill').fill('50');assert.equal(await number('uncovered'),0);
   await page.locator('#population').fill('2000');assert.equal(await number('area'),120000);assert.equal(await number('annual'),806000);
   await page.locator('#participants').fill('0');assert.equal(await number('annual'),0);
   await page.locator('#reset').click();assert.equal(await number('annual'),403000);assert.equal(await number('uncovered'),50);
   assert.ok(!(await page.locator('#sim-error').isVisible()));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth<=3),'overflow '+engine+' '+width);
   assert.deepEqual(errors,[]);
   await page.close();console.log('PASS simulator',engine,width,height);
  }
 }finally{await browser.close();}
}
