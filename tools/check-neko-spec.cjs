// node tools/check-neko-spec.cjs [URL]  —  no URL serves the standalone files in Playwright.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');
const url = process.argv[2] || 'http://localhost/neko-spec/';

async function check(browser, width, height) {
  const page = await browser.newPage({viewport:{width,height}, hasTouch:true, isMobile:width < 600});
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('response', res => { if (res.status() >= 400) errors.push(res.status()+' '+res.url()); });
  if (!process.argv[2]) await page.route(url+'**', route => {
    const file = new URL(route.request().url()).pathname.slice('/neko-spec/'.length) || 'index.html';
    const target = path.join(__dirname, '../neko-spec', file);
    return fs.existsSync(target) ? route.fulfill({path:target}) : route.fulfill({status:404});
  });
  const response = await page.goto(url);
  assert(response.ok(), response.status()+' '+url);
  assert.equal(await page.locator('html').getAttribute('lang'), 'ja');
  assert.match(await page.title(), /猫/);
  await page.evaluate(() => document.fonts.ready);

  const parts = page.locator('button[data-part]');
  const selected = () => page.locator('button[data-part][aria-pressed=true]').getAttribute('data-part');
  const readout = page.locator('#readout');
  assert.equal(await parts.count(), 8);
  assert.equal(await selected(), 'whiskers');
  assert.match(await readout.innerText(), /クリアランスレーダー/);
  assert.match(await readout.innerText(), /お尻/);
  const descriptions = new Set();
  for (const part of await parts.all()) {
    await part.tap();
    assert.equal(await selected(), await part.getAttribute('data-part'));
    assert(await readout.isVisible());
    const text = (await readout.innerText()).trim();
    assert(text);
    descriptions.add(text);
    assert.doesNotMatch(await page.locator('body').innerText(), /空腹度|性格/);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), width+'px 横にはみ出し');
  }
  assert.equal(descriptions.size, 8);

  const cycle = [];
  for (let i=0; i<8; i++) {
    cycle.push(await selected());
    await page.locator('#next').tap();
  }
  assert.equal(new Set(cycle).size, 8);
  assert.equal(await selected(), cycle[0]);
  for (const id of cycle.reverse()) {
    await page.locator('#prev').tap();
    assert.equal(await selected(), id);
  }
  // Tap the illustration itself, including the small markers on the feet.
  const drawing = await page.locator('#drawing').boundingBox();
  for (const [id,x,y] of [['ears',224,96],['eyes',478,222],['whiskers',221,288],
    ['throat',346,378],['belly',366,550],['tail',633,578],['claws',282,697],['pads',460,697]]) {
    await page.touchscreen.tap(drawing.x+x*drawing.width/800, drawing.y+y*drawing.height/800);
    assert.equal(await selected(), id);
  }
  const open = page.locator('#identity');
  const dialog = page.locator('#profile');
  async function checkProfile(){
    await open.tap();
    assert(await dialog.isVisible());
    assert.equal(await dialog.locator('input, select, textarea, form, [contenteditable]').count(),0);
    assert.equal(await dialog.locator('button').count(),1);
    assert.equal(await dialog.locator('#subject').textContent(), 'もなか');
    const text = await dialog.innerText();
    assert.match(text,/茶トラ.*メス.*成猫/);
    assert.match(text,/1日目の朝/);
    assert.match(text,/靴ひも/);
    assert.doesNotMatch(text,/反映する|記入例|性格|空腹度/);
    assert(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth));
    return text;
  }
  const fixed = await checkProfile();
  await page.keyboard.press('ArrowRight');
  await page.locator('#dismiss').tap();
  assert.equal(await selected(),'pads');
  await page.locator('#next').tap();
  assert.equal(await checkProfile(),fixed);
  await page.keyboard.press('Escape');
  assert(!await dialog.isVisible());
  assert.equal(await selected(),'ears');
  await page.reload();
  assert.equal(await checkProfile(),fixed);
  assert.equal(await page.evaluate(() => localStorage.length), 0);
  assert.deepEqual(await page.evaluate(() => indexedDB.databases()), []);
  assert.deepEqual(errors, []);
  await page.close();
  console.log(width+'×'+height+' 部位8か所・解説・前後の巡回・個体情報の固定と再表示・保存領域の分離 OK');
}

(async () => {
  const executablePath = process.env.CHROMIUM_PATH ||
    ['/usr/bin/chromium', '/usr/bin/chromium-browser'].find(file => fs.existsSync(file));
  const browser = await chromium.launch({executablePath});
  try {
    for (const [w,h] of [[320,568],[390,844],[1280,800]]) await check(browser,w,h);
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
