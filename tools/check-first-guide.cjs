// Use the bundled touch UI, including the room overlays, in a disposable profile.
const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
  const page=await browser.newPage({viewport:{width:412,height:784},hasTouch:true,isMobile:true,locale:'ja-JP',timezoneId:'Asia/Tokyo',serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  page.setDefaultTimeout(15000);
  await page.route('**/*',r=>new URL(r.request().url()).pathname==='/'?r.fulfill({path:path.join(dir,'index.html')}):r.abort());
  await page.goto('http://localhost/');
  await page.waitForFunction(()=>menu==='title'&&popup.open);
  const tap=async id=>{
   const selector=await page.evaluate(()=>popup.open)?'#popup ':'';
   await page.locator(selector+'[data-act="'+id+'"]:visible').first().tap();
   await page.waitForTimeout(240);
  };
  const shot=async tag=>{
   if(process.env.CAT_SNAPSHOTS)await page.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,'guide-'+tag+'.png')});
  };
  const sceneTap=async(x,y)=>{
   const r=await page.locator('#stage').boundingBox();
   await page.touchscreen.tap(r.x+r.width*x/360,r.y+r.height*y/360);
  };
  const say=async(text,timeout=15000)=>{
   try{await page.waitForFunction(t=>$('say').textContent.includes(t),text,{timeout})}
   catch(e){
    console.error('Waiting for',text,await page.evaluate(()=>({
     caption:$('say').textContent,phase:s.life.phase,hint:walkHint(),pending:!!pendingTap,
     cue:$('playfield').dataset.cue,menu
    })));
    throw e;
   }
  };
  await tap('meet');await tap('choose-yarn');
  await page.fill('#catname','すず');await page.fill('#startDate','2026-12-29');await tap('begin');
  await page.waitForFunction(()=>!popup.open&&!s.flow&&s.scene==='room');
  await say('床をタップ');await shot('start');
  await sceneTap(112,252);await say('猫を１回');
  await shot('touch');
  await page.evaluate(()=>{stopActivity(s);s.target=null;s.action='';restCat(s,50);s.life.birdIn=-1;s.cat={x:173,y:209};draw(s);hud()});
  await sceneTap(173,192);
  // Check the actual touch separately from its caption. A random reaction
  // or a queued announcement can occupy the caption for several frames.
  await page.waitForFunction(()=>!!(lessons()&learnedTouch));
  await say('猫を２回',26000);
  await shot('pet');
  await tap('menu');await shot('settings');await tap('prefs-display');await tap('hints');await tap('back');await tap('back');
  assert(await page.evaluate(()=>!walkHint()&&$('skipGuide').hidden));
  await tap('menu');await tap('prefs-display');await tap('hints');await tap('back');await tap('back');
  assert(await page.evaluate(()=>walkHint().includes('２回')));
  // Let an invitation interrupt a hungry kitten. The prompt never occupies
  // another row or changes the layout when we return from the invitation.
  const meal=page.locator('#panel [data-act=food]');
  await page.evaluate(()=>{
   learn(learnedStroke);s.greeting=20;s.life.birdIn=-1;restCat(s,60);hud();
  });
  const initial=await meal.boundingBox();
  await page.evaluate(()=>{inviteDuel(s,'rollBall');hud()});
  await tap('passDuel');
  await page.waitForFunction(()=>$('playfield').dataset.cue==='food');
  assert.deepEqual(await meal.boundingBox(),initial);
  await shot('reminder');
  await page.waitForFunction(()=>$('playfield').dataset.cue!=='food');
  await page.evaluate(()=>{inviteDuel(s,'rollBall');hud()});
  await tap('passDuel');
  assert(await page.evaluate(()=>$('playfield').dataset.cue!=='food'));
  // A different day can have a visitor before breakfast. Never offer a
  // reminder behind a chime, in the middle of a chain, or if hints are off.
  await page.evaluate(()=>{
   const old=s;
   try{
    s=structuredClone(s);s.day=2;s.clock=(24+7)*3600+240;restCat(s,90);
    s.guests.bell={i:0};if(openingCue(100,true))throw Error('cue over bell');
    delete s.guests.bell;s.visit={};openingCue(200,false);delete s.visit;
    if(openingCue(300,false)||openingCue(400,true)!=='food')throw Error('missing reminder');
    s.meal='done';if(openingCue(500,true))throw Error('meal already served');
    s.meal='empty';learn(skipHints);if(openingCue(600,true))throw Error('skipped guidance');
   }finally{s=old}
  });
  await page.evaluate(()=>{
   // Create a quiet meal with a deterministic, positive stamp count.
   const revision=s.revision;
   s=adoptKitten('すず','yarn','female','female');s.revision=revision;chooseStart(s,'2026-12-29');enterRoom(s);s.lessonFlags=0;
   learn(learnedStroke);if(walkHint())throw Error('A stroke should retire all previous instructions');
   book();
   if($('journalFilter')||!$('journalList').textContent.includes('水替え'))throw Error('Empty journal');
   close();s.greeting=10;restCat(s,60);s.p={...side};s.cat={...bowl};s.range='near';s.gaze='either';
   s.scene='food';standardTrials.add(s);serve(s);s.hearty=false;s.remaining=13;hud();
   if(!save(true))throw Error(problem);
  });
  await say('20個たまると初昇格。「ゆっくりまばたき」が使えるよ。');
  assert(await page.evaluate(()=>$('say').scrollHeight<=$('say').clientHeight+1));
  await shot('stamp');
  await page.waitForFunction(()=>$('playfield').dataset.cue==='water');
  // An event can last longer than all eight seconds of the optional cue.
  const paused=await page.evaluate(()=>{
   const now=performance.now();
   const during=openingCue(now,false),after=openingCue(now+10000,true);
   pauseRoomNotice();
   return [during,after];
  });
  assert.deepEqual(paused,['','water']);
  await shot('water');
  assert(await page.locator('[data-act=food]:visible').isDisabled());
  await sceneTap(164,136);await page.waitForFunction(()=>s.house.water);
  assert(await page.evaluate(()=>$('playfield').dataset.cue!=='water'));
  await page.evaluate(()=>{
   s.meal='done';s.outcome='stayed';s.remaining=0;s.action='';s.target=null;
   stopActivity(s);restCat(s,120);s.life.birdIn=-1;hud();
  });
  assert(await page.evaluate(()=>openingCue(performance.now(),true)!=='phone'&&
   !document.getElementById('firstPost')&&!$('say').textContent.includes('SNS')));
  assert.match(await page.locator('[data-act=food]:visible').innerText(),/おかわり/);
  await tap('phone');
  assert.equal(await page.locator('.phoneOffer').count(),0);
  assert.doesNotMatch(await page.locator('#popup').innerText(),/SNS|下書き/);
  assert.equal(await page.locator('#phoneTool').getAttribute('data-fresh'),'no');
  await shot('phone');await tap('phoneClose');
  assert(await page.evaluate(()=>$('playfield').dataset.cue!=='phone'));
  // The tips use the fixed caption. After changing its mind the cat still
  // leaves the door open, and the picture itself remains tappable.
  await page.evaluate(()=>{s.house.doorPlan='pass';s.cat=doorStand(s);roomPhase(s.life,'doorWait');hud()});
  await tap('door');
  await page.waitForFunction(()=>s.house.door==='pass');
  // Let the discovery banner finish without a second random excursion.
  await page.evaluate(()=>{restCat(s,90);s.life.birdIn=-1;hud()});
  await page.waitForFunction(()=>$('playfield').dataset.cue==='door',null,{timeout:26000});
  assert(await page.locator('#doorTool').isHidden());
  await say('開けたまま');await shot('door');
  await sceneTap(338,59);
  await page.waitForFunction(()=>s.house.door==='shut');
  for(const [width,height] of [[320,568],[360,640],[390,844],[412,784],[568,320],[844,390]]){
   await page.setViewportSize({width,height});
   const bad=await page.evaluate(()=>{
    const t=$('time'),r=t.getBoundingClientRect(),stage=$('stage').getBoundingClientRect();
    return !t.textContent.includes('ゲーム 12/29')||!$('wallDate').textContent.includes('現実')||
     t.scrollWidth>t.clientWidth+1||t.scrollHeight>t.clientHeight+1||
     r.bottom>stage.top+1&&r.x<stage.right-1?[t.textContent,t.scrollWidth,t.clientWidth,t.scrollHeight,t.clientHeight,r.bottom,stage.top]:null;
   });
   assert.equal(bad,null,width+'×'+height+' clock '+bad);
  }
  assert.equal(await page.evaluate(()=>problem),'');
  assert.deepEqual(errors,[]);
  console.log('First-day gestures, optional hints, stamp, water, phone, clocks and settings OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
