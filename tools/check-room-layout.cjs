// Exercise the shared room caption and menus against an isolated local build.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {chromium}=require('playwright');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:937},locale:'ja-JP',timezoneId:'Asia/Tokyo',
   reducedMotion:'no-preference',hasTouch:true,isMobile:true,serviceWorkers:'block'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>new URL(r.request().url()).pathname==='/'?r.fulfill({path:path.join(dir,'index.html')}):r.abort());
  await page.goto('http://localhost/',{timeout:60000});
  await page.waitForFunction(()=>menu==='title'&&popup.open);
  await page.evaluate(()=>{
   close();started=true;fromTitle=false;settings.sound=false;
   s=adoptKitten('もなか','yarn','female','female');enterRoom(s);chooseStart(s,'2026-04-06');
   s.age=20;s.greeting=4;roomFeed().morning=true;s.meal='done';s.outcome='stayed';s.remaining=0;
   restCat(s,30);hud();visitMenu();
  });
  for(const [width,height] of [[320,568],[375,704],[390,844],[412,784],[768,620],[1024,768],[1280,937]]){
   await page.setViewportSize({width,height});
   const problems=await page.evaluate(()=>{
    const issues=[];
    const pause=$('suspend'),r=pause.getBoundingClientRect(),text=document.createRange();
    text.selectNodeContents(pause);
    const words=text.getBoundingClientRect(),before=getComputedStyle(pause,'::before');
    const icon=['width','marginRight','borderLeftWidth','borderRightWidth'].reduce((n,k)=>n+parseFloat(before[k]),0);
    if(!r.width||words.left-r.left-icon<8||r.right-words.right<8||r.right>innerWidth||
       $('footInfo').getBoundingClientRect().right>r.left)issues.push('中断の余白');
    const screens=[visitMenu,playMenu,craftMenu,clinicMenu];
    if(innerWidth>innerHeight)screens.push(settingsPage,creditsScreen,songsPage,book,reflection);
    for(const show of screens){
     show();
     const room=stage.getBoundingClientRect(),rect=popup.getBoundingClientRect();
     if(innerWidth>innerHeight&&Math.abs(room.x+room.width/2-rect.x-rect.width/2)>1)issues.push(menu+' off center');
     if(rect.left<0||rect.right>innerWidth||rect.top<0||rect.bottom>innerHeight||
        popup.scrollWidth>popup.clientWidth+1||popup.scrollHeight>popup.clientHeight+1)issues.push(menu+' overflow');
    }
    return issues;
   });
   assert.deepEqual(problems,[],width+'×'+height+' '+problems);
  }
  await page.waitForTimeout(200);
  await page.evaluate(()=>{
   const before=popup.getBoundingClientRect();close();
   const fade=popup.getAnimations().find(a=>a.animationName==='dialogOut');
   fade.pause();fade.currentTime=75;
   const after=popup.getBoundingClientRect();
   if(Math.abs(before.x-after.x)>1||Math.abs(before.y-after.y)>1||
      [...popup.children].some(el=>el.getClientRects().length)||
      document.elementFromPoint(before.x+5,before.y+5).closest('main'))throw Error('Old controls or tap through');
   phoneHome(true);
   if(Math.abs(popup.getBoundingClientRect().x+popup.offsetWidth/2-innerWidth/2)>1)throw Error('Phone off center');
   close();
   const style=getComputedStyle(popup);
   if(parseFloat(style.borderWidth)||parseFloat(style.outlineWidth))throw Error('Phone frame over room');
  });
  await page.locator('#popup').waitFor({state:'hidden'});
  await page.evaluate(()=>{
   const now=performance.now();
   drawLive(now);jigStart(s,5,'carton');drawLive(now+15);
   if(blend)throw Error('Room over kit');
   leaveScene();drawLive(now+30);
   if(blend)throw Error('Kit over room');
   if(!tomorrow(s,true))throw Error('Second morning');
   roomFeed().morning=true;s.guests.seen=s.day;s.age=30;s.greeting=4;
   restCat(s,18);s.life.time=1;s.house.quizAt=1;s.meal='done';s.remaining=0;s.outcome='stayed';
   roomFeed().queue=[];until=0;
   if(!offerQuiz(s))throw Error('Missing invitation');
   announceRoom('お薬、ちゃんと飲めたね。');reviewFrame();hud();
   if(!$('reviewInvite').hidden||!$('say').textContent.includes('お薬'))throw Error('Orphan challenge button');
  });
  const join=page.locator('#reviewInvite button');
  await join.waitFor({state:'visible',timeout:12000});
  assert.match(await page.locator('#say').innerText(),/しぐさ、わかるかな/);
  assert(await page.evaluate(()=>{
   const button=$('reviewInvite').querySelector('button'),rect=button.getBoundingClientRect(),box=$('caption').getBoundingClientRect();
   return rect.right<=box.right-5&&rect.left>=$('say').getBoundingClientRect().right&&
    rect.top>=box.top&&rect.bottom<=box.bottom&&button.scrollWidth<=button.clientWidth;
  }),'Quiz action must fit the sidebar next to the prompt');
  assert(await page.evaluate(()=>s.quizInvite-s.catTime>7),'Hidden invitation consumed the challenge timer');
  await join.tap();
  assert(await page.evaluate(()=>!!s.quiz&&$('reviewInvite').hidden));
  assert.deepEqual(errors,[]);
  console.log('PASS room menu alignment, close without stale content, kit transitions and paired quiz invitation');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
