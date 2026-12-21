/**
 * 広告枠（AdSense）の組み立て（共通モジュール）。
 *
 * Node: scripts/build-ads.mjs と各ページの生成スクリプトから require して使う。
 *
 * 設定の正は data/site-config.json の ads。クライアントIDとスロットIDを
 * ページに手書きしないこと（1か所で止められなくなるため）。
 *
 * 出すもの:
 *   head … 読み込みタグ（async・1ページ1回）＋ 枠のスタイル
 *   body … 枠（ins）と初期化。本文の最後とフッターの間に1枠（下部枠）
 *   mid  … 長いキャラ詳細・長い状態異常ガイドだけ、本文の途中に1枠（本文中枠）
 *
 * 置き方の決まり（AGENTS.md と同じ）:
 *   - 原則1ページ1枠・本文の最後。例外として長いキャラ詳細と長い状態異常ガイドだけ
 *     本文中に1枠を足す（最大2枠）。どのページが「長い」かは生成スクリプトが決める
 *   - 本文中枠は ads.inContent（slot / enabled）で、下部枠とは別のユニットIDを使う。
 *     止めるときは ads.inContent.enabled=false の1か所
 *   - 枠の上下に余白を取り、ボタン・内部リンク・ツールの操作部と密着させない
 *   - 「スポンサーリンク」などの見出しは出さない
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module !== null && module.exports) {
    module.exports = api;
  } else {
    root.MirestoRenderAdSlot = api;
  }
}(typeof globalThis === "undefined" ? this : globalThis, function () {
  "use strict";

  // ビルドが置き換える範囲の目印。
  // 手書きページは本文の末尾に HEAD_MARK / SLOT_MARK だけを置き、
  // 中身は scripts/build-ads.mjs が毎回書き直す（閉じ側があるので再実行しても増えない）。
  const HEAD_MARK = "<!-- ad:head -->";
  const HEAD_END = "<!-- /ad:head -->";
  const SLOT_MARK = "<!-- ad:bottom -->";
  const SLOT_END = "<!-- /ad:bottom -->";
  const MID_MARK = "<!-- ad:mid -->";
  const MID_END = "<!-- /ad:mid -->";
  const AB_MARK = "<!-- ad:ab01 -->";
  const AB_END = "<!-- /ad:ab01 -->";
  const AB_PAGE = "gacha-calc.html";

  const SCRIPT_SRC = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js";
  const STYLE_HREF = "/assets/ad-slot.css";

  /** 広告を出す設定になっているか（data/site-config.json の ads）。 */
  function adsReady(ads) {
    return Boolean(ads && ads.enabled && ads.client && ads.slot);
  }

  /**
   * 本文中枠を出す設定になっているか。
   * 下部枠の設定（ads.enabled など）に加えて ads.inContent の enabled と slot がそろったときだけ。
   */
  function midAdsReady(ads) {
    const inContent = ads && ads.inContent;
    return Boolean(adsReady(ads) && inContent && inContent.enabled && inContent.slot);
  }

  function abConfig(ads) {
    return ads?.experiments?.ab01;
  }

  function validAbSlots(ads) {
    const e = abConfig(ads);
    if (!e || e.page !== AB_PAGE) return false;
    const [a, b] = [e.slotA, e.slotB];
    const reserved = [String(ads.slot), String(ads.inContent?.slot)];
    return [a, b].every(slot => typeof slot === "string" && /^\d{10}$/.test(slot) && !reserved.includes(slot)) && a !== b;
  }

  function abReady(ads) {
    return Boolean(adsReady(ads) && abConfig(ads)?.enabled === true && validAbSlots(ads));
  }

  // Generated into the head only when configured. No consent API is presumed:
  // production activation requires a verified synchronous integration that explicitly grants both purposes.
  function assignAb01(w, doc) {
    try {
      if (typeof w.mirestoAb01Consent !== "function" || w.mirestoAb01Consent() !== true) return;
      const key = "miresto-ad-ab01";
      const store = w.localStorage;
      let arm = store.getItem(key);
      if (arm !== "a" && arm !== "b") {
        arm = w.Math.random() < 0.5 ? "a" : "b";
        store.setItem(key, arm);
        if (store.getItem(key) !== arm) return;
      }
      doc.documentElement.dataset.ab01 = arm;
    } catch (_) { /* Consent/storage unavailable: keep the current slot and no experiment events. */ }
  }

  function mountAb01(w, doc, config) {
    const bottom = doc.getElementById("ab01-bottom");
    const result = doc.getElementById("ab01-result");
    if (!bottom || bottom.dataset.mounted) return;
    const arm = doc.documentElement.dataset.ab01;
    const assigned = arm === "a" || (arm === "b" && result);
    const target = assigned && arm === "b" ? result : bottom;
    if (!assigned) {
      delete doc.documentElement.dataset.ab01;
      bottom.classList.remove("ab01-bottom");
    }
    bottom.dataset.mounted = "true";
    const ins = doc.createElement("ins");
    ins.className = "adsbygoogle";
    ins.setAttribute("style", "display:block");
    ins.setAttribute("data-ad-client", config.client);
    ins.setAttribute("data-ad-slot", assigned ? config[arm] : config.fallback);
    ins.setAttribute("data-ad-format", "auto");
    ins.setAttribute("data-full-width-responsive", "true");
    target.appendChild(ins);
    try { (w.adsbygoogle = w.adsbygoogle || []).push({}); } catch (_) { return; }
    if (!assigned || typeof w.gtag !== "function") return;
    const emit = (event) => {
      try { w.gtag("event", event, { arm }); } catch (_) { /* Ads and calculator remain usable. */ }
    };
    emit("ab01_view");
    const used = new Set();
    // Count the first use per function per page view, not retries/repeated clicks.
    doc.addEventListener("click", (event) => {
      const button = event.target?.closest?.("#btnCopy, #btnSave");
      if (!button || used.has(button.id)) return;
      used.add(button.id);
      emit(button.id === "btnCopy" ? "ab01_copy" : "ab01_save");
    });
  }

  function renderAbRegion(ads, pad) {
    return [pad + AB_MARK,
      ...(abReady(ads) ? [pad + '<aside id="ab01-result" class="ad-slot ab01-result" aria-label="広告"></aside>'] : []),
      pad + AB_END].join("\n");
  }

  function renderAbBottom(ads, pad) {
    const { slotA: a, slotB: b } = abConfig(ads);
    const config = JSON.stringify({ client: ads.client, fallback: ads.slot, a, b }).replace(/</g, "\\u003c");
    return [
      pad + SLOT_MARK,
      pad + '<aside id="ab01-bottom" class="ad-slot ab01-bottom" aria-label="広告"></aside>',
      pad + `<script>(${mountAb01.toString()})(window,document,${config});</script>`,
      pad + SLOT_END
    ].join("\n");
  }

  function escapeAttr(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#39;"
    }[char]));
  }

  /**
   * head に入れる読み込みタグとスタイル。
   * 読み込みタグは1ページ1回だけ（二重に置くと初期化が二重になる）。
   */
  function renderAdHead(ads, indent, experiment = false) {
    const pad = indent === undefined ? "  " : indent;
    if (!adsReady(ads)) return `${pad}${HEAD_MARK}\n${pad}${HEAD_END}`;
    return [
      `${pad}${HEAD_MARK}`,
      ...(experiment && abReady(ads) ? [`${pad}<script>(${assignAb01.toString()})(window,document);</script>`] : []),
      `${pad}<script async src="${SCRIPT_SRC}?client=${escapeAttr(ads.client)}" crossorigin="anonymous"></script>`,
      `${pad}<link rel="stylesheet" href="${STYLE_HREF}">`,
      `${pad}${HEAD_END}`
    ].join("\n");
  }

  /**
   * 本文の最後に置く枠1つ。
   * min-height は assets/ad-slot.css 側で確保してあり、
   * 広告が入っても本文が下にずれない（レイアウトが動かない）。
   */
  function renderAdSlot(ads, indent) {
    const pad = indent === undefined ? "    " : indent;
    if (!adsReady(ads)) return `${pad}${SLOT_MARK}\n${pad}${SLOT_END}`;
    return [
      `${pad}${SLOT_MARK}`,
      `${pad}<aside class="ad-slot" aria-label="広告">`,
      `${pad}  <ins class="adsbygoogle"`,
      `${pad}       style="display:block"`,
      `${pad}       data-ad-client="${escapeAttr(ads.client)}"`,
      `${pad}       data-ad-slot="${escapeAttr(ads.slot)}"`,
      `${pad}       data-ad-format="auto"`,
      `${pad}       data-full-width-responsive="true"></ins>`,
      `${pad}  <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>`,
      `${pad}</aside>`,
      `${pad}${SLOT_END}`
    ].join("\n");
  }

  /**
   * 長いページの本文の途中に置く枠1つ（本文中枠）。
   * 下部枠との違いは class（ad-slot--mid）と data-ad-slot（ads.inContent.slot）だけ。
   * 読み込みタグは head の1回を共用し、ここでは増やさない。
   */
  function renderAdMidSlot(ads, indent) {
    const pad = indent === undefined ? "    " : indent;
    if (!midAdsReady(ads)) return `${pad}${MID_MARK}\n${pad}${MID_END}`;
    return [
      `${pad}${MID_MARK}`,
      `${pad}<aside class="ad-slot ad-slot--mid" aria-label="広告">`,
      `${pad}  <ins class="adsbygoogle"`,
      `${pad}       style="display:block"`,
      `${pad}       data-ad-client="${escapeAttr(ads.client)}"`,
      `${pad}       data-ad-slot="${escapeAttr(ads.inContent.slot)}"`,
      `${pad}       data-ad-format="auto"`,
      `${pad}       data-full-width-responsive="true"></ins>`,
      `${pad}  <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>`,
      `${pad}</aside>`,
      `${pad}${MID_END}`
    ].join("\n");
  }

  return {
    HEAD_MARK,
    HEAD_END,
    SLOT_MARK,
    SLOT_END,
    MID_MARK,
    MID_END,
    SCRIPT_SRC,
    STYLE_HREF,
    AB_MARK, AB_END, AB_PAGE, abConfig, validAbSlots, abReady,
    renderAbRegion, renderAbBottom,
    adsReady,
    midAdsReady,
    renderAdHead,
    renderAdSlot,
    renderAdMidSlot
  };
}));
