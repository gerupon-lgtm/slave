// Exercise journal navigation, private snapshots and the windscreen locally.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const dist=process.argv[2]||path.join(__dirname,'../prototype/dist');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},locale:'ja-JP',timezoneId:'Asia/Tokyo',reducedMotion:'reduce',serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>r.request().url()==='http://localhost/'?r.fulfill({path:path.join(dist,'index.html')}):r.abort());
  await page.goto('http://localhost/');await page.waitForFunction(()=>menu==='title'&&popup.open);
  const state=await page.evaluate(()=>{
   s=adoptKitten('もなか','yarn','male');chooseStart(s,'2025-01-01');s.intro=false;
   started=true;blocked=false;trial=null;fromTitle=false;
   const now=Date.now,t=now(),dd=86400000;
   try{
    for(let n=3;n>=1;n--){
     Date.now=()=>t-n*dd;observeDay(s,Date.now());
     noticeCat(s,n===3?'lap':n===2?'box':'toy');
     if(n<3)for(let i=0;i<6;i++){s.catTime+=2;diaryCapture(s,stage)}
    }
   }finally{Date.now=now}
   observeDay(s,t);book();
   return [valid(s),problem,s.observations.pages.map(p=>p.shots.length)];
  });
  assert.deepEqual(state,[true,'',[0,6,6]]);
  const tap=async action=>page.locator('#popup [data-act="journal-memory-'+action+'"]').first().click();
  const snap=async(label,width)=>{
   if(process.env.CAT_SNAPSHOTS)await page.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,'diary-'+label+'-'+width+'.png')});
  };
  await snap('cover',390);
  for(const action of ['latest','pair','zoom-cat','zoom-own','pair','own','pick','choose-3','apply','pick','choose-4','remove','choose-4','remove','discard','list','open-0','next']){
   await tap(action);
   for(const [width,height] of [[390,844],[320,568],[844,390],[568,320],[740,412],[1024,768]]){
    await page.setViewportSize({width,height});
    const overflow=await page.evaluate(()=>[...popup.querySelectorAll('.ddBook,.ddPaper,.ddWriting,.ddCards,.ddGrid,.ddSpread,.ddPhoto,.ddFoot'),popup]
     .map(x=>[x.className||'popup',x.scrollHeight-x.clientHeight,x.scrollWidth-x.clientWidth]).filter(a=>a[1]>2||a[2]>2));
    assert.deepEqual(overflow,[],action+' at '+width+'x'+height);
    if(width===390||width===568)await snap(action,width);
   }
  }
  const restored=await page.evaluate(()=>{
   const pages=s.observations.pages;
   pages[1].shots[0]={day:1,at:0,watch:999};
   diaryPage('pair',1);
   return [pages[2].selected,valid(s),popup.querySelectorAll('.ddLost').length,popup.querySelectorAll('.ddPhoto img').length];
  });
  assert.deepEqual(restored,[3,true,1,1]);
  await tap('read');assert((await page.locator('.ddWriting').textContent()).includes('はこ'));
  await tap('list');await tap('book');
  await page.evaluate(()=>{
   watchState(s).gear.push({id:1,type:'mic',site:'on',paid:18,lock:false,fault:''});
   s.watch.next=2;watchUnitPage(1);
  });
  assert.equal(await page.locator('img[alt="ふわふわの風防"]').count(),1);
  await page.locator('[data-act="watch-listen"]').click();
  await page.waitForSelector('#watchMic');await page.waitForTimeout(1000);
  assert((await page.locator('.watchNote').textContent()).includes('ふわふわの風防'));
  await snap('mic',1024);
  assert.deepEqual(errors,[]);
  console.log('PASS six journal layouts, paired views, selection, missing media, microphone artwork');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
