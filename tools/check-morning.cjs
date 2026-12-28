// Enter from the same URL as the morning links. Preserve the existing home
// even after changing the sound setting, opening a job and going back.
const {chromium}=require('playwright');
const path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
async function run(browser,mode){
 const page=await browser.newPage({viewport:{width:360,height:640},locale:'ja-JP',isMobile:true,
  hasTouch:true,serviceWorkers:'block'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(9500);
 await page.route('**/*',r=>{
  const id=new URL(r.request().url()).pathname;
  if(id==='/')return r.fulfill({path:path.join(dir,'index.html')});
  if(/^\/music\/[\w-]+\.mp3$/.test(id))return r.fulfill({path:path.join(dir,id)});
  return r.abort();
 });
 await page.addInitScript(()=>{
  const key='sikumilab.cat-days.run.1';
  localStorage.setItem(key,'keep my home');
  localStorage.setItem(key+'.options','keep my settings');
  localStorage.setItem(key+'.previous','keep my backup');
 });
 const tap=id=>page.locator('[data-act="'+id+'"]:visible').first().tap();
 const game=page.frameLocator('#salesGames'),pick=id=>game.locator('[data-action="'+id+'"]').tap();
 try{
  await page.goto('http://localhost/?morning='+mode);
  await page.waitForFunction(()=>started&&s.name==='もなか'&&!popup.open);
  assert.equal(await page.evaluate(()=>workClock(s)<430&&valid(s)&&!blocked),true);
  await tap('phone');await tap('work-menu');await tap('work-start');
  await tap('work-finish');
  if(mode==='office'){
   // Simulate a blocked srcdoc, then recover without delegating the request.
   await page.evaluate(()=>{
    const add=document.body.appendChild;
    document.body.appendChild=function(view){
     if(view.id==='salesGames'){
      document.body.appendChild=add;
      view.srcdoc='<!doctype html><title>Unavailable</title>';
     }
     return add.call(this,view);
    };
   });
   await tap('work-assignment');
   await page.getByText('勤務に戻る',{exact:true}).tap();
  }
  await tap('work-assignment');
  await pick('sound');await pick('cancel');
  assert.equal(await page.evaluate(()=>s.work.sales.job.status),'offered');
  await tap('work-assignment');await pick('delegate');
  await page.locator('#salesGames').waitFor({state:'detached'});
  assert.deepEqual(await page.evaluate(()=>[s.work.sales.job.status,careerInfo(s).count,careerInfo(s).handled,valid(s)]),['done',1,0,true]);
  assert.deepEqual(await page.evaluate(()=>[key,config,backup].map(k=>localStorage.getItem(k))),
   ['keep my home','keep my settings','keep my backup']);
  assert.deepEqual(errors,[]);
  console.log('PASS',mode,'07:00, assignment, back, delegation, disposable storage');
 }finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{for(const mode of ['office','home'])await run(browser,mode)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
