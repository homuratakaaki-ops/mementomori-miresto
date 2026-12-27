/** 時刻境界・旧版互換・隔離ビルド・ブラウザ検証。
 * node scripts/verify-gacha-time.cjs
 * node scripts/verify-gacha-time.cjs --browser
 * ブラウザ検証は playwright（または PLAYWRIGHT_MODULE の絶対パス）が必要。
 * 実データは変更せず OS の一時フォルダ内の隔離コピーだけを変更する。
 */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const ROOT = path.resolve(__dirname, '..');
const gs = require('../js/gacha-status.js');
const detail = require('../js/render-character.js');
const cards = require('../js/render-character-index.js');
const canonical = fs.readFileSync(path.join(ROOT, 'data/mementomori-skills.json'));
const data = JSON.parse(canonical);
// 旧版互換は時刻項目を持たない比較用コピーで検証する。実データと境界検査は変えない。
const compatibilityData = {
  ...data,
  characters: data.characters.map(c => ({
    ...c,
    ...(c.pickupHistory ? { pickupHistory: c.pickupHistory.map(({ startTime, endTime, endTimeSource, ...entry }) => entry) } : {})
  }))
};
const news = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/news.json'), 'utf8'));
const baseline = 'c271f7718c21f764837f174de8d15474e6261035';
const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
let passed = 0;
function test(name, fn) { fn(); passed++; console.log('PASS ' + name); }
const entry = { date: '2026-10-22', startTime: '14:30', endDate: '2026-11-09', endTime: '14:29', endTimeSource: 'テスト用公式告知 2026-10-23確認', kind: '復刻', round: 2 };
const character = { ...data.characters.find(c => c.id === 'cerberus_candy'), pickupHistory: [entry], pickupCount: 2 };

test('終了最終分と終了境界・表示文', () => {
  for (const [time, ongoing] of [['14:28', true], ['14:29', true], ['14:30', false], ['20:00', false]]) {
    const at = `2026-11-09T${time}`;
    assert.equal(gs.isOngoing(entry, at), ongoing);
    assert.equal(gs.gachaStatusText(character, at), ongoing ? '復刻中（〜11/9 14:29）' : '復刻待ち');
    assert.equal(gs.periodSuffix(entry, at), ongoing ? '（開催中〜11/9 14:29）' : '（終了）');
    assert.ok(detail.renderMetaHtml(character, {}, at).includes(`2026/10/22〜11/9${ongoing ? '（開催中〜11/9 14:29）' : '（終了）'}`));
  }
});
test('announcedあり・なしの開始時刻境界', () => {
  for (const announced of [false, true]) {
    const e = { ...entry, announced };
    const c = { ...character, pickupHistory: [e] };
    assert.equal(gs.isOngoing(e, '2026-10-22T14:29'), false);
    assert.equal(gs.isOngoing(e, '2026-10-22T14:30'), true);
    assert.equal(gs.hasPastPickup(c, '2026-10-22T14:29'), false);
    assert.equal(gs.isUpcoming(e, '2026-10-22T14:29'), announced);
  }
});
test('日付繰越・22日安全装置・JST・月単位の旧履歴', () => {
  assert.equal(gs.isOngoing({ ...entry, endTime: '23:59' }, '2026-11-10T00:00'), false);
  assert.equal(gs.isOngoing(entry, '2026-11-09T05:29:59Z'), true);
  assert.equal(gs.isOngoing(entry, '2026-11-09T05:30:00Z'), false);
  const e = { ...entry, announced: true, endDate: undefined, endTime: undefined };
  assert.equal(gs.isOngoing(e, '2026-11-13T14:29'), true);
  assert.equal(gs.isOngoing(e, '2026-11-13T14:30'), false);
  assert.equal(gs.hasPastPickup({ pickupHistory: [{ date: '2026-10', kind: 'PU' }] }, '2026-10-01'), true);
});
test(`時刻項目なしの比較用${compatibilityData.characters.length}体 × 92日 × 6時刻をc271f77と照合`, () => {
  const context = { module: { exports: {} } };
  vm.runInNewContext(git('show', `${baseline}:js/gacha-status.js`), context);
  const old = context.module.exports;
  const mismatches = [];
  let count = 0;
  function snapshot(api, c, at) {
    return JSON.stringify({ status: api.gachaStatus(c, at), past: api.hasPastPickup(c, at),
      warnings: api.announcementWarnings(c, at), rounds: (c.pickupHistory || []).map(e => ({
        ongoing: api.isOngoing(e, at), upcoming: api.isUpcoming(e, at), suffix: api.periodSuffix(e, at)
      })) });
  }
  for (let day = Date.parse('2026-10-01'); day <= Date.parse('2026-12-31'); day += 86400000) {
    for (const time of ['00:00', '06:00', '14:29', '14:30', '15:00', '23:59']) {
      const at = new Date(day).toISOString().slice(0, 10) + 'T' + time;
      for (const c of compatibilityData.characters) {
        count++;
        if (snapshot(old, c, at) !== snapshot(gs, c, at)) mismatches.push(`${c.id} ${at}`);
      }
    }
  }
  console.log(`  ${count}比較 / 不一致${mismatches.length}件`);
  assert.deepEqual(mismatches, []);
});
test('未来表示の重複除去・複数回・予定の再出現', () => {
  const c = { ...character, pickupHistory: [entry, { ...entry, date: '2026-11-20', endDate: '2026-11-30', announced: true }] };
  const timeline = gs.displayTimeline(c.pickupHistory, '2026-11-09T14:29', at => {
    const s = gs.gachaStatus(c, at); return { text: s.text, cls: s.state };
  });
  assert.deepEqual(timeline.map(t => t.at), ['2026-11-09T14:30:00+09:00', '2026-11-20T14:30:00+09:00', '2026-11-30T14:30:00+09:00']);
  assert.equal(timeline[0].cls, 'upcoming');
  assert.match(detail.renderMetaHtml(c, {}, '2026-11-09T14:29'), /class="badge upcoming"[^>]* hidden>/);
  assert.equal(gs.displayTimeline([entry], '2026-12-01', () => ({ text: '同じ', cls: '' })).length, 0);
});

const outputRoot = path.join(ROOT, '.local-verify');
fs.mkdirSync(outputRoot, { recursive: true });
// build-ads は配下のHTMLも走査するため、隔離コピーはリポジトリの外に置く。
const fixture = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'miresto-gacha-time-'));
process.on('exit', () => {
  const parent = path.resolve(require('node:os').tmpdir());
  if (path.dirname(path.resolve(fixture)) === parent && path.basename(fixture).startsWith('miresto-gacha-time-')) {
    fs.rmSync(fixture, { recursive: true, force: true });
  }
});
const files = git('ls-files', '-z').split('\0').filter(Boolean);
for (const file of [...files, 'js/gacha-switch.js']) {
  const dest = path.join(fixture, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(ROOT, file), dest);
}
const fixtureJson = path.join(fixture, 'data/mementomori-skills.json');
function build(at, expected = 0) {
  const env = { ...process.env };
  delete env.MIRESTO_NOW; delete env.MIRESTO_TODAY;
  if (at) env.MIRESTO_NOW = at;
  const result = spawnSync(process.execPath, ['scripts/build-character-pages.mjs'], { cwd: fixture, env, encoding: 'utf8' });
  assert.equal(result.status, expected, result.stdout + result.stderr);
  return result;
}
function writeFixture(e) {
  const copy = JSON.parse(canonical);
  Object.assign(copy.characters.find(c => c.id === character.id), { pickupHistory: [e], pickupCount: 2 });
  fs.writeFileSync(fixtureJson, JSON.stringify(copy, null, 2));
}
const indexPath = 'pages/characters/index.html';
const detailPath = `pages/characters/${character.pageSlug}.html`;
const read = p => fs.readFileSync(path.join(fixture, p), 'utf8');
const hash = p => createHash('sha256').update(fs.readFileSync(path.join(fixture, p))).digest('hex');
test('時刻項目なしの比較用データ・同一日時で旧新ロジックの生成HTMLは差0（許可した属性・読み込み・hidden CSS以外の差0）', () => {
  const at = '2026-10-23T12:00';
  const tempRoot = path.resolve(require('node:os').tmpdir());
  const oldFixture = fs.mkdtempSync(path.join(tempRoot, 'miresto-gacha-time-old-'));
  try {
    fs.writeFileSync(fixtureJson, JSON.stringify(compatibilityData, null, 2));
    fs.cpSync(fixture, oldFixture, { recursive: true });
    for (const file of ['js/gacha-status.js', 'js/render-character.js',
      'js/render-character-index.js', 'scripts/build-character-pages.mjs']) {
      let source = git('show', `${baseline}:${file}`);
      if (file === 'js/render-character-index.js') {
        // 比較対象は開催判定。新キャラのリンク有無は旧新で同じ入力にする。
        // 固定された旧commitの一覧だと、新規slugだけ「準備中」になり無関係な差を生む。
        const pages = /const EXISTING_PAGES = \[[^\]]*\];/;
        assert.match(source, pages, '旧rendererのページ一覧が見つからない');
        source = source.replace(pages, `const EXISTING_PAGES = ${JSON.stringify(cards.EXISTING_PAGES)};`);
      }
      fs.writeFileSync(path.join(oldFixture, file), source);
    }
    const env = { ...process.env, MIRESTO_NOW: at };
    delete env.MIRESTO_TODAY;
    const result = spawnSync(process.execPath, ['scripts/build-character-pages.mjs'], {
      cwd: oldFixture, env, encoding: 'utf8'
    });
    assert.equal(result.status, 0, '旧ロジックの現行データビルド失敗\n' + result.stdout + result.stderr);
    build(at);
    // 詳細ページはSEO・スキル折り畳み等の変更がある。旧版の開催欄は別に保存し、
    // 全文比較用には同じ現行テンプレートに旧版の判定APIを注入して再生成する。
    const legacyStatus = require(path.join(oldFixture, 'js/gacha-status.js'));
    const previous = new Map();
    const meta = html => {
      const rows = [...html.matchAll(/<div class="meta-row" id="characterMeta">([^\n]*?)<\/div>/g)];
      assert.equal(rows.length, 1, 'characterMeta は1件必要');
      return rows[0][1]
        .replace(/ data-gacha-timeline="[^"]*"/g, '')
        .replace(/<span class="badge (?:active|upcoming)" hidden><\/span>/g, '')
        .replace(/<details class="pickup-history"><summary>PU履歴<\/summary>(<span class="badge">[^<]+<\/span>)<\/details>/g, '$1')
        .replace(/(\d+回目)（星の導き）/g, '$1');
    };
    for (const c of compatibilityData.characters) {
      const file = 'pages/characters/' + (c.pageSlug || c.id) + '.html';
      const old = fs.readFileSync(path.join(oldFixture, file), 'utf8');
      // 旧版にない開催中バッジは旧判定の文言・有無と照合してから取り除く。
      const status = legacyStatus.gachaStatus(c, at);
      const currentMeta = meta(read(file));
      const live = /<span class="badge active">([^<]+)<\/span>/g;
      assert.deepEqual([...currentMeta.matchAll(live)].map(m => m[1]),
        status.state === 'ongoing' ? [status.text] : [], file + ' 開催中バッジ');
      assert.equal(currentMeta.replace(live, ''), meta(old), file + ' 旧版の開催情報と不一致');
      previous.set(file, read(file));
    }
    // ブラウザ配信用JSを変えず、隔離ビルドのNodeだけで旧判定を使う。
    const preload = path.join(oldFixture, 'legacy.cjs');
    fs.writeFileSync(preload, "Object.assign(require(" + JSON.stringify(path.join(fixture, 'js/gacha-status.js')) +
      "), require('./js/gacha-status.js'));");
    const legacy = spawnSync(process.execPath, ['-r', preload, 'scripts/build-character-pages.mjs'],
      { cwd: fixture, env, encoding: 'utf8' });
    assert.equal(legacy.status, 0, legacy.stdout + legacy.stderr);
    for (const [file, html] of previous) assert.equal(read(file), html, file + ' 現行テンプレート全文差');
    build(at);

    const links = [];
    for (const c of compatibilityData.characters) {
      const slug = c.pageSlug || c.id;
      for (const card of read('pages/characters/' + slug + '.html').split('<article class="skill-card" id="skill-').slice(1)) {
        for (const [, key] of card.matchAll(/href="\.\.\/mechanics\.html#([^"]+)"/g)) {
          assert.equal(key, slug + '-' + card.split('"')[0]);
          assert.ok(read('pages/mechanics.html').includes('<section id="' + key + '">'));
          links.push(key);
        }
      }
    }
    assert.deepEqual(links.sort(), ['cordie-4', 'florence-1', 'merlin-3', 'merlin-4', 'rustica_winter-1', 'soltina-4']);
    const strip = html => html
      .replace(/<div class="summary">[^<>]*(?:<br>)?<a href="\.\.\/mechanics\.html#[\w-]+">[^<>]+<\/a><\/div>/g, '')
      .replace(/<!-- pairs:assets -->.*?<!-- \/pairs:assets -->\n/g, '')
      .replace(/<!-- pairs:start -->[\s\S]*?<!-- pairs:end -->\n/g, '')
      .replace(/\r\n/g, '\n')
      // 2026-11-07承認：星の導きの種別明記は開催時刻判定と無関係。新テストで表示を別検査する。
      .replace(/(\d+回目)（星の導き）/g, '$1')
      // 所属アルカナ欄とジャンプは旧ビルドが生成しないため、開催判定の比較から外す。
      .replace(/<!-- arcana:affiliation -->[\s\S]*?<!-- \/arcana:affiliation -->\n/g, '')
      .replace(/<!-- arcana:jump -->[\s\S]*?<!-- \/arcana:jump -->\n/g, '')
      // 専用武器パッシブ欄は開催判定と無関係。旧ビルドが出さない当該欄だけ比較から外す。
      .replace(/[ \t]*<!-- dedicated-weapon:passive -->[\s\S]*?<!-- \/dedicated-weapon:passive -->\n/g, '')
      // 計測タグ（GA4）は開催判定と無関係で、比較元の旧ビルドが書き出さないので比較から外す
      .replace(/[ \t]*<!-- ga:head -->[\s\S]*?<!-- \/ga:head -->\n/g, '')
      .replace(/  <script src="\.\.\/\.\.\/js\/gacha-switch\.js\?v=[^"]+" defer><\/script>\n/g, '')
      // TOPの開催中欄は旧ビルドに生成処理がない。この欄だけ別の境界テストで検証する。
      .replace(/<!-- top-gacha:begin -->[\s\S]*?<!-- top-gacha:end -->/g, '')
      .replace(/ data-gacha-timeline="[^"]*"/g, '')
      .replace(/\?v=[a-f0-9]{8}/g, '')
      .replace(/    \.badge\[data-gacha-timeline\]\[hidden\] \{ display: none; \}\n\n/g, '');
    // 旧版のカードに一覧更新分だけを加え、順序・日付も含めて照合する。
    function expectedIndex(html) {
      const card = /<article class="card">[\s\S]*?<\/article>/g;
      const original = html.match(card);
      assert.equal(original.length, compatibilityData.characters.length);
      const expected = compatibilityData.characters.map((c, i) => {
        const date = (c.pickupHistory || []).find(h => h.kind === '初回実装' || (h.kind === 'PU' && h.round === 1))?.date || '';
        const time = date ? '              <time datetime="' + date + '">初登場 ' + date.replaceAll('-', '.') + '</time>\n' : '              \n';
        const markup = original[i]
          .replace('<article class="card">', `<article class="card" data-card-attribute="${c.attribute}">`)
          .replace('            </div>', time + '            </div>')
          .replace(/(<a class="button [^>]+)>/, (_, link) => link + ` aria-label="${c.name}の詳細">`);
        return { date, markup };
      }).sort((a, b) => b.date.localeCompare(a.date));
      let i = 0;
      return html.replace(card, () => expected[i++].markup);
    }
    const changed = [];
    // アルカナ一覧は旧版ビルドが生成しないページで、開催判定は verify-arcana-gacha.cjs が検証するため比較から外す
    for (const file of files.filter(f => f.endsWith('.html') && !f.startsWith('pages/arcana/'))) {
      const oldHtml = fs.readFileSync(path.join(oldFixture, file), 'utf8');
      const current = read(file);
      if (previous.has(file)) continue; // 上で旧開催欄と現行テンプレート全文を照合済み
      if (strip(current) !== strip(file === indexPath ? expectedIndex(oldHtml) : oldHtml)) changed.push(file);
    }
    console.log(`  表示文・その他の差 ${changed.length}ページ`);
    assert.deepEqual(changed, []);
    const before = files.map(hash);
    build(at);
    assert.deepEqual(files.map(hash), before);
  } finally {
    fs.writeFileSync(fixtureJson, canonical);
    if (path.dirname(path.resolve(oldFixture)) === tempRoot && path.basename(oldFixture).startsWith('miresto-gacha-time-old-')) {
      fs.rmSync(oldFixture, { recursive: true, force: true });
    }
  }
});
test('冬ルスティカの専用武器補足は対象ページだけに出る', () => {
  build('2026-12-14T21:25');
  const p = 'pages/characters/rustica_winter.html';
  const section = read(p).match(/<!-- dedicated-weapon:passive -->([\s\S]*?)<!-- \/dedicated-weapon:passive -->/);
  assert.ok(section);
  assert.match(section[1], /専用武器：冬暁のインジェミスコ/);
  assert.match(section[1], /攻撃力\+18% \/ 命中\+10% \/ クリティカル耐性\+10%/);
  assert.match(read(p), /7ターン目以降に発動した場合[^\n]+物理<span class="ratio">680%<\/span>×4回（倍率合計2720%）/);
  const actual = files.filter(f => f.startsWith('pages/characters/') && f.endsWith('.html') && read(f).includes('<!-- dedicated-weapon:passive -->'));
  const expected = data.characters.filter(c => c.showWeaponPassive === true)
    .map(c => 'pages/characters/' + (c.pageSlug || c.id) + '.html').sort();
  assert.deepEqual(actual.sort(), expected);
  for (const file of expected) {
    const html = read(file);
    assert.equal(html.split('<!-- dedicated-weapon:passive -->').length, 2, file);
    if (file !== p) assert.ok(!html.includes('冬暁のインジェミスコ'), file);
  }
  assert.match(read('pages/characters/enuma_elish.html'), /専用武器：双星の叙事詩/);
});
test('不正な時刻・終了日欠落・出典欠落・開始終了逆転でビルド停止', () => {
  for (const [patch, message] of [
    [{ endDate: undefined }, 'endDate が必要'], [{ endTimeSource: '' }, 'endTimeSource'],
    [{ endTimeSource: undefined }, 'endTimeSource'], [{ startTime: '24:00' }, 'HH:MM'],
    [{ endTime: '14:60' }, 'HH:MM'], [{ endTime: 1429 }, 'HH:MM'],
    [{ date: '2026-11-09', startTime: '14:30' }, '開始が終了より後']
  ]) {
    writeFixture({ ...entry, ...patch });
    const before = hash(detailPath);
    const result = build('2026-11-09T14:29', 1);
    assert.ok((result.stdout + result.stderr).includes(message));
    assert.equal(hash(detailPath), before);
  }
});
const snapshots = new Map();
test('テストデータの境界前後を実ビルドし一覧・詳細を共有描画と照合', () => {
  writeFixture({ ...entry, announced: true });
  for (const at of ['2026-10-22T14:29', '2026-10-22T14:30', '2026-11-09T14:29', '2026-11-09T14:30']) {
    build(at);
    const c = { ...character, pickupHistory: [{ ...entry, announced: true }] };
    assert.ok(read(indexPath).replace(/\r\n/g, '\n').includes(cards.renderCard(c, at).trim()));
    assert.ok(read(detailPath).includes(detail.renderMetaHtml(c, news, at)));
    const top = read('index.html').match(/<!-- top-gacha:begin -->([\s\S]*?)<!-- top-gacha:end -->/)[1];
    const row = [...top.matchAll(/<a class="gacha-row"[^>]*href="\.\/pages\/characters\/([^"]+)">([\s\S]*?)<\/a>/g)]
      .find(match => match[1] === `${character.pageSlug}.html`);
    assert.equal(Boolean(row && !/<span class="gacha-kind"[^>]* hidden>/.test(row[2])), gs.isOngoing(entry, at), `TOP ${at}`);
    snapshots.set(at, { index: read(indexPath), detail: read(detailPath) });
  }
  const before = files.map(hash);
  build('2026-11-09T14:30');
  assert.deepEqual(files.map(hash), before);
});

async function browserTests() {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const http = require('node:http');
  let current = snapshots.get('2026-11-09T14:29');
  const server = http.createServer((req, res) => {
    const relative = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).slice(1);
    const full = path.resolve(fixture, relative);
    if (!full.startsWith(fixture + path.sep)) { res.writeHead(403).end(); return; }
    try {
      const content = relative === indexPath ? current.index : relative === detailPath ? current.detail : fs.readFileSync(full);
      const ext = path.extname(full);
      res.setHeader('Content-Type', ({ '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json' })[ext] || 'application/octet-stream');
      res.end(content);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_BIN });
    const base = `http://127.0.0.1:${server.address().port}/`;
    const context = await browser.newContext();
    await context.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort());
    async function open(file, at, ctx = context) {
      const page = await ctx.newPage();
      await page.clock.install({ time: new Date(at + '+09:00') });
      await page.goto(base + file);
      return page;
    }
    const card = p => p.locator('.card').filter({ has: p.locator(`a[href="./${character.pageSlug}.html"]`) }).locator('.badge').nth(1);
    const state = async (page, type) => type === 'index' ? card(page).evaluate(e => ({ text: e.textContent, cls: e.className, hidden: e.hidden }))
      : page.locator('#characterMeta .badge').evaluateAll(es => es.filter(e => !e.hidden).map(e => ({ text: e.textContent, cls: e.className })));
    for (const [before, after, clock] of [
      ['2026-10-22T14:29', '2026-10-22T14:30', '2026-10-22T14:29:50'],
      ['2026-11-09T14:29', '2026-11-09T14:30', '2026-11-09T14:29:50']
    ]) {
      current = snapshots.get(before);
      for (const [type, file] of [['index', indexPath], ['detail', detailPath]]) {
        const page = await open(file, clock);
        await page.clock.runFor(10000);
        const switched = await state(page, type);
        current = snapshots.get(after);
        const staticPage = await open(file, after + ':00');
        assert.deepEqual(switched, await state(staticPage, type));
        await staticPage.close();
        current = snapshots.get(before);
        if (type === 'detail' && before.startsWith('2026-10-22')) {
          assert.equal(await page.locator('#characterMeta .upcoming').isVisible(), false);
        }
        if (type === 'index') {
          await page.locator(`[data-attribute="${character.attribute}"]`).click();
          assert.deepEqual(await state(page, type), switched);
        }
        await page.close();
      }
    }
    console.log('PASS page.clock開始・終了境界 / 静的HTML一致 / 属性タブ再描画');
    // 再描画した新しいカードにもタイマーが登録されること。
    current = snapshots.get('2026-11-09T14:29');
    const rerender = await open(indexPath, '2026-11-09T14:29:50');
    await rerender.locator(`[data-attribute="${character.attribute}"]`).click();
    await rerender.clock.runFor(10000);
    assert.equal(await card(rerender).textContent(), '復刻待ち');
    await rerender.close();
    // タイマーを進めず壁時計だけを変え、visibilitychange経由で追従させる。
    for (const [type, file] of [['index', indexPath], ['detail', detailPath]]) {
      const resumed = await open(file, '2026-11-09T14:29:50');
      await resumed.evaluate(() => {
        Object.defineProperty(document, 'hidden', { configurable: true, value: true });
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await resumed.clock.setSystemTime(new Date('2026-11-09T14:30:00+09:00'));
      await resumed.evaluate(() => {
        Object.defineProperty(document, 'hidden', { configurable: true, value: false });
        document.dispatchEvent(new Event('visibilitychange'));
      });
      const delayedLoad = await open(file, '2026-11-09T14:30:00');
      assert.deepEqual(await state(resumed, type), await state(delayedLoad, type));
      if (type === 'index') assert.equal(await card(resumed).textContent(), '復刻待ち');
      else assert.ok((await resumed.locator('#characterMeta').textContent()).includes('（終了）'));
      await delayedLoad.close();
      await resumed.close();
    }
    console.log('PASS 一覧再描画後タイマー / 非表示→復帰イベント');
    const noJs = await browser.newContext({ javaScriptEnabled: false });
    for (const [type, file] of [['index', indexPath], ['detail', detailPath]]) {
      const staticPage = await noJs.newPage();
      await staticPage.goto(base + file);
      if (type === 'index') assert.equal(await card(staticPage).textContent(), '復刻中（〜11/9 14:29）');
      else assert.ok((await staticPage.locator('#characterMeta').textContent()).includes('（開催中〜11/9 14:29）'));
    }
    await noJs.close();
    const broken = await context.newPage();
    await broken.clock.install({ time: new Date('2026-11-09T14:30:00+09:00') });
    await broken.setContent('<span class="badge" data-gacha-timeline="broken">静的</span><span class="badge" id="partial">静的</span>');
    await broken.locator('#partial').evaluate(el => el.dataset.gachaTimeline = JSON.stringify([
      { at: '2026-11-09T14:30:00+09:00', text: '適用禁止', cls: 'badge' },
      { at: '2026-11-09T24:30:00+09:00', text: '', cls: 'badge' }
    ]));
    await broken.addScriptTag({ path: path.join(ROOT, 'js/gacha-switch.js') });
    assert.deepEqual(await broken.locator('span').allTextContents(), ['静的', '静的']);
    await broken.close();
    console.log('PASS JS無効 / 壊れた属性の静的表示保持');
    for (const width of [320, 390, 1280]) {
      for (const [type, file] of [['index', indexPath], ['detail', detailPath]]) {
        const page = await open(file, '2026-11-09T14:29:00');
        await page.setViewportSize({ width, height: 900 });
        const target = type === 'index' ? card(page) : page.locator('#characterMeta');
        await target.scrollIntoViewIfNeeded();
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        const box = await target.boundingBox();
        assert.ok(box.x >= 0 && box.x + box.width <= width);
        await page.screenshot({ path: path.join(outputRoot, `gacha-time-${type}-${width}.png`) });
        await page.close();
      }
    }
    console.log('PASS 320/390/1280px スクリーンショット6枚');
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
}
(async () => {
  if (process.argv.includes('--browser')) await browserTests();
  assert.deepEqual(fs.readFileSync(path.join(ROOT, 'data/mementomori-skills.json')), canonical);
  console.log(`${passed} groups passed; temporary fixture removed on exit`);
})().catch(error => { console.error(error); process.exitCode = 1; });
