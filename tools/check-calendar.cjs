// Exercise the bundled app in disposable profiles, without a live save or network.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
// Run the actual room caption renderer. Advance only its presentation clock
// so the cat's short glance and both chimes can be reproduced deterministically.
async function checkRoomNotices(page){
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.evaluate(()=>{
  close();started=true;fromTitle=false;
  const revision=s.revision;
  s=adoptKitten('もなか','yarn','female','female');s.revision=revision;
  enterRoom(s);chooseStart(s,'2026-04-06');s.lessonFlags=0;
  const say=$('say');
  let now=performance.now();
  const see=(text)=>{
   if(!say.textContent.includes(text)||say.classList.contains('besideCat'))
    throw Error('Expected visible '+text+' / '+say.textContent);
  };
  const wait=ms=>{for(let left=ms;left>0;left-=100){now+=Math.min(left,100);hud()}};
  try{
   performance.now=()=>now;
   hud();see('床をタップ');
   walkTo(130,161);s.target=null;hud();see('猫を１回');
   learn(learnedTouch);hud();see('猫を２回');
   learn(learnedStroke);hud();
   if(!$('skipGuide').hidden||walkHint())throw Error('learned hints returned');
   if(!tomorrow(s,true))throw Error('morning');
   s.lessonFlags=0;s.prior='selfReturn';s.cat={...bowl};
   trackClock(s);calendarFrame(now);hud();see('手持ち');
   wait(500);s.age=1;hud();
   wait(500);s.guests.bell={i:1,left:30,day:s.day,absent:false};hud();
   visitMenu();now+=10000;close();hud();
   wait(2800);see('手持ち');
   wait(200);see('ちらっと');
   s.age=6;s.catTime+=5;s.guests.bell.left=25;
   wait(2900);see('ちらっと');
   wait(100);see('ピンポーン');
   const door=$('bellTool'),rect=door.getBoundingClientRect();
   if(!$('bonusToast').hidden||door.hidden||
      !door.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)))throw Error('door covered');
   wait(1000);flash('操作への返事',1);hud();see('操作への返事');
   wait(1000);see('ピンポーン');
   wait(1900);see('ピンポーン');
   wait(200);
   if(say.textContent.includes('ピンポーン')||walkHint()||!$('skipGuide').hidden)throw Error('stale notice or day two hint');
   s.guests.bell.left=15;hud();see('もう一度');
   delete s.guests.bell;hud();
   if(say.textContent.includes('ピンポーン'))throw Error('answered bell');
   if(blocked||problem)throw Error(problem);
   if($('bonusToast').hidden)throw Error('missing deferred gift');
   // A new chore ends an idle hint, but the unread notice remains in the
   // phone. The next morning's balance must not return after serving food.
   const advanceTo=ready=>{
    for(let i=0;i<1000&&!ready();i++)tick(s,.02);
    if(!ready())throw Error('care transition stalled: '+s.scene);
    hud();
   };
   standardTrials.add(s);
   activate('cash-book');close();calendarFrame(now);hud();see('退職後の家計');
   activate('visit-menu');activate('water');hud();
   if(say.textContent.includes('退職後の家計'))throw Error('ledger tip covered water');
   advanceTo(()=>s.house.water);see('水を替えた');
   advanceTo(()=>!s.diary.stamp);
   if(say.textContent.includes('退職後の家計')||!phoneNotices(s).some(x=>x.key==='fire'&&!x.read))
    throw Error('stale hint or missing bell item');
   if(!tomorrow(s,true))throw Error('third morning');
   calendarFrame(now);hud();see('手持ち');
   activate('food');hud();advanceTo(()=>s.scene==='food'&&!s.flow);
   activate('serve');advanceTo(()=>s.scene==='room'&&!s.flow&&!s.diary.stamp);
   if(say.textContent.includes('お金の履歴')||roomFeed().queue.some(x=>x.text.includes('お金の履歴')))
    throw Error('balance replayed after breakfast');
   if(blocked||problem)throw Error(problem);
   announceRoom('昨日の通知');s.day++;hud();
   if(say.textContent.includes('昨日の通知'))throw Error('day boundary');
  }finally{delete performance.now}
 });
}
async function run(browser,width){
 const page=await browser.newPage({locale:'ja-JP',timezoneId:'Asia/Tokyo',viewport:{width,height:width>500?820:720},
  serviceWorkers:'block',hasTouch:width<500,isMobile:width<500});
 const errors=[];
 page.setDefaultTimeout(5000);
 page.setDefaultNavigationTimeout(30000);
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
  await checkRoomNotices(page);
  assert.deepEqual(errors,[]);
  console.log('PASS',width,'work, camera, private visitor, leave, read state, restore, room notices');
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
