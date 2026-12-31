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
  await p.goto(url+'?morning=holiday&hobby=tv');
  await p.waitForFunction(()=>typeof tvSheet!=='undefined'&&tvSheet?.naturalWidth&&stage.width===720,null,{timeout:15000});
  p.setDefaultTimeout(15000);
  const tap=id=>p.locator('[data-act="'+id+'"]:visible').first().tap();
  const plot=async mode=>{
   const data=await p.evaluate(mode=>{
    const a=s.holidayPlay,u=holidayView(a);
    if(mode==='warm'){s.gameStart='2026-01-10';seasonalState(s).power='on'}
    tvPlan(s,u,mode);
    for(let i=0;i<200&&u.pet.goal;i++)holidayFrame(.05);
    if(u.pet.goal)throw Error('stuck '+mode);
    for(let i=0;i<10;i++)holidayFrame(.05);
    drawLive(performance.now());hud();
    return {mode:u.pet.mode,clock:s.clock,offer:tvOffer(u),x:u.pet.x,y:u.pet.y,shot:stage.toDataURL()};
   },mode);
   console.log(mode,data.mode,data.offer,data.clock);
   if(process.env.TV_SHOTS)fs.writeFileSync(path.join(process.env.TV_SHOTS,mode+'.png'),Buffer.from(data.shot.split(',')[1],'base64'));
   return data;
  };
  const clock=await p.evaluate(()=>{mealPlan(s).next=s.clock+14400;return s.clock});
  for(const mode of ['watch','wash','block','lap','roam','rest','remote'])assert.equal((await plot(mode)).mode,mode);
  assert(await p.evaluate(()=>s.clock)>clock);
  for(const game of ['wand','ball','karuta']){
   if(game==='karuta')await p.evaluate(()=>{s.diary.games=['karuta']});
   const state=await plot(game);
   assert.equal(state.offer,game);
   if(game==='wand'){
    const box=await p.locator('#stage').boundingBox();
    await p.touchscreen.tap(box.x+box.width*state.x/360,box.y+box.height*(state.y-12)/360);
   }else await tap('holiday-tv-play');
   if(game==='karuta'){
    const frame=p.frameLocator('#karutaFrame');
    await frame.locator('#room').tap();
    if(await frame.locator('[value=exit]').isVisible())await frame.locator('[value=exit]').tap();
   }else{
    await p.waitForFunction(want=>s.scene===want,game==='wand'?'toy':'match');
    if(game==='ball'){
     const court=id=>p.locator('#receiveHost').locator('#'+id).tap();
     await court('start');await p.waitForTimeout(950);
     await court('pause');await court('back');await court('home');
    }else{
     await p.waitForTimeout(850);
     await tap('leave');
    }
   }

   await p.waitForFunction(()=>holidayActive(s)&&!popup.open&&stage.width===720);
   assert(await p.evaluate(clock=>s.clock>=clock&&valid(s)&&!tvOffer(holidayView(s.holidayPlay)),clock));
  }
  await plot('ball');
  await p.evaluate(()=>{for(let i=0;i<270;i++)holidayFrame(.05);hud()});
  assert.equal(await p.locator('[data-act=holiday-tv-play]').count(),0);
  await plot('warm');
  await tap('holiday-room');
  await p.waitForFunction(()=>!holidayActive(s)&&stage.width===360);
  assert.deepEqual(errors,[]);
  console.log('PASS TV cat, three games, decline, exit');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
