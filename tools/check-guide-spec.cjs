// node tools/check-guide-spec.cjs [test-directory] [normal-directory]
// Run on local builds only. The diagram opens after going offline.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path');
const builds=process.argv.length>2?process.argv.slice(2):[path.join(__dirname,'../prototype/dist')];

async function check(browser,build){
 const page=await browser.newPage({viewport:{width:360,height:640},isMobile:true,hasTouch:true,
  locale:'ja-JP',reducedMotion:'reduce'});
 page.setDefaultTimeout(6000);
 const errors=[],requests=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('popup',()=>errors.push('別タブ'));
 await page.route('**/*',r=>r.request().url()==='http://game.test/'?
  r.fulfill({path:path.join(build,'index.html')}):r.abort());
 await page.goto('http://game.test/');await page.waitForFunction(()=>menu==='title'&&popup.open);
 await page.evaluate(()=>{
  s=adoptKitten('しらたま','yarn','male','male');enterRoom(s);
  started=true;trial=null;fromTitle=false;close();
  chooseStart(s,'2026-04-17');observeDay(s,Date.now());note(s,'仕事　取引先を訪問した');
  if(!valid(s)||!save(true))throw Error(problem);
  book();
 });
 await page.selectOption('#journalFilter','company');
 const tap=id=>page.locator('#popup [data-act="'+id+'"]').tap();
 await tap('catGuide');
 assert.match(await page.locator('.guideScore').innerText(),/しらたま/);
 assert.match(await page.locator('.specHint').innerText(),/もなか.*試作/);
 const scroll=await page.locator('.guideScroll').evaluate(el=>{el.scrollTop=50;return el.scrollTop});
 const snapshot=()=>page.evaluate(()=>[localStorage.getItem(key),JSON.stringify(s)]);
 const before=await snapshot();
 await page.context().setOffline(true);
 page.on('request',r=>requests.push(r.url()));
 await tap('guideSpec');
 const frame=page.frameLocator('#guideSpecFrame');
 await frame.locator('[data-part=whiskers]').waitFor();
 assert.equal(await page.locator('#guideSpecFrame').getAttribute('sandbox'),'allow-scripts');
 assert(await frame.locator('body').evaluate(()=>{
  try{void parent.localStorage;return false}catch(e){return e.name==='SecurityError'}
 }));
 for(const [width,height] of [[320,568],[360,640],[390,844],[568,320],[844,390],[1280,800]]){
  await page.setViewportSize({width,height});
  const label=width+'×'+height;
  await frame.locator('[data-part=pads]').tap();
  assert.match(await frame.locator('#unit').textContent(),/静音歩行/);
  assert(await frame.locator('#padDetail').isVisible());
  const overflow=await frame.locator('body').evaluate(el=>{
   const errors=[];
   for(const part of el.querySelectorAll('[data-part]')){
    part.click();
    const box=el.querySelector('#remark').getBoundingClientRect();
    if(el.scrollHeight>innerHeight+1||el.scrollWidth>innerWidth+1||box.bottom>innerHeight+1)errors.push(part.dataset.part);
   }
   return errors;
  });
  assert.deepEqual(overflow,[],label);
  const back=await page.locator('[data-act="guideSpecBack"]').boundingBox();
  const identity=await frame.locator('#identity').boundingBox();
  assert(back.x+back.width<=identity.x&&back.y>=0,label);
  await frame.locator('#identity').tap();
  assert.match(await frame.locator('#profile').innerText(),/もなか/);
  assert(await frame.locator('#profile').evaluate(el=>el.scrollHeight<=el.clientHeight+1),label);
  await frame.locator('#dismiss').tap();
  await frame.locator('#prev').tap();
  assert.match(await frame.locator('#tag').textContent(),/爪/);
 }
 await frame.locator('.bearing').press('ArrowRight');
 await frame.locator('.plate[data-angle="15"]').waitFor();
 await frame.locator('#homeView').tap();
 await frame.locator('.plate[data-angle="0"]').waitFor();
 await page.setViewportSize({width:360,height:640});
 await tap('guideSpecBack');
 assert.equal(await page.locator('.guideScroll').evaluate(el=>el.scrollTop),scroll);
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.act),'guideSpec');
 await tap('guideSpec');await page.keyboard.press('Escape');
 await tap('book');
 assert.equal(await page.inputValue('#journalFilter'),'company');
 assert.deepEqual(await snapshot(),before);
 assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
 console.log('PASS '+build+' offline diagram, six layouts, isolated profile, return to manual and journal');
 await page.close();
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
 try{for(const build of builds)await check(browser,build)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
