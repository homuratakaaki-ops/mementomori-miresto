/**
 * キャラ一覧（pages/characters/index.html）のカード描画ロジック（共通モジュール）。
 *
 * ブラウザ: <script src="../../js/render-character-index.js"> で読み込むと
 *           window.MirestoRenderCharacterIndex に公開される。
 * Node:     scripts/build-character-pages.mjs から require して
 *           公開前のHTML生成に使う。
 */
(function (root, factory) {
  const gachaStatusApi = (typeof module === "object" && module !== null && module.exports)
    ? require("./gacha-status.js")
    : root.MirestoGachaStatus;
  if (!gachaStatusApi) throw new Error("js/gacha-status.js が読み込まれていません");
  const api = factory(gachaStatusApi);
  if (typeof module === "object" && module !== null && module.exports) {
    module.exports = api;
  } else {
    root.MirestoRenderCharacterIndex = api;
  }
}(typeof globalThis === "undefined" ? this : globalThis, function (gachaStatus) {
  "use strict";

  /** 詳細ページが存在する pageSlug。ここに無いキャラは「準備中」表示になる。 */
  const EXISTING_PAGES = ["aa_dark","aa_rusted_sky","aine","aishe","alexandra","alexandra_holylance","amleth","amleth_summer","amour","amour_holy_night","armstrong","artie","artoria","artoria_golden","asahi","belle","carmilla","cattleya","cerberus","cerberus_candy","chiffon","claudia","cordie","cordie_ringmaster","cordie_summer","cusith","dd","dian","eir","elaine","elfriede","elfriede_superbia","enuma_elish","eureka","evelyn","fenny","fenrir","fenrir_treasure","fia","fia_trace","flack","florence","florence_twilight","fortina","fortina_twilight","freycia","giluial","guinevere","hathor","idyne","illya_gods_curse","irene","iris_black","ivy","kaguya","karol","kobell","lamis","lean","liebe","lilicotte","lily","liselotte","lucile","luke","lumika","lunalynn","lunalynn_holy_night","matilda","meria","merlin","merlyn","merlyn_winter","mertillier","mifuri","mimi","minasumari","mira","moddey","moddey_summer","moineau","monica_working_fairy","morgana","natasha","natasha_bouquet","nebra","nina","nina_summer","olivia","ophelia","paladea","paula","potpourri","primavera","primavera_summer","priscilla","rea","regina","rishess","rivelia","rosalie_caritas","rusalka","rustica","rustica_winter","sabrina","sabrina_cool_breeze","serruria","shiloh","shizu_snow","sivi","soltina","soltina_warm_memory","sonya","sophia","stella","stella_holy_dark_star","tama","tilly","tilly_winter","tricksy","tropon","tropon_holy_night","valriede","wheeler","yuni","yurdiz"];

  const existingPages = new Set(EXISTING_PAGES);

  /**
   * 開催状況はキャラの pickupHistory と availability から計算する（手入力しない）。
   * 判定そのものは js/gacha-status.js に置いてあり、ここでは見た目だけを決める。
   */
  function statusOf(character, today) {
    return gachaStatus.gachaStatus(character, today);
  }

  function statusClass(status) {
    if (status.state === "upcoming") return "upcoming";
    if (status.state === "ongoing") return "pickup";
    if (status.state === "waiting") return "waiting";
    return "";
  }

  function displayGachaStatus(status) {
    return status.text;
  }

  function hasPage(character) {
    return existingPages.has(character.pageSlug);
  }

  function hrefFor(character) {
    return hasPage(character) ? `./${character.pageSlug}.html` : "#";
  }

  function debut(c) {
    return (c.pickupHistory || []).find(h => h.kind === "初回実装" || (h.kind === "PU" && h.round === 1))?.date || "";
  }

  function filterCharacters(characters, activeAttribute) {
    return characters.filter((character) => activeAttribute === "all" || character.attribute === activeAttribute)
      .sort((a, b) => debut(b).localeCompare(debut(a)));
  }

  function countText(filteredLength, totalLength) {
    return `${filteredLength}件表示 / 全${totalLength}キャラ`;
  }

  function renderCard(character, today) {
    const linked = hasPage(character);
    const now = gachaStatus.jstNow(today);
    const status = statusOf(character, now);
    const timeline = gachaStatus.displayTimeline(character.pickupHistory || [], now, (at) => {
      const next = statusOf(character, at);
      return { text: next.text, cls: `badge ${statusClass(next)}` };
    });
    return `
          <article class="card" data-card-attribute="${character.attribute}">
            <div class="badge-row">
              <span class="badge">${character.attribute}</span>
              <span class="badge ${statusClass(status)}"${gachaStatus.timelineAttribute(timeline)}${timeline.length && !status.text ? " hidden" : ""}>${displayGachaStatus(status)}</span>
              ${debut(character) ? `<time datetime="${debut(character)}">初登場 ${debut(character).replaceAll("-", ".")}</time>` : ""}
            </div>
            <div>
              <h2>${character.name}</h2>
              <p>${character.catchcopy || character.roleMemo}</p>
            </div>
            <a class="button ${linked ? "primary" : "disabled"}" href="${hrefFor(character)}" aria-label="${character.name}の詳細">${linked ? "詳細を見る" : "準備中"}</a>
          </article>
        `;
  }

  function renderGrid(characters, activeAttribute, today) {
    const filtered = filterCharacters(characters, activeAttribute || "all");
    if (filtered.length === 0) {
      return `<div class="empty">該当するキャラがありません。</div>`;
    }
    const day = gachaStatus.jstNow(today);
    return filtered.map((character) => renderCard(character, day)).join("");
  }

  return {
    EXISTING_PAGES,
    statusOf,
    statusClass,
    displayGachaStatus,
    hasPage,
    hrefFor,
    filterCharacters,
    countText,
    renderCard,
    renderGrid
  };
}));
