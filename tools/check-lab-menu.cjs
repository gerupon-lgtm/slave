// Build the verification edition and pass the directory of a --normal build.
// Both pages run on isolated origins with no access to an existing save.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const testDir=process.argv[3]||path.join(__dirname,'../prototype/dist');
const normalDir=process.argv[2];
if(!normalDir)throw Error('node tools/check-lab-menu.cjs <normal build directory>');
const oldScenes=`try early called stayed selfReturn jump-stamp-zero stampFood stampBox trialMatch trialBored
 lapTest topLap rollOver lightKnees trayMess trayClean stepSand vacuumTest leftPaw rightPaw tailTest scratchTest
 hugRound againTest topBite waterTest doorPass doorThrough boxNest boxIgnore smellBliss smellZen smellEscape
 hugDuck hugSlip hugRest silentName sky roomTouch protest ankle awake sleepy more nip boop sated quiet
 cross bite wrestle sudden`.split(/\s+/);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 const errors=[];
 try{
  let controls;
  for(const [dir,normal] of [[normalDir,true],[testDir,false]]){
   const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,
    reducedMotion:'reduce',serviceWorkers:'block',locale:'ja-JP',timezoneId:'Asia/Tokyo'});
   p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(18000);
   await p.route('**/*',r=>new URL(r.request().url()).pathname==='/'?
    r.fulfill({path:path.join(dir,'index.html')}):r.abort());
   const tap=id=>p.locator('#popup [data-act="'+id+'"]:visible').tap();
   const snap=name=>process.env.CAT_SNAPSHOTS&&p.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,'lab-'+name+'.png')});
   await p.goto('http://localhost/#lab');
   await p.waitForFunction(m=>popup.open&&menu===m,normal?'title':'lab');
   if(!normal){
    await snap('menu');
    await tap('lab-start');
    assert.equal(await p.locator('[data-act=replay]').count(),0);
    await tap('lab-meet');await tap('choose-yarn');
    await p.selectOption('#welcomeGift','small');await tap('begin');
    assert(await p.evaluate(()=>!!trial&&!started&&!!s.gameStart&&localStorage.getItem(key)===null));
    for(const id of ['demo-open','demo-warnings']){
     await tap(id);
     assert.equal(await p.locator('#popup [data-act=demo-order]').innerText(),'組み立て順に戻る');
     await tap('demo-order');
     assert.deepEqual(await p.evaluate(()=>[s.jigsaw.phase,s.jigsaw.left,playContext()[0],
      ...[...popup.querySelectorAll('button')].slice(-2).map(b=>b.textContent)]),
      ['ready',30,'キャットタワー','おまかせ設置','組み立てる 30秒']);
    }
    await tap('jig-go');
    await p.waitForFunction(()=>s.jigsaw?.left<30);
    await p.locator('#panel [data-act=jig-help]').tap();await tap('demo-open');
    assert.equal(await p.locator('#popup [data-act=jig-back]').innerText(),'作業に戻る');
    await tap('jig-back');
    assert(await p.evaluate(()=>!popup.open&&s.jigsaw.left<30&&playContext()[0]==='キャットタワー'));
    await p.evaluate(()=>endTrial());
   }
   const ordinary=await p.evaluate(()=>{
    const ids=()=>[...popup.querySelectorAll('[data-act]')].map(b=>b.dataset.act);
    const result={first:ids().filter(x=>x!=='lab')};
    activate('menu');activate('prefs-data');result.restore=ids();activate('back');activate('back');
    s=adoptKitten('もなか','yarn','female','female');enterRoom(s);started=true;fromTitle=false;
    chooseStart(s,'2026-04-06');calendarTick(s,Date.now());close();draw(s);hud();
    if(!save(true))throw Error('fixture save');
    activate('menu');result.settings=ids();
    for(const part of ['data','audio','display']){
     activate('prefs-'+part);result.settings.push(...ids());activate('back');
    }
    activate('credits');result.credits=ids();close();
    help();result.help=ids();close();
    reflection();result.night=ids();close();
    title();result.resume=ids().filter(x=>x!=='lab');
    return result;
   });
   assert.equal(await p.locator('#popup [data-act=lab]').count(),normal?0:1);
   if(normal){controls=ordinary;await p.close();continue}
   assert.deepEqual(ordinary,controls);
   for(const id of ['backup','load'])assert(ordinary.restore.includes(id),id);
   for(const id of ['dump','load','backup','saveTitle','help','credits','coatPicker','suspend'])assert(ordinary.settings.includes(id),id);
   assert(ordinary.credits.includes('songs')&&ordinary.night.includes('next'));
   await snap('title');
   const record=()=>p.evaluate(()=>localStorage.getItem(key)),saved=await record();
   assert(saved);
   for(const [width,height] of [[320,568],[568,320],[360,640],[390,844]]){
    await p.setViewportSize({width,height});
    const overflow=await p.evaluate(()=>{
     const problems=[];
     function view(id){
      if(id)activate(id);
      if(popup.scrollHeight-popup.clientHeight>2||popup.scrollWidth-popup.clientWidth>2)problems.push(menu);
     }
     view();view('lab');
     for(const section of ['lab-events','lab-start','compareHome','lab-sound','lab-options','lab-guide']){
      view(section);
      if(section==='lab-options')for(const option of ['flehmenRates','thrillerRates','jigTimes']){
       view(option);view('back');
      }
      if(section==='lab-events'){view('checks');view('back');view('lab-scenes');view('back')}
      if(section==='lab-start'){view('lab-meet');view('choose-yarn');view('meet');view('back')}
      view('back');
     }
     view('back');
     if(menu!=='title')problems.push('no return to title');
     return problems;
    });
    assert.deepEqual(overflow,[],width+'×'+height+' '+overflow.join());
   }
   await tap('lab');await tap('lab-events');await tap('checks');await snap('events');
   const counts=await p.evaluate(()=>{
    const rows=[];
    while(rows.length<=checks.length){
     for(const b of popup.querySelectorAll('.startCheck')){
      const id=b.dataset.act.slice(5);
      if(!popup.querySelector('[data-act="info-'+id+'"]'))throw Error('Missing details '+id);
      rows.push(id);
     }
     if($('checkNext').disabled)break;
     $('checkNext').click();
     if(!rows.length)throw Error('No rows');
    }
    if(rows.join()!==checks.map(c=>c.id).join())throw Error('Events skipped or repeated');
    return [new Set(rows).size,new Set(checks.map(c=>c.group)).size];
   });
   assert(counts[0]>=415&&counts[1]>=37);
   await tap('back');await tap('lab-scenes');
   const found=await p.evaluate(()=>{
    const ids=[],groups=$('labGroup').options.length,home=s;
    for(let i=0;i<groups;i++){
     $('labGroup').value=i;$('labGroup').dispatchEvent(new Event('change'));
     const buttons=()=>[...popup.querySelectorAll('button:not([data-act=back])')];
     for(const b of buttons()){
      if(!b.textContent||b.textContent.includes('undefined'))throw Error(b.dataset.act);
      ids.push(b.dataset.act);
      buttons().find(candidate=>candidate.dataset.act===b.dataset.act).click();
      if(!trial||s===home)throw Error('No trial for '+b.dataset.act);
      endTrial();
      if(s!==home||menu!=='title')throw Error('No safe exit for '+b.dataset.act);
      labScenes(i);
     }
    }
    return ids;
   });
   for(const id of oldScenes)assert(found.includes(id),id);
   await tap('back');await tap('back');
   await tap('lab-start');await tap('replay');
   assert(await p.evaluate(()=>!!trial&&s.day===1&&s.gameStart==='2026-04-06'));
   await p.evaluate(()=>endTrial());
   await tap('lab');await tap('lab-start');await tap('lab-meet');await tap('choose-yarn');
   await p.clock.setFixedTime(new Date('2026-12-29T01:00:00Z'));
   await tap('begin');
   assert.deepEqual(await p.evaluate(()=>{
    const ol=document.createElement('div');ol.innerHTML=workWeekBar(workInfo(s));
    return [s.gameStart,workShortDate(s,4),...[...ol.querySelectorAll('small')].map(el=>el.textContent)];
   }),['2026-12-29','01/01（金）','今日','30日','31日','1日','2日','3日','4日']);
   await p.evaluate(()=>endTrial());assert.equal(await record(),saved);
   await tap('lab');await tap('lab-sound');await tap('searchMusic');
   assert(await p.evaluate(()=>!!trial&&s.searchMusic));await p.evaluate(()=>endTrial());
   await tap('lab');
   for(const [mode,camera,count] of [['office','one',1],['office','none',0],['office','two',2],['home','two',0]]){
    await tap('lab-start');await p.selectOption('#labCameras',camera);
    await tap('lab-'+mode);
    await p.locator('footer bdi').filter({hasText:'試遊'}).waitFor();
    assert.deepEqual(await p.evaluate(()=>[morningTrial.office,morningTrial.cameras]),[mode==='office',count]);
    await p.locator('[data-act=menu]:visible').first().tap();
    await tap('lab-finish');
    await p.locator('#popup .labGrid').waitFor();
    assert.equal(await record(),saved);
   }
   console.log('Title, ordinary settings, trial data, morning routes, events, groups, individual conditions OK',...counts,found.length);
   await p.close();
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
