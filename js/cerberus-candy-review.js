(()=>{
const $=k=>document.getElementById(k),num=n=>n.toLocaleString('ja-JP',{maximumFractionDigits:2}),valid=(...ids)=>ids.every(k=>$(k).value!==''&&$(k).validity.valid),v=k=>Number($(k).value),bad='欄をすべて入力してください。0〜99,999,999の整数が使えます。';
function draw(){
const ids=['d0','d1','d2','d3','d4'];
$('base').innerText=valid(...ids)?'追撃の基準額\n'+ids.map((k,i)=>'敵'+'ABCDE'[i]+'　'+(v(k)?num(v(k)/5)+'万':'対象外')).join('\n'):bad;
const p=$('wp').selectedIndex?[85,70]:[30,20];
$('damage').innerText=valid('hit')?['発動前','効果中（4ターン）','終了後'].map((l,i)=>{const w=[0,...p][i];return l+'　遮断'+w+'%\n被ダメージ '+num(v('hit')*(100-w)/100)+'万'}).join('\n'):bad;
let y=Math.floor(v('ally')*11/10),d=y-v('rival');
$('order').innerText=valid('ally','rival')?'隣の速度　'+num(v('ally'))+' → '+num(y)+'\n'+(d===0?'同速':'速度差 '+num(Math.abs(d))+(d>0?'（先行）':'（後攻）'))+'\n追い越すための元速度　'+num(Math.ceil((v('rival')+1)*10/11))+'以上':'1〜99,999の整数で入力してください。';
$('copies').innerText=valid('owned')?['UR＋','LR','LR＋5'].map((l,i)=>{const m=[10,14,26][i];return l+'（計'+m+'枚）　'+(m>+$('owned').value?'あと'+(m-+$('owned').value)+'枚':'必要数を確保')}).join('\n'):'0〜999の整数で入力してください。'
}for(const ev of ['input','change'])document.addEventListener(ev,draw);draw()})();
