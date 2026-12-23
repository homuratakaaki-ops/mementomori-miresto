#!/usr/bin/env node
/** キャラ詳細の本文中枠の判定（700字・4枚・見えている見出しの数え方）を検証する。 */
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { stripClosedDetails, visibleTextLength, withMidAdSlot } from "./character-mid-ad.mjs";

const count = html => visibleTextLength(stripClosedDetails(html));
const ON = { enabled: true, client: "ca-pub-0", slot: "1", inContent: { enabled: true, slot: "2" } };
const list = (chars, cards = 4, extra = "") => Array.from({ length: cards }, (_, i) =>
  `      <article class="skill-card" id="skill-${i + 1}"><p>${i ? "" : "あ".repeat(chars)}</p>${i ? "" : extra}</article>`).join("\n");
const has = (html, ads = ON) => withMidAdSlot(html, ads).includes('class="adsbygoogle"');

const cases = {
  "699字は出さない・700字と701字は出す": () => assert.deepEqual([699, 700, 701].map(n => has(list(n))), [false, true, true]),
  "カード3枚は出さない・4枚は出す": () => assert.deepEqual([3, 4].map(n => has(list(900, n))), [false, true]),
  "閉じた折りたたみは見出しだけ数える": () => assert.equal(count("あ<details class=\"term\"><summary>いう</summary>えおか</details>き"), 4),
  "見出しの1字で699字が700字になる": () => assert.equal(has(list(699, 4, "<details><summary>見</summary>中身</details>")), true),
  "閉じた中身だけでは増えない": () => assert.equal(has(list(699, 4, "<details><summary></summary>中身中身</details>")), false),
  "閉じた親の中の入れ子は見出しも数えない": () => assert.equal(count("<details><summary>親</summary>中<details><summary>子</summary>孫</details>後</details>外"), 2),
  "閉じた親の中の open な入れ子も数えない": () => assert.equal(count("<details><summary>親</summary><details open><summary>子</summary>孫</details></details>"), 1),
  "open は中身も数え、中の閉じた入れ子は見出しだけ": () => assert.equal(count("<details open><summary>親</summary>中<details><summary>子</summary>孫</details></details>"), 3),
  "属性値の中の open や > に惑わされない": () => assert.equal(count("<details data-x=\"a open > b\"><summary>親</summary>中</details>"), 1),
  "2つ目の summary は数えない": () => assert.equal(count("<details><summary>一</summary><summary>二</summary></details>"), 1),
  "タグ・空白・コメントを除き、文字参照は1字": () => assert.equal(count("<b>あ</b> \n　&amp;&#12354;&#x3042;<!-- <details> -->い"), 5),
  "位置は skill-2 と skill-3 の間に1組だけ": () => assert.match(withMidAdSlot(list(700), ON),
    /id="skill-2">(?:(?!<article)[\s\S])*<\/article>\n\s*<!-- ad:mid -->(?:(?!<!-- ad:mid -->)[\s\S])*<!-- \/ad:mid -->\n\s*<article class="skill-card" id="skill-3"/),
  "広告OFF・本文中枠OFFは目印だけ": () => {
    for (const ads of [{ ...ON, enabled: false }, { ...ON, inContent: { enabled: false, slot: "2" } }]) {
      const html = withMidAdSlot(list(700), ads);
      assert.ok(html.includes("<!-- ad:mid -->") && !html.includes("adsbygoogle"));
    }
  },
  "公開ページの目印の有無が判定と一致する": () => {
    const dir = new URL("../pages/characters/", import.meta.url);
    let marked = 0;
    for (const file of readdirSync(dir).filter(f => f.endsWith(".html") && !["index.html", "veela.html"].includes(f))) {
      const html = readFileSync(new URL(file, dir), "utf8").replace(/\r\n/g, "\n");
      const cards = html.slice(html.indexOf('<article class="skill-card" id="skill-1"'))
        .match(/<article class="skill-card"[\s\S]*?<\/article>/g) || [];
      const expected = cards.length >= 4 && count(cards.join("\n")) >= 700;
      assert.equal(html.includes("<!-- ad:mid -->"), expected, file);
      if (expected) marked += 1;
    }
    console.log(`  本文中枠の対象 ${marked}ページ`);
  }
};
let failed = 0;
for (const [name, run] of Object.entries(cases)) {
  try { run(); console.log(`OK ${name}`); } catch (error) { failed += 1; console.error(`NG ${name}: ${error.message}`); }
}
if (failed) process.exit(1);
