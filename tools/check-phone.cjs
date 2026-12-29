// Exercise the shipped entry points on a local isolated copy of the actual build.
const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
async function run(browser,width,height){
 const page=await browser.newPage({viewport:{width,height},serviceWorkers:'block',hasTouch:width<=430,reducedMotion:'reduce',timezoneId:'Asia/Tokyo',locale:'ja-JP'});
 page.setDefaultTimeout(4500);
 page.setDefaultNavigationTimeout(20000);
 const errors=[];page.on('pageerror',e=>errors.push(e.stack));
 await page.route('**/*',r=>new URL(r.request().url()).pathname==='/'?r.fulfill({path:path.join(dir,'index.html')}):r.abort());
 const tap=id=>page.locator('[data-act="'+id+'"]:visible').first().click();
 const snap=async name=>{
  await page.waitForTimeout(120);
  if(process.env.CAT_SNAPSHOTS)await page.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,name+'-'+width+'.png')});
  const result=await page.evaluate(()=>[...document.querySelectorAll('#popup[open],.phoneContent')].map(n=>[menu,n.scrollWidth-n.clientWidth,n.scrollHeight-n.clientHeight]));
  for(const [label,x,y] of result)assert(x<=2&&y<=2,[width,height,label,x,y].join(' '));
 };
 try{
  await page.goto('http://localhost/');await tap('meet');await tap('choose-lace');
  await page.locator('#startDate').fill('2024-02-29');await snap('start');await tap('begin');
  // Dawn itself lasts 4.25 s. Allow for the initial paint and audio startup.
  await page.waitForFunction(()=>s.gameStart&&!s.flow,undefined,{timeout:12000});
  assert.deepEqual(await page.evaluate(()=>[s.gameStart,gameDate(s),s.day,Math.floor(s.clock/3600)]),['2024-02-29','2024-02-29',1,7]);
  await snap('home');
  await tap('phone');await snap('phone');
  assert.deepEqual(await page.locator('.appTile').evaluateAll(tiles=>tiles.map(t=>t.dataset.act)),['work-menu','notice-list']);
  await tap('phoneAll');await snap('phone-all');
  assert.equal(await page.locator('.appTile').count(),9);
  for(const app of ['work-menu','cash-book','social-menu','notice-list','nyasa-menu','phoneChat','phoneGuests','estate-menu','phoneShop']){
   await tap(app);await snap(app);
   assert(await page.evaluate(()=>popup.open&&menu!=='phoneHome'&&popup.classList.contains('inPhone')),app);
   await page.locator('.phoneTop button:first-child').click();
   assert.equal(await page.locator('.phoneTop strong').textContent(),'すべてのアプリ');
   assert.equal(await page.locator('.appTile').count(),9);
  }
  await tap('phoneSimple');assert.equal(await page.locator('.appTile').count(),2);
  await tap('phoneClose');
  const state=await page.evaluate(()=>{
   enterRoom(s);s.meal='empty';s.clock=14*3600;const old=s.clock,initial=s.day;
   const t=Date.now();const before=JSON.stringify([s.work,s.social,s.nyasa,s.budget]);
   resume(s,t+72*3600000);calendarTick(s,t+72*3600000);
   const same=old===s.clock&&initial===s.day&&before===JSON.stringify([s.work,s.social,s.nyasa,s.budget]);
   const ok=valid(s);return [same,ok];
  });
  assert.deepEqual(state,[true,true]);assert.deepEqual(errors,[]);
  console.log('PASS',width,height,'adoption, calendar, nine apps and 72h resume');
 }catch(e){console.error(width,errors,await page.evaluate(()=>[menu,problem,popup.innerText.slice(0,200)]).catch(()=>null));throw e}
 finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 // Load the full game once at a time so a competing first paint cannot delay an input.
 try{
  for(const [w,h] of [[360,640],[390,844],[844,390],[1280,800]])await run(browser,w,h);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
