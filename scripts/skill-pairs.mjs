import { stackTips, stackPairs } from './stack-pairs.mjs';
import { interactions } from './skill-interactions.mjs';
const L='lumika',K='luke',M='merlin',F='florence',W='rustica_winter',R='rustica',S='soltina',T='fortina';
const intro={lumika:'S1で多重バリアを残したまま攻撃。S2は敵を倒せなければ最大3回再発動。',luke:'S2でシールドを解除。クリティカルが出た敵には、味方の攻撃も通しやすくする。',merlin:'隣の味方のクリティカル率を上げる。生存人数で効果が切り替わる。',florence:'S1はクリティカルのたびに攻撃が1回増える。通常4〜8回、専用Lv2から6〜10回。',rustica_winter:'S1の最後の攻撃後にクリティカル耐性率が上がる。専用Lv2から味方全体に広がる。',rustica:'味方のバフ数が、自身の被ダメージ減少の再付与や攻撃力強化に関わる。',fortina:'S1で味方全体に3ターンのシールドと再生を付与する。',soltina:'ターン開始時に自身へ多重バリア4層。最大HPの10%以上のダメージで1層消費。'};
const E=[
[L,4,R,4,0,'開幕の強化で「バフ3つ」を狙う','ルミカは攻撃力・命中率・スピードを自身に付与。通常ルスティカが行動終了時に「青い鳥の守り人」を再付与できる候補。','要検証。3効果が別々に数えられ、判定時に残っている場合。攻撃力強化には4つ必要。'],
[L,1,S,4,1,'4層の多重バリアを残したまま攻撃','ソルティーナに当たった分は、ルミカのS1が多重バリアを無視する。専用Lv1なら付帯中の相手への倍率が580%から870%に上がる。','ランダム3回。倒せなければ後続にはバリアが残る。S2には無視効果がない。'],
[M,3,K,3,0,'確定クリティカルの対象外を補う','マーリンがルークのクリティカル率を40%上げると、腕力条件を満たさない相手にも被ダメージ増加を付けやすくなる。','ターン開始時に味方3人以上生存し、2人が隣接。ルークS1で腕力が相手を上回る部分はもともと確定。'],
[K,2,T,1,1,'全体シールドのうち1人分を解除','ルークはランダムな敵1体のシールドをすべて解除し、同じ敵に直接攻撃。後続もその敵を攻撃するなら恩恵がある。','残りの味方のシールドと再生は解除しない。1.5倍になるのは、解除する前から対象にシールドがない場合だけ。'],
[K,4,F,1,1,'開幕から連撃の伸びを抑える','ルークは自身に4ターン、隣接する味方1体に3ターン、クリティカル耐性率を60%付与。守られた相手へのクリティカルが減れば、追加攻撃の機会も減る。','バトル開始時に発動。守れるのは2人。フローレンスの基本攻撃回数は減らない。'],
[K,2,S,4,1,'シールドがなくても多重バリアを無視','ルークS2の直接攻撃は、ソルティーナの多重バリアを消費せずに通る。','対象はランダム1体。S1の直接攻撃には同じ無視効果がない。'],
[M,3,F,1,0,'クリティカルから連撃を伸ばす','毎ターン開始時にマーリンが隣のフローレンスのクリティカル率を40%上げる。S1はクリティカルのたびに攻撃回数が1回増える。','隣に配置し、味方3人以上が生存。2人以下では防御力増加に変わる。マーリンの行動を待つ必要はない。'],
[W,1,F,1,1,'耐性が先に付けば追加攻撃を抑えられる','冬ルスティカのS1でクリティカル耐性率が2ターン上がる。守られた相手にクリティカルが出にくくなり、連撃の上乗せを抑えられる。','S1の最後の攻撃後に発動。専用Lv2から味方全体。フローレンスの専用Lv1には攻撃前の耐性低下もある。']
];
const qa={lumika:[['専用武器なしでも多重バリアを無視できる？','S1で可能。専用Lv1は多重バリア持ちへの攻撃倍率を上げる。'],['味方にもスピードが上がる？','専用Lv2で味方に広がるのは攻撃力だけ。命中率とスピードは自身のみ。'],['S2は最大何回？','初回と再発動3回で合計4回。敵を倒した時点で再発動は終了。']],luke:[['被ダメージ増加は50%？ 75%？','Lv121で10%×5、Lv201で15%×5。最大75%は同じ敵に5回分を積んだとき。'],['シールド解除後は必ず1.5倍？','いいえ。1.5倍になるのは、解除する前からシールドがない敵だけ。防御効果3種類の無視には1.5倍の条件は不要。'],['クリティカル耐性は何ターン？','自身4ターン、隣接味方1体は3ターン。']]};
const timing = [
 '開幕に強化 → 通常ルスティカの行動終了時に判定',
 'ターン開始時のバリア → ルミカ S1',
 'ターン開始時｜マーリンの先行は不要',
 'フォルティナ S1 → ルーク S2','開幕発動｜ルークの先行は不要',
 '多重バリアが残っている間にルーク S2','ターン開始時｜マーリンの先行は不要',
 '冬ルスティカ S1完了 → フローレンス S1'
];
const extra = {
 lumika:'S1は多重バリアを無視して攻撃。シールドには吸収される。',
 luke:'シールドを解除するS2と、クリティカルで敵の被ダメージを増やすS3。どちらを活かすかで組む相手が変わる。'
};
const orderCheck = `<details class="sp-check" hidden><summary>冬ルスティカの耐性は間に合う？</summary>
<p>初回のS1同士を比較。行動順は装備や強化を含めて選択してください。</p>
<label>冬ルスティカの専用武器<select class="sp-weapon"><option>なし</option><option>Lv1</option><option selected>Lv2以上</option></select></label>
<label>先に行動するキャラ<select class="sp-first"><option>冬ルスティカ</option><option>フローレンス</option></select></label>
<p class="sp-answer" aria-live="polite"></p></details>`;

const crit='クリティカル率増加';
const terms={
'lumika-rustica':['バフ数条件','開幕の強化3種・要検証','バフ3つで再付与・要検証'],
'lumika-soltina':['多重バリア','S1で多重バリア無視','多重バリア4層'],
'merlin-luke':[crit,'隣接でクリ率＋40%','クリティカルで被ダメ増加'],
'luke-fortina':['シールド','敵1体のシールド全解除','全体にシールド付与'],
'luke-florence':['クリティカル耐性','開幕から耐性＋60%','クリティカルで連撃'],
'luke-soltina':['多重バリア','S2で多重バリア無視','多重バリア4層'],
'merlin-florence':[crit,'隣接でクリ率＋40%','クリティカルで連撃'],
'rustica_winter-florence':['クリティカル耐性','S1後に耐性を付与','クリティカルで連撃']};
const palette={翠:['#086643','#dcf5e9'],藍:['#1f559a','#e3efff'],天:['#405875','#edf2f9'],紅:['#a32645','#ffe8ed'],黄:['#785600','#fff0b9'],冥:['#6a3c92','#f2e7fc'],灯:['#974012','#ffead6']};
const priority=[2,1,4,7,6,3,5,0];
export function renderPairs(c, data) {
 const id=c.id;
 const character=k=>data.characters.find(z=>z.id===k);
 const escape=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const name=k=>escape(character(k).name);
 const href=k=>'./'+data.characters.find(z=>z.id===k).pageSlug+'.html';
 const skill=(k,i)=>i===0?`<a href="${k===id?'':href(k)}#characterMeta">${name(k)}　属性・タイプ</a>`:`<a href="${k===id?'':href(k)}#skill-${i}">${name(k)} S${i}　${escape(data.skills.find(z=>z.characterId===k&&z.number===i).name)}</a>`;
 const groups=['相乗効果','対策できる','苦手'];
 const rows=E.flatMap(([a,i,b,j,t,h,p,q],n)=>{
  if(id!==a&&id!==b)return [];
  const y=id===a?b:a,g=t?(id===a?1:2):0;
  const key='pair-'+a+'-'+b;
  const [effect,left,right]=terms[a+'-'+b];
  const reason=g===1?h:(id===a?right:left);
  return [{g,n,y,key,effect,reason,html:`<h3>${h}</h3><strong class="sp-order">${timing[n]}</strong>
<p>${p}</p><p class="sp-limit"><b>${n===0?'判定':'条件・注意'}</b>　${q}</p>
${n===7?orderCheck:''}
<details><summary>根拠のスキルを見る</summary>${skill(a,i)}${skill(b,j)}</details>
<a href="${href(y)}#${key}">${name(y)}の相性へ →</a>`}];
 });
 rows.sort((a,b)=>priority.indexOf(a.n)-priority.indexOf(b.n));
 for(const {effect,counter,order,note,sources,targets,stack} of [...interactions,...stackPairs(data,interactions)]){
   for(const [a,i,left] of sources)for(const [b,j,right] of targets){
     if(a===b||(id!==a&&id!==b))continue;
     const y=id===a?b:a, g=counter?(id===a?1:2):0;
     // Prefer the hand-written card and its existing fragment on both pages.
     if(rows.some(r=>r.y===y&&r.g===g&&r.effect===effect))continue;
     const key=(stack?'pair-stack-':'pair-')+a+'-'+i+'-'+b+'-'+j;
     let pairNote = note, pairOrder = order;
     if (effect === "多重バリア" && a === "cerberus_candy") {
       pairNote = "同じターンに、その敵が多重バリアで防いだダメージが必要。S2の魔法攻撃が当たっていない敵も対象。追加攻撃は残りの層では防がれないが、シールドなどには防がれる。";
       pairOrder = "敵が多重バリアで防ぐ → 同じターンにS2";
     }
     if (b === "yurdiz" && j === 4 && effect === "アクティブ回復") {
       pairNote = note.replace("反復回復の加算回数や満HP時の挙動は要検証。",
         "満HPや不治でも『狼と人の絆』が増えたとの検証報告がある。3回連続の回復や複数人への回復で増える数は未確認。");
     }
     if (b === "yurdiz" && j === 1 && effect === "回復妨害") {
       pairNote = note.replace("回復発動に連動する効果まで止まるかは未確認。",
         "不治でも「狼と人の絆」は増えるとの検証報告があり、絆を止める目的には向かない。");
     }
     const reason=escape(id===a?right:left);
     const summary='S'+(id===a?i:j)+'　'+escape(id===a?left:right)+'。';
     rows.push({key,y,g,effect,reason,summary,html:`<strong class="sp-order">${escape(pairOrder)}</strong>
<p><b>${name(a)} ${i?'S'+i:'属性・タイプ'}</b>　${escape(left)}。</p>
<p><b>${name(b)} ${j?'S'+j:'属性・タイプ'}</b>　${escape(right)}。</p>
<p class="sp-limit"><b>条件・注意</b>　${escape(pairNote+(id==="rea"&&a==="irene"&&b==="rea"?" レアがアイリーン以外で最も遅い味方の場合のみ。通常は対象になりにくい。":""))}</p>
<details><summary>根拠のスキルを見る</summary>${skill(a,i)}${skill(b,j)}</details>
<a href="${href(y)}#${key}">${name(y)}の相性へ →</a>`});
   }
 }
 if(!rows.length)return '';
 if(new Set(rows.map(r=>r.key)).size!==rows.length)throw Error('相性リンク重複 '+id);
 const rank=y=>character(y).attribute===c.attribute?0:character(y).attribute==='天'?1:2;
 const renderRow=({key,y,reason,html})=>{
   const attr=character(y).attribute;
   if(!palette[attr])throw Error('属性未定義 '+attr);
   const [tone,wash]=palette[attr];
   return `<details class="person" id="${key}" style="--attr:${tone};--bg:${wash}">
<summary><b>${attr}</b><span>${name(y)}<small>${reason}</small></span></summary>
<div class="sp-card">${html}</div></details>`;
 };
 const families=groups.map((label,g)=>{
   const members=rows.filter(r=>r.g===g);
   return [...new Set(members.map(r=>r.effect))].map(effect=>{
     const subset=members.filter(r=>r.effect===effect).sort((a,b)=>rank(a.y)-rank(b.y)||name(a.y).localeCompare(name(b.y),'ja'));
     if(new Set(subset.map(r=>r.y)).size!==subset.length)throw Error('相性重複 '+id+effect);
     return `<details class="family sp-g${g}" data-cat="${g}"><summary><i>${label}</i><b>${effect}</b><small>${subset.length}人</small></summary>
${subset.map(renderRow).join('\n')}</details>`;
   }).join('\n');
 }).join('\n');
 const faq=qa[id]?.map(([q,r])=>`<details><summary>${q}</summary><p>${r}</p></details>`).join('');
 return `<!-- pairs:start --><section class="sp" id="matchups">
<div class="sp-row"><h2>スキルで見る相性</h2><a href="#skillGuide">スキル説明へ ↑</a></div>
<p>${extra[id]||intro[id]||rows[0].summary}</p>
${stackTips[id]?`<p class="sp-stack"><strong>スタック</strong>　${escape(stackTips[id])} <a href="../status/stack.html">仕組みを見る</a></p>`:''}
<div class="sp-tabs" hidden>${['すべて',...groups].map((v,i)=>{
 const count=new Set(rows.filter(r=>!i||r.g===i-1).map(r=>r.y)).size;
 return count?`<button type="button" aria-pressed="${!i}" data-filter="${i-1}">${v} ${count}</button>`:''}).join('')}</div>
<div class="sortHint">各効果の中で　<b>${c.attribute}（同属性）</b>${c.attribute==='天'?'':' → 天'} → その他</div>
<div class="sp-grid">${families}</div>
<a class="sp-support" href="../../support.html">汎用支援を探す　攻撃力・防御力・速度など ›</a>
<p class="sp-foot">掲載例のみ。スキルは最終レベルが基準です。専用武器の条件は個別に記載。実戦での効果は未検証です。</p>
<div class="sp-row"><a href="../../speed-calc.html">スピード計算 ↗</a><a href="../status/defense-ignore.html">防御効果無視の仕組み ↗</a></div>
</section>
${faq?`<section class="sp sp-block" aria-labelledby="skillFaq"><h2 id="skillFaq">気になる疑問</h2><div class="sp-qa">${faq}</div></section>`:''}
<!-- pairs:end -->\n`;
}
