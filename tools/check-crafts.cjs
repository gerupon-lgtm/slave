// Check the ordinary play menu, including craft routes, in an isolated mobile profile.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
  const p=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,locale:'ja-JP',
   reducedMotion:'reduce',serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>new URL(r.request().url()).pathname==='/'?
   r.fulfill({path:path.join(dir,'index.html')}):r.abort());
  await p.goto('http://localhost/',{timeout:60000});
  await p.waitForFunction(()=>menu==='title'&&popup.open);
  const setup=async state=>p.evaluate(state=>{
   close();localStorage.clear();started=true;fromTitle=false;
   s=adoptKitten('すず','yarn','female','female');enterRoom(s);
   chooseStart(s,state==='shop'?'2026-04-10':'2026-04-06');calendarTick(s,Date.now());
   if(state==='eat'){s.meal='eat';s.remaining=12}
   if(state==='gone'||state==='placed')boxPhase(s,state);
   if(state==='shop')installGoods(s,'mat','welcome',Math.random,0,'stored');
   if(state==='stored')installGoods(s,'small','welcome',Math.random,0,'stored');
   if(!valid(s)||!save(true))throw Error('Invalid starting state '+state);
   draw(s);hud();
  },state);
  const action=id=>p.locator('[data-act="'+id+'"]:visible').first();
  const tap=async id=>action(id).tap();
  const snap=async name=>{if(process.env.CAT_SNAPSHOTS)await p.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,name+'.png')})};
  const fits=async name=>{
   const problems=await p.evaluate(()=>{
    const box=popup.getBoundingClientRect();
    return [popup,...popup.querySelectorAll('button,.playOptions,.craftTimes,table')].filter(el=>{
     const r=el.getBoundingClientRect();
     return el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1||
      r.top<box.top-1||r.bottom>box.bottom+1||r.bottom>innerHeight||r.left<0||r.right>innerWidth;
    }).map(el=>el.dataset.act||el.className||el.id);
   });
   await snap(name);assert.deepEqual(problems,[],name);
  };
  const open=async state=>{await setup(state);await tap('playMenu');await tap('jig-crafts')};
  for(const [width,height] of [[320,568],[568,320],[390,844]]){
   await p.setViewportSize({width,height});
   await setup();await tap('playMenu');await fits('play-'+width);
   assert.equal(await p.locator('.playOptions button').count(),6);
   assert.equal(await p.locator('.playShadow:disabled').count(),4);
   await tap('jig-crafts');await fits('craft-'+width);
   assert.equal(await p.locator('.crafts button').count(),4);
   await tap('jig-records');await fits('records-'+width);
   await tap('jig-crafts');await tap('jig-play');await tap('back');
   assert.equal(await p.evaluate(()=>!popup.open&&s.scene==='room'),true);
  }
  await p.setViewportSize({width:320,height:568});
  await open();
  await p.evaluate(()=>s.house.sand.push({x:282,y:196}));
  for(const game of ['jigsaw','plane','carton']){
   await tap('play-'+game);
   assert.equal(await p.evaluate(()=>s.jigsaw?.picture),game==='jigsaw'?'lake':game);
   await p.locator('#popup [data-act=jig-back]').tap();
   await snap(game);
   await tap('jig-crafts');assert(await action('jig-records').isVisible());
   assert(await p.evaluate(()=>{
    if(s.scene!=='room'||s.jigsaw||menu!=='jigCrafts')return false;
    // The loop is paused behind the menu. Its backdrop must already be the room.
    const before=stage.toDataURL();
    draw(s);
    return stage.toDataURL()===before;
   }),game+' left a board beneath the craft shelf');
   assert(await p.locator('#cleanTool').isHidden(),game+' left the vacuum visible');
  }
  await tap('play-tower');await snap('welcome');
  await tap('jig-crafts');await tap('play-tower');await tap('goods-commit');
  await p.waitForFunction(()=>s.jigsaw?.picture==='tower'&&s.jigsaw.phase==='ready');
  await p.locator('#popup [data-act=leave]').waitFor();
  await snap('tower');await p.locator('#popup [data-act=leave]').tap();await tap('playMenu');await tap('jig-crafts');
  await fits('installed');
  assert.match(await p.locator('.crafts button:disabled').innerText(),/設置済み/);
  assert(await p.evaluate(()=>!s.jigsaw&&valid(s)&&!towerKitPending(s)));
  await setup('eat');await tap('playMenu');await fits('meal');
  assert.equal(await p.locator('.playOptions button:enabled').count(),1);
  await tap('jig-records');await tap('jig-play');await tap('toy');
  assert(await p.evaluate(()=>s.scene==='toy'));
  await open('gone');await fits('reorder');await tap('play-carton');
  assert.equal(await p.evaluate(()=>s.boxHome.phase),'phone');
  await open('placed');assert.match(await action('play-carton').innerText(),/別宅で遊ぶ/);
  await tap('play-carton');assert.equal(await p.evaluate(()=>s.boxHome.phase),'visit');
  await open('stored');await tap('play-tower');assert(await action('goods-put').isVisible());
  await tap('jig-crafts');assert(await action('jig-records').isVisible());
  await open('shop');await tap('play-tower');await snap('buy');await tap('goods-commit');
  assert.equal(await p.evaluate(()=>s.closet.items.at(-1).ship),'road');
  await tap('phoneClose');await tap('playMenu');await tap('jig-crafts');await snap('road');
  await tap('play-tower');assert.match(await p.locator('#popup').innerText(),/配達予定/);
  await tap('jig-crafts');assert(await action('jig-records').isVisible());
  // Set up the next day's delivery on a day off. The normal front door
  // still takes priority over play until the package has been received.
  await p.evaluate(()=>{
   close();if(!tomorrow(s,true))throw Error('Next day');
   s.work.slot=5;workAdvance(s,600);advanceOrders(s);draw(s);hud();
  });
  await snap('bell');await tap('goods-receive');await snap('receive');
  await tap('playMenu');await tap('jig-crafts');await snap('delivered');
  await tap('play-tower');await snap('unpack');await tap('goods-unpack-2');
  assert(await p.evaluate(()=>towerKitPending(s)));
  await p.waitForFunction(()=>s.jigsaw?.picture==='tower');
  await snap('after-unpack');
  assert.deepEqual(errors,[]);
  console.log('PASS play, crafts, records, meal, carton, tower gift, assembly, storage and paid delivery');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
