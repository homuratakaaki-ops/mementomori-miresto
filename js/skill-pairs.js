(() => {
 const root = document.querySelector('#matchups');
 if (!root) return;
 const tabs=root.querySelector('.sp-tabs');
 function filter(value){
   for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.filter===value));
   for(const card of root.querySelectorAll('.family'))card.hidden=value!=='-1'&&card.dataset.cat!==value;
 }
 tabs.hidden=tabs.children.length <= 2;
 tabs.addEventListener('click',e=>{if(e.target.matches('button'))filter(e.target.dataset.filter)});
 function reveal(){
   const card=document.getElementById(location.hash.slice(1));
   if(card?.matches('.person')){
     if(card.parentElement.hidden)filter('-1');
     card.parentElement.open=true;
     card.open=true;
     card.scrollIntoView({block:'start'});
   }
 }
 addEventListener('pageshow',reveal);
 addEventListener('hashchange',reveal);
 const check=root.querySelector('.sp-check');
 if(check){
   check.hidden=false;
   function update(){
     const lv=check.querySelector('.sp-weapon').selectedIndex;
     check.querySelector('.sp-answer').textContent=(check.querySelector('.sp-first').selectedIndex?'初回には間に合いません。フローレンスの攻撃後に':'先にS1を完了すれば、フローレンスの攻撃前に')+(lv===2?'味方全体':'冬ルスティカ自身だけ')+'にクリティカル耐性率＋'+(lv?30:20)+'%が2ターン付きます。';
   }
   check.addEventListener('change',update);
   update();
 }
})();
