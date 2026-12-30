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
  p.setDefaultNavigationTimeout(60000);
  const run=code=>p.evaluate(code);
  await p.route('http://localhost/**',route=>{
   const f=new URL(route.request().url()).pathname;
   return f==='/'||/^\/music\/[\w-]+\.mp3$/.test(f)?route.fulfill({path:path.join(dir,f==='/'?'index.html':f)}):route.abort();
  });
  await p.goto('http://localhost/');
  await p.waitForFunction(()=>popup.open);
  const shadow=p.locator('#receiveHost'),tap=id=>shadow.locator('#'+id).tap();
  // The raised dark nose is an 8/6/4 pixel triangle above the neutral nose.
  const chinRaised=()=>shadow.locator('canvas').evaluate(el=>{
   // Head y is 89 ± 1 at rest. Head and muzzle rise by 3 each, so
   // a winning nose begins at 89–91, a neutral one at 95–97.
   const data=el.getContext('2d').getImageData(168,89,20,5).data;
   const ink=(x,y)=>{
    const i=(20*y+x)*4;
    return data[i]===39&&data[i+1]===28&&data[i+2]===50;
   };
   for(let y=0;y<3;y++)for(let x=4;x<=16;x++){
    if([4,3,2].every((half,row)=>{
     for(let j=-half;j<half;j++)if(!ink(x+j,y+row))return false;
     return !ink(x-half-1,y+row)&&!ink(x+half,y+row);
    }))return true;
   }
   return false;
  });
  const checkBar=async()=>{
   const fits=await shadow.locator('nav').evaluate(nav=>{
    const items=[...nav.children].filter(item=>item.offsetWidth);
    return items.length===3&&items.every((item,i)=>{
     const text=document.createRange();text.selectNodeContents(item);
     const box=item.getBoundingClientRect();
     return item.scrollWidth<=item.clientWidth+1&&
      text.getBoundingClientRect().height<parseFloat(getComputedStyle(item).fontSize)*2&&
      (!i||items[i-1].getBoundingClientRect().right<=box.left);
    })&&nav.scrollWidth<=nav.clientWidth+1;
   });
   assert(fits,'Pause, music and rules must fit on one line');
  };
  const shot=async name=>{if(process.env.COURT_SHOTS)await p.screenshot({path:path.join(process.env.COURT_SHOTS,name+'.png')})};
  // Keep 16 straight returns reproducible, with one mouse chance and no random cards.
  await p.addInitScript(()=>{Math.random=()=>.5});
  await run("Math.random=()=>.5;close();started=true;fromTitle=false;s=fresh('くるみ');s.coatId='silver';settings.sound=false;inviteDuel(s,'rollBall');hud()");
  await p.locator('[data-act=acceptDuel]').tap();
  await shadow.waitFor();
  assert.equal(await shadow.locator("h1").textContent(),"猫と下僕とラリーと");
  assert(await run("valid(s)&&!experiencedGames(s).includes('ball')"));
  assert.equal(await shadow.locator('#start').textContent(),'くるみと遊ぶ');
  assert.equal(await shadow.locator('select,#mouse').count(),0);
  assert.equal(await shadow.locator('#speeds [aria-pressed=true]').textContent(),'ふつう');
  assert(await run("rallyMousePitch(()=>0)===6&&rallyMousePitch(()=>.34)===0&&(()=>{let r=[.3,.99];return rallyMousePitch(()=>r.shift())===10})()"));
  assert(await run("songbook.some(t=>t[0]==='my-tsurugi'&&t[1]==='猫のMy剣'&&t[3]==='マイつるぎ')"));
  assert(await run("rareHiss(0,12,()=>.079)&&!rareHiss(0,12,()=>.08)&&!rareHiss(10,20,()=>0)&&!rareHiss(0,11,()=>0)"));
  assert.equal(await shadow.locator('#caption').textContent(),'♪ 猫のMy剣（マイつるぎ）');
  await shot('court');
  await tap('sound');
  assert(await run("settings.sound&&!canListen('my-tsurugi')"));
  await run("Math.random=()=>.1");await tap('start');await run("Math.random=()=>.5");
  // Reserve the first serve before waiting on asynchronous audio decoding.
  // Otherwise a slow start can leave the first ball unguarded.
  await tap('treat');
  await p.waitForFunction(()=>s.match.receive.stage==='hold'&&s.match.receive.treat==='shown');
  await p.waitForFunction(()=>music.track==='my-tsurugi'&&settings.heard?.includes('my-tsurugi'));
  assert(await run("s.match.receive.mode==='mix'&&s.match.receive.nextMouse===6"));
  await checkBar();
  await shot('nyaru');
  await tap('pause');
  assert(await run("!music.track&&(()=>{let v=structuredClone(s);let b=v.match.receive;b.lives=3;for(const k of ['catPoints','skill','drill','mouseOn','mouseWins','shot','drillHigh','footBeat','tailSide','lastTravel'])delete b[k];if(!valid(v))return false;delete b.points;delete b.nextMouse;return valid(v)})()"));
  assert(await run("valid(s)&&s.match.receive.stockCount===0&&s.match.receive.treat==='shown'&&experiencedGames(s).includes('ball')&&save(true)"));
  await p.reload();await p.waitForFunction(()=>popup.open);
  await run("activate('continue')");
  // The fixture predates the game calendar. Confirm the anniversary once on resume.
  assert.equal(await run('menu'),'gameDate');
  await p.locator('[data-act=startConfirm]').tap();
  await shadow.waitFor();
  assert.equal(await shadow.locator("h1").textContent(),"猫と下僕とラリーと");
  assert(await run("s.match.receive.stockCount===0&&valid(s)"));
  await tap('again');
  // Step the court's own clock and steer with its pointer handlers.
  const steer=`window.walkCourt=(hits,misses=0,angle=false)=>{
   const r=receiveView,el=$('receiveHost').shadowRoot.querySelector('canvas');
   const box=el.getBoundingClientRect();
   let now=performance.now(),n=0;
   while((hits||misses)&&n++<2000){
    let b=s.match.receive;
    if(b.stage==='in'){
     let offset=angle?(b.count%2?.17:-.17):0;
     if(Array.isArray(angle))offset=angle[b.count-1]/151;
     if(angle==='body'){
      // Aim at the chest even when the fast pitch is clamped to the previous hand position.
      const straight=b.target*75,delta=b.catX-180-straight,dir=Math.sign(delta);
      offset=dir*(11+14*delta/(dir*95-straight))/151;
     }
     const x=hits||Array.isArray(angle)?b.target-offset:(b.target<0?1:-1);
     el.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerType:'mouse',clientX:box.left+box.width*(.5+x*151/360)}));
    }
    r.paint(now+=48);
    const next=s.match.receive;
    if(!valid(s))throw Error('Invalid save '+JSON.stringify(next));
    if(next.rally>b.rally)hits--;
    if(next.stage==='miss'&&b.stage==='in')misses--;
    if(next.stage==='end')break;
   }
   if(hits||misses)throw Error('Court stalled '+JSON.stringify(s.match.receive));
  }`;
  await run(steer);
  await p.waitForFunction(()=>music.track==='my-tsurugi');
  await run('walkCourt(5)');
  assert(await run("s.match.receive.points===0&&s.match.receive.catPoints===0"));
  assert(await run("s.match.receive.stockCount===1&&s.match.receive.rally===5"));
  await shot('five');
  await run("walkCourt(10)");
  assert(await run("s.match.receive.stockCount===2&&s.match.receive.rally===15&&s.match.receive.mouseWins===1&&!s.match.receive.nextMouse"));
  await tap('treat');await run("walkCourt(1,3)");
  await p.waitForFunction(()=>s.match.phase==='result');
  assert(await run("valid(s)&&s.diary.receiveBest[1]===16&&s.diary.jobs.includes(s.day+'ball')&&save(true)"));
  assert(await run("s.match.receive.points===1&&s.match.receive.catPoints===3&&!music.track"));
  assert(await shadow.locator('#again').isDisabled());
  await p.keyboard.press('Space');
  await p.waitForFunction(()=>!$('receiveHost').shadowRoot.getElementById('again').disabled);
  assert(await run("s.match.phase==='result'"));
  await p.waitForFunction(()=>settings.heard.includes('lose'));
  assert.equal(await shadow.locator('#heading').textContent(),'くるみの勝ち！');
  assert(await chinRaised(),'Cat holds its chin up after a winning shot');
  assert.equal(await shadow.locator('#back').textContent(),'部屋に戻る');
  assert.equal(await shadow.locator('#again').textContent(),'もう一度');
  assert(await shadow.locator('#home').isHidden());
  await shot('result');await tap('back');
  await shadow.waitFor({state:'detached'});
  assert(await run("s.scene==='room'&&valid(s)&&experiencedGames(s).includes('ball')"));
  await run("replayGame('ball')");
  assert.equal(await shadow.locator('#best').textContent(),'16');
  await tap('help');await shot('rules');await tap('tryPoint');await p.waitForTimeout(850);await shot('mood');
  assert(await run("s.match.receive.stage==='ready'&&valid(s)"));
  await tap('demoEnd');assert(await shadow.locator('#guide').isVisible());
  await tap('practice');await run('walkCourt(2,0,true)');
  assert(await run("s.match.receive.stage==='pass'&&s.match.receive.points===0&&s.match.receive.drill&&save(true)"));
  await tap('pause');await p.reload();await p.waitForFunction(()=>popup.open);
  await run("activate('continue')");await shadow.waitFor();
  await run(steer);await tap('again');await run('walkCourt(6,4,true)');
  assert(await run("s.match.receive.skill===4&&s.match.receive.catPoints===4&&s.diary.receiveBest[1]===16&&valid(s)"));
  await tap('pause');await tap('back');
  assert.equal(await shadow.locator('#speeds [aria-pressed=true]').textContent(),'ふつう');
  // A return 41 pixels off centre should get past the cat on Easy, be
  // chased on Normal, and miss the player's hand on Hard.
  for(const [level,outcome] of [['easy','pass'],['hard','miss'],['normal','back']]){
   await shadow.locator('[data-speed="'+level+'"]').tap();
   await tap('start');
   await run(outcome==='miss'?'walkCourt(0,1,[41])':'walkCourt(1,0,[41])');
   assert.equal(await run('s.match.receive.stage'),outcome);
   // A clean pass and then a miss previously displayed two winners at once.
   if(outcome==='pass'){
    const afterMiss=await p.evaluate(()=>{
     walkCourt(0,1);
     const root=$('receiveHost').shadowRoot,round=s.match.receive;
     return [round.points,round.catPoints,root.getElementById('toast').textContent,root.getElementById('hint').textContent];
    });
    assert.deepEqual(afterMiss,[1,1,'取り逃し　猫に１点','惜しい！']);
    await shot('point-on-each-side');
   }
   await tap('pause');await tap('back');
  }
  // A moderate cross-court shot should beat the cat after drawing it wide.
  await tap('start');await run("walkCourt(2,0,[22.65,-18.5])");
  assert(await run("s.match.receive.stage==='pass'&&s.match.receive.shot.reverse"));
  await run("walkCourt(4,0,true)");
  await p.waitForFunction(()=>s.match.receive.points===3);
  await tap('pause');await tap('again');
  await p.waitForFunction(()=>s.match.phase==='result'&&settings.heard.includes('win'));
  assert(await run("s.match.receive.skill===3&&s.match.receive.catPoints===0&&s.match.receive.nextMouse===0&&valid(s)"));
  assert.equal(await shadow.locator('#heading').textContent(),'下僕の勝ち！');
  assert.equal(await shadow.locator('#back').textContent(),'部屋に戻る');
  await shadow.locator('#again:enabled').waitFor();
  // The tail keeps moving after the retry unlock, without advancing the match.
  const motion=await p.evaluate(()=>{
   const ctx=$('receiveHost').shadowRoot.querySelector('canvas').getContext('2d');
   const pixels=(x,y,w,h)=>ctx.getImageData(x,y,w,h).data;
   const tail=pixels(78,78,50,80),face=pixels(154,67,48,42);
   const before=JSON.stringify(s.match);
   let moved=false,now=performance.now();
   for(let i=0;i<32&&!moved;i++){
    receiveView.paint(now+=50);
    moved=pixels(78,78,50,80).some((v,j)=>v!==tail[j]);
   }
   return moved&&pixels(154,67,48,42).every((v,j)=>v===face[j])&&before===JSON.stringify(s.match)
  });
  assert(motion,'Only the tail should move on the cat’s loss screen');
  assert(!await chinRaised());
  await shot('win');
  // 0–2, then a rare body hit. The card must end the game exactly once.
  await tap('again');await p.waitForFunction(()=>s.match.receive.stage==='set');
  await run("walkCourt(0,2);Math.random=()=>.01;walkCourt(1,0,'body');Math.random=()=>.5");
  await p.waitForFunction(()=>s.match.receive.stage==='hiss'&&s.match.receive.announced);
  await tap('pause');await tap('again');
  await p.waitForFunction(()=>s.match.phase==='result');
  assert(await run("s.match.receive.catPoints===3&&s.match.receive.cards===1&&valid(s)"));
  await shadow.locator('#again:enabled').waitFor();
  assert(await chinRaised(),'Winning on a card also settles into the victory pose');
  await shot('cardResult');await tap('back');await shadow.waitFor({state:'detached'});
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
   assert(await run("valid(s)&&s.match.receive.stage==='winner'&&!s.match.receive.cards&&s.match.receive.catPoints===0"));
   await tap('pause');await tap('again');
   await p.waitForFunction(()=>s.match.receive.count===2);
   assert(await run('s.match.receive.points===1&&s.match.receive.rally===1'));
   await tap('pause');await tap('back');await tap('start');
   await run('walkCourt(0,1)');
   assert(await run("s.match.receive.points===0&&s.match.receive.catPoints===1"));
   await tap('pause');await tap('home');await shadow.waitFor({state:'detached'});
   await run("endTrial();runCheck(checks.find(c=>c.id==='ball-play'))");
   const before=await run("localStorage.getItem(key)");
   await shot('trial');await tap('start');
   for(const [width,height] of [[320,568],[412,784],[1280,937],[375,740]]){
    await p.setViewportSize({width,height});await checkBar();
   }
   await tap('pause');await tap('back');await tap('help');await tap('show');await p.waitForTimeout(1550);await shot('penalty');
   await tap('leave');await tap('home');await shadow.waitFor({state:'detached'});
   // Compare before the first live frame can perform its next autosave.
   assert.equal(await run("endTrial();localStorage.getItem(key)"),before);
  }
  assert.deepEqual(errors,[]);
  console.log(dir,'invite, music, mouse, scoring, item, restore, 16 hits, drill, directional shots, 3–0 win, 1–3 loss, stamp, best, replay and door OK');
  await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
