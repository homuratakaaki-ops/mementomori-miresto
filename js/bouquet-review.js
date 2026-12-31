(()=>{
const $=id=>document.getElementById(id), num=x=>x.toLocaleString('ja-JP',{maximumFractionDigits:4}), gear=$('gear');
function valid(...ids){return ids.every(k=>$(k).value!==''&&$(k).validity.valid)}
function draw(){
const a=+$('start').value,b=+$('gain').value,n=Math.min(3,+$('enemies').value),u=gear.selectedIndex;
document.querySelectorAll("[data-f]").forEach(btn=>btn.setAttribute("aria-pressed",String(valid("start","gain")&&btn.dataset.f===a+","+b)));
const s=a>=5,r=a-5*s,v=Math.min(10,r+b),t=v>=5,h=(2+Number(s))*n,x=h*(u?680:380),y=n*(t?1980:1320);
$('chain').innerText=valid('start','gain')?[
'S1 '+(s?'強化':'通常')+'　花 '+a+' → '+r+' 個　貫通 ＋'+a*3+'%',
n+'体 × '+h/n+'回 × '+(u?680:380)+'% ＝ '+num(x)+'%',
'S2 '+(t?'強化':'通常')+'　花 '+v+' → '+(v-5*t)+' 個　貫通 ＋'+v*3+'%',
n+'体 × '+(t?1980:1320)+'% ＝ '+num(y)+'%',
'物理倍率の合計　'+num(x+y)+'%',
t?'S2は強化条件を満たします。':'S2強化まであと'+(5-v)+'個。'].join('\n'):'花は0〜10の整数で入力してください。';
let hp=+$('hp').value,cap=+$('atk').value,rate=u===3?5:4,amp=$('amp').selectedIndex?1:1.5,sum=0;
const rows=['毒 '+rate+'％ × '+amp+'倍'];
for(let i=1;i<=2;i++){
 const raw=hp*rate*amp/100,d=Math.min(raw,cap);
 hp-=d;sum+=d;rows.push(i+'回目　'+num(d)+'万'+(raw>=cap?'（上限）':''));
}
$('ticks').innerText=valid('hp','atk')?rows.concat('合計　'+num(sum)+'万','残りHP　'+num(hp)+'万').join('\n'):'現在HPと攻撃力を範囲内の整数で入力してください。';
$('copies').innerText=valid('owned')?['UR＋','LR','LR＋5'].map((l,i)=>{const m=[10,14,26][i];return l+'（計'+m+'枚）　'+(m>+$('owned').value?'あと'+(m-+$('owned').value)+'枚':'必要数を確保')}).join('\n'):'0〜999の整数で入力してください。'
}
function sync(e){if(e.target.id==='gear2')gear.selectedIndex=e.target.selectedIndex;$('gear2').selectedIndex=gear.selectedIndex;draw()}
for(const ev of ['input','change'])document.addEventListener(ev,sync);
document.querySelectorAll('[data-f]').forEach(el=>el.onclick=()=>{[$('start').value,$('gain').value]=el.dataset.f.split(',');draw()});draw()
})();
