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
   await page.locator('#population').fill('2000');
   await page.locator('a[href="paradis-economy.html"]').click();
   await page.waitForURL('**/paradis-economy.html');
   await page.waitForFunction(()=>document.querySelector('#complete').textContent==='0 / 9');
   assert.equal(await page.locator('#year-gap').textContent(),'–');
   assert.ok((await page.locator('#shared-population').textContent()).replace(/\s/g,'').includes('2000innbyggere'));
   for(const id of ['health','education','housing','food','transport','energy','technology','welfare','other']){
    await page.locator('#sector').selectOption(id);
    for(const [key,value] of Object.entries({baseline:'10',retained:'8',newOps:'4',transition:'1',investment:'5',revenueChange:'-2',newRecurring:'1',newCapital:'2'}))await page.locator('#econ-'+key).fill(value);
   }
   assert.equal(await page.locator('#complete').textContent(),'9 / 9');
   assert.equal(await page.locator('#year-gap').textContent(),'63');
   await page.reload();await page.waitForFunction(()=>document.querySelector('#complete').textContent==='9 / 9');
   await page.locator('a[href="paradis-transition.html"]').click();await page.waitForURL('**/paradis-transition.html');
   await page.locator('#import-v2').click();
   assert.equal(await page.locator('#tr-baseline').inputValue(),'90');assert.equal(await page.locator('#tr-basic').inputValue(),'');
   assert.equal(await page.locator('#tr-taxChange').inputValue(),'');assert.equal(await page.locator('#tr-hoursAvailable').inputValue(),'');
   assert.equal(await page.locator('#total').textContent(),'–');
   await page.locator('#clear').click();
   await page.locator('a[href="paradis-economy.html"]').click();await page.waitForURL('**/paradis-economy.html');
   await page.waitForFunction(()=>document.querySelector('#complete').textContent==='9 / 9');
   await page.locator('a[href="paradis-simulator.html"]').click();await page.waitForURL('**/paradis-simulator.html');
   await page.locator('#population').fill('1000');
   await page.locator('a[href="paradis-economy.html"]').click();await page.waitForURL('**/paradis-economy.html');await page.waitForFunction(()=>document.querySelector('#complete').textContent==='0 / 9');
   await page.locator('a[href="paradis-simulator.html"]').click();await page.waitForURL('**/paradis-simulator.html');await page.locator('#population').fill('2000');
   await page.locator('a[href="paradis-economy.html"]').click();await page.waitForURL('**/paradis-economy.html');await page.waitForFunction(()=>document.querySelector('#complete').textContent==='9 / 9');
   await page.locator('#sector').selectOption('other');
   await page.locator('#econ-baseline').fill('');assert.equal(await page.locator('#year-gap').textContent(),'–');
   await page.locator('#clear').click();assert.equal(await page.locator('#complete').textContent(),'0 / 9');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth<=3),'economy overflow '+engine+' '+width);
   assert.deepEqual(errors,[]);
   await page.locator('a[href="paradis-transition.html"]').click();
   await page.waitForURL('**/paradis-transition.html');
   await page.waitForFunction(()=>document.querySelector('#complete').textContent==='0 / 5');
   await page.locator('#duration').selectOption('2');
   for(const year of ['1','2']){
    await page.locator('#year').selectOption(year);
    const values={baseline:'10',retained:'8',basic:'3',otherOps:'1',transition:year==='1'?'1':'0',investment:year==='1'?'5':'0',taxChange:'-2',otherRevenue:'0',newRecurring:'1',newCapital:year==='1'?'2':'0',draw:year==='1'?'3':'0',repay:year==='1'?'0':'1',hoursAvailable:'403000',hoursRequired:'380000'};
    for(const [key,value] of Object.entries(values))await page.locator('#tr-'+key).fill(value);
    await page.locator('#protection').check();
   }
   assert.equal(await page.locator('#complete').textContent(),'2 / 2');
   assert.equal(await page.locator('#total').textContent(),'8 mill. kr');
   assert.equal(await page.locator('#debt').textContent(),'2 mill. kr');
   assert.ok((await page.locator('#gate').textContent()).includes('Grunnkontroll bestått'));
   await page.locator('#tr-repay').fill('4');assert.equal(await page.locator('#total').textContent(),'–');
   await page.locator('#clear').click();assert.equal(await page.locator('#complete').textContent(),'0 / 5');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth<=3),'transition overflow '+engine+' '+width);
   assert.deepEqual(errors,[]);
   await page.locator('a[href="paradis-reality.html"]').click();await page.waitForURL('**/paradis-reality.html');
   await page.waitForFunction(()=>document.querySelector('#national-count').textContent==='33');
   assert.equal(await page.locator('#local-count').textContent(),'0 / 4');
   await page.locator('#housing-available').fill('100000');
   await page.locator('#housing-period').fill('Testår, testområde');
   await page.locator('#housing-source').fill('Syntetisk test');
   await page.locator('#housing-comparable').check();
   assert.equal(await page.locator('#local-count').textContent(),'1 / 4');
   assert.equal(digits(await page.locator('#housing-gap').textContent()),20000);
   await page.reload();await page.waitForFunction(()=>document.querySelector('#local-count').textContent==='1 / 4');
   await page.locator('#category').selectOption('Energi');assert.equal(await page.locator('#national-grid article').count(),5);
   await page.locator('#clear-local').click();assert.equal(await page.locator('#local-count').textContent(),'0 / 4');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth<=3),'reality overflow '+engine+' '+width);
   assert.deepEqual(errors,[]);
   await page.locator('#housing-available').fill('100000');await page.locator('#housing-period').fill('Testår');await page.locator('#housing-source').fill('Test');await page.locator('#housing-comparable').check();
   await page.locator('a[href="paradis-build.html"]').click();await page.waitForURL('**/paradis-build.html');
   await page.waitForFunction(()=>document.querySelector('#build-ready').textContent==='0 / 7');
   for(const [key,value] of Object.entries({loss:'2000',reuseQty:'50000',rehabQty:'20000',convertQty:'5000',buildQty:'17000'}))await page.locator('#b-'+key).fill(value);
   await page.locator('#build-period').fill('Testår');await page.locator('#build-source').fill('Test');await page.locator('#build-comparable').check();
   assert.equal(await page.locator('#build-ready').textContent(),'1 / 7');assert.equal(await page.locator('#build-gap').textContent(),'0 m² rettighetsareal');
   await page.locator('#b-rehabQty').fill('60000');assert.equal(await page.locator('#build-ready').textContent(),'0 / 7');
   await page.locator('#b-rehabQty').fill('20000');await page.reload();await page.waitForFunction(()=>document.querySelector('#build-ready').textContent==='1 / 7');
   await page.locator('#reset-build').click();assert.equal(await page.locator('#build-ready').textContent(),'0 / 7');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth<=3),'build overflow '+engine+' '+width);assert.deepEqual(errors,[]);
   await page.locator('a[href="paradis-delivery.html"]').click();await page.waitForURL('**/paradis-delivery.html');
   await page.waitForFunction(()=>document.querySelector('#delivery-status').textContent.includes('Ingen samlet plan'));
   await page.locator('#cap-cost').fill('1000');await page.locator('#project-duration').fill('4');await page.locator('#dep-energy').check();
   await page.reload();await page.waitForFunction(()=>document.querySelector('#project-duration').value==='4');
   assert.equal(await page.locator('#cap-cost').inputValue(),'1000');assert.ok(await page.locator('#dep-energy').isChecked());
   await page.locator('#delivery-reset').click();assert.equal(await page.locator('#project-duration').inputValue(),'');assert.ok(!(await page.locator('#dep-energy').isChecked()));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth<=3),'delivery overflow '+engine+' '+width);assert.deepEqual(errors,[]);
   await page.evaluate(()=>{
    const key='paradispartiet.simulators.v4',state=JSON.parse(sessionStorage.getItem(key)),scope=state.scopes[String(state.input.population)];
    const zero={need:'0',existing:'0',loss:'0',reuseQty:'0',rehabQty:'0',convertQty:'0',buildQty:'0',source:'Syntetisk test',period:'Test',comparable:true};
    scope.build=Object.fromEntries(['housing','food','energy','water','education','health','community'].map(id=>[id,{...zero}]));
    scope.reality.housing={available:'120000',source:'Syntetisk test',period:'Test',comparable:true};
    for(const id of ['housing','energy'])Object.assign(scope.build[id],{buildQty:'100',buildCost:'2',buildHours:'0,5',buildMaterial:'0,1'});
    sessionStorage.setItem(key,JSON.stringify(state));
   });
   await page.reload();
   for(const [key,value] of Object.entries({cost:'200',material:'10',construction:'40',technical:'10',other:'0'}))await page.locator('#cap-'+key).fill(value);
   await page.locator('#delivery-boundary').fill('Test');await page.locator('#delivery-confirmed').check();
   for(const id of ['housing','energy']){
    await page.locator('#delivery-sector').selectOption(id);
    for(const [key,value] of Object.entries({duration:'2',construction:'40',technical:'10',other:'0'}))await page.locator('#project-'+key).fill(value);
    await page.locator('#delivery-source').fill('Syntetisk test');
   }
   assert.equal(await page.locator('#delivery-count').textContent(),'2 / 2');
   assert.equal(await page.locator('#delivery-finish').textContent(),'2');
   assert.equal(await page.locator('#delivery-parallel').textContent(),'2');
   await page.locator('#dep-housing').check();assert.equal(await page.locator('#delivery-finish').textContent(),'4');
   await page.locator('#cap-cost').fill('50');assert.equal(await page.locator('#delivery-blocked').textContent(),'2');
   await page.locator('#cap-cost').fill('200');await page.locator('#delivery-sector').selectOption('housing');await page.locator('#dep-energy').check();
   assert.ok((await page.locator('#delivery-problems').textContent()).includes('Sirkulære'));
   await page.locator('#delivery-reset').click();
   assert.deepEqual(errors,[]);
   await page.locator('a[href="paradis-operation.html"]').click();await page.waitForURL('**/paradis-operation.html');
   await page.waitForFunction(()=>document.querySelector('#op-status').textContent.includes('Ingen samlet'));
   const rows={food:{production:'0',imports:'4900000',loss:'0',initial:'9800000',capacity:'9800000',reserveDays:'2'},energy:{production:'0',imports:'20000'},health:{available:'10',required:'8',maintenance:'2'},technical:{available:'10',required:'8',maintenance:'2'},other:{available:'10',required:'8',maintenance:'2'},finance:{basic:'100',other:'200',maintenance:'30',tax:'250',revenue:'50'}};
   for(const [id,values] of Object.entries(rows)){await page.locator('#op-section').selectOption(id);for(const [k,v] of Object.entries(values))await page.locator('#op-'+k).fill(v);await page.locator('#op-source').fill('Syntetisk test');}
   await page.locator('#op-boundary').fill('Test');await page.locator('#op-confirmed').check();
   assert.equal(await page.locator('#op-food-days').textContent(),'0');
   await page.locator('#shock-duration').fill('3');await page.locator('#shock-imports').fill('100');await page.locator('#shock-absence').fill('50');
   assert.equal(await page.locator('#op-food-days').textContent(),'1');assert.equal(await page.locator('#op-energy-days').textContent(),'3');assert.equal(await page.locator('#op-hours').textContent(),'27 t');assert.equal(await page.locator('#op-backlog').textContent(),'18 t');
   await page.reload();await page.waitForFunction(()=>document.querySelector('#op-food-days').textContent==='1');
   await page.locator('#op-day').selectOption('3');assert.ok((await page.locator('#op-detail').textContent()).includes('Udekket matenergi'));
   await page.locator('#op-reset').click();assert.equal(await page.locator('#op-food-days').textContent(),'–');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth<=3),'operation overflow '+engine+' '+width);assert.deepEqual(errors,[]);
   await page.locator('a[href="paradis-market.html"]').click();await page.waitForURL('**/paradis-market.html');
   await page.waitForFunction(()=>document.querySelector('#market-status').textContent.includes('kan ikke beregnes'));
   const marketRows={basic:{basicWages:'10',basicPurchases:'20',basicImports:'5'},public:{otherWages:'0',otherPurchases:'0',otherImports:'0',transfers:'3'},free:{wages:'30',profits:'0',consumption:'40',householdImports:'1',firmImports:'12',exports:'8'},external:{householdTax:'6',firmTax:'4',externalPublicRevenue:'0',externalHouseholdRevenue:'0'},time:{available:'600',basicService:'200',otherPublic:'50',freeWork:'250',care:'50',learning:'20',basicNeed:'240'}};
   for(const [id,values] of Object.entries(marketRows)){await page.locator('#market-section').selectOption(id);for(const [k,v] of Object.entries(values))await page.locator('#market-'+k).fill(v);await page.locator('#market-source').fill('Syntetisk test');}
   await page.locator('#market-boundary').fill('Test');await page.locator('#market-confirmed').check();
   assert.equal(await page.locator('#market-basic').textContent(),'35 mill. kr');assert.equal(await page.locator('#market-gap').textContent(),'28 mill. kr');assert.equal(await page.locator('#market-closure').textContent(),'0 mill. kr');
   await page.locator('#market-available').fill('500');assert.ok((await page.locator('#market-problems').textContent()).includes('overstiger'));
   await page.reload();await page.waitForFunction(()=>document.querySelector('#market-basic').textContent==='35 mill. kr');
   await page.locator('#market-reset').click();assert.equal(await page.locator('#market-basic').textContent(),'–');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth<=3),'market overflow '+engine+' '+width);assert.deepEqual(errors,[]);
   await page.close();console.log('PASS simulator',engine,width,height);
  }
 }finally{await browser.close();}
}
