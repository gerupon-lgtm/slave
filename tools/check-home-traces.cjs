// Run the public return samples with a disposable save. Click the artwork,
// then check the neighbouring fixtures instead of calling their handlers.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
const cases={roll:[72,335],pillow:[36,321],hide:[76,323],nap:[221,326],dash:[294,134],wait:null};
async function test(browser,id,pt){
 const page=await browser.newPage({viewport:{width:id==='pillow'?320:390,height:id==='pillow'?568:750},
  locale:'ja-JP',hasTouch:true,isMobile:true,serviceWorkers:'block'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>new URL(r.request().url()).pathname==='/'?
  r.fulfill({path:path.join(dir,'index.html')}):r.abort());
 await page.addInitScript(()=>localStorage.setItem('sikumilab.cat-days.run.1','keep'));
 const snap=async tag=>{
  if(process.env.CAT_SNAPSHOTS)await page.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,id+'-'+tag+'.png')});
 };
 const tap=async(x,y)=>{
  const box=await page.locator('#stage').boundingBox();
  await page.touchscreen.tap(box.x+x*box.width/360,box.y+y*box.height/360);
  await page.clock.runFor(70);
 };
 try{
  await page.clock.install();
  await page.goto('http://localhost/?morning=office&trace='+id+'&camera='+(id==='hide'?'one':'none'),{timeout:60000});
  await page.waitForFunction(()=>started&&workDesk(s)&&!popup.open,null,{timeout:10000});
  await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now()+1000)));
  assert(await page.evaluate(()=>valid(s)&&!homeTrace(s)&&!$('say').textContent.includes('なかったなぁ')));
  if(id==='roll')await snap('desk');
  const b=await page.locator('#panel [data-act=work-finish]').boundingBox();
  await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
  await page.clock.runFor(260);
  await snap('return');
  assert.equal(await page.evaluate(()=>homeTrace(s)),id);
  assert(await page.evaluate(()=>{
   const clue=watchHomeClue(s),say=$('say');
   return valid(s)&&s.p.y===doorAt.y&&Math.abs(s.p.x-doorAt.x)<=48&&!s.house.seated&&
     s.log.includes(s.day+'日目　ただいま。'+clue)&&watchLinks(s).includes(clue)&&
     say.innerText.includes(clue)&&say.scrollHeight<=say.clientHeight+1;
  }));
  for(let k=0;k<44;k++)await page.clock.fastForward(98);
  if(id==='roll')await snap('aside');
  assert.match(await page.locator('#say').innerText(),/営業部からの依頼、なかったなぁ/);
  if(pt){
   const before=await page.evaluate(()=>JSON.stringify([s.log,s.diary.jobs,s.work.career]));
   await tap(...pt);
   await snap('found');
   assert(await page.evaluate(()=>$('say').innerText===homeTraces[homeTrace(s)][4]));
   assert.equal(await page.evaluate(()=>JSON.stringify([s.log,s.diary.jobs,s.work.career])),before);
  }
  if(id==='nap'){
   await tap(266,326);
   assert(await page.evaluate(()=>(s.target||s.p).x===desk.x));
  }else if(id==='dash'){
   await tap(314,64);
   assert(await page.evaluate(()=>s.action==='door'||popup.open||s.house.door!=='shut'));
  }else if(id==='roll'){
   await tap(23,318);
   assert(await page.evaluate(()=>s.action==='seat'||s.life.phase==='sitDown'));
  }
  assert.equal(await page.evaluate(()=>localStorage.getItem('sikumilab.cat-days.run.1')),'keep');
  assert.deepEqual(errors,[]);
  console.log('PASS',id);
 }catch(e){
  console.error(id,errors,await page.evaluate(()=>[s.p,$('say').textContent,popup.innerText.slice(0,120),s.action,s.life.phase,s.target]));
  await snap('error');throw e;
 }finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'});
 try{for(const [id,pt] of Object.entries(cases))await test(browser,id,pt)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
