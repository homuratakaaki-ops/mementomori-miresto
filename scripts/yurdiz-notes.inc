<section class="box" id="arcana-fold"><h2>カシオペイアの同盟</h2><p>構成キャラはユルディズとミフリ。SR・URでは2人だけ、2人ともLRになると全キャラに効果が付きます。LR＋5で2人の進化上限が＋1になります。</p>
<details><summary>SRからLR＋10までの効果を見る</summary><table><thead><tr><th scope="col">2人の段階</th><th scope="col">対象</th><th scope="col">魔法クリダメ緩和</th><th scope="col">クリティカル耐性</th></tr></thead><tbody><tr><th scope="row">SR</th><td>2人</td><td>＋5%</td><td>—</td></tr><tr><th scope="row">UR</th><td>2人</td><td>＋10%</td><td>Lv×70</td></tr><tr><th scope="row">LR</th><td>全キャラ</td><td>＋10%</td><td>Lv×70</td></tr><tr><th scope="row">LR＋5</th><td>全キャラ</td><td>＋10%</td><td>Lv×70</td></tr><tr><th scope="row">LR＋6</th><td>全キャラ</td><td>＋10.5%</td><td>Lv×75</td></tr><tr><th scope="row">LR＋7</th><td>全キャラ</td><td>＋11%</td><td>Lv×80</td></tr><tr><th scope="row">LR＋8</th><td>全キャラ</td><td>＋11.5%</td><td>Lv×85</td></tr><tr><th scope="row">LR＋9</th><td>全キャラ</td><td>＋12%</td><td>Lv×90</td></tr><tr><th scope="row">LR＋10</th><td>全キャラ</td><td>＋12.5%</td><td>Lv×95</td></tr></tbody></table></details></section>
<section class="box" id="test"><div class="k">検証　／　狼と人の絆</div><h2>2ターン目の「星狼の爪撃」に間に合う？</h2>
<p>ユルディズだけなら、1ターン目にS1で1回、2ターン目にS2で1回回復します。最初のS2で最大倍率を狙うには、先に動く味方の回復が必要です。</p>
<table><thead><tr><th>絆の数</th><th>攻撃力・命中率</th><th>S2の倍率合計</th></tr></thead><tbody><tr><td>1</td><td>各＋8%</td><td>1120%</td></tr><tr><td>5</td><td>各＋40%</td><td>1120%</td></tr><tr><td>9</td><td>各＋72%</td><td>1120%</td></tr><tr><td>10</td><td>各＋80%</td><td>4480%</td></tr></tbody></table>
<p class="hint">倍率合計は4発分。攻撃力アップや敵の防御を含まないため、実際のダメージとは異なります。</p>
<div id="sim"><b>味方の行動順を変えてみる</b><p>チェックした味方は2ターン目にユルディズより先に行動します。外すとその味方は後から動きます。</p>
<label><input checked="" type="checkbox" value="3"/> イディーネ　回復3回（3261）</label>
<label><input checked="" type="checkbox" value="3"/> コベル　回復3回（3179）</label>
<label><input checked="" type="checkbox" value="1"/> ミラ　回復1回（3158）</label>
<output aria-live="polite"></output><progress max="10" value="10"></progress><p id="judge"></p>
<p>かっこ内は素のスピード。ユルディズは3146。残る1人は回復なしとします。</p></div>
<p>1ターン目は本人・コベル・ミラで計3回。イディーネのS1は再生なので数えません。2ターン目に3人が先に動くと、3＋3＋1回を追加して計10回です。</p>
<p class="hint">全員が行動でき、3回連続の回復を3回と数えた場合の試算です。本人のS2による自己回復は除外。9から10になった直後の攻撃で強化されるかは未確認です。</p>
<details><summary>満HP・不治・再生でも絆は増える？</summary>
<p>条件はアクティブスキルのHP回復効果が発動すること。ワーズさんの検証では、満HPや不治で実際のHPが増えない場合にも絆が増えています。</p><p>通常攻撃強化に含まれる回復は対象。再生、パッシブによる回復、HPドレイン、復活は対象外です。一度に複数人を回復した際に人数分増えるかは未確認です。</p></details>
<details><summary>防御と絆が別の味方に付く例</summary><p>戦闘開始時はコルディの攻撃力が最も高く、戦闘中にフィアーが強化されて逆転したとします。開幕の防御強化はコルディに残り、次の回復で絆を受け取るのはフィアーです。すでにコルディが得た絆が移動するわけではありません。</p><p>絆は解除・奪取されませんが、受け取った味方が戦闘不能になると消えます。ユルディズ自身が倒れると新たな付与も止まるとの報告があります。</p></details></section>
<section class="box" id="team"><h2>相性の良いキャラ・編成</h2>
<h3>コルディやフィアーが先に倒れるとき</h3><p>守りたい1人を攻撃力トップに調整し、専用URと主力の防具を確認します。物理の連撃に耐えて反撃できるなら好相性。魔法攻撃で負ける場合は魔法防御やシールドも検討しましょう。フィアーのS2は、受けたダメージの合計を元にする直接攻撃です。絆の攻撃力アップで伸びるのは主にS1なので、フィアーには防御強化を目当てに組みましょう。</p>
<h3>回避されて攻撃が当たらないとき</h3><p>コベルやイディーネを主力より先に動かし、絆の命中率アップを活かします。10まで待つ必要はなく、5でも命中率は＋40%。主力が攻撃する時点の数が大切です。</p>
<h3>全員が倒れて主力だけ残るとき</h3><p>ユルディズの防御強化は自身と味方1人まで。回復やスキルの再使用を助ける味方が倒れるなら、全体の耐久を支えるミラを試し、主力が何回動けたかを比べましょう。</p>
<a class="link" href="#matchups">スキル別の相性を見る ↑</a></section>
<section class="box"><h2>初登場から復刻まで、評価が分かれた理由</h2>
<p>2025年8月の登場時から注目されたのは、翠の主力を1枚で守れる点。実戦では、同じ専用URでも主力の防具次第で耐えられる攻撃に差が出ました。</p>
<p>2026年の復刻時には、塔で主力を守りたい人と、メインクエストで味方全員を残したい人で、ミラとの優先順位が分かれました。直近の敗戦を見返して、最初に倒れたのが主力か支援役かを確認すると選びやすくなります。</p></section>
<section class="box"><h2>目的別の参考動画・資料</h2>
<a class="link" href="https://www.youtube.com/watch?v=qYWYPmLFiDc" rel="noopener" target="_blank">防具による耐久の違い｜あんだぁそん ↗</a>
<a class="link" href="https://www.youtube.com/watch?v=JqDqsxBWLFQ" rel="noopener" target="_blank">コルディの保護とクエスト攻略｜えんじゃく ↗</a>
<a class="link" href="https://note.com/wazu_019/n/n594c586d6571" rel="noopener" target="_blank">回復の発動条件と絆の検証｜ワーズ ↗</a>
<a class="link" href="https://ichigogames.net/mementomori/video-guides/001/" rel="noopener" target="_blank">無窮の塔・フィアー編成の例｜ichigo Games ↗</a>
<details><summary>開催情報・スキルの資料と更新履歴</summary>
<a class="link" href="https://boi.jp/250814o2/" rel="noopener" target="_blank">BOI 初登場のお知らせ ↗</a>
<a class="link" href="https://gamebiz.jp/news/410780" rel="noopener" target="_blank">初回の開始時刻｜gamebiz ↗</a>
<a class="link" href="https://x.com/mementomori_boi/status/2030116434995773847" rel="noopener" target="_blank">公式X 3月の復刻予告 ↗</a>
<a class="link" href="https://x.com/mementomori_boi/status/2094327624952844676" rel="noopener" target="_blank">公式X 8月の復刻 ↗</a>
<a class="link" href="https://github.com/moonheart/mementomori-masterbook/tree/01fa52b" rel="noopener" target="_blank">有志公開のゲームデータの写し（非公式）↗</a>
<p>2026年12月31日　評価、育成、絆の試算、開催履歴を整理。S2強化時の倍率を4回分で表記。</p></details></section>
