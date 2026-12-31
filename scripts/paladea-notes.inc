<section class="box" id="arcana-fold"><h2>ムスカの解放</h2><p>パラデアとルナリンドのアルカナです。下表はサイト収録値と有志公開データを照合した参考値で、効果対象はゲーム画面での確認待ちです。</p>
<details><summary>進化段階ごとの技力・弱体効果命中</summary>
<table><thead><tr><th scope="col">2人の段階</th><th scope="col">対象</th><th scope="col">技力</th><th scope="col">弱体効果命中</th></tr></thead><tbody><tr><td>SR</td><td>構成2人</td><td>Lv×20</td><td>—</td></tr><tr><td>UR</td><td>構成2人</td><td>Lv×40</td><td>＋1.5%</td></tr><tr><td>LR</td><td>全キャラ</td><td>Lv×40</td><td>＋1.5%</td></tr><tr><td>LR＋5</td><td>全キャラ</td><td>Lv×40</td><td>＋1.5%</td></tr><tr><td>LR＋6</td><td>全キャラ</td><td>Lv×41</td><td>＋1.6%</td></tr><tr><td>LR＋7</td><td>全キャラ</td><td>Lv×42</td><td>＋1.7%</td></tr><tr><td>LR＋8</td><td>全キャラ</td><td>Lv×43</td><td>＋1.8%</td></tr><tr><td>LR＋9</td><td>全キャラ</td><td>Lv×44</td><td>＋1.9%</td></tr></tbody></table>
<p>LR＋5では、別に構成2人の進化上限が＋1になります。LR＋10は有志データ上で技力Lv×45・弱体効果命中＋2.0%。ゲーム画面で未確認のため、参考情報として分けています。</p></details></section>
<section class="box" id="test"><div class="k">正義の魔女　／　20スタック</div><h2>ブラックバレット発動確率計算機</h2>
<p>パラデアがS2を使う直前までに、あと何回クリティカルが必要？　編成例を選ぶと、味方の手数や命中率を変えて比較できます。</p>
<div id="bb">
<div aria-label="編成例" class="options"><button type="button">41回</button><button type="button">29回</button><button type="button">23回</button><button type="button">19回</button></div>
<div aria-live="polite" class="hero"><div>S2発動時に20スタックに届く確率</div><output id="chance">—</output><div id="bar"><i></i></div><div id="status"></div></div>
<p id="tip"></p>
<div class="controls"><label>開始スタック<input id="start" inputmode="numeric" max="20" min="0" type="number" value="0"/></label>
<label>命中率（%）<input id="hit" inputmode="decimal" max="100" min="0" step="0.1" type="number" value="100"/></label>
<label>クリ率（%）<input id="crit" inputmode="decimal" max="100" min="0" step="0.1" type="number" value="60"/></label></div>
<p class="tiny">開始スタックは攻撃を数え始める時点の値です。上の命中率・クリ率を変えると、対応する列を全員分更新します。</p>
<div class="line titles"><span>攻撃するキャラ</span><span>回数</span><span>命中%</span><span>クリ%</span></div>
<div id="players"></div>
<div class="foot"><button id="reset" type="button">初期値に戻す</button><span id="avg"></span></div>
<p class="tiny">回数は各0〜100回、確率は0〜100%。クリ率は命中したときの実効クリティカル率です。編成例を選び直すと個別設定を上の共通値に戻します。</p>
</div>
<h3>まず「41回」と「29回」を押し比べる</h3>
<p>全弾命中、クリティカル率60%なら、41回で約94.7%、29回で約21.5%。29回の期待値は17.4回で、発動に必要な20回に届きません。ここに5発増やして34回にすると、約62.7%まで上がります。</p>
<details><summary>攻撃回数の数え方・編成例の前提</summary>
<p>1ターン目の全員の攻撃と、2ターン目にパラデアより先に動く味方の攻撃を足します。判定後に撃つパラデアのS2は含めません。敵5人への攻撃は5回、1人への10連撃は10回です。</p>
<p>41回の例では、ルナリンド（素のスピード3304）がパラデア（3065）より先に動き、S1とS2で5＋5回。ほかは1ターン目の分だけです。順番が逆なら、ルナリンドを5回に変えてみましょう。</p>
<p>敵が5体残り、必要な専用武器を装備し、行動を妨げられない場合の例です。パラデアは専用SSR未満なら4回、冥ケルベロスは武器なしなら6回に調整。エレインは専用SSR未満なら3回、冥エルフリンデは2回です。</p><p>神呪イリアは10連撃のあと、相手を倒せなければ追加で1回攻撃します。例では10回だけを数えているので、追加分も入れるなら11回にしてください。</p><p>敵が途中で倒れたら、実際に攻撃できる回数まで減らしてください。</p></details>
<details><summary>計算方法と実戦でずれる理由</summary>
<p>各攻撃で「命中率×命中時のクリティカル率」を1スタック増える確率とし、各回を独立に計算します。開始分を含めて20以上に届く確率を表示。期待回数は上限を適用する前の新規クリティカル数です。</p>
<p>本人のクリティカル率は1スタックで＋2%、10で＋20%、20で＋40%。計算では途中の変動を追わず、入力した実効値を固定します。耐性低下やバフ、敵ごとの回避差は自動反映しません。バリアで防がれたクリティカルが数えられるかも未確認です。</p>
<p>パラデアが生き残りS2を使える前提です。発動後の4発の命中や、バフ解除の成否は別判定です。</p></details></section>
<section class="box" id="team"><h2>冥の人数と行動順で変わる編成</h2>
<h3>冥3人なら、本人にもバリアを張り直しやすい</h3><p>パラデア、ネブラ、冥ケルベロスの3人に、別属性の味方を2人加える例です。開幕は専用URで計7層。追加バリアの候補がちょうど3人なので、本人の攻撃力が3人の中で一番低くても対象に入ります。</p>
<h3>冥5人なら、開幕は合計11層</h3><p>本人3層と、ほかの4人に各2層です。追加分は攻撃力上位3人まで。パラデアが4位以下なら、本人の開幕3層がなくなったあとに守りが薄くなります。</p>
<h3>2ターン目に間に合わせたいなら</h3><p>神呪イリアや冥ケルベロスの連撃、花束ナターシャの攻撃を活かします。パラデアを速くしすぎると、味方の2ターン目の攻撃を待てずに通常S2を撃つことも。反対に、遅くして倒されるなら生存を優先しましょう。</p>
<h3>敵が残り1人になったら</h3><p>S1は対象が1人に減り、1回の攻撃でクリティカル2回という条件を満たせません。S2は4連撃なので、敵1人でもバリアを追加する余地があります。</p>
<a class="link" href="#matchups">スキル別の相性に戻る ↑</a></section>
<section class="box"><h2>初登場時と今で、1枚の評価が違う理由</h2>
<p>2024年の登場時から2025年の復刻時には、冥の仲間をそろえ、本人も火力役として育てる費用が課題でした。2026年には、すでに冥の攻撃役がいるなら、専用URを持たせて開幕を守る役に絞る使い方も紹介されています。</p>
<p>一方で、天属性のA.A.とリリーを相手に連撃でバリアが尽き、パラデアを外してカーミラとネブラで相手の攻撃を弱めたという対戦報告もあります。2ターン目に動けない場合は、守りを増やす方法のほかに、相手の攻撃を弱める編成も候補です。</p></section>
<section class="box"><h2>目的別の参考動画・資料</h2>
<p class="hint">動画の評価は字幕・概要欄に基づく紹介です。画面上のスタック数や被ダメージの境界は未検証です。</p>
<a class="link" href="https://www.youtube.com/watch?v=l_neYAIiiYU" rel="noopener" target="_blank">開幕と追加バリアの違い｜おにへい ↗</a><a class="link" href="https://www.youtube.com/watch?v=BwtsvQKlIwc" rel="noopener" target="_blank">冥3人の混成と命中｜あんだぁそん ↗</a><a class="link" href="https://www.youtube.com/watch?v=XSwoUoK-MPk" rel="noopener" target="_blank">1枚で担う役割｜ichigo Games ↗</a><a class="link" href="https://www.youtube.com/watch?v=gWb73SNlkcQ" rel="noopener" target="_blank">パラデアを外す対戦例｜ぐりch ↗</a><a class="link" href="https://www.youtube.com/watch?v=S8iVvGDarek" rel="noopener" target="_blank">敵の残り人数と再付与｜へもchannel ↗</a>
<details><summary>初登場・復刻の評価とデータの出典</summary>
<a class="link" href="https://www.youtube.com/watch?v=7laRvIIHl-s" rel="noopener" target="_blank">初登場時の評価｜こまちんGames ↗</a>
<a class="link" href="https://www.youtube.com/watch?v=Zd4DGWx26BQ" rel="noopener" target="_blank">冥編成の育成コスト｜こまちんGames ↗</a>
<a class="link" href="https://www.youtube.com/watch?v=E-u_YihWgM0" rel="noopener" target="_blank">復刻時の性能解説｜ichigo Games ↗</a>
<a class="link" href="https://gamebiz.jp/news/383042" rel="noopener" target="_blank">初登場の報道｜gamebiz ↗</a>
<a class="link" href="https://x.com/mementomori_boi/status/1839855095888130175" rel="noopener" target="_blank">公式X 第2回の告知 ↗</a>
<a class="link" href="https://x.com/mementomori_boi/status/1903281068549214539" rel="noopener" target="_blank">公式X 第3回の告知 ↗</a>
<a class="link" href="https://gameline.jp/mementomori/gatya/kikangentei/pickup/pick-paladea/" rel="noopener" target="_blank">復刻履歴｜ゲームライン ↗</a>
<a class="link" href="https://github.com/moonheart/mementomori-masterbook/tree/01fa52b" rel="noopener" target="_blank">ゲームデータの写し（非公式）↗</a>
<p>2026年12月31日　評価、専用武器の比較、発動確率計算機、開催履歴を整理。</p></details></section>
