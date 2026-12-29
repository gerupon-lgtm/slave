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
     delete s.gameStart;s.house.tears=6;
     s.budget={...wallet(s),offer:1};s.privacy={stage:'due'};
     ensureGuests(s).bell={day:s.day,i:10,left:15};
     visitMenu();
    });
    const problem=await page.evaluate(()=>{
     const all=[...popup.querySelectorAll('button')],box=popup.getBoundingClientRect();
     const first=popup.querySelector('.careGrid')?.children;
     if(first?.[0]?.dataset.act!=='water'||first?.[1]?.dataset.act!=='tray')return 'missing chores';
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
  }
  if(issues.length)console.error(issues);
  await page.setViewportSize({width:412,height:784});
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
   assert(await page.locator('#popup').getByText('水替え済み').isDisabled());
   assert.equal(await page.locator('#popup [data-act=tray]').innerText(),'トイレの続き');
   await tap('tray');await page.waitForFunction(()=>s.chore==='scoop');
  }
  await setup();
  await page.evaluate(()=>{
   s.meal='eat';s.remaining=10;visitMenu();
  });
  assert(await page.locator('#popup [data-act=water]').isEnabled());
  await tap('water');await page.waitForFunction(()=>s.house.water);
  const result=await page.evaluate(()=>{
   s=fresh('すず','stayed');s.age=12;
   const b=ensureGuests(s);
   for(let n=0;n<28;n++){b.seed=n;if(atDoor(s)===1)break}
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
  console.log('PASS care menu, 8 viewports, direct room taps, meal, resume, guest delay and hidden cat');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
