// 本番のHTMLや設定に触れず、コピー上で広告の欠落を再現する。
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const dir = mkdtempSync(join(tmpdir(), "ad-policy-"));
const read = path => readFileSync(join(dir, path), "utf8");
const write = (path, html) => writeFileSync(join(dir, path), html);
try {
  cpSync(root, dir, { recursive: true, filter: path =>
    ![".git", ".github", "node_modules", "docs"].includes(basename(path)) });
  const { buildAds } = await import(pathToFileURL(join(dir, "scripts/build-ads.mjs")));
  const run = () => buildAds({ writeIfChanged(path, html) {
    writeFileSync(path, html);
    return true;
  } });
  function reject(path, html, reason) {
    const log = [];
    const saved = console.error;
    if (html === null) rmSync(join(dir, path));
    else write(path, html);
    try {
      console.error = line => log.push(line);
      assert.throws(run, /広告枠の検証に失敗/);
      assert(log.some(line => line.includes(path) && line.includes(reason)), log.join("\n"));
    } finally {
      console.error = saved;
    }
  }
  const baseline = run();
  assert.deepEqual(run().written, []);
  const slot = /<!-- ad:bottom -->[\s\S]*?<!-- \/ad:bottom -->/;
  for (const path of ["rune-guide.html", "rune-calc.html", "yoake-lr.html",
    "pages/status/poison.html", "pages/characters/aa_dark.html"]) {
    const page = read(path);
    assert.match(page, slot);
    reject(path, page.replace(slot, ""), "下部広告");
    reject(path, page + "\n<!-- ad:bottom -->", "重複");
    write(path, page);
  }
  for (const html of ["<body></body>", "<body>\n<!-- ad:bottom -->\n</body>"]) {
    reject("unregistered.html", html, "未登録");
    rmSync(join(dir, "unregistered.html"));
  }
  const top = read("index.html");
  reject("index.html", top + "\n<!-- ad:bottom -->", "非掲載");
  write("index.html", top);
  const path = "rune-guide.html";
  const page = read(path);
  reject(path, null, "登録先");
  write(path, page.replace("<body", '<body data-ads="off"'));
  run();
  assert.match(read(path), slot);
  assert.doesNotMatch(read(path), /adsbygoogle/);
  write(path, page);
  const config = "data/site-config.json";
  const raw = read(config);
  const site = JSON.parse(raw);
  site.ads.enabled = false;
  write(config, JSON.stringify(site));
  assert.equal(run().shown, 0);
  reject(path, read(path).replace(slot, ""), "下部広告");
  write(path, page);
  write(config, raw);
  assert.equal(run().shown, baseline.shown);
  assert.equal(read(path), page);
  console.log("OK 広告方針・欠落・重複・未登録・非掲載・停止と復帰");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
