// Local browser checks for fixed holiday panels, puzzle hand-off and time stops.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {chromium}=require('playwright');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},locale:'ja-JP',timezoneId:'Asia/Tokyo',
   hasTouch:true,isMobile:true,serviceWorkers:'block'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>new URL(r.request().url()).pathname==='/'?r.fulfill({path:path.join(dir,'index.html')}):r.abort());
  await page.goto('http://localhost/',{timeout:60000});
  await page.waitForFunction(()=>menu==='title'&&popup.open);
  const snap=async name=>{
   if(process.env.HOLIDAY_SHOTS)await page.screenshot({path:path.join(process.env.HOLIDAY_SHOTS,name+'.png')});
  };
  await page.evaluate(()=>{
   close();started=true;fromTitle=false;settings.sound=false;
   s=adoptKitten('もなか','yarn','female','female');enterRoom(s);chooseStart(s,'2027-01-01');
   s.age=20;s.greeting=4;roomFeed().morning=true;s.meal='done';s.outcome='stayed';s.remaining=0;
   restCat(s,100);holidayChoose(s,()=>0);s.holidayPlay.book=4;hud();
  });
  const tap=async name=>page.locator('[data-act="'+name+'"]').first().tap();
  await tap('day');await tap('holiday-next');await page.waitForFunction(()=>holidayActive(s));
  const dims=[[320,568],[375,704],[390,844],[430,900],[820,390]];
  for(const [width,height] of dims){
   await page.setViewportSize({width,height});
   const issues=await page.evaluate(()=>{
    const bad=[],a=s.holidayPlay,original={...a};
    function check(redraw=true){
     if(redraw)drawLive(performance.now());
     hud();
     for(const id of ['panel','say']){
      const el=$(id);
      if(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)bad.push([a.hobby,a.book,id,el.innerText]);
     }
     for(const b of $('panel').querySelectorAll('button')){
      const rect=b.getBoundingClientRect();
      if(rect.top<0||rect.bottom>innerHeight||rect.left<0||rect.right>innerWidth||b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+1)bad.push([a.hobby,b.innerText]);
     }
    }
    for(const hobby of holidayHobbies.filter(h=>h!=='quiet')){
     a.hobby=hobby;a.invite=['puzzle','plane'].includes(hobby)?hobby:'';
     for(const phase of ['noon','evening']){
      a.phase=phase;holidayView(a).t=1.8;check();
      if(holidayPastimes[hobby]){
       for(const reply of ['join','watch']){
        a.reply=reply;
        for(const turn of [1,2,3]){a.turn=turn;check(turn===1)}
       }
       delete a.reply;delete a.turn;
      }
      if(hobby==='tv')for(let i=0;i<5;i++){a.cm=i;holidayView(a).t=4;check()}
      if(hobby==='read')for(let i=0;i<5;i++){a.book=i;check()}
     }
    }
    Object.assign(a,original);holidayView(a).t=2;hud();return bad;
   });
   assert.deepEqual(issues,[],width+'×'+height+' '+JSON.stringify(issues));
  }
  await page.setViewportSize({width:390,height:844});
  for(const hobby of ['sketch','stretch','song','photo']){
   await page.evaluate(h=>{
    const a=s.holidayPlay;a.hobby=h;delete a.reply;delete a.turn;holidayViews.delete(a);
    holidayView(a).t=1.5;hud();
   },hobby);
   const next=page.locator('#panel [data-act="holiday-next"]');
   const action=page.locator('#panel [data-act="holiday-try"]');
   const firstLabel=await action.innerText();
   const box=await next.boundingBox();
   await tap('holiday-try');
   if(hobby==='song')assert.match(await action.innerText(),/録音中/);
   await page.waitForFunction(()=>s.holidayPlay.reply&&!document.querySelector('[data-act="holiday-try"]').disabled);
   assert.notEqual(await action.innerText(),firstLabel);
   const [reply,caption]=await page.evaluate(()=>[s.holidayPlay.reply,$('say').textContent]);
   assert.deepEqual(await next.boundingBox(),box);
   assert(await page.evaluate(()=>valid(s)&&workClock(s)===720&&workInfo(s).remaining===360));
   await snap('holiday-'+hobby);
   await tap('holiday-try');
   await page.waitForFunction(()=>s.holidayPlay.turn===2&&holidayView(s.holidayPlay).t-holidayView(s.holidayPlay).triedAt>.6);
   assert.equal(await page.evaluate(()=>s.holidayPlay.reply),reply);
   assert.notEqual(await page.locator('#say').innerText(),caption);
   assert.deepEqual(await next.boundingBox(),box);
  }
  await page.evaluate(()=>{delete s.holidayPlay.reply;delete s.holidayPlay.turn;holidayViews.delete(s.holidayPlay)});
  await page.evaluate(()=>{s.holidayPlay.hobby='tv';holidayView(s.holidayPlay).t=1.5;hud()});await snap('holiday-tv');
  const tv=await page.locator('#stage').boundingBox();
  const floorTap=(x,y)=>page.touchscreen.tap(tv.x+x*tv.width/360,tv.y+y*tv.height/360);
  // In January the heater can occupy x=12..66 or x=90..144, depending on the box.
  await floorTap(78,205);
  await page.waitForFunction(()=>s.holidayPlay.standing&&!holidayView(s.holidayPlay).destination);
  assert(await page.evaluate(()=>Math.abs(s.p.x-78)<2&&Math.abs(s.p.y-205)<2&&workClock(s)===720&&valid(s)));
  await snap('holiday-tv-walk');
  await tap('suspend');await tap('continue');
  await page.waitForFunction(()=>!popup.open&&!readingResume(s)&&holidayView(s.holidayPlay).t>1.4);
  assert(await page.evaluate(()=>s.holidayPlay.standing&&Math.abs(s.p.x-78)<2));
  await floorTap(202,226);
  await page.waitForFunction(()=>!s.holidayPlay.standing);
  assert(await page.evaluate(()=>s.p.x===tvSeat.x&&s.p.y===tvSeat.y&&holidayActive(s)&&workClock(s)===720));
  await snap('holiday-tv-back');
  await page.evaluate(()=>{s.holidayPlay.hobby='read';holidayView(s.holidayPlay).t=1.5;hud()});await snap('holiday-read');
  await tap('holiday-read');
  assert(await page.evaluate(()=>holidayView(s.holidayPlay).t>=1.5),'turning a page must not replay the delivery');
  await tap('holiday-next');await tap('holiday-clean');await snap('holiday-tidy');
  let rect=await page.locator('#stage').boundingBox();
  const point=(x,y)=>[rect.x+x*rect.width/360,rect.y+y*rect.height/360];
  const place=async(x,y)=>page.touchscreen.tap(...point(x,y));
  await place(64,224);await place(54,82);
  await page.mouse.move(...point(183,235));await page.mouse.down();await page.mouse.move(...point(178,82),{steps:6});await page.mouse.up();
  assert.equal(await page.evaluate(()=>s.holidayPlay.tidy),3);
  await tap('suspend');await tap('continue');
  await page.waitForFunction(()=>!popup.open&&!popup.classList.contains('leaving')&&!readingResume(s)&&holidayActive(s));
  rect=await page.locator('#stage').boundingBox();
  await place(296,216);await place(306,82);
  assert.equal(await page.evaluate(()=>s.holidayPlay.phase),'done');
  await tap('holiday-accept');
  assert(await page.evaluate(()=>s.scene==='jigsaw'&&s.jigsaw.phase==='ready'&&s.day===1&&workInfo(s).remaining===360));
  // Start in a fresh home, outside the return guard after a minigame.
  await page.setViewportSize({width:412,height:784});
  await page.goto('http://localhost:8132/',{timeout:60000});
  await page.waitForFunction(()=>menu==='title'&&popup.open);
  await page.evaluate(()=>{
   close();started=true;fromTitle=false;settings.sound=false;
   s=adoptKitten('すず','yarn','female','female');enterRoom(s);chooseStart(s,'2027-01-01');
   if(!tomorrow(s,true))throw Error('Missing second morning');
   s.guests.seen=s.day;s.age=30;s.greeting=4;roomFeed().morning=true;s.meal='done';s.outcome='stayed';s.remaining=0;
   restCat(s,30);s.life.time=1;s.house.quizAt=1;
   if(!offerQuiz(s))throw Error('Missing quiz');
   reviewFrame();hud();
  });
  await page.waitForFunction(()=>!popup.classList.contains('leaving')&&dayEnabled());
  await tap('day');await snap('holiday-quiz');await tap('holiday-pass');
  assert(await page.evaluate(()=>!s.quizInvite&&!s.quiz&&holidayResting(s)&&menu==='holiday'&&workClock(s)<720));
  await page.locator('#popup [data-act="holiday-next"]').waitFor({state:'visible'});
  await tap('back');
  await page.waitForFunction(()=>!popup.open&&!popup.classList.contains('leaving'));
  await page.evaluate(()=>{
   s.age+=15;s.house.quizAt=1;restCat(s,30);s.life.time=1;
   if(!offerQuiz(s))throw Error('Missing second quiz');
   reviewFrame();hud();
  });
  await tap('day');await tap('holiday-quiz');
  assert(await page.evaluate(()=>!popup.open&&!!s.quiz&&!s.quizInvite));
  // Closing a book link restores the scene, without rolling back a purchase.
  await page.goto('http://localhost:8133/',{timeout:60000});
  await page.waitForFunction(()=>menu==='title'&&popup.open);
  await page.evaluate(()=>{
   close();started=true;fromTitle=false;settings.sound=false;
   s=adoptKitten('まる','yarn','female','female');enterRoom(s);chooseStart(s,'2027-01-01');
   s.age=20;s.greeting=4;roomFeed().morning=true;s.meal='done';s.outcome='stayed';s.remaining=0;
   restCat(s,100);
   const a=holidayChoose(s,()=>0);a.book=3;a.mess=false;
   holidayAdvance(s);holidayView(a).t=3;hud();
  });
  const ready=()=>page.waitForFunction(()=>!popup.open&&!popup.classList.contains('leaving')&&holidayActive(s));
  const tapPage=async id=>{
   const target=page.locator('#popup [data-act="'+id+'"]').first();
   while(!await target.isVisible()){
    const next=page.locator('#popup [data-act="phoneNext"]');
    assert(await next.isVisible()&&await next.isEnabled(),'missing '+id);
    await next.tap();
   }
   await target.tap();
  };
  await ready();await tap('holiday-read');
  const photograph=async label=>{
   const before=await page.evaluate(()=>s.observations?.current?.shots.length||0);
   await tap('camera');
   assert.equal(await page.evaluate(()=>menu),'photo');
   assert.equal(await page.locator('#popup [data-act=back]').innerText(),label+'に戻る');
   assert(await page.evaluate(before=>{
    const shots=s.observations.current.shots,original=shots.at(-1);
    return shots.length===before+1&&original.holiday&&original.image?.startsWith('data:image/')&&
     original.at===Math.floor(s.clock)&&valid(JSON.parse(JSON.stringify(s)));
   },before));
   await snap('photo-'+label);
   await tapPage('back');await ready();
  };
  await photograph('読書');
  const coins=await page.evaluate(()=>coinsOnHand(s));
  for(const [book,screen] of [[3,'fire'],[1,'living'],[2,'goodsStore']]){
   await page.evaluate(book=>{s.holidayPlay.book=book;lastPanel='';hud()},book);
   await tap('holiday-more');
   assert.equal(await page.evaluate(()=>menu),screen);
   if(book===3)await tapPage('fire-view-15-0-0');
   if(book===1){
    await tapPage('living-view-chicken');await tapPage('living-pay-chicken-0-on-1');
   }
   assert.equal(await page.locator('#popup [data-act="back"]').textContent(),'読書に戻る');
   await tapPage('back');await ready();
   assert(await page.evaluate(()=>s.holidayPlay.page==='end'&&holidayView(s.holidayPlay).t>=3&&workClock(s)===720&&valid(s)));
  }
  assert.equal(await page.evaluate(()=>coinsOnHand(s)),coins-1);
  await tap('holiday-next');
  for(const hobby of ['tv','photo']){
   await page.evaluate(h=>{const a=s.holidayPlay;a.hobby=h;holidayView(a).t=6;hud()},hobby);
   if(hobby==='tv')await photograph('テレビ');
   await tap('holiday-more');
   assert.equal(await page.evaluate(()=>menu),'social');
   if(hobby==='tv'){
    await tapPage('social-profile');await tapPage('social-role-2');
   }
   await tap('phoneClose');await ready();
   assert(await page.evaluate(()=>s.holidayPlay.phase==='evening'&&holidayView(s.holidayPlay).t>=6&&
    s.social.role===2&&workClock(s)===1020&&valid(s)));
  }
  await tap('holiday-room');
  await tap('phone');await tap('phoneClose');
  assert(await page.evaluate(()=>!holidayActive(s)&&!popup.open));
  await page.evaluate(()=>reflection());
  assert(await page.evaluate(()=>popup.querySelector('.nightFrame img').src===s.observations.current.shots.at(-1).image));
  await snap('review-holiday');
  await tapPage('back');
  // Keep this household separate from the photo and shopping save above.
  await page.goto('http://localhost:8134/',{timeout:60000});
  await page.waitForFunction(()=>menu==='title'&&popup.open);
  await page.evaluate(()=>{
   close();started=true;fromTitle=false;settings.sound=false;
   s=adoptKitten('すず','yarn','female','female');enterRoom(s);chooseStart(s,'2027-01-01');
   s.age=20;s.greeting=4;roomFeed().morning=true;s.meal='done';s.outcome='stayed';s.remaining=0;
   restCat(s,100);holidayChoose(s,()=>.999);workAdvance(s,677);holidayMenu();
  });
  await tapPage('holiday-next');
  await page.waitForTimeout(3700);
  assert(await page.evaluate(()=>workClock(s)>=1020&&$('say').textContent.includes(holidayMemory(s.holidayPlay))));
  await snap('quiet');
  await tap('day');
  assert(await page.evaluate(()=>!roomFeed().afternoon&&menu==='day'&&popup.textContent.includes(holidayMemory(s.holidayPlay))));
  await snap('quiet-memory');
  assert.deepEqual(errors,[]);
  console.log('PASS holiday scenes, four repeatable pastimes, book/SNS returns, TV walk, 5 viewport sizes, tap + drag, resume, puzzle entry and quiz choices');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
