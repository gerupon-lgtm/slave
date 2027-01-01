// Run after build.py. Check the real invitation while the room keeps updating.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
  for(const reducedMotion of ['no-preference','reduce']){
   const page=await browser.newPage({viewport:{width:360,height:640},hasTouch:true,isMobile:true,reducedMotion,serviceWorkers:'block'});
   if(!process.argv[2])await page.route('**/*',r=>r.request().url()==='http://localhost/'?r.fulfill({path:'prototype/dist/index.html'}):r.abort());
   await page.goto((process.argv[2]||'http://localhost/')+'#event=dojo-gate');
   await page.evaluate(()=>{
    window.glows=0;
    document.addEventListener('animationstart',e=>{if(e.animationName==='duelGlow')glows++});
   });
   await page.getByText('確認を始める',{exact:true}).tap();
   await page.locator('#duelCue').waitFor();
   assert(await page.evaluate(()=>$('duelTitle').textContent===s.name+'からの挑戦！'));
   await page.evaluate(()=>{for(let i=0;i<10;i++)hud()});
   await page.waitForTimeout(650);
   assert.equal(await page.evaluate(()=>window.glows),reducedMotion==='reduce'?0:1);
   const accept=reducedMotion==='reduce';
   await page.locator(accept?'[data-act="acceptDuel"]':'[data-act="passDuel"]').tap();
   await page.locator('#duelCue').waitFor({state:'hidden'});
   assert.equal(await page.evaluate(()=>!!s.match),accept);
   console.log(reducedMotion,'挑戦の表示・光の回数・選択 OK');
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
