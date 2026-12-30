// Exercise journal and SNS paths on a disposable save. No network or
// personal photos are used.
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
  page.setDefaultNavigationTimeout(20000);
  await page.route('**/*',r=>new URL(r.request().url()).pathname==='/'?r.fulfill({path:path.join(dir,'index.html')}):r.abort());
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
   if(!process.env.CAT_SNAPSHOTS)return;
   await page.waitForTimeout(200);
   await page.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,name+'.png')});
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
  await click('phoneAll');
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
  // The iframe itself is tested with offline mode in check-guide-spec.cjs.
  assert.equal(await page.locator('.catGuide .specLink').getAttribute('data-act'),'guideSpec');
  assert.equal(await page.locator('#popup a[href*="purr-touch"],#popup a[href*="karuta/listen"]').count(),0);
  await click('book');
  assert.equal(await page.inputValue('#journalFilter'),'company');
  assert.equal(await page.evaluate(()=>valid(s)&&save(true)),true);
  // A day with no other notes still has an entry in both views. It
  // must be possible to read it without recording a second transaction.
  const before=await page.evaluate(()=>{
   close();s.log=[];s.diary.photos=[];
   book();return JSON.stringify(s);
  });
  await page.selectOption('#journalFilter','company');
  await click('journal-mark-1');
  assert.equal((await page.locator('#popup').textContent()).match(/初めての積立/g).length,1);
  await click('journal-return');
  await click('journal-topics');
  await page.selectOption('#journalFilter','1');
  await click('journal-mark-1');
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>menu==='book');
  assert.equal(await page.inputValue('#journalFilter'),'1');
  assert.equal(await page.evaluate(()=>JSON.stringify(s)),before);
  // A silent day can leave the recent pair, but the gap remains legible.
  await page.evaluate(()=>{
   close();s.day=14;s.log=['9日目　そばにいたら、最後までカリカリと食べた。','12日目　手を止めると、頭をぐいっと押しつけてきた。'];
   book();
  });
  assert.equal(await page.locator('.blankDay').filter({hasText:'10〜11日目'}).count(),1);
  await page.selectOption('#journalFilter','food');
  assert.equal(await page.locator('.blankDay').count(),0);
  await click('journal-topics');
  assert.equal(await page.locator('.blankDay').count(),0);
  // Navigate past the first batch, expand a day, and open the manual.
  await page.evaluate(()=>{
   close();s.nyasa=null;s.day=35;
   s.log=Array.from({length:35},(_,i)=>(i+1)+'日目　仕事　お客様にご挨拶。');
   book();
  });
  await click('journal-days-16');
  const past=page.locator('#journalList details').nth(22);
  await past.locator('summary').tap();
  const scroll=await page.locator('#journalList').evaluate(el=>el.scrollTop);
  assert(scroll>0);
  for(const [enter,leave] of [['catGuide','book'],['catProfile','profileBack'],['album','book'],['journal-memory-list','journal-memory-book']]){
   await click(enter);await click(leave);
   assert(await past.evaluate(el=>el.open));
   assert.equal(await page.locator('#journalList').evaluate(el=>el.scrollTop),scroll);
  }
  const original=await page.evaluate(()=>localStorage.getItem(key));
  await page.goto('http://localhost/?morning=home&sample=journal');
  await page.waitForFunction(()=>menu==='book'&&popup.open);
  assert.deepEqual(await page.evaluate(()=>[!!valid(s),s.observations.current.shots.length,s.nyasa.count,s.closet.items[0].state]),[true,1,1,'stored']);
  assert.equal(await page.evaluate(()=>localStorage.getItem(key)),original);
  await snap('journal-sample');
  await click('goods-history');await click('goods-item-1');await click('phoneReturn');await click('goods-book');
  assert.equal(await page.evaluate(()=>menu),'book');
  await page.evaluate(()=>{close();companyRecord(s,'care');book()});
  await click('office-menu');
  await page.locator('.phoneTop button:first-child').tap();
  assert.equal(await page.evaluate(()=>menu),'book');
  await click('journal-mark-1');await click('journal-return');
  assert.equal(await page.evaluate(()=>localStorage.getItem(key)),original);
  assert.deepEqual(errors,[]);
  console.log('PASS private photos, SNS selection and retention, office favourite, NYASA journal return, guide and care links');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
