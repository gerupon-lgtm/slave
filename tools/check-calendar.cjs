// Exercise the bundled app in disposable profiles, without a live save or network.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
async function run(browser,width){
 const page=await browser.newPage({locale:'ja-JP',timezoneId:'Asia/Tokyo',viewport:{width,height:width>500?820:720},
  serviceWorkers:'block',hasTouch:width<500,isMobile:width<500});
 const errors=[];
 page.setDefaultTimeout(5000);
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>new URL(r.request().url()).pathname==='/'?
  r.fulfill({path:path.join(dir,'index.html')}):r.abort());
 await page.goto('http://localhost/');
 await page.waitForFunction(()=>menu==='title'&&popup.open);
 await page.evaluate(()=>{
  s=adoptKitten('もなか','yarn','female','female');enterRoom(s);
  started=true;fromTitle=false;
  if(!save(true))throw Error(problem);
  visitMenu();
 });
 const click=async id=>{
  await page.locator('#popup [data-act="'+id+'"]').first().click();
  assert(await page.evaluate(()=>popup.scrollWidth<=popup.clientWidth+1),'overflow: '+id);
  if(errors.length)throw Error(errors.join('\n'));
 };
 const snapshot=async tag=>{
  if(process.env.CAT_SNAPSHOTS)await page.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,tag+'-'+width+'.png')});
 };
 try{
  await click('notice-list');await click('work-menu');
  await click('work-start');
  await page.locator('#panel [data-act="work-scene"]').click();
  await page.locator('#panel [data-act="work-finish"]').click();
  if(await page.locator('#popup [data-act="work-delegate"]').isVisible())await click('work-delegate');
  assert.equal(await page.evaluate(()=>s.work.phase),'done');
  await page.evaluate(()=>workMenu());await click('work-more');
  await click('office-menu');await snapshot('company');
  await page.evaluate(()=>{
   if(!tomorrow(s,true)||!save(true))throw Error(problem);
   visitMenu();
  });
  await click('cash-book');await click('watch-menu');await click('watch-shop');
  await click('watch-offer-basic');await snapshot('buy');
  await click('watch-buy-basic-0-bed');
  assert.equal(await page.evaluate(()=>wallet(s).coins),2);
  await page.evaluate(()=>workMenu());
  await click('work-start');
  await page.locator('#panel [data-act="work-watch"]').click();await snapshot('watch');
  await page.locator('#panel [data-act="work-back"]').click();
  await page.locator('#panel [data-act="work-finish"]').click();
  if(await page.locator('#popup [data-act="work-delegate"]').isVisible())await click('work-delegate');
  assert.equal(await page.evaluate(()=>s.work.phase),'done');
  assert.equal(await page.evaluate(()=>s.work.phase),'done');
  await page.evaluate(()=>{
   s.company.peer.stage='friends';
   if(!companyChange(s,'visit-3')||!tomorrow(s,true)||!save(true))throw Error(problem);
   workMenu();
  });
  await click('work-more');await click('office-menu');await click('office-mail');await snapshot('mail');
  await page.locator('[data-act="office-welcome"]').click();
  await page.waitForFunction(()=>s.visit?.colleague);
  assert.equal(await page.evaluate(()=>guestName(s,0)),'後輩');
  await page.evaluate(()=>{
   if(!guestStep(s,'open')||!guestStep(s,'bye'))throw Error('visit');
   while(workInfo(s).service<10){workEngaged(s);if(!tomorrow(s,true))throw Error('next')}
   calendarTick(s,Date.now());if(!save(true))throw Error(problem);
   visitMenu();
  });
  await click('notice-list');await snapshot('bell');
  assert.deepEqual(await page.evaluate(()=>s.notices.list.filter(x=>x.key==='leave').map(x=>[x.fresh,x.read])),[[false,false]]);
  await click('notice-read-leave');await click('work-menu');
  assert.deepEqual(await page.evaluate(()=>s.notices.list.filter(x=>x.key==='leave').map(x=>[x.fresh,x.read])),[[false,true]]);
  assert.equal(await page.evaluate(()=>workInfo(s).leave),1);
  await page.reload();await page.waitForFunction(()=>menu==='title'&&started);
  assert.deepEqual(await page.evaluate(()=>[s.notices.list.find(x=>x.key==='leave').read,s.guests.colleague.count,s.guests.people[0].count,s.watch.items?.length||watchItems(s).length]),[true,1,0,1]);
  assert.deepEqual(errors,[]);
  console.log('PASS',width,'work, camera, private visitor, leave, read state, restore');
 }catch(e){
  console.error(width,errors,await page.evaluate(()=>[menu,problem,popup.innerText.slice(0,320)]));
  throw e;
 }finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{for(const width of [390,320,1024])await run(browser,width)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
