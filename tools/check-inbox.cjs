// Exercise the built game with a touch pointer. Only fixture setup and clock
// jumps use model functions. Read state and navigation go through real buttons.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {chromium}=require('playwright');
const dir=path.resolve(process.argv[2]||'prototype/dist');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,
  locale:'ja-JP',timezoneId:'Asia/Tokyo',serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>errors.push(e.stack));
 const inspect=fn=>p.evaluate(fn);
 const tick=ms=>p.clock.runFor(ms);
 // The game sets up the sample after decoding its sprites. Do not advance
 // the virtual clock until the tab has entered the actual trial.
 const loadTrial=async url=>{
  await p.goto(url,{timeout:60000});
  await p.locator('footer bdi').filter({hasText:'試遊'}).waitFor({state:'attached'});
 };
 const shot=async name=>{
  if(process.env.INBOX_SHOTS)await p.screenshot({path:path.join(process.env.INBOX_SHOTS,name+'.png'),animations:'disabled'});
  assert.deepEqual(errors,[]);
 };
 const fit=async name=>{
  await shot(name);
  assert.deepEqual(await inspect(()=>[...document.querySelectorAll('#popup[open],.phoneContent,.chatAnswers button, .chatWindow')]
   .filter(e=>e.scrollHeight>e.clientHeight+2||e.scrollWidth>e.clientWidth+2).map(e=>[e.className,e.scrollHeight-e.clientHeight,e.scrollWidth-e.clientWidth])),[],name);
 };
 const tap=async id=>{
  const q=/^[.#]/.test(id)?id:'[data-act="'+id+'"]';
  const b=await p.locator(q+':visible').first().boundingBox({timeout:3000});
  assert(b,id);await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await tick(215);
 };
 try{
  await p.route('**/*',r=>new URL(r.request().url()).pathname==='/'?r.fulfill({path:path.join(dir,'index.html')}):r.abort());
  const time=new Date('2026-04-06T07:00:00+09:00');
  await p.clock.install({time});await p.clock.pauseAt(new Date(+time+5000));
  await loadTrial('http://localhost/?morning=office&camera=none');await tick(270);
  await inspect(()=>{
   settings.sound=false;s.work.sales.week=0b01010;workBegin(s,true);salesPlan(s);workAdvance(s,catSelfieAt(s));
   roomFeed().morning=true;until=0;hud();draw(s);
  });
  await tick(450);
  const status=()=>inspect(()=>[!!liveLetter,unreadLetters(s).length,s.work.desk.risk,$('phoneTool').dataset.unread,valid(s)]);
  assert.deepEqual(await status(),[true,1,0,'1',true]);
  assert(await inspect(()=>s.inbox.items.length===3&&s.inbox.items[0].data.scene.event===watchHomeEvent(s)));
  await shot('office-banner');
  await tap('#letterBanner');await fit('cat-chat');
  assert(await inspect(()=>!!document.querySelector('.chatRisk')&&s.work.desk.risk>0&&!unreadLetters(s).length));
  await tap('nycat-photo-1');await fit('cat-selfie');
  assert(await inspect(()=>Math.abs(document.querySelector('.fullSelfie').clientWidth/document.querySelector('.fullSelfie').clientHeight-360/210)<.035));
  await tap('nycat');
  await inspect(()=>{const real=sendCat;sendCat=(v,i)=>real(v,i,()=>.5)});
  await tap('nycat-say-1');assert(await inspect(()=>!!s.inbox.pending&&s.inbox.items.at(-1).mine));
  await p.clock.fastForward(9600);await tick(200);await fit('cat-reply');
  assert(await inspect(()=>s.inbox.items.at(-1).data.scene.close&&valid(s)));
  await p.setViewportSize({width:320,height:568});await tick(300);await fit('cat-small');
  await tap('nycat-past');await fit('cat-past');
  await tap('phoneClose');await p.setViewportSize({width:390,height:844});await tick(300);
  const risk=await inspect(()=>s.work.desk.risk);
  assert(risk>0);
  await inspect(()=>{quietUntil=0;until=0;nyChooseBroker(s,1);nySet(s,0,1n);
   nyBuy(s,0,1n,true,gameDate(s));nyMilestones(s,gameDate(s));bulletinMarket(s,gameDate(s))});
  await tick(320);await shot('nyasa-banner');
  assert.deepEqual(await status(),[true,1,risk,'1',true]);
  await p.clock.fastForward(4100);await tick(64);
  assert.deepEqual(await status(),[false,1,risk,'1',true]);
  await tap('#phoneTool');await fit('unread-phone');
  assert.equal((await status())[1],1);
  const homeLayout=()=>inspect(()=>[...document.querySelectorAll('.phoneTop,.handsetTimes,.phoneMoment,.phonePair,.openApps,[data-act="phoneClose"]')]
   .map(b=>{const r=b.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}));
  const before=await homeLayout();
  assert.match(await p.locator('.phoneTop .titleLetter').innerText(),/積立/);
  assert.equal(await p.locator('.phoneMoment [data-act^="inbox"]').count(),0);
  await p.clock.fastForward(4100);await tick(60);await fit('title-return');
  assert.equal(await p.locator('.phoneTop').innerText().then(t=>t.includes('下僕のスマホ')),true);
  assert.deepEqual(await homeLayout(),before);
  assert.equal((await status())[1],1);
  await tap('phoneAll');await fit('apps-unread');
  await tap('notice-list');await fit('from-bell');
  await tap('inbox-open-6');await fit('nyasa-letter');
  assert.match(await p.locator('#popup').innerText(),/口を買い付けました/);
  assert.deepEqual(await status(),[false,0,risk,'',true]);
  await tap('phoneClose');
  await inspect(()=>{quietUntil=0;until=0;bulletinTrend(s)});
  await tick(330);await shot('trend-banner');
  assert.deepEqual(await status(),[true,1,risk,'1',true]);
  const b=await p.locator('#letterBanner').boundingBox();
  await p.mouse.move(120,b.y+35);await p.mouse.down();await p.mouse.move(120,b.y+8,{steps:5});await p.mouse.up();await tick(80);
  assert.deepEqual(await status(),[false,1,risk,'1',true]);
  await tap('#phoneTool');await tap('.titleLetter');await fit('trend-letter');await tap('phoneClose');
  assert.deepEqual(await status(),[false,0,risk,'',true]);
  await inspect(()=>{workAdvance(s,721);workClearTimer(s.work.desk);quietUntil=0;until=0;catNote(s,'paw','肉球スタンプ')});
  await tick(440);await tap('#letterBanner');await tick(500);await fit('lunch-chat');
  assert.deepEqual(await status(),[false,0,0,'',true]);
  assert(await inspect(()=>workLunch(s)&&!document.querySelector('.chatRisk')));
  await tap('phoneClose');
  await loadTrial('http://localhost/?morning=home');await tick(240);
  await inspect(()=>{
   s.work.sales.week=0b01010;workBegin(s,true);salesPlan(s);workAdvance(s,600);
   roomFeed().morning=true;until=0;catSelfie(s);hud();draw(s);
  });
  await tick(380);await shot('home-chat-banner');
  await tap('#letterBanner');
  await inspect(()=>{const real=sendCat;sendCat=(v,i)=>real(v,i,()=>.95)});
  await tap('nycat-say-0');
  assert(await inspect(()=>!!s.inbox.pending));
  await p.clock.fastForward(4000);assert(await inspect(()=>!!s.inbox.pending));
  await p.clock.fastForward(13400);
  await tick(280);
  assert(await inspect(()=>!s.inbox.pending&&!unreadLetters(s).length&&s.work.desk.risk>0&&valid(s)));
  await fit('home-chat');
  await tap('nycat-photo-3');await fit('home-photo');
  assert.match(await p.locator('#popup').innerText(),/そこにいるじゃん/);
  await tap('phoneClose');
  for(const hobby of ['read','puzzle','tv']){
   await loadTrial('http://localhost/?morning=holiday&hobby='+hobby);await tick(270);
   assert.equal(await inspect(()=>holidayActive(s)&&valid(s)&&s.holidayPlay.hobby),hobby);
   await shot('holiday-'+hobby);
  }
  await loadTrial('http://localhost/?morning=office&camera=none&sample=nyain');await tick(2050);
  assert.deepEqual(await status(),[true,1,0,'1',true]);
  await tap('#phoneTool');await fit('home-title-cat');
  assert.match(await p.locator('.titleLetter').innerText(),/写真を送信しました/);
  const bounds=await p.locator('.titleLetter').boundingBox();
  await p.mouse.move(bounds.x+25,bounds.y+34);await p.mouse.down();await p.mouse.move(bounds.x+25,bounds.y+7,{steps:5});await p.mouse.up();await tick(100);
  await fit('home-title-restored');
  assert.equal(await inspect(()=>String(window.getSelection())), '');
  assert.equal(await p.locator('.titleLetter').count(),0);
  assert.deepEqual(await status(),[false,1,0,'1',true]);
  await tap('phoneClose');
  await p.setViewportSize({width:320,height:568});
  await inspect(()=>{catNote(s,'paw','肉球スタンプ');settings.phoneAll=true});
  await tick(80);await tap('#phoneTool');await fit('apps-title-small');
  assert.equal(await p.locator('.titleLetter').count(),1);
  await tap('phoneClose');
  assert.deepEqual(await status(),[false,1,0,'1',true]);
  await tap('#phoneTool');
  assert.equal(await p.locator('.titleLetter').count(),0);
  await tap('phoneChat');await tap('nycat');await fit('apps-to-cat');
  assert.equal((await status())[1],0);
  // A single-row header has no empty second row. Exercise both links as
  // delivered, without injecting a letter or advancing the work clock.
  await tap('phoneClose');
  for(const [width,height] of [[375,704],[320,568],[568,320]]){
   await p.setViewportSize({width,height});
   for(const place of ['office','home']){
    const url='http://localhost/?morning='+place+(place==='office'?'&camera=none':'')+'&sample=nyain';
    const label=place+'-nyain-'+width;
    const arrive=async()=>{
     await loadTrial(url);
     assert.deepEqual(await inspect(()=>[started,s.inbox?.seq||0,catSelfieAt(s)-workClock(s)]),
      [true,0,4],label+' before arrival');
     await tick(2050);
     assert.deepEqual(await status(),[true,1,0,'1',true],label+' arriving');
     assert.equal(await inspect(()=>s.work.desk.office),place==='office',label+' workplace');
     assert.match(await p.locator('#letterBanner').innerText(),/写真を送信しました/);
     await tick(250); // let the entrance animation settle
    };
    await arrive();await shot(label+'-banner');
    const geometry=await inspect(()=>{
     const banner=$('letterBanner'),r=banner.getBoundingClientRect();
     const controls=[...document.querySelectorAll('#top button:not(#letterBanner,#name),#roomTools button,#panel button')];
     return {
      visible:r.width>0&&r.height>0&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight*.28,
      tappable:banner.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)),
      overlap:controls.filter(el=>{
       const b=el.getBoundingClientRect();
       return b.width&&b.height&&b.left<r.right&&b.right>r.left&&b.top<r.bottom&&b.bottom>r.top;
      }).map(el=>el.id||el.dataset.act)
     };
    });
    assert.deepEqual(geometry,{visible:true,tappable:true,overlap:[]},label+' banner position');
    assert(await inspect(()=>[...document.querySelectorAll('#letterBanner .mailText>*')]
     .every(el=>el.scrollWidth<=el.clientWidth+1)),label+' sender and photo message fit');
    await p.clock.fastForward(4100);await tick(64);
    assert.deepEqual(await status(),[false,1,0,'1',true],label+' ignored');
    assert(await p.locator('#letterBanner').isHidden(),label+' timed out');
    await arrive();await tap('#letterBanner');
    assert(await inspect(()=>popup.open&&!!document.querySelector('.chatWindow .chatPic')&&
     !!document.querySelector('.chatRisk')&&s.work.desk.risk>0&&!unreadLetters(s).length&&valid(s)),label+' opened at work');
    await fit(label+'-chat');await tap('phoneClose');
   }
  }
  // Simulate the "this cat from day one" entry used for replay. A short
  // header must still leave room for a banner outside of work.
  await p.setViewportSize({width:375,height:704});
  await loadTrial('http://localhost/?morning=holiday&hobby=read');await tick(320);
  await inspect(()=>{
   activate('replay');if(s.flow)tickFlow(s,5);enterRoom(s);
   workAdvance(s,720);s.age=40;s.greeting=4;s.meal='done';s.remaining=0;s.outcome='stayed';restCat(s,60);
   roomFeed().morning=true;roomFeed().queue=[];until=0;settings.phoneAll=false;settings.hints=false;
   draw(s);hud();letterFrame(performance.now());
   socialState(s,Date.now());s.catTime+=5;
   const ref='w'+watchRecord(s,watchHome(s,'hand'),'video'),id=socialCreate(s,0,ref,true);
   if(!id||!socialSpend(s,id,10,10)||!socialPublish(s,id,()=>.4)||!bulletinTrend(s,true))throw Error('Failed to post');
  });
  await tick(510);await shot('holiday-banner');
  assert(await inspect(()=>lifeReplay()&&!!liveLetter&&valid(s)));
  await tap('#phoneTool');await tap('phoneAll');await tap('social-menu');await fit('social-current');
  assert(await inspect(()=>!!popup.querySelector('.weeklyChannel')&&!!popup.querySelector('.briefLatest')));
  await tap('phoneClose');
  const result=await inspect(()=>{
   for(let i=0;i<2;i++)if(!tomorrow(s,true))throw Error('Missing next morning');
   roomFeed().morning=true;hud();draw(s);
   return [s.finance.reports.map(r=>r.coins),valid(s),noticeText('income'),coinsOnHand(s),unreadLetters(s).length];
  });
  assert.deepEqual(result.slice(0,3),[[1,0],true,'SNS入金　04/11分 ＋1コイン']);
  await tick(300);await tap('#phoneTool');await tap('notice-list');await fit('bell-income');
  assert.match(await p.locator('.phoneContent').innerText(),/受信箱.*未読/);
  assert(!/未読/.test(await p.locator('[data-act=notice-read-income]').innerText()));
  await tap('notice-read-income');await fit('paid-day');
  assert.match(await p.locator('#popup').innerText(),/2026-04-11 の精算[\s\S]*入金 1コイン[\s\S]*4月12日/);
  assert.deepEqual(await inspect(()=>[coinsOnHand(s),unreadLetters(s).length,valid(s)]),[result[3],result[4],true]);
  await tap('phoneClose');await tap('#phoneTool');await tap('phoneAll');await tap('social-menu');await fit('social-old');
  assert(await inspect(()=>!popup.querySelector('.weeklyChannel')&&/過去の話題/.test(letterSummary(s.inbox.items.find(m=>m.data?.kind==='trend')))));
  assert.deepEqual(errors,[]);
  console.log('PASS NYAIN, work vs lunch, zoom + reply, timeout, swipe, badge, SNS, NYASA, replay, older topics and deposit links');
 }catch(e){
  console.error(errors,await inspect(()=>[menu,waitingLetter,letterRoomClear(),s.inbox?.seq,problem,workClock(s),s.work&&catSelfieAt(s),s.work?.phase,lastPetCheck,document.querySelector('#popup[open]')?.innerText?.slice(0,220)]).catch(()=>null));throw e;
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
