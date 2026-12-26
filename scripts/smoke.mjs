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
  // Verify the served search catalogue against an independent route allowlist.
  // Use the canonical origin (never the incoming Host header) and actual build prefix.
  const canonicalOrigin = new URL(process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://iso.syedtashfin.com").origin;
  const canonical = (path) => canonicalOrigin + basePath + (path === "/" && basePath ? "" : path);
  const learningPaths = [
    "/", "/learn", "/learn/clauses", "/implementation-journey", "/case-studies", "/control-library", "/compare", "/glossary",
    "/practice", "/risk-lab", "/audit-lab", "/practice/soa-builder", "/practice/nonconformity-lab", "/practice/audit-evidence",
    ...["what-is-iso-27001", "why-businesses-pursue-iso-27001", "isms-and-cia-triad", "clauses-4-to-10", "annex-a-and-93-controls", "risk-assessment-and-treatment", "statement-of-applicability", "iso-27002-vs-iso-27001", "audit-basics-and-iso-19011", "nonconformities-and-corrective-actions", "implementation-flow", "final-capstone-simulation"].map((slug) => `/learn/${slug}`),
    ...[4, 5, 6, 7, 8, 9, 10].map((clause) => `/learn/clauses/${clause}`),
  ];
  const sitemapResponse = await get("/sitemap.xml");
  assert.equal(sitemapResponse.status, 200);
  assert.match(sitemapResponse.headers.get("content-type") ?? "", /xml/);
  const sitemap = await sitemapResponse.text();
  const urls = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => match[1]);
  assert.deepEqual(urls.sort(), learningPaths.map(canonical).sort());
  const robotsResponse = await get("/robots.txt");
  assert.equal(robotsResponse.status, 200);
  const robots = await robotsResponse.text();
  assert.match(robots, /^User-Agent: \*$/mi);
  assert.ok(robots.includes(`Sitemap: ${canonical("/sitemap.xml")}`));
  for (const route of ["/api/", "/auth/"]) assert.ok(robots.includes(`Disallow: ${basePath}${route}`));
  assert.doesNotMatch(robots, /Disallow:.*(?:\/dashboard|\/mock-exam|\/admin|\/content-studio)/, "HTML noindex must be visible to crawlers");
  const titles = new Set(), descriptions = new Set();
  const tags = (source, pattern) => Array.from(source.matchAll(pattern), (match) => match[1]);
  // Next serializes an origin-only canonical without its implicit root slash.
  const urlTags = (source, pattern) => tags(source, pattern).map((value) => new URL(value).href);
  for (const route of learningPaths) {
    const response = await get(route);
    assert.equal(response.status, 200, route);
    const source = await response.text();
    const head = source.match(/<head>([\s\S]*?)<\/head>/)?.[1];
    assert.ok(head, `missing HTML head ${route}`);
    assert.deepEqual(urlTags(head, /<link rel="canonical" href="([^"]+)"[^>]*>/g), [new URL(canonical(route)).href], route);
    assert.deepEqual(tags(head, /<meta name="robots" content="([^"]+)"[^>]*>/g), ["index, follow"], route);
    assert.deepEqual(urlTags(head, /<meta property="og:url" content="([^"]+)"[^>]*>/g), [new URL(canonical(route)).href], route);
    const title = head.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = head.match(/<meta name="description" content="([^"]+)"[^>]*>/)?.[1];
    assert.ok(title && description && description.length >= 40, `missing useful metadata ${route}`);
    assert.ok(!titles.has(title) && !descriptions.has(description), `duplicate search snippet ${route}`);
    titles.add(title); descriptions.add(description);
    assert.doesNotMatch(head, /hreflang=/i, "locale selection has no separate URLs");
    assert.match(source, /<html lang="en"/, "English is the default crawlable content");
  }
  for (const route of ["/risk-lab?scenario=example", "/practice/soa-builder?scenario=example", "/control-library?control=5.1", "/learn?utm_source=example"]) {
    const response = await get(route);
    assert.equal(response.status, 200, route);
    assert.deepEqual(urlTags(await response.text(), /<link rel="canonical" href="([^"]+)"[^>]*>/g), [new URL(canonical(route.split("?")[0])).href], route);
  }
  for (const route of ["/dashboard", "/mock-exam", "/admin", "/content-studio", "/learn/not-a-real-module", "/learn/clauses/99"]) {
    const response = await get(route);
    assert.equal(response.status, ["/dashboard", "/mock-exam"].includes(route) ? 200 : 404, route);
    const source = await response.text();
    assert.match(source, /<meta name="robots" content="noindex(?:, follow)?"/, route);
    assert.doesNotMatch(source, /<link rel="canonical"/, route);
  }
  assert.match(html, /href="https:\/\/syedtashfin\.com\/"/, "public author portfolio link");
  console.log(`Search smoke: ${urls.length} public routes with distinct metadata, canonical host, robots and sitemap; six non-indexable routes and four query variants passed.`);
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
