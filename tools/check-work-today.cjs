// Use the phone controls from a fresh weekday through the evening.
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
  const open=id=>p.locator('[data-act="'+id+'"]:visible').first().tap();
  await start('2026-04-08');
  await tap('work-menu');await snap('morning');
  assert.equal(await p.evaluate(()=>phoneSheet.pages.length),1);
  await tap('work-plans');await snap('week');
  await tap('work-week-2-0');await snap('future');
  assert.match(await p.locator('#popup').innerText(),/使える有休がありません/);
  await tap('phoneClose');await open('phone');await tap('work-menu');await tap('work-do-study');
  await tap('work-durations');await tap('work-tick-study-20');
  if(await p.locator('#studyCat').count())await tap('work-do-study');
  await tap('work-tick-study-40');
  await snap('study');
  assert.match(await p.locator('#popup').innerText(),/勉強を60分/);
  assert(await p.evaluate(()=>workInfo(s).remaining===120&&valid(s)));
  if(await p.locator('#popup [data-act=work-menu]:visible').count())await tap('work-menu');
  await tap('work-start');await open('phone');await tap('work-menu');await snap('onshift');
  if(await p.locator('#popup [data-act=work-fast]').isVisible()){
   await tap('work-fast');await snap('assignment');
   await p.frameLocator('#salesGames').locator('[data-action=cancel]').tap();
  }else await tap('phoneClose');
  await open('work-finish');
  if(await p.locator('#popup [data-act=work-delegate]').isVisible())await tap('work-delegate');
  await open('phone');await tap('work-menu');await snap('night');
  await tap('work-after');await snap('after');await tap('back');
  assert(await p.evaluate(()=>!popup.open&&workInfo(s).remaining===120&&valid(s)));
  assert.deepEqual(errors,[]);
  console.log('PASS work today',width,height);
 }catch(e){console.error(errors,await p.locator('#popup').innerText());throw e}
 finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({executablePath:fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined});
 try{await trial(b,360,640)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
