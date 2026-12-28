// Exercise journal and SNS paths on a disposable save. External destinations
// are checked as links only, and no network or personal photos are used.
const {chromium}=require('playwright');
const path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
 try{
  const page=await browser.newPage({locale:'ja-JP',timezoneId:'Asia/Tokyo',hasTouch:true,isMobile:true,
   viewport:{width:360,height:640},serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.stack));
  page.setDefaultTimeout(5000);
  await page.route('**/*',r=>r.request().url()==='http://localhost/'?r.fulfill({path:path.join(dir,'index.html')}):r.abort());
  await page.goto('http://localhost/');await page.waitForFunction(()=>menu==='title'&&popup.open);
  const click=async id=>{
   const button=page.locator('#popup [data-act="'+id+'"]').first();
   await page.waitForFunction(()=>!phoneSheet||phoneSheet.pages||menu==='phoneHome');
   for(let i=0;i<10&&!await button.isVisible();i++){
    const next=page.locator('#popup [data-act=phoneNext]');
    if(!await next.isVisible()||!await next.isEnabled())break;
    await next.tap();
   }
   await button.tap();
   if(errors.length)throw Error(errors[0]);
  };
  const snap=async name=>{
   if(process.env.CAT_SNAPSHOTS)await page.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,name+'.png')});
  };
  await page.evaluate(()=>{
   s=adoptKitten('もなか','yarn','female','male');enterRoom(s);
   started=true;trial=null;fromTitle=false;close();
   if(!chooseStart(s,'2026-04-17'))throw Error('日付');
   observeDay(s,Date.now());
   diaryCapture(s,stage);
   const p=s.observations.current;
   if(!p.shots[0]?.frame)throw Error('missing pose');
   socialState(s,Date.now(),gameDate(s));
   if(socialCreate(s,0)||albumChoices(2).length)throw Error('automatic use of a private shot');
   if(!save(true)||!valid(s))throw Error(problem);
   visitMenu();
  });
  assert.equal(await page.locator('#popup [data-act=work-menu],#popup [data-act=cash-book],#popup [data-act=social-menu]').count(),0);
  await page.evaluate(()=>{close();phoneAction('phone')});
  await click('social-menu');await click('social-new-0');
  const album=page.locator('#popup [data-act^="social-startphoto-"]');
  await album.first().waitFor();
  await page.waitForFunction(()=>document.querySelector('.albumPick img')?.complete);
  await page.waitForTimeout(280);
  assert(await album.first().evaluate(button=>{
   const r=button.getBoundingClientRect(),image=button.querySelector('img').getBoundingClientRect();
   return image.top>=r.top&&image.left>=r.left&&image.right<=r.right&&image.bottom<=r.bottom;
  }));
  await snap('album');
  assert.equal(await page.evaluate(()=>s.social.drafts.length),0);
  await album.first().tap();
  assert(await page.evaluate(()=>s.social.drafts.length===1&&s.social.photos[0].kind==='snapshot'&&valid(s)));
  const draft=await page.evaluate(()=>s.social.drafts[0].id);
  await click('social-pick-'+draft+'-0-0');
  await click('social-album-'+draft+'-0-0');await snap('album-used');
  await click('phoneClose');
  await page.evaluate(()=>{
   const c=s.observations.current;c.shots=[];c.selected=-1;
   if(!socialParts(s,s.social.drafts[0])[0]||!valid(s))throw Error('失われた下書き');
   s.diary.photos=[{day:1,kind:'eat',clock:Math.floor(s.clock),stage:'adult',coat:defaultCoat,frame:pose(s)}];
   note(s,'仕事　営業部の初日');
   nyasaCalendar(s,gameDate(s));nyChooseBroker(s,1);
   if(!nyBuy(s,0,1n,true,gameDate(s)))throw Error('購入');
   nyMilestones(s,gameDate(s));
   if(!valid(s))throw Error('試験データ');
   book();
  });
  await click('journal-desk-1');assert(await page.evaluate(()=>s.diary.photos[0].favorite&&valid(s)));
  await click('journal-desk-1');assert(await page.evaluate(()=>!s.diary.photos[0].favorite));
  await click('journal-desk-1');
  await page.selectOption('#journalFilter','company');
  await click('journal-nyasa');await snap('ny-diary');
  assert.equal(await page.locator('#popup [data-act^="nyasa-"]').count(),0);
  await click('journal-return');assert.equal(await page.inputValue('#journalFilter'),'company');
  await click('journal-mark-1');await click('journal-return');
  assert.equal(await page.inputValue('#journalFilter'),'company');
  await click('catGuide');await snap('spec');
  const spec=page.locator('#popup .specLink');
  assert.equal(await spec.getAttribute('target'),'_blank');
  assert.match(await spec.getAttribute('href'),/sikumilab-tests\/neko-spec\//);
  assert.equal(await page.locator('#popup a[href*="purr-touch"],#popup a[href*="karuta/listen"]').count(),0);
  assert.equal(await page.evaluate(()=>valid(s)&&save(true)),true);
  assert.deepEqual(errors,[]);
  console.log('PASS private photos, SNS selection and retention, office favourite, NYASA journal return, guide and care links');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
