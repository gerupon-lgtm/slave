// Exercise the five taps in the normal phone, with a first-day photograph.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
async function check(browser){
 const page=await browser.newPage({viewport:{width:412,height:784},isMobile:true,hasTouch:true,locale:'ja-JP',
  reducedMotion:'reduce',serviceWorkers:'block'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>new URL(r.request().url()).pathname==='/'?
  r.fulfill({path:path.join(dir,'index.html')}):r.abort());
 await page.goto('http://localhost/');
 await page.waitForFunction(()=>menu==='title'&&popup.open);
 await page.evaluate(()=>{
  close();s=adoptKitten('すず','yarn','female','female');enterRoom(s);started=true;fromTitle=false;
  chooseStart(s,'2026-12-29');calendarTick(s,Date.now());
  s.meal='eat';s.remaining=6;s.clock=7*3600+36*60;s.cat={x:74,y:169};collectMoment(s);
  s.meal='done';s.remaining=0;s.outcome='stayed';setNotice(s,'social',true);hud();
  if(!valid(s)||!save(true))throw Error('Invalid first-day photo');
 });
 const action=id=>page.locator('#popup .phoneContent [data-act="'+id+'"]:visible').first();
 const tap=async id=>(id==='phone'?page.locator('#phoneTool'):action(id)).tap();
 const fits=async(id,preview=false)=>{
  for(const [width,height] of [[320,568],[360,640],[568,320],[844,390],[412,784]]){
   await page.setViewportSize({width,height});
   await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>{layoutPhone();done()}))));
   const result=await page.evaluate(()=>{
    const {page,pages,wrap}=phoneSheet;
    return [page,pages.length,wrap.scrollWidth-wrap.clientWidth,wrap.scrollHeight-wrap.clientHeight];
   });
   const label=width+'×'+height+' '+id;
   assert.equal(result[0],0,label);assert(result[2]<=1&&result[3]<=2,label+' overflow');
   assert(await action(id).isVisible(),label);
   if(preview)assert.equal(result[1],1,label);
  }
 };
 const snap=async name=>{
  if(process.env.CAT_SNAPSHOTS)await page.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,'post-'+name+'.png')});
 };
 await tap('phone');await snap('phone');
 const start=await page.evaluate(()=>s.clock);
 await tap('social-menu');await fits('social-new-0');await snap('channels');
 await tap('social-new-0');await fits('social-spend-1-10-10');await snap('make');
 await tap('social-spend-1-10-10');await fits('social-publish-1',true);await snap('preview');
 assert.deepEqual(await page.evaluate(()=>[s.social.posts.length,s.social.drafts[0].hidden,s.clock,workInfo(s).remaining]),[0,true,start,170]);
 assert(await page.evaluate(()=>{
  const clip=popup.querySelector('.socialCrop'),frame=socialParts(s,s.social.drafts[0])[0].frames[0];
  const a=clip.getBoundingClientRect(),b=clip.querySelector('canvas').getBoundingClientRect();
  const catX=b.left+b.width*frame[2]/360;
  return b.width>=2*a.width&&Math.abs(catX-a.left-a.width/2)<5;
 }));
 await tap('social-publish-1');
 assert.deepEqual(await page.evaluate(()=>[s.social.posts.length,s.social.drafts.length,s.social.posts[0].hidden,s.clock,workInfo(s).remaining]),[1,0,true,start,170]);
 await fits('social-post-1',true);
 assert(await page.locator('.socialNote').isVisible());await snap('done');
 assert(await action('social-menu').isVisible()&&await action('phoneClose').isVisible());
 await tap('social-post-1');
 assert.equal(await page.locator('details[name=socialEdit]').count(),1);
 assert.equal(await page.evaluate(()=>s.social.posts.length),1);
 assert.deepEqual(errors,[]);
 console.log('PASS 5 taps, private framing, visible publish action, 5 phone dimensions, 10 minutes charged once');
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{await check(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
