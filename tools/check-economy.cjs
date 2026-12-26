// Exercise the bundled app in disposable profiles, without a live save or network.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
async function run(browser,width){
 const page=await browser.newPage({locale:'ja-JP',timezoneId:'Asia/Tokyo',viewport:{width,height:width>500?820:720},
  serviceWorkers:'block',hasTouch:width<500,isMobile:width<500});
 const errors=[];
 page.setDefaultTimeout(5000);
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>new URL(r.request().url()).pathname==='/'?
  r.fulfill({path:path.join(dir,'index.html')}):r.abort());
 await page.goto('http://localhost/');
 await page.waitForFunction(()=>menu==='title'&&popup.open);
 await page.evaluate(()=>{
  s=adoptKitten('もなか','yarn','female','female');enterRoom(s);
  started=true;fromTitle=false;
  if(!save(true))throw Error(problem);
  visitMenu();
 });
 const click=async id=>{
  await page.locator('#popup [data-act="'+id+'"]').first().click();
  assert(await page.evaluate(()=>popup.scrollWidth<=popup.clientWidth+1),'overflow: '+id);
  if(errors.length)throw Error(errors.join('\n'));
 };
 const snapshot=async tag=>{
  if(process.env.CAT_SNAPSHOTS)await page.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,tag+'-'+width+'.png')});
 };
 try{
  await click('cash-book');await click('watch-menu');await click('watch-home-hand');
  await click('watch-shoot-hand-0-photo');
  await page.evaluate(()=>visitMenu());
  await click('social-menu');await snapshot('sns');
  await click('social-new-0');await click('social-spend-1-10-10');
  await click('social-preview-1');await snapshot('preview');
  if(await page.locator('[data-act=social-crop-1]').count())await click('social-crop-1');
  await click('social-publish-1');
  assert.deepEqual(await page.evaluate(()=>[s.social.posts.length,s.social.drafts.length,workInfo(s).remaining]),[1,0,170]);
  await page.evaluate(()=>cashBook());
  await click('nyasa-menu');await click('nyasa-guide');
  for(let i=1;i<=4;i++){
   await page.waitForTimeout(220);
   await snapshot('sheet'+i);
   assert(await page.evaluate(()=>popup.scrollHeight<=popup.clientHeight+2),'long sheet '+i);
   await click('nyasa-guide-'+(i+1));
  }
  await click('nyasa-funds');await click('nyasa-fund-3');await click('nyasa-buy-3');
  await page.fill('#nyAmount','3');await click('nyasa-preview-buy-3');
  await click('nyasa-confirm');await click('nyasa-execute');
  assert.deepEqual(await page.evaluate(()=>[wallet(s).coins,String(nyasaValue(s))]),[13,'300000000000000']);
  await click('nyasa-plans');await click('nyasa-save-3');await page.fill('#nyAmount','1');
  await click('nyasa-preview-save-3');await click('nyasa-execute');
  await page.evaluate(()=>cashBook());await click('fire-menu');await snapshot('fire');
  await click('fire-schedule');await click('fire-apply');
  await page.evaluate(()=>{
   if(!tomorrow(s,true)||!save(true))throw Error(problem||'retirement');
   cashBook();
  });
  assert.equal(await page.evaluate(()=>s.fire.mode),'off');
  await click('fire-menu');await click('fire-return');await click('fire-book-0');
  await page.evaluate(()=>{
   if(!tomorrow(s,true)||!save(true))throw Error(problem||'return');
   const ms=Date.now()+48*3600*1000;
   calendarTick(s,ms);
   if(!save(true))throw Error(problem||'settle');
   cashBook();
  });
  await click('cash-months');await snapshot('month');
  const state=()=>page.evaluate(()=>[s.day,s.fire.mode,s.fire.returns,s.nyasa.plans.length,s.social.posts.length,s.finance.reports.length,valid(s)]);
  assert.deepEqual(await state(),[3,'on',1,1,1,1,true]);
  await page.reload();await page.waitForFunction(()=>menu==='title'&&started);
  assert.deepEqual(await state(),[3,'on',1,1,1,1,true]);
  assert.deepEqual(errors,[]);
  console.log('PASS',width,'publish, guide, order, plan, FIRE, return, close, restore');
 }catch(e){
  console.error(width,errors,await page.evaluate(()=>[menu,problem,popup.innerText.slice(0,320)]));
  throw e;
 }finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{for(const width of [390,320,1024])await run(browser,width)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
