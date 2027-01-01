<nav class="bn"><a href="#rating">評価</a><a href="#grow">育成</a><a href="#weapon">武器</a><a href="#extra">追撃</a><a href="#guard">遮断</a><a href="#speed">速度</a><a href="#skillGuide">スキル</a><a href="#team">編成</a></nav>
<section class="bouquet" id="rating"><small>ミレスト評価　2027.01.01 ｜ Lv240以上・スキル最大</small>
<h2>多重バリアに止められるなら、味方の後に撃つ一手</h2>
<p>味方が大技を撃ったのに、多重バリアに防がれて敵のHPが減らない。そんな対戦が多いなら、冥ケルベロスを引く価値があります。<b>同じターンに仲間の攻撃が防がれた分も、敵ごとに20%を追撃に使えます。</b></p>
<p class="tip">たとえば仲間の攻撃を敵Aが5,000万、敵Bが1,000万防いだら、S2の追撃はAに1,000万、Bに200万が目安です。S2の最初の魔法攻撃がBに当たらなくても、Bは追撃の対象です。</p>
<p>隣の2人を先に動かし、自分は後から追撃する流れを作れます。S2の初回は、通常2ターン目です。1ターン目に使い切られた多重バリアの分は、追撃に入りません。逆に、相手がシールド中心だったり、自分がS2まで持たなかったりするなら、追撃目的の確保は見送ってもよいでしょう。</p>
<h3>どこで使う？</h3><dl>
<dt>◎ 対人戦</dt><dd>多重バリアを張る相手に。隣の主力を加速しつつ、物理攻撃が通りにくい相手に魔法で攻められます。</dd>
<dt>△ ギルドバトル</dt><dd>初戦に強い相手を任せる候補。連戦でHP1耐えを毎戦使える前提にはせず、次戦の耐久を確認しましょう。</dd>
<dt>△ メインクエスト・無窮の塔</dt><dd>先手を取りたい味方がいる場面や多重バリアが壁になる階で試す候補。本人が気絶すると、味方が稼いだそのターンの追撃機会を逃します。</dd>
<dt>― 属性の塔・ギルドレイド</dt><dd>出撃条件の合う塔での突破例とレイドのスコア比較は未確認。単体相手にS2の3体分の倍率は乗りません。</dd></dl></section>
<section class="bouquet" id="grow"><h2>1枚で使うなら、まず両隣を決める</h2>
<p>SR1枚でも開幕に隣の味方の攻撃力とスピードを各10%上げます。上昇量は隣の味方の能力で決まり、本人の攻撃力を育てる必要はありません。支援だけなら開幕で仕事ができます。</p>
<p>本人にも倒してほしいなら、進化で攻撃力とHPを伸ばす価値があります。HP1で耐えるのは1回。最大HPが高いほど復帰時の回復量も増えます。<b>進化だけで遮断率は上がりません。</b></p>
<details><summary>必要枚数を確認する（同名SRの累計）</summary>
<p>進化に使用した分と本体も含めます。別素材は含みません。</p><label>確保済みの枚数<input id="owned" type="number" inputmode="numeric" min="0" max="999" value="1"></label><output id="copies"></output></details></section>
<section class="bouquet" id="weapon"><small>専用武器　魔法のキャンディ</small><h2>手数ならSSR、耐えて撃ち返すならUR</h2>
<table><thead><tr><th>専用武器</th><th>S1の合計倍率<br>通常 → 強化</th><th>遮断<br>効果中 → 終了後</th></tr></thead><tbody>
<tr><td>なし</td><td>2,040 → 3,060%</td><td>30 → 20%</td></tr>
<tr><td>SSR <b>Lv1</b></td><td>3,400 → 5,100%</td><td>30 → 20%</td></tr>
<tr><td>UR <b>Lv2</b></td><td>3,400 → 5,100%</td><td>85 → 70%</td></tr>
<tr><td>LR <b>Lv3</b></td><td>3,400 → 5,100%</td><td>85 → 70%</td></tr></tbody></table>
<p>SSRでランダム6回から10回へ。全弾命中時の倍率は約1.67倍です。URで「優しい魔法」中に受ける攻撃ダメージは、遮断前の70%から15%へ。発動前はどの武器でも遮断はありません。</p>
<p>LRでは本人の命中率上昇が40から50ポイントに増えます。装備には本人LR＋5が必要です。ミスで困っていなければ、まずURで耐えられるかを見ましょう。</p>
<p>S2は全段階で1体あたり1,320% → 強化時1,980%。3体に当たると計3,960% → 5,940%です。追撃は別枠。倍率は攻撃力が同じ場合の比較で、装備の貫通や相手の防御で実ダメージは変わります。</p><details><summary>専用武器のパッシブ（武器Lv240）</summary><p>攻撃力／防御貫通／HPドレインの順です。</p><p>SSR　15%／6,000／13%<br>UR　16%／6,500／14%<br>LR　18%／7,000／15%</p></details></section>
<section class="bouquet" id="extra"><small>試算 01　ハデスの冥雷</small><h2>多重バリアが防いだ分を、いくら返せる？</h2>
<p>このターンの追撃判定までに、各敵の多重バリアが防いだ合計を入力。味方の分とS2本体の分を含め、前のターンの分は除きます。単位は万（2億なら20000）。該当なしは0です。</p>
<div class="fields">
<label>敵A（万）<input type="number" inputmode="numeric" min="0" max="99999999" id="d0" value="5000"></label>
<label>敵B（万）<input type="number" inputmode="numeric" min="0" max="99999999" id="d1" value="1000"></label>
<label>敵C（万）<input type="number" inputmode="numeric" min="0" max="99999999" id="d2" value="0"></label>
<label>敵D（万）<input type="number" inputmode="numeric" min="0" max="99999999" id="d3" value="0"></label>
<label>敵E（万）<input type="number" inputmode="numeric" min="0" max="99999999" id="d4" value="0"></label>
</div><output id="base"></output><p>各敵の無効化額×20%。残りの多重バリアを無視し、クリティカルは出ません。シールドで防がれる場合があります。遮断で追撃がさらに減るかは未確認です。</p></section>
<section class="bouquet" id="guard"><small>試算 02　世界一幸せな魔法</small><h2>同じ攻撃で、いくら受ける？</h2>
<div class="fields"><label>遮断前の被ダメージ（万）<input id="hit" type="number" inputmode="numeric" min="0" max="99999999" value="10000"></label><label>専用武器<select id="wp"><option>なし・SSR</option><option selected>UR・LR</option></select></label></div>
<output id="damage"></output><p>同じ一撃による被ダメージを3段階で比較します。HP1で耐える処理、回復や他の軽減は含みません。毒などの持続ダメージには使えません。</p></section>
<section class="bouquet" id="speed"><small>試算 03　お姉ちゃんと一緒！</small><h2>隣に置くと先手を取れる？</h2>
<div class="fields"><label>隣の味方の元速度<input id="ally" type="number" inputmode="numeric" min="1" max="99999" value="3004"></label><label>比較相手の最終速度<input id="rival" type="number" inputmode="numeric" min="1" max="99999" value="3304"></label></div>
<output id="order"></output><p>味方の増減前の値に10%を加え、小数はサイトの計算に合わせて切り捨てます。ゲーム内の丸めは未確認。同速では先手を断定できません。ほかの速度補正もある場合は<a href="https://memento.musoudc.com/speed-calc.html">スピード計算</a>へ。</p></section>
<h2 id="skillGuide">スキルの説明</h2>
