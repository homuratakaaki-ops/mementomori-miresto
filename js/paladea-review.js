;(()=>{
const $=id=>document.getElementById(id);
const sets=[
[['パラデア',5],['ルナリンド',10],['神呪イリア',10],['花束ナターシャ',6],['冥ケルベロス',10]],
[['パラデア',5],['花束ナターシャ',6],['冥ケルベロス',10],['エレイン',5],['冥エルフリンデ',3]],
[['パラデア',5],['ルナリンド',10],['カグヤ',5],['冥エルフリンデ',3],['補助役',0]],
[['パラデア',5],['カグヤ',5],['花束ナターシャ',6],['冥エルフリンデ',3],['補助役',0]]];
const opts=[...document.querySelectorAll('#bb .options button')];
function format(q){
 if(q===0||q===1)return q*100+'%';
 if(q<0.0001)return '0.01%未満';
 if(q>0.9999)return '99.99%超';
 return (q*100).toFixed(q<0.01||q>0.99?2:1)+'%';
}
function draw(){
 const fields=[...$('bb').querySelectorAll('input')];
 if(fields.some(x=>x.value===''||!x.validity.valid)){
 $('chance').textContent='—';$('status').textContent='入力欄を確認してください';$('tip').textContent='開始は0〜20、回数は0〜100の整数、確率は0〜100の小数第1位までです。';$('avg').textContent='';$('bar').firstChild.style.width='0%';return;
 }
 const k=20-Number($('start').value);
 let n=0,avg=0,possible=0,sure=0;
 const dp=Array(k+1).fill(0);dp[0]=1;
 for(const row of $('players').children){
 const [m,h,r]=Array.from(row.querySelectorAll('input'),x=>Number(x.value));
 const p=h*r/10000;n+=m;avg+=m*p;if(p>0)possible+=m;if(p===1)sure+=m;
 for(let j=0;j<m&&k;j++){
 dp[k]+=dp[k-1]*p;
 for(let z=k-1;z>=1;z--)dp[z]=dp[z]*(1-p)+dp[z-1]*p;
 dp[0]*=1-p;
 }}
 const q=sure>=k?1:possible<k?0:Math.min(1-Number.EPSILON,Math.max(Number.MIN_VALUE,dp[k]));
 $('chance').textContent=format(q);$('bar').firstChild.style.width=(q*100)+'%';
 $('status').textContent='攻撃 '+n+'回　／　必要なクリティカル '+k+'回';
 $('avg').textContent='期待回数 '+avg.toFixed(1)+'回';
 $('tip').textContent=k===0?'すでに20スタックです。次のS2で発動条件を満たします。':n<k?'全弾クリティカルでもあと'+(k-n)+'回分の手数が必要です。':possible<k?'命中率またはクリ率が0%の攻撃を除くと、手数が足りません。':sure>=k?'入力した条件では必要回数に必ず届きます。':n===k?'1発でもミスか通常ヒットが出ると届きません。':'必要な'+k+'回に対して、ミスと通常ヒットは合計'+(n-k)+'回まで許容できます。';
}
function choose(i){
 opts.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 $('players').replaceChildren();
 for(const [name,m] of sets[i]){
 const line=document.createElement('div');line.className='line';
 const title=document.createElement('span');title.textContent=name;line.append(title);
 for(const [key,label,value] of [['n','攻撃回数',m],['hit','命中率',$('hit').value],['crit','クリティカル率',$('crit').value]]){
 const x=document.createElement('input');x.type='number';x.min=0;x.max=100;x.step=key==='n'?1:0.1;x.inputMode=key==='n'?'numeric':'decimal';x.value=value;x.className=key;x.setAttribute('aria-label',name+' '+label);line.append(x);
 }
 $('players').append(line);
 } draw();
}
opts.forEach((b,i)=>b.onclick=()=>choose(i));
$('bb').addEventListener('input',e=>{
 const x=e.target;
 if(['hit','crit'].includes(x.id))$('players').querySelectorAll('.'+x.id).forEach(v=>v.value=x.value);
 if(x.className==='n')opts.forEach(b=>b.setAttribute('aria-pressed','false'));
 draw();
});
$('reset').onclick=()=>{$('start').value=0;$('hit').value=100;$('crit').value=60;choose(0)};
choose(0);
function reveal(){const t=$(location.hash.slice(1));if(t?.matches('article.skill-card'))t.querySelector('details').open=true}
addEventListener('hashchange',reveal);reveal();
})();
