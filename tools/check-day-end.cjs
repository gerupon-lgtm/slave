// The morning, delivery and mail share the same save. Only the date, clock
// and arrivals are fixtures. Navigate through the controls on the built page.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
  const p=await browser.newPage({viewport:{width:412,height:784},locale:'ja-JP',timezoneId:'Asia/Tokyo',
   isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>new URL(r.request().url()).pathname==='/'?r.fulfill({path:path.join(dir,'index.html')}):r.abort());
  const shot=async name=>{
   if(process.env.DAY_SHOTS)await p.screenshot({path:path.join(process.env.DAY_SHOTS,name+'.png')});
  };
  const button=id=>p.locator(id[0]==='#'?id:':is(#popup[open],body:not(:has(#popup[open]))) [data-act="'+id+'"]:visible').first();
  const tick=ms=>p.clock.runFor(ms);
  const tap=async id=>{
   if(!await button(id).isVisible()&&await button('phoneNext').isVisible()){
    for(let i=0;i<8&&!await button(id).isVisible()&&await button('phoneNext').isEnabled();i++){
     await button('phoneNext').tap();await tick(100);
    }
   }
   assert(await button(id).isVisible(),id+' '+(await p.locator('#popup').textContent()).slice(0,220));
   await button(id).tap();await tick(150);
   assert.deepEqual(errors,[]);
  };
  const time=new Date('2026-12-30T07:44:00+09:00');
  await p.clock.install({time});await p.clock.pauseAt(new Date(+time+5000));
  await p.goto('http://localhost/');
  await p.locator('#popup .homeView').waitFor();
  await tap('menu');await shot('title-settings');
  assert(await p.evaluate(()=>$('titleBehind')?.inert&&!!$('titleBehind').querySelector('canvas')&&!$('titleBehind').querySelector('[data-act]')));
  await p.setViewportSize({width:1280,height:937});
  const centered=()=>p.evaluate(()=>Math.abs(popup.getBoundingClientRect().left+popup.offsetWidth/2-innerWidth/2)<2);
  assert(await centered(),'settings above title');
  await tap('credits');assert(await centered(),'credits above title');await tap('menu');
  await p.setViewportSize({width:412,height:784});
  await tap('prefs-display');await tap('back');await tap('back');
  assert(await p.evaluate(()=>menu==='title'&&!$('titleBehind')));
  // A six-day save with an older delivery must show the original day.
  assert.deepEqual(await p.evaluate(()=>{
   const care={day:4,date:'2026-12-28',kind:'care',read:false,title:'猫'};
   const v={day:6,gameStart:'2026-12-23',log:[],company:{date:care.date,reports:[care],topic:null}};
   const rows=()=>indexJournal(v).days.get(4).map(x=>x.text);
   const first=rows();
   if(workReports(v.company).length||v.log.length||companyChange(v,'report-'+care.date))throw Error('private report');
   companyCalendar(v,'2026-12-29');
   companyCalendar(v,'2026-12-30');
   const job={...care,kind:'office'};
   v.log.push('4日目　営業部　チラシ　成功 ＋2点','4日目　営業部　校正　自動対応 0点');
   return [first.length,first[0].includes('ふたりの時間'),rows().filter(x=>x===first[0]).length,
    v.company.reports.length,reportDay(v,job),companyReportNote(v,job)[1]];
  }),[1,true,1,0,'2026-12-26　4日目','出社して勤務。営業部の依頼は担当1件、委任1件。']);
  // Both the title and the story come from the game day of the note.
  // A newer event must not change a page already written.
  const reports=await p.evaluate(()=>{
   const v={log:['3日目　'+holidayMemory({hobby:'puzzle'}),'4日目　'+holidayMemory({hobby:'quiet',quietReason:'sleep'})]};
   return [1,2,3,4].map(day=>personalNote(v,{kind:'care',day}));
  });
  assert.equal(new Set(reports.map(([title])=>title)).size,4);
  assert.match(reports[2][1],/運んできた/);
  assert.match(reports[3][1],/うとうと/);
  assert.deepEqual(await p.evaluate(()=>{
   const v={log:['1日目　季節　'+seasonMemories.wakeHeat,'2日目　季節　'+seasonMemories.wakeHeat,
    '3日目　季節　'+seasonMemories.fanOff]};
   return [1,2,3,4].map(day=>personalNote(v,{day,kind:'care'})[0]);
  }),['暖房係、起床','猫の予定表','節電担当大臣','ふたりの時間']);
  await p.evaluate(()=>{
   close();started=true;fromTitle=false;settings.sound=false;settings.hints=false;
   s=adoptKitten('そら','yarn','female','female');enterRoom(s);chooseStart(s,'2026-12-29');
   companyRecord(s,'office');tomorrow(s,true);
   Object.assign(s,{age:18,greeting:4,meal:'done',outcome:'stayed',remaining:0});
   roomFeed().morning=true;restCat(s,180);workAdvance(s,464);
   s.guests.seed=25;courierNotices(s);
   catSelfie(s);draw(s);hud();
   if(!valid(s)||!save(true))throw Error('day fixture '+problem);
  });
  await tick(520);
  const status=()=>p.evaluate(()=>[s.day,workClock(s),s.work.service,coinsOnHand(s),s.diary.mornings,valid(s)]);
  await tap('day');const morning=await status();
  assert.equal(morning[0],2);assert.equal(morning[1],464);
  await tap('next');assert.match(await p.locator('#popup').innerText(),/まだ朝/);
  await shot('morning-confirm');
  await p.setViewportSize({width:320,height:568});await tick(200);
  assert(await p.evaluate(()=>popup.scrollHeight<=popup.clientHeight+1&&popup.scrollWidth<=popup.clientWidth+1));
  await shot('small-confirm');await tap('back');
  assert.deepEqual(await status(),morning);await tick(490);
  await tap('#phoneTool');await tap('notice-list');await shot('bell');
  const inbox=()=>p.evaluate(()=>[unreadLetters(s).length,s.company.reports.filter(r=>!r.read).length,
   s.notices.list.find(n=>n.key==='courier')?.read,valid(s)]);
  // Wednesday also brings a channel bulletin. Only the cat's own thread
  // should remain after viewing it.
  assert.deepEqual(await inbox(),[2,1,false,true]);
  await tap('inbox-open-1');await tap('phoneClose');await tick(400);
  assert.deepEqual(await inbox(),[1,1,false,true]);
  await tap('#phoneTool');await tap('notice-list');
  await tap('notice-read-courier');await shot('delivery');
  assert.deepEqual(await inbox(),[1,1,true,true]);await tap('notice-list');
  assert.match(await p.locator('[data-act="notice-read-courier"]').textContent(),/確認済み/);
  await tap('office-menu');await tap('office-reports');await tap('office-report-2026-12-30');
  assert.match(await p.locator('#popup').innerText(),/2026-12-29\s+1日目 の日報/);
  assert.doesNotMatch(await p.locator('#popup').innerText(),/日目の続き/);
  assert.deepEqual(await inbox(),[1,0,true,true]);await tap('phoneClose');await tick(400);
  assert.equal(await p.locator('#phoneTool').getAttribute('data-unread'),'1');
  await tap('#phoneTool');await tap('notice-list');
  assert.doesNotMatch(await p.locator('[data-act="office-menu"]').textContent(),/未読/);
  await tap('inbox-open-2');await tap('phoneClose');await tick(420);
  assert.deepEqual(await inbox(),[0,0,true,true]);
  assert.equal(await p.locator('#phoneTool').getAttribute('data-unread'),'');
  // The same home reaches a public holiday. Cancelling at 16:59 must work,
  // and 17:00 must not introduce a second confirmation.
  await p.evaluate(()=>{
   for(let i=0;i<2;i++)tomorrow(s,true);
   s.prior='stayed';s.cat={...bowl};restCat(s,120);hud();draw(s);
  });
  await tick(2250);assert(await p.evaluate(()=>s.house.season?.scene==='bed'&&holidayMorning(s)));
  await tick(4400);assert(await p.evaluate(()=>s.house.season.scene==='ask'&&s.house.season.power==='off'));
  assert(await p.locator('#transferToast').isHidden());
  await shot('morning-cat');
  await tap('day');await shot('meal-choice');
  assert.equal(await p.locator('#popup h2').innerText(),'今日のごはんはどうする？');
  assert.equal(await p.locator('#popup p').count(),0);
  assert.deepEqual(await p.locator('#popup button').allTextContents(),['ごはんを用意する','今日は食事を見送る','部屋に戻る']);
  await tap('back');await tick(250);
  await p.evaluate(()=>{
   Object.assign(s,{meal:'done',outcome:'stayed',remaining:0});workAdvance(s,1019);hud();
  });
  await tick(450);await tap('day');await tap('holiday-review');await tap('next');
  assert.match(await p.locator('#popup').innerText(),/16:59/);await tap('back');
  await p.evaluate(()=>{workAdvance(s,1020);hud()});await tick(450);
  await tap('day');await tap('next');
  assert(await p.evaluate(()=>!popup.open&&s.flow?.kind==='dusk'));
  await p.goto('http://localhost/?morning=holiday&hobby=read&book=rent');
  await p.locator('[data-act="holiday-read"]').waitFor();
  await tick(1700);await tap('holiday-read');await tap('holiday-more');await shot('rent');
  assert.equal(await p.locator('#popup [data-act="back"]').textContent(),'読書に戻る');
  assert.equal(await button('holiday-return').getAttribute('aria-label'),'読書に戻る');
  await tap('holiday-return');await shot('resumed-book');
  assert(await p.evaluate(()=>holidayActive(s)&&s.holidayPlay.page==='end'&&workClock(s)===720));
  console.log('PASS title backdrop, early-night cancel, separate delivery / report / inbox, holiday wake, 16:59 / 17:00');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
