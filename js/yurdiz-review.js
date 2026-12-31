// S2発動前の絆を試算。本人のS2の回復は含めない。
(() => {
  const box = document.querySelector("#sim");
  const output = box.querySelector("output");
  const progress = box.querySelector("progress");
  const judge = box.querySelector("#judge");
  function countHeal() {
    const firstTurn = 3;
    const n = [...box.querySelectorAll("input:checked")]
      .reduce((total, input) => total + Number(input.value), firstTurn);
    progress.value = n;
    output.textContent = "S2の発動直前　" + n + " / 10　各＋" + (8 * n) + "%";
    judge.textContent = n === 10
      ? "攻撃前に10到達。1120%×4回で合計4480%です。"
      : n === 9
        ? "自己回復で10に届く可能性があります。同じS2に反映されるかは未確認です。"
        : "自己回復を含めても10に届きません。280%×4回で合計1120%です。";
  }
  box.addEventListener("change", countHeal);
  countHeal();
})();
