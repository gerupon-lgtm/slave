// Exercise an actual second tab on an isolated origin. Its stored copy must
// never be replaced by an interrupted negotiation or a stale export.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
  const context=await browser.newContext({hasTouch:true,isMobile:true,serviceWorkers:'block',acceptDownloads:true,viewport:{width:390,height:780}});
  const errors=[];
  context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
  await context.route('**/*',r=>{
   const route=new URL(r.request().url()).pathname;
   return route==='/'?r.fulfill({path:path.join(dir,'index.html')}):route==='/other'?r.fulfill({contentType:'text/html',body:'<p>別画面</p>'}):r.abort();
  });
  const other=await context.newPage();await other.goto('http://localhost/other');
  const page=await context.newPage();page.setDefaultTimeout(30000);
  await page.goto('http://localhost/',{timeout:60000});
  await page.waitForFunction(()=>menu==='title'&&popup.open);
  const key=await page.evaluate(()=>{
   s=fresh('もなか');s.work=freshWork();s.day=6;s.diary.mornings=5;s.clock=(5*24+7)*3600;
   settings.sound=false;started=true;fromTitle=false;close();
   if(!save(true)||!financeCommit(v=>workBegin(v,true)))throw Error('Shift '+problem);
   salesInit(s).week=27;Object.assign(salesPlan(s),{id:'sales',at:585});
   workAdvance(s,590);salesFrame(s);hud();
   if(blocked||!save(true)||s.work.desk.office||!salesAvailable(s))throw Error('Offer '+problem);
   return key;
  });
  await page.locator('[data-act=work-assignment]:visible').tap();
  const game=page.frameLocator('#salesGames');
  await game.locator('[data-action=begin]').tap();
  await page.waitForFunction(()=>s.work.sales.job.status==='active'&&!blocked);
  const newer=await other.evaluate(key=>{
   const v=JSON.parse(localStorage.getItem(key));v.revision++;
   const raw=JSON.stringify(v);localStorage.setItem(key,raw);return raw;
  },key);
  await page.waitForFunction(()=>blocked&&menu==='saveError'&&!salesPlaying&&popup.open);
  const button=id=>page.locator('#popup [data-act="'+id+'"]');
  for(const [width,height] of [[320,568],[568,320],[390,780]]){
   await page.setViewportSize({width,height});
   assert(await page.evaluate(()=>popup.scrollWidth<=popup.clientWidth+1&&popup.scrollHeight<=popup.clientHeight+1),'overflow '+width);
  }
  assert.equal(await page.locator('#salesGames').count(),0);
  if(process.env.CAT_SNAPSHOTS)await page.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,'save-conflict.png')});
  const download=page.waitForEvent('download');await button('dump').tap();
  const old=JSON.parse(fs.readFileSync(await (await download).path(),'utf8'));
  assert.equal(old.revision+1,JSON.parse(newer).revision);
  assert(await page.evaluate(v=>valid(v),old));
  assert.equal(await other.evaluate(k=>localStorage.getItem(k),key),newer);
  await Promise.all([page.waitForEvent('load'),button('reloadLatest').tap()]);
  await page.waitForFunction(()=>menu==='title'&&started&&!blocked);
  assert.equal(await page.evaluate(()=>s.revision),JSON.parse(newer).revision);
  assert.equal(await other.evaluate(k=>localStorage.getItem(k),key),newer);
  assert.deepEqual(errors,[]);
  console.log('PASS day 6 WFH, sales, second tab, interruption, export, reload and record protection');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
