/**
 * キャラ詳細の本文中枠（AGENTS.md「広告（AdSense）の出し方」）の判定と差し込み。
 * build-character-pages.mjs と verify-character-mid-ad.mjs の両方がここを使う。
 */
import { createRequire } from "node:module";

const adRenderer = createRequire(import.meta.url)("../js/render-ad-slot.js");

/**
 * 本文中枠を出す長いキャラ詳細の基準。
 * スキル本文（閉じた折りたたみは画面に見えている見出しだけを数え、タグと空白を除いた文字数）が
 * 700字以上、かつスキルカードが4枚以上のページだけ、skill-2 と skill-3 の間に1枠を置く。
 */
const MID_AD_MIN_CHARS = 700;
const MID_AD_MIN_CARDS = 4;

/** タグと空白を除いた本文の文字数（文字参照は1字に数える）。 */
export function visibleTextLength(html) {
  return [...html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&(?:#\d+|#x[0-9a-f]+|[a-z]+);/gi, "x")
    .replace(/\s+/g, "")].length;
}

/**
 * 折りたたみを、読者が開く前に画面へ出ている部分だけにする（入れ子にも対応）。
 * 閉じた <details> は最初の <summary> だけを残し、中身と、その中の入れ子は見出しごと除く。
 * <details open> は最初から開いて見えているので、中身も残す。
 */
export function stripClosedDetails(html) {
  const source = html.replace(/<!--[\s\S]*?-->/g, "");
  const stack = [];
  let output = "";
  let last = 0;
  // 閉じた折りたたみの中では、いちばん外側の見出しの内側だけが見えている。
  const visible = () => {
    const closed = stack.findIndex(item => !item.open);
    return closed < 0 || (closed === stack.length - 1 && stack[closed].inSummary);
  };
  for (const match of source.matchAll(/<(\/?)(details|summary)\b((?:"[^"]*"|'[^']*'|[^>"'])*)>/gi)) {
    if (visible()) output += source.slice(last, match.index);
    last = match.index + match[0].length;
    const top = stack[stack.length - 1];
    if (match[2].toLowerCase() === "details") {
      if (match[1]) stack.pop();
      else stack.push({ open: /\sopen(?=[\s=/]|$)/i.test(match[3].replace(/"[^"]*"|'[^']*'/g, "")), inSummary: false, summaryDone: false });
    } else if (top && !match[1] && !top.summaryDone) {
      top.inSummary = true;
    } else if (top && match[1] && top.inSummary) {
      top.inSummary = false;
      top.summaryDone = true;
    }
  }
  return visible() ? output + source.slice(last) : output;
}

/**
 * スキル一覧に本文中枠の目印を差し込む。長いページでなければ何もしない
 * （本文中枠の対象外のページは従来と同じHTMLのまま）。
 * 中身は renderAdMidSlot が設定（ads.inContent）に従って組み、
 * 無効のときは目印だけになる。
 */
export function withMidAdSlot(skillListHtml, ads) {
  const cards = (skillListHtml.match(/<article class="skill-card"/g) || []).length;
  if (cards < MID_AD_MIN_CARDS) return skillListHtml;
  if (visibleTextLength(stripClosedDetails(skillListHtml)) < MID_AD_MIN_CHARS) return skillListHtml;
  // skill-2 の閉じタグのすぐ後に skill-3 が続いているときだけ置く。
  const third = skillListHtml.search(/<article class="skill-card" id="skill-3"/);
  if (third < 0) return skillListHtml;
  const second = skillListHtml.search(/<article class="skill-card" id="skill-2"/);
  if (second < 0 || second > third) return skillListHtml;
  const between = skillListHtml.slice(second, third);
  if ((between.match(/<article\b/g) || []).length !== 1) return skillListHtml;
  if (!/<\/article>\s*$/.test(between)) return skillListHtml;
  const lineStart = skillListHtml.lastIndexOf("\n", third) + 1;
  const indent = skillListHtml.slice(lineStart, third);
  if (!/^[ \t]*$/.test(indent)) return skillListHtml;
  return skillListHtml.slice(0, lineStart)
    + adRenderer.renderAdMidSlot(ads, indent) + "\n"
    + skillListHtml.slice(lineStart);
}
