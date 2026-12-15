(() => {
  "use strict";
  const form = document.querySelector("#searchForm");
  const shortcuts = document.querySelector(".suggestions");
  const query = document.querySelector("#query");
  const help = document.querySelector("#searchHelp");
  const results = document.querySelector("#results");
  const count = document.querySelector("#resultCount");
  const list = document.querySelector("#resultList");
  const close = document.querySelector("#closeResults");
  const clean = globalThis.MirestoSearchNormalize?.normalizeVariants;
  if (!form || !clean) return;
  const pathPattern = /^(?:[a-z0-9_-]+\.html|pages\/(?:characters|arcana|status)\/[a-z0-9_-]+\.html|pages\/guide\/)$/;
  const canonicalize = (value) => {
    if (typeof value !== "string" || !pathPattern.test(value)) return null;
    const base = new URL("./", location.href);
    const url = new URL(value, base);
    return url.origin === location.origin && url.pathname === base.pathname + value ? url.href : null;
  };
  const variants = values => values.flatMap(value => typeof value === "string" ? clean(value) : []).filter(Boolean);
  form.hidden = false;
  query.disabled = true;
  form.querySelector("button").disabled = true;
  help.firstChild.nodeValue = "検索の準備中です。 ";
  fetch("./data/top-search-index.json", { cache: "no-cache" })
    .then(response => {
      if (!response.ok) throw new Error("search index unavailable");
      return response.json();
    })
    .then(data => {
      if (!Array.isArray(data) || !data.length) throw new Error("invalid search index");
      const index = data.map(row => ({ name: row.name, type: row.type, href: canonicalize(row.url),
        names: variants([row.name]), terms: variants(Array.isArray(row.terms) ? row.terms : []) }))
        .filter(row => row.href && row.names.length);
      if (!index.length) throw new Error("empty search index");
      const hide = () => {
        results.hidden = true;
        list.replaceChildren();
        count.textContent = "";
      };
      function search() {
        const tokens = variants([query.value]);
        if (!tokens.length) {
          hide();
          help.firstChild.nodeValue = "検索する言葉を入れてください。 ";
          return;
        }
        help.firstChild.nodeValue = "キャラ名・読み仮名・効果名から探せます。 ";
        const matches = index.map(row => ({ row, rank: row.names.some(name => tokens.includes(name)) ? 0 :
          row.names.some(name => tokens.some(t => name.includes(t))) ? 1 :
          row.terms.some(term => tokens.includes(term)) ? 2 :
          row.terms.some(term => tokens.some(t => term.includes(t))) ? 3 : 4 }))
          .filter(item => item.rank < 4).sort((a, b) => a.rank - b.rank);
        count.textContent = matches.length > 20 ? `${matches.length}件（上位20件を表示）` : `${matches.length}件`;
        list.replaceChildren();
        for (const { row } of matches.slice(0, 20)) {
          const link = document.createElement("a");
          link.className = "result-link";
          link.href = row.href;
          const heading = document.createElement("span");
          heading.textContent = row.name;
          const category = document.createElement("small");
          category.textContent = row.type;
          link.append(heading, category);
          list.append(link);
        }
        if (!matches.length) {
          const empty = document.createElement("p");
          empty.className = "no-result";
          empty.textContent = "該当する攻略情報が見つかりませんでした。";
          list.append(empty);
        }
        results.hidden = false;
        list.scrollTop = 0;
      }
      form.addEventListener("submit", event => { event.preventDefault(); search(); });
      shortcuts.addEventListener("click", event => {
        const button = event.target.closest("button[data-query]");
        if (!button) return;
        query.value = button.dataset.query;
        search();
      });
      close.addEventListener("click", () => { hide(); query.focus(); });
      for (const link of help.querySelectorAll("a")) link.hidden = true;
      shortcuts.hidden = false;
      query.disabled = false;
      form.querySelector("button").disabled = false;
      help.firstChild.nodeValue = "キャラ名・読み仮名・効果名から探せます。 ";
    })
    .catch(() => {
      form.hidden = true;
      help.firstChild.nodeValue = "検索データを読み込めませんでした。 ";
    });
})();
