'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const html = read('dedicated-weapon-calc.html');
const guide = read('dedicated-weapon-guide.html');
const scripts = ['costs', 'logic', 'storage', 'main'].map(key => read('js/dedicated-weapon-' + key + '.js'));
for (const key of ['logic', 'main']) {
  const path = 'js/dedicated-weapon-' + key + '.js';
  const version = crypto.createHash('md5').update(read(path).replace(/\r\n/g,'\n')).digest('hex').slice(0, 8);
  assert(html.includes('src="' + path + '?v=' + version + '"'), 'cache-busting script version must match content');
}
const sunday = '2026-12-27T14:00:00Z'; // JST Sunday 23:00, reset in 5 hours.

function load(instant) {
  const elements = new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(m => [m[1], { value: '', textContent: '', innerHTML: '', hidden: false, handlers: {}, addEventListener(type, f) { this.handlers[type] = f; }, focus() {} }]));
  const values = new Map();
  const document = {
    activeElement: null,
    querySelector: selector => {
      const element = elements.get(selector.slice(1));
      assert(element, 'missing HTML id ' + selector);
      return element;
    },
    addEventListener() {}
  };
  const context = vm.createContext({document, localStorage: { getItem: k => values.get(k) ?? null, setItem: (k,v) => values.set(k,v) }, console});
  vm.runInContext(`const NativeDate = Date; Date = class extends NativeDate {
    constructor(...args) { super(...(args.length ? args : [${JSON.stringify(instant)}])); }
    static now() { return new Date().getTime(); }
  };`, context);
  for (const source of scripts) vm.runInContext(source, context);
  return {elements, context, values, run: code => vm.runInContext(code, context)};
}

const app = load(sunday);
function calculate(needed, plan, used, tickets, until, count, instant = sunday) {
  const args = [needed,plan,used,tickets,until,count].map(JSON.stringify).join(',');
  const value = JSON.parse(app.run(`JSON.stringify(calcWeeksAndDiamonds(${args},new Date(${JSON.stringify(instant)})))`));
  if (value) {
    const {arrivalDate} = value;
    // The UI stores a Date representing Japanese wall-clock time in local time.
    const d = new Date(arrivalDate);
    value.arrivalDate = [d.getFullYear(),d.getMonth()+1,d.getDate(),d.getHours()].join('/');
  }
  return value;
}

// Independent per-draw model: literal milestone awards and countdown, one free
// draw per remaining game day, tickets consumed once. Check whole weekly plans.
function reference(needed, plan, used, tickets, until, count, instant) {
  // Work in integer JST milliseconds shifted to UTC for calendar arithmetic.
  const jst = new Date(Date.parse(instant) + 9*3600000);
  const day = new Date(jst);
  if (day.getUTCHours() < 4) day.setUTCDate(day.getUTCDate()-1);
  day.setUTCHours(4,0,0,0);
  const start = new Date(day);
  start.setUTCDate(start.getUTCDate() - (start.getUTCDay()+6)%7);
  const firstReset = new Date(start.getTime()+7*86400000);
  if (needed <= 0) return {weeksNeeded:0,totalPulls:0,ticketPulls:0,paidPulls:0,diamonds:0,arrivalDate:[jst.getUTCFullYear(),jst.getUTCMonth()+1,jst.getUTCDate(),jst.getUTCHours()].join('/')};
  if (!plan) return null;
  let evHundredths = 0, totalPulls = 0, ticketPulls=0, paidPulls=0;
  for (let week=1; week<=10000; week++) {
    let prev = week === 1 ? count : 0;
    let free = week === 1 ? (firstReset-day)/86400000 - Number(used): 7;
    for (let n=prev+1;n<=plan;n++) {
      totalPulls++;
      if (free>0) free--; else if(tickets>0) {tickets--;ticketPulls++;} else paidPulls++;
      until--;
      if (until===0) {evHundredths+=1000;until=10;} else evHundredths+=12;
      if (n===4 || n===15) evHundredths+=200;
      if (n===25 || n===35) evHundredths+=300;
    }
    if(evHundredths>=needed*100) {
      const boundary = new Date(firstReset.getTime()+(week-1)*7*86400000);
      return {weeksNeeded:week,totalPulls,ticketPulls,paidPulls,diamonds:paidPulls*300,arrivalDate:[boundary.getUTCFullYear(),boundary.getUTCMonth()+1,boundary.getUTCDate(),4].join('/')};
    }
  }
  throw new Error('reference exceeded bound');
}

function check(a) { assert.deepEqual(calculate(...a),reference(...a),JSON.stringify(a)); }
const fixed = [
  [3,35,true,0,6,34,sunday],  // 1 paid draw, 3 guaranteed mileage
  [3,35,false,0,6,34,sunday], // free remaining
  [3,35,true,1,6,34,sunday],  // ticket substitutes paid
  [3,35,true,0,6,35,sunday],  // already claimed 35 reward
  [20,35,true,0,2,34,sunday], // guarantee carries across boundary
  [11,3,false,0,10,2,sunday], // small custom plan, free draws capped
  [32,15,true,5,6,19,sunday], // exceeded plan; wait until next week
  [1,0,true,0,1,34,sunday],  // no future draws planned
  [0,0,true,0,1,34,sunday],  // already reached
  [3,35,false,0,6,34,'2026-12-27T18:59:00Z'], // Mon 03:59
  [3,35,false,0,6,0,'2026-12-27T19:00:00Z'], // Mon 04:00
  [48,15,false,10,3,8,'2026-12-29T02:00:00Z'],
  [1,1,true,0,10,1,sunday],
  [3,35,true,0,6,100,sunday]
];
fixed.forEach(check);
assert.equal(calculate(...fixed[0]).diamonds,300);
assert.equal(calculate(...fixed[0]).weeksNeeded,1);
assert.equal(calculate(...fixed[0]).arrivalDate,'2026/12/28/4');

let seed=0x51bd07;
const rand = n => { seed=(Math.imul(seed,1664525)+1013904223)>>>0; return Math.floor(seed / 4294967296 * n); };
for(let i=0;i<6000;i++){
  const instant = new Date(Date.UTC(2026,11,21+rand(14),rand(24),rand(60))).toISOString();
  check([rand(501),rand(71),Boolean(rand(2)),rand(121),1+rand(10),rand(100),instant]);
}

// Exercise deployed-page rendering with actual input/control IDs, not a visual browser.
const ids = app.elements;
const s = key => ids.get(key).textContent;
app.run('state={...defaultState(),weeklyPullCount:34,weeklyPullsPlan:35,usedTodayFree:true,gachaTickets:0,pullsUntilGuaranteed:6};targetCrystals=3;renderGachaPlan();');
assert.equal(s('estimatedDiamonds'),'300個');
assert.equal(s('planDiamonds'),'300個');
assert.equal(s('planGuaranteed'),'3個');
assert.equal(s('planExpectedTotal'),'3.12個');
assert.equal(s('weeksNeeded'),'今週中');
assert.match(s('expectedArrivalDate'),/2026\/12\/28.*04:00前/);
app.run('state.weeklyPullCount=35; renderGachaPlan();');
assert.equal(s('planGuaranteed'),'0個');
assert.equal(s('planRemainingPulls'),'0回');
assert.equal(s('weeksNeeded'),'2週目');
app.run('state.weeklyPullCount=34; renderGachaPlan(); bindPlanEvents();');
ids.get('targetCrystals').handlers.input({target:{value:'0'}});
assert.equal(s('weeksNeeded'),'到達済み');
assert.equal(s('estimatedDiamonds'),'0個');
ids.get('targetCrystals').handlers.input({target:{value:'3'}});
app.run('state.weeklyPullsPlan=0;renderGachaPlan();');
assert.equal(s('weeksNeeded'),'—');
assert.equal(s('estimatedDiamonds'),'—');
assert.equal(ids.get('noPlanWarning').hidden,false);

// Existing storage behavior: only weekly mileage and daily-free flags reset.
const reset = JSON.parse(app.run(`JSON.stringify(applyStateResets({...defaultState(),weeklyPullCount:34,pullsUntilGuaranteed:6,gachaTickets:9,crystals:5,usedTodayFree:true,lastUpdated:"2026-12-27T14:00:00Z"},new Date("2026-12-27T19:00:00Z")))`));
assert.equal(reset.weeklyPullCount,0);
assert.equal(reset.usedTodayFree,false);
assert.equal(reset.pullsUntilGuaranteed,6);
assert.equal(reset.gachaTickets,9);
assert.equal(reset.crystals,5);
assert.match(guide,/今週の残り回数・無料分・週間報酬を反映/);
assert.doesNotMatch(guide,/今週すでに引いた回数は長期の見積もりに入りません/);
console.log('PASS 14 fixed + 6,000 independent per-draw cases; actual UI rendering, reset, guide consistency');
