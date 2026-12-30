// Check the two first-morning views in an isolated profile. UI state must stay
// separate from the cat's records and from the actual household ledger.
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
  const tap=id=>page.locator('#popup [data-act="'+id+'"]:visible').first().tap({timeout:6000});
  const see=async pattern=>assert.match(await page.locator('#popup').innerText(),pattern);
  const snap=async tag=>{
   if(process.env.CAT_SNAPSHOTS)await page.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,'first-'+tag+'.png')});
  };
  await page.evaluate(()=>{
   close();s=adoptKitten('もなか','yarn','female','female');enterRoom(s);
   started=true;fromTitle=false;chooseStart(s,'2026-04-06');calendarTick(s,Date.now());
   if(!save(true))throw Error(problem);
   hud();phoneAction('phone');
  });
  const start=await page.evaluate(()=>s.clock);
  await see(/もなかを迎えた日/);await see(/新着なし/);await snap('morning');
  await tap('notice-list');await see(/新しいお知らせはありません/);
  await tap('phone');await tap('phoneAll');
  await page.locator('#preferApps').check();await tap('phoneClose');
  await page.locator('#phoneTool').tap();await see(/すべてのアプリ/);
  assert.equal(await page.locator('.appTile').count(),9);
  assert(await page.evaluate(()=>JSON.parse(gameStorage().getItem(config)).phoneAll));
  await page.locator('#preferApps').uncheck();await tap('phoneSimple');
  assert.equal(await page.locator('.appTile').count(),2);
  // Simulate a pre-update invitation still marked fresh when opening an old save.
  assert(await page.evaluate(()=>{
   close();s.clock=8*3600;
   if(s.notices.list.some(n=>n.key==='social'))return false;
   setNotice(s,'social',true);calendarTick(s,Date.now());hud();phoneAction('phone');
   return valid(s)&&$('phoneTool').dataset.fresh==='no';
  }));
  await see(/もなかを迎えた日/);await see(/新着なし/);
  assert.equal(await page.locator('.phoneOffer').count(),0);
  await tap('notice-list');await see(/新しいお知らせはありません/);
  await tap('phone');await tap('phoneAll');await snap('sns');
  assert.equal(await page.locator('.appTile.dot[data-act="social-menu"]').count(),0);
  await tap('social-menu');await see(/夢の猫御殿/);await tap('phone');await tap('phoneSimple');
  await see(/新着なし/);assert.equal(await page.locator('.phoneOffer').count(),0);
  await tap('phoneAll');await tap('social-menu');
  assert.doesNotMatch(await page.locator('#popup').innerText(),/夢の猫御殿/);
  await tap('phone');
  assert.equal(await page.evaluate(()=>s.clock),8*3600);assert(start<8*3600);
  await page.evaluate(()=>{
   close();s.diary.jobs=['1food'];s.diary.grades={'1food':{value:0,appeal:'open'}};card();
  });
  await see(/ごはん　完了/);await see(/異議あり/);await snap('zero');
  await page.evaluate(()=>{
   s.diary.jobs.push('1toy','1water','1tray','1door');card();
  });
  await see(/すべて見る（5件）/);await snap('many');
  await tap('sheet-today');await see(/今日のスタンプ　5個/);
  await tap('sheet-today-1');await see(/ごはん/);await see(/異議あり/);
  await tap('card');await tap('sheet-info');await see(/猫吸い/);
  await tap('shootCard');await tap('returnCard');await see(/スタンプカードの詳細/);
  const clock=await page.evaluate(()=>s.clock);
  await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>s.clock),clock);
  await page.evaluate(()=>{
   close();if(!tomorrow(s,true))throw Error('dawn');
   hud();phoneAction('phone');
  });
  await see(/初給料 ＋8コイン/);await snap('pay');
  const walletBefore=await page.evaluate(()=>coinsOnHand(s));
  await tap('cash-mornings-1');await see(/給与/);await see(/家賃/);
  await tap('phone');assert.equal(await page.evaluate(()=>coinsOnHand(s)),walletBefore);
  for(const [w,h] of [[320,568],[360,640],[375,667],[390,844],[640,360],[844,390],[1280,800]]){
   await page.setViewportSize({width:w,height:h});
   const faults=await page.evaluate(()=>{
    const issues=[];
    for(const [mode,show] of Object.entries({
     simple:()=>phoneAction('phoneSimple'),apps:()=>phoneAction('phoneAll'),
     empty:()=>card(),detail:()=>card(undefined,'info'),history:()=>card(undefined,'history'),
     promoted:()=>{
      // A player returning after a promotion sees both the unlock and the
      // carried-over paw prints without replaying the award animation.
      const before=s.diary;
      s.diary=newDiary();
      s.diary.jobs=['1food','1door','1box','1tray','1water','1toy','1snack','1service','1returning','1pet','1laprest','1hold','1sand','1sleep','1plate','2food','2water','2tray'];
      card();
      if(!document.querySelector('.carePromotion')?.textContent.includes('2日目　初昇格！ ゆっくりまばたき解禁')||
         document.querySelector('.ownerRow strong').textContent!=='3')issues.push('promotion');
      s.diary=before;
     }
    })){
     show();
     for(const el of document.querySelectorAll('#popup,.phoneStart,#ownerCard,.frontInner,.infoInner,.recordList,.cardStage,.carePromotion,.phoneMoment,.appTile,.cardActions')){
      if(el.clientHeight&&(el.scrollHeight>el.clientHeight+2||el.scrollWidth>el.clientWidth+2))
       issues.push([mode,el.id||el.className,el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth]);
     }
    }
    return issues;
   });
   assert.deepEqual(faults,[],w+'x'+h+' '+JSON.stringify(faults));
  }
  assert.deepEqual(errors,[]);
  console.log('PASS two app views, saved choice, opt-in SNS, legacy invitation, 0 stamps, 5 jobs, promotion recall, capture return, pause, first salary and 7 layouts');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
