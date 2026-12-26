// Run after build.py. Mock only the Web Audio clock and nodes.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=__dirname+'/dist/';
const html=fs.readFileSync(root+'index.html','utf8');
const ver=JSON.parse(fs.readFileSync(root+'manifest.webmanifest')).start_url.split('=')[1];
const script=html.slice(html.indexOf('function makePlayer('),html.indexOf('const cueRate'));
const tracks=[],fetches=[];
const param=()=>({value:0,setValueAtTime(){},cancelScheduledValues(){},linearRampToValueAtTime(v,t){this.value=v;this.rampAt=t},setTargetAtTime(v){this.value=v}});
const audio={currentTime:2,decodeAudioData:async()=>({duration:fetches.at(-1)?.includes("race-")?18.46:60}),
 createGain:()=>({connect(){},gain:param()}),
 createBufferSource(){
  const node={connect(g){this.g=g},start(t,offset){this.begin=t;this.offset=offset},stop(t){this.stopped=true;this.end=t}};
  tracks.push(node);return node;
 }};
const env={readingResume:()=>false,menu:"",openingSource:null,openingDownbeat:0,audio,settings:{sound:true},document:{hidden:false},popup:{open:false},s:{scene:'room'},trial:false,isPurring:()=>false,
 fetch:async url=>{
  assert(url.endsWith('?v='+ver));fetches.push(url);
  const path=url.slice(2).split('?')[0];
  assert(fs.statSync(root+path).size>(/ready|fight|win|lose|goods-|quiz-|complete|failure|rampage/.test(path)?12000:100000));
  assert(fs.readFileSync(root+'sw.js','utf8').includes(JSON.stringify(path)));
  return {ok:true,arrayBuffer:()=>new ArrayBuffer(32)};
 }};
const scene=fs.readFileSync(__dirname+'/src/scene-music.js','utf8').trim().replace('@VER@',ver).replace('@EMBED@','null');
assert(html.includes(scene));
const music=vm.runInNewContext(script.slice(0,script.indexOf(scene)+scene.length)+'\nmusic',env);
async function sync(id){
 env.syncMusic();await new Promise(r=>setImmediate(r));
 assert.equal(music.track,id);
 if(id){const t=tracks.at(-1);const period={guest:25.6,claws:16,assembly:30}[id];
  if(period){assert(t.loop&&t.loopStart===.2&&t.loopEnd===.2+period);return}
  if(id==='my-tsurugi'){assert(t.loop&&t.loopStart===0&&t.loopEnd===48);return}if(id==='mole'){assert(t.loop&&t.loopStart===0&&t.loopEnd===40);return}if(id==='dojo')assert.equal(t.loopEnd,.2+2171077/44100);assert(t.loop&&t.loopStart===.2&&t.loopEnd>49)}
}
(async()=>{
 const model=fs.readFileSync(__dirname+'/src/model.js','utf8');
 vm.runInNewContext(model.slice(model.indexOf('const thrillImpact='),model.indexOf('const thrillDefaults=')),env);

 env.popup.open=true;env.menu='meet';env.openingSource={};
 await sync('');
 env.openingDownbeat=audio.currentTime+3.55+.015;
 env.syncMusic();await new Promise(r=>setImmediate(r));
 const welcome=tracks.at(-1);
 assert.equal(music.track,'welcome');assert.equal(welcome.begin,env.openingDownbeat);
 assert(welcome.loop&&welcome.loopStart===0&&welcome.loopEnd===25.6);
 assert.equal(welcome.g.gain.rampAt,welcome.begin+.01);
 assert.equal(welcome.g.gain.value,.42*10**(4.3/20));
 env.menu='naming';env.syncMusic();assert.equal(tracks.at(-1),welcome);
 env.menu='tutorial';env.s.flow={kind:'dawn'};env.syncMusic();assert.equal(music.track,'welcome');
 env.menu='title';await sync('');assert(welcome.stopped);
 env.openingSource=null;env.menu='meet';delete env.s.flow;
 env.syncMusic();await new Promise(r=>setImmediate(r));
 const late=tracks.at(-1);
 assert.equal(late.begin,audio.currentTime+.012);
 assert.equal(late.g.gain.rampAt,late.begin+.01);
 music.stop(false);
 env.openingSource={};env.popup.open=false;env.menu='';
 await sync('room');assert.equal(tracks.at(-1).begin,env.openingDownbeat);
 env.openingSource=null;music.stop(false);
 env.s.flow={kind:'dawn'};await sync('');delete env.s.flow;
 await sync('room');assert.equal(tracks.at(-1).g.gain.rampAt,tracks.at(-1).begin+.01);env.s.meal='eat';await sync('room');assert(tracks.at(-1).g.gain.value<.2);
 env.s.meal='done';env.s.scene='toy';await sync('toy');
 assert.equal(tracks.at(-1).g.gain.rampAt,tracks.at(-1).begin+.01);
 const toy=tracks.at(-1);audio.currentTime+=2;await sync('toy');env.s.scene='room';await sync('toy');
 env.s.scene='pet';await sync('pet');
 assert.equal(tracks.at(-1).g.gain.rampAt,tracks.at(-1).begin+.045);
 const dt=(tracks.at(-1).begin-toy.begin)*132/60;assert(Math.abs(dt-Math.round(dt))<.00001);
 const scheduled=tracks.at(-1);
 env.popup.open=true;await sync('');
 assert.equal(scheduled.end,audio.currentTime);
 assert.equal(toy.g.gain.rampAt,audio.currentTime+.15);
 env.popup.open=false;env.settings.sound=false;await sync('');
 env.settings.sound=true;await sync('pet');audio.currentTime+=2;await sync('pet');
 const pet=tracks.at(-1);env.s.scene='room';audio.currentTime+=1.44;await sync('pet');
 env.s.scene='toy';await sync('toy');
 const reverse=(tracks.at(-1).begin-pet.begin)*132/60;
 assert(Math.abs(reverse-Math.round(reverse))<.00001);
 env.s.scene='room';audio.currentTime+=2;await sync('room');
 audio.currentTime+=3;
 const beforeDialog=tracks.at(-1);
 env.popup.open=true;env.menu='day';await sync('');
 assert.equal(beforeDialog.g.gain.rampAt,audio.currentTime+.15);
 assert(beforeDialog.end>beforeDialog.g.gain.rampAt);
 env.popup.open=false;env.menu='';audio.currentTime+=1;await sync('room');
 assert(Math.abs(tracks.at(-1).offset-(.2+beforeDialog.g.gain.rampAt-beforeDialog.begin))<.001);
 assert.equal(tracks.at(-1).g.gain.rampAt,tracks.at(-1).begin+.2);
 // Use the game's own list of hidden poses. The sample keeps the tune on,
 // while normal play switches back on the first frame of the jump or chase.
 vm.runInNewContext(fs.readFileSync(__dirname+'/src/goods.js','utf8')+'\n'+fs.readFileSync(__dirname+'/src/room-stories.js','utf8')+'\n'+fs.readFileSync(__dirname+'/src/moments.js','utf8'),env);
 for(const [phase,tune] of [['chaseStart','room'],['underSofa','search'],['sideJump','room'],
  ['watchFeet','search'],['scratch','search'],['playTag','room'],['tagTurn','room']]){
  env.s.life={phase};await sync(tune);
 }
 env.trial=true;env.s.searchMusic=true;await sync('search');
 env.s.scene='toy';await sync('toy');env.s.scene='room';await sync('toy');
 env.s.scene='pet';await sync('pet');env.s.scene='room';audio.currentTime+=2;await sync('search');
 assert.equal(tracks.at(-1).g.gain.rampAt,tracks.at(-1).begin+.01);
 audio.currentTime+=1;
 env.document.hidden=true;await sync('');env.document.hidden=false;await sync('search');
 assert(tracks.at(-1).offset>.2);
 assert.equal(tracks.at(-1).g.gain.rampAt,tracks.at(-1).begin+.2);
 env.s.flow={kind:'dusk'};await sync('');
 delete env.s.flow;env.settings.bgm=false;await sync('');
 env.settings.bgm=true;env.s.scene='toy';env.syncMusic();env.popup.open=true;await sync('');
 env.popup.open=false;env.s.match={phase:'intro'};await sync('dojo');
 assert.equal(tracks.at(-1).g.gain.rampAt,tracks.at(-1).begin+.01);
 assert.equal(tracks.at(-1).g.gain.value,.42);
 env.s.match.phase='end';await sync('');delete env.s.match;
 assert.equal(new Set(fetches).size,6);
 env.s.match={phase:'watchHoles',mole:{}};await sync('mole');
 const swing=tracks.at(-1);
 assert.equal(swing.g.gain.rampAt,swing.begin+.01);
 assert.equal(swing.g.gain.value,.42);
 env.s.match.phase='pop';await sync('mole');assert.equal(tracks.at(-1),swing);
 audio.currentTime+=1;env.popup.open=true;await sync('');
 env.popup.open=false;await sync('mole');
 assert(tracks.at(-1).offset>0);
 assert.equal(tracks.at(-1).g.gain.rampAt,tracks.at(-1).begin+.01);
 env.s.match.phase='end';await sync('');delete env.s.match;
 env.receiveView={paused:false};env.s.match={phase:'ready',receive:{stage:'ready'}};await sync('');
 env.s.match.phase='rally';env.s.match.receive.stage='in';await sync('my-tsurugi');
 const rally=tracks.at(-1);assert.equal(rally.g.gain.value,.35);
 env.s.match.receive.stage='hiss';await sync('my-tsurugi');assert.equal(rally.g.gain.value,.13);
 env.s.match.receive.stage='set';await sync('my-tsurugi');assert.equal(rally.g.gain.value,.35);
 env.receiveView.paused=true;await sync('');env.receiveView.paused=false;await sync('my-tsurugi');
 env.settings.bgm=false;await sync('');env.settings.bgm=true;env.s.match.phase='result';await sync('');
 delete env.s.match;
 const hits=[];let hitTime;env.touchSound=(id,cd,replay,when)=>{hits.push(id);hitTime=when};
 env.trial=false;env.s.scene='kitchen';env.s.thrill={kind:'race',t:1.75,track:'classic'};await sync('room');
 assert(!hits.length&&!fetches.some(x=>x.includes('thriller')));
 env.s.thrill.t=1.77;await sync('');assert.deepEqual(hits,['lid']);
 // The lid pause is 1.40 s after impact at 1.76 s. Other scenes keep 0.32 s.
 const count=tracks.length;env.s.thrill.t=3.15;await sync('');assert.equal(tracks.length,count);
 env.s.thrill.t=3.17;await sync('');assert.equal(tracks.length,count+1);
 const cue=tracks.at(-1);assert(Math.abs(cue.offset-1.77)<.001);assert(!cue.loop);
 await sync('');assert.equal(tracks.at(-1),cue);
 env.settings.bgm=false;await sync('');assert(cue.stopped);
 env.settings.bgm=true;delete env.s.thrill;
 for(const kind of ['nap','toy','race']){
  const film={e:{thrill:{kind,track:'classic'}},t:1.76},n=tracks.length;
  env.syncThriller(film);await new Promise(r=>setImmediate(r));assert.equal(tracks.length,n);
  const start=kind==='race'?3.16:2.08,end=kind==='race'?8.8:7.72;
  film.t=start+.02;env.syncThriller(film);await new Promise(r=>setImmediate(r));
  const replay=tracks.at(-1);assert(Math.abs(replay.offset-1.78)<.001);
  film.t=end-.01;env.syncThriller(film);assert(!replay.stopped);
  film.t=end+.01;env.syncThriller(film);assert(replay.stopped);
  film.t=end+1;env.syncThriller(film);assert.equal(tracks.at(-1),replay);
 }
 assert.deepEqual(hits,['lid','touch','swat','lid']);
 assert.equal(fetches.filter(x=>x.includes('thriller')).length,1);
 // The main cue has no silence prefix. The recording wins over later settings.
 env.settings.thrillMusic='classic';
 for(const owner of [{kind:'race',track:'step'},{e:{thrill:{kind:'nap',track:'step'}}},{e:{thrill:{kind:'toy'}}}]){
  const n=tracks.length;
  const race=(owner.e?.thrill||owner).kind==='race';
  const start=race?3.16:2.08;
  owner.t=1.75;env.syncThriller(owner);assert.equal(tracks.length,n);
  owner.t=start-.01;env.syncThriller(owner);await new Promise(r=>setImmediate(r));assert.equal(tracks.length,n);
  owner.t=start+.01;env.syncThriller(owner);await new Promise(r=>setImmediate(r));
  assert.equal(tracks.length,n+1);assert(Math.abs(tracks.at(-1).offset-.01)<.001);
  owner.t=race?8.81:7.73;env.syncThriller(owner);assert(tracks.at(-1).stopped);
 }
 assert.equal(fetches.filter(x=>x.includes('Smooth-Steps')).length,1);
 delete env.settings.thrillMusic;
 // Test the two preloaded voice buffers with the same output as the game.
 const ui=fs.readFileSync(__dirname+'/src/match-ui.js','utf8');
 assert(html.includes(ui));
 const match=vm.runInNewContext(ui.slice(0,ui.indexOf('function handDown'))+
  '\n({matchCues,stopIntroCalls})',Object.assign(env,{music,document:env.document,matchBeat:60/156,
   effectsEnabled:()=>env.settings.sound&&env.settings.effects!==false,
   gameOutput:()=>audio.destination,save(){}}));
 env.s.match={phase:'intro',t:0,load:0};
 await sync('dojo');
 const start=tracks.at(-1).begin;
 const cues=async()=>{
  match.matchCues('intro');await new Promise(r=>setImmediate(r));
 };
 const first=tracks.length;
 await cues();await cues();
 assert.equal(tracks.length,first+2);
 assert.deepEqual(tracks.slice(first).map(x=>Math.round((x.begin-start)*44100)).sort((a,b)=>a-b),[44389,103754]);
 assert(tracks.slice(first).every(x=>x.g.gain.value===.46));
 assert(fetches.some(x=>x.includes('ready.mp3'))&&fetches.some(x=>x.includes('fight.mp3')));
 match.stopIntroCalls();
 env.settings.effects=false;await cues();assert.equal(tracks.length,first+2);
 env.settings.effects=true;env.settings.bgm=false;await sync('');
 env.s.match.t=.1;await cues();
 assert.equal(tracks.length,first+4);
 assert.equal(Math.round((tracks.at(-1).begin-tracks.at(-2).begin)*44100),59365);
 env.s.match.phase='invite';await cues();
 assert.equal(tracks.length,first+4);
 // A new run draws once. Repeating a lap or resuming must not fire a second shot.
 env.s={scene:'kitchen',kitchen:{}};
 env.settings={sound:true};env.popup.open=false;
 for(const track of ['A','B'])for(const delay of [0,1,2]){
  const lapCount=delay+1,run=env.s.kitchen.run={track,delay,lap:1,laps:lapCount,t:0};
  const before=tracks.length,prior=hits.length;
  await sync('');await sync('');
  const group=tracks.slice(before);
  assert.equal(group.length,lapCount===2?1:2);
  assert(Math.abs(group[0].begin-audio.currentTime-[0,.16,.36][delay])<.001);
  if(lapCount!==2)assert(Math.abs(group[1].begin-group[0].begin-group[1].offset-(lapCount-2)*8.4)<.001);
  run.lap=lapCount;run.t=1;await sync('');
  assert.equal(tracks.length,before+group.length);
  env.popup.open=true;await sync('');assert(group.every(t=>t.stopped));
  env.popup.open=false;await sync('');
  assert.deepEqual(hits.slice(prior),['pistol']);
  const tail=tracks.at(-1);
  env.s.thrill={kind:'race',t:1.75,track:'classic'};await sync('');assert(!tail.stopped);
  env.s.thrill.t=1.77;await sync('');assert(tail.stopped);assert.equal(hits.at(-1),'lid');
  assert.equal(tail.end,audio.currentTime);assert.equal(hitTime,tail.end);
  await sync('');assert.deepEqual(hits.slice(prior),['pistol','lid']);
  delete env.s.thrill;
 }
 for(const track of ['A','B'])assert(fetches.some(x=>x.includes('race-'+track+'.mp3')));
 env.s.kitchen.run={track:'B',t:0,lap:1,laps:1};
 env.settings.bgm=false;const shotCount=hits.length;await sync('');assert.equal(hits.length,shotCount+1);
 env.settings.bgm=true;env.settings.effects=false;
 env.s.kitchen.run={track:'A',t:0,lap:1,laps:1};
 await sync('');delete env.s.kitchen.run;await sync('');
 audio.currentTime+=11;await sync('room');
 env.unlockScore=()=>{};
 const roomTrack=tracks.at(-1);
 await env.playGoodsCue(true);assert.equal(tracks.at(-1),roomTrack);
 env.settings.effects=true;
 audio.currentTime+=1;
 await env.playGoodsCue(true);const gift=tracks.at(-1);
 assert(fetches.at(-1).includes('goods-gift.mp3'));assert(!gift.loop);
 assert(roomTrack.stopped&&gift.begin>=roomTrack.end&&gift.offset===undefined);
 assert.equal(roomTrack.g.gain.rampAt,audio.currentTime+.18);
 await sync('');assert.equal(tracks.at(-1),gift);
 await env.playGoodsCue(false);assert(!gift.stopped);assert.equal(tracks.at(-1),gift);
 function finishCue(cue){
  audio.currentTime=cue.begin+cue.buffer.duration;
  cue.disconnect=cue.g.disconnect=()=>{};cue.onended();
 }
 finishCue(gift);
 const shop=tracks.at(-1);assert(fetches.at(-1).includes('goods-shop.mp3'));assert(!shop.loop);
 assert(shop.begin>audio.currentTime);await sync('');finishCue(shop);
 await sync('room');const resumed=tracks.at(-1);
 assert(resumed.begin>audio.currentTime);
 assert(Math.abs(resumed.offset-(roomTrack.g.gain.rampAt-roomTrack.begin+.2))<.001);
 assert.equal(resumed.g.gain.rampAt,resumed.begin+.2);
 const lateGift=env.playGoodsCue(true);env.stopGoodsCue();await lateGift;
 assert.equal(tracks.at(-1),resumed);
 // Event loops, independent settings and cancellation at scene boundaries.
 env.s={scene:'room',visit:{kind:'guest',i:1,phase:'arrive'}};
 await sync('room');
 env.s.visit.phase='stay';await sync('guest');
 assert.equal(tracks.at(-1).g.gain.value,.42);
 delete env.s.visit;env.s.clip={phase:'ready'};await sync('claws');
 assert.equal(tracks.at(-1).g.gain.value,.52);
 env.s.clip.phase='rage';await sync('');delete env.s.clip;
 const a=env.s.jigsaw={phase:'countdown'};
 await sync('');a.phase='watch';await sync('assembly');
 const build=tracks.at(-1);
 audio.currentTime+=1;
 a.phase='rage';await sync('');
 const crash=tracks.at(-1);
 assert.equal(build.g.gain.rampAt,audio.currentTime+.15);
 assert.equal(crash.begin,audio.currentTime+.3125);
 assert.equal(crash.g.gain.value,.42);
 a.phase='scatter';await sync('');assert.equal(tracks.at(-1),crash);
 a.phase='spectate';audio.currentTime+=2.67;await sync('');assert(!crash.stopped);
 finishCue(crash);await sync('assembly');
 a.phase='inspect';await sync('');const done=tracks.at(-1);
 assert.equal(done.begin,audio.currentTime+.3125);
 env.popup.open=true;await sync('');assert(done.stopped);
 env.popup.open=false;a.phase='won';await sync('');assert.equal(tracks.at(-1),done);
 env.settings.effects=false;a.phase='watch';await sync('assembly');
 a.phase='lost';const previous=tracks.length;await sync('');assert.equal(tracks.length,previous);
 delete env.s.jigsaw;
 env.settings.effects=true;env.settings.bgm=false;
 const q=env.s.quiz={phase:'ask',options:['yes','no'],answer:'yes',pick:0};
 await sync('');const [intro,clock]=tracks.slice(-2);
 assert.equal(clock.begin,intro.begin+1.1425);
 assert.equal(clock.g.gain.value,.32);assert(clock.loop&&clock.loopStart===.2&&clock.loopEnd===10.2);
 audio.currentTime=intro.begin+.2;q.phase='clue';await sync('');
 assert(intro.stopped&&clock.stopped);
 const beforeClock=tracks.length;
 q.phase='ask';await sync('');assert.equal(tracks.length,beforeClock+1);
 assert(tracks.at(-1).loop);
 q.phase='reveal';await sync('');assert(tracks.at(-1).stopped);
 q.phase='result';await sync('');const correct=tracks.at(-1);
 assert(!correct.loop&&correct.g.gain.value===.32);
 env.settings.sound=false;await sync('');assert(correct.stopped);
 env.settings.sound=true;await sync('');assert.equal(tracks.at(-1),correct);
 // A fast answer before the asynchronous decode also cancels both sources.
 env.s.quiz={phase:'ask'};env.syncMusic();env.s.quiz.phase='reveal';await sync('');
 assert.equal(tracks.at(-1),correct);
 console.log('Event loop regions, cue gaps, clock cancellation and independent mute OK');
 console.log('Exclusive jingles, queued shopping, full fade, resume position and mute OK');
 console.log('Race music, timing, pause, encore, impact and final chord OK');
 console.log('Home match Ready B, Fight, independent effects and music settings OK');
 console.log('BGM switching, paired beat, mute, settings, stale load, ducking, day change and search OK');
})().catch(e=>{console.error(e);process.exitCode=1});
