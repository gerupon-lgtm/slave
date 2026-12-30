// Run after build.py and build.py <normal folder> --normal. Use fresh profiles.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
 for(const normal of [true,false]){
  const dir=normal?process.argv[2]:path.join(__dirname,'../prototype/dist');
  const p=await browser.newPage({serviceWorkers:'block',hasTouch:true,viewport:{width:360,height:580}}),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.setDefaultTimeout(16000);
  await p.route('http://localhost/**',route=>{
   const f=new URL(route.request().url()).pathname;
   return f==='/'||/^\/music\/[\w-]+\.mp3$/.test(f)?route.fulfill({path:path.join(dir,f==='/'?'index.html':f)}):route.abort();
  });
  const run=x=>p.evaluate(x),tap=async id=>{await p.locator((await run('popup.open')?'#popup ':'')+'[data-act="'+id+'"]:visible').first().tap();await p.waitForTimeout(180)};
  await p.goto('http://localhost/'+(normal?'#event=guest-friend':''));
  await p.locator((await run('popup.open')?'#popup ':'')+'[data-act="meet"]').waitFor();
  assert.equal(await run('testEdition'),!normal);
  assert.equal(await run('key'),normal?'sikumilab.cat-days.home.1':'sikumilab.cat-days.run.1');
  assert.equal(await p.locator((await run('popup.open')?'#popup ':'')+'[data-act=lab]').count(),normal?0:1);
  await tap('menu');if(normal)assert.doesNotMatch(await p.locator('#popup').innerText(),/検証|お試し|イベント確認/);
  const checkCredit=async()=>{
   const fits=async section=>{
    for(const [width,height] of [[320,568],[844,390],[390,844],[360,580]]){
     await p.setViewportSize({width,height});
     const problems=await p.locator('#popup').evaluate(el=>{
      const bad=[...el.querySelectorAll('button')].filter(b=>{
       const r=b.getBoundingClientRect();
       return !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))||
        r.y<0||r.bottom>innerHeight||b.scrollWidth>b.clientWidth+1;
      }).map(b=>b.dataset.act);
      if(el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1)bad.push('scroll');
      return bad;
     });
     assert.deepEqual(problems,[],section+' '+width+'x'+height+' '+problems);
    }
   };
   await fits('settings');
   for(const section of ['prefs-audio','prefs-display','prefs-data']){
    await tap(section);await fits(section);
    if(section==='prefs-audio'){
     const previous=await run('settings.bgm!==false');
     await tap('bgm');assert.equal(await run('settings.bgm!==false'),!previous);
     await tap('bgm');assert.equal(await run('settings.bgm!==false'),previous);
    }
    await tap('back');
   }
   await tap('credits');
   assert.deepEqual(await p.locator('.credits dt').allInnerTexts(),['発案','構成\nゲームデザイン\n開発\nグラフィック\n音楽・効果音','猫監修\nモデル']);
   assert.deepEqual(await p.locator('.credits dd').allTextContents(),['ぴちょんくん','シクミラボ','もなか']);
   assert.equal(await p.locator('.modelCredit').evaluate(el=>el.firstChild.nodeName),'svg');
   for(const [width,height] of [[320,568],[375,667],[390,844],[360,580]]){
    await p.setViewportSize({width,height});
    assert(await p.locator('#popup').evaluate(el=>{
     const cells=[...el.querySelectorAll('.credits dt,.credits dd')];
     return cells.every(cell=>getComputedStyle(cell).justifyContent==='center')&&
      el.scrollHeight<=el.clientHeight+1&&el.scrollWidth<=el.clientWidth+1
    }), 'credits layout '+width+'x'+height);
   }
   assert.match(await p.locator('.credits').textContent(),/音楽作成支援ツールNotePort by シクミラボ/);
   assert.equal(await p.locator('.credits dt').filter({hasText:/^発案$/}).locator('+ dd').innerText(),'ぴちょんくん');
  };
  await checkCredit();
  assert.equal(await p.locator('a[href="https://noteport.sikumilab.com/"]').innerText(),'https://noteport.sikumilab.com/');
  await tap('songs');
  const groups=p.locator('.songs details');
  const songIds=await run('songKeys');
  assert.equal(new Set(songIds).size,songIds.length);
  assert.equal(await p.locator('.songs button').count(),songIds.length);
  assert.deepEqual(await p.locator('.songs summary span').allTextContents(),
    ['お迎え','いつもの暮らし','猫スリラーと夜の大運動会','ミニゲーム','組み立て','うちの子クイズ','勝敗と昇格','下僕の仕事']);
  assert(await groups.evaluateAll(elements=>elements.every(el=>!el.open&&
   el.querySelector('summary small').textContent===el.querySelectorAll('button:enabled').length+' / '+el.querySelectorAll('button').length&&
   [...el.querySelectorAll('button:disabled')].every(b=>/^\d+　？？？$/.test(b.textContent)))));
  assert.equal(await p.locator('.songs button:enabled').count(),await run('settings.heard?.length||0'));
  const openGroups=()=>groups.evaluateAll(items=>items.flatMap((el,i)=>el.open?[i]:[]));
  await groups.first().locator('summary').tap();
  assert.deepEqual(await openGroups(),[0]);
  const second=groups.nth(1).locator('summary');
  await second.tap();
  assert.deepEqual(await openGroups(),[1],'opening a category closes its predecessor');
  await second.tap();
  assert.deepEqual(await openGroups(),[],'the open category can be collapsed');
  if(!normal){
   await tap('credits');await tap('menu');await tap('back');await tap('lab');await tap('lab-sound');await tap('allSongs');
   const heard=await run('JSON.stringify(settings.heard)');
   const stopColor=()=>p.locator('[data-act="stopSong"]').evaluate(el=>getComputedStyle(el).backgroundColor);
   const idleColor=await stopColor();
   const repeatButton=p.locator('[data-act="loopSong"]');
   const checkRepeat=async on=>{
    assert.equal(await repeatButton.getAttribute('aria-pressed'),String(on));
    assert.equal(await repeatButton.innerText(),on?'✓ リピート ON':'リピート OFF');
    assert.equal(await repeatButton.evaluate(el=>el.classList.contains('mint')),on);
   };
   await checkRepeat(false);
   assert.deepEqual(await p.locator('.songs summary small').allTextContents(),['3 / 3','7 / 7','4 / 4','4 / 4','4 / 4','4 / 4','3 / 3','3 / 3']);
   assert.equal(await p.locator('[data-act="listen-dojo"] small').textContent(),'15　ねこぱんち道場');
   assert.equal(await p.locator('[data-act="listen-guest"] small').textContent(),'9　来客');
   assert.equal(await p.locator('[data-act="listen-claws"] small').textContent(),'10　爪切り');
   assert.match(await p.locator('[data-act="listen-assembly"]').textContent(),/説明書は猫の下/);
   assert.match(await p.locator('[data-act="listen-my-tsurugi"]').textContent(),/猫と下僕とラリーと.*猫のMy剣（マイつるぎ）/);
   const showSong=async id=>{
    const button=p.locator('[data-act="listen-'+id+'"]');
    const group=groups.filter({has:button});
    if(!await group.evaluate(el=>el.open))await group.locator('summary').tap();
    await button.waitFor({state:'visible'});
    assert.equal((await openGroups()).length,1,id+' category must be the only one open');
   };
   for(const id of songIds){
    await showSong(id);
    await tap('listen-'+id);await p.waitForFunction(()=>listening?.source?.buffer);
    assert.notEqual(await stopColor(),idleColor,id+' playing');
    if(id==='my-tsurugi')assert.equal(await p.locator('#tuneStatus').textContent(),'♪ 猫のMy剣（マイつるぎ）');
    assert(await p.evaluate(async id=>{
     const source=listening.source,clip=source.buffer;
     const raw=id==='promotion'?promotionSound():await music.voice(id);
     const samples={room:2257920,toy:2565816,pet:2565818,search:2321053,dojo:2171077,otetsuki:2540160,
      office:1764000,sales:1411200,proof:1568000,guest:1128960,claws:705600,assembly:1323000,'quiz-clock':441000}[id];
     if(!samples)return clip===raw&&clip.duration>0&&(!source.loopStart);
     const first=Math.round(.2*raw.sampleRate);
     if(clip.length!==Math.round(samples*raw.sampleRate/44100)||clip.numberOfChannels!==raw.numberOfChannels||
        Math.abs(source.loopEnd-clip.duration)>1/clip.sampleRate)return false;
     for(let i=0;i<clip.numberOfChannels;i++){
      const a=clip.getChannelData(i),b=raw.getChannelData(i);
      for(let j=0;j<a.length;j++)if(a[j]!==b[first+j])return false;
     }
     return true;
    },id),id+' audition');
    if(id==='room'){
     // Browsing another category must neither stop nor restart the audition.
     const source=await p.evaluateHandle(()=>listening.source);
     await showSong('dojo');
     assert(await p.locator('[data-act="listen-room"]').isHidden());
     assert(await source.evaluate(src=>listening?.source===src),'category switch interrupted playback');
     await source.dispose();
    }
   }
   await tap('loopSong');assert(await run('listening.source.loop'));
   await checkRepeat(true);
   assert.notEqual(await stopColor(),idleColor,'repeat playback');
   await tap('stopSong');assert(await run('!listening'));
   assert.equal(await stopColor(),idleColor,'manual stop');
   await checkRepeat(true);
   await tap('loopSong');await checkRepeat(false);
   await showSong('promotion');await tap('listen-promotion');
   await p.waitForFunction(()=>$('tuneStatus').textContent==='再生終了');
   assert.equal(await stopColor(),idleColor,'natural end');
   assert.equal(await run('JSON.stringify(settings.heard)'),heard);
  }
  await tap('credits');if(normal)await tap('menu');else await tap('back');await tap('back');
  await tap('meet');await tap('choose-lace');await p.locator('#catname').fill('くるみ');await tap('begin');
  await p.waitForFunction(()=>!popup.open&&!s.flow);
  await p.waitForFunction(()=>settings.heard?.includes('room'));
  assert(!await run("settings.heard.includes('lose')"));
  await tap('menu');await checkCredit();await tap('menu');await tap('back');
  console.log(normal?'Normal':'Test','sound and credits OK',await run('settings.heard'));
  await run("enterRoom(s);s.lessonFlags=31;s.greeting=20;s.life.pause=20;s.life.birdIn=-1;note(s,'いつもの場所。');for(const k of ['wash','chatter','wash','scratch','fetch']){roomPhase(s.life,k);s.life.time=1;collectMoment(s)}roomPhase(s.life,'rest');reflection()");
  const checkNight=async arrows=>{
   assert.equal(await p.locator('.nightPhoto img').count(),1);
   assert.match(await p.locator('.nightFrame span').innerText(),/^撮影 \d\d:\d\d/);
   assert.equal(await p.locator('.nightFrame button').count(),arrows);
   for(const [width,height] of [[320,568],[390,844],[844,390],[360,580]]){
    await p.setViewportSize({width,height});
    assert(await p.locator('#popup').evaluate(el=>el.scrollHeight<=el.clientHeight+1&&el.scrollWidth<=el.clientWidth+1&&
     [...el.querySelectorAll('button')].every(button=>{
      const r=button.getBoundingClientRect();
      return r.top>=0&&r.bottom<=innerHeight&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===button;
     })),`Night controls at ${width}x${height}`);
   }
  };
  await run('window.allShots=s.house.moments;s.house.moments=allShots.slice(0,1);reflection()');
  await checkNight(0);
  await run('s.house.moments=allShots;delete window.allShots;reflection()');
  await checkNight(2);
  await tap('shot-prev');assert(await run('previewMoment.kind==="scratch"'));
  await tap('shot-next');
  await tap('pasteShot');assert(await run('valid(s)&&pasted(1)?.kind==="wash"'));
  await tap('shot-next');await tap('pasteShot');assert(await run('s.diary.photos.length===1&&pasted(1)?.kind==="chatter"'));
  await tap('pasteShot');assert(await run('!s.diary.photos.length'));
  await tap('shot-next');await tap('pasteShot');await tap('book');
  assert.equal(await p.locator('.journalRows').first().innerText().then(t=>t.includes('いつもの場所。')),true);
  assert.equal(await p.locator('.dayShot img').count(),1);
  await tap('back');await tap('next');await tap('sleepEarly');
  await p.waitForFunction(()=>s.day===2&&!s.flow);
  assert(await run("!s.house.moments?.length&&pasted(1).kind==='scratch'&&valid(s)"));
  console.log('Diary photo size',await run("new Blob([JSON.stringify(s.diary.photos)]).size"));
  await run("s.life.time=1;s.life.pause=30;s.house.quizAt=0;s.greeting=20;until=0;offerQuiz(s);reviewFrame();hud()");
  await p.waitForTimeout(400);await tap("join-quiz");await p.waitForFunction(()=>s.quiz?.phase==='ask');
  assert(await run("valid(s)&&$('panel').scrollHeight<=$('panel').clientHeight+1"));
  await p.waitForTimeout(400);const q=await run('s.quiz.answer');await tap('quiz-again');
  assert(await run("s.quiz.phase==='clue'"));assert.equal(await run('s.quiz.answer'),q);
  await p.waitForTimeout(350);await tap("quiz-pass");assert(await run('!s.quiz&&!insight(s)'));
  await run("s.diary.games=['ball'];hud()");
  await p.waitForTimeout(350);await tap("playMenu");await tap('play-ball');
  assert(await run('!!s.match?.ball&&valid(s)'));assert.deepEqual(errors,[]);
  console.log('Photo swap, diary, quiz, replay OK');await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
