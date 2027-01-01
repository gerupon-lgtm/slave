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
  if(name.startsWith('visitor'))assert(await p.evaluate(()=>{const {width,height}=document.querySelector('#studyCat').getBoundingClientRect();return Math.abs(width/height-216/84)<.015}));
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
  await p.evaluate(()=>{
   s.work??=freshWork();
   learning(s.work).minutes=[3000,1500,1500,1500,1500];
   if(!valid(s))throw Error('fixture');
  });
  await tap('work-menu');await tap('work-do-study');await snap('books');
  await tap('work-books');await snap('choose');await tap('work-subject-0');
  await tap('work-tests');await snap('tests');await tap('work-license-0');await tap('work-sit-0');
  await snap('exam');
  for(let i=0;i<3;i++){
   const answer=await p.evaluate(()=>{const e=s.work.learn.exam;return (e.order>>e.step)&1});
   await tap('work-answer-0-'+i+'-'+answer);
   if(i===0){
    await tap('phoneClose');await open('phone');await tap('work-menu');await tap('work-do-study');await tap('work-tests');
   }
  }
  await snap('pass');await tap('work-license-0');await snap('certificate');
  assert(await p.evaluate(()=>valid(s)&&workInfo(s).base===9));
  await tap('phoneClose');
  for(const i of [1,2,3,4]){
   await p.evaluate(i=>{close();phoneHome(false);workMenu();studyPage(false,'もなかが'+bookGuests[i],i)},i);
   await p.waitForTimeout(470);await snap('visitor'+i);
  }
  await p.evaluate(()=>{
   close();
   while(s.work.service<9||!workInfo(s).duty)if(!tomorrow(s,true))throw Error('day');
   s.meal='empty';if(!valid(s))throw Error('before rank');
   reflection();
  });
  await tap('next');await tap('sleepEarly');await snap('promotion');await tap('declineRank');
  await p.waitForFunction(()=>!s.flow&&s.work.service===10,null,{timeout:30000});
  assert(await p.evaluate(()=>valid(s)&&s.work.holdRank&&workInfo(s).rank==='平社員'));
  await p.evaluate(()=>{while(!workInfo(s).duty)if(!tomorrow(s,true))throw Error('day');phoneHome(false);workMenu();workHistory()});
  await snap('salary');
  await tap('work-rank-resume');
  await p.evaluate(()=>{close();reflection()});
  await tap('next');await tap('sleepEarly');await tap('acceptRank');
  await p.waitForFunction(()=>!s.flow&&s.work.service===11,null,{timeout:30000});
  assert(await p.evaluate(()=>valid(s)&&workInfo(s).base===11&&s.work.letters.length===1));
  assert.deepEqual(errors,[]);
  console.log('PASS study, resume exam, certificate, cat visits, deferred and accepted promotion',width);
 }catch(e){console.error(errors,await p.locator('#popup').innerText());throw e}
 finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({executablePath:fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined});
 try{await trial(b,360,640);await trial(b,320,568)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
