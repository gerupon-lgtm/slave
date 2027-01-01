// Test the inlined calendar, including narrow screens. The game cannot fetch a calendar at runtime.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const file=path.resolve(process.argv[2]||'prototype/dist','index.html');
async function trial(browser,width,height){
 const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,locale:'ja-JP',timezoneId:'America/Los_Angeles',serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(12000);
 await p.route('**/*',route=>new URL(route.request().url()).pathname==='/'?route.fulfill({path:file}):route.abort());
 const snap=async name=>{
  await p.waitForTimeout(240);
  if(process.env.CAT_SNAPSHOTS)await p.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,name+'-'+width+'.png')});
  const overflow=await p.evaluate(()=>[...document.querySelectorAll('#popup[open],.phoneContent,.workWeek li')].filter(e=>e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+2).map(e=>[e.className,e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]));
  assert.deepEqual(overflow,[],name+' '+width+' '+JSON.stringify(overflow));
 };
 try{
  await p.goto('http://localhost/');await p.waitForFunction(()=>popup.open&&menu==='title');
  const start=async date=>p.evaluate(date=>{
   close();settings.sound=false;started=true;fromTitle=false;const revision=s.revision;
   s=adoptKitten('もなか','yarn','male','female');s.revision=revision;enterRoom(s);
   if(!chooseStart(s,date))throw Error(date);
   hud();draw(s);phoneHome(false);
  },date);
  const tap=id=>p.locator('#popup [data-act="'+id+'"]:visible').first().tap();
  await start('2026-05-04');
  assert.equal(await p.locator('#popup [data-act="work-menu"] small').innerText(),'祝日　みどりの日');
  await tap('work-menu');await snap('holiday');
  assert.match(await p.locator('#popup').innerText(),/360分/);
  assert.equal(await p.locator('[data-act="work-start"],[data-act="work-change"],[data-act="work-leave"]').count(),0);
  await tap('work-plans');await snap('leave');
  assert.equal(await p.locator(".workWeek li.holiday").count(),3);
  await tap("work-week-2-0");assert.match(await p.locator("#popup").innerText(),/こどもの日/);
  await tap("work-week-3-0");assert.match(await p.locator("#popup").innerText(),/振替休日/);
  await start('2026-09-22');await tap('work-menu');await snap('bridge');
  assert.match(await p.locator('#popup').innerText(),/国民の休日/);
  for(const [date,time,label] of [['2026-04-07',485,'8:30に自動出発'],['2026-04-07',515,'食べ終わったら自動で出発'],['2026-04-08',495,'9:00に自動始業']]){
   await start(date);
   await p.evaluate(time=>{s.clock=time*60;s.meal='eat';s.remaining=8;workMenu()},time);
   assert((await p.locator('#popup').innerText()).includes(label));
   await snap('meal-'+time);
   await p.locator('#popup [data-act="back"]:visible').filter({hasText:'食事中'}).tap();
   await p.waitForFunction(()=>!popup.open,null,{timeout:2000});
   const ok=await p.evaluate(()=>{
    if(workDesk(s))return 'started too soon';
    s.meal='done';s.remaining=0;s.outcome='stayed';
    s.clock=(workInfo(s).place==='出社'?Math.max(510,workClock(s)):540)*60;
    workFrame(0);return workDesk(s)||[s.scene,s.meal,s.intro,!!press,!!s.flow,s.work.phase,workClock(s),problem];
   });
   assert.equal(ok,true,label+' '+JSON.stringify(ok));
  }
  assert.deepEqual(errors,[]);
  console.log('PASS',width,height,'holidays, leave, pre-start meal and auto departure');
 }finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{for(const [w,h] of [[412,784],[320,568],[375,667]])await trial(b,w,h)}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
