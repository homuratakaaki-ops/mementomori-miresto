// 数値欄は初回だけ全選択。2回目以降のタップでは桁を編集できる。
(() => {
  function editable(el) {
    return el instanceof HTMLInputElement && el.value !== "" && !el.value.includes(":") &&
      !el.disabled && !el.readOnly && !el.hasAttribute("data-no-auto-select") &&
      (el.type === "number" || (["text", "tel"].includes(el.type) &&
        ["numeric", "decimal"].includes(el.inputMode)));
  }

  // タッチ端末ではフォーカス後にブラウザがカーソルを置き直す。
  // 最初のクリックまでだけ選択を補い、入力や再タップを妨げない。
  let first = null;
  const reset = () => { first = null; };
  document.addEventListener("pointerdown", ({ target, pointerType }) => {
    reset();
    // 一部のタッチ環境では、全選択のままでは再タップしても選択が残る。
    if (pointerType === "touch" && target === document.activeElement &&
        editable(target) && target.selectionStart === 0 &&
        target.selectionEnd === target.value.length) {
      target.setSelectionRange(target.value.length, target.value.length);
    }
  }, true);
  document.addEventListener("pointercancel", reset, true);
  document.addEventListener("input", reset, true);
  document.addEventListener("blur", reset, true);
  document.addEventListener("focus", ({ target }) => {
    if (!editable(target)) return;
    first = target;
    target.select();
  }, true);
  document.addEventListener("click", ({ target }) => {
    if (target === first && target === document.activeElement && editable(target)) {
      target.select();
    }
    reset();
  }, true);
})();
