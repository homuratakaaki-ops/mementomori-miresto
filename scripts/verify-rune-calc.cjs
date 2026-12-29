'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.resolve(__dirname, '../rune-calc.html'), 'utf8');
const start = html.indexOf('const $=x=>document.getElementById(x)');
const end = html.indexOf('</script>', start);
assert(start >= 0 && end > start);
const script = html.slice(start, end);

// Exercise the real page script without network or advertisement requests.
// This minimal DOM adapter is not a visual browser test.
function load(pageScript) {
  const input = value => ({ value: String(value ?? ''), disabled: false, validity: { valid: true }, closest: () => null });
  const inputs = { stock: Array.from({length:15}, () => input('')), keep: Array.from({length:15}, () => input('')), targets: Array.from({length:3}, () => input(13)) };
  const elements = {};
  for (const id of ['stock','keep','targets','tabs','kind','slots','out','speed','goal','wallet','head','note','state','base','aim','buff','ticket']) {
    elements[id] = { ...input(''), innerHTML:'', textContent:'', hidden:false, children:[], querySelectorAll:() => inputs[id] || [] };
  }
  elements.tabs.children = Array.from({length:3}, () => ({}));
  Object.assign(elements.slots, {value:'3'});
  Object.assign(elements.kind, {value:'スピード', selectedIndex:0});
  Object.assign(elements.base, {value:'3000'});
  Object.assign(elements.aim, {value:'3300'});
  Object.assign(elements.buff, {value:'0'});
  Object.assign(elements.ticket, {value:'0'});
  const document = { getElementById:id => elements[id], querySelectorAll:()=>[], addEventListener:()=>{} };
  const context = vm.createContext({document});
  vm.runInContext(pageScript, context);
  return {context, elements, inputs, evaluate:s => vm.runInContext(s, context)};
}
const page = load(script);
const runPlan = (a, stock, kind=0) => JSON.parse(page.evaluate(
  `k=${kind};JSON.stringify(plan(${JSON.stringify(a)},${JSON.stringify(stock)}))`
));
const stock = ls => ls.reduce((a,i)=>(a[i]++,a),Array(16).fill(0));
const goldFees = [0,0,5000,10000,25000,50000,100000,175000,250000,375000,500000,625000,750000];
const fixture = (a,h,t,g,d,buy,mix) => {
  const p = runPlan(a,stock(h));
  assert.equal(p.t,t,'tickets');
  assert.equal(p.g,g,'gold');
  assert.equal(p.d,d,'diamonds');
  assert.deepEqual(p.buy,stock(buy),'purchase plan');
  assert.deepEqual(p.mix,stock(mix),'synthesis plan');
};
fixture([2],[],4,0,0,[2],[]);
fixture([9],[],512,0,0,[9],[]);
fixture([10],[],1024,500000,0,[9,9],[10]);
fixture([9],[8],256,375000,0,[8],[9]);
fixture([9],[8,8],0,375000,0,[],[9]);
fixture([13],[12,12],0,0,100,[],[13]);
fixture([14],[13,13],0,0,200,[],[14]);
fixture([15],[14,14],0,0,300,[],[15]);
fixture([9,8,7],[],896,0,0,[9,8,7],[]);

// Across all sorted level combinations of one to three slots and varied
// holdings, validate the final plan against an independent ledger of resources.
const targets = [[]];
function enumerate(a,max) {
  if(a.length) targets.push(a);
  if(a.length === 3) return;
  for(let i=max;i>0;i--) enumerate([...a,i],i);
}
enumerate([],15);
let seed = 987654321;
function random(n) {
  seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
  return seed % n;
}
const holdings = [stock([]),stock([1,2,3,4,7,8,9,10,11,12,12,13,14,15]),stock([8,8,8,9,9]),...Array.from({length:16},()=>Array.from({length:16},(_,i)=>i?random(6):0))];
let count=0, oldPage;
if (process.env.RUNE_CALC_BASELINE) {
  const baseline=fs.readFileSync(process.env.RUNE_CALC_BASELINE,'utf8');
  const bs=baseline.indexOf('const $=x=>document.getElementById(x)');
  oldPage=load(baseline.slice(bs,baseline.indexOf('</script>',bs)));
}
for (const h of holdings) for (const a of targets) {
  const k=count % 4, p=runPlan(a,h,k), desired=stock(a);
  const tickets=p.buy.reduce((s,x,i)=>s+x*2**i,0);
  const gold=p.mix.reduce((s,x,i)=>s+x*(goldFees[i]||0),0);
  const diamonds=p.mix.reduce((s,x,i)=>s+x*Math.max(0,i-12)*100,0);
  assert.equal(p.t,tickets);
  assert.equal(p.g,gold);
  assert.equal(p.d,diamonds);
  for(let i=1;i<=15;i++) {
    assert(p.buy[i]>=0&&p.mix[i]>=0&&p.left[i]>=0);
    if(i>9) assert.equal(p.buy[i],0);
    const residual=h[i]+p.buy[i]+p.mix[i]-2*(p.mix[i+1]||0)-desired[i];
    assert.equal(p.left[i],residual, 'inventory conservation at level '+i);
  }
  if (oldPage) {
    const q=JSON.parse(oldPage.evaluate(`k=${k};JSON.stringify(plan(${JSON.stringify(a)},${JSON.stringify(h)}))`));
    assert(q.g>=p.g, 'cost should only decrease or stay unchanged');
    q.g=p.g;
    assert.deepEqual(p,q,'per-target tickets, diamond, holdings, purchases, synthesis and stats must stay unchanged');
  }
  count++;
}

const {elements:e, inputs:f, evaluate:ev}=page;
function configure(mode,target,held=[]) {
  ev('k=0;mode='+mode+';preset(0)');
  e.slots.value='1';
  for(let i=0;i<15;i++) f.stock[i].value=String(held.filter(l=>l===i+1).length||'');
  f.targets[0].value=String(target);
  ev('run()');
  return e.out.innerHTML;
}
const goal=configure(1,9);
assert.match(goal,/512枚 ／ 0 G ／ 0 ダイヤ/);
assert.match(goal,/交換　Lv9×1/);
assert.match(goal,/合成不要/);
assert.doesNotMatch(goal,/5,255,000 G/);
const next=configure(1,10);
assert.match(next,/1,024枚 ／ 500,000 G ／ 0 ダイヤ/);
assert.match(next,/Lv9×2/);
assert.match(next,/Lv9 → Lv10　1回/);
const owned=configure(1,9,[8,8]);
assert.match(owned,/0枚 ／ 375,000 G ／ 0 ダイヤ/);
assert.match(owned,/交換　なし/);
e.base.value='3000';e.aim.value='3240';e.buff.value='0';
const speed=configure(2,9);
assert.match(speed,/速度 3,240/);
assert.match(speed,/512枚 ／ 0 G ／ 0 ダイヤ/);
assert.match(speed,/合成不要/);
const compare=configure(0,9,[8,8]);
assert.match(compare,/0枚 ／ 375,000 G ／ 0 ダイヤ/);
assert.match(compare,/次の1回だけ合成したら？/);
console.log(`PASS: 9 fixed fixtures, ${count} resource-ledger combinations${oldPage?' (and baseline non-gold comparison)':''}, 5 real-page-script rendering checks (DOM adapter).`);
