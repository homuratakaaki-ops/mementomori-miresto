import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const {characters, skills} = JSON.parse(read("data/mementomori-skills.json"));
let checked = 0;
for (const c of characters) {
  const rows = skills.filter(s => s.characterId === c.id);
  if (!rows.length) continue;
  const html = read("pages/characters/" + (c.pageSlug || c.id) + ".html");
  assert.equal(html.match(/<details class="skill-fold">/g)?.length, rows.length, c.id);
  if (html.includes('id="matchups"')) assert(html.indexOf('id="matchups"') > html.indexOf('id="skillList"'), c.id);
  for (const s of rows) {
    const card = html.split('id="skill-' + s.number + '">')[1]?.split("</article>")[0];
    assert(card && s.plainSummary?.trim(), s.id);
    const heading = card.split("</summary>")[0];
    assert(heading.includes('class="summary"') && !heading.includes('class="skill-body"'), s.id);
    const hint = heading.match(/class="weapon-hint">([^<]+)/)?.[1] || "";
    const levels = [...hint.matchAll(/Lv(\d+)/g)].map(m => Number(m[1]));
    const written = [...String(s.exclusiveWeapon || "").matchAll(/専用Lv(\d):/g)].map(m => Number(m[1]));
    assert.deepEqual(levels, [...new Set([...(s.exclusiveIntegrated || []).map(Number), ...written])].sort(), s.id);
    for (const e of (s.flow || []).flatMap(b => b.effects || [])) for (const x of e.exclusive || [])
      if (x.kind !== "add" && x.multiplier && /×\d+回/.test(e.multiplier || "")) assert(/×\d+回/.test(x.multiplier), s.id + " 攻撃回数の欠落");
    assert(!hint.includes("効果変更"), s.id + " 強化対象をhintに記入");
    for (const lv of levels) assert(card.includes("専用Lv" + lv), s.id);
    checked++;
  }
}
assert.equal(checked, skills.length);
console.log("折り畳み・専用武器段階の照合 OK:", checked);
