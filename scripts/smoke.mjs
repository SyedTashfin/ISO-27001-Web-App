import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH?.trim() || "";
const origin = "http://127.0.0.1:18121";
const appUrl = origin + basePath;
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", "18121"], {
  stdio: "inherit",
  env: { ...process.env, NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "", NEXT_PUBLIC_SUPABASE_ANON_KEY: "", ENABLE_CONTENT_STUDIO: "false" },
});
const get = (path) => fetch(appUrl + (basePath && path === "/" ? "" : path), { redirect: "manual", signal: AbortSignal.timeout(10000) });
const post = (path, body) => fetch(appUrl + path, { method: "POST", headers: { "content-type": "application/json" }, body, signal: AbortSignal.timeout(10000) });

try {
  let ready = false;
  for (let i = 0; i < 40 && server.exitCode === null; i++) {
    try { ready = (await get("/")).status === 200; } catch {}
    if (ready) break;
    await sleep(250);
  }
  assert.ok(ready, "Production server did not start");
  for (const route of ["/", "/learn", "/learn/what-is-iso-27001", "/learn/clauses/4", "/control-library", "/risk-lab", "/audit-lab", "/practice/soa-builder", "/practice/nonconformity-lab", "/mock-exam", "/dashboard", "/glossary", "/compare"]) {
    const response = await get(route);
    assert.equal(response.status, 200, route);
    assert.match(await response.text(), /ISO 27001 Lab/i, route);
  }
  // The actual header asset and Next-generated tab metadata must both resolve
  // under the configured base path and agree with the public compatibility icon.
  const html = await (await get("/")).text();
  const iconTag = html.match(/<link\b[^>]*\brel="icon"[^>]*>/)?.[0];
  const brandTag = html.match(/<img\b[^>]*\bclass="lab-brand-mark"[^>]*>/)?.[0];
  const iconHref = iconTag?.match(/\bhref="([^"]+)"/)?.[1];
  const brandSrc = brandTag?.match(/\bsrc="([^"]+)"/)?.[1];
  assert.match(brandTag ?? "", /\balt=""/, "brand image is decorative beside the wordmark");
  assert.ok(iconHref && brandSrc, "missing favicon metadata or header brand asset");
  const expectedMark = await readFile(new URL("../src/app/icon.svg", import.meta.url), "utf8");
  for (const asset of [iconHref, brandSrc, basePath + "/favicon.svg"]) {
    assert.ok(asset.startsWith(basePath + "/") && !asset.startsWith("//"), `${asset} outside app`);
    const response = await fetch(origin + asset, { signal: AbortSignal.timeout(10000) });
    assert.equal(response.status, 200, asset);
    assert.match(response.headers.get("content-type") ?? "", /^image\/svg\+xml/);
    assert.equal(await response.text(), expectedMark, `${asset} brand identity differs`);
  }
  for (const route of ["/admin", "/content-studio"]) {
    assert.equal((await get(route)).status, 404, route);
  }
  const cases = [
    ["/api/progress", { moduleSlug: "what-is-iso-27001", progressPercent: 50, completed: false, source: "smoke" }],
    ["/api/quiz-attempts", { moduleSlug: "what-is-iso-27001", score: 1, maxScore: 2, answers: { q1: "a" } }],
    ["/api/simulations", { simulationType: "risk", simulationKey: "smoke", payload: { score: 3 } }],
  ];
  for (const [route, payload] of cases) {
    const response = await post(route, JSON.stringify(payload));
    assert.equal(response.status, 200, route);
    assert.deepEqual(await response.json(), { ok: true, mode: "local-only" });
    assert.equal((await post(route, "{}")).status, 400, route);
    assert.equal((await post(route, "{")).status, 400, route);
  }
  for (const next of ["/dashboard", "https://example.invalid/", "//example.invalid/", "/\\example.invalid/"]) {
    const response = await get("/auth/callback?next=" + encodeURIComponent(next));
    assert.equal(response.status, 307);
    const target = new URL(response.headers.get("location"));
    assert.equal(target.origin, new URL((await get("/auth/callback")).headers.get("location")).origin);
    assert.ok([origin, "http://localhost:18121"].includes(target.origin));
    assert.equal(target.pathname, basePath + (next === "/dashboard" ? "/dashboard" : "/"));
  }
  console.log("Guest smoke: routes, brand assets, admin disabled, 3 API contracts and safe callback redirects passed.");
} finally {
  if (server.exitCode === null) {
    const exited = once(server, "exit");
    server.kill();
    await exited;
  }
}
