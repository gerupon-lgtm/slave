// node tools/check-rally.cjs [local test-site checkout]. No argument checks Pages.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const local=process.argv[2],base=local?'http://localhost/':'https://gerupon-lgtm.github.io/sikumilab-tests/';
const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../prototype/dist/manifest.webmanifest'),'utf8'));
const version=new URL(manifest.start_url,base).searchParams.get('v');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
  const p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:375,height:740}});
  p.setDefaultTimeout(12000);
  const errors=[],tracks=new Set();
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('response',response=>{
   const url=new URL(response.url());
   if(url.pathname.endsWith('.mp3')){
    if(!response.ok()||url.searchParams.get('v')!==version)errors.push(url.href);
    tracks.add(path.basename(url.pathname))
   }
  });
  if(local)await p.route(base+'**',route=>{
   const name=new URL(route.request().url()).pathname;
   if(!/^\/(neko-rally\/(music\/[\w-]+\.mp3)?|purr-touch\/cat\.webp|cat-days\/icon\.svg|neko-punch\/icon\.svg)?$/.test(name))return route.abort();
   return route.fulfill({path:path.join(local,name,name.endsWith('/')?'index.html':'')})
  });
  await p.goto(base+'?v='+version);
  const entry=p.locator('a[href*="neko-rally/"]');
  assert.equal(await entry.evaluate(el=>el.href),base+'neko-rally/?v='+version);
  const homeKey='sikumilab.cat-days.run.1';
  await p.evaluate(k=>localStorage.setItem(k,'untouched'),homeKey);
  await entry.tap();
  const host=p.locator('#receiveHost'),by=id=>host.locator('#'+id),tap=id=>by(id).tap();
  await by('start').waitFor();
  assert.equal(await by('rule').textContent(),'３点先取');
  assert((await by('menu').textContent()).includes('猫のMy剣'));
  assert.equal(await p.locator('[download]').count(),0);
  assert.equal(await by('return').count(),0);
  if(process.env.RALLY_SHOT)await p.screenshot({path:process.env.RALLY_SHOT});
  await tap('home');await p.locator('dialog button').tap();
  await tap('practice');await p.waitForFunction(()=>s.match.receive.stage==='in');
  await tap('pause');await tap('back');
  await by('mode').selectOption('soft');
  await tap('start');
  await p.waitForFunction(()=>music.track==='my-tsurugi');
  await tap('treat');
  const box=await host.locator('canvas').boundingBox();
  async function steer(hit){
   await p.waitForFunction(()=>s.match.receive.stage==='in'&&s.match.receive.t>.1);
   const target=await p.evaluate(()=>s.match.receive.target);
   const x=hit?target:(target>0?-1:1);
   await p.touchscreen.tap(box.x+box.width*(.5+x*151/360),box.y+box.height*.84);
   await p.waitForFunction(()=>s.match.receive.stage!=='in');
  }
  const chance=await p.evaluate(()=>s.match.receive.nextMouse);
  for(let i=0;i<chance;i++)await steer(true);
  await p.waitForFunction(()=>s.match.receive.mouseWins===1);
  assert.equal(await by('myPoints').textContent(),'1');
  await tap('home');await p.locator('dialog button').tap();
  assert(await p.evaluate(()=>receiveView.paused&&!music.track));
  await tap('again');
  const remaining=await p.evaluate(()=>3-s.match.receive.catPoints);
  for(let i=0;i<remaining;i++)await steer(false);
  await p.waitForFunction(()=>s.match.phase==='result');
  assert(await by('again').isDisabled());
  await p.waitForFunction(()=>Number(court.getElementById('cover').style.opacity)>0&&Number(court.getElementById('cover').style.opacity)<1);
  const rect=await by('again').boundingBox();
  await p.touchscreen.tap(rect.x+rect.width/2,rect.y+rect.height/2);
  await p.keyboard.press('Space');
  await p.waitForFunction(()=>!court.getElementById('again').disabled);
  assert(await p.evaluate(()=>s.match.phase==='result'&&!court.getElementById('game').inert));
  assert.equal(await by('heading').textContent(),'もなかの勝ち！');
  assert.equal(await by('points').textContent(),'3');
  assert.deepEqual([...tracks].sort(),['lose.mp3','my-tsurugi.mp3','win.mp3']);
  await tap('again');
  await p.waitForFunction(()=>court.getElementById('game').inert&&Number(court.getElementById('cover').style.opacity)<1);
  assert(await p.evaluate(()=>s.match.phase==='result'));
  await p.waitForFunction(()=>{const x=parseFloat(court.getElementById('cursor').style.left);return x>5&&x<88&&x!==46.5});
  await p.waitForFunction(()=>s.match.receive.stage==='set');
  assert(await by('cover').isHidden());
  await tap('pause');assert(await by('again').isEnabled());
  await tap('back');await tap('music');
  await p.reload();await by('start').waitFor();
  assert.equal(await by('music').getAttribute('aria-pressed'),'false');
  assert.equal(Number(await by('best').textContent()),chance);
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),homeKey),'untouched');
  assert.deepEqual(errors,[]);
  console.log(p.url(),'入口・遊び方・練習・タッチ返球・にゃーる・ネズミ・３点先取・再戦待ち・フェード・音源３曲・記録分離 OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
