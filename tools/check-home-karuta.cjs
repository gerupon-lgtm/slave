// node tools/check-home-karuta.cjs [--normal build directory or published test URL]
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
 for(const dir of [path.resolve(__dirname,'../prototype/dist'),...process.argv.slice(2)]){
  const p=await browser.newPage({hasTouch:true,serviceWorkers:'block',viewport:{width:375,height:740}});
  const errors=[];
  p.on('pageerror',e=>{console.error(e.message,e.stack?.slice(0,300));errors.push(e.message)});
  p.setDefaultTimeout(8000);
  const local=!dir.startsWith('https://'),run=code=>p.evaluate(code);
  if(local)await p.route('http://localhost/**',route=>{
   const f=new URL(route.request().url()).pathname;
   return f==='/'||/^\/music\/[\w-]+\.mp3$/.test(f)?route.fulfill({path:path.join(dir,f==='/'?'index.html':f)}):route.abort();
  });
  const tap=id=>p.locator('[data-act="'+id+'"]').tap();
  const shot=async name=>{if(process.env.KARUTA_SHOTS){await p.waitForTimeout(210);await p.screenshot({path:path.join(process.env.KARUTA_SHOTS,name+'.png')})}};
  await p.goto((local?'http://localhost/':dir)+'#event=karuta');
  await p.waitForFunction(()=>popup.open);
  const trialBuild=await run("testEdition");
  async function enter(){
   await tap('acceptDuel');
   const f=p.frameLocator('#karutaFrame');
   await f.locator('#go:enabled').waitFor();
   return (await p.locator('#karutaFrame').elementHandle()).contentFrame()
  }
  async function finish(f,win){
   // Advance only the waits. Use the same draw, take, and scoring as a real game.
   await f.evaluate(win=>{
    if(on)$('sound').click();
    window.requestAnimationFrame=()=>{};
    let finalWait=false,finalCue=false;
    for(let i=0;i<50&&phase!=='result';i++){
     if(order.length===1&&phase==='ready'){
      finalWait=true;
      if(duration<1000||duration>4000||$('verse').textContent||$('note').textContent||music||reading||buttons[target].disabled)throw Error('Final wait')
     }
     if(order.length===1&&phase==='read'){
      finalCue=true;
      if(duration<300||duration>550||!$('table').classList.contains('duel')||!$('verse').innerText.includes(deck[target][1]))throw Error('Final cue')
     }
     if(phase==='read'&&win)choose(target);
     else {remaining=1;loop(last+20)}
    }
    if(!finalWait||!finalCue)throw Error('Missing last card');
    if(phase!=='result'||!$('go').disabled||!$('room').disabled)throw Error('Result lock '+phase+' '+paused+' '+order.length);
    if((mine.length>theirs.length)!==win)throw Error('Result');
    remaining=1;loop(last+20);if(ending){ending.ms=1300;drawPaws()}
   },win);
   await f.locator('#room:enabled').waitFor()
  }
  if(trialBuild){
   const before=await run('localStorage.getItem(key)');
   await tap('jump-karuta');const f=await enter();
   await f.tap('#go');await finish(f,false);
   await f.tap('#room');
   assert(await run("!!trial&&!canListen('otetsuki')"));
   assert.equal(await run('localStorage.getItem(key)'),before);
   await p.goto((local?'http://localhost/':dir).split('#')[0]);await p.reload();
   await p.waitForFunction(()=>popup.open)
  }else assert.equal(await p.locator('[data-act=jump-karuta]').count(),0);
  await run("close();started=true;fromTitle=false;s=firstMorning('くるみ');hud()");
  await tap('playMenu');await shot('shadows');
  assert.equal(await p.locator('.playShadow:disabled').count(),4);
  assert.equal(await p.locator('.playOptions [data-act]').count(),2);
  assert(!/道場|ラリー|ネズミ|カルタ/.test(await p.locator('.playOptions').textContent()));
  // Stress-test a longer catalogue without adding fictitious games to the build.
  assert(await run(`(()=>{
   const grid=document.querySelector('.playOptions'),back=popup.querySelector('[data-act=back]');
   for(let i=0;i<20;i++)grid.append(grid.lastElementChild.cloneNode(true));
   grid.scrollTop=grid.scrollHeight;
   return grid.scrollTop>0&&back.getBoundingClientRect().bottom<=innerHeight&&grid.getBoundingClientRect().height>=60
  })()`));
  await run("document.querySelector('.playOptions').scrollTop=0");
  await tap('toy');
  assert(await run("s.scene==='toy'&&!s.intro&&valid(s)&&!problem"));
  await tap('leave');await p.waitForTimeout(350);
  await run(`s.coatId='silver';
   Object.assign(s,{meal:'done',remaining:0,outcome:'stayed',age:Math.max(10,s.house.inviteQuietUntil||0),cat:{x:174,y:226}});
   for(const id of Object.keys(endings).slice(0,51))witness(s,id);
   s.diary.stamp=s.diary.discovery=null;s.diary.karutaDay=1;
   settings.sound=false;openKaruta();hud()`);
  assert(await run("!popup.open&&!replayChoices().includes('karuta')"));
  await p.locator('[data-act=acceptDuel]').waitFor();await shot('invite');
  assert(await run("s.diary.karutaFound&&valid(s)&&!problem"));
  let f=await enter();
  assert(await run("(()=>{const artHost=$('karutaFrame').karutaHome;return artHost.people===peopleSheet && artHost.ownerColumn===ownerColumn(ownerGender(s))})()"));
  assert.deepEqual(await f.evaluate(()=>{
   const old=host.ownerColumn;
   const versions=[25,14,15].map(col=>{
    host.ownerColumn=col;
    return deck.map((_,i)=>{
     const cv=document.createElement('canvas');cv.width=96;cv.height=120;paint(cv,i);
     return cv.toDataURL()
    })
   });
   host.ownerColumn=old;
   return deck.filter((_,i)=>new Set(versions.map(v=>v[i])).size===3).map(d=>d[0]).sort()
  }),Array.from('じすせにひふめらる').sort());
  assert.equal(await f.evaluate("petName+' '+coat.label+' '+on"),'くるみ サバトラ false');
  assert.equal(await f.evaluate("deck.find(d=>d[0]==='に')[4]"),'にくきゅうで、げぼくの鼻に、ふたをする。');
  await shot('before');await f.tap('#sound');await f.tap('#go');
  await f.waitForFunction(()=>$('count')?.textContent==='5'&&duration===5000&&!music);
  await f.waitForFunction(()=>phase==='read'&&music?.parts.length===2);
  await f.waitForFunction(()=>music?.parts.some(part=>Math.abs(part.gain.gain.value-.47*10**(-6/20))<.001));
  assert(await f.evaluate(()=>!!reading?.source&&reading.source.buffer===recordings.get(target)&&reading.source.playbackRate.value===1));
  await shot('read');assert(await run("canListen('otetsuki')&&!replayChoices().includes('karuta')"));
  await finish(f,true);await shot('won');
  assert(await run("valid(s)&&!problem&&s.diary.karutaWins===1&&replayChoices().includes('karuta')"));
  await f.tap('#room');await p.waitForTimeout(250);
  assert(await run("!popup.open&&valid(JSON.parse(localStorage.getItem(key)))"));
  await tap('playMenu');await shot('unlocked');
  assert.equal(await p.locator('.playShadow:disabled').count(),3);
  assert.equal(await p.locator('[data-act=play-karuta]').textContent(),'猫あるあるカルタそれ、くるみの。');
  await tap('play-karuta');f=await (await p.locator('#karutaFrame').elementHandle()).contentFrame();
  await f.tap('#go');await f.tap('#room');await f.tap('#quit [value=stay]');
  await f.waitForFunction(()=>!paused);
  await finish(f,false);await shot('lost');await f.tap('#room');
  assert(await run("!problem&&s.diary.karutaCatWins===1&&s.diary.jobs.filter(j=>j==='1karuta').length===1&&s.diary.album.length===51"));
  await p.reload();await p.waitForFunction(()=>popup.open);
  assert(await run("experiencedGames(JSON.parse(localStorage.getItem(key))).includes('karuta')"));
  assert.deepEqual(errors,[]);
  console.log(dir,'karuta invitation, identity, music, score, storage, replay, trial isolation OK');
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
