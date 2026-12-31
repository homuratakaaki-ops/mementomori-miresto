(()=>{
const fmt=n=>[Math.floor(n/1e8)?Math.floor(n/1e8)+'億':'',Math.floor(n%1e8/1e4)?Math.floor(n%1e8/1e4)+'万':'',n%10000||''].join('')||'0'
for(const box of document.querySelectorAll('.fpanel')){
 const fields=[...box.querySelectorAll('input,select')],initial=fields.map(x=>x.value),out=box.querySelector('output')
 function draw(){
  if(fields.some(x=>!x.value||!x.validity.valid)){out.textContent='0〜99999999万の範囲で、小数4桁まで入力してください。';return}
  const [a,b,c,d]=fields.map(x=>x.tagName==='INPUT'?Math.round(+x.value*10000):+x.value)
  function show(t,n,s){out.innerHTML=t+'<strong>'+fmt(n)+'</strong>'+s}
  if(box.id==='hpbox'){
   const v=Math.floor(a*c/100)
   show('隣1人への加算',v,'味方の加算後HP　'+fmt(b+v)+'<br>両隣への合計加算　'+fmt(v*2)+'<br>本人の倍増後HP　'+fmt(a*2))
  }else if(box.id==='s2box'){
   const v=Math.floor(a/5)
   show('敵1体あたりの基準値',v,b+'体合計　'+fmt(v*b))
  }else{
   if(!a||!b||b>a){out.textContent='最大HPと残りHPは正の値で、残りHPは最大HP以下にしてください。';return}
   const cap=Math.floor(a*d/200),v=Math.min(cap,Math.floor(c*d/100))
   if(c>=b)show('回復量',0,'戦闘不能になるため回復しません。')
   else show('回復量',v,'1回の上限　'+fmt(cap)+'<br>回復後の残りHP　'+fmt(b-c+v))
  }
 }
 box.addEventListener('input',draw);box.addEventListener('change',draw)
 box.querySelector('button').onclick=()=>{fields.forEach((x,i)=>x.value=initial[i]);draw()};draw()
}
})()
