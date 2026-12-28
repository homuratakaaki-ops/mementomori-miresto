// キャラ評価ページ共通：同名SRの累計枚数計算。
(() => {
  const root = document.querySelector("#copy-calculator");
  if (!root) return;
  const buttons = [...root.querySelectorAll(".tabs button")];
  const field = root.querySelector("input");
  const output = root.querySelector("output");
  let idx = 0;
  function draw() {
    const n = Number(buttons[idx].dataset.count), value = Number(field.value);
    buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === idx)));
    const invalid = !field.validity.valid || field.value === "" || !Number.isInteger(value) || value < 0 || value > 999;
    output.textContent = invalid ? "整数で入力" : value >= n ? "達成済み" : "あと " + (n - value) + " 枚";
  }
  buttons.forEach((b, i) => b.addEventListener("click", () => { idx = i; draw(); }));
  field.addEventListener("input", draw);
  draw();
})();
