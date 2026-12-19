// After building prototype/dist, run node tools/check-pages.cjs with Playwright and Chromium.
// For a local rehearsal serve the test-site checkout on 127.0.0.1:3091 and pass --local.
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {devNull} = require('node:os');
if (process.argv.length > 3 || (process.argv[2] && process.argv[2] !== '--local')) {
  console.error('Usage: node tools/check-pages.cjs [--local]');
  process.exit(2);
}
const local = process.argv[2] === '--local';
const publicRoot = 'https://gerupon-lgtm.github.io/sikumilab-tests/';
const root = local ? 'http://127.0.0.1:3091/' : publicRoot;
const dist = path.join(__dirname, '../prototype/dist');
const read = file => fs.readFileSync(path.join(dist, file));
if (!fs.existsSync(path.join(dist, 'manifest.webmanifest'))) {
  console.error('本編のルートで python3 prototype/build.py を実行してください');
  process.exit(1);
}
const version = new URL(JSON.parse(read('manifest.webmanifest')).start_url, root).searchParams.get('v');
if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error('先に prototype で python3 build.py を実行してください');
const entry = 'cat-days/?v=' + version;
const url = new URL(entry, root).href;

const guide = read('README.md').toString();
if (guide !== fs.readFileSync(path.join(dist,'..','README.md'),'utf8') ||
    !guide.split('\n')[0].endsWith('v'+version) ||
    !guide.includes('[検証室で遊ぶ]('+new URL(entry,publicRoot).href+')')) {
  throw Error('配布用 README の内容・版・入口を確認し、python3 prototype/build.py で再生成してください');
}

async function check() {
  let chromium;
  try {
    ({chromium} = require('playwright'));
  } catch (error) {
    if (error.code !== 'MODULE_NOT_FOUND') throw error;
    throw Error('本編のルートで npm ci --prefix tools を実行してください');
  }
  console.log(local ? 'ローカル確認先' : '公開確認先', url);
  const status = execFileSync('curl', ['-sS', '--max-time', '30', '-o', devNull,
    '-w', '%{http_connect} %{http_code}', url], {encoding:'utf8', stdio:['ignore','pipe','pipe']});
  if (status.split(' ')[1] !== '200') throw Error('公開ページのHTTP応答 ' + status);
  // Let Playwright use its installed browser when system Chromium is absent.
  const executablePath = process.env.CHROMIUM_PATH ||
    ['/usr/bin/chromium', '/usr/bin/chromium-browser'].find(file => fs.existsSync(file));
  const browser = await chromium.launch({executablePath});
  try {
    const context = await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const home = await page.goto(root);
    if (!home.ok()) throw Error('検証室の入口 HTTP ' + home.status());
    const link = await page.locator('a[href*="cat-days/"]').first().evaluate(a => a.href);
    if (link !== url) throw Error('検証室のリンクがビルド版と異なります ' + link);
    const response = await page.goto(link);
    if (!response.ok()) throw Error('ゲーム HTTP ' + response.status());
    if (!(await response.body()).equals(read('index.html'))) throw Error('公開HTMLがビルド版と異なります');
    if (await page.locator('footer bdi').textContent() !== 'v' + version) throw Error('画面の版が異なります');
    await page.locator('[data-act="meet"]').click({timeout:10000});
    await page.locator('[data-act="choose-yarn"]').click({timeout:10000});
    await page.locator('#catname').fill('うみ');
    await page.selectOption('#playerGender','female');
    await page.locator('[data-act="begin"]').click({timeout:10000});
    await page.locator('#popup [data-act="lesson-end"]').click({timeout:10000});
    await page.locator('[data-act="skip"]').waitFor({timeout:10000});
    const action = (tab, id) => tab.locator('#popup [data-act="'+id+'"]').click({timeout:10000});
    const toTitle = async tab => {
      await tab.locator('header [data-act="menu"]').click({timeout:10000});
      await action(tab,'saveTitle');
      await tab.locator('#popup').getByText('うみ',{exact:true}).waitFor({timeout:10000});
    };
    await toTitle(page);
    await action(page,'menu');
    const [download] = await Promise.all([page.waitForEvent('download',{timeout:10000}),action(page,'dump')]);
    const file = await download.path();
    const saved = JSON.parse(fs.readFileSync(file,'utf8'));
    if (saved.name!=='うみ' || saved.coatId!=='silver' || saved.adoption?.id!=='yarn' || saved.adoption.gender!=='female') throw Error('お迎えした猫の記録が異なります');
    // Use a clean browser profile so a failed import cannot pass by showing the original cat.
    const other = await browser.newContext();
    try {
      const tab = await other.newPage();
      tab.on('pageerror', e => errors.push(e.message));
      await tab.goto(link);
      await action(tab,'menu');
      const importFile = () => tab.locator('#file').setInputFiles(file);
      await importFile();
      await action(tab,'menu'); // cancel
      await action(tab,'back');
      await tab.locator('#popup [data-act="meet"]').waitFor({timeout:10000});
      await action(tab,'menu');
      await importFile();
      await action(tab,'replace');
      await toTitle(tab);
      const record = () => tab.evaluate(() => localStorage.getItem('sikumilab.cat-days.run.1'));
      const before = await record();
      await action(tab,'lab');
      await action(tab,'compareHome');
      await tab.selectOption('#housePick','garden');
      await tab.selectOption('#agePick','young');
      await action(tab,'homeLogo');
      await tab.locator('#sampleMark .homeLogo').waitFor({timeout:10000});
      await action(tab,'tryHome');
      await tab.locator('header [data-act="menu"]').click({timeout:10000});
      await action(tab,'exit');
      await tab.locator('#popup [data-act="continue"]').waitFor({timeout:10000});
      if (!before || before!==await record()) throw Error('住まいの試遊で元の記録が変わりました');
      console.log('若猫・和室のタイトルと試遊終了後の記録保護 OK');
    } finally { await other.close(); }
    console.log('入口・HTML一致・お迎え・書き出し・別環境での復元取消と復元 OK');
    await page.waitForFunction(() => navigator.serviceWorker?.controller, null, {timeout:60000});
    const worker = await page.evaluate(() => navigator.serviceWorker.controller.scriptURL);
    if (worker !== new URL('sw.js?v=' + version, url).href) throw Error('Service Workerの版が異なります');
    const files = await page.evaluate(async v => {
      const cache = await caches.open('sikumilab-cat-days-' + v);
      return (await cache.keys()).map(r => r.url);
    }, version);
    const expected = ['index.html','icon.svg','manifest.webmanifest',...fs.readdirSync(path.join(dist,'music')).filter(f=>f.endsWith('.mp3')).map(f=>'music/'+f)];
    for (const file of expected) {
      if (!files.includes(new URL(file + '?v=' + version, url).href)) throw Error('キャッシュ不足 ' + file);
    }
    await context.setOffline(true);
    const offline = await page.reload();
    if (!offline.ok() || !offline.fromServiceWorker() || !(await offline.body()).equals(read('index.html'))) throw Error('オフライン再読み込み失敗');
    await page.locator('#popup').getByText('うみ',{exact:true}).waitFor({timeout:10000});
    await action(page,'continue');
    await page.locator('#popup').waitFor({state:'hidden',timeout:10000});
    await page.locator('header #name').filter({hasText:'うみ'}).waitFor({timeout:10000});
    if (local) {
      // Wait for the player controls, including the end of the close-up transition.
      const tap = id => page.locator('#panel [data-act="'+id+'"]:enabled').tap({timeout:30000});
      await tap('skip');
      await tap('food');
      await page.locator('#panel [data-act="serve"]').waitFor({timeout:10000});
      await page.locator('#badge:enabled').waitFor({timeout:10000});
      await tap('serve');
      await page.locator('#panel [data-act="day"]:enabled').waitFor({timeout:45000});
      await tap('toy');
      await tap('leave');
      await tap('day');
      await action(page,'next');
      await page.locator('#time').filter({hasText:'2日目'}).waitFor({timeout:20000});
      await page.locator('#name:enabled').waitFor({timeout:15000});
      await toTitle(page);
      await page.reload();
      await page.locator('#popup').getByText(/うみと暮らす、2日目/).waitFor({timeout:10000});
      await action(page,'continue');
      await page.locator('#panel [data-act="reflect"]').waitFor({timeout:10000});
      console.log('スマホ幅で食事・猫じゃらし・翌朝の保存と再開 OK');
    }
    if (errors.length) throw Error(errors.join('\n'));
    console.log('v' + version, 'Service Worker・キャッシュ' + expected.length + '件・オフライン再読み込み OK');
  } finally {
    await browser.close();
  }
}
check().catch(e => {
  const detail = e.stderr?.toString() || e.message;
  console.error(/CONNECT tunnel failed.*403/i.test(detail)
    ? 'プロキシがHTTPS接続を拒否しました。クラウド環境の許可ドメイン gerupon-lgtm.github.io を確認してください。'
    : detail);
  process.exitCode = 1;
});
