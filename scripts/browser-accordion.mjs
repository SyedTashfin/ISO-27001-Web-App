// Real-browser regression for the mock exam review accordion. Only loopback
// guest builds are accepted. Optional Playwright installation is documented.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || "playwright");
const base = new URL(process.argv[2] || "http://127.0.0.1:39853/");
assert.equal(base.protocol, "http:");
assert.ok(["127.0.0.1", "localhost"].includes(base.hostname), "test requires loopback guest build");
const root = base.origin + base.pathname.replace(/\/$/, "");
const motions = process.env.TEST_MOTION ? [process.env.TEST_MOTION] : ["reduce", "no-preference"];
assert.ok(motions.every((motion) => motion === "reduce" || motion === "no-preference"));
const browser = await chromium.launch();
try {
  for (const width of [390, 1440]) {
    for (const motion of motions) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: motion });
      const errors = [], external = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
      await page.route("**/*", (route) => {
        if (new URL(route.request().url()).origin !== base.origin) { external.push(route.request().url()); return route.abort(); }
        return route.continue();
      });
      try {
        const response = await page.goto(root + "/mock-exam", { waitUntil: "networkidle" });
        assert.equal(response.status(), 200);
        assert.equal(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches), motion === "reduce");
        await page.getByRole("button", { name: "Start exam", exact: true }).click();
        await page.getByRole("button", { name: "Submit exam now", exact: true }).click();
        await page.getByRole("heading", { name: "Detailed review" }).waitFor();
        const trigger = page.locator('[data-slot="accordion-trigger"]').first();
        const panel = page.locator('[data-slot="accordion-content"]').first();
        assert.equal(await trigger.getAttribute("aria-expanded"), "false");
        for (const key of ["Enter", "Space"]) {
          await trigger.focus();
          await page.keyboard.press(key);
          assert.equal(await trigger.getAttribute("aria-expanded"), "true");
          assert.equal(await trigger.evaluate((element) => document.activeElement === element), true);
          await panel.getByText("Explanation", { exact: true }).waitFor({ state: "visible" });
          await panel.evaluate(async (element) => { await Promise.all(element.getAnimations().map((animation) => animation.finished.catch(() => {}))); });
          const styles = await panel.evaluate((element) => ({ animation: getComputedStyle(element).animationName, transition: getComputedStyle(element).transitionDuration, height: element.getBoundingClientRect().height }));
          assert.ok(styles.height > 0);
          await page.keyboard.press(key);
          assert.equal(await trigger.getAttribute("aria-expanded"), "false");
          assert.equal(await trigger.evaluate((element) => document.activeElement === element), true);
          try { await panel.waitFor({ state: "hidden", timeout: 3000 }); }
          catch (error) {
            const stuck = await panel.count() ? await panel.evaluate((element) => ({ height: element.getBoundingClientRect().height, animation: getComputedStyle(element).animationName, transition: getComputedStyle(element).transitionDuration, closed: element.hasAttribute("data-closed") })) : null;
            throw new Error(`Accordion ${width}px ${motion}: aria-expanded=false but panel still visible ${JSON.stringify(stuck)}`, { cause: error });
          }
          if (motion === "reduce") { assert.equal(styles.animation, "none"); assert.equal(styles.transition, "0s"); }
          else { assert.equal(styles.animation, "accordion-down"); }
          assert.equal(await page.getByText("Explanation", { exact: true }).count(), 0, "closed explanation should be removed");
        }
        assert.deepEqual(errors, []); assert.deepEqual(external, []);
        console.log(`Accordion PASS ${width}px ${motion}: Enter and Space open/close twice, explanation removed, focus preserved`);
      } finally { await page.close(); }
    }
  }
} finally { await browser.close(); }
