// Optional real-browser acceptance test against an isolated production guest build.
// Install Playwright separately; the application keeps no browser-runtime dependency.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || "playwright");
const base = new URL(process.argv[2] || "http://127.0.0.1:39847/");
assert.equal(base.protocol, "http:");
assert.ok(["127.0.0.1", "localhost"].includes(base.hostname), "guest check must target loopback");
const prefix = base.pathname.replace(/\/$/, "");
const root = base.origin + prefix;
const out = process.env.SCREENSHOT_DIR;
if (out) await mkdir(out, { recursive: true });
const routes = ["/", "/learn", "/learn/what-is-iso-27001", "/learn/clauses/4", "/practice", "/risk-lab", "/audit-lab", "/practice/soa-builder", "/practice/nonconformity-lab", "/mock-exam", "/dashboard", "/control-library", "/implementation-journey", "/glossary"];
const browser = await chromium.launch();
const expectText = async (page, text) => page.getByText(text, { exact: true }).first().waitFor({ state: "visible" });
const assertNoOverflow = async (page, label) => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${label} overflows`);
const goto = async (page,path) => {const response = await page.goto(root + path,{waitUntil:"networkidle"});assert.equal(response.status(),200,path); assert.ok((await page.title()).includes("ISO 27001 Lab") || path === "/"); await page.locator("main").waitFor();};
const shot = async (page, file) => { if(out) await page.screenshot({path:join(out,file+".png")}); };
try {
  for (const width of [320,390,768,1440]) {
    const page = await browser.newPage({viewport:{width,height:width>=1000?950:844},reducedMotion:"reduce",acceptDownloads:true});
    const errors=[], external=[];
    page.on("pageerror",e=>errors.push(`${page.url()}: ${e.message}`));
    page.on("console",m=>{if(m.type()==="error") errors.push(`${page.url()}: ${m.text()}`);});
    await page.route("**/*",route=>{if(new URL(route.request().url()).origin!==base.origin){external.push(route.request().url());return route.abort();}return route.continue();});
    await goto(page,"/");
    await expectText(page,"Learn information security by doing.");
    await page.keyboard.press("Tab");
    assert.equal(await page.evaluate(()=>document.activeElement?.textContent?.trim()),"Skip to content");
    await page.keyboard.press("Enter");
    assert.equal(await page.evaluate(()=>document.activeElement?.id),"workspace-content");
    if(width<900){const menu=page.getByRole("button",{name:"Open navigation"});await menu.focus();await page.keyboard.press("Enter");await page.getByRole("navigation",{name:"Main navigation"}).waitFor();assert.equal(await page.getByRole("button",{name:"Close navigation"}).getAttribute("aria-expanded"),"true");await page.keyboard.press("Escape");assert.equal(await menu.getAttribute("aria-expanded"),"false");assert.equal(await menu.evaluate(el=>document.activeElement===el),true);}
    for (const path of routes) {
      await goto(page,path);
      await assertNoOverflow(page,`${width} ${path}`);
      assert.equal(await page.locator('nextjs-portal').count(),0,"unexpected framework overlay");
      if(["/","/learn","/learn/what-is-iso-27001","/risk-lab","/mock-exam","/dashboard"].includes(path)) await shot(page,`final-${width}-${path==="/"?"home":path.slice(1).replaceAll("/","-")}`);
    }
    if(width===390 || width===1440){
      await goto(page,"/");
      await page.getByRole("link",{name:"Start learning"}).click();
      await page.getByRole("heading",{name:"What is ISO 27001?",exact:true}).waitFor();
      await page.getByRole("link",{name:"Go to checkpoint"}).click();
      assert.equal(new URL(page.url()).hash,"#checkpoint");
      const submit=page.getByRole("button",{name:"Submit quiz"});
      assert.equal(await submit.isDisabled(),true);
      await page.getByRole("radio",{name:"The Information Security Management System",exact:true}).focus();
      await page.keyboard.press("Space");
      assert.equal(await page.getByRole("radio",{name:/The Information Security Management System/}).isChecked(),true);
      await page.getByRole("radio",{name:"Because the standard is a risk-based management system",exact:true}).check();
      assert.equal(await submit.isDisabled(),false);
      await submit.click(); await expectText(page,"Score 2/2 · Module completed");
      await shot(page,`final-${width}-checkpoint-passed`);
      await page.reload({waitUntil:"networkidle"}); await expectText(page,"Score 2/2 · Module completed");
      assert.equal(await page.getByRole("radio",{name:/The Information Security Management System/}).isChecked(),true);
      await page.getByRole("button",{name:"Switch to French"}).click(); await page.getByRole("heading",{name:"Qu’est-ce que l’ISO 27001 ?"}).waitFor();
      await expectText(page,"Score 2/2 · Module terminé");
      assert.equal(await page.locator("html").getAttribute("lang"),"fr");
      await shot(page,`final-${width}-checkpoint-fr`);
      await page.getByRole("button",{name:"Switch to English"}).click();
      await goto(page,"/"); await expectText(page,"1 modules completed · 8%"); await expectText(page,"Resume learning");
      assert.equal(await page.getByRole("link",{name:"Resume learning"}).getAttribute("href"),prefix+"/learn/why-businesses-pursue-iso-27001");
      await goto(page,"/dashboard"); await expectText(page,"1 modules completed");
      await goto(page,"/risk-lab"); await page.getByRole("button",{name:"Add risk row"}).click(); await expectText(page,"Risk 2");
      await page.locator('input[type="range"]').first().fill("5"); await expectText(page,"Score 15");
      await page.waitForFunction(()=>JSON.parse(localStorage.getItem("iso27001-lab:simulations")||"{}").risk_lab?.entries?.[0]?.likelihood===5);
      await page.reload({waitUntil:"networkidle"}); await expectText(page,"Score 15"); await expectText(page,"Risk 2");
      await page.getByRole("button",{name:"Remove",exact:true}).first().click(); await page.getByRole("button",{name:"Add risk row"}).click();
      await page.waitForFunction(()=>{const entries=JSON.parse(localStorage.getItem("iso27001-lab:simulations")||"{}").risk_lab?.entries;return entries?.length===2 && new Set(entries.map(e=>e.id)).size===2;});
      await page.getByRole("link",{name:"Open the SoA builder"}).click(); await page.getByRole("button",{name:"Export summary"}).waitFor(); await assertNoOverflow(page,`${width} SoA`);
      await goto(page,"/mock-exam"); await page.getByRole("button",{name:"Start exam",exact:true}).click();
      await page.getByRole("button",{name:"Mark for review",exact:true}).click(); await page.getByRole("button",{name:"Unmark review",exact:true}).waitFor();
      await page.getByRole("button",{name:"Next",exact:true}).click(); await expectText(page,"Question 2");
      await page.getByRole("button",{name:"Submit exam now",exact:true}).click(); await page.getByRole("heading",{name:"Detailed review"}).waitFor();
      // Exercise actual accordion CSS transitions in the browser. The existing
      // reduced-motion override has a Base UI transition-end issue on both builds;
      // use normal motion here to test opening and fully closing the panel.
      await page.emulateMedia({reducedMotion:"no-preference"});
      const reviewTrigger = page.locator('[data-slot="accordion-trigger"]').first();
      await reviewTrigger.focus(); await page.keyboard.press("Enter");
      assert.equal(await reviewTrigger.getAttribute("aria-expanded"),"true");
      const reviewPanel = page.locator('[data-slot="accordion-content"]').first();
      await reviewPanel.getByText("Explanation",{exact:true}).waitFor({state:"visible"});
      await reviewTrigger.focus(); await page.keyboard.press("Space");
      assert.equal(await reviewTrigger.getAttribute("aria-expanded"),"false");
      await reviewPanel.waitFor({state:"hidden"});
      await page.emulateMedia({reducedMotion:"reduce"});
      await page.reload({waitUntil:"networkidle"}); await expectText(page,"Latest signal");
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("iso27001-lab:mock-exam-sessions")||"[]").length),1);
      await assertNoOverflow(page,`${width} exam history`);
      await goto(page,"/dashboard"); await expectText(page,"Mock exams");
    }
    assert.deepEqual(external,[],`unexpected network calls at ${width}`);
    assert.deepEqual(errors,[],`browser runtime errors at ${width}`);
    console.log(`Guest browser PASS: ${width}px, ${routes.length} routes, keyboard/focus${width===390||width===1440?", quiz/reload/FR, real progress, risk draft/SoA, timed exam/reload":""}`);
    await page.close();
  }
} finally { await browser.close(); }
