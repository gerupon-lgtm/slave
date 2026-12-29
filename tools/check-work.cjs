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
 await page.evaluate(quiet=>{
  s=adoptKitten('もなか','yarn','female','female');enterRoom(s);
  started=true;fromTitle=false;
  if(!chooseStart(s,'2026-04-17'))throw Error('日付設定');
  if(!workChange(s,'change'))throw Error('勤務変更');
  salesInit(s).week=quiet?0b01010:0b10101;
  s.clock=510*60;close();workFrame(0);
  if(!save(true))throw Error(problem);
 },width===390);
 const click=async id=>{
  await page.locator('#popup [data-act="'+id+'"]').first().click();
  assert(await page.evaluate(()=>popup.scrollWidth<=popup.clientWidth+1),'overflow: '+id);
  if(errors.length)throw Error(errors.join('\n'));
 };
 const snapshot=async tag=>{
  if(process.env.CAT_SNAPSHOTS)await page.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,tag+'-'+width+'.png')});
 };
 try{
  const desk=async id=>page.locator('#panel [data-act="work-'+id+'"]').click();
  const wait=()=>page.waitForTimeout(300);
  await wait();await snapshot('entrance');
  assert(await page.evaluate(()=>workDesk(s)&&s.work.desk.office&&s.work.phase==='ready'));
  await page.evaluate(()=>{s.clock=535*60;workMenu()});
  await wait();await snapshot('plan');
  await click('work-change');await wait();await snapshot('change');
  assert.match(await page.locator('#popup').innerText(),/15分の遅刻になります。\s*出社も在宅も基本給は同じです。\s*９時以降は変更できません。/);
  assert(await page.evaluate(()=>phoneSheet.pages.length===1&&phoneSheet.wrap.scrollHeight<=phoneSheet.wrap.clientHeight+1));
  await click('work-switch');
  await wait();await snapshot('wfh');
  assert.equal(await page.evaluate(()=>s.work.desk.late),15*60);
  await desk('watch');await wait();await snapshot('pet');
  await page.evaluate(()=>{workFrame(10);if(!save(true)||!valid(s))throw Error(problem||'保存')});
  assert.equal(await page.evaluate(()=>s.work.desk.caught),300);
  await wait();await snapshot('caught');
  assert.doesNotMatch(await page.locator('#say').innerText(),/なかったなぁ/);
  await desk('finish');
  if(await page.locator('#popup [data-act="work-delegate"]').isVisible())await click('work-delegate');
  assert.equal(await page.evaluate(()=>s.work.phase),'done');
  await wait();await snapshot('home-end');
  const end=await page.locator('#say').innerText();
  if(width===390)assert.match(end,/終業報告を送りました。\s*今日は営業部からの依頼、なかったなぁ。/);
  else assert.doesNotMatch(end,/なかったなぁ/);
  if(width===320)assert(await page.evaluate(()=>installGoods(s,'basket','',()=>.9,0,'packed',null,true)));
  await page.evaluate(()=>{if(!tomorrow(s,true)||!save(true))throw Error(problem);close();s.clock=510*60;workFrame(0);workFrame(20)});
  await wait();await snapshot('desk');
  assert(await page.evaluate(()=>workDesk(s)&&s.work.desk.office));
  await page.evaluate(()=>{s.clock=719*60;workFrame(1)});
  await wait();await snapshot('lunch');
  assert(await page.evaluate(()=>workLunch(s)));
  await desk('lunch');
  await page.evaluate(()=>{s.clock=1079*60;workFrame(1)});
  assert(await page.evaluate(()=>!workDesk(s)&&s.work.phase==='done'&&valid(s)));
  await wait();await snapshot('returned');
  await page.evaluate(parcel=>{
   const clue=watchHomeClue(s),say=$('say');
   if(!s.log.includes(s.day+'日目　ただいま。'+clue)||!watchLinks(s).includes(clue))throw Error('clue mismatch');
   if(parcel){
    if(!say.textContent.includes('荷物')||say.textContent.includes(clue))throw Error('parcel first');
    until=0;hud();
   }
   if(!say.textContent.includes(clue)||say.scrollHeight>say.clientHeight+1)throw Error('missing clue '+say.textContent);
  },width===320);
  if(width===320)await snapshot('clue');
  // The phone pauses the meal at the change deadline. Neither screen may
  // treat the lost change button as a completed day, or start work early.
  for(const place of ['在宅','出社']){
   const label=await page.evaluate(place=>{
    close();s=adoptKitten('すず','yarn','female','female');enterRoom(s);
    chooseStart(s,'2026-12-30');
    if(place==='出社'&&!workChange(s,'change'))throw Error('勤務変更');
    s.meal='eat';s.remaining=8;s.clock=540*60;
    workFrame(0);hud();phoneHome(false);
    return popup.querySelector('[data-act="work-menu"] small').textContent;
   },place);
   assert.equal(label,place+'　始業待ち');
   await page.evaluate(()=>{s.clock=541*60;phoneHome(false)});
   assert.equal(await page.locator('#popup [data-act="work-menu"] small').textContent(),label);
   await click('work-menu');await wait();await snapshot('waiting-'+place);
   const text=await page.locator('#popup').innerText();
   assert.match(text,place==='在宅'?/始業待ち\s*猫の食事後に自動で始業/:/始業待ち\s*猫の食事後に自動で出発/);
   assert.doesNotMatch(text,/勤務は終了|に変更|急な休み/);
   const started=await page.evaluate(()=>{
    if(workInfo(s).phase!=='ready'||!mealInProgress(s))throw Error('勤務開始前の食事');
    close();s.meal='done';s.remaining=0;s.outcome='stayed';workFrame(0);
    return [phoneWorkToday(),s.work.phase,s.work.desk.late];
   });
   assert.deepEqual(started,[place+'　勤務中','shift',place==='在宅'?60:1260]);
  }
  if(errors.length)throw Error(errors.join('\n'));
  console.log('PASS',width,'auto commute, change at 08:55, private time, lunch, return');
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
