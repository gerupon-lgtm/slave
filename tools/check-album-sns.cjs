// Disposable save. Exercise the same moment from the journal and from SNS.
const {chromium}=require('playwright');
const path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
 try{
  const page=await browser.newPage({locale:'ja-JP',timezoneId:'Asia/Tokyo',hasTouch:true,isMobile:true,
   viewport:{width:360,height:640},serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.stack));
  page.setDefaultTimeout(5000);
  page.setDefaultNavigationTimeout(30000);
  await page.route('**/*',r=>r.request().url()==='http://localhost/'?r.fulfill({path:path.join(dir,'index.html')}):r.abort());
  await page.goto('http://localhost/');await page.waitForFunction(()=>menu==='title'&&popup.open);
  const el=id=>page.locator('#popup [data-act="'+id+'"]').first();
  const tap=async id=>{
   await page.waitForFunction(()=>!phoneSheet||phoneSheet.pages||menu==='phoneHome');
   for(let i=0;i<10&&!await el(id).isVisible();i++){
    const next=el('phoneNext');
    if(!await next.isVisible()||!await next.isEnabled())break;
    await next.tap();
   }
   await el(id).tap();
   assert.deepEqual(errors,[]);
  };
  const diary=action=>tap('journal-memory-'+action);
  const layout=async tag=>{
   for(const [width,height] of [[320,568],[568,320],[844,390],[390,844],[360,640]]){
    await page.setViewportSize({width,height});
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    const overflow=await page.evaluate(()=>[popup,...popup.querySelectorAll('.phoneContent,.ddBook,.ddPaper,.diaryDraft,.ddFoot,.ddGrid,.ddCards')]
     .map(x=>[x.className,x.scrollHeight-x.clientHeight,x.scrollWidth-x.clientWidth]).filter(a=>a[1]>2||a[2]>2));
    if(process.env.CAT_SNAPSHOTS)await page.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,tag+'-'+width+'.png')});
    assert.deepEqual(overflow,[],tag+' '+width+'x'+height+' '+JSON.stringify(overflow));
    if(tag==='choice')assert.equal(await page.locator('#popup [data-act^="social-startphoto-"]:visible').count(),3);
   }
  };
  const state=()=>page.evaluate(()=>[s.social?.drafts.length??0,s.social?.posts.length??0,workInfo(s).remaining,valid(s)]);
  const before=await page.evaluate(()=>{
   s=adoptKitten('もなか','yarn','female','male');enterRoom(s);
   started=true;trial=null;fromTitle=false;close();
   if(!chooseStart(s,'2026-04-17'))throw Error('日付');
   observeDay(s,Date.now());
   for(let i=0;i<3;i++){s.catTime+=2;diaryCapture(s,stage)}
   if(!valid(s))throw Error(problem);
   book();
   return [s.observations.pages.length,s.observations.current.shots.length,albumChoices(0).length,albumChoices(2).length];
  });
  assert.deepEqual(before,[0,3,3,0]);
  const initial=await state();
  await diary('latest');assert.equal(await page.locator('.ddWriting').count(),0);
  await diary('book');await diary('list');await layout('list');
  await diary('open-0');await layout('today');
  assert.equal(await el('journal-memory-read').count(),0);
  await diary('pick');await diary('choose-2');await diary('apply');
  await diary('sns');await layout('choice');
  assert.equal(await page.locator('[data-act^="social-startphoto-2-"]').count(),0);
  await page.locator('.phoneTop button:first-child').tap();assert.deepEqual(await state(),initial);
  assert.equal(await page.evaluate(()=>s.observations.current.selected),2);
  // The selected photo must not be replaced by, or coupled to, suggested media.
  await page.evaluate(()=>{
   s.catTime+=2;
   watchRecord(s,watchHome(s,'hand'),'video');
  });
  await diary('sns');await page.locator('[data-act^="social-startphoto-1-"]').tap();
  const draft=await page.evaluate(()=>{
   const d=s.social.drafts[0];
   return [d.refs.length,socialParts(s,d)[0].m.frame[1],socialReady(s,d),s.observations.current.shots[2].frame[1]];
  });
  assert.deepEqual(draft,[1,600,false,600]);
  assert.deepEqual(await state(),[1,0,initial[2],true]);
  await page.locator('.phoneTop button:first-child').tap();
  assert.equal(await page.evaluate(()=>menu),'observation');
  // Remove the original from today's album without losing the reserved frame.
  for(const id of ['pick','choose-0','apply','pick','choose-2','remove','discard'])await diary(id);
  assert.deepEqual(await page.evaluate(()=>{
   const v=JSON.parse(JSON.stringify(s));
   return [albumChoices(1).length,v.observations.current.shots.length,socialParts(v,v.social.drafts[0])[0].m.frame[1],valid(v)];
  }),[2,2,600,true]);
  // An old-style reference without a take number stays valid after a swap,
  // even if the original was already removed when the slot was replaced.
  assert.deepEqual(await page.evaluate(()=>{
   const v=JSON.parse(JSON.stringify(s)),d=v.social.drafts[0];
   function refAt(index){return socialPhotoKey(socialSnapshots(v).get(v.observations.current.shots[index]))}
   const first=refAt(0),second=refAt(1);
   if(!socialChangeSource(v,d.id,first,0)||!diarySelect(v,v.observations.current,1))throw Error('選び直し');
   if(!discardDiaryCandidate(v,0,0)||!socialChangeSource(v,d.id,second,0))throw Error('差し替え');
   return [valid(v),socialParts(v,d)[0].m.frame[1],v.social.photos.length];
  }),[true,400,1]);
  await page.evaluate(()=>{
   for(let i=1;i<5;i++)if(!socialCreate(s,0))throw Error('下書き');
  });
  const full=await state();
  await diary('sns');assert.equal(await el('social-drafts').count(),1);
  assert.equal(await page.locator('[data-act^="social-startphoto-"]').count(),0);
  await diary('reopen');assert.deepEqual(await state(),full);
  await page.evaluate(()=>{
   observeDay(s,Date.now()+86400000);
   diaryPage('own',0);
  });
  await layout('completed');
  await diary('sns');await diary('reopen');await diary('pair');await diary('read');
  assert.equal(await el('journal-memory-sns').count(),0);
  await page.evaluate(()=>{
   const id=s.social.drafts.at(-1).id;
   if(!socialDeleteDraft(s,id))throw Error('下書きを整理');
   s.catTime+=3;
   if(!watchRecord(s,watchHome(s,'hand'),'photo'))throw Error('スマホで撮影');
   diaryPage('own',1);
  });
  await diary('sns');await page.locator('[data-act^="social-startphoto-0-w"]').tap();
  assert(await page.evaluate(()=>s.social.drafts.at(-1).refs[0].startsWith('w')&&valid(s)&&!s.social.posts.length));
  assert.deepEqual(errors,[]);
  console.log('PASS same-day album, separate poses, back, explicit draft, retained frame, full drafts and private diary');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
