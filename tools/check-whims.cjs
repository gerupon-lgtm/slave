// Play with an isolated save. Reading menus must not consume a cat's invitation.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {chromium}=require('playwright');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
  const page=await browser.newPage({viewport:{width:375,height:667},locale:'ja-JP',hasTouch:true,isMobile:true,
   timezoneId:'Asia/Tokyo',serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>new URL(r.request().url()).pathname==='/'?r.fulfill({path:path.join(dir,'index.html')}):r.abort());
  await page.goto('http://localhost/',{timeout:60000});
  await page.waitForFunction(()=>menu==='title'&&popup.open);
  const tap=async id=>{
   const selector=await page.evaluate(()=>popup.open)?'#popup ':'';
   await page.locator(selector+'[data-act="'+id+'"]:visible').first().tap({timeout:8000});
   await page.waitForTimeout(220);
  };
  await page.evaluate(()=>{
   close();started=true;fromTitle=false;
   s=adoptKitten('もなか','yarn','female','female');enterRoom(s);chooseStart(s,'2026-04-06');
   note(s,diaryLines.food.serve);
   if(!tomorrow(s))throw Error('Second morning');
   s.lessonFlags=19;s.greeting=20;
   s.guests.seen=s.day;s.age=45;s.life.birdIn=-1;s.house.quizAt=40;restCat(s,20);s.life.time=.5;
   if(!offerQuiz(s)||!valid(s)||!save(true))throw Error('Invitation setup '+problem);
   reviewFrame();hud();
  });
  const offer=await page.evaluate(()=>s.quizInvite);
  const join=page.locator('#reviewInvite button');
  await tap('book');
  const paused=await page.evaluate(()=>s.catTime);
  await tap('journal-topics');await tap('journal-daily');
  assert.equal(await page.evaluate(()=>s.catTime),paused);
  assert.equal(await page.evaluate(()=>s.quizInvite),offer);
  await tap('back');await tap('phone');await tap('phoneClose');
  assert.equal(await page.evaluate(()=>s.quizInvite),offer);
  await join.waitFor({state:'visible',timeout:4000});
  await page.evaluate(()=>{
   // End the actual invitation on the same tick as the end of the rest.
   s.life.pause=s.life.time+.01;
   s.catTime=s.quizInvite-.01;tick(s,.02);reviewFrame();hud();
   if(s.quizInvite||!save(true))throw Error('Quiz timeout '+problem);
  });
  await page.evaluate(()=>{
   restCat(s,60);s.cat={x:295,y:148};s.p={x:118,y:217};
   inviteDuel(s,'rollBall');hud();
   if(challengeDuration<10||challengeDuration>12||$('say').textContent.includes('足もと'))throw Error('Ball still rolling');
   momentTick(s,2);hud();
   if(!$('say').textContent.includes('足もと')||s.cat.x!==295)throw Error('Ball at player');
   momentTick(s,challengeDuration-3);hud();
   if(dojoOffer(s)!=='rollBall'||dist(s.cat,rollGoal(s))>1||!valid(s))throw Error('Cat fetching ball');
  });
  await tap('passDuel');
  assert.equal(await page.evaluate(()=>indexJournal(s).kinds.get('whim').length),1);
  await page.evaluate(()=>{
   for(let i=0;i<2;i++){
    inviteDuel(s,'rollBall');s.life.time=challengeDuration-.01;tick(s,.02);
   }
   if(!save(true))throw Error('Save '+problem);
  });
  await tap('book');
  await page.locator('#journalFilter').selectOption('whim');
  assert.equal(await page.locator('.journalRows p').count(),2);
  assert((await page.locator('.journalRows').innerText()).includes('ボール'));
  await page.reload({timeout:60000});
  await page.waitForFunction(()=>menu==='title'&&popup.open);
  await tap('continue');await tap('book');
  await page.locator('#journalFilter').selectOption('whim');
  assert.equal(await page.locator('.journalRows p').count(),2);
  await tap('back');
  for(const [width,height] of [[320,568],[375,667],[412,784],[390,844]]){
   await page.setViewportSize({width,height});
   const metrics=await page.evaluate(()=>{
    const buttons=[...document.querySelectorAll('header button:not(#name,#letterBanner)')];
    if(buttons.length!==5)throw Error('Expected five permanent header actions');
    const card=$('badge');
    const previous=card.getBoundingClientRect().height;
    updateStampBadge(progress(s.diary),false,'食事の付き添い ＋3');
    if(card.scrollWidth>card.clientWidth+1||card.scrollHeight>card.clientHeight+1||
       previous!==card.getBoundingClientRect().height||!card.getAttribute('aria-label').includes('食事の付き添い ＋3'))
     throw Error('Stamp receipt does not fit or is missing');
    hud();
    const date=$('wallDate').getBoundingClientRect(),badge=$('badge').getBoundingClientRect();
    return [date.width>0&&date.left>=badge.right&&date.right<=$('suspend').getBoundingClientRect().left,
     buttons.every(b=>b.offsetWidth>=44&&b.offsetHeight>=44&&b.scrollWidth<=b.clientWidth+1),
     document.documentElement.scrollHeight<=innerHeight+1,$('time').scrollWidth<=$('time').clientWidth+1];
   });
   assert.deepEqual(metrics,[true,true,true,true],width+' footer, header, viewport and clock '+metrics);
  }
  await page.evaluate(()=>{
   const v=structuredClone(s);v.quizInvite=v.catTime+9;
   v.work=freshWork();if(!workBegin(v,true)||v.quizInvite)throw Error('Quiz survived work');
   const count=indexJournal(v).kinds.get('whim').length;
   if(count!==2)throw Error('Work added a memory');
   const notice={until:performance.now()+6500,offer:1};
   transferNotices.set(s,notice);
   const el=$('transferToast');el.hidden=false;
   book();
   if(getComputedStyle(el).visibility!=='hidden')throw Error('Notification behind dialog');
   const deadline=notice.until;
   pausedToasts.now-=9000;close();
   if(notice.until<deadline+9000)throw Error('Notification expired behind dialog');
   el.hidden=true;
  });
  assert.deepEqual(errors,[]);
  console.log('PASS paused invitations, timeout, pass, daily deduplication, journal filter, reload, work, header and banners');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
