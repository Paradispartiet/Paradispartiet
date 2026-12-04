import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";

const base = "http://127.0.0.1:8765/Paradispartiet/";
const profilesUrl = "**/regjering-kandidater.json";
const empty = {version:1, profiles:[]};
// Synthetic fixture only, never written into the public registry.
const fixture = {id:"test-fixture",role:"bolig",status:"confirmed",name:"Testprofil (syntetisk)",
  biography:"Testbiografi",background:"Testbakgrunn",confirmedOn:"2026-01-01",publicationApproved:true,
  confirmationUrl:"https://example.org/test-confirmation",
  sources:[{label:"Testkilde",url:"https://example.org/test-source"}]};
async function waitStatus(page, text) {
  await page.waitForFunction(value => document.querySelector("#candidate-summary")?.textContent.includes(value),text);
}
for (const [engine, launcher, sizes] of [
  ["chromium",chromium,[[390,844],[1050,820],[1440,900]]],
  ["webkit",webkit,[[820,1180],[1180,820]]]
]) {
  const browser = await launcher.launch();
  try {
    for (const [width,height] of sizes) {
      const page = await browser.newPage({viewport:{width,height},serviceWorkers:"block"});
      await page.route(/^https?:\/\/(?!127\.0\.0\.1:8765)/,route=>route.abort());
      await page.goto(base+"index.html");
      const menu = page.locator(".nav-toggle");
      if (await menu.isVisible()) await menu.click();
      const link = page.locator(".site-nav a").filter({hasText:/^Regjering$/});
      assert.equal(await link.count(),1);
      await link.click();
      await page.waitForURL("**/regjering.html");
      await waitStatus(page,"Ingen bekreftede kandidater");
      assert.equal(await page.locator("[data-minister-role]:visible").count(),20);
      assert.equal(await page.locator(".site-nav [aria-current=page]").textContent(),"Regjering");
      assert.equal(await page.locator("#kompetanse .selection-card:visible").count(),6);
      assert.equal(await page.locator("#kompetanse .selection-sources li:visible").count(),10);
      assert.equal(await page.locator(".minister-index a[href='#kompetanse']").count(),1);
      assert.match(await page.locator('[data-minister-role="helse"]').textContent(),/Sykepleie/);
      assert.match(await page.locator('[data-minister-role="frimarked"]').textContent(),/Gründererfaring/);
      assert.match(await page.locator('[data-minister-role="mat"]').textContent(),/Bønder, kokker/);
      assert.match(await page.locator('[data-minister-role="folkehelse"]').textContent(),/psykisk helse, idrett/);
      assert.equal(await page.locator(".minister-profile").count(),0);
      const overflow = await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
      if(overflow>3) {
        const overflowing = await page.evaluate(()=>[...document.querySelectorAll("body *")].filter(el=>{
          const r=el.getBoundingClientRect(); return r.width>0 && r.right>innerWidth+3;
        }).map(el=>({tag:el.tagName,id:el.id,className:el.getAttribute("class"),right:Math.round(el.getBoundingClientRect().right)})).slice(0,25));
        console.error("Overflow elements",JSON.stringify(overflowing));
      }
      assert.ok(overflow<=3,engine+" "+width+" overflow "+overflow);
      const search = page.locator("#minister-search");
      await search.fill("Boligminister");
      assert.equal(await page.locator("[data-minister-role]:visible").count(),1);
      await search.fill("xyz-no-match-42");
      assert.equal(await page.locator("[data-minister-role]:visible").count(),0);
      await page.locator(".minister-index a[href='#statsminister']").click();
      assert.equal(await search.inputValue(),"");
      assert.equal(await page.locator("[data-minister-role]:visible").count(),20);
      await page.goto(base+"Prosjekter/GlassHus.html");
      if (await menu.isVisible()) await menu.click();
      assert.equal(await link.count(),1);
      await link.click();
      await page.waitForURL("**/regjering.html");
      await waitStatus(page,"Ingen bekreftede kandidater");
      await page.close();
      console.log("PASS navigation, search, empty state",engine,width,height);
    }
    const page = await browser.newPage({serviceWorkers:"block"});
    await page.route(profilesUrl,route=>route.fulfill({json:{version:1,profiles:[fixture]}}));
    await page.goto(base+"regjering.html");
    await waitStatus(page,"1 bekreftede kandidatprofiler");
    const card=page.locator('[data-minister-role="bolig"]');
    assert.equal(await card.locator(".minister-profile h4").textContent(),fixture.name);
    assert.equal(await card.locator("a[href='https://example.org/test-source']").count(),1);
    await page.locator("#minister-search").fill(fixture.name);
    assert.equal(await page.locator("[data-minister-role]:visible").count(),1);
    await page.unroute(profilesUrl);
    for(const invalid of [
      {version:1,profiles:[{...fixture,status:"unconfirmed"}]},
      {version:1,profiles:[{...fixture,publicationApproved:false}]},
      {version:1,profiles:[{...fixture,publicationApproved:undefined}]},
      {version:1,profiles:[{...fixture,confirmedOn:"2026-02-30"}]},
      {version:1,profiles:[{...fixture,confirmedOn:"2999-01-01"}]},
      {version:1,profiles:[{...fixture,confirmationUrl:"javascript:alert(1)"}]},
      {version:1,profiles:[fixture,fixture]}
    ]) {
      await page.route(profilesUrl,route=>route.fulfill({json:invalid}));
      await page.reload();
      await waitStatus(page,"utilgjengelig");
      assert.equal(await page.locator(".minister-profile").count(),0);
      assert.ok(await page.locator("#candidate-load-error").isVisible());
      await page.unroute(profilesUrl);
    }
    await page.route(profilesUrl,route=>route.fulfill({status:503}));
    await page.reload();
    await waitStatus(page,"utilgjengelig");
    assert.equal(await page.locator(".minister-status").filter({hasText:"Kandidatstatus utilgjengelig"}).count(),20);
    await page.close();
    console.log("PASS profile rendering, invalid and unavailable registry",engine);
  } finally { await browser.close(); }
}
