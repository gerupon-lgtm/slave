// Drive the real parent desk, storage and hash entries. The iframe games also
// have dedicated answer, interruption and geometry tests in prototype/.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
async function run(browser,width,height){
 const page=await browser.newPage({locale:'ja-JP',timezoneId:'Asia/Tokyo',viewport:{width,height},
  serviceWorkers:'block',hasTouch:true,isMobile:true});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.stack));
 page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('Failed to load resource'))errors.push(m.text())});
 page.setDefaultTimeout(6000);
 page.setDefaultNavigationTimeout(20000);
 await page.route('**/*',r=>{
  const id=new URL(r.request().url()).pathname;
  if(id==='/')return r.fulfill({path:path.join(dir,'index.html')});
  if(/^\/music\/[\w-]+\.mp3$/.test(id))return r.fulfill({path:path.join(dir,id)});
  return r.abort()
 });
 const frame=page.frameLocator('#salesGames');
 const pick=id=>frame.locator('[data-action="'+id+'"]').first().click();
 const tap=id=>page.locator('[data-act="'+id+'"]:visible').first().click();
 async function snap(tag){
  if(process.env.CAT_SNAPSHOTS)await page.waitForTimeout(230);
  if(process.env.CAT_SNAPSHOTS)await page.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,'desk-'+tag+'-'+width+'.png')});
  assert.deepEqual(errors,[]);
 }
 try{
  await page.goto('http://localhost/');
  await page.waitForFunction(()=>menu==='title'&&popup.open);
  const edition=await page.evaluate(()=>testEdition);
  assert.deepEqual(await page.evaluate(()=>{
   const goal=(values,id,phase='shift',days=1)=>{
    const jobs=values.map(points=>({kind:'memo',points,delegated:false}));
    return salesGoal({...careerTally(jobs),untilReview:days,history:[],jobs},
     {phase,duty:true,engaged:true,sales:{job:id?{id,status:phase==='done'?'done':'planned'}:null}});
   };
   const five=[2,2,1,0];
   return [goal(five,'sales'),goal(five,'memo'),goal(five,'sales','done'),goal(five,null),goal([2,2,2,2],'memo','shift',3),goal([2,2,2,2,2,2],'call'),
    goal([2],'memo'),goal([1],'memo'),goal([2,1],null,'shift',2),goal([1,1],null,'shift',2),goal([2],null,'shift',2),
    goal([1,0],null,'shift',2),goal([1,0],'memo','shift',2)];
  }),['最後の依頼でＳのチャンス！','今期最後の依頼　最大＋2点','今期の依頼はすべて終了','今期の依頼はすべて終了','Ｓ査定の基準に到達','今期最後の依頼　最大＋3点',
   '最後の依頼でＳのチャンス！','最後の依頼でＳのチャンス！','Ｓ査定の基準に到達','Ｓまであと1点','あと１件担当で達成率も査定に',
   'Ａまであと1点　Ｓまであと2点','Ａまであと2点　Ｓまであと4点']);
  assert.deepEqual(await page.evaluate(()=>{
   const jobs=Array.from({length:2},()=>({kind:'memo',points:2,delegated:false}));
   const c={jobs,...careerTally(jobs),untilReview:1},w={phase:'shift',duty:true,sales:{job:{id:'call',status:'offered'}}};
   const a=salesProgress(c,w);
   return [c.grade,a.grade,a.max,a.percent];
  }),['S','A',7,57]);
  assert.deepEqual(await page.evaluate(()=>{
   const jobs=Array.from({length:4},()=>({kind:'order',points:2,delegated:false}));
   const c={jobs,...careerTally(jobs),untilReview:1,history:[]},w={phase:'shift',duty:true,engaged:true,sales:{job:{id:'call',status:'offered'}}};
   const last=salesRate(salesProgress(c,w));
   w.sales.job.status='done';
   const finished=salesRate(salesProgress(c,w));
   return [last.includes('達成率 73％'),last.includes('優秀賞まであと1点'),last.includes('特別賞まであと2点'),
    finished.includes('あと'),finished.includes('達成率 100％')];
  }),[true,true,true,false,true]);
  await page.evaluate(()=>{
   s=adoptKitten('もなか','yarn','female','female');enterRoom(s);
   started=true;fromTitle=false;settings.sound=false;
   if(!chooseStart(s,'2026-04-17'))throw Error('日付');
   if(!workChange(s,'change')||!workBegin(s,true))throw Error('始業');
   salesInit(s).week=27;
   Object.assign(salesPlan(s),{at:570,id:'memo'});
   workAdvance(s,570);close();workFrame(0);hud();
   if(!valid(s)||!save(true))throw Error(problem||'保存');
  });
  await page.waitForTimeout(360);await snap('arrival');
  await tap('work-assignment');
  await frame.locator('[data-action=begin]').waitFor();
  assert.match(await frame.locator('.readycard b').innerText(),/最大＋2点/);
  assert.match(await frame.locator('.readycard>small').innerText(),/配点は同じ/);
  await snap('ready');
  await pick('pace-0');await pick('begin');await page.waitForTimeout(500);
  assert.equal(await frame.locator('.memoSpeech').count(),1);
  assert(await frame.locator('[data-action=commit]').isDisabled());
  await frame.locator('.memoSpeech').nth(2).waitFor({timeout:10000});
  assert.equal(await frame.locator('.memoSpeech').count(),3);
  await pick('commit');await frame.locator('[data-pick="a0"]').click();
  assert.equal(await frame.locator('.memoSpeech').count(),0);
  await pick('pause');
  const saved=await page.evaluate(()=>[s.clock,s.work.sales.job.saved,problem,valid(s)]);
  assert.equal(saved[2],'');assert(saved[3]);assert.equal(saved[1].actions.length,2);
  await page.waitForTimeout(260);assert.equal(await page.evaluate(()=>s.clock),saved[0]);
  await page.reload();await page.waitForFunction(()=>popup.open);
  await tap('continue');
  await frame.locator('[data-action=resume]').waitFor({timeout:10000});
  assert.equal(await page.evaluate(()=>s.work.sales.job.saved.actions.length),2);
  await pick('resume');await page.waitForTimeout(330);
  await frame.locator('[data-pick="b1"]').click();await frame.locator('[data-pick="c1"]').click();await pick('commit');
  await frame.locator('[data-action=back]').waitFor();await snap('result');
  const record=await page.evaluate(()=>[careerInfo(s).count,careerInfo(s).handled,valid(s),problem,workClock(s)-s.work.sales.job.start]);
  assert.deepEqual(record.slice(0,4),[1,1,true,'']);assert(record[4]>=0&&record[4]<=30);
  await page.waitForTimeout(380);await pick('back');await page.waitForTimeout(220);
  await tap('work-finish');
  assert(await page.evaluate(()=>s.work.phase==='done'&&valid(s)&&careerInfo(s).count===1));
  await page.evaluate(()=>{
   if(!tomorrow(s,true))throw Error('翌朝');
   workBegin(s,true);salesPlan(s);workReturnToBoard()
  });
  await tap('work-finish');await snap('skip');
  assert.match(await page.locator('#popup [data-act=work-delegate]').innerText(),/自動対応して終業.*−１点/);
  await tap('work-delegate');
  assert(await page.evaluate(()=>valid(s)&&s.work.phase==='done'&&careerInfo(s).count===2&&careerInfo(s).handled===1));
  await page.evaluate(()=>workMenu());await tap('work-reviews');await snap('review');
  await tap('work-period-0');await snap('detail');
  assert.match(await page.locator('#popup').innerText(),/自動対応 −1点/);
  if(edition){
   const prior=await page.evaluate(()=>localStorage.getItem(key));
   for(const id of ['sales','proof','photo','manager','warning','review','gifts','office-gifts','recovery','lead','support','poor']){
    await page.goto('http://localhost/?case='+id+'#event=job-'+id);
    await tap('jump-job-'+id);
    if(['sales','proof','photo','manager'].includes(id)){
     if(id==='manager')assert(await page.evaluate(()=>careerInfo(s).report&&workInfo(s).remaining===120&&workInfo(s).rank==='課長'));
     await frame.locator('[data-action=begin]').waitFor();await snap(id);
     await pick('delegate');await page.locator('#salesGames').waitFor({state:'detached'});
     assert(await page.evaluate(()=>careerInfo(s).count===1&&valid(s)));
    }else{
     if(id==='recovery')assert(await page.evaluate(()=>workInfo(s).untilRank===8&&careerInfo(s).untilReview===7&&workInfo(s).untilBonus===17));
     if(id==='review'){
      assert(await page.evaluate(()=>phoneSheet.nav.hidden&&popup.textContent.includes('今の依頼数なら　仮評価 B')&&
       popup.textContent.includes('Ａまであと1点　Ｓまであと2点')&&popup.textContent.includes('今期 1 / 4点')));
      await snap('estimate');
      const before=await page.evaluate(()=>JSON.stringify(s.work.career));
      await tap('work-criteria');await snap('criteria');
      assert(await page.evaluate(()=>phoneSheet.nav.hidden&&popup.textContent.includes('２件以上を自分で担当')));
      await page.locator('.phoneTop button').first().click();
      await tap('work-period-0');await snap('first');
      assert(await page.evaluate(()=>popup.textContent.includes('査定 A')&&popup.textContent.includes('達成率 50％')));
      await page.locator('.phoneTop button').first().click();
      await tap('work-period-1');await tap('work-honors-1');await snap('award');
      assert(await page.locator('.salesPeek .workBadge').isVisible());
      assert(await page.evaluate(()=>popup.textContent.includes('パーフェクト賞')&&
        popup.textContent.includes('皆勤対応賞')&&popup.textContent.includes('自己最高記録')&&
        popup.textContent.includes('化粧箱入りの盾')&&popup.textContent.includes('営業部特別賞')&&valid(s)));
      await tap('work-gifts-1');await tap('work-placeGift-home-shield-1');
      assert(await page.evaluate(()=>careerDisplay(s,'home')==='shield'&&valid(s)));
      await tap('work-honors-1');await page.locator('.phoneTop button').first().click();
      assert(await page.locator('.phoneTop').innerText().then(text=>text.includes('20勤務日目の査定')));
      assert.equal(await page.evaluate(()=>JSON.stringify(s.work.career)),before);
     }
     if(id.endsWith('gifts')){
      assert(await page.evaluate(()=>phoneSheet.nav.hidden&&valid(s)));
      await tap('work-placeGift-home-pen');
      await snap(id+'-placed');
      const card=page.locator('.giftChoice').filter({hasText:'高級ボールペン'});
      assert.equal(await card.locator('.displayed').textContent(),'自宅に飾っています');
      assert.equal(await card.locator('[data-act="work-placeGift-home-pen"]').textContent(),'自宅から外す');
      assert.deepEqual(await page.evaluate(()=>s.awardDesks),{home:'pen',office:'shield'});
      await tap('work-placeGift-home-shield');
      assert.deepEqual(await page.evaluate(()=>s.awardDesks),{home:'shield'});
      await tap('work-placeGift-home-shield');
      assert(await page.evaluate(()=>!s.awardDesks&&valid(s)));
      await tap('work-reviews');await tap('work-gifts');
     }
     if(id==='lead'){
      await tap('estate-branch-conditions');await snap('conditions');
      await tap('estate-branch-select-lead');await tap('estate-branch-view-house');
      await tap('estate-branch-confirm');await tap('estate-branch-accept');
      assert(await page.evaluate(()=>wallet(s).branch.step==='letter'&&valid(s)));
     }
     await snap(id);
     assert(await page.evaluate(()=>popup.open&&['estate','work'].includes(menu)&&valid(s)&&!!trial));
    }
    assert.equal(await page.evaluate(()=>localStorage.getItem(key)),prior);
   }
  }
  assert.deepEqual(errors,[]);
  console.log('PASS',width,height,edition?'validation':'normal','assignment, cold resume, single score, delegation, phone, isolated trials');
 }catch(e){
  console.error(errors,await page.evaluate(()=>[menu,problem,popup.innerText.slice(0,240),s.work?.sales?.job?.status]).catch(()=>null));
  throw e
 }finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{for(const [w,h] of [[360,640],[390,844],[320,568]])await run(browser,w,h)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
