/**
 * トップページのニュース欄の描画ロジック（共通モジュール）。
 *
 * ブラウザ: <script src="./js/render-news.js"> で読み込むと
 *           window.MirestoRenderNews に公開される。
 * Node:     scripts/build-character-pages.mjs から require して
 *           公開前の index.html へ本文を書き込む。
 *
 * 描画の二重管理を避けるため、HTML文字列の組み立てはここだけに置く。
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module !== null && module.exports) {
    module.exports = api;
  } else {
    root.MirestoRenderNews = api;
  }
}(typeof globalThis === "undefined" ? this : globalThis, function () {
  "use strict";

  /** トップページに出す種別。ここに無い kind は出さない。 */
  const NEWS_KINDS = ["新キャラ", "PU", "復刻", "星の導き", "イベント", "サイト更新"];

  /** トップページに出す件数。 */
  const NEWS_LIMIT = 5;

  const newsKinds = new Set(NEWS_KINDS);

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#39;"
    }[char]));
  }

  function formatDate(value) {
    const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return value || "";
    return `${match[1]}/${Number(match[2])}/${Number(match[3])}`;
  }

  // 掲載終了はJST・この時刻を含まない。予告は該当回の開催開始まで。
  function expiresAt(item, characters) {
    if (item.pickupRound != null) {
      const character = characters.find(c => c.id === item.characterId);
      const entry = character?.pickupHistory?.find(e =>
        e.round === item.pickupRound && e.kind === item.pickupKind);
      if (!entry) return null;
      if (item.announcement) return entry.date + "T" + (entry.startTime || "00:00");
      if (entry.endDate) {
        const last = entry.endDate + "T" + (entry.endTime || "23:59");
        return new Date(Date.parse(last + "Z") + 60000).toISOString().slice(0, 16);
      }
    }
    if (item.displayUntil) return item.displayUntil;
    // 期間指定のない単発ニュースは当日のみ。過去の告知を再掲しない。
    return new Date(Date.parse(item.date + "T00:00Z") + 86400000).toISOString().slice(0, 16);
  }

  function jstMinute() {
    return new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 16);
  }

  function selectNews(newsData, limit = NEWS_LIMIT, today = jstMinute(), characters = []) {
    const now = today.length === 10 ? today + "T00:00" : today;
    const games = [], updates = [];
    const rows = (newsData?.items || [])
      .filter(item => newsKinds.has(item.kind) && item.date && item.date <= now.slice(0, 10) && item.text)
      .reverse().sort((a, b) => b.date.localeCompare(a.date));
    for (const item of rows) {
      if (item.kind === "サイト更新") updates.push(item);
      else {
        const until = expiresAt(item, characters);
        if (until && now < until) games.push({ ...item, until });
      }
    }
    return games.concat(updates.slice(0, limit));
  }

  function renderNewsItem(item) {
    const url = typeof item.url === "string" ? item.url : "";
    // 相対パスだけ許可。空白・制御文字・バックスラッシュも除外する。
    const relative = url && !/^[\/]|^[a-z][a-z0-9+.-]*:|[\s\\\u0000-\u001f\u007f]/i.test(url);
    const text = relative ? `<a href="${escapeHtml(url)}">${escapeHtml(item.text)}</a>` : escapeHtml(item.text);
    return `
          <article class="news-item"${item.until ? ` data-until="${escapeHtml(item.until)}"` : ""}>
            <time class="news-date" datetime="${escapeHtml(item.date)}">${escapeHtml(formatDate(item.date))}</time>
            <span class="badge pickup">${escapeHtml(item.kind)}</span>
            <span class="news-text">${text}</span>
          </article>`;
  }

  function renderNewsList(items) {
    const games = items.filter(item => item.kind !== "サイト更新");
    const updates = items.filter(item => item.kind === "サイト更新");
    return (games.length ? '<section class="game-news"><h3>ゲーム最新情報</h3>' +
      games.map(renderNewsItem).join("") + "</section>" : "") +
      (updates.length ? '<section><h3>サイト更新</h3>' +
      updates.map(renderNewsItem).join("") + "</section>" : "");
  }

  // 日次ビルドを待たずに、開いたままのページでも期限切れを外す。
  function expireNews(root, now = jstMinute()) {
    const group = root.querySelector(".game-news");
    if (!group) return;
    for (const row of group.querySelectorAll("[data-until]")) {
      if (row.dataset.until <= now) row.remove();
    }
    if (!group.querySelector(".news-item")) group.remove();
    root.hidden = !root.querySelector(".news-item");
  }

  return {
    NEWS_KINDS,
    NEWS_LIMIT,
    escapeHtml,
    formatDate,
    selectNews,
    expireNews,
    renderNewsItem,
    renderNewsList
  };
}));
