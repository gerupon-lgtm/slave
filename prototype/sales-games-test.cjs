// Run after build.py. Exercise the actual work desk in a fresh browser, with a
// deterministic assignment and a local-only, in-memory parent page.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {chromium}=require('../tools/node_modules/playwright');
const html=fs.readFileSync(process.argv[2]||__dirname+'/dist/index.html','utf8');
const games='sales proof call flow route order memo ink meet cost load photo inspect demo pitch'.split(' ');
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
  const page=await browser.newPage({viewport:{width:360,height:640},serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.stack));
  page.setDefaultTimeout(5000);
  await page.route('**/*',route=>route.request().resourceType()==='document'?
   route.fulfill({contentType:'text/html',body:html}):route.abort());
  await page.goto('http://localhost/');
  await page.waitForFunction(()=>typeof SalesGames!=='undefined'&&peopleSheet.naturalWidth&&sheet.naturalWidth);
  async function open(id,overrides={}){
   await page.evaluate(({id,overrides})=>{
    window.testState={starts:0,results:[],closed:0};
    document.querySelector("dialog[open]")?.close();
    SalesGames.open({id,day:10,start:585,seed:48319,name:'もなか',speed:1,
     manager:true,home:true,warning:true,cameo:true,sound:false,order:{qty:1000,price:2},
     ...overrides,
     onStart:()=>testState.starts++,onProgress:x=>testState.saved=x,
     onResult:x=>testState.results.push(x),
     onBack:()=>{testState.back=true;SalesGames.close()},
     onClose:()=>{testState.closed++;SalesGames.close()}
    })
   },{id,overrides});
   const frame=await page.locator('#salesGames').elementHandle().then(h=>h.contentFrame());
   await frame.waitForSelector(overrides.saved?'[data-action=resume]':'[data-action=begin]');
   return frame
  }
  const intro=await open('memo');
  assert.equal(await intro.locator('.liveFace').innerText(),'上司と通話中');
  await intro.locator('[data-action=cancel]').click();
  assert.deepEqual(await page.evaluate(()=>testState),{starts:0,closed:0,results:[],back:true});
  for(const id of games){
   const frame=await open(id);
   const over=await frame.evaluate(()=>{
    const issues=[];
    function layout(){
     const nodes=main.querySelectorAll('.panel,#controls,.report,#say,section,.readycard,header');
     for(const el of nodes){
      if(el.clientWidth+3<el.scrollWidth||el.clientHeight+3<el.scrollHeight)
       issues.push([el.id||el.className||el.tagName,el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])
     }
    }
    function finishVisit(){
     if(!visiting)return;
     const t=workTime.elapsed;
     if(!workTime.holding)throw Error('running during visit');
     const pauses=main.querySelectorAll('[data-action=pause]');
     if(pauses.length!==1||pauses[0].closest('[inert]'))throw Error('unavailable pause');
     for(const el of main.querySelectorAll('#controls,.pt-cue,#say,.panel,.ctas')){
      if(getComputedStyle(el).visibility!=='hidden')throw Error('exposed under visitor '+el.className)
     }
     workTime.tick();
     visiting.ms=3800;visitFrame();
     if(workTime.elapsed!==t||workTime.holding||visiting)throw Error('clock after visit')
    }
    function click(a){
     const b=main.querySelector('[data-action="'+a+'"]');
     if(!b||b.disabled)throw Error(current.id+' missing action '+a);
     b.click();finishVisit()
    }
    function pick(v){
     const b=main.querySelector('[data-pick="'+v+'"]');
     if(!b||b.disabled)throw Error(current.id+' missing pick '+v);
     b.click()
    }
    layout();click('pace-0');click('begin');layout();click('pause');click('pace-1');click('resume');
    // All input uses actual buttons. Advance only the isolated test clock.
    let simulated=performance.now();
    const advance=t=>{simulated+=t*1000;performance.now=()=>simulated;workTime.tick()};
    advance(.5);
    const id=current.id;
    if(id==='sales'){
     for(const key of ['listen','both','send','result','learn','compare','result']){click(key);layout()}
    }else if(id==='proof'){
     // Two close taps on opposite sides of a line break must make two circles.
     const title=sheet().querySelector('.f1'),date=sheet().querySelector('.f2');
     const x=date.offsetLeft+45,y=sheet().clientTop;
     const a={x,y:y+title.offsetTop+title.offsetHeight-3},b={x,y:y+date.offsetTop+3};
     putMark(a);putMark(b);
     if(marks.length!==2)throw Error('adjacent row erased a circle');
     putMark(a);putMark(b);
     if(marks.length!==0)throw Error('tap centre to erase');
     for(const target of targets())putMark({x:target.x,y:target.y});
     for(const key of ['submit','recheck','stamp','result']){click(key);layout()}
     advance(.5);click('other');click('submit');click('help');click('recheck');click('stamp');click('result');
    }else if(id==='call'){
     for(let i=0;i<3;i++){pick(0);click('commit')}
    }else if(id==='flow'){pick(0);pick(1);click('commit')}
    else if(id==='order'){pick(2);pick(0);pick(2);click('commit')}
    else if(id==='memo'){
     const names=[...main.querySelectorAll('.memoValue')].map(x=>x.textContent);
     click('commit');
     for(const name of names)[...main.querySelectorAll('[data-pick]')].find(b=>b.textContent===name).click();
     click('commit')
    }else if(id==='route'){pick(1);pick(2);expire()}
    else if(game.solution){
     for(let r=0;r<2&&phase==='active';r++){
      for(const v of game.solution())pick(v);click('commit')
     }
    }else if(game.suggest){
     for(let n=0;n<1500&&phase==='active';n++){
      advance(.05);if(phase!=='active')break;
      cancelAnimationFrame(frameRequest);renderAction();
      if(visiting&&id==='pitch'&&!main.querySelector('.pt-cue.listen'))throw Error('pitch cue covered');
      finishVisit();
      const tip=game.suggest(workTime.elapsed);
      if(tip==='commit')click(tip);
      else if(tip!=null)pick(tip)
     }
    }
    layout();
    if(!visited)throw Error(id+' missing cat');
    if(id==='meet'&&main.querySelector('.report p').textContent.split('〜').length!==3)throw Error('meeting ends');
    if(!main.querySelector('[data-action="back"]'))throw Error(id+' missing return');
    return issues
   });
   const {starts,results}=await page.evaluate(()=>testState);
   assert.equal(starts,1,id);assert.equal(results.length,1,id);
   const expected={sales:3,proof:2,route:0,memo:1,ink:1,meet:1,cost:2,load:2,photo:2,inspect:2,demo:3,pitch:3};
   if(Object.hasOwn(expected,id))assert.equal(results[0].score,expected[id],id);
   if(id==='sales')assert.equal(results[0].qty,2000);
   assert.deepEqual(over,[],id+' overflow');
   console.log(id,results[0].score)
  }
  const ink=await open('ink');
  await ink.evaluate(()=>{
   main.querySelector('[data-action=begin]').click();
   if(visiting)throw Error('interrupted before the first alignment');
   lockUntil=0;
   for(const key of game.solution())main.querySelector('[data-pick="'+key+'"]').click();
   main.querySelector('[data-action=commit]').click();
   if(!visiting)throw Error('no visit between the two sheets');
   visiting.ms=1600;pauseSales()
  });
  const inkSave=await page.evaluate(()=>testState.saved);
  const inkRestored=await open('ink',{saved:inkSave});
  await inkRestored.evaluate(elapsed=>{
   if(visiting?.ms!==1600||workTime.elapsed!==elapsed)throw Error('visit not restored');
   main.querySelector('[data-action=resume]').click();
   if(!workTime.holding||!main.querySelector('section').inert)throw Error('restored game exposed');
   visiting.ms=3800;visitFrame();lockUntil=0;
   for(const key of game.solution())main.querySelector('[data-pick="'+key+'"]').click();
   main.querySelector('[data-action=commit]').click()
  },inkSave.elapsed);
  assert.deepEqual(await page.evaluate(()=>[testState.starts,testState.results.map(r=>r.score)]),[0,[1]]);
  const standardPrice=await open('sales',{manager:false,cameo:false});
  await standardPrice.evaluate(()=>{
   const click=a=>main.querySelector('[data-action="'+a+'"]').click();
   click('begin');click('offer');click('p-3');
   if(!main.querySelector('.sale').textContent.includes('利益 ＋5'))throw Error('missing quoted profit');
   click('send');click('result');click('learn');
   if(!main.querySelector('.scale').textContent.includes('750枚')||
      !main.querySelector('.apart').textContent.includes('1,000枚の利益＋5'))throw Error('lecture changed the agreed price')
  });
  await page.setViewportSize({width:844,height:390});
  for(const id of ['sales','proof','memo','load','pitch']){
   const f=await open(id,{home:false});
   await f.evaluate(()=>{
    main.querySelector('[data-action=begin]').click();
    lockUntil=0;
    if(opts.id==='sales')main.querySelector('[data-action=offer]').click();
    if(opts.id==='proof')putMark({x:22,y:36});
    if(opts.id==='memo')main.querySelector('[data-action=commit]').click();
    if(opts.id==='load')main.querySelector('[data-pick="'+game.solution()[0]+'"]').click();
    pauseSales()
   });
   const saved=await page.evaluate(()=>testState.saved);
   await open(id,{home:false,saved});
   const restored=await page.evaluate(()=>testState);
   assert.deepEqual(restored.saved.actions,saved.actions);
   assert.deepEqual(restored.saved.special,saved.special);
   assert.equal(restored.starts,0);
  }
  const f=await open('sales',{home:true,cameo:false});
  await f.evaluate(()=>{
   const click=a=>main.querySelector('[data-action="'+a+'"]').click();
   click('begin');startVisit(1200);click('pause');click('resume');
   if(!workTime.holding||!visiting)throw Error('visitor resumed clock');
   visiting.ms=3800;visitFrame();
   if(workTime.holding||visiting)throw Error('visitor did not leave');
   lockUntil=0;click('plea');click('acceptloss')
  });
  assert.equal(await page.evaluate(()=>testState.results[0].score),-2);
  assert.deepEqual(errors,[]);
  console.log('15 games, pause, restore and home interruption OK');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
