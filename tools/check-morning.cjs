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
 page.setDefaultNavigationTimeout(20000);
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
  const highlighted=scope=>page.locator(scope+' button.sun:visible').evaluateAll(list=>list.map(el=>el.dataset.act));
  await tap('phone');await tap('work-menu');
  assert.deepEqual(await highlighted('#popup'),['work-start']);
  assert.match(await page.locator('#popup').innerText(),/時計とは別/);
  await page.setViewportSize({width:320,height:568});
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>{layoutPhone();resolve()}))));
  if(process.env.CAT_SNAPSHOTS)await page.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,'work-top-'+mode+'-320.png')});
  assert(await page.locator('#popup [data-act="office-menu"]').isVisible(),'company shortcuts on first page');
  assert.match(await page.locator('#popup').innerText(),/給与/);
  await page.setViewportSize({width:360,height:640});
  await tap('work-start');
  await page.locator('[data-act=work-fast]').waitFor();
  assert.deepEqual(await highlighted('#panel'),['work-fast']);
  const at=await page.evaluate(()=>workAt(s.work.sales.job.at));
  assert.equal(await page.locator('[data-act=work-fast]').innerText(),at+'の依頼へ');
  if(mode==='office'){
   await tap('work-finish');
   assert.deepEqual(await highlighted('#popup'),['work-assignment']);
   assert.match(await page.locator('#popup [data-act=work-delegate]').innerText(),/自動対応して終業.*−１点/);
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
   await tap('work-assignment');
  }else {
   await tap('phone');await tap('work-menu');
   assert.match(await page.locator('#popup').innerText(),/未対応で終業すると自動対応/);
   await page.locator('#popup [data-act=work-fast]').tap();
  }
  await game.locator('.readycard').waitFor();
  // The office case returned to the running clock after the blocked iframe.
  if(mode==='home')assert.equal(await page.evaluate(()=>workAt(workClock(s))),at);
  assert.match(await game.locator('.readycard').innerText(),/配点は同じ/);
  assert.match(await game.locator('[data-action=delegate]').innerText(),/自動対応.*−1点/);
  await pick('sound');await pick('cancel');
  assert.equal(await page.evaluate(()=>s.work.sales.job.status),'offered');
  await tap('work-assignment');await pick('delegate');
  await page.locator('#salesGames').waitFor({state:'detached'});
  assert.deepEqual(await page.evaluate(()=>[s.work.sales.job.status,careerInfo(s).count,careerInfo(s).handled,careerInfo(s).score,valid(s)]),['done',1,0,-1,true]);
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
