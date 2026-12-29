// Exercise both room taps and the care menu in a disposable local profile.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
  const page=await browser.newPage({viewport:{width:412,height:784},isMobile:true,hasTouch:true,locale:'ja-JP',
   timezoneId:'Asia/Tokyo',reducedMotion:'reduce',serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(15000);
  await page.route('**/*',r=>new URL(r.request().url()).pathname==='/'?
   r.fulfill({path:path.join(dir,'index.html')}):r.abort());
  await page.goto('http://localhost/');
  await page.waitForFunction(()=>menu==='title'&&popup.open);
  const setup=async()=>page.evaluate(()=>{
   // Each case starts a new household in this disposable profile.
   localStorage.removeItem(key);
   s=adoptKitten('すず','yarn','female','female');enterRoom(s);started=true;fromTitle=false;
   chooseStart(s,'2026-04-06');calendarTick(s,Date.now());s.life.pause=30;
   close();draw(s);hud();
  });
  const tap=id=>page.locator('[data-act="'+id+'"]:visible').first().tap();
  const snap=async name=>{if(process.env.CAT_SNAPSHOTS)await page.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,name+'.png')})};
  const issues=[];
  for(const [width,height] of [[412,784],[320,568],[360,640],[390,844],[568,320],[640,360],[844,390],[1280,800]]){
   await page.setViewportSize({width,height});
   await setup();await tap('visit-menu');
   for(const extra of [false,true]){
    if(extra)await page.evaluate(()=>{
     delete s.gameStart;s.house.tears=6;s.nails={cut:[0],last:s.day,angry:0};
     s.budget={...wallet(s),offer:1};s.privacy={stage:'due'};
     ensureGuests(s).bell={day:s.day,i:10,left:15};
     visitMenu();
    });
    const problem=await page.evaluate(()=>{
     const all=[...popup.querySelectorAll('button')],box=popup.getBoundingClientRect();
     const first=popup.querySelector('.careGrid')?.children;
     if(first?.[0]?.dataset.act!=='water'||first?.[1]?.dataset.act!=='tray')return 'missing chores';
     if(first[3].textContent!==(s.nails?.cut.length?'爪切り　あと17本':'爪を切る'))return 'claw count';
     if(!['desk','guest-list','clinic-menu','clip-open','visit-back'].every(id=>all.some(b=>b.dataset.act===id)))return 'missing route';
     if(popup.scrollHeight>popup.clientHeight+1||popup.scrollWidth>popup.clientWidth+1)return [popup.scrollHeight,popup.clientHeight];
     return all.filter(b=>{
      const rect=b.getBoundingClientRect();
      return rect.bottom>box.bottom||rect.top<box.top||b.scrollWidth>b.clientWidth+1;
     }).map(b=>b.textContent).join(',');
    });
    if(problem)issues.push([width,height,extra,problem]);
    if([412,320,568].includes(width))await snap('care-'+width+(extra?'-extras':''));
   }
   const overflow=await page.evaluate(()=>{
    const check=el=>el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1;
    const issues=[];
    s.meal='eat';s.remaining=10;playMenu();
    if(check(popup)||check(popup.querySelector('.playOptions')))issues.push('play');
    const text=popup.querySelector('.playHint').textContent;
    if(!text.includes('猫じゃらし')||!text.includes('誘われて遊ぶ'))issues.push('play hint');
    const originalPointer=lastPointer;
    for(const [pointer,label] of [['touch','指の位置'],['mouse','持つ位置']]){
     lastPointer=pointer;
     for(const chore of ['scoop','vacuum','mop']){
      s.chore=chore;gripMenu();
      if(check(popup)||![gripButton(),currentHelp(),popup.textContent].every(t=>t.includes(label)))
       issues.push([chore,pointer,'grip']);
      if(chore==='scoop'&&!popup.querySelector('[data-act=grip-direct]').textContent.includes('砂を直接'))issues.push('grip');
     }
    }
    lastPointer=originalPointer;
    return issues;
   });
   if(overflow.length)issues.push([width,height,overflow]);
  }
  if(issues.length)console.error(issues);
  await page.setViewportSize({width:412,height:784});
  await setup();
  // Check the actual floating button at the very first landing. Tapping
  // while the cat is still digging must not erase the rest of the spill.
  const landed=await page.evaluate(()=>{
   s.house.tray=true;s.house.scatter=true;complete(s,'tray',0);
   s.cat={x:320,y:242};roomPhase(s.life,'digging');
   const t=Math.min(...spray.map(q=>q.land));
   s.life.time=t;digTick(s,t,t);draw(s);hud();
   return [s.house.sand.length,$('cleanTool').hidden,$('roomTools').hidden];
  });
  assert.deepEqual(landed,[1,false,false]);
  await snap('vacuum-first');
  await page.locator('#cleanTool').tap();
  await page.waitForFunction(()=>s.chore==='vacuum'&&s.house.sand.length===spray.length);
  await setup();
  await page.evaluate(()=>{
   s.cat={x:50,y:145};s.house.tray=true;complete(s,'tray',0);
   s.house.sand=[{x:346,y:281},{x:257,y:261}];
   activate('tray');draw(s);hud();
  });
  const stageBox=await page.locator('#stage').boundingBox();
  // Default portrait grip, 15% inside the canvas. Only the far grain goes.
  await page.touchscreen.tap(stageBox.x+.85*stageBox.width,stageBox.y+327*stageBox.height/360);
  assert.deepEqual(await page.evaluate(()=>s.house.sand),[{x:257,y:261}]);
  await snap('vacuum-edge');
  await setup();
  const request=await page.evaluate(()=>{
   s.lessonFlags=16;s.meal='done';s.outcome='stayed';s.remaining=0;
   s.p={...side};s.cat={...bowl};s.greeting=20;
   mealPlan(s).asking=true;startStory(s,'dish-ask');s.life.time=1;
   const first=openingCue(100,true);
   for(let n=2;n<=20;n++)openingCue(n*100,true);
   const repeated=openingCue(2100,true);
   draw(s);hud();
   return [first,repeated,$('panel').querySelector('[data-act=food]').disabled];
  });
  assert.deepEqual(request,['refill','',false]);
  await tap('food');
  await page.waitForFunction(()=>s.scene==='food'&&!s.flow);
  assert.match(await page.locator('#say').textContent(),/おなかがすいた/);
  await tap('serve');
  await page.waitForFunction(()=>!s.flow&&s.meal!=='done');
  assert(await page.evaluate(()=>!s.house.pace.asking&&!s.house.extraFood));
  for(const direct of [false,true]){
   await setup();
   for(const [id,x,y] of [['water',164,136],['tray',327,242]]){
    if(direct){
     const rect=await page.locator('#stage').boundingBox();
     await page.touchscreen.tap(rect.x+x*rect.width/360,rect.y+y*rect.height/360);
    }else{await tap('visit-menu');await tap(id)}
    if(id==='water')await page.waitForFunction(()=>s.house.water);
    else await page.waitForFunction(()=>s.chore==='scoop');
   }
   await tap('putAway');await tap('visit-menu');
   assert(await page.locator('#popup').getByText('✓ 水替え済み',{exact:true}).isDisabled());
   assert.equal(await page.locator('#popup [data-act=tray]').innerText(),'トイレの続き');
   await tap('tray');await page.waitForFunction(()=>s.chore==='scoop');
   if(direct){
    await tap('gripMenu');await tap('grip-direct');
    const rect=await page.locator('#stage').boundingBox(),pt=await page.evaluate(()=>clumps[0]);
    await page.touchscreen.tap(rect.x+pt.x*rect.width/360,rect.y+pt.y*rect.height/360);
    assert.deepEqual(await page.evaluate(()=>[gripMode(),s.house.bits]),['direct',6]);
   }
   await page.evaluate(()=>{
    for(const pt of clumps)cleanAt(s,pt);
    cleanAt(s,{x:267,y:179},{x:93,y:179});
    visitMenu();
   });
   assert(await page.locator('#popup').getByText('✓ トイレ掃除済み',{exact:true}).isDisabled());
  }
  await setup();
  await page.evaluate(()=>{
   s.meal='eat';s.remaining=10;visitMenu();
  });
  assert.match(await page.locator('.careHeading').textContent(),/食後に/);
  assert(await page.locator('#popup [data-act=water]').isEnabled());
  await tap('water');await page.waitForFunction(()=>s.house.water);
  // Check the walk and the interruption in a single frame, even on a slow device.
  await setup();
  const walk=await page.evaluate(()=>{
   activate('water');hud();
   const message=$('say').textContent;
   visitMenu();
   const moving=popup.querySelector('.careGrid button:disabled')?.textContent;
   close();activate('door');hud();
   const paused=$('say').textContent;
   visitMenu();
   const retry=popup.querySelector('[data-act=water]')?.textContent;
   activate('water');hud();
   return [message,moving,paused,retry,roomFeed().queue.some(x=>x.text.includes('水替えはまだ')&&x.stillRelevant())];
  });
  assert.match(walk[0],/水を替えに/);
  assert.equal(walk[1],'水替えに移動中');
  assert.match(walk[2],/水替えはまだです/);
  assert.equal(walk[3],'水替えを再開');
  assert.equal(walk[4],false);
  await page.waitForFunction(()=>s.house.water);
  await page.evaluate(()=>{
   s.clock=9*3600;workFrame(.03);workEnd(s);
   s.nails={cut:Array.from({length:18},(_,i)=>i),last:s.day,angry:s.day};
   visitMenu();
  });
  assert(await page.locator('#popup').getByText('✓ 水替え済み',{exact:true}).isDisabled());
  assert(await page.locator('#popup').getByText('✓ 爪切り済み',{exact:true}).isDisabled());
  for(const [id,label] of [['water','水替え'],['tray','トイレ掃除']]){
   await setup();
   const [during,after,credit]=await page.evaluate(id=>{
    const office=id==='tray';
    if(office&&!workChange(s,'change'))throw Error('office setup');
    activate(id);s.clock=(office?510:540)*60;workFrame(.03);hud();
    const during=$('say').textContent;
    if(office){s.clock=540*60;workFrame(.03)}
    workEnd(s);visitMenu();
    return [during,popup.querySelector('[data-act='+id+']')?.textContent,s.diary.jobs.includes(s.day+id)];
   },id);
   assert(during.includes(label+'はあとで。'),during);
   assert.equal(after,label+'を再開');
   assert.equal(credit,false);
  }
  const result=await page.evaluate(()=>{
   localStorage.removeItem(key);
   s=fresh('すず','stayed');s.age=12;
   const b=ensureGuests(s);
   for(let n=0;n<28;n++){b.seed=n;if(atDoor(s)===1)break}
   workAdvance(s,guestArrivalAt(s,1));
   book();activate('back');
   tickDoorstep(s,2.99,()=>0);
   if(s.visit||b.bell)return 'opened too early';
   tickDoorstep(s,.02,()=>0);
   const a=s.visit;
   if(!a?.self||!guestCaption(s,a).includes('親友'))return 'missing arrival';
   tick(s,1);
   if(a.phase!=='arrive')return 'short greeting';
   tick(s,1);tick(s,1.4);
   if(a.phase!=='hide'||a.entering)return 'missing search';
   for(const spot of [0,1,2]){
    a.spot=spot;a.miss=-1;
    if(/背もたれ|窓辺|布団/.test(guestCaption(s,a)))return 'spoiler';
    guestStep(s,String((spot+1)%3));
    if(!guestCaption(s,a).includes(['背もたれ','窓辺','布団'][spot]))return 'missing hint';
   }
   guestStep(s,'2');
   return a.found;
  });
  assert.equal(result,true);
  assert.deepEqual(issues,[]);
  assert.deepEqual(errors,[]);
  console.log('PASS care menu, 8 viewports, taps, meal, task and work interruptions, claw counts, guest delay and hidden cat');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
