"use strict";
const { existsSync, readFileSync, statSync } = require("node:fs");
const { join } = require("node:path");
const { escapeHtml } = require("../js/render-news.js");
const gacha = require("../js/gacha-status.js");

const guidePattern = /<a class="guide-index-card" href="\.\/([a-z0-9-]+\.html)">\s*<strong>([^<]+)<\/strong>\s*<span>([^<]+)<\/span>/g;
const tilePattern = /<a class="tile (?:db(?: guide)?|tool)" href="\.\/([a-z0-9/_-]+(?:\.html|\/))">\s*<span[^>]*>[^<]+<\/span>\s*<span class="tile-copy"><strong>([^<]+)<\/strong><small>([^<]+)<\/small>/g;
const charSlug = /^[a-z0-9_-]+$/;
const aliases = {
  "equipment-growth.html": ["赤水", "強化水", "強化秘薬", "武具強化", "研磨", "部位別育成"],
  "equipment-sets.html": ["シリーズ効果", "セット効果", "サタン", "ミカエル", "メタトロン", "ルキフグス", "ベルゼブブ", "2メタ4サタン"],
  "equipment-guide.html": ["武具継承", "装備固定", "魔装", "聖装", "精錬", "研磨"],
  "dedicated-weapon-guide.html": ["専武", "魔水晶", "武具進化リセット", "メタトロン"],
  "evolution-guide.html": ["進化", "同名", "同属性", "初期R", "レベルリンク"],
  "evolution-stats.html": ["進化", "レアリティ", "能力値", "ステータス", "技力", "コルディ"],
  "rune-guide.html": ["るーん", "物魔防御貫通", "スピードルーン"],
  "pages/status/counter.html": ["カウンター", "反撃"],
  "pages/status/cooldown-reduction.html": ["CT", "クールタイム"],
  "speed-calc.html": ["SPD", "速度"],
};
function text(value) {
  return value.trim().replace(/&(amp|lt|gt|quot|apos|#39);/g, (_, name) =>
    ({ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'" })[name]);
}
function buildSearch(root, html) {
  const guides = readFileSync(join(root, "pages/status/index.html"), "utf8");
  const characters = JSON.parse(readFileSync(join(root, "data/character-index.json"), "utf8")).characters;
  const rows = characters.map(({ pageSlug, name, reading }) => {
    if (!charSlug.test(pageSlug)) throw new Error("TOP: invalid character slug");
    return { name, url: `pages/characters/${pageSlug}.html`, type: "キャラ",
      terms: [reading?.name, reading?.title, ...(reading?.aliases || [])].filter(Boolean) };
  });
  function collect(source, pattern, prefix, type) {
    for (const [, path, title, description] of source.matchAll(pattern)) {
      const url = prefix + path;
      rows.push({ name: text(title), url, type, terms: [text(description), ...(aliases[url] || [])] });
    }
  }
  collect(guides, guidePattern, "pages/status/", "ガイド");
  collect(html, /<a class="simple-link" href="\.\/((?:equipment-growth|equipment-sets|equipment-guide|dedicated-weapon-guide|rune-guide|evolution-guide|evolution-stats)\.html)"><span><strong>([^<]+)<\/strong><small>([^<]+)<\/small>/g, "", "ガイド");
  collect(html, tilePattern, "", "ツール・案内");
  const seen = new Set();
  return rows.filter(row => {
    const path = join(root, row.url.endsWith("/") ? row.url + "index.html" : row.url);
    if (!existsSync(path) || !statSync(path).isFile()) throw new Error(`TOP: link not found: ${row.url}`);
    if (/<meta\b(?=[^>]*\bname=["']robots["'])(?=[^>]*\bcontent=["'][^"']*\bnoindex\b)[^>]*>/i.test(readFileSync(path, "utf8"))) return false;
    if (seen.has(row.url)) return false;
    seen.add(row.url);
    return true;
  });
}

const attrColors = { 翠: "#276b56", 藍: "#3d65a0", 紅: "#a83b4a", 黄: "#795710", 天: "#356280", 冥: "#765a9c", 灯: "#52627d" };
// どの回が開催中かは一覧と同じ共有関数に任せる。ここでは行・グループの見た目だけを決める。
function gachaRow(character, now, guidance) {
  const slug = character.pageSlug || character.id;
  if (!charSlug.test(slug)) return null;
  const history = character.pickupHistory || [];
  function display(at) {
    const status = gacha.gachaStatus(character, at);
    return status.state === "ongoing" && (status.entry.kind === "星の導き") === guidance ? status : null;
  }
  const current = display(now);
  const badge = (at) => {
    const status = display(at);
    return { text: status ? (gacha.ONGOING_LABEL[status.entry.kind] || status.entry.kind + "開催中") : "", cls: "gacha-kind" };
  };
  const until = (at) => {
    const status = display(at);
    const end = status?.text.match(/（〜(.+)）$/)?.[1];
    return { text: status ? (end ? end + "まで" : "終了日未確認") : "", cls: "gacha-until" };
  };
  const changes = gacha.displayTimeline(history, now, badge);
  const timeChanges = gacha.displayTimeline(history, now, until);
  if (!current && !changes.some(item => item.text)) return null;
  function tag(name, initial, timeline) {
    return `<${name} class="${initial.cls}"${gacha.timelineAttribute(timeline)}${initial.text ? "" : " hidden"}>${escapeHtml(initial.text)}</${name}>`;
  }
  const attribute = escapeHtml(character.attribute);
  const color = Object.hasOwn(attrColors, character.attribute) ? attrColors[character.attribute] : "#546379";
  return { ongoing: Boolean(current), order: current?.entry.date || "", html:
    `<a class="gacha-row" href="./pages/characters/${slug}.html"><span class="attr" style="--attr:${color}">${attribute}</span><span class="gacha-name">${escapeHtml(character.name)}</span><span class="gacha-meta">${tag("span", badge(now), changes)}${tag("span", until(now), timeChanges)}</span></a>` };
}
function renderGacha(characters, now) {
  const groups = [false, true].map(guidance => characters.map(ch => gachaRow(ch, now, guidance)).filter(Boolean)
    .sort((a, b) => b.order.localeCompare(a.order)));
  const rows = group => group.map(row => row.html).join("\n");
  const count = groups[1].filter(row => row.ongoing).length;
  return `<div class="gacha-list" data-gacha-group="regular">${rows(groups[0])}</div>
<details class="gacha-details" data-gacha-group="guidance"><summary>星の導き開催中（<span id="guidanceCount">${count}</span>キャラ）</summary><div class="gacha-list">${rows(groups[1])}</div></details>
<p class="gacha-empty">現在開催中の対象ガチャはありません。</p>`;
}
module.exports = { buildSearch, gachaRow, renderGacha };
