// Usage: node tools/check-receive.cjs [path to a --normal build]
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
 for(const dir of [path.resolve(__dirname,'../prototype/dist'),...process.argv.slice(2)]){
  const p=await browser.newPage({hasTouch:true,serviceWorkers:'block',viewport:{width:375,height:740}});
  const errors=[];
  p.on('pageerror',e=>{console.error(e.message,e.stack?.slice(0,300));errors.push(e.message)});
  p.setDefaultTimeout(5000);
  const run=code=>p.evaluate(code);
  await p.route('http://localhost/**',route=>{
   const f=new URL(route.request().url()).pathname;
   return f==='/'||/^\/music\/[\w-]+\.mp3$/.test(f)?route.fulfill({path:path.join(dir,f==='/'?'index.html':f)}):route.abort();
  });
  await p.goto('http://localhost/');
  await p.waitForFunction(()=>popup.open);
  const shadow=p.locator('#receiveHost'),tap=id=>shadow.locator('#'+id).tap();
  const shot=async name=>{if(process.env.COURT_SHOTS)await p.screenshot({path:path.join(process.env.COURT_SHOTS,name+'.png')})};
  await run("close();started=true;fromTitle=false;s=fresh('くるみ');s.coatId='silver';settings.sound=false;inviteDuel(s,'rollBall');hud()");
  await p.locator('[data-act=acceptDuel]').tap();
  await shadow.waitFor();
  assert.equal(await shadow.locator("h1").textContent(),"猫と下僕とラリーと");
  assert(await run("valid(s)&&!experiencedGames(s).includes('ball')"));
  await shot('court');
  await tap('sound');
  assert(await run("settings.sound&&!canListen('my-tsurugi')"));
  await tap('start');
  await p.waitForFunction(()=>s.match.receive.stage==='hold');
  await p.waitForFunction(()=>music.track==='my-tsurugi'&&settings.heard?.includes('my-tsurugi'));
  assert(await run("s.match.receive.nextMouse>=2&&s.match.receive.nextMouse<=3"));
  await tap('treat');await p.waitForTimeout(350);await shot('nyaru');
  await tap('pause');
  assert(await run("!music.track&&(()=>{let v=structuredClone(s);delete v.match.receive.points;delete v.match.receive.nextMouse;return valid(v)})()"));
  assert(await run("valid(s)&&s.match.receive.stockCount===0&&s.match.receive.treat==='shown'&&experiencedGames(s).includes('ball')&&save(true)"));
  await p.reload();await p.waitForFunction(()=>popup.open);
  await run("activate('continue')");
  await shadow.waitFor();
  assert.equal(await shadow.locator("h1").textContent(),"猫と下僕とラリーと");
  assert(await run("s.match.receive.stockCount===0&&valid(s)"));
  await tap('again');
  // Step the court's own clock and steer with its pointer handlers.
  await run(`window.walkCourt=(hits,misses=0)=>{
   const r=receiveView,el=$('receiveHost').shadowRoot.querySelector('canvas');
   const box=el.getBoundingClientRect();
   let now=performance.now(),n=0;
   while((hits||misses)&&n++<2000){
    let b=s.match.receive;
    if(b.stage==='in'){
     const x=hits?b.target:(b.target<0?1:-1);
     el.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerType:'mouse',clientX:box.left+box.width*(.5+x*151/360)}));
    }
    r.paint(now+=48);
    const next=s.match.receive;
    if(!valid(s))throw Error('Invalid save '+JSON.stringify(next));
    if(next.rally>b.rally)hits--;
    if(next.lives<b.lives)misses--;
   }
   if(hits||misses)throw Error('Court stalled '+JSON.stringify(s.match.receive));
  }`);
  await p.waitForFunction(()=>music.track==='my-tsurugi');
  await run('walkCourt(5)');
  assert(await run("s.match.receive.points===1&&s.match.receive.lives===3"));
  assert(await run("s.match.receive.stockCount===1&&s.match.receive.rally===5"));
  await shot('five');
  await run("walkCourt(10)");
  assert(await run("s.match.receive.stockCount===2&&s.match.receive.rally===15"));
  await tap('treat');await run("walkCourt(1,3)");
  await p.waitForFunction(()=>s.match.phase==='result');
  assert(await run("valid(s)&&s.diary.receiveBest[1]===16&&s.diary.jobs.includes(s.day+'ball')&&save(true)"));
  assert(await run("s.match.receive.points>=2&&!music.track"));
  await shot('result');await tap('return');
  await shadow.waitFor({state:'detached'});
  assert(await run("s.scene==='room'&&valid(s)&&experiencedGames(s).includes('ball')"));
  await run("replayGame('ball')");
  assert.equal(await shadow.locator('#best').textContent(),'16');
  await tap('home');await shadow.waitFor({state:'detached'});
  await run("roomPhase(s.life,'doorWait');s.house.door='shut';complete(s,'door');hud()");
  assert(await p.locator('#doorTool').isVisible());
  await run("restCat(s,10);hud()");
  assert(await p.locator('#doorTool').isHidden());
  assert(await run("s.diary.jobs.includes(s.day+'door')&&valid(s)"));
  if(await run('testEdition')){
   await run("runCheck(checks.find(c=>c.id==='ball-mouse'))");
   await tap('start');
   await p.waitForFunction(()=>s.match.receive.stage==='in'&&s.match.receive.t>.28);
   await shot('mouse');
   await run('walkCourt(1)');
   await p.waitForFunction(()=>s.match.receive.points===1);
   await shot('winner');
   assert(await run("valid(s)&&s.match.receive.stage==='winner'&&!s.match.receive.cards&&s.match.receive.lives===3"));
   await tap('pause');await tap('again');
   await p.waitForFunction(()=>s.match.receive.count===2);
   assert(await run('s.match.receive.points===1&&s.match.receive.rally===1'));
   await tap('pause');await tap('back');await tap('start');
   await run('walkCourt(0,1)');
   assert(await run("s.match.receive.points===0&&s.match.receive.lives===2"));
   await tap('pause');await tap('return');await shadow.waitFor({state:'detached'});
   await run("endTrial();runCheck(checks.find(c=>c.id==='ball-play'))");
   const before=await run("localStorage.getItem(key)");
   await tap('show');await p.waitForTimeout(1550);await shot('penalty');
   await tap('leave');await tap('home');await shadow.waitFor({state:'detached'});
   // Compare before the first live frame can perform its next autosave.
   assert.equal(await run("endTrial();localStorage.getItem(key)"),before);
  }
  assert.deepEqual(errors,[]);
  console.log(dir,'invite, music, mouse, scoring, item, restore, 16 hits, three misses, stamp, best, replay and door OK');
  await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
