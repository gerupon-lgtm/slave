// Exercise the bundled app in disposable profiles, without a live save or network.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
async function run(browser,width){
 const page=await browser.newPage({locale:'ja-JP',timezoneId:'Asia/Tokyo',viewport:{width,height:width>500?820:720},
  serviceWorkers:'block',hasTouch:width<500,isMobile:width<500});
 const errors=[];
 page.setDefaultTimeout(12000);
 page.setDefaultNavigationTimeout(30000);
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>new URL(r.request().url()).pathname==='/'?
  r.fulfill({path:path.join(dir,'index.html')}):r.abort());
 await page.goto('http://localhost/');
 await page.waitForFunction(()=>menu==='title'&&popup.open);
 await page.evaluate(()=>{
  s=adoptKitten('もなか','yarn','female','female');enterRoom(s);
  started=true;fromTitle=false;
  if(!chooseStart(s,'2026-04-13'))throw Error('日付設定');
  salesInit(s).week=0b01010;
  s.clock=540*60;close();workFrame(0);
  if(s.work.desk.office||!valid(s))throw Error('勤務開始');
 });
 page.on('pageerror',e=>console.error(e.message));
 const peek=async label=>console.log(label,await page.evaluate(()=>[workClock(s),s.scene,s.meal,s.life.phase,s.work.desk.risk,valid(s),problem,$('panel').innerText.slice(0,95)]));
 const click=async id=>page.locator('[data-act="'+id+'"]:visible').first().click();
 await peek('desk');
 await page.evaluate(()=>{
  s.greeting=20;s.age=60;
  const d=s.work.desk;
  for(const [roll,goal] of [[.3,'dash'],[.45,'chatter'],[.7,'digging'],[.1,'rollBall']]){
   restCat(s,2);d.catAt=0;
   deskCat(s,0,()=>roll);
   let seen=false;
   for(let i=0;i<500;i++){
    if(roll===.1)tick(s,.04);else deskCat(s,.04);
    if(s.life.phase===goal)seen=true;
    if(i%20===0){draw(s);if(!valid(s))throw Error('invalid '+s.life.phase)}
    if(d.risk)throw Error('invalid '+s.life.phase);
    if(s.life.phase==='rest')break
   }
   if(!seen)throw Error(goal+' '+JSON.stringify([s.life.phase,d,s.age,s.house.inviteQuietUntil]));
  }
  s.house.sand=[];s.clock=719*60;workFrame(1);hud()
 });
 await peek('昼休み');
 await page.screenshot({path:'/tmp/lunch'+width+'.png'});
 assert(await page.evaluate(()=>workLunch(s)&&valid(s)&&!s.work.desk.risk));

 await click('food');await click('serve');await peek('ごはん');
 await page.waitForFunction(()=>!s.flow&&s.scene==='room');
 await click('visit-menu');await click('water');
 await page.waitForFunction(()=>s.house.water);
 await peek('水');
 assert(await page.evaluate(()=>s.house.water&&valid(s)&&!s.work.desk.risk));
 await click('visit-menu');await click('tray');
 await page.waitForFunction(()=>s.chore==='scoop');
 await click('putAway');
 await peek('掃除');

 await page.evaluate(()=>{
  Object.assign(s,{meal:'done',remaining:0,outcome:'stayed',age:50,cat:{x:174,y:226},target:null,action:'',holding:0});
  s.diary.stamp=s.diary.discovery=null;delete s.house.reply;delete s.house.seated;delete s.house.flehmen;
  s.work.desk.catAt=s.catTime+90;
  if(s.house.season)seasonClear(s);

  restCat(s,5);s.clock=779*60;s.work.desk.inviteAt=779;s.house.inviteQuietUntil=0;
  lunchInvitation(s);hud()
 });
 await peek('誘い');
 await click('acceptDuel');
 const court=page.locator('#receiveHost');
 await court.locator('#start').click();
 await page.waitForFunction(()=>s.work.desk.risk>0);
 await peek('午後');
 assert(await page.evaluate(()=>valid(s)&&Math.abs(s.clock%86400-46800-s.work.desk.risk)<.01&&save(true)));
 await page.screenshot({path:'/tmp/rally'+width+'.png'});
 await court.locator('#pause').click();
 const frozen=await page.evaluate(()=>s.clock);
 await page.waitForTimeout(260);assert.equal(await page.evaluate(()=>s.clock),frozen);
 await court.locator('#back').click();await court.locator('#home').click();
 await page.waitForFunction(()=>!s.match);
 await peek('復帰');
 assert(await page.evaluate(()=>workDesk(s)&&!homeRoom(s)&&valid(s)));
 await click('work-finish');
 if(await page.locator('[data-act="work-delegate"]').isVisible())await click('work-delegate');
 await peek('終業');
 assert(await page.evaluate(()=>s.work.phase==='done'&&valid(s)));
 assert.deepEqual(errors,[]);
 await page.close()
}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/chromium'});try{await run(b,390)}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
