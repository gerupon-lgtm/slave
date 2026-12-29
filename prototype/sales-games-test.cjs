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
  page.setDefaultNavigationTimeout(20000);
  await page.route('**/*',route=>route.request().resourceType()==='document'?
   route.fulfill({contentType:'text/html',body:html}):route.abort());
  await page.goto('http://localhost/');
  await page.waitForFunction(()=>typeof SalesGames!=='undefined'&&peopleSheet.naturalWidth&&sheet.naturalWidth);
  async function open(id,overrides={}){
   await page.evaluate(({id,overrides})=>{
    window.testState={starts:0,results:[],closed:0};
    document.querySelector("dialog[open]")?.close();
    SalesGames.open({id,day:10,start:585,seed:id==='sales'?120:48319,name:'もなか',speed:1,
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
  // The first pass covers ordinary mixed outcomes and home interruptions.
  // The second completes every fixed puzzle at the fastest pace.
  for(const fast of [false,true])for(const id of games){
   const frame=await open(id,{home:!fast});
   const over=await frame.evaluate(fast=>{
    const issues=[];
    function checkMark(expected){
     const marks=main.querySelectorAll('.speedMark');
     if(marks.length!==Number(expected))throw Error(current.id+' speed mark');
     if(!expected)return;
     const badge=marks[0],rect=badge.getBoundingClientRect(),scene=$('scene').getBoundingClientRect();
     if(badge.textContent!=='★ スピードクリア！'||rect.top<scene.top||rect.bottom>scene.bottom||
        rect.left<scene.left||rect.right>scene.right)throw Error(current.id+' speed mark bounds');
    }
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
    // Start the isolated clock before the first frame. A slow layout between
    // begin and pause must not consume the 100 ms margin in the visit check.
    let simulated=performance.now();
    performance.now=()=>simulated;
    const advance=t=>{simulated+=t*(fast?500:1000);workTime.tick()};
    const name=main.querySelector('.readycard>b');
    if(!name.textContent.includes('最大＋'+opts.max+'点'))throw Error('missing score');
    const note=main.querySelector('.readycard>small');
    if(!note.textContent.includes('「ふつう」換算'))throw Error('missing pace rule');
    const rows=Array.from(main.querySelector('.readycard').children,el=>el.getBoundingClientRect());
    if(rows.some((r,i)=>i&&rows[i-1].bottom>r.top+1))throw Error(current.id+' overlapping introduction');
    function checkStart(){
     const button=main.querySelector('[data-action=begin]');
     const pace=main.querySelector('.paces [aria-pressed=true]');
     if(button.textContent!=='開始　'+pace.firstChild.textContent+'・'+pace.querySelector('small').textContent||
        button.scrollWidth>button.clientWidth||button.scrollHeight>button.clientHeight)
      throw Error(current.id+' start label '+button.textContent);
    }
    layout();checkStart();click(fast?'pace-2':'pace-0');checkStart();
    if(workSound.current!=='quiet')throw Error(current.id+' music before play');
    click('begin');layout();
    const tune=['sales','call','memo','meet','demo','pitch'].includes(current.id)?'sales':'proof';
    if(workSound.current!==tune)throw Error(current.id+' unexpected music '+workSound.current);
    click('pause');
    const curtain=getComputedStyle(main.querySelector('.veil'));
    if(!curtain.backdropFilter?.includes('blur(')&&!curtain.backgroundColor.startsWith('rgb('))throw Error('puzzle exposed during pause');
    click(fast?'pace-2':'pace-1');click('resume');
    advance(.5);
    const id=current.id;
    if(visited||visitDue())throw Error(id+' interrupted on launch');
    if(!fast&&!actionGame){
     if(visitAt<5||visitAt>15)throw Error('visit time');
     advance(visitAt-.6);if(visitDue())throw Error('early visit');
     advance(.2);cancelAnimationFrame(frameRequest);renderAction();finishVisit()
    }
    if(id==='sales'){
     click('listen');layout();click('both');layout();
     if(main.querySelector('.pick [aria-pressed=true]')||!main.querySelector('[data-action=send]').disabled||
       main.querySelector('.sale').textContent.includes('＋5'))throw Error('preselected quote');
     click('q-20');
     if(!main.querySelector('[data-action=send]').disabled)throw Error('missing price');
     for(const key of ['p-2','send','result','learn','compare','result']){
      click(key);layout();checkMark(fast&&key==='result')
     }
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
     checkMark(fast);
     advance(.5);click('other');click('submit');click('help');click('recheck');click('stamp');click('result');
     if(main.querySelector('.record'))throw Error('first proof record shown on practice sheet');
    }else if(id==='call'){
     for(const key of fast?[1,2,2]:[0,0,0]){pick(key);click('commit')}
    }else if(id==='flow'){pick(0);pick(fast?2:1);click('commit')}
    else if(id==='order'){pick(fast?0:2);pick(0);pick(2);click('commit')}
    else if(id==='memo'){
     if(fast){advance(3);syncPanel(workTime.elapsed)}
     click('commit');
     if(main.querySelector('.memoSpeech'))throw Error('phone transcript still visible');
     for(const key of game.solution())pick(key);
     click('commit')
    }else if(id==='route'&&!fast){pick(1);pick(2);expire()}
    else if(game.solution){
     for(let r=0;r<2&&phase==='active';r++){
      for(const v of game.solution())pick(v);click('commit')
     }
    }else if(game.suggest){
     const spoken=new Map();
     for(let n=0;n<1500&&phase==='active';n++){
      advance(.05);if(phase!=='active')break;
      cancelAnimationFrame(frameRequest);renderAction();
      if(visiting&&id==='pitch'&&!main.querySelector('.pt-cue.listen'))throw Error('pitch cue covered');
      finishVisit();
      if(id==='pitch'){
       const cue=main.querySelector('.pt-cue'),speech=main.querySelector('#say div');
       if(cue.matches('.listen,.go')){
        const word=cue.textContent.match(/「(.+)」/)[1];
        if(!/^[^<]+<br>[^<]+$/.test(speech.innerHTML)||speech.textContent.includes(word)!==cue.matches('.go'))
         throw Error('pitch cue timing or visual hint '+speech.innerHTML);
        if(!spoken.has(word))spoken.set(word,new Set());
        spoken.get(word).add(speech.textContent);
       }
      }
      const tip=game.suggest(workTime.elapsed);
      if(tip==='commit')click(tip);
      else if(tip!=null)pick(tip);
      if(id==='inspect'&&main.querySelector('.qc-count strong')?.textContent==='0箱')throw Error('empty conveyor still running');
      if(id==='demo'&&game.result().score===2&&workTime.active)throw Error('clock running after demonstration');
     }
     if(id==='pitch'&&(spoken.size!==4||[...spoken.values()].filter(lines=>lines.size===3).length!==2))
      throw Error('missing two-line pitch decoys');
    }
    layout();
    checkMark(fast&&id!=='proof'); // On the second proof the player is only practising.
    if(!fast&&!visited&&(!actionGame||id==='pitch'||id==='inspect'))throw Error(id+' missing cat');
    if(id==='meet'&&main.querySelector('.report p').textContent.split('〜').length!==3)throw Error('meeting ends');
    if(!main.querySelector('[data-action="back"]'))throw Error(id+' missing return');
    return issues
   },fast);
   const {starts,results}=await page.evaluate(()=>testState);
   assert.equal(starts,1,id);assert.equal(results.length,1,id);
   const expected={sales:3,proof:2,route:1,memo:2,ink:2,meet:2,cost:2,load:2,photo:2,inspect:2,demo:3,pitch:3};
   if(fast)assert.equal(results[0].score,await page.evaluate(id=>careerPoints[id],id),id);
   else if(Object.hasOwn(expected,id))assert.equal(results[0].score,expected[id],id);
   if(id==='sales')assert.equal(results[0].qty,2000);
   assert.deepEqual(over,[],id+' overflow');
   console.log(id,results[0].score,fast?'speed clear':'standard')
  }
  // No input, one answer and a normal timed performance are distinct.
  for(const [id,action,expected] of [['pitch','none',-1],['pitch','early',-2],['meet','one',1],['cost','none',-1],['memo','none',-1],['order','none',-1]]){
   const task=await open(id,{level:2,home:false,warning:false,speed:2});
   await task.evaluate(action=>{
    main.querySelector('[data-action=begin]').click();lockUntil=0;
    if(action==='one')for(const v of game.solution())main.querySelector('[data-pick="'+v+'"]').click();
    if(action!=='none')main.querySelector('[data-action=commit]').click();
    const end=performance.now()+121000;performance.now=()=>end;workTime.tick();
   },action);
   assert.deepEqual(await page.evaluate(()=>testState.results.map(x=>x.score)),[expected],id+' deadline');
   assert.equal(await task.locator('.speedMark').count(),0);
  }
  // Normalized time and the previous best belong to the current level.
  // A last-second tap must not dismiss the result, even on a long press.
  const recorded=await open('load',{level:1,record:{streak:1,best:[50,123,180]},speed:2,home:false});
  await recorded.evaluate(()=>{
   main.querySelector('[data-action=begin]').click();
   let ms=performance.now()+500;performance.now=()=>ms;
   for(const pick of game.solution())main.querySelector('[data-pick="'+pick+'"]').click();
   ms+=15000;workTime.tick();
   const record=main.querySelector('header .record small');
   if(!record?.textContent.includes('慣れ2・ふつう換算 今回30.0秒 ベスト12.3秒'))throw Error('record '+record?.textContent);
   if(record.getBoundingClientRect().right>=main.querySelector('header button').getBoundingClientRect().left)throw Error('record overlaps sound');
   const back=main.querySelector('[data-action=back]');
   const down=()=>back.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true,button:0}));
   const tap=()=>back.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}));
   ms+=450;down();tap();down();ms+=350;tap()
  });
  assert.equal(await page.evaluate(()=>testState.closed),0);
  await recorded.locator('[data-action=back]').click();
  assert.equal(await page.evaluate(()=>testState.closed),1);
  const photo=await open('photo',{home:false});
  await photo.evaluate(()=>{
   main.querySelector('[data-action=begin]').click();
   let ms=performance.now();performance.now=()=>ms;
   for(let i=0;i<3;i++){ms+=900;main.querySelector('[data-action=commit]').click()}
   ms+=61000;workTime.tick();
   if(!main.querySelector('#say').textContent.includes('写真を１枚選んで送ろう'))throw Error('missing photo submission tip')
  });
  const timed=await open('proof',{home:false});
  await timed.evaluate(()=>{
   main.querySelector('[data-action=begin]').click();
   const end=performance.now()+40000;performance.now=()=>end;workTime.tick();
  });
  const expired=await page.evaluate(()=>testState.saved);
  assert.equal(expired.special.timeUp,true);
  await open('proof',{home:false,saved:expired});
  assert.equal(await page.evaluate(()=>testState.saved.special.timeUp),true);
  // One move is still enough to submit a misaligned sheet. Keep its outcome
  // visible as the second sheet is adjusted, without changing partial credit.
  const partialInk=await open('ink',{home:false});
  await partialInk.evaluate(()=>{
   main.querySelector('[data-action=begin]').click();lockUntil=0;
   const move=key=>main.querySelector('[data-pick="'+key+'"]').click();
   const commit=()=>main.querySelector('[data-action=commit]').click();
   move(game.solution()[0]);commit();
   for(const key of game.solution()){
    if(!$('say').textContent.includes('１枚目はずれあり'))throw Error('first sheet feedback');
    move(key)
   }
   commit();
  });
  assert.deepEqual(await page.evaluate(()=>testState.results.map(r=>r.score)),[1]);
  const ink=await open('ink');
  await ink.evaluate(()=>{
   main.querySelector('[data-action=begin]').click();
   if(visiting)throw Error('interrupted before the first alignment');
   const late=performance.now()+(visitAt+.2)*1000;performance.now=()=>late;workTime.tick();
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
   if(!$('say').textContent.includes('１枚目はぴったり'))throw Error('restored first sheet feedback');
   for(const key of game.solution())main.querySelector('[data-pick="'+key+'"]').click();
   main.querySelector('[data-action=commit]').click()
  },inkSave.elapsed);
  assert.deepEqual(await page.evaluate(()=>[testState.starts,testState.results.map(r=>r.score)]),[0,[2]]);
  const standardPrice=await open('sales',{manager:false,cameo:false});
  await standardPrice.evaluate(()=>{
   const click=a=>main.querySelector('[data-action="'+a+'"]').click();
   click('begin');click('offer');click('p-3');click('q-10');
   if(!main.querySelector('.sale').textContent.includes('利益 ＋5'))throw Error('missing quoted profit');
   click('send');click('result');click('learn');
   if(!main.querySelector('.scale').textContent.includes('750枚')||
      !main.querySelector('.apart').textContent.includes('1,000枚の利益＋5'))throw Error('lecture changed the agreed price')
  });
  const brief={manager:false,cameo:false,home:false,order:null};
  // A counteroffer uses the next proposal, never signs the contract.
  // Time spent reading an accepted quotation is excluded even after reload.
  const counter=await open('sales',brief);
  await counter.evaluate(()=>{
   const click=a=>main.querySelector('[data-action="'+a+'"]').click();
   let ms=10000;performance.now=()=>ms;
   click('begin');
   if(workTime.remaining!==45)throw Error('negotiation time limit');
   ms+=42000;
   for(const a of ['offer','q-20','p-3','send'])click(a);
   if(!main.querySelector('.profit').textContent.includes('＋5'))throw Error('counteroffer estimate');
   click('counter');
   if(main.dataset.step!=='agree'||!main.querySelector('.timeLeft').textContent.includes('停止中'))throw Error('confirmation');
   ms+=100000;workTime.tick();
   if(workTime.remaining!==3||workTime.now()!==start+28||workTime.played!==42)throw Error('clock during confirmation');
   click('pause')
  });
  const accepted=await page.evaluate(()=>testState.saved);
  assert.deepEqual([accepted.special.attempts,accepted.special.price,accepted.elapsed],[2,2,42]);
  assert.equal(await page.evaluate(()=>testState.results.length),0);
  const review=await open('sales',{...brief,saved:accepted});
  await review.evaluate(()=>{
   const click=a=>main.querySelector('[data-action="'+a+'"]').click();
   let ms=10000;performance.now=()=>ms;
   click('pace-0');click('resume');
   ms+=90000;workTime.tick();
   if(!workTime.holding||workTime.remaining!==6)throw Error('confirmation resumed clock');
   click('change');
   ms+=1500;workTime.tick();
   if(workTime.holding||workTime.elapsed!==42.75)throw Error('renegotiation did not resume');
   click('send');click('pass');
   ms+=90000;click('cancel');
   if(!workTime.holding||main.dataset.step!=='agree')throw Error('quotation not restored');
   click('pause');click('pace-2');click('resume');click('result');
   if(main.querySelector('.speedMark'))throw Error('last-second change earned a speed mark')
  });
  assert.deepEqual(await page.evaluate(()=>testState.results.map(r=>[r.score,r.qty,r.price,r.tenths,r.minutes])),[[3,2000,2,428,28]]);
  const noDeal=await open('sales',{...brief,speed:0});
  await noDeal.evaluate(()=>{
   let ms=10000;performance.now=()=>ms;
   main.querySelector('[data-action=begin]').click();
   if(workTime.remaining!==90)throw Error('slow negotiation');
   ms+=90000;workTime.tick()
  });
  assert.deepEqual(await page.evaluate(()=>testState.results.map(r=>[r.score,r.outcome,r.minutes])),[[-1,'timeout',30]]);
  const direct=await open('sales',{...brief,seed:1,speed:2});
  await direct.evaluate(()=>{
   const click=a=>main.querySelector('[data-action="'+a+'"]').click();
   let now=0;performance.now=()=>now;
   click('begin');now+=500;click('offer');click('q-20');click('p-2');
   if(!main.querySelector('#say').textContent.includes('ほかのお店'))throw Error('unconfirmed second store');
   click('send');
   if(!main.querySelector('#say').textContent.includes('1,500枚')||!main.querySelector('[data-action=q-20]').disabled)
    throw Error('store did not clarify its limit');
   click('pause')
  });
  const checked=await page.evaluate(()=>testState.saved);
  assert.equal(checked.special.attempts,0);
  assert.deepEqual([checked.speed,checked.played,checked.elapsed],[2,.5,1]);
  const revised=await open('sales',{...brief,saved:checked});
  await revised.evaluate(()=>{
   const click=a=>main.querySelector('[data-action="'+a+'"]').click();
   click('resume');
   if(!main.querySelector('[data-action=q-20]').disabled)throw Error('forgot store limit');
   click('q-15');click('send');click('result')
  });
  assert.deepEqual(await page.evaluate(()=>testState.results.map(r=>[r.qty,r.price,r.score])),[[1500,2,3]]);
  assert.equal(await revised.locator('.speedMark').count(),1,'speed mark after resume');
  for(const [seed,volume,price,shop,profit] of [[1,15,2,1,3],[2,20,2,2,3],[3,10,3,1,3],[5,15,3,2,6],[11,20,2,0,-1]]){
   const trade=await open('sales',{...brief,seed,level:2});
   await trade.evaluate(({seed,volume,price,shop,profit})=>{
    const click=a=>main.querySelector('[data-action="'+a+'"]').click();
    click('begin');click('listen');click('both');
    if(seed===1&&!main.querySelector('[data-action=q-20]').disabled)throw Error('ignored store limit');
    if(shop===2&&!main.querySelector('[data-action=q-10]').disabled)throw Error('unsupported quantity');
    click('q-'+volume);click('p-'+price);
    if(!main.querySelector('.sale').textContent.includes('利益 '+signed(profit)))throw Error('wrong cost basis');
    click('send');click('result')
   },{seed,volume,price,shop,profit});
   const [r]=await page.evaluate(()=>testState.results);
   assert.deepEqual([r.qty,r.price,r.shop,r.score],[volume*100,price,shop,profit>0?3:-2])
  }
  // Declining also pauses time before a quotation is accepted. Restore each
  // origin, back out to the live negotiation, then make the decision final.
  for(const [from,seed,points,outcome] of [['plea',4,3,'win'],['offer',1,0,'neutral'],['no',1,0,'neutral']]){
   const declined=await open('sales',{...brief,seed});
   await declined.evaluate(from=>{
    const click=a=>main.querySelector('[data-action="'+a+'"]').click();
    let ms=10000;performance.now=()=>ms;
    click('begin');click(from==='plea'?'plea':'offer');
    if(from==='no'){click('q-10');click('p-3');click('send')}
    ms+=42000;click('pass');
    ms+=90000;workTime.tick();
    if(workTime.remaining!==3||!main.querySelector('.timeLeft').textContent.includes('停止中'))throw Error('decline clock');
    click('pause')
   },from);
   const decision=await page.evaluate(()=>testState.saved);
   assert.deepEqual([decision.special.screen,decision.special.passFrom,decision.elapsed],['pass',from,42]);
   const restored=await open('sales',{...brief,saved:decision});
   await restored.evaluate(from=>{
    const click=a=>main.querySelector('[data-action="'+a+'"]').click();
    let ms=10000;performance.now=()=>ms;
    click('resume');ms+=90000;workTime.tick();
    if(!workTime.holding||workTime.remaining!==3)throw Error('decline clock after reload');
    click('cancel');ms+=1500;workTime.tick();
    if(main.dataset.step!==from||workTime.holding||workTime.elapsed!==43.5)throw Error('decline cancellation');
    click('pass');ms+=90000;click('skip')
   },from);
   assert.deepEqual(await page.evaluate(()=>testState.results.map(r=>[r.score,r.outcome,r.qty,r.tenths,r.minutes])),
    [[points,outcome,undefined,435,29]])
  }
  const draft=await open('sales',{...brief,seed:5,level:1});
  await draft.evaluate(()=>{
   for(const a of ['begin','offer','p-3','pause'])main.querySelector('[data-action="'+a+'"]').click()
  });
  const snapshot=await page.evaluate(()=>testState.saved);
  const resumed=await open('sales',{...brief,saved:snapshot});
  await resumed.evaluate(()=>{
   main.querySelector('[data-action=resume]').click();
   if(!main.querySelector('[data-action=send]').disabled||main.querySelector('.pick [aria-pressed=true]')?.dataset.action!=='p-3'||
      !main.querySelector('[data-action=q-10]').disabled)throw Error('lost deal or incomplete quote');
   expire()
  });
  assert.equal(await page.evaluate(()=>testState.results[0].score),-1);
  const spelling=await open('proof',{...brief,seed:2});
  await spelling.evaluate(()=>{
   const click=a=>main.querySelector('[data-action="'+a+'"]').click();
   click('begin');
   // An unchanged word must give the same feedback, so players cannot
   // learn which answers are right before submitting the proof.
   const unchanged=[1,2,3,4,5].find(i=>!wrong().includes(i));
   const field=sheet().querySelector('.f'+unchanged+' span');
   const token=printedWords(job,unchanged,field.textContent)[0];
   const box=wordBox(sheet(),field,token);
   const left={x:box.x-box.w*.4,y:box.y};
   putMark(left);putMark({x:box.x+box.w*.4,y:box.y});
   if(marks.length!==1||last!=='duplicate')throw Error('unchanged word leaked');
   putMark(left);
   const word=sheet().querySelector('.f0 span');
   if(word.textContent!=='小麦館')throw Error('unexpected spelling');
   const r=word.getBoundingClientRect(),mark=x=>putMark(toPaper(sheet(),r.left+x*r.width,r.top+r.height/2));
   for(const x of [.1,.5,.9]){
    mark(x);
    if(grade().hits[0]?.i!==0)throw Error('missed shop name');
    mark(x)
   }
   mark(.1);mark(.9);
   if(marks.length!==1||last!=='duplicate'||grade().hits.length!==1)throw Error('duplicate credit');
   marks.push(toPaper(sheet(),r.left+.9*r.width,r.top+r.height/2));
   if(!grade().duplicates.some(Boolean))throw Error('old duplicate has no label');
   marks.pop();
   mark(.1);mark(.5);
   const t=targets().find(t=>t.i!==0);putMark({x:t.x,y:t.y});
   for(const a of ['submit','help','recheck','stamp','result'])click(a)
  });
  assert.equal(await page.evaluate(()=>testState.results[0].score),1);
  const follow=await open('proof',{...brief,seed:2,order:{shop:2,qty:1500,price:3}});
  await follow.evaluate(()=>{
   main.querySelector('[data-action=begin]').click();
   if(jobs[0].fields[0]!=='麦日和'||!jobs[0].fields[5].startsWith('駅前店')||jobs[0].volume!=='1,500枚')throw Error('wrong branch');
   if(!targets().every(t=>Number.isFinite(t.x)))throw Error('missing words in follow-up')
  });
  await page.setViewportSize({width:844,height:390});
  for(const id of ['sales','proof','memo','load','pitch']){
   const f=await open(id,{home:false});
   await f.evaluate(()=>{
    main.querySelector('[data-action=begin]').click();
    lockUntil=0;
    if(opts.id==='sales')main.querySelector('[data-action=offer]').click();
    if(opts.id==='proof')putMark({x:22,y:36});
    if(opts.id==='memo'){
     const commit=main.querySelector('[data-action=commit]');
     if(!commit.disabled||main.querySelectorAll('.memoSpeech').length!==1)throw Error('memo opened early');
     const end=performance.now()+3000;performance.now=()=>end;workTime.tick();
     game.paint(main.querySelector('.panel'),workTime.elapsed);
     if(commit.disabled||main.querySelectorAll('.memoSpeech').length!==3)throw Error('missing correction');
     commit.click();
    }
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
