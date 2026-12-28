(() => {
  const list = document.querySelector("#targets tbody");
  const field = document.querySelector("#copies input"),
    buttons = [...document.querySelectorAll("#copies .tabs button")];
  let idx = 0;
  function draw() {
    let n = Number(list.rows[idx].cells[0].textContent.replace("枚", "")),
      t = list.rows[idx].cells[1].textContent;
    buttons.forEach((b, i) => b.setAttribute("aria-pressed", i === idx));
    document.querySelector("#copies output").textContent =
      !field.validity.valid || field.value === ""
        ? "整数で入力"
        : field.value >= n
          ? "達成済み"
          : "あと " + (n - field.value) + " 枚";
    Array.from(list.rows).forEach((r, i) =>
      r.classList.toggle("goal", i === idx),
    );
    document.querySelector("#result").innerHTML =
      "<strong>" +
      t +
      "　累計" +
      n +
      "枚</strong><br>" +
      [
        "主力を守るなら、S4のシールド量を専用武器の表で確認。",
        "ラミスもUR以上なら、2人に物魔防御貫通＋250・命中＋1.5％。",
        "守りが目的なら、先にUR武器の条件を確認しましょう。",
        "ラミスがLR以上なら、全キャラに物魔防御貫通＋250・命中＋1.5％。",
        "武器は別に強化が必要です。火力より守りを優先するならUR武器が目安です。",
      ][idx];
  }
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        idx = i;
        draw();
      }),
  );
  field.oninput = draw;
  draw();
})();
