// Choose SNS from all apps, with a first-day photograph.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
async function check(browser,crop,dispute=false,maskedFire=false){
 const page=await browser.newPage({viewport:{width:412,height:784},isMobile:true,hasTouch:true,locale:'ja-JP',
  reducedMotion:'reduce',serviceWorkers:'block'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>new URL(r.request().url()).pathname==='/'?
  r.fulfill({path:path.join(dir,'index.html')}):r.abort());
 await page.goto('http://localhost/',{timeout:60000});
 await page.waitForFunction(()=>menu==='title'&&popup.open);
 page.setDefaultTimeout(4500);
 await page.evaluate(crop=>{
  s=adoptKitten('もなか','yarn','female','female');enterRoom(s);
  started=true;fromTitle=false;settings.sound=false;
  if(!chooseStart(s,'2026-04-13'))throw Error('日付');
  if(crop&&!workChange(s,'change'))throw Error('勤務地');
  if(!workBegin(s,true))throw Error('始業');
  salesInit(s).week=27;
  Object.assign(salesPlan(s),{at:570,id:'memo'});
  workAdvance(s,570);close();workFrame(0);hud();
  if(!valid(s)||!save(true)||!requestPhoto(s))throw Error(problem||'依頼');
 },crop);
 const tap=async id=>{
  const el=page.locator('#popup [data-act="'+id+'"]:visible').first();
  for(let k=0;k<6&&!await el.count();k++){
   const next=page.locator('#popup [data-act=phoneNext]:visible:enabled');
   if(!await next.count())break;
   await next.tap();await page.waitForTimeout(140)
  }
  await el.tap();await page.waitForTimeout(220)
 };
 const snap=async id=>{if(process.env.CAT_SNAPSHOTS)await page.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,id+'.png')})};
 try{
  await page.locator('#phoneTool').tap();await tap('phoneAll');await tap('social-menu');
  await snap('menu');await tap('social-request');await snap('request');await tap('social-shoot-0');
  if(dispute)await tap('social-bait-1');
  await tap('social-spend-1-10-10');await snap('preview');
  await tap('social-publish-1');await snap('warn');
  assert(await page.evaluate(()=>s.social.posts.length===0&&valid(s)));
  if(crop){
   await tap('social-crop-1');await snap('mask');
   await page.evaluate(fire=>{Math.random=()=>fire ? .01 : .7},maskedFire||dispute);
   await tap('social-publish-1')
  }
  else await tap('social-confirmrisk-1');
  if(maskedFire){
   assert(await page.evaluate(()=>channelState(s,0)==='fire'&&s.social.channels[0].case.kind==='masked'));
   await snap('maskedFire');await tap('social-explain-0');
   assert(await page.evaluate(()=>!channelState(s,0)&&s.social.posts[0].status==='private'&&valid(s)&&save(true)));
   assert.deepEqual(errors,[]);console.log('PASS masked incident');return
  }
  if(dispute){
   await tap('social-confirmrisk-1');assert(await page.evaluate(()=>channelState(s,0)==='fire'));
   await tap('social-explain-0');assert(await page.evaluate(()=>!channelState(s,0)&&valid(s)&&save(true)));
   assert.deepEqual(errors,[]);console.log('PASS explanation');return;
  }
  await snap(crop?'safe':'ban');
  assert(await page.evaluate(crop=>{
   const p=s.social.posts[0];
   return valid(s)&&save(true)&&p&&p.hidden===crop&&p.status===(crop?'public':'private')&&channelState(s,0)===(crop?'':'time')
  },crop));
  await tap('social-menu');await tap('social-posts-0');await tap('social-post-1');
  assert.deepEqual(errors,[]);console.log('PASS request',crop?'masked':'suspension');
 }catch(e){console.log(errors,await page.evaluate(()=>[menu,problem,popup.innerText.slice(0,400)]));await snap('error');throw e}
 finally{await page.close()}
}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/chromium'});try{for(const crop of [false,true])await check(b,crop);await check(b,true,true);await check(b,true,false,true)}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
