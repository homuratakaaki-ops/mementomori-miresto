"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { join } = require("node:path");
const { tmpdir } = require("node:os");
const { buildSearch, gachaRow, renderGacha } = require("./top-content.cjs");
const { gachaStatus } = require("../js/gacha-status.js");
const root = join(__dirname, "..");
const now = "2026-12-15T21:30";
const top = fs.readFileSync(join(root, "index.html"), "utf8");
const characters = require("../data/mementomori-skills.json").characters;
const actual = require("../data/top-search-index.json");
assert.deepEqual(buildSearch(root, top), actual);
assert.equal(actual.filter(x => x.type === "キャラ").length, require("../data/character-index.json").characters.length);
assert.equal(actual.filter(x => x.type === "ツール・案内").length, 13);
assert(actual.some(x => x.url === "rune-calc.html"));
assert(actual.some(x => x.url === "rune-guide.html" && x.type === "ガイド"));
assert(actual.some(x => x.url === "equipment-growth.html" && x.type === "ガイド" && x.terms.includes("赤水")));
assert(actual.some(x => x.url === "equipment-sets.html" && x.type === "ガイド" && x.terms.includes("2メタ4サタン")));
assert(actual.some(x => x.url === "equipment-guide.html" && x.type === "ガイド" && x.terms.includes("精錬")));
assert(actual.some(x => x.url === "dedicated-weapon-guide.html" && x.type === "ガイド"));
assert(actual.some(x => x.url === "evolution-guide.html" && x.type === "ガイド"));
assert(actual.some(x => x.url === "evolution-stats.html" && x.type === "ガイド"));
assert.equal(new Set(actual.map(x => x.url)).size, actual.length);
assert(actual.some(x => x.url === "pages/status/cooldown-reduction.html" && x.terms.includes("CT")));

const fixture = fs.mkdtempSync(join(tmpdir(), "miresto-top-index-"));
function write(path, data) {
  fs.writeFileSync(join(fixture, path), data);
}
try {
  for (const dir of ["data", "pages/characters", "pages/status"]) fs.mkdirSync(join(fixture, dir), { recursive: true });
  write("data/character-index.json", '{"characters":[]}');
  write("pages/status/index.html", "");
  assert.equal(buildSearch(fixture, "").length, 0);
  write("data/character-index.json", JSON.stringify({ characters: [{ name: "新キャラ", pageSlug: "new", reading: { name: "しん", title: "たいとる", aliases: ["べつめい"] } }] }));
  write("pages/characters/new.html", "<h1>新キャラ</h1>");
  write("pages/status/new.html", "<h1>新ガイド</h1>");
  write("pages/status/private.html", '<meta content="noindex,nofollow" name="robots">');
  write("pages/status/index.html", `<a class="guide-index-card" href="./new.html"><strong>新ガイド</strong><span>解説</span></a>
<a class="guide-index-card" href="./private.html"><strong>未公開</strong><span>解説</span></a>`);
  assert.deepEqual(buildSearch(fixture, "").map(x => [x.name, x.terms]), [
    ["新キャラ", ["しん", "たいとる", "べつめい"]], ["新ガイド", ["解説"]]
  ]);
} finally { fs.rmSync(fixture, { recursive: true, force: true }); }

function projectRows(chars, at, guidance) {
  return chars.filter(ch => gachaRow(ch, at, guidance)?.ongoing).map(ch => ch.id).sort();
}
const boundaries = [now, "2026-12-14T17:29", "2026-12-14T17:30",
  "2026-12-21", "2026-12-25", "2026-12-28", "2027-01-06", "2027-01-28"]
  .flatMap(at => at.includes("T") ? [at] : [`${at}T14:29`, `${at}T14:30`]);
for (const at of boundaries) for (const guidance of [true, false]) {
  assert.deepEqual(projectRows(characters, at, guidance), characters.filter(ch => {
    const status = gachaStatus(ch, at);
    return status.state === "ongoing" && (status.entry.kind === "星の導き") === guidance;
  }).map(ch => ch.id).sort(), at);
}
assert.equal(projectRows(characters, now, false).length, 6);
assert.equal(projectRows(characters, now, true).length, 8);
assert.match(gachaRow(characters.find(x => x.id === "monica_working_fairy"), now, false).html,
  /--attr:#52627d.*灯.*PU中.*1\/28 14:29まで/);
const fake = { id: "sample", name: "<テスト>", attribute: "灯", pickupHistory: [
  { kind: "復刻", announced: true, date: "2026-12-10", startTime: "16:30" }
] };
assert.equal(gachaRow(fake, "2026-12-10T16:29", false).ongoing, false);
assert.match(gachaRow(fake, "2026-12-10T16:30", false).html, /&lt;テスト&gt;.*終了日未確認/);
assert.equal(gachaRow(fake, "2027-01-01T16:29", false).ongoing, true);
assert.equal(gachaRow(fake, "2027-01-01T16:30", false), null);
assert.equal(gachaRow({ ...fake, pickupHistory: [{ ...fake.pickupHistory[0], announced: false }] }, now, false), null);
const dayOnly = { ...fake, pickupHistory: [{ kind: "復刻", date: "2026-12-15", endDate: "2026-12-15" }] };
assert.equal(gachaRow(dayOnly, "2026-12-15T23:59", false).ongoing, true);
assert.equal(gachaRow(dayOnly, "2026-12-16T00:00", false), null);
assert.match(renderGacha([], now), /gacha-empty/);
console.log(`TOP: 検索索引${actual.length}件・新キャラ/公開ガイド追従・未公開除外・開催集合${boundaries.length}時点・予告/未確認/JST日付境界/空 PASS`);
