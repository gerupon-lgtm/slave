// Run on the built game with a disposable save. Inspect content boxes, excluding borders.
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const file=path.resolve(process.argv[2]||'prototype/dist','index.html');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 const errors=[];
 try{
  const p=await browser.newPage({isMobile:true,hasTouch:true,locale:'ja-JP',serviceWorkers:'block',reducedMotion:'reduce'});
  p.on('pageerror',err=>errors.push(err.message));
  await p.route('**/*',r=>new URL(r.request().url()).pathname==='/'?r.fulfill({path:file}):r.abort());
  for(const [width,height] of [[320,568],[390,844],[568,320],[844,390],[1024,768]]){
   await p.setViewportSize({width,height});
   await p.goto('http://localhost/');
   await p.waitForFunction(()=>popup.open&&menu==='title');
   const report=await p.evaluate(()=>{
    const seen=new Set(),issues=new Map();
    function inspect(where){
     for(const e of document.querySelectorAll('canvas,img')){
      if(!e.clientWidth||!e.clientHeight)continue;
      const style=getComputedStyle(e);
      const image=e.tagName==='IMG';
      const naturalW=image?e.naturalWidth:e.width,naturalH=image?e.naturalHeight:e.height;
      if(!naturalW||!naturalH||style.visibility==='hidden')continue;
      const w=e.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
      const h=e.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
      const name=e.id||e.className||e.tagName+' '+naturalW+'x'+naturalH;
      seen.add(name);
      if(style.objectFit!=='fill')continue;
      if(Math.abs(w*naturalH/naturalW-h)>1.1&&Math.abs(h*naturalW/naturalH-w)>1.1)
       issues.set(name+' '+where,[where,name,naturalW,naturalH,w,h]);
     }
    }
    inspect('title');meetKittens();inspect('kitten');nameKitten('yarn');inspect('naming');
    s=adoptKitten('もなか','yarn','female','female');enterRoom(s);started=true;fromTitle=false;
    chooseStart(s,'2026-04-13');close();draw(s);hud();inspect('room');
    book();catProfile();inspect('profile');coatPicker();inspect('coats');deskPortrait();inspect('desk');
    viewHome('own',properties(s,false)[0]);inspect('home');
    close();phoneHome(false);inspect('phone');workMenu();studyPage(false,'しおり',4);inspect('study');
    close();resetPhone();
    for(const name of ['stage','welcomeArt','profileCat','coatSample','deskCat','estateArt','phonePhoto','studyCat'])
     if(!seen.has(name))throw Error('Missing preview '+name);
    for(const c of checks){
     runCheck(c);hud();
     if(currentCheck!==c)throw Error('Not started '+c.id);
     inspect(c.id);
    }
    return {seen:[...seen],issues:[...issues.values()],count:checks.length};
   });
   console.log(width,height,report.count,'events,',report.seen.length,'drawing surfaces');
   for(const issue of report.issues)errors.push([width,...issue]);
  }
  // Compare the two camera transforms themselves, not just the square room they share.
  await p.goto('http://localhost/?morning=office&camera=one');
  await p.waitForFunction(()=>started&&!!s.work&&!popup.open);
  const scales=await p.evaluate(()=>{
   s.clock=540*60;workFrame(0);
   const result=[],original=watchDrawLive;
   try{
    watchDrawLive=(m,t)=>{
     const a=g.getTransform();
     result.push([Math.hypot(a.a,a.b),Math.hypot(a.c,a.d)]);
     original(m,t);
    };
    for(const watching of [false,true]){s.work.desk.watching=watching;workDraw(s)}
   }finally{watchDrawLive=original}
   return result;
  });
  assert.equal(scales.length,2);
  for(const [x,y] of scales)assert(x>0&&Math.abs(x-y)<.0001,'Camera stretched: '+[x,y]);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
