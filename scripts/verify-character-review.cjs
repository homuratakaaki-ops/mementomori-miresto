"use strict";
// 評価ページの本文・武器表・初期閉じの必要枚数計算と入力境界を検証する。
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const vm = require("node:vm");
const root = resolve(__dirname, "..");
const read = path => readFileSync(resolve(root, path), "utf8");
const logic = read("js/enuma-review.js");
const data = JSON.parse(read("data/mementomori-skills.json"));
const news = JSON.parse(read("data/news.json")).items;
// トップの更新枠は直近5件。過去の評価は正本のお知らせを検査する。
const configs = [
  ["enuma_elish", "enuma", [1, 8, 10, 14, 26], "10枚でUR＋、26枚でLR＋5"],
  ["shizu_snow", "shizu", [1, 4, 8, 20], "4枚と同属性素材でUR＋、20枚でLR＋5"],
  ["rivelia", "rivelia", [1, 10, 14, 26], "10枚でUR＋、26枚でLR＋5"],
  ["sivi", "sivi", [1, 4, 8, 20], "4枚でUR＋、8枚でLR、20枚でLR＋5"],
  ["cerberus", "cerberus", [1, 10, 14, 26], "10枚でUR＋、14枚でLR、26枚でLR＋5"],
  ["aa_dark", "aa", [1, 10, 14, 26], "10枚でUR＋、14枚でLR、26枚でLR＋5"],
  ["wheeler", "wheeler", [1, 4, 8, 20], "4枚でUR＋、8枚でLR、20枚でLR＋5"],
  ["sophia", "sophia", [1, 4, 8, 20], "4枚でUR＋、8枚でLR、20枚でLR＋5"],
  ["rea", "rea", [1, 4, 8, 20], "4枚でUR＋、8枚でLR、20枚でLR＋5"],
  ["yurdiz", "yurdiz", [1, 4, 8, 20], "4枚でUR＋、8枚でLR、20枚でLR＋5"],
  ["elfriede_superbia", "elfriede-superbia", [1, 10, 14, 26], "10枚でUR＋、14枚でLR、26枚でLR＋5"],
];
let count = 0;
for (const [id, key, expected, ranks] of configs) {
  const page = read("pages/characters/" + id + ".html");
  const copies = page.match(/<section class="box" id="copies">([\s\S]*?)<\/section>/)[1];
  const details = copies.match(/<details id="copy-calculator">([\s\S]*?)<\/details>/)[1];
  assert(copies.includes("1枚だけでも使える？"));
  assert(!copies.slice(0, copies.indexOf('<details id="copy-calculator">')).includes(ranks));
  assert(details.includes(ranks));
  assert(details.includes("必要枚数を確認する"));
  assert.deepEqual([...details.matchAll(/data-count="(\d+)"/g)].map(m => Number(m[1])), expected);
  assert.match(page, /data-prerendered/);
  assert(!page.includes("確認版（未公開）"));
  assert(!/<meta[^>]+name="robots"[^>]+noindex/.test(page));
  const weapon = page.match(/<section class="box" id="weapon">([\s\S]*?)<\/section>/)[1];
  for (const [i, rarity] of ["SSR", "UR", "LR"].entries()) {
    assert(weapon.includes(rarity + "<br><small>専用Lv" + (i+1) + "</small>"));
  }
  assert.match(read("assets/" + key + "-review.css"), /#weapon th small\s*\{\s*white-space:\s*nowrap\s*\}/);
  assert(page.includes("js/enuma-review.js?v="));
  assert(page.includes('id="skillList"') && page.includes('id="arcana"') && page.includes('id="matchups"'));
  const buttons = expected.map(n => ({
    dataset: { count: String(n) }, attrs: {},
    setAttribute(k, v) { this.attrs[k] = v; },
    addEventListener(k, f) { this[k] = f; }
  }));
  const field = { value: "0", validity: { valid: true }, addEventListener(k, f) { this[k] = f; } };
  const output = { textContent: "" };
  const mock = {
    querySelectorAll: () => buttons,
    querySelector: s => s === "input" ? field : s === "output" ? output : null
  };
  vm.runInNewContext(logic, { document: { querySelector: s => s === "#copy-calculator" ? mock : null } });
  for (const [i, n] of expected.entries()) {
    buttons[i].click();
    for (const [k, button] of buttons.entries()) assert.equal(button.attrs["aria-pressed"], String(k === i));
    for (const [value, validity] of [
      ["0",true],["1",true],["4",true],["8",true],["10",true],["14",true],["20",true],["26",true],
      ["999",true],["",true],["1.5",true],["-1",true],["1000",true],["1",false]
    ]) {
      field.value = value; field.validity.valid = validity; field.input();
      const v = Number(value);
      const wanted = !validity || value === "" || !Number.isInteger(v) || v < 0 || v > 999 ? "整数で入力" : v >= n ? "達成済み" : "あと " + (n - v) + " 枚";
      assert.equal(output.textContent, wanted, id + " " + n + " " + value);
      count++;
    }
  }
  console.log(id + "：評価・専用Lv・初期閉じ・枚数計算 " + expected.length * 14 + "件 PASS");
}
const shizu = data.characters.find(c => c.id === "shizu_snow");
assert.equal(shizu.availability, "PU・運命");
assert.equal(shizu.showWeaponPassive, true);
assert.equal(data.skills.find(s => s.id === "shizu_snow-s4").subCategory, "カウンタ / 被ダメージ増加");
assert.match(read("pages/characters/shizu_snow.html"), /入手 PU・運命/);
assert.match(read("pages/characters/shizu_snow.html"), /専用武器：白雪一点花/);
assert(news.some(item => item.text.includes("［雪花の誓い］シズの評価と育成目安を追加")));
const rivelia = data.characters.find(c => c.id === "rivelia");
assert.equal(rivelia.pickupHistory[0].endDate, "2026-01-15");
assert.equal(rivelia.availability, "PU・運命");
assert.equal(rivelia.showWeaponPassive, true);
const riveliaPage = read("pages/characters/rivelia.html");
assert.match(riveliaPage, /専用武器：モチモチ/);
assert.match(riveliaPage, /S3はシールドより先に発動する仕様/);
assert.match(riveliaPage, /黄昏フォルティナの献身は本人の行動開始時から/);
assert.match(riveliaPage, /付与判定後、砂塵が付いている敵のHP割合が70%以上なら/);
assert.match(riveliaPage, /追加分は弱体効果の命中判定なし・残りターンは延びない/);
assert.match(riveliaPage, /砂塵4スタックの生存敵がいれば/);
assert(!riveliaPage.includes("開幕の命中保証"));
assert(!riveliaPage.includes("進化でスキル自体が変わるわけではありません。"));
assert(news.some(item => item.text.includes("リヴェリアの評価と育成目安を追加")));
const rv = [1, 2].map(n => data.skills.find(s => s.id === "rivelia-s" + n).damage);
const totals = ["baseTotal", "exclusiveLv1Total", "exclusiveLv2Total", "exclusiveLv3Total"].map(k => rv[0][k] + rv[1][k]);
assert.deepEqual(totals, [5950, 7390, 7390, 7740]);
assert.equal(((totals[1]/totals[0]-1)*100).toFixed(1), "24.2");
assert.equal(((totals[3]/totals[2]-1)*100).toFixed(1), "4.7");
const sivi = data.characters.find(c => c.id === "sivi");
const siviPage = read("pages/characters/sivi.html");
const siviHistory = [
  ["2023-05-15","16:30","2023-05-31","PU"],
  ["2023-11-08","14:30","2023-11-22","復刻"],
  ["2024-05-08","14:30","2024-05-23","復刻"],
  ["2024-11-08","14:30","2024-11-29","星の導き"],
  ["2025-04-15","14:30","2025-05-07","星の導き"],
  ["2025-10-16","16:30","2025-11-06","星の導き"],
  ["2026-05-28","16:30","2026-06-23","星の導き"],
  ["2026-12-21","14:30","2027-01-14","星の導き"]
];
assert.equal(sivi.pickupCount, 8);
assert.deepEqual(sivi.pickupHistory.map(h => [h.date,h.startTime,h.endDate,h.kind]), siviHistory);
assert.deepEqual(sivi.pickupHistory.map(h => h.round), [1,2,3,4,5,6,7,8]);
assert(sivi.pickupHistory.every(h => h.endTime === "14:29"));
const gacha = require("../js/gacha-status.js");
assert.equal(gacha.gachaStatus(sivi, "2027-01-14T14:29").state, "ongoing");
assert.equal(gacha.gachaStatus(sivi, "2027-01-14T14:30").state, "waiting");
assert.equal(sivi.availability, "星の導き");
assert.equal(sivi.showWeaponPassive, true);
assert.match(siviPage, /専用武器：ソールブリンガー/);
assert.match(siviPage, /シヴィを除く4体の中で遅い2体/);
assert.match(siviPage, /フローレンス（3022）やコルディ（3562）/);
assert.match(siviPage, /隣のタンクの被弾は主力の回数には入りません/);
assert.match(siviPage, /同じキャラの同じバフは新しい効果に上書き/);
assert.match(siviPage, /ゲーム画面未確認/);
assert.match(read("assets/sivi-review.css"), /body\[data-character-id="sivi"\] #weapon th:first-child\{width:5\.8em\}/);
assert.match(siviPage, /2024年11月14日/);
assert.match(siviPage, /2025年6月29日/);
assert.match(siviPage, /コルウスの吐息の効果/);
assert(news.some(item => item.text.includes("シヴィの評価と育成目安を追加")));
const sv = [1,2].map(n => data.skills.find(s => s.id === "sivi-s"+n).damage);
assert.deepEqual(["baseTotal","exclusiveLv1Total","exclusiveLv2Total","exclusiveLv3Total"].map(k => sv[0][k]+sv[1][k]), [2570,2760,2760,3290]);
assert.deepEqual([25,45,60,70,75].map((x,i)=>((100+[30,54,72,84,90][i])/(100+x)*100-100).toFixed(1)),["4.0","6.2","7.5","8.2","8.6"]);

const cerb = data.characters.find(c => c.id === "cerberus");
const cerbPage = read("pages/characters/cerberus.html");
assert.equal(cerb.pickupCount, 9);
assert.deepEqual(cerb.pickupHistory.map(h => h.round), [1,2,3,4,5,6,7,8,9]);
assert.deepEqual(cerb.pickupHistory.map(h => h.endDate), ["2023-01-31","2023-05-22","2023-12-07","2024-03-29","2024-09-06","2025-05-07","2025-11-06","2026-06-23","2027-01-14"]);
assert.equal(cerb.pickupHistory[0].startTime, undefined);
assert.equal(gacha.gachaStatus(cerb, "2027-01-14T14:29").state, "ongoing");
assert.equal(gacha.gachaStatus(cerb, "2027-01-14T14:30").state, "waiting");
assert.equal(cerb.availability, "星の導き");
assert.equal(cerb.showWeaponPassive, true);
assert.match(cerbPage, /専用武器：トールハンマー/);
assert.match(cerbPage, /自身より腕力が低い敵の物理防御力を下げる6連撃/);
assert.match(cerbPage, /［二人だけの宝物］フェンリル/);
assert.match(cerbPage, /記憶が15たまった後のS2で、隣の味方のスキルCTも短縮/);
assert(!cerbPage.includes("黄昏フェンリル"));
assert(!cerbPage.includes("正本と一致しています。"));
assert.match(cerbPage, /1ターン目に弱体を受けると、2ターン目は解除だけで無効は付かない/);
assert.equal(data.skills.find(s=>s.id==="cerberus-s3").flow[0].mode, "conditional");
assert.match(read("assets/cerberus-review.css"), /\.compact thead th:not\(:first-child\)\{text-align:right\}/);
assert(news.some(item => item.text.includes("ケルベロスの評価と育成目安を追加")));
const cv=[1,2].map(n=>data.skills.find(s=>s.id==="cerberus-s"+n).damage);
assert.deepEqual(["baseTotal","exclusiveLv1Total","exclusiveLv2Total","exclusiveLv3Total"].map(k=>cv[0][k]+cv[1][k]),[5520,5520,5520,5520]);
assert.equal(Math.round(3363*1.2),4036);
assert.equal(((2.6/2.3-1)*100).toFixed(1),"13.0");
const aa = data.characters.find(c => c.id === "aa_dark");
const aaPage = read("pages/characters/aa_dark.html");
assert.equal(aa.pickupCount, 9);
assert.deepEqual(aa.pickupHistory.map(h => [h.round,h.endDate]), [[1,"2023-02-28"],[2,"2023-06-21"],[3,"2024-01-09"],[4,"2024-06-28"],[5,"2024-12-20"],[6,"2025-05-07"],[7,"2025-11-06"],[8,"2026-06-23"],[9,"2027-01-14"]]);
assert.equal(gacha.gachaStatus(aa, "2027-01-14T14:29").state, "ongoing");
assert.equal(gacha.gachaStatus(aa, "2027-01-14T14:30").state, "waiting");
assert.match(aaPage, /魔力420％から890％（LR武器なら450％から980％）/);
assert.match(aaPage, /URの命中率40％増加は強化前からある効果/);
assert.match(aaPage, /勝利例が報告されています/);
assert.match(aaPage, /遮断は毒などの持続ダメージには効きません。<a href="https:\/\/mementomori\.zendesk\.com\/hc\/ja\/articles\/46414238259097"/);
assert.match(aaPage, /パラデアの専用武器URが必要/);
assert.equal(data.skills.find(s=>s.id==="aa_dark-s1").plainSummary,"攻撃力参照の4連撃。");
assert.match(data.skills.find(s=>s.id==="aa_dark-s3").compareMemo,/元の攻撃力100％の攻撃が残るかは未確認/);
assert.match(read("pages/status/normal-attack-enhancement.html"), /元の攻撃力100％の攻撃が残るかは未確認/);
const aaS2 = data.skills.find(s=>s.id==="aa_dark-s2").damage;
assert.deepEqual([aaS2.baseTotal,aaS2.exclusiveLv1Total,aaS2.exclusiveLv2Total,aaS2.exclusiveLv3Total],[3560,3560,3560,3920]);
assert.equal((.4/.15).toFixed(2),"2.67");
assert.equal(((980/890-1)*100).toFixed(1),"10.1");
assert(news.some(item => item.text.includes("A.A.（冥）の評価と育成目安を追加")));

const wheeler = data.characters.find(c => c.id === "wheeler");
const wheelerPage = read("pages/characters/wheeler.html");
assert.equal(wheeler.showWeaponPassive, true);
assert.equal(wheeler.pickupCount, 9);
assert.deepEqual(wheeler.pickupHistory.map(h=>[h.round,h.date,h.startTime,h.endDate,h.endTime,h.kind]),[
  [1,"2023-03-16","17:30","2023-03-31","14:29","PU"],
  [2,"2023-06-21","14:30","2023-07-07","14:29","復刻"],
  [3,"2024-01-15","16:30","2024-01-29","14:29","復刻"],
  [4,"2024-06-07","14:30","2024-06-28","14:29","星の導き"],
  [5,"2024-11-29","16:30","2024-12-20","14:29","星の導き"],
  [6,"2025-04-15","14:30","2025-05-07","14:29","星の導き"],
  [7,"2025-10-16","16:30","2025-11-06","14:29","星の導き"],
  [8,"2026-05-28","16:30","2026-06-23","14:29","星の導き"],
  [9,"2026-12-21","14:30","2027-01-14","14:29","星の導き"]
]);
assert.match(wheelerPage, /専用武器：おさかなさん/);
assert.match(wheelerPage, /装備なしのLRどうしなら、ウィーラより魔力が低いのは125人中27人で、全員がウォーリアかスナイパーです。同じ条件でソーサラーには勝てません。/);
assert.match(wheelerPage, /UR＋<\/th><td>約50.1万<\/td>/);
assert.match(wheelerPage, /本人以外の味方4体が生存していれば15％増加。/);
assert.match(wheelerPage, /ウィーラは味方を直接守る効果を持たないため、別の保護役と組ませます。/);
assert.match(read("assets/wheeler-review.css"), /#weapon \.passive th:first-child\{width:6\.4em\}/);
const ws = [1,2].map(n=>data.skills.find(s=>s.id==="wheeler-s"+n).damage);
const wt = ["baseTotal","exclusiveLv1Total","exclusiveLv2Total","exclusiveLv3Total"].map(k=>ws[0][k]+ws[1][k]);
assert.deepEqual(wt,[2810,3240,3440,3600]);
assert.equal(((1920/1720-1)*100).toFixed(1),"11.6");
assert.equal(((1680/1520-1)*100).toFixed(1),"10.5");
assert.equal(((3600/3440-1)*100).toFixed(1),"4.7");
assert(news.some(item=>item.text.includes("ウィーラの評価と育成目安を追加")));
const sophia = data.characters.find(c => c.id === "sophia");
assert.equal(sophia.pickupCount, 9);
assert.deepEqual(sophia.pickupHistory.map(h=>h.round),[1,2,3,4,5,6,7,8,9]);
const sophiaPage = read("pages/characters/sophia.html");
assert.match(sophiaPage,/専用武器：紅潔の細剣/);
const ss = [1,2].map(n=>data.skills.find(s=>s.id==="sophia-s"+n).damage);
assert.deepEqual(["baseTotal","exclusiveLv1Total","exclusiveLv2Total","exclusiveLv3Total"].map(k=>ss[0][k]+ss[1][k]),[4770,4770,4770,5130]);
assert.equal(4770*1.3,6201);assert.equal(5130*1.3,6669);
assert.equal((2520*1.3*.35).toFixed(1),"1146.6");assert.equal((2880*1.3*.35).toFixed(1),"1310.4");
assert(news.some(item=>item.text.includes("ソフィアの評価と育成目安を追加") && item.url==="pages/characters/sophia.html"));
for (const expected of [
  "カウンタ役は挑発も持つ","被ダメージ減少も付く","の『結界』で受けるダメージを減らす考察",
  "アイリーンの対象は自身以外で最もスピードが低い味方、天ロザリーは隣の味方です。",
  "無理に引かなくてよいとする意見もありました。","しかし当時の環境の主力としては",
  "S2の回復量<br>（攻撃力比）","働くのは1ターン目と、2ターン目に自分が行動を終えるまで。次は5ターン目が目安です。",
  "挑発には引き付けられない。","ただし回復は、攻撃後に自身のHPが60%未満のときだけ。通常は2・6・10ターン目が目安。",
  "最後の攻撃後に自身のHPを判定するため","味方の弱体は短縮も解除もできません。"
]) assert(sophiaPage.includes(expected),expected);
assert.match(sophiaPage,/assets\/character-page\.css\?v=/);
assert.match(read("assets/character-page.css"),/@import[^;]*attribute-palette\.css/);
console.log("合計 " + count + "件＋構造・生成データ・お知らせ PASS");

const rea=data.characters.find(c=>c.id==="rea");
assert.equal(rea.pickupCount,9);
assert.deepEqual(rea.pickupHistory.map(h=>h.round),[1,2,3,4,5,6,7,8,9]);
const r1=data.skills.find(s=>s.id==="rea-s1"),r2=data.skills.find(s=>s.id==="rea-s2");
assert.equal(r1.damage.conditionMaxTotal,(700+900)*2);
assert.deepEqual([r2.damage.baseTotal,r2.damage.exclusiveLv1Total,r2.damage.exclusiveLv2Total,r2.damage.exclusiveLv3Total],[800,800,800,800]);
assert.equal((1800/1600-1)*100,12.5);
const reaPage=read("pages/characters/rea.html");
assert.match(reaPage,/専用武器：シリアルナイフ/);
assert.match(reaPage,/レアがアイリーン以外で最も遅い味方の場合のみ/);
assert.equal((reaPage.match(/www.youtube.com\/watch\?v=/g)||[]).length,22);
assert.match(reaPage,/は3ターンの弱体効果無効を開幕から繰り返し付けるため、気絶も回避率減少もほぼ通りません。/);
assert.match(reaPage,/当時の実戦は現在と条件が違う場合があり、環境の変化だけが理由とは言い切れません。/);
assert.match(reaPage,/ミミ<\/a>の共鳴（対象は防御力が最も高い敵と最も低い敵）などが候補。/);
assert.match(reaPage,/2回目以降の開催履歴の公式告知原文、/);
assert.match(rea.pickupHistory[0].endTimeSource,/https:\/\/boi\.jp\/news\/230331o\.html/);
assert(news.some(item=>item.text.includes("レアの評価と育成目安を追加")&&item.url==="pages/characters/rea.html"));
console.log("レア：開催履歴・武器倍率・相性・動画・更新情報 PASS");
const elfPage = read("pages/characters/elfriede_superbia.html");
const elf = data.characters.find(c => c.id === "elfriede_superbia");
assert.equal(elf.showWeaponPassive,true);
assert.equal(elf.pickupHistory[0].endDate,"2026-11-30");
assert.equal(elf.pickupHistory[0].endTime,"14:29");
assert.match(elfPage,/専用武器：運命の槍/);
const ed1 = data.skills.find(s => s.id === "elfriede_superbia-s1").damage;
const ed2 = data.skills.find(s => s.id === "elfriede_superbia-s2").damage;
assert.deepEqual([ed1.baseTotal,ed1.exclusiveLv1Total,ed1.conditionMaxTotal,ed2.baseTotal,ed2.conditionMaxTotal],[1360,2040,2040,2900,4350]);
const elfRows = [...elfPage.match(/<table class="damage" id="damage-table">([\s\S]*?)<\/table>/)[1].matchAll(/<td>([\d,]+)％<\/td>/g)].map(m=>Number(m[1].replaceAll(",","")));
assert.deepEqual(elfRows,[2040,3060,3060,3060].flatMap((m,i)=>[m,4350,4500].map(n=>Math.round(n*(i<2?1.2:1.5)))));
assert.match(elfPage,/与ダメージ増加が2％→5％/);
assert.match(elfPage,/武器なしなら1スタックにつき与ダメージ2％、最大20％/);
assert.match(elfPage,/6ターン目までに4回以上50％以上/);
assert.match(elfPage,/ヴェナティキの回生/);
assert.match(elfPage,/ボーテスの贖罪/);
console.log("冥エルフリンデ：枚数・武器・倍率・開催履歴・スタック・アルカナ PASS");
// 第1稿の独立検収：指定文・リンク・幅の再発防止。
for (const phrase of [
  "弱体や行動阻害を受けやすい相手には、レアリティRのアイリスが候補。攻撃力が最も高い味方に多重バリアを付け、残っている間は弱体効果無効にします。冥エルフリンデを守るには、攻撃力を味方の中で最も高くします。",
  "ミラ</a>は味方全体に再生と最大HP増加、",
  "イディーネ</a>は専用SSR以上で味方全体に再生、",
  "フィアー</a>は隣に置いた味方の最大HPを増やします。",
  "エレイン</a>の回復はHP30％以下になった後なので、50％を保つより立て直す役です。",
  "ルスティカのシールドは、本人以外でバフの数が最も多い味方に付きます。",
  "ルスティカやフィアーで無窮の塔を進めている人には有力候補",
  "約11.05億（記事の表記は約11億）という計算例です。"
]) assert(elfPage.includes(phrase),phrase);
assert(!elfPage.includes("弱体効果耐性・無効が問題になる相手との戦いではRアイリス"));
assert.match(elfPage, /<table class="compact" id="s1-target-count">/);
assert.match(read("assets/elfriede-superbia-review.css"), /#s1-target-count th:first-child\{width:7\.6em\}/);
console.log("冥エルフリンデ：第1稿検収の指定6件 PASS");

const yurdizPage = read("pages/characters/yurdiz.html");
const yurdizDamage = data.skills.find(s => s.id === "yurdiz-s2").damage;
assert.equal(yurdizDamage.baseTotal, 280 * 4);
assert.equal(yurdizDamage.conditionMaxTotal, 1120 * 4);
assert(yurdizDamage.conditionMaxNote.includes("攻撃前"));
assert(data.characters.find(c => c.id === "yurdiz").pickupHistory.some(h =>
  h.round === 2 && h.date === "2026-03-09" && h.endDate === "2026-03-24"));
for (const phrase of [
  "フィアーには防御強化を目当てに組みましょう。",
  "フィアーやコルディを長く生かし、次のスキルまでつなぐ編成に。",
  "敵の攻撃役への新しい強化も70%で妨げられます（耐性で変動）。",
  "満HPや不治でも増えたとの検証報告があります。再生は対象外です。",
  "js/yurdiz-review.js?v="
]) assert(yurdizPage.includes(phrase), phrase);
const bondNote = "満HPや不治でも『狼と人の絆』が増えたとの検証報告がある。";
assert.equal(yurdizPage.split(bondNote).length - 1, 17);
const bondPairs = [...yurdizPage.matchAll(/id="(pair-([a-z0-9_]+)-[1-4]-yurdiz-4)"/g)];
assert.equal(bondPairs.length, 17);
for (const [, key, id] of bondPairs) {
  const partner = data.characters.find(c => c.id === id);
  for (const html of [yurdizPage, read("pages/characters/" + (partner.pageSlug || id) + ".html")]) {
    const card = html.split('id="' + key + '"')[1]?.split("</details>")[0];
    assert(card?.includes(bondNote), key);
  }
}
console.log("ユルディズ：絆・専用武器・条件倍率・開催・相性の注意文 PASS");
