// node tools/check-neko-spec.cjs [URL]  —  no URL serves the standalone files in Playwright.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');
const url = process.argv[2] || 'http://localhost/neko-spec/';

async function checkRotation(page, selected, touch) {
  const plate = page.locator('.plate');
  const home = page.locator('#homeView');
  const detail = page.locator('#padDetail');
  const waist = plate.locator('button[data-part="waist"]');
  const probes = () => plate.locator('#leaders .leader polyline').evaluateAll(lines =>
    lines.map(line => {
      const p = line.points.getItem(line.points.numberOfItems - 1);
      return [p.x, p.y];
    }));
  const angle = async expected => {
    await page.waitForFunction(target => {
      const a = Number(document.querySelector('.plate').dataset.angle);
      return a >= 0 && a < 360 && Math.abs((a - target + 540) % 360 - 180) < 5;
    }, expected, {timeout:2500});
    // Wait for any synthesized click following release, too.
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
  };
  // Real Chromium input exercises default scrolling, pointer capture and tap synthesis.
  const session = touch && await page.context().newCDPSession(page);
  const send = (type,touchPoints) => session.send('Input.dispatchTouchEvent',{type,touchPoints});
  async function drag(x,y,dx,steps=4) {
    if (session) {
      await send('touchStart',[{x,y}]);
      for (let i=1;i<=steps;i++) await send('touchMove',[{x:x+dx*i/steps,y}]);
      await send('touchEnd',[]);
    } else {
      await page.mouse.move(x,y);
      await page.mouse.down();
      await page.mouse.move(x+dx,y,{steps});
      await page.mouse.up();
    }
  }
  async function turn(direction, expected, part) {
    const expectedPart = part ?? await selected();
    const {x,y,width:w,height:h} = await plate.boundingBox();
    await drag(x+w*(.5-direction*.25),y+h*.55,direction*w*.5);
    await angle(expected);
    assert.equal(await waist.isVisible(),expected===180,'腰は背面でだけ表示します');
    assert.equal(await selected(),expectedPart,'回転後に意図しない部位が選択されました');
  }
  async function checkWaist() {
    assert.match(await waist.innerText(),/腰/);
    const pads = plate.locator('button[data-part="pads"]');
    await pads.tap();
    assert.equal(await selected(),'pads');
    const box = await plate.locator('#drawing').boundingBox();
    const x = box.x + box.width*432/800, y = box.y + box.height*527/800;
    if (touch) await page.touchscreen.tap(x,y);
    else await page.mouse.click(x,y);
    assert.equal(await selected(),'waist','背中の腰を直接タップしても説明が開きません');
    assert.equal(await plate.getAttribute('data-reaction'),'none');
    const rear = new Set();
    for (let i=0; i<9; i++) {
      rear.add(await selected());
      await page.locator('#next').tap();
    }
    assert.equal(rear.size,9);
    assert.equal(await selected(),'waist');
    await page.locator('#next').tap();
    await page.locator('#prev').tap();
    assert.equal(await selected(),'waist');
    await pads.tap();
    assert.equal(await selected(),'pads');
    await waist.tap();
    await angle(180);
    assert.equal(await selected(),'waist');
    assert.match(await page.locator('#tag').innerText(),/腰/);
    const text = await page.locator('#readout').innerText();
    assert.match(text,/トントン/);
    assert.match(text,/噛|かみつ|かむ|カプ|ガブ/);
    assert.equal(await plate.getAttribute('data-reaction'),'none');
    assert.notEqual(await plate.getAttribute('data-mode'),'closeup');
    assert(!await page.locator('#closeUp').isVisible());
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  assert.equal(await plate.getAttribute('data-angle'),'0');
  assert(!await home.isVisible());
  const diagram=page.locator('.diagram');
  assert.doesNotMatch(await diagram.innerText(),/ドラッグ|スワイプ|回転|回[しすせ]|[‹›]/);
  assert.doesNotMatch(await diagram.getAttribute('aria-label'),/ドラッグ|スワイプ|回転/);
  // Keep the angle scale keyboard-accessible without an instruction banner.
  const bearing=plate.getByRole('slider',{name:'猫の向き'});
  await bearing.press('ArrowRight');
  await angle(15);
  assert.equal(await bearing.getAttribute('aria-valuenow'),'15');
  await bearing.press('Home');
  await angle(0);
  assert(!await home.isVisible());
  assert(!await detail.isVisible());
  const front = await probes();
  assert.equal(front.length,8);
  await turn(1,90);
  assert.notDeepEqual(await probes(),front,'引き出し線が正面の位置のままです');
  assert(await home.isVisible());
  // A little fingertip movement still counts as a tap.
  const pad = await page.locator('button[data-part="pads"]').boundingBox();
  await drag(pad.x+pad.width*.5,pad.y+pad.height*.65,2,1);
  await angle(90);
  assert.equal(await selected(),'pads');
  assert(await detail.isVisible());
  const padTitle = await page.locator('#unit').innerText();
  await turn(1,180,'waist');
  assert.notEqual(await page.locator('#unit').innerText(),padTitle);
  await turn(1,270,'pads');
  await turn(1,0);
  await turn(-1,270);
  await turn(-1,180,'waist');
  await checkWaist();
  await home.tap();
  await angle(0);
  assert.equal(await waist.count(),0);
  assert.equal(await plate.getAttribute('data-reaction'),'none');
  assert.equal(await page.locator('#unit').innerText(),padTitle);
  assert.equal(await selected(),'pads');
  assert(await detail.isVisible());
  await page.locator('#next').tap();
  assert.equal(await selected(),'ears');
  assert(!await detail.isVisible());
  if (page.viewportSize().width===390) {
    // Control only the roll. A real finger must still move before any reaction.
    const random = await page.evaluateHandle(() => Math.random);
    const roll = value => page.evaluate(v => {Math.random=()=>v},value);
    const idle = async () => assert.equal(await plate.getAttribute('data-reaction'),'none');
    const {x,y,width:w,height:h} = await plate.boundingBox();
    const finger = (dy,dx=0) => [{x:x+w*.5+dx,y:y+h*dy/800}];
    async function react(dy,dx,value,expected) {
      await roll(value);
      const before = await selected();
      const start = Number(await plate.getAttribute('data-angle'));
      await send('touchStart',finger(dy));
      try {
        await send('touchMove',finger(dy,dx));
        // Even a "none" result must come from the rotated frame.
        await page.waitForFunction(({start,expected}) => {
          const data = document.querySelector('.plate').dataset;
          return Number(data.angle)!==start && data.reaction===expected;
        },{start,expected},{timeout:1500});
        if (expected==='nip') {
          // Still touching the glass, but no longer turning the model.
          await page.waitForFunction(() => document.querySelector('.plate').dataset.reaction==='none',null,{timeout:1500});
        }
      } finally { await send('touchEnd',[]); }
      await angle(start+dx*180/w);
      await idle();
      assert.equal(await selected(),before);
    }
    try {
      await roll(.45);
      await send('touchStart',finger(245));
      await angle(0);
      await idle();
      await send('touchEnd',[]);
      await angle(0);
      await idle();
      await react(245,30,.45,'nip');
      await react(510,-30,.45,'reach');
      await react(245,30,.92,'none');
      await home.tap();
      await angle(0);
      await turn(1,90);
      await turn(1,180,'waist');
      await react(245,30,.45,'none');
      await react(510,-30,.10,'tail');
      await home.tap();
      await angle(0);
      await idle();
      console.log('回転中の甘噛み・前足・しっぽ・無反応と、背面・タップ・静止・指を離した後の抑制 OK');
    } finally {
      await page.evaluate(fn => {Math.random=fn},random);
      await random.dispose();
    }
  }
  if (session) await session.detach();
}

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
  await checkRotation(page, selected, width < 600);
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
  assert(!cycle.includes('waist'),'正面で腰の仕様を表示しています');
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
  console.log(width+'×'+height+' '+(width<600?'タッチ':'マウス')+'回転・背面限定の腰の解説と９部位巡回・正面復帰・肉球の別図・通常８部位・前後の巡回・個体情報の固定と再表示・保存領域の分離 OK');
}

(async () => {
  const executablePath = process.env.CHROMIUM_PATH ||
    ['/usr/bin/chromium', '/usr/bin/chromium-browser'].find(file => fs.existsSync(file));
  const browser = await chromium.launch({executablePath});
  try {
    for (const [w,h] of [[320,568],[390,844],[1280,800]]) await check(browser,w,h);
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
