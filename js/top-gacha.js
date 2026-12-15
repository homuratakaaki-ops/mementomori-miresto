(() => {
  "use strict";
  const group = document.querySelector(".gacha-details");
  const count = document.querySelector("#guidanceCount");
  if (!group || !count) return;
  // gacha-switch.js が既存の時刻・タブ復帰処理で付け外しする hidden に追従する。
  const update = () => {
    const total = group.querySelectorAll(".gacha-kind:not([hidden])").length;
    if (count.textContent !== String(total)) count.textContent = String(total);
    if (!total) group.open = false;
  };
  update();
  new MutationObserver(update).observe(group, { attributes: true, subtree: true, attributeFilter: ["hidden"] });
})();
