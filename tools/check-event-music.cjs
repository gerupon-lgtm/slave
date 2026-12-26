// Usage: node tools/check-event-music.cjs [validation build directory]
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(process.argv[2]||path.join(__dirname,'../prototype/dist'));
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 const p=await browser.newPage({serviceWorkers:'block',hasTouch:true,viewport:{width:375,height:740}});
 const errors=[];
 p.setDefaultTimeout(8000);
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 try{
  await p.route('**/*',route=>{
   const u=new URL(route.request().url());
   if(u.origin!=='http://localhost'||!/^\/(music\/[\w-]+\.mp3)?$/.test(u.pathname))return route.abort();
   return route.fulfill({path:path.join(dir,u.pathname==='/'?'index.html':u.pathname)});
  });
  // Preserve actual decoding, gain, scheduling and playback. Follow each MP3 from
  // the HTTP response to start(), including independent one-shot sources.
  await p.addInitScript(()=>{
   const names=new WeakMap(),read=Response.prototype.arrayBuffer;
   const decode=BaseAudioContext.prototype.decodeAudioData,start=AudioBufferSourceNode.prototype.start;
   Response.prototype.arrayBuffer=async function(...args){
    const data=await read.apply(this,args),match=/\/music\/([\w-]+)\.mp3/.exec(this.url);
    if(match)names.set(data,match[1]);
    return data;
   };
   BaseAudioContext.prototype.decodeAudioData=async function(data,...args){
    const buffer=await decode.call(this,data,...args);
    if(names.has(data))names.set(buffer,names.get(data));
    return buffer;
   };
   window.plays=[];
   AudioBufferSourceNode.prototype.start=function(...args){
    start.apply(this,args);
    const id=names.get(this.buffer);
    if(!id)return;
    const play={id,at:Math.max(args[0]||0,this.context.currentTime),duration:this.buffer.duration,
     loop:this.loop,from:this.loopStart,period:this.loopEnd-this.loopStart,ended:false};
    plays.push(play);
    this.addEventListener('ended',()=>play.ended=true);
   };
  });
  const run=code=>p.evaluate(code);
  const wait=code=>p.waitForFunction(code);
  const jump=id=>p.evaluate(id=>{activate("jump-"+id);if(s.jigsaw)learn(catSafety)},id);
  const active=async(id,period=0)=>{
   await p.waitForFunction(id=>audio.state==='running'&&plays.some(v=>v.id===id&&!v.ended&&v.at<audio.currentTime),id);
   const play=await p.evaluate(id=>plays.findLast(v=>v.id===id),id);
   assert.equal(play.loop,!!period,id);
   if(period){
    assert(Math.abs(play.from-.2)<.001&&Math.abs(play.period-period)<.001,id+' loop region');
    if(id!=='quiz-clock')assert.equal(await run('music.track'),id);
   }else assert(play.duration>=.99,id+' incomplete');
   return play;
  };
  const count=id=>p.evaluate(id=>plays.filter(v=>v.id===id).length,id);
  const frames=()=>p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));
  await p.goto('http://localhost/#event=guest-friend');
  await p.locator('[data-act="jump-guest-friend"]').tap();
  await wait("s.visit?.phase==='arrive'&&audio?.state==='running'");
  await frames();
  assert.equal(await count('guest'),0);
  assert(await run("guestStep(s,'open')"));
  await active('guest',25.6);
  assert(await run("guestStep(s,'bye')&&s.visit.phase==='name'"));
  await wait("music.track!=='guest'");
  for(const kind of ['parcel','food','box']){
   await jump('guest-'+kind);
   assert(await run("guestStep(s,'open')&&s.visit.phase==='delivery'"));
   await frames();
   assert(await run("guestStep(s,'receive')&&s.visit.phase==='delivered'"));
   await frames();
   assert.notEqual(await run('music.track'),'guest');
  }
  assert.equal(await count('guest'),1);
  console.log('Guest, name prompt and three delivery exclusions OK');

  await jump('claw-rage');
  await active('claws',16);
  assert(await run("s.clip.phase==='ready'&&clawAction(s,'toe0')"));
  await frames();
  assert.equal(await run('music.track'),'claws');
  assert(await run("clawAction(s,'cut')"));
  await wait("s.clip.phase==='rage'&&music.track!=='claws'");
  assert.equal(await count('claws'),1);
  console.log('Clipping, pad selection and hiss OK');

  async function assemble(id){
   await jump(id);
   assert(await run("s.jigsaw.phase==='ready'"));
   const n=await count('assembly');
   await run("activate('jig-go');s.jigsaw.t=2.4");
   await frames();
   assert.equal(await run('s.jigsaw.phase'),'countdown');
   assert.equal(await count('assembly'),n);
   await run('s.jigsaw.t=jigCountdown-.04');
   await active('assembly',30);
  }
  await assemble('jigsaw-last');
  await p.evaluate(()=>{const a=s.jigsaw;jigDown(a,jigHome(8,a),0);jigUp(s,jigCell(a.order[8],a),2400)});
  assert.equal(await run('s.jigsaw.phase'),'inspect');
  await active('complete');
  await wait("s.jigsaw.phase==='won'");
  await frames();
  assert.equal(await count('complete'),1);
  await assemble('jigsaw');
  await run('s.jigsaw.left=.02');
  await active('failure');
  assert.equal(await run('s.jigsaw.phase'),'lost');
  assert.equal(await count('failure'),1);
  await assemble('jigsaw-drop');
  await wait("s.jigsaw.phase==='carry'");
  await p.evaluate(()=>{
   const a=s.jigsaw,m=jigPose(a),b={x:m.x-35,y:m.y};
   jigDown(a,b,0);jigMove(a,{x:b.x,y:b.y+40},300);
  });
  await active('rampage');
  await wait("s.jigsaw.phase==='scatter'");
  await wait("s.jigsaw.phase==='spectate'&&music.track==='assembly'");
  assert.equal(await count('rampage'),1);
  console.log('Countdown, completion, time up, rampage and restart OK');

  for(const correct of [true,false]){
   await jump('quiz-meows');
   assert.equal(await run('s.quiz.phase'),'clue');
   await run('s.quiz.t=.97+quizCalls(s.quiz)*.93');
   const start=await active('quiz-start');
   assert.equal(await run('s.quiz.phase'),'ask');
   const clock=await active('quiz-clock',10);
   assert(Math.abs(clock.at-start.at-1.1425)<.08,'clock after the opening');
   await p.evaluate(correct=>{
    const i=s.quiz.options.indexOf(s.quiz.answer);
    activate('quiz-'+(correct?i:(i+1)%3));
   },correct);
   await wait("s.quiz.phase==='reveal'&&plays.filter(v=>v.id==='quiz-clock').every(v=>v.ended)");
   await run('s.quiz.t=1.14');
   await wait("s.quiz.phase==='act'");
   await run('s.quiz.show=.98+quizCalls(s.quiz)*.93');
   await active(correct?'quiz-correct':'quiz-incorrect');
   assert.equal(await run('s.quiz.phase'),'result');
  }
  for(const id of ['quiz-start','quiz-clock'])assert.equal(await count(id),2,id);
  for(const id of ['quiz-correct','quiz-incorrect'])assert.equal(await count(id),1,id);
  assert.deepEqual(errors,[]);
  console.log('Quiz start, clock, correct and incorrect OK');
 }catch(e){
  console.error(await p.evaluate(()=>({track:music.track,scene:s.scene,phase:(s.visit||s.jigsaw||s.clip||s.quiz)?.phase,menu,plays:plays.slice(-6)})).catch(()=>null));
  throw e;
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
