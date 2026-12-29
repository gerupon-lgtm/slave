// Exercise the five taps in the normal phone, with a first-day photograph.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
async function check(browser,crop){
 const page=await browser.newPage({viewport:{width:412,height:784},isMobile:true,hasTouch:true,locale:'ja-JP',
  reducedMotion:'reduce',serviceWorkers:'block'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>new URL(r.request().url()).pathname==='/'?
  r.fulfill({path:path.join(dir,'index.html')}):r.abort());
 await page.goto('http://localhost/',{timeout:60000});
 await page.waitForFunction(()=>menu==='title'&&popup.open);
 await page.evaluate(crop=>{
  close();s=adoptKitten('すず','yarn','female','female');enterRoom(s);started=true;fromTitle=false;
  chooseStart(s,'2026-12-29');calendarTick(s,Date.now());
  s.meal='eat';s.remaining=6;s.clock=7*3600+36*60;s.cat={x:74,y:169};s.p={x:121,y:173};
  if(!crop)collectMoment(s);
  s.meal='done';s.remaining=0;s.outcome='stayed';setNotice(s,'social',true);hud();
  if(crop&&!watchRecord(s,watchHome(s,'hand'),'photo'))throw Error('Missing after-meal photo');
  if(!valid(s)||!save(true))throw Error('Invalid first-day photo');
 },crop);
 const action=id=>page.locator('#popup .phoneContent [data-act="'+id+'"]:visible').first();
 const tap=async id=>(id==='phone'?page.locator('#phoneTool'):action(id)).tap();
 const fits=async(id,preview=false)=>{
  for(const [width,height] of [[320,568],[360,640],[568,320],[844,390],[412,784]]){
   await page.setViewportSize({width,height});
   await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>{layoutPhone();done()}))));
   const result=await page.evaluate(()=>{
    const {page,pages,wrap}=phoneSheet;
    const box=wrap.querySelector('.phonePages')||wrap;
    return [page,pages.length,box.scrollWidth-box.clientWidth,box.scrollHeight-box.clientHeight];
   });
   const label=width+'×'+height+' '+id;
   assert.equal(result[0],0,label);assert(result[2]<=1&&result[3]<=2,label+' overflow');
   assert(await action(id).isVisible(),label);
   if(preview)assert.equal(result[1],1,label);
  }
 };
 const snap=async name=>{
  if(process.env.CAT_SNAPSHOTS)await page.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,(crop?'crop-':'post-')+name+'.png')});
 };
 await tap('phone');await snap('phone');
 const start=await page.evaluate(()=>s.clock);
 await tap('social-menu');await fits('social-new-0');await snap('channels');
 await tap('social-new-0');await fits('social-spend-1-10-10');await snap('make');
 if(!crop){
  // The same next action stays visible on the headline page. Changing
  // a title or leaving the draft must neither discard text nor cost time.
  for(const [width,height] of [[320,568],[360,640],[412,784]]){
   await page.setViewportSize({width,height});
   await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
   const next=action('social-spend-1-10-10');
   assert.equal(await next.textContent(),'10分使って投稿確認へ');
   const at=await next.boundingBox();
   await page.locator('#popup [data-act="phoneNext"]').tap();
   assert.deepEqual(await next.boundingBox(),at);
   assert.equal(await page.locator('#popup [data-act="social-menu"]').count(),1);
   const title=page.locator('#popup [data-act^="social-title-"]:visible:not(.mint)').last();
   const selected=await title.getAttribute('data-act');
   if(width===412)await page.locator('#socialLine').fill('おいしい？');
   await title.tap();
   await page.waitForFunction(()=>!!phoneSheet?.pages?.length);
   assert.equal(await page.evaluate(()=>phoneSheet.page),1);
   assert.match(await action(selected).textContent(),/✓/);
   if(width===412){
    assert.equal(await page.locator('#socialLine').inputValue(),'おいしい？');
    assert.equal(await page.evaluate(()=>s.social.drafts[0].text),'おいしい？');
    await page.locator('#socialLine').fill('おいしい？🐾');
    break;
   }
   await page.locator('#popup [data-act="phonePrev"]').tap();
  }
  await snap('headline');
  await tap('social-menu');await tap('social-drafts');await tap('social-edit-1');
  await page.locator('#popup [data-act="phoneNext"]').tap();
  assert.deepEqual(await page.evaluate(()=>[s.clock,workInfo(s).remaining,s.social.drafts[0].text]),[start,180,'おいしい？🐾']);
  await page.locator('#socialLine').fill('おいしい？🐾🐾');
 }
 await tap('social-spend-1-10-10');
 if(!crop){
  assert.equal(await page.locator('.socialSummary p').textContent(),'おいしい？🐾🐾');
  await tap('social-edit-1');
  assert.equal(await action('social-preview-1').textContent(),'投稿確認へ');
  await tap('social-preview-1');
 }
 assert.equal(await action('social-original-1').getAttribute('aria-pressed'),'true');
 if(crop)await tap('social-crop-1');
 await fits('social-publish-1',true);await snap('preview');
 assert.deepEqual(await page.evaluate(()=>[s.social.posts.length,s.social.drafts[0].hidden,s.clock,workInfo(s).remaining]),[0,crop,start,170]);
 if(crop)assert(await page.evaluate(()=>{
  const clip=popup.querySelector('.socialCrop'),frame=socialParts(s,s.social.drafts[0])[0].frames[0];
  const a=clip.getBoundingClientRect(),b=clip.querySelector('canvas').getBoundingClientRect();
  const catX=b.left+b.width*frame[2]/360;
  return b.width>=2*a.width&&Math.abs(catX-a.left-a.width/2)<5;
 }));
 // Compare actual pixels with the ordinary replay of this exact frame.
 // The original must still have its bubble. Only a crop removes the owner.
 const diff=await page.evaluate(()=>{
  const source=$('socialFrame0'),ctx=source.getContext('2d'),raw=document.createElement('canvas');
  raw.width=raw.height=360;
  const x=socialParts(s,s.social.drafts[0])[0],v=frameState(x.frames.at(-1),x.day),old=g;
  Object.assign(v,{previewAge:x.stage,previewGender:ownerGender(s)});
  const ref=raw.getContext('2d');ref.imageSmoothingEnabled=false;
  try{g=ref;withCatStyle(x.m.coat,()=>drawRoom(v))}finally{g=old}
  const changed=(x,y,w,h)=>{
   const a=ctx.getImageData(x,y,w,h).data,b=ref.getImageData(x,y,w,h).data;
   return a.some((c,i)=>c!==b[i]);
  };
  return [changed(55,85,40,16),changed(112,133,18,28),changed(66,149,15,20)];
 });
 assert.deepEqual(diff,[true,crop,false],'bubble, owner, cat');
 const frame=()=>page.evaluate(()=>$('socialFrame0').toDataURL());
 const preview=await frame();
 await tap('social-publish-1');
 assert.deepEqual(await page.evaluate(()=>[s.social.posts.length,s.social.drafts.length,s.social.posts[0].hidden,s.clock,workInfo(s).remaining]),[1,0,crop,start,170]);
 assert.equal(await frame(),preview,'receipt');
 await fits('social-post-1',true);
 assert(await page.locator('.socialNote').isVisible());await snap('done');
 assert(await action('social-menu').isVisible()&&await action('phoneClose').isVisible());
 await tap('social-post-1');
 assert.equal(await frame(),preview,'article');
 assert.equal(await page.locator('details[name=socialEdit]').count(),1);
 assert.equal(await page.evaluate(()=>s.social.posts.length),1);
 assert.deepEqual(errors,[]);
 await page.close();
 console.log('PASS',crop?'cropped after-meal photo':'5 taps, full photo','no bubbles, matching receipt and article, 5 phone dimensions');
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{await check(browser,false);await check(browser,true)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
