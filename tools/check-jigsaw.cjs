// Exercise the actual mobile controls. The only fixture is a household which
// already learned the safety tip. Durations, hit areas and saves use game code.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
  const p=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,locale:'ja-JP',
   reducedMotion:'reduce',serviceWorkers:'block'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>new URL(r.request().url()).pathname==='/'?
   r.fulfill({path:path.join(dir,'index.html')}):r.abort());
  await p.goto('http://localhost/',{timeout:60000});
  await p.waitForFunction(()=>menu==='title'&&popup.open);
  const tap=id=>p.locator('[data-act="'+id+'"]:visible').first().tap({timeout:7000});
  const snap=async name=>{if(process.env.CAT_SNAPSHOTS)await p.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,name+'.png')})};
  await p.evaluate(()=>{
   close();started=true;fromTitle=false;
   s=adoptKitten('そら','yarn','female','female');enterRoom(s);learn(catSafety);
   chooseStart(s,'2026-04-11');calendarTick(s,Date.now());
   if(!valid(s)||!save(true))throw Error('invalid fixture');draw(s);hud();
  });
  const begin=async()=>{for(const id of ['playMenu','jig-crafts','play-jigsaw'])await tap(id)};
  await begin();await tap('jig-choose');await tap('jig-pic-fish');await tap('jig-size-25');
  for(const [width,height] of [[568,320],[390,844],[320,568]]){
   await p.setViewportSize({width,height});
   await snap('picker-'+width);
   const problems=await p.evaluate(()=>[popup,...popup.querySelectorAll('button')].filter(el=>
    el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1||
    el.getBoundingClientRect().bottom>innerHeight).map(el=>el.dataset.act||el.id));
   assert.deepEqual(problems,[],'picker '+width);
  }
  await tap('jig-set');await snap('fish-25');
  await tap('jig-go');await p.waitForFunction(()=>s.jigsaw?.phase==='away');
  const [home,goal]=await p.evaluate(()=>[jigHome(0,s.jigsaw),jigCell(s.jigsaw.order[0],s.jigsaw)]);
  const board=await p.locator('#stage').boundingBox();
  const point=q=>p.touchscreen.tap(board.x+board.width*q.x/360,board.y+board.height*q.y/360);
  await point(home);await snap('selected-25');await point(goal);
  assert.deepEqual(await p.evaluate(()=>s.jigsaw.done),[0]);
  // Peeking freezes the board and the cat. Releasing outside of the card,
  // losing a pointer, or releasing the shortcut must all unfreeze the round.
  const peek=()=>p.mouse.move(board.x+board.width*40/360,board.y+board.height*275/360);
  const clock=()=>p.evaluate(()=>[s.jigsaw.left,s.jigsaw.t,s.catTime]);
  await peek();await p.mouse.down();
  await p.waitForFunction(()=>$('say').textContent.includes('お手本を拡大中'));
  const frozen=await clock();await snap('preview-25');
  await p.mouse.move(board.x+board.width*.75,board.y+board.height*.33);
  await p.waitForTimeout(260);assert.deepEqual(await clock(),frozen);
  await p.mouse.up();
  await p.waitForFunction(before=>s.jigsaw.left<before,frozen[0]);
  await peek();await p.mouse.down();
  assert(await p.evaluate(()=>{
   if(jigHands.get(s.jigsaw)?.kind!=='sample')return false;
   stage.dispatchEvent(new PointerEvent('pointercancel',{pointerId:press.id}));
   return !press&&!jigHands.has(s.jigsaw);
  }));
  await p.mouse.up();await p.keyboard.down('m');
  assert(await p.evaluate(()=>jigHands.get(s.jigsaw)?.kind==='sample'));
  await p.keyboard.up('m');
  assert(await p.evaluate(()=>!press&&!jigHands.has(s.jigsaw)&&valid(s)));
  assert.deepEqual(await p.evaluate(()=>s.jigsaw.done),[0]);
  await tap('leave');
  const parked=await p.evaluate(()=>s.puzzleResume);
  assert.equal(parked.picture,'fish');assert(parked.left>0&&parked.left<90);
  await begin();await snap('resume-25');
  await tap('jig-reset-board');await tap('jig-cancel');
  await tap('jig-choose');await tap('jig-pic-street');await tap('jig-set');await tap('jig-go');
  await snap('replace-25');await tap('jig-cancel');await tap('jig-crafts');await tap('play-jigsaw');
  assert.deepEqual(await p.evaluate(()=>s.puzzleResume),parked);
  await tap('jig-go');await p.waitForFunction(()=>s.jigsaw?.phase!=='countdown');
  assert(await p.evaluate(()=>s.jigsaw?.done[0]===0&&!s.puzzleResume&&valid(s)));
  await tap('leave');await begin();await tap('jig-reset-board');await tap('jig-replace');
  assert(await p.evaluate(()=>s.jigsaw?.phase==='countdown'&&!s.jigsaw.done.length&&!s.puzzleResume&&valid(s)));
  assert.deepEqual(errors,[]);
  console.log('PASS 9 pictures, 25-piece tray, tapping, leaving, preserving another puzzle, resuming');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
