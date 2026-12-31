const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const url=process.argv[2]||'http://localhost/';
  if(!process.argv[2])await p.route('**/*',r=>new URL(r.request().url()).pathname==='/'?r.fulfill({path:path.join(__dirname,'../prototype/dist/index.html')}):r.abort());
  await p.goto(url+'?morning=holiday&hobby=tv&sample=tv');
  const tap=id=>p.locator('[data-act="'+id+'"]:visible').first().tap();
  p.setDefaultTimeout(60000);
  await p.waitForFunction(()=>typeof holidayActive==='function'&&holidayActive(s)&&s.day===2);
  const info=()=>p.evaluate(()=>[workClock(s),s.scene,menu,holidayActive(s),s.holidayPlay.phase,letterRoomClear(),s.inbox?.items.map(x=>x.title),valid(s),$('say').textContent]);
  console.log(await info());
  assert(await p.evaluate(()=>{
   const at=s.clock;holidayFrame(.5);
   return Math.abs(s.clock-at-wallRate*.5)<.01;
  }));
  const banner=p.locator('#letterBanner');
  await banner.waitFor({state:'visible'});
  console.log(await banner.innerText(),await info());
  assert((await banner.innerText()).includes('NYAIN'));
  await banner.tap();await p.waitForFunction(()=>popup.open);
  const paused=await p.evaluate(()=>s.clock);
  await p.waitForTimeout(400);
  assert.equal(await p.evaluate(()=>s.clock),paused);
  await tap('phoneClose');
  await p.waitForFunction(()=>!popup.open&&holidayActive(s));
  await banner.waitFor({state:'visible'});
  console.log(await banner.innerText(),await info());
  assert((await banner.innerText()).includes('ニャーチューブ'));
  await banner.tap();await tap('phoneClose');
  await p.waitForFunction(()=>holidayActive(s)&&asksForSeconds(s));
  console.log(await info());
  await tap('holiday-tv-food');
  await p.waitForFunction(()=>s.scene==='food'&&!s.flow);
  await tap('serve');
  await p.waitForFunction(()=>s.scene==='room'&&!asksForSeconds(s)&&!s.flow);
  assert(await p.evaluate(()=>valid(s)&&workClock(s)>=1020));
  assert.deepEqual(errors,[]);
  console.log('PASS TV time, both notifications, dinner');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
