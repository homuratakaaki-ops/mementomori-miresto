"use strict";
// 評価ページの本文・武器表・初期閉じの必要枚数計算と入力境界を検証する。
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const vm = require("node:vm");
const root = resolve(__dirname, "..");
const read = path => readFileSync(resolve(root, path), "utf8");
const logic = read("js/enuma-review.js");
const data = JSON.parse(read("data/mementomori-skills.json"));
const configs = [
  ["enuma_elish", "enuma", [1, 8, 10, 14, 26], "10枚でUR＋、26枚でLR＋5"],
  ["shizu_snow", "shizu", [1, 4, 8, 20], "4枚と同属性素材でUR＋、20枚でLR＋5"],
];
let count = 0;
for (const [id, key, expected, ranks] of configs) {
  const page = read("pages/characters/" + id + ".html");
  const copies = page.match(/<section class="box" id="copies">([\s\S]*?)<\/section>/)[1];
  const details = copies.match(/<details id="copy-calculator">([\s\S]*?)<\/details>/)[1];
  assert(copies.includes("1枚だけでも使える？"));
  assert(!copies.slice(0, copies.indexOf('<details id="copy-calculator">')).includes(ranks));
  assert(details.includes(ranks));
  assert(details.includes("必要枚数を確認する"));
  assert.deepEqual([...details.matchAll(/data-count="(\d+)"/g)].map(m => Number(m[1])), expected);
  assert.match(page, /data-prerendered/);
  assert(!page.includes("確認版（未公開）"));
  assert(!/<meta[^>]+name="robots"[^>]+noindex/.test(page));
  const weapon = page.match(/<section class="box" id="weapon">([\s\S]*?)<\/section>/)[1];
  for (const [i, rarity] of ["SSR", "UR", "LR"].entries()) {
    assert(weapon.includes(rarity + "<br><small>専用Lv" + (i+1) + "</small>"));
  }
  assert.match(read("assets/" + key + "-review.css"), /#weapon th small\s*\{\s*white-space:\s*nowrap\s*\}/);
  assert(page.includes("js/enuma-review.js?v="));
  assert(page.includes('id="skillList"') && page.includes('id="arcana"') && page.includes('id="matchups"'));
  const buttons = expected.map(n => ({
    dataset: { count: String(n) }, attrs: {},
    setAttribute(k, v) { this.attrs[k] = v; },
    addEventListener(k, f) { this[k] = f; }
  }));
  const field = { value: "0", validity: { valid: true }, addEventListener(k, f) { this[k] = f; } };
  const output = { textContent: "" };
  const mock = {
    querySelectorAll: () => buttons,
    querySelector: s => s === "input" ? field : s === "output" ? output : null
  };
  vm.runInNewContext(logic, { document: { querySelector: s => s === "#copy-calculator" ? mock : null } });
  for (const [i, n] of expected.entries()) {
    buttons[i].click();
    for (const [k, button] of buttons.entries()) assert.equal(button.attrs["aria-pressed"], String(k === i));
    for (const [value, validity] of [
      ["0",true],["1",true],["4",true],["8",true],["10",true],["14",true],["20",true],["26",true],
      ["999",true],["",true],["1.5",true],["-1",true],["1000",true],["1",false]
    ]) {
      field.value = value; field.validity.valid = validity; field.input();
      const v = Number(value);
      const wanted = !validity || value === "" || !Number.isInteger(v) || v < 0 || v > 999 ? "整数で入力" : v >= n ? "達成済み" : "あと " + (n - v) + " 枚";
      assert.equal(output.textContent, wanted, id + " " + n + " " + value);
      count++;
    }
  }
  console.log(id + "：評価・専用Lv・初期閉じ・枚数計算 " + expected.length * 14 + "件 PASS");
}
const shizu = data.characters.find(c => c.id === "shizu_snow");
assert.equal(shizu.availability, "復刻ピックアップ");
assert.equal(shizu.showWeaponPassive, true);
assert.equal(data.skills.find(s => s.id === "shizu_snow-s4").subCategory, "カウンタ / 被ダメージ増加");
assert.match(read("pages/characters/shizu_snow.html"), /入手 復刻ピックアップ/);
assert.match(read("pages/characters/shizu_snow.html"), /専用武器：白雪一点花/);
assert(read("index.html").includes("［雪花の誓い］シズの評価と育成目安を追加"));
console.log("合計 " + count + "件＋構造・生成データ・お知らせ PASS");
