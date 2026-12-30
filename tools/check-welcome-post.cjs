// A selected arrival-day memory survives the round trip to the SNS editor.
const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,locale:'ja-JP',timezoneId:'Asia/Tokyo',serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>new URL(r.request().url()).pathname==='/'?r.fulfill({path:path.join(dir,'index.html')}):r.abort());
  await page.goto('http://localhost/');
  await page.waitForFunction(()=>menu==='title'&&popup.open);
  const tap=id=>page.locator('#popup [data-act="'+id+'"]:visible').first().tap({timeout:14000});
  // Reopen the summary after editing and publishing, without pinning the
  // selected pose, advancing the calendar, or spending the time twice.
  await page.setViewportSize({width:320,height:568});
  await page.evaluate(()=>{
   close();started=true;fromTitle=false;s=adoptKitten('もなか','yarn','female','female');enterRoom(s);chooseStart(s,'2026-04-06');
   calendarTick(s,Date.now());
   for(const pose of ['wash','chatter']){roomPhase(s.life,pose);s.life.time=1;collectMoment(s)}
   roomPhase(s.life,'rest');if(!save(true))throw Error(problem);reflection();
  });
  assert(await page.evaluate(()=>{
   const v=structuredClone(s);
   return tomorrow(v,true)&&!v.inbox?.items.some(m=>m.data?.kind==='post');
  }));
  await tap('shot-next');
  const [ref,free]=await page.evaluate(()=>[socialPhotoKey(previewMoment),workInfo(s).remaining]);
  assert(await page.evaluate(()=>popup.scrollHeight<=popup.clientHeight+1&&popup.scrollWidth<=popup.clientWidth+1));
  await tap('shot-welcome');
  assert.equal(await page.evaluate(()=>workInfo(s).remaining),free);
  assert.equal(await page.locator('#socialLine').inputValue(),'もなかをお迎えしました。');
  if(!await page.locator('#socialLine').isVisible())await tap('phoneNext');
  await page.locator('#socialLine').fill('今日からよろしく。');
  await tap('welcome-return');
  assert(await page.evaluate(ref=>socialPhotoKey(previewMoment)===ref&&s.social.drafts.length===1&&!pasted(1),ref));
  await tap('shot-welcome');
  assert.equal(await page.locator('#socialLine').inputValue(),'今日からよろしく。');
  const id=await page.evaluate(()=>s.social.drafts[0].id);
  await tap('social-spend-'+id+'-10-10');await tap('social-publish-'+id);await tap('welcome-return');
  assert(await page.evaluate(([ref,free])=>s.day===1&&socialPhotoKey(previewMoment)===ref&&
   s.social.posts[0].refs[0]===ref&&workInfo(s).remaining===free-10&&!popup.querySelector('[data-act="shot-welcome"]')&&
   !s.inbox?.items.some(m=>m.data?.kind==='post')&&valid(s),[ref,free]));
  assert(await page.evaluate(id=>{
   close();if(!tomorrow(s,true))return false;
   arrivalReaction(s);
   const messages=s.inbox.items.filter(m=>m.data?.kind==='post');
   return messages.length===1&&messages[0].data.post===id&&messages[0].day===2&&
    !s.inbox.items.some(m=>m.data?.kind==='trend')&&valid(s);
  },id));
  console.log('PASS day-one photo, saved draft, return, no double spend, next-day reply');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
