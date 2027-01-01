// Exercise the bundled app in disposable profiles, without a live save or network.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
async function run(browser,width){
 const page=await browser.newPage({locale:'ja-JP',timezoneId:'Asia/Tokyo',viewport:{width,height:width>500?820:720},
  serviceWorkers:'block',hasTouch:width<500,isMobile:width<500});
 const errors=[];
 page.setDefaultTimeout(5000);
 page.setDefaultNavigationTimeout(30000);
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
  await click('clinic-menu');
  assert.match(await page.locator('.clinicStory').innerText(),/無料.*\s+時刻も自由時間も変わりません/);
  await click('clinic-vaccine');
  if(await page.locator('[data-act=clinic-sofa]').count())await click('clinic-'+await page.evaluate(()=>clinicCurrent(s).spot));
  await click('clinic-force');await click('clinic-consult');await page.waitForTimeout(250);await snapshot('clinic');
  await page.keyboard.press('Escape');await page.waitForTimeout(260);
  assert(await page.evaluate(()=>popup.open&&clinicAway(s)&&clinicCurrent(s).step==='shot'));
  await click('suspend');await page.reload();await page.waitForFunction(()=>menu==='title'&&started);
  await click('continue');
  // A pre-calendar save first chooses its anniversary. The visit stays in progress.
  assert.equal(await page.evaluate(()=>menu),'gameDate');await click('startConfirm');
  assert.deepEqual(await page.evaluate(()=>[menu,clinicCurrent(s).step,clinicPatient(s).visits]),['clinic','shot',1]);
  await click('clinic-comfort');await click('clinic-return');
  assert.deepEqual(await page.evaluate(()=>[clinicPatient(s).shots,clinicPatient(s).visits,wallet(s).coins,valid(s)]),[1,1,16,true]);
  assert.equal(await page.locator('.clinicStory').evaluate(el=>{
   const range=document.createRange();range.selectNodeContents(el);
   return range.getClientRects().length;
  }),1,'予防接種の帰宅コメントは１行に収まる '+width);
  await snapshot('clinic-reply');
  await click('clinic-leave');
  await page.waitForFunction(()=>$('say').textContent.includes('予防接種を終えて帰宅'));
  await snapshot('clinic-home');
  await page.evaluate(()=>{
   const saved=s.log.slice(),notes=saved.filter(x=>x.includes('通院　'));
   book(false,'clinic');
   const rows=[...popup.querySelectorAll('.journalRows p')];
   if(!notes.length||rows.length!==notes.length||rows.some((row,i)=>
    row.querySelector('small')?.textContent!=='通院'||row.querySelector('span')?.textContent!==notes[i].split('通院　')[1]))
    throw Error('通院ラベルと手帳の本文を確認してください');
   if(JSON.stringify(saved)!==JSON.stringify(s.log))throw Error('通院の保存記録が変化しました');
  });
  await page.evaluate(()=>{close();save(true);title()});
  if(await page.evaluate(()=>testEdition)){
   const saved=await page.evaluate(()=>localStorage.getItem(key));
   const ids=await page.evaluate(()=>checks.filter(x=>/^(eco|clinic)-/.test(x.id)).map(c=>c.id));
   assert.equal(ids.filter(id=>id.startsWith('clinic-')).length,5);
   assert.equal(ids.filter(id=>id.startsWith('eco-')).length,19);
   assert(ids.includes('eco-study'));
   for(const id of ids){
    await page.evaluate(id=>runCheck(checks.find(x=>x.id===id)),id);
    assert(await page.evaluate(id=>currentCheck?.id===id&&popup.open&&valid(s)&&popup.scrollWidth<=popup.clientWidth+1,id),'scene '+id);
    if(['eco-cm','eco-house','clinic-floor','eco-move','eco-watch'].includes(id)){
     await page.waitForTimeout(245);await snapshot(id);
    }
    if(errors.length)throw Error(errors.join(' / '));
   }
   await page.evaluate(()=>runCheck(checks.find(x=>x.id==='sakanade')));
   await page.waitForTimeout(290);
   const {x,y,width:w,height:h}=await page.locator('#stage').boundingBox();
   await page.mouse.move(x+w*268/360,y+h*216/360);await page.mouse.down();
   await page.mouse.move(x+w*208/360,y+h*216/360,{steps:4});await page.mouse.up();
   await page.locator('[data-act="check-result"]').first().click();
   await page.waitForTimeout(250);await snapshot('result');
   assert.match(await page.locator('#popup').innerText(),/逆なでとして|逆なで　1/);
   await click('check-retry');assert.equal(await page.evaluate(()=>s.touch.bristle||0),0);
   await page.locator('#checkBar [data-act="check-exit"]').click();
   assert.equal(await page.evaluate(()=>localStorage.getItem(key)),saved);
  }else{
   assert(await page.evaluate(()=>typeof clinicTrial==='undefined'&&typeof addEconomyChecks==='undefined'&&typeof decisionPage==='undefined'));
  }
  assert.deepEqual(errors,[]);
  console.log('PASS',width,'clinic, save at visit, restore, decision display and isolation');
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
