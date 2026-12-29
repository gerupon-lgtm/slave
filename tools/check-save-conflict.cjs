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
  // Only one page exists. Fail reads strictly AFTER the browser has already
  // accepted a write. A repeated check must never repeat the transaction.
  await page.evaluate(()=>{
   const proto=Storage.prototype,read=proto.getItem,write=proto.setItem;
   function interrupt(count,action){
    let writes=0,misses=0;
    proto.setItem=function(k,v){
     write.call(this,k,v);
     if(k===key)writes++;
    };
    proto.getItem=function(k){
     if(k===key&&writes&&misses<count){
      misses++;throw new DOMException('readback','SecurityError');
     }
     return read.call(this,k);
    };
    try{action()}finally{proto.getItem=read;proto.setItem=write}
    if(writes!==1||misses!==count)throw Error('unexpected I/O: '+[writes,misses]);
   }
   const current=()=>JSON.parse(localStorage.getItem(key));
   for(const count of [1,2]){
    const coins=wallet(s).coins,rev=s.revision,rows=ledgerInfo(s).rows.length;
    interrupt(count,()=>{
     if(!financeCommit(v=>payCoins(v,1,'高級ささみ缶')))throw Error('charge failed: '+problem);
    });
    for(const v of [s,current()]){
     if(v.revision!==rev+1||wallet(v).coins!==coins-1||ledgerInfo(v).rows.length!==rows+1)throw Error('charge diverged');
    }
    if(blocked||!!problem!==(count===2))throw Error('unexpected save state: '+problem);
    if(!save()||blocked||problem||current().revision!==rev+2||wallet(current()).coins!==coins-1)throw Error('autosave after receipt');
   }
   interrupt(2,()=>activate('suspend'));
   if(menu!=='saveError'||blocked||popup.innerText.includes('閉じて大丈夫'))throw Error('premature success');
   const snapshot=localStorage.getItem(key);
   activate('suspend');
   if(localStorage.getItem(key)!==snapshot)throw Error('retry rewrote a saved suspension');
   if(menu!=='suspended'||!popup.innerText.includes('閉じて大丈夫')||blocked)throw Error('retry');
   activate('continue');
   // Recovering a file must keep the original home as the backup, even if
   // both reads after the main write throw.
   const before=localStorage.getItem(key);
   preview(before);
   interrupt(2,()=>replace());
   if(current().revision!==s.revision||localStorage.getItem(backup)!==before||blocked)throw Error('recovery backup');
   if(!save(true)||problem)throw Error('save after restore');
   close();hud();
   // An unreadable slot must not be treated as an empty save, nor permit
   // an unverified charge to overwrite a different same-number revision.
   const original=localStorage.getItem(key);
   proto.getItem=function(k){if(k===key)throw Error('read denied');return read.call(this,k)};
   try{if(save(true)||blocked)throw Error('read error mistaken for conflict')}finally{proto.getItem=read}
   if(localStorage.getItem(key)!==original||!save(true))throw Error('read retry');
  });
  console.log('PASS one tab, temporary and repeated readback errors, payment once, autosave, suspension and restore');
  const other=await context.newPage();await other.goto('http://localhost/other');
  await page.bringToFront();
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
  // A simultaneous writer may have picked the SAME revision number.
  const sameNumber=await other.evaluate(key=>{
   const v=JSON.parse(localStorage.getItem(key));v.saved++;
   const raw=JSON.stringify(v);localStorage.setItem(key,raw);return raw;
  },key);
  await page.waitForFunction(()=>blocked);
  assert(await page.evaluate(()=>!save()&&!save(true)));
  assert.equal(await other.evaluate(k=>localStorage.getItem(k),key),sameNumber);
  // A storage event may be delayed. Simulate a competing write between
  // an unverified payment and the next autosave, in one JavaScript task.
  await page.reload();await page.waitForFunction(()=>menu==='title'&&started&&!blocked);
  await page.evaluate(()=>{
   const proto=Storage.prototype,read=proto.getItem;
   let first=true;
   proto.getItem=function(k){
    if(k===key){
     if(!first)throw Error('readback denied');
     first=false;
    }
    return read.call(this,k);
   };
   try{
    if(!financeCommit(v=>payCoins(v,1,'高級ささみ缶'))||!problem||blocked)throw Error('missing pending payment');
   }finally{proto.getItem=read}
   const other=JSON.parse(localStorage.getItem(key));other.saved++;
   const raw=JSON.stringify(other);localStorage.setItem(key,raw);
   if(save()||!blocked||localStorage.getItem(key)!==raw)throw Error('overwrote competing save');
   preview(JSON.stringify(s));
   if(menu==='restore')throw Error('stale import allowed');
  });
  await page.reload();await page.waitForFunction(()=>menu==='title'&&started&&!blocked);
  assert(await page.evaluate(()=>{
   localStorage.removeItem(key);
   return !save()&&blocked&&problem.includes('見つかりません')&&localStorage.getItem(key)===null;
  }));
  assert.deepEqual(errors,[]);
  console.log('PASS day 6 WFH, sales, second tab, interruption, export, reload and record protection');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
