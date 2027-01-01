const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,timezoneId:'Asia/Tokyo',locale:'ja-JP',serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>new URL(r.request().url()).pathname==='/'?r.fulfill({path:path.join(dir,'index.html')}):r.abort());
  await page.goto('http://localhost/');
  await page.waitForFunction(()=>popup.open&&menu==='title');
  await page.evaluate(()=>{
   close();s=adoptKitten('もなか','yarn','female','female');enterRoom(s);
   settings.sound=true;unlockScore();started=true;fromTitle=false;chooseStart(s,'2026-04-06');calendarTick(s,Date.now());hud();draw(s);
  });
  page.setDefaultTimeout(7500);
  const tap=id=>page.locator('#popup [data-act="'+id+'"]:visible').first().tap();
  const start=async()=>{
   await page.locator('#camera').tap();
   assert.match(await page.locator('#popup [data-act=filmStart]').innerText(),/最長30秒/);
   await tap('filmStart');
   await page.waitForSelector('#recBar');
   assert.equal(await page.evaluate(()=>recording.stream.getAudioTracks().length),1);
   assert.match(await page.locator('#caption').innerText(),/録画を開始/);
  };
  const checkMovie=async (message,play=false)=>{
   await page.waitForSelector('#take');
   await page.waitForFunction(()=>$('take').readyState>=1);
   assert.match(await page.locator('#movieStatus').innerText(),message);
   assert.deepEqual(await page.evaluate(()=>[$('take').videoWidth,$('take').videoHeight]),[360,360]);
   const player=await page.locator('#take').elementHandle();
   if(play){
    await player.evaluate(video=>video.play());
    await page.waitForFunction(()=>$('take').currentTime>0&&!$('take').paused);
   }
   await tap('back');
   assert(await player.evaluate(video=>video.paused&&!video.hasAttribute('src')&&video.readyState===0));
   assert(await page.evaluate(()=>!clipURL&&movie.size>0));
  };
  const snap=async label=>{
   if(process.env.CAT_SNAPSHOTS)await page.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,'rec-'+label+'.png')});
  };
  await start();
  await snap('start');
  for(const [width,height] of [[320,568],[360,640],[375,667],[390,844],[568,320],[640,360],[844,390],[1280,800]]){
   await page.setViewportSize({width,height});
   await page.evaluate(()=>{recording.deadline=performance.now()+4800;clipCountdown(performance.now())});
   await page.waitForSelector('#recWarn');
   const faults=await page.evaluate(()=>{
    const result=[];
    for(const id of ['recBar','recTime','recWarn','camera','masterAudio']){
     const e=$(id),r=e.getBoundingClientRect(),stageRect=stage.getBoundingClientRect();
     if(!r.width||r.top<0||r.right>innerWidth+1||e.scrollWidth>e.clientWidth+1||
       (r.left<stageRect.right-1&&r.bottom>stageRect.top+1)||
       (id==='camera'&&(r.height<44||document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)!==e)))result.push(id);
    }
    return result;
   });
   await snap(width);assert.deepEqual(faults,[],width+'px '+faults);
  }
  await page.locator('#camera').tap();
  await checkMovie(/録画を停止しました/);
  await page.setViewportSize({width:390,height:844});
  await start();
  await page.waitForTimeout(600);
  await page.evaluate(()=>pause());
  await page.waitForSelector('#resumeClip');
  await page.waitForFunction(()=>$('resumeClip').textContent.includes('画面を離れた'));
  await tap('continue');
  await checkMovie(/画面を離れた/);
  await start();
  await page.waitForSelector('#recWarn',{timeout:29000});
  assert.match(await page.locator('#recWarn').innerText(),/あと[1-5]秒で自動停止/);
  await checkMovie(/30秒経過/,true);
  await page.locator('#camera').tap();
  await tap('movie');
  await page.locator('#take').evaluate(video=>video.play());
  await tap('camera');
  assert.equal(await page.evaluate(()=>!!clipURL),false);
  assert(await page.locator('#photoCaption').isVisible());
  assert.deepEqual(errors,[]);
  console.log('PASS recording, eight layouts, stop, pause, return, 30s auto-stop and 360px video');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
