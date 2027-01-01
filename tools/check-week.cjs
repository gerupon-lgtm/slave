// Select a future workday, request, move and cancel leave, then check the inbox.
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
  await start('2026-04-06');
  const day=await p.evaluate(()=>{
   close();
   while(workInfo(s).service<10){workEngaged(s);if(!tomorrow(s,true))throw Error('day')}
   nyChooseBroker(s,1);nySet(s,0,1n);nyBuy(s,0,1n,true,gameDate(s));nyMilestones(s,gameDate(s));bulletinMarket(s,gameDate(s));bulletinTrend(s);
   if(!valid(s))throw Error('invalid');
   phoneHome(false);
   return s.day;
  });
  await tap('work-menu');await tap('work-plans');
  const dates=await p.evaluate(()=>Array.from({length:6},(_,i)=>s.day+i+1).filter(d=>workPlan(s,d)!=='休日'));
  const [one,two]=dates;
  await tap('work-week-'+one+'-0');await tap('work-plan-'+one+'-0-cat');
  await tap('work-book-'+one+'-0-cat');await tap('work-plans');
  await tap('work-week-'+one+'-0');await tap('work-dates-0-'+one);
  await tap('work-week-'+two+'-'+one);await tap('work-book-'+two+'-'+one+'-cat');
  assert(await p.evaluate(d=>workPlan(s,d)==='有休'&&valid(s),two));
  await tap('work-plans');await tap('work-week-'+two+'-0');await tap('work-cancel-'+two);
  assert(await p.evaluate(()=>workInfo(s).leave===1&&valid(s)));
  await tap('phoneClose');
  await p.evaluate(()=>{phoneHome(false);mailArchive()});
  const count=await p.evaluate(()=>s.inbox.items.length);
  await tap('inbox-readall');
  assert.deepEqual(await p.evaluate(()=>[unreadLetters(s).length,s.inbox.items.length,valid(s)]),[0,count,true]);
  assert.deepEqual(errors,[]);
  console.log('PASS leave, move, cancel and read all',day);
 }catch(e){console.error(errors,await p.locator('#popup').innerText());throw e}
 finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({executablePath:fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined});
 try{await trial(b,360,640)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
