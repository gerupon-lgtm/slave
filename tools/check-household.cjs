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
  await click('cash-book');await snapshot('ledger');
  await click('cash-new');
  await page.fill('#cash-name','<猫>のお年玉');
  await page.fill('#cash-goal','１２');
  await click('cash-save-0');
  await click('cash-pocket-1');
  await page.fill('#cash-amount','３');
  await click('cash-put-1');
  await click('cash-deposit-1-3');
  await click('cash-rules');await click('cash-modify-new');
  await page.fill('#cash-value','2');await page.check('#cash-stop');
  await click('cash-checkrule-new');await click('cash-confirmrule-new-1-salary-0-2-1');
  await click('cash-book');await snapshot('saving');
  await click('living-menu');await click('living-machines');
  await click('living-view-water');await snapshot('machine');
  await click('living-pay-water-0-on-12');
  assert.deepEqual(await page.evaluate(()=>[wallet(s).coins,livingBonus(s),coinsOnHand(s)]),[1,10,4]);
  await page.evaluate(()=>housingMenu());
  await click('work-menu');await snapshot('work');
  await click('work-start');
  await page.locator('#panel [data-act="work-scene"]').click();
  await page.locator('#panel [data-act="work-finish"]').click();
  if(await page.locator('#popup [data-act="work-delegate"]').isVisible())await click('work-delegate');
  assert.equal(await page.evaluate(()=>s.work.phase),'done');
  await page.evaluate(()=>workMenu());await click('work-more');
  await click('work-after');await click('work-do-home');await click('work-tick-home-20');
  await click('work-tick-home-40');
  assert.equal(await page.evaluate(()=>workInfo(s).remaining),120);
  await page.evaluate(()=>{if(!tomorrow(s,true)||!save(true))throw Error(problem);cashBook()});
  await snapshot('morning');
  const state=()=>page.evaluate(()=>[s.day,wallet(s).coins,coinsOnHand(s),workInfo(s).remaining,workInfo(s).service,s.finance.rows.length]);
  assert.deepEqual(await state(),[2,6,11,190,1,6]);
  await click('cash-months');
  await page.reload();await page.waitForFunction(()=>menu==='title'&&started);
  assert.deepEqual(await state(),[2,6,11,190,1,6]);
  assert(await page.evaluate(()=>{
   fromTitle=false;
   const prev=JSON.stringify(s),saved=localStorage.getItem(key),set=Storage.prototype.setItem;
   Storage.prototype.setItem=()=>{throw new DOMException('full','QuotaExceededError')};
   try{return !financeCommit(v=>payCoins(v,1,'猫缶'))&&JSON.stringify(s)===prev&&localStorage.getItem(key)===saved}
   finally{Storage.prototype.setItem=set}
  }));
  const amount=await page.evaluate(()=>{
   if(!closePocket(s,1))throw Error('closing');
   s.budget.coins=1000000000;
   if(!tomorrow(s,true)||!save(true))throw Error(problem);
   const raw=localStorage.getItem(key);
   preview(raw);
   if(menu!=='restore')throw Error(popup.innerText);
   replace();
   return [wallet(s).coins,JSON.parse(localStorage.getItem(key)).budget.coins,valid(s)];
  });
  assert.deepEqual(amount,[1000000006,1000000006,true]);
  assert.deepEqual(errors,[]);
  console.log('PASS',width,'wallet, work, device, payday, rollback, restore');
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
