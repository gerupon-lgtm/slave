// Preserve the first evening sniff through photo selection, save and the next morning.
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
  await start('2026-04-11');
  await p.evaluate(()=>{
   close();s.clock=19*3600;s.intro=false;
   Object.assign(s,{meal:'done',outcome:'stayed',remaining:0});
   for(const phase of ['wash','chatter','slowBlink']){
    const l=s.life;s.life={...l,phase,time:2};collectMoment(s);s.life=l;
   }
   s.scene='sniff';s.diary.ticket='bliss';s.diary.sniff={t:1.45,tried:true};
   s.diary.reel=[pose(s)];tickSniff(s,.52);finishSniff(s);s.scene='room';
   s.diary.discovery=null;restCat(s,60);
   if(!valid(s))throw Error('fixture');
   if(reviewMoments().length!==4)throw Error('lost candidate');
   reflection();
  });
  await tap('shot-prev');
  assert.match(await p.locator('.nightPhoto').innerText(),/初めてのしぐさ/);
  await tap('pasteShot');await snap('first');
  assert.deepEqual(await p.evaluate(()=>{
    const day=s.day,photo=pasted(day),img=photoImage(photo);
    if(!save(true))throw Error(problem);
    close();tomorrow(s,true);
    return [photo.frame[0],photo.clock,photoImage(pasted(day))===img,valid(s),reviewMoments().length];
  }),['sniff',68400,true,true,0]);
  assert.deepEqual(errors,[]);
  console.log('PASS three poses + first discovery, night sniff, save and next day');
 }catch(e){console.error(errors,await p.locator('#popup').innerText());throw e}
 finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({executablePath:fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined});
 try{await trial(b,360,640)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
