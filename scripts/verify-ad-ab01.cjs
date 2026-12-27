"use strict";
// Usage: CHROME_BIN=/path/to/chrome node scripts/verify-ad-ab01.cjs
// Playwright is needed for the browser checks; all non-local requests are mocked.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const http = require("node:http");
const vm = require("node:vm");
const { spawnSync } = require("node:child_process");
const { chromium } = require("playwright");
const root = path.resolve(__dirname, "..");
const fixture = fs.mkdtempSync(path.join(os.tmpdir(), "miresto-ab01-"));
const pagePath = "gacha-calc.html";
const configPath = "data/site-config.json";
const { ads } = JSON.parse(fs.readFileSync(path.join(root, configPath)));
const mockA = "1111111111", mockB = "2222222222";
const committed = fs.readFileSync(path.join(root, pagePath), "utf8");
const variant = (name, file) => path.join(fixture, name, file);
const write = (name, file, body) => fs.writeFileSync(variant(name, file), body);
const read = (name, file) => fs.readFileSync(variant(name, file), "utf8");
const ab = (enabled, slotA = mockA, slotB = mockB) => ({ enabled, slotA, slotB, page: pagePath });
function build(name) {
  return spawnSync(process.execPath, ["scripts/build-character-pages.mjs"], {
    cwd: variant(name, ""), env: { ...process.env, MIRESTO_NOW: "2026-12-21T14:29" }, encoding: "utf8",
  });
}
function config(name, experiment, adsEnabled = true) {
  const site = JSON.parse(fs.readFileSync(path.join(root, configPath)));
  site.ads.enabled = adsEnabled;
  site.ads.experiments.ab01 = experiment;
  write(name, configPath, JSON.stringify(site));
}
const result = (r) => assert.equal(r.status, 0, r.stderr);
async function main() {
  for (const name of ["on", "off"]) {
    // Never place a generated fixture within the source being scanned by the ad build.
    fs.cpSync(root, variant(name, ""), { recursive: true, filter: f => ![".git","node_modules"].includes(path.basename(f)) });
  }
  // 現行設定の再生成一致を確認してから、隔離コピーだけを試験開始前に戻す。
  result(build("off"));
  assert.equal(read("off", pagePath), committed, "committed HTML must match current config");
  config("off", ab(false, "", ""));
  result(build("off"));
  const raw = read("off", pagePath);
  result(build("off"));
  assert.equal(read("off", pagePath), raw);
  assert.doesNotMatch(raw, /assignAb01|mountAb01|ab01_(view|copy|save)/);
  assert.ok(raw.includes(`data-ad-slot="${ads.slot}"`));
  config("on", ab(true)); result(build("on"));
  const generated = read("on", pagePath);
  const headSyntax = generated.match(/<script>(\(function assignAb01[\s\S]+?<\/script>)/)?.[1].replace(/<\/script>$/, "");
  assert(headSyntax, "generated allocator");
  const zone = timeZone => ({ DateTimeFormat: () => ({ resolvedOptions: () => ({ timeZone }) }) });
  const counts = { a: 0, b: 0 };
  for (let i=0; i<1000; i++) {
    const m = new Map();
    const win = { Intl: zone("Asia/Tokyo"), Math: {random: () => i/1000},
      localStorage: {getItem:k=>m.get(k), setItem:(k,v)=>m.set(k,v)} };
    const doc = {documentElement:{dataset:{}}};
    vm.runInNewContext(headSyntax,{window:win,document:doc});
    counts[doc.documentElement.dataset.ab01]++;
    assert.deepEqual([...m.keys()],["miresto-ad-ab01"]);
  }
  assert.deepEqual(counts,{a:500,b:500});
  for (const Intl of [zone("Europe/Berlin"), zone("Asia/Seoul"), zone("UTC"), zone(undefined),
    undefined, { DateTimeFormat() { throw new Error("unavailable"); } }]) {
    let touched = false;
    const win = { Intl, get localStorage(){ touched = true; throw new Error("must not touch"); } };
    const doc = {documentElement:{dataset:{}}};
    vm.runInNewContext(headSyntax,{window:win,document:doc});
    assert.deepEqual(doc.documentElement.dataset,{});
    assert.equal(touched,false,"ineligible browsers must not access experiment storage");
  }

  result(build("on"));
  assert.equal(read("on", pagePath), generated, "build must be idempotent");
  for (const file of ["privacy.html", "speed-calc.html", "gacha-simulator.html", "pages/characters/rivelia.html"]) {
    assert.equal(read("on", file), read("off", file), file + ": no side effects");
  }
  assert.equal((generated.match(/pagead2\.googlesyndication\.com/g) || []).length, 1);
  assert.doesNotMatch(generated, /class="adsbygoogle"/, "inactive arm must not contain a static ad");
  for (const e of [ab(true,"",mockB), ab(true,mockA,mockA), ab(true,ads.slot,mockB), ab(true,mockA,ads.inContent.slot), {...ab(true),page:"index.html"}]) {
    config("on", e);
    const failed = build("on");
    assert.notEqual(failed.status, 0); assert.match(failed.stderr, /検証NG: AB01:/);
  }
  config("on", ab(true));
  write("on", pagePath, raw.replace("<!-- ad:ab01 -->\n<!-- /ad:ab01 -->\n","").replace('<section class="results-panel"', '<!-- ad:ab01 -->\n<!-- /ad:ab01 -->\n<section class="results-panel"'));
  const moved = build("on");
  assert.notEqual(moved.status, 0);
  assert.match(moved.stderr, /AB01はworkspace外/);
  write("on", pagePath, raw); result(build("on"));
  assert.equal(read("on",pagePath),generated);
  config("on", ab(false)); result(build("on"));
  assert.equal(read("on",pagePath),raw,"disabling after enabling must restore exact OFF HTML");
  config("on", ab(true)); result(build("on"));

  const server = http.createServer((req,res) => {
    try {
      const u = new URL(req.url, "http://localhost");
      const group = req.headers.host.startsWith("localhost") ? "on" : "off";
      const file = path.resolve(fixture, group, "."+(u.pathname === "/" ? "/index.html" : u.pathname));
      assert(file.startsWith(variant(group,"") + path.sep));
      const data = fs.readFileSync(file);
      const types = {".html":"text/html; charset=utf-8",".css":"text/css",".js":"application/javascript",".png":"image/png"};
      res.setHeader("Content-Type",types[path.extname(file)] || "application/octet-stream");
      if (u.pathname === "/" + pagePath && u.searchParams.has("slow")) {
        const at = data.indexOf(Buffer.from("// ===== 初期化 ====="));
        assert(at > 0);
        res.write(data.subarray(0,at));
        return setTimeout(() => res.end(data.subarray(at)),350);
      }
      res.end(data);
    } catch (_) { res.writeHead(404).end(); }
  }).listen(0);
  await new Promise(resolve => server.once("listening",resolve));
  const port = server.address().port;
  const on = `http://localhost:${port}`, off = `http://127.0.0.1:${port}`;
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROME_BIN, args:["--no-sandbox"] });
    for (const width of [320,360,390,1280]) {

      for (const [mode, random, expected, container, arm] of [
        ["off",.75,ads.slot,"",""], ["a",.25,mockA,"ab01-bottom","a"], ["b",.75,mockB,"ab01-result","b"],
        ["blocked",.75,ads.slot,"ab01-bottom",""], ["non-jst",.25,ads.slot,"ab01-bottom",""],
      ]) {
        const context = await browser.newContext({viewport:{width,height:850},serviceWorkers:"block",
          timezoneId: mode === "non-jst" ? "Europe/Berlin" : "Asia/Tokyo"});
        await context.route("**/*", route => {
          const url = route.request().url();
          if (url.startsWith(on + "/") || url.startsWith(off + "/")) return route.continue();
          // Do not load any live Google/analytics/CDN javascript.
          return route.fulfill({status:200,contentType:"application/javascript",body:""});
        });
        await context.addInitScript(({mode,random}) => {
          window.adsbygoogle = [];
          Math.random = () => random;
          if (mode === "blocked") Object.defineProperty(window,"localStorage",{get(){throw new Error("blocked");}});
          window.abRead = () => (window.dataLayer || []).filter(x => x[0] === "event").map(x => [x[1],x[2].arm]);
          window.abCls = 0; window.abShifts = [];
          new PerformanceObserver(list => {
            for(const item of list.getEntries()) if (!item.hadRecentInput) { window.abCls += item.value; window.abShifts.push({value:item.value, sources: item.sources.map(x => [x.node?.outerHTML?.slice(0,150), x.previousRect.y, x.currentRect.y])}); }
          }).observe({ type:"layout-shift", buffered:true });
          Object.defineProperty(navigator, "clipboard",{value:{writeText: async text => {window.abText = text;}}});
          window.html2canvas = async node => {
            window.abCapture = {id:node.id, ads:node.querySelectorAll(".adsbygoogle").length};
            return document.createElement("canvas");
          };
        }, {mode,random});
        const page = await context.newPage();
        const errors = []; page.on("pageerror",e => errors.push(e.message));
        await page.goto((mode === "off" ? off : on) + "/" + pagePath);
        const check = async () => {
          assert.equal(await page.locator("ins.adsbygoogle").count(),1);
          assert.equal(await page.locator("ins.adsbygoogle").getAttribute("data-ad-slot"),expected);
          if (container) assert.equal(await page.locator(`#${container} > ins`).count(),1);
          assert.equal(await page.evaluate(() => window.adsbygoogle.length),1);
          assert.equal(await page.evaluate(() => Intl.DateTimeFormat().resolvedOptions().timeZone),
            mode === "non-jst" ? "Europe/Berlin" : "Asia/Tokyo");
          if (mode !== "blocked") {
            assert.equal(await page.evaluate(() => localStorage.getItem("miresto-ad-ab01")),arm || null);
          }
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true);
          assert.deepEqual(await page.evaluate(() => window.abRead()),arm ? [["ab01_view",arm]] : []);
        };
        await check();
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const cls = await page.evaluate(() => window.abCls);
        assert(cls < .1, mode + "/" + width + " page CLS " + cls);
        // The calculator itself fills previously empty results at startup.
        // Isolate the ad contribution after that: a delayed mock fill must not
        // move subsequent content when the ad is within its reserved height.
        const adShift = await page.evaluate(async () => {
          const slot = document.querySelector("ins.adsbygoogle");
          const next = document.querySelector(slot.closest("main") ? ".note-panel" : "footer");
          const before = next.getBoundingClientRect().top;
          const clsBefore = window.abCls;
          const mock = document.createElement("div");
          mock.style.height = getComputedStyle(slot).minHeight;
          slot.appendChild(mock);
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          return [next.getBoundingClientRect().top - before, window.abCls - clsBefore];
        });
        assert.deepEqual(adShift,[0,0]);
        console.log(`CLS ${width} ${mode}: startup ${cls}, delayed ad fill ${adShift[1]}`);
        if (width === 320 && ["off","a"].includes(mode)) {
          const slow = await context.newPage();
          await slow.goto((mode === "off" ? off : on) + "/" + pagePath + "?slow");
          await slow.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
          const slowShifts = await slow.evaluate(() => window.abShifts);
          console.log(`Slow-start ${mode}: ${JSON.stringify(slowShifts)}`);
          await slow.close();
        }
        const defaultResult = await page.locator("#copyResult").innerText();
        await page.selectOption("#targetSelect","LRp5");
        await page.click("#mode-both");
        assert.notEqual(await page.locator("#copyResult").innerText(),defaultResult);
        const distances = await page.evaluate(() => {
          const rect = e => e.getBoundingClientRect();
          const slot = rect(document.querySelector(".adsbygoogle"));
          return [slot.top - rect(document.querySelector("#btnSave")).bottom,
            rect(document.querySelector(".note-panel")).top - slot.bottom,
            document.documentElement.scrollWidth - innerWidth];
        });
        assert(distances[0] >= 40, mode + "/" + width + " share clearance " + distances);
        if (arm === "b") assert(distances[1] >= 40, "note clearance " + distances);
        assert(distances[2] <= 0);
        await page.click("#btnCopy"); await page.click("#btnCopy");
        assert.match(await page.evaluate(() => window.abText), /計算ツール/);
        const [download] = await Promise.all([page.waitForEvent("download"),page.click("#btnSave")]);
        assert.equal(download.suggestedFilename(),"mementomori-gacha-calc.png");
        assert.deepEqual(await page.evaluate(() => window.abCapture),{id:"resultCard",ads:0});
        assert.deepEqual(await page.evaluate(() => window.abRead()),arm ?
          [["ab01_view",arm],["ab01_copy",arm],["ab01_save",arm]] : []);
        assert.equal(await page.locator(".bottom-back").getAttribute("href"),"/");
        if (arm) {
          await page.addInitScript(() => { Math.random = () => { throw new Error("must reuse saved assignment"); }; });
          await page.reload(); await check();
        }
        await page.locator(".bottom-back").click();
        assert.equal(new URL(page.url()).pathname,"/");
        assert.deepEqual(errors,[]);
        await context.close();
        console.log(`AB01 ${width}px ${mode} PASS`);
      }
    }
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
}
main().catch(e => { console.error(e); process.exitCode=1; }).finally(() => fs.rmSync(fixture,{recursive:true,force:true}));
