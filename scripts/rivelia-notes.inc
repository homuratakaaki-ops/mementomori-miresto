<section class="box">
  <h2>インドゥスの知己の効果</h2>
  <p>アイシェとリヴェリアがともにLRになると、<b>技力＋キャラLv×40・攻撃力＋2.0％が全キャラに適用</b>されます。URまでは構成キャラ2人が対象です。</p>
  <details id="arcana-fold"><summary>段階別の効果（SR〜LR＋10）</summary>
    <table><thead><tr><th scope="col">2人の段階</th><th scope="col">対象</th><th scope="col">技力</th><th scope="col">攻撃力</th></tr></thead><tbody><tr><th scope="row">SR</th><td>2人</td><td>Lv×20</td><td>―</td></tr><tr><th scope="row">UR</th><td>2人</td><td>Lv×40</td><td>＋2.0％</td></tr><tr class="goal"><th scope="row">LR</th><td>全キャラ</td><td>Lv×40</td><td>＋2.0％</td></tr><tr><th scope="row">LR＋5</th><td>全キャラ</td><td>Lv×40</td><td>＋2.0％</td></tr><tr><th scope="row">LR＋6</th><td>全キャラ</td><td>Lv×41</td><td>＋2.1％</td></tr><tr><th scope="row">LR＋7</th><td>全キャラ</td><td>Lv×42</td><td>＋2.2％</td></tr><tr><th scope="row">LR＋8</th><td>全キャラ</td><td>Lv×43</td><td>＋2.3％</td></tr><tr><th scope="row">LR＋9</th><td>全キャラ</td><td>Lv×44</td><td>＋2.4％</td></tr><tr><th scope="row">LR＋10</th><td>全キャラ</td><td>Lv×45</td><td>＋2.5％</td></tr></tbody></table>
    <p>2人ともLR＋5で構成キャラの進化上限＋1。LR＋6以降は技力・攻撃力が伸びます。</p>
    <p class="hint">現行DBと有志データの写しを照合。全9段階のゲーム内表示は未確認です。</p>
    <a class="link" href="../arcana/index.html?character=rivelia&amp;scope=named&amp;open=A085#arcana-A085">アルカナの条件を見る ↗</a>
  </details>
</section>
<section class="box" id="test">
  <div class="k">実戦検証 ／ 外部報告</div>
  <h2>スキル説明だけでは分からない挙動</h2>
  <p class="hint">仕様資料と提供された動画字幕要約から整理。元映像の再確認・当サイトでの実戦再現は未実施です。</p>
  <h3>CTリセットはいつ成功する？</h3>
  <p>① S1で同じ敵に砂塵を4スタックためる。② S2まで砂塵が残っている。③ S2の最後の攻撃後、砂塵4スタックの敵が生存している。④ そのバトルでまだCT0化が発動していない。4条件がそろえば自身のCTが0になります。</p>
  <div class="tint"><b>成功すると3・4ターン目もスキルで攻撃できる</b><br>行動阻害や他のCT操作がない場合の理論上の行動順。</div>
  <table><thead><tr><th scope="col">ターン</th><th scope="col">成功</th><th scope="col">失敗</th></tr></thead><tbody>
  <tr><th scope="row">1</th><td>S1</td><td>S1</td></tr><tr><th scope="row">2</th><td>S2 → CT0</td><td>S2</td></tr><tr><th scope="row">3</th><td>S1</td><td>通常攻撃</td></tr><tr><th scope="row">4</th><td>S2</td><td>通常攻撃</td></tr><tr><th scope="row">5・6</th><td>通常攻撃</td><td>S1 → S2</td></tr></tbody></table>
  <p>CT0化は一度だけで無限ループではありません。砂塵4の敵を倒し切っても、別に砂塵4の生存敵がいれば発動条件は満たせます。3・4ターン目には命中率バフが切れ、バリアの追加もありません。S3は4ターン持続します。</p>
  <h3>シールド・多重バリアの相手に砂塵をためやすい理由</h3>
  <p>砂塵が付いている敵の現在HP割合が70％以上なら追加スタックが増えます。HPを高く保つ敵には有利ですが、最初の付与判定（70％と弱体命中・耐性）もあり、8連撃でも必ず4スタックになるわけではありません。味方が先にHPを削ると追加条件を失う場合があります。S2は解除可能なバフを狙うため、解除不可のバフまで無効にはできません。</p>
  <h3>2ターン目の行動順に注意</h3>
  <p>砂塵は付いた敵の行動終了で残りターンが減る仕様。1ターン目に相手より早く動き、2ターン目だけ相手に抜かれると、S2の前に砂塵が切れると考えられます（仕様からの推論・実機未確認）。</p>
  <details><summary>バフ解除は1発ごと？</summary><p>2025年12月26日の時空の洞窟の動画要約では、砂塵を利用して不死身の解除を確認したとの報告があります。データからは砂塵4の敵に当たるたび2つの解除を狙えると考えられますが、1発ごとの判定は実機未確認です。<a href="#ref2">参考②</a></p></details>
  <details><summary>開幕の攻撃力支援・バリアの未確認点</summary><p>S3の支援対象は攻撃力が高い味方で、増加量は対象の増減前の防御力に依存します。本人が退場しても残るかは未確認です。S4の多重バリアは最大1層、最大HP10％未満のダメージは防がず、使い切らなければ3ターン目以降も残る可能性がありますが未確認です。</p></details>
</section>
<section class="box" id="difference">
  <div class="k">初登場 → 前回復刻 → 今回復刻</div>
  <h2>評価が変わった理由</h2>
  <h3>2025年12月｜初登場</h3>
  <p>高速・高火力、砂塵、バフ解除は評価された一方、先手と2ターン目までの生存、育成コストが課題でした。開幕支援は1枚でも働くものの、既存のサポーター次第では新規確保を見送る意見もありました。実装後のLR＋5対人実戦では、保護や行動阻害への対策、編成による勝ち負けが報告されています。<a href="#ref1">参考①</a>・<a href="#ref3">③</a></p>
  <h3>2026年6月｜リリーが加わり前回復刻</h3>
  <p>リリーの気絶などで敵の行動を止め、リヴェリアが2ターン目にS2を使えるようにする編成が評価されました。ルサールカと組み合わせて3・4ターン目の攻撃まで狙う運用も報告されています。<a href="#ref4">参考④</a>・<a href="#ref5">⑤</a></p>
  <h3>2026年12月｜支援役が増え、主力候補も増加</h3>
  <p>本人を主力に集中育成して自由速攻で使う評価と、後発の主力や支援役で間に合うなら見送る評価に分かれます。天属性の新たな支援役は耐久面を補う候補ですが、エヌマ＆エリシュとの実戦比較は未確認。主要スキルの性能変更は見つかっていません。<a href="#ref6">参考⑥</a>・<a href="#ref7">⑦</a>・<a href="#ref8">⑧</a></p>
</section>
<section class="box" id="team">
  <h2>相性の良いキャラ・編成</h2>
  <h3>リリー｜先手と2ターン目の生存を補う</h3>
  <p>リリーは専用SSRで気絶対象が3体になり、専用URの同属性条件を満たすと速度面も補えます。敵の行動を止めてリヴェリアのS2までつなぐ候補です。<a href="./lily.html">リリーのスキル ↗</a></p>
  <h3>ルサールカ｜弱体中の敵への火力</h3>
  <p>砂塵がルサールカの弱体中の敵への火力条件につながり、再使用のタイミングも合わせやすい組み合わせ。一方、ルサールカの復活でリリーの残り香を失うとの過去の報告があり、リリーとの3人編成では攻撃のタイミングに注意が必要です。<a href="./rusalka.html">ルサールカのスキル ↗</a></p>
  <h3>エヌマ＆エリシュ・黄昏フォルティナ｜保護役の候補</h3>
  <p>シールドや保護で本人の生存を補う案です。エヌマ＆エリシュのシールドは対象の攻撃力を参照します。S3はシールドより先に発動する仕様のため、シールド量も増える可能性がありますが、実機では未確認です。黄昏フォルティナの献身は本人の行動開始時からなので、それより前の攻撃には間に合いません。12月19日の動画は双子実装前の予想で、実戦報告ではありません。<a href="./enuma_elish.html">エヌマ＆エリシュのスキル ↗</a> ／ <a href="./fortina_twilight.html">黄昏フォルティナのスキル ↗</a></p>
  <h3>編成の判断｜主力を1体に絞るか、手持ちを活かすか</h3>
  <p>自由速攻の主力に集中育成するなら、速度・行動阻害・保護を補う支援役を選びます。攻撃力と防御力の高い別の主力をS3で支援する使い方も可能。［聖槍の守護騎士］アレクサンドラなど後発の主力や、冬ティリーなど既存支援との比較では、手持ち次第で優先度が変わります。同じ育成度での直接比較は未確認です。</p>
  <p>苦手なのは弱体無効・砂塵解除、解除不可の耐久効果、先手の気絶・沈黙など。天属性かどうかだけでは相性を判断できません。</p>
  <a class="link" href="../../compare-prototype.html">スキル比較DBで候補を比べる ↗</a>
</section>
<section class="box">
  <h2>目的別の参考動画</h2>
<a class="link" id="ref1" href="https://www.youtube.com/watch?v=gfDTvByjbeM" target="_blank" rel="noopener">① おにへい｜初日・無課金評価（2025年12月25日） ↗</a>
<a class="link" id="ref2" href="https://www.youtube.com/watch?v=7ex0z4jc87c" target="_blank" rel="noopener">② ichigo Games｜初日・時空の洞窟（2025年12月26日） ↗</a>
<a class="link" id="ref3" href="https://www.youtube.com/watch?v=2_H6_ksxpKc" target="_blank" rel="noopener">③ TikO_moi｜LR＋5対人実戦（2026年1月3日） ↗</a>
<a class="link" id="ref4" href="https://www.youtube.com/watch?v=iQgyAErLkeI" target="_blank" rel="noopener">④ へもchannel｜前回復刻・リリー実装後（2026年6月13日） ↗</a>
<a class="link" id="ref5" href="https://www.youtube.com/watch?v=xIkivfPrERI" target="_blank" rel="noopener">⑤ ichigo Games｜前回復刻・対人実戦（2026年6月14日） ↗</a>
<a class="link" id="ref6" href="https://www.youtube.com/watch?v=KfwVjpueN8c" target="_blank" rel="noopener">⑥ こまちんGames｜今回復刻・自由速攻（2026年12月19日） ↗</a>
<a class="link" id="ref7" href="https://www.youtube.com/watch?v=4JdxRaM0vyc" target="_blank" rel="noopener">⑦ ぐりch｜今回復刻・天編成の今後（双子実装前）（2026年12月19日） ↗</a>
<a class="link" id="ref8" href="https://www.youtube.com/watch?v=HP_UGqjx9fs" target="_blank" rel="noopener">⑧ ichigo Games｜今回復刻・引く優先度（2026年12月21日） ↗</a>
<details><summary>その他の参照資料・更新履歴</summary>
<p>2026年12月28日：評価追加。1枚の実用性／主力育成、専用武器比較、砂塵の条件とCT0化の制約、初登場からの評価差分を整理。</p>
<a class="link" href="https://ichigogames.net/mementomori/liberia/">ichigo Games｜スキル資料 ↗</a>
<a class="link" href="https://ichigogames.net/mementomori/video-guides/024/">ichigo Games｜今回復刻の解説 ↗</a>
<a class="link" href="https://note.com/wazu_019/n/n6ccd693dd98d">ワーズさん｜初登場時の性能考察 ↗</a>
<a class="link" href="https://note.com/brave_coyote40/n/n98297d2a22ed">醜女さん｜性能考察 ↗</a>
<a class="link" href="https://github.com/moonheart/mementomori-masterbook">有志公開のゲーム内データの写し（参照版 4a8d436） ↗</a>
<p class="hint">スキル・専用武器は自サイトDBと有志データの写しを照合。実戦は提供された8本の動画字幕要約を参考に整理。元映像と正確な動画内時刻、ゲーム内アルカナ画面、退場後のS3、S2の各発解除、双子との相乗効果、通常PvEの同条件比較は未確認です。</p>
</details>
</section>
