// Run against the generated HTML, including its actual UI event handlers.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||__dirname+'/dist/index.html','utf8');
assert(!html.includes('@VER@'));
const src=html.split('<script>')[1].split('</script>')[0];
let tx=0,ty=0;const drawnLenses=[];
const drawing={
 arc(x,y,radius){if(radius===80)drawnLenses.push([x,y])},
 measureText:()=>({width:42}),
 translate(x,y){tx=x;ty=y},
 drawImage(img,x,y,w,h,dx,dy,dw,dh){
  if(img===nodes.stage){
   // A full-frame copy is the outgoing view. The lens still crops 100×100.
   if(arguments.length===3){assert.equal(x,0);assert.equal(y,0);return}
   assert.equal(w,100);assert.equal(h,100);assert.equal(dw,160);assert.equal(dh,160);
   assert(x>=0&&y>=0&&x+w<=360&&y+h<=360);
  }
  if(h===1)assert(Number.isInteger(tx)&&Number.isInteger(ty),'translucent wiggle row');
 }
};
const nodes={},mem=new Map(),ctx=new Proxy(drawing,{get:(o,k)=>o[k]??(()=>{})});
function make(){return {style:{},dataset:{},open:false,showModal(){this.open=true},close(){this.open=false},getContext:()=>ctx,toDataURL:()=>'',setAttribute(k,v){this[k]=v},setPointerCapture(){},getBoundingClientRect(){return {left:0,top:0,width:360,height:360}}}}
const hooks={};const window={addEventListener(k,v){hooks[k]=v}};
const document={...window,createElement:make,getElementById:k=>nodes[k]??=make()};
class Image{decode(){return Promise.resolve()}}
const localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)};
const timers=new Map(),vibes=[],voices=[];
let counter=0;
function setTimeout(fn){timers.set(++counter,fn);return counter}
function clearTimeout(id){timers.delete(id)}
function fire(){const [id,fn]=timers.entries().next().value;timers.delete(id);fn()}
const param={value:1,setValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){},exponentialRampToValueAtTime(){}};
class AudioContext{
 currentTime=1;
 resume(){return Promise.resolve()}
 createBuffer(ch,n,rate){return {copyToChannel(a){this.data=a},n,rate,duration:n/rate}}
 createGain(){return {gain:param,connect(){}}}
 createOscillator(){return {connect(x){return x},frequency:param,start(){},stop(){}}}
 createBufferSource(){
  const v={playbackRate:{},connect(){},start(when,offset){this.offset=offset},stop(){this.stopped=true}};
  voices.push(v);return v
 }
}
const clock={now:()=>simTime};let simTime=0;
const env=vm.createContext({drawnLenses,hooks,atob,document,window,localStorage,Image,Math,location:{protocol:'file:'},
 navigator:{vibrate(p){vibes.push(p);return true}},setTimeout,clearTimeout,timers,fire,vibes,voices,AudioContext,
 assert,performance:clock,advance:t=>{simTime=t},console,requestAnimationFrame(){}});
vm.runInContext(src,env);
setImmediate(()=>vm.runInContext('('+async function check(){
 // Keep the original outcomes deterministic. Dedicated checks exercise the alternative.
 Object.assign(flehmenDefaults,{finger:0,food:0,tray:0,groom:0});
 assert.equal(menu,'title');assert.match(popup.innerHTML,/あなたは、この子の下僕/);
 assert.deepEqual(settings.heard,['opening']);
 assert(settings.sound);assert.match(popup.innerHTML,/音を消す/);
 assert.equal($('masterAudio').textContent,'音 ON');assert.equal($('masterAudio')['aria-checked'],'true');
 // Autoplay suspended. Retry once on the initial title, then never on returning.
 assert(openingPending);
 const voiceTrack=music.voice;
 music.voice=async id=>{assert.equal(id,'opening');return {duration:3.55}};
 await playOpening(true);
 music.voice=voiceTrack;
 const bell=openingSource;
 assert(bell&&bell.buffer.duration===3.55);
 assert.equal(openingDownbeat,audio.currentTime+3.55+.015);
 playOpening(true);assert.equal(voices.length,1);
 // The second strike is lower, and response / resume do not replay the first.
 const osc=audio.createOscillator,tones=[];
 audio.createOscillator=()=>({...osc(),start(t){tones.push([this.frequency.value,t])}});
 const doorHome=fresh('もなか','stayed');ensureGuests(doorHome).seed=14;doorHome.age=12;
 workAdvance(doorHome,guestArrivalAt(doorHome,3));
 tickDoorstep(doorHome,.01);doorstepSounds(doorHome);doorstepSounds(doorHome);
 assert.equal(tones.length,4);assert.equal(tones[0][0],880);assert.equal(tones[2][0],659);
 assert(Math.abs(tones[2][1]-tones[0][1]-.34)<.001);
 const reload=JSON.parse(JSON.stringify(doorHome));
 resumeDoorstep(reload);doorstepSounds(reload);assert.equal(tones.length,4);
 tickDoorstep(reload,15);doorstepSounds(reload);assert.equal(tones.length,8);
 activate('sceneAudio');assert.equal(settings.sound,false);
 doorChime();assert.equal(tones.length,8);assert.equal(shortSounds.size,0);
 audio.createOscillator=osc;
 assert(bell.stopped&&!openingSource);
 openingPending=true;playOpening(true);assert(!openingPending&&!openingSource);
 voices.length=0;
 assert.equal($('masterAudio').textContent,'音 OFF');assert.match(sceneSoundButton(),/音を出す/);assert(!sceneSoundButton().includes('音あり'));
 assert.equal(JSON.parse(localStorage.getItem(config)).sound,false);
 activate('lab');activate('lab-guide');activate('purpose');assert.match(popup.innerHTML,/食事中の接し方が、翌朝のしぐさ/);
 activate('back');assert.equal(menu,'lab-guide');activate('back');activate('back');assert.equal(menu,'title');
 const roll=Math.random;
 try{Math.random=()=>.01;activate('meet')}finally{Math.random=roll}
 assert.equal(menu,'meet');
 assert.equal(JSON.parse(localStorage.getItem(config)).litterIndex,0);
 assert(!settings.sound&&canListen('welcome'));
 assert.match(popup.innerHTML,/茶トラ.*女の子.*サバトラ.*男の子.*黒白.*女の子/);
 activate('choose-yarn');assert.equal(menu,'naming');
 assert.match(popup.innerHTML,/男の子.*value="そら"/);
 $('catname').value='  ';activate('begin');assert(!started&&!localStorage.getItem(key));
 $('catname').value='もなか';$('catname').oninput();activate('meet');activate('choose-lace');
 assert.match(popup.innerHTML,/女の子/);
 // This path asserts the workday summary, including when run on a holiday.
 $("startDate").value="2026-04-07";
 assert.match(popup.innerHTML,/もなか/);activate('begin');
 assert.equal(s.adoption.id,'lace');assert.equal(s.adoption.catSex,'female');assert.equal(s.residence,'studio');
 assert.deepEqual(s.firstMeeting,litters[0]);
 assert.deepEqual(JSON.parse(localStorage.getItem(key)).firstMeeting,litters[0]);
 assert(valid(s));assert(!valid({...s,firstMeeting:litters[1]}));
 const older=JSON.parse(JSON.stringify(s));delete older.firstMeeting;assert(valid(older));
 let now=10;function run(n){for(let i=0;i<n;i++){now+=50;advance(now);loop(now)}}
 function readResume(){
  activate('continue');assert(readingResume(s));assert.match($('say').textContent,/つづきから/);
  const saved=JSON.stringify(s),line=$('say').textContent;
  run(60);assert(readingResume(s));assert.equal(JSON.stringify(s),saved);
  assert.equal($('say').textContent,line);assert(!$('albumToast').innerHTML);
  run(1);assert(!readingResume(s));
 }
 assert(!popup.open);assert.equal(s.flow.kind,'dawn');tutorial();assert.equal(menu,'tutorial');const atStart=JSON.stringify(s);run(10);
 assert.match(popup.innerHTML,/床をタップ/);activate('lesson-next');assert.match(popup.innerHTML,/器に出す/);
 activate('lesson-prev');assert.equal(lesson,0);
 for(let i=0;i<3;i++)activate('lesson-next');
 assert.match(popup.innerHTML,/ねこぱんち道場/);assert.match(popup.innerHTML,/もなかと遊ぶ/);activate('lesson-next');
 assert.match(popup.innerHTML,/猫と下僕とラリーと/);assert.match(popup.innerHTML,/にゃーる/);
 assert.doesNotMatch(popup.innerHTML,/長押し/);activate('lesson-next');
 assert.match(popup.innerHTML,/手帳/);assert.equal(JSON.stringify(s),atStart);
 activate('lesson-end');assert(!popup.open);
 run(40);assert.equal(s.flow.kind,'dawn');assert.equal(s.age,0);assert.equal(voices.length,0);
 activate('food');assert(!s.action);run(65);assert(!s.flow);assert(s.intro);assert.match($('say').textContent,/床をタップ/);
 assert(document.getElementById('panel').innerHTML.includes('ごはん'));
 activate('help');assert.equal((popup.innerHTML.match(/<details name="help">/g)||[]).length,15);assert.match(popup.innerHTML,/ゲームの日付と下僕観察日記/);assert.match(popup.innerHTML,/お知らせと会社の手帳/);assert.match(popup.innerHTML,/猫のお仕事・NYASA/);
 assert.match(popup.innerHTML,/今の画面の操作/);assert.match(popup.innerHTML,/操作案内をとばす/);
 assert.match(popup.innerHTML,/夜中の大運動会/);assert.match(popup.innerHTML,/退避|復元する/);
 activate('lesson');assert.equal(lesson,0);assert.equal(menu,'tutorial');activate('back');assert(!popup.open);
 activate('help');assert.doesNotMatch(popup.innerHTML,/テストの目的/);assert.equal(menu,'help');activate('back');
 stage.onpointerdown({clientX:165,clientY:242,pointerId:1,preventDefault(){}});
 stage.onpointerup({pointerId:1});run(26);assert(!s.intro);assert.equal(s.p.x,165);
 assert(s.cat.y>158&&s.cat.y<221);assert.equal(s.meal,'empty');run(45);assert.equal(s.cat.y,158);
 assert.match($('panel').innerHTML,/ごはん/);assert.equal(s.log.length,0);
 activate('day');assert.equal(menu,'mealChoice');activate('back');assert(!popup.open);
 activate('day');activate('goFeed');run(23);assert.equal(s.flow.kind,'focus');assert.equal(s.scene,'room');
 activate('serve');run(45);assert.equal(s.scene,'food');assert(!s.flow);
 activate('leave');run(31);assert.equal(s.scene,'room');assert.equal(s.meal,'empty');
 activate('food');run(15);assert.equal(s.scene,'room');assert.equal(s.flow.kind,'focus');
 run(35);assert.equal(s.scene,'food');assert(!s.flow);
 activate('serve');run(20);assert.equal(s.scene,'food');assert.equal(s.meal,'empty');
 const poured=s.flow.t;activate('serve');activate('leave');pause();run(30);
 assert.equal(s.flow.t,poured);assert.equal(JSON.parse(localStorage.getItem(key)).flow.t,poured);
 readResume();run(49);assert.equal(s.scene,'room');assert.equal(s.remaining,13);
 run(24);assert.equal(s.meal,'eat');assert(!dayEnabled());
 // The meal status explains both disabled controls, including the next-day button.
 const eatingPanel=$('panel').innerHTML;
 assert.match(eatingPanel,/data-act="food" disabled>.*食事中<\/button>/);
 assert.match(eatingPanel,/data-act="day" disabled>今日のまとめ<small>食事中<\/small>/);
 assert.equal(eatingPanel.match(/食事中/g)?.length,2);
 activate('day');assert(!popup.open);assert.equal(s.log.filter(line=>line.includes('ご飯を出した')).length,1);
 activate('desk');run(110);assert.equal(s.meal,'call');pause();let val=s.wait;run(150);
 assert.equal(s.wait,val);activate('continue');assert(readingResume(s));activate('food');assert(!readingResume(s));run(320);
 assert.equal(s.outcome,'called');assert.equal(s.meal,'done');
 activate('toy');run(1);activate('leave');hud();assert($('panel').inert);activate('day');assert(!popup.open);
 assert.match($('panel').innerHTML,/data-act="day" disabled/);
 run(1);assert.equal(blend.duration,150);assert(!blend.image);
 run(4);assert(!blend);assert($('panel').inert);run(1);assert(!$('panel').inert);run(2);assert(!dayEnabled());run(1);assert(dayEnabled());activate('day');assert.equal(menu,'day');
 assert.match(popup.innerHTML,/1日目　今日のまとめ/);assert(!popup.innerHTML.includes('昨日'));
 assert(popup.innerHTML.includes('今日の手帳を見る（'+s.log.length+'件）'));
 activate('book');activate('journal-topics');activate('back');assert.equal(menu,'day');
 assert.doesNotMatch(popup.innerHTML,/テストの目的/);assert.equal(menu,'day');
 activate('back');assert.equal(s.day,1);assert(!s.flow);
 activate('day');activate('next');
 assert.equal(menu,'earlyNight');assert.match(popup.innerHTML,/もう少し過ごす/);
 const sameMorning=s.clock;
 activate('next');assert.equal(menu,'earlyNight');assert(!s.flow);
 activate('back');assert.equal(s.clock,sameMorning);assert(!s.flow);assert(!popup.open);
 activate('sleepEarly');assert(!s.flow);
 run(8);activate('day');activate('next');activate('sleepEarly');run(45);assert.equal(s.day,1);assert.equal(s.flow.kind,'dusk');
 run(107);assert.equal(s.day,2);assert.equal(s.flow.kind,'dawn');assert.equal(s.age,0);assert(!s.visiting);
 run(101);assert(!s.flow);
 assert(s.visiting);assert(dayEnabled());
 activate('day');assert.equal(menu,'mealChoice');assert.match(popup.innerHTML,/今日は食事を見送る/);
 activate('next');assert(!s.flow);activate('skipMeal');assert.equal(menu,'day');activate('back');
 assert(!popup.open);assert.equal(s.day,2);assert.equal(s.meal,'empty');assert(s.visiting);
 assert(!popup.innerHTML.includes('迎えに来た'));activate('book');
 assert.match(popup.innerHTML,/迎えに来た/);assert(!popup.innerHTML.includes('data-act="replay"'));activate('back');
 activate('menu');assert(!popup.innerHTML.includes('data-act="replay"'));
 activate('saveTitle');activate('lab');assert.match(popup.innerHTML,/試遊の結果は、今の暮らしに残りません/);
 activate('lab-start');assert(popup.innerHTML.includes('data-act="replay"'));
 activate('replay');assert(s.intro);hud();assert.match($('status').textContent,/終了で元に戻ります/);let oldHome=localStorage.getItem(key);
 run(88);activate('skip');run(60);assert(!s.intro);assert.equal(localStorage.getItem(key),oldHome);
 activate('exit');assert.equal(s.day,2);assert.equal(s.prior,'called');activate('continue');
 activate('lab');activate('sleepy');let data=localStorage.getItem(key);assert.equal(JSON.parse(data).prior,'called');
 const point=(x,y,id=1)=>({clientX:x,clientY:y,pointerId:id,preventDefault(){}});
 const drag=(x,y,id)=>stage.onpointermove(point(x,y,id));
 const drop=()=>stage.onpointerup({pointerId:1});
 const repeat=fresh();repeat.scene='toy';repeat.toy.phase='wiggle';
 for(const x of [79.6,202.33])for(const y of [178.4,226.75]){
  repeat.toy.origin={x,y};draw(repeat);
 }
 let a=s.toy;stage.onpointerdown(point(a.x,a.y));drag(190,300);drop();
 run(4);assert.equal(a.phase,'wait');
 stage.onpointerdown(point(107,315));run(8);assert.equal(a.phase,'wait');
 drag(260,305,2);assert.equal(a.phase,'wait');
 drag(210,305);assert.equal(a.phase,'watch');assert(a.y<210);
 const x=a.x;stage.onpointercancel({pointerId:1});drag(110,300);assert.equal(a.x,x);
 run(24);assert.equal(s.toy.result,'pass');assert.equal(localStorage.getItem(key),data);
 activate('lab');activate('awake');
 stage.onpointerdown(point(110,310));drag(200,310);run(42);assert.equal(s.toy.phase,'jump');
 drag(110,310);drop();run(12);assert.equal(s.toy.result,'miss');
 // No reset after missing. Keep one continuous pointer for the tug and second pounce.
 run(43);assert.equal(s.toy.phase,'hold');
 function canLeave(){
  assert.match($('panel').innerHTML,/data-act="leave".*遊びを終える/);
  assert.doesNotMatch($('panel').innerHTML,/もう一度|resetToy/);
 }
 canLeave();let h=shaft(s.toy).h;
 stage.onpointerdown(point(h.x,h.y));drag(245,310);run(6);assert.equal(s.toy.phase,'kick');
 canLeave();run(56);assert.equal(s.toy.catches,2);assert.equal(press.id,1);
 drag(112,310);run(6);assert.equal(s.toy.phase,'kick');drop();
 pause();const t=s.toy.timer;run(33);assert.equal(s.toy.timer,t);readResume();run(55);
 assert.equal(s.toy.catches,3);run(86);assert.equal(s.toy.phase,'walk');
 canLeave();run(80);assert.equal(s.scene,'room');assert.equal(localStorage.getItem(key),data);
 // Exercise the early exit in every phase and verify no delayed kicks or endings.
 for(const [phase,frames] of Object.entries({wait:0,watch:4,wiggle:24,jump:41,hold:53,kick:99,groom:216,sleep:24,miss:53,slip:74,walk:255})){
  activate(phase==='sleep'?'sleepy':'awake');run(1);
  if(frames){
   stage.onpointerdown(point(107,315));drag(240,310);
   if(phase==='miss'){run(42);drag(108,309);run(frames-42)}
   else if(phase==='slip'||phase==='walk'){
    run(53);drag(110,310);
    if(phase==='walk'){run(58);drag(245,310);run(frames-111)}
    else run(frames-53)
   }else run(frames);
  }
  assert.equal(s.toy.phase,phase);canLeave();const before=JSON.stringify(s.log);
  activate('leave');drag(280,300);drop();run(100);
  assert.equal(s.scene,'room');assert.equal(s.toy.phase,'wait');assert.equal(s.afterToy,0);
  assert.equal(JSON.stringify(s.log),before);assert.equal(localStorage.getItem(key),data);
 }
 console.log('Continuous pointer, automatic exit and voluntary exit in all phases OK');
 activate('exit');assert.equal(s.day,2);assert.equal(s.prior,'called');activate('continue');
 activate('lab');activate('more');data=localStorage.getItem(key);run(2);
 const rub=()=>{stage.onpointerdown(point(152,205));drag(230,215);drop();run(2)};
 stage.onpointerdown(point(150,206));run(30);drop();assert.equal(s.touch.phase,'idle');
 rub();fire();assert(vibes.at(-1).length===11);assert(!voices.length);
 run(22);assert.equal(s.touch.phase,'ask');assert.equal(voice,null);assert.equal(timers.size,0);
 assert(!panelButtonsHaveSound());
 function panelButtonsHaveSound(){return /petAudio|masterAudio|音を消す|音を出す/.test($('panel').innerHTML)}
 const petPanel=$('panel').innerHTML;
 activate('masterAudio');hud();assert.equal($('panel').innerHTML,petPanel);
 assert.equal($('masterAudio')['aria-checked'],'true');rub();fire();assert.equal(voices.length,1);assert(voices[0].loop);
 assert.equal(voices[0].buffer.rate,24000);assert.equal(purrPreset.hz,23);assert.equal(purrPreset.tone,'deep');
 assert.equal(purrPreset.harm,1);assert.equal(purrPreset.mode,2);assert(purrPreset.follow);
 assert.equal(purrPreset.breath,1.8);
 assert.deepEqual(vibes.at(-1),Purr.pattern(23,2,syncBreath,true,0,6));
 rub();assert.equal(voices.length,1);pause();assert(voices[0].stopped);assert.equal(timers.size,0);
 activate('continue');run(2);assert(!voice);activate('leave');
 activate('more');run(2);
 // Count the four lit segments, including the pause between strokes.
 const rect=r;
 function lights(level,t,active=true){
  let count=0;
  r=(x,y,w,h)=>{if(y===6&&h===3&&w===19)count++};
  try{drawReverseMeter({settle:5},level,t,active,0)}finally{r=rect}
  return count;
 }
 assert.equal(lights(0,-1),0);
 for(let n=1;n<=4;n++)assert.equal(lights(n,.7),n);
 assert.equal(lights(2,0,false),2);
 assert.equal(lights(3,-.4),3);
 assert.equal(lights(4,reverseTiming.bite),0);
 rub();assert(voice);
 for(let i=1;i<=2;i++){
  stage.onpointerdown(point(263,223));drag(188,215);drop();run(32);
  assert.equal(s.touch.bristle,i);assert(!voice);
 }
 for(const left of [1,0]){
  rub();assert.equal(s.touch.bristle||0,left);
  assert(!voice&&!timers.size&&!$('say').textContent.includes('ゴロ'));
 }
 rub();assert(voice);
 const originalSleeve=sleeve;
 const handFrames=[];
 sleeve=(x,y,...rest)=>{
  assert.equal(s.touch.bristle,4);
  assert.equal(s.touch.phase,'reverse');
  handFrames.push([s.touch.timer,x,y]);
  originalSleeve(x,y,...rest);
 };
 for(let pass=1;pass<=4;pass++){
  stage.onpointerdown(point(263,223));drag(235,220);drag(188,215);drop();
  assert.equal(s.touch.bristle,pass);assert.equal(s.touch.phase,'reverse');
  run(pass===4?120:32);
 }
 sleeve=originalSleeve;
 assert(handFrames.some(([t,x])=>t>1.65&&t<2.2&&x>135));
 assert(handFrames.some(([t,x])=>t>2.97&&t<3.08&&x>75&&x<100));
 for(let i=1;i<handFrames.length;i++){
  const [t,x,y]=handFrames[i], [prev,u,v]=handFrames[i-1];
  assert(t-prev<.09&&Math.hypot(x-u,y-v)<30,'hand jumped during reverse stroke');
 }
 assert(s.diary.album.some(e=>e.id==='sakanade'));assert(valid(s));
 assert.equal(s.scene,'pet');run(24);assert.equal(s.scene,'room');assert(valid(s));
 activate('wrestle');run(1);rub();assert(voice);
 for(let i=0;i<6;i++)rub();
 assert.equal(s.touch.phase,'bite');assert.equal(voice,null);assert.equal(timers.size,0);
 run(20);assert.equal(s.touch.phase,'handKick');activate('leave');assert.equal(vibes.at(-1),0);
 assert.equal(s.scene,'room');assert.equal(localStorage.getItem(key),data);
 activate('more');run(2);rub();activate('masterAudio');assert(!voice.src);activate('leave');assert.equal(timers.size,0);
 activate('quiet');run(1);activate('masterAudio');assert(settings.sound);
 const beforeQuiet=voices.length;rub();rub();rub();
 assert.equal(s.touch.phase,'stroke');assert(!voice);assert(!timers.size);
 assert(!$('say').textContent.includes('ゴロ'));assert.equal(voices.length,beforeQuiet);
 activate('masterAudio');activate('masterAudio');assert(!voice);
 activate('cross');run(1);rub();assert.equal(s.touch.phase,'refuse');assert(!voice);assert(!timers.size);
 assert.equal(voices.length,beforeQuiet);rub();rub();assert.equal(s.touch.phase,'nip');assert(!voice);
 activate('more');run(1);s.contact.onset=132;rub();assert(!voice);rub();assert(voice);
 assert($('say').textContent.includes('ゴロ'));activate('masterAudio');activate('leave');
 // Only a short release over the waist counts. A swipe must still be a stroke.
 {
  activate('quiet');run(1);
  const waist=(x=247)=>({...point(x,207),timeStamp:now});
  stage.onpointerdown(waist());stage.onpointercancel(waist());stage.onpointerup(waist());
  stage.onpointerdown(waist());run(11);stage.onpointerup(waist());
  stage.onpointerdown(waist());stage.onpointerup(waist(260));
  assert.equal(s.touch.phase,'idle');
  stage.onpointerdown(waist());drag(249,207);stage.onpointerup(waist(249));run(4);
  assert.equal(s.touch.phase,'pat');assert.equal(s.touch.pats,1);assert(!voice);
  stage.onpointerdown(waist());drag(182,205);stage.onpointerup(waist(182));
  assert.equal(s.touch.phase,'reverse');assert(!s.touch.pats);
  activate('quiet');run(1);
  for(let i=0;i<10&&s.touch.phase!=='patBite';i++){
   stage.onpointerdown(waist());stage.onpointerup(waist());run(4);
  }
  assert.equal(s.touch.phase,'patBite');run(40);assert.equal(s.touch.phase,'idle');
  activate('leave');assert.equal(localStorage.getItem(key),data);
 }
 activate('exit');console.log('23 Hz, vibration-only, stop, re-stroke, pause and bite transition OK');
 for(const grip of [true,false]){
  activate('replay');data=localStorage.getItem(key);
  // Keep the wand fixture free of a random hunger request on returning.
  mealPlan(s).next=s.clock+3600;
  for(let t=0;t<1080&&s.life.phase!=='offer';t++)run(1);
  assert.equal(s.life.phase,'offer');assert.equal(s.scene,'room');assert(!popup.open);
  const {tip,dx,dy}=floorWand(s);
  stage.onpointerdown(point(tip.x+(grip?dx:0),tip.y+(grip?dy:0)));drop();run(1);
  assert.equal(s.scene,'toy');assert(s.log.some(line=>line.includes('一緒に遊んだ')));
  activate('leave');run(10);assert.equal(s.scene,'room');assert.equal(s.life.phase,'rest');
  activate('exit');assert.equal(localStorage.getItem(key),data);
 }
 console.log('Both ends of the offered wand open play. Normal save unchanged OK');
 preview('{}');assert.equal(menu,'error');assert.equal(localStorage.getItem(key),data);
 preview(data);assert.equal(menu,'restore');replace();assert.equal(localStorage.getItem(backup),data);
 assert.equal(s.day,2);assert(!problem);
 let legacy=JSON.parse(data);delete legacy.greeting;delete legacy.intro;assert(valid(legacy));
 preview(JSON.stringify(legacy));replace();assert.equal(s.day,2);assert.equal(s.prior,'called');
 let keep;
 for(const id of ['ankle','protest']){
  activate(id);keep=localStorage.getItem(key);run(2);assert(trial);assert.equal(s.life.phase,'notice');
  for(let t=0;t<350&&s.life.phase!==id;t++)run(1);
  assert.equal(s.life.phase,id);run(12);activate('exit');assert.equal(localStorage.getItem(key),keep);
 }
 // Save isolation, contact timing, a withdrawn finger, and ending by choice.
 activate('boop');keep=localStorage.getItem(key);run(2);if(!settings.sound)activate('masterAudio');
 const noseCount=()=>vibes.filter(v=>v===18).length;
 const noseBefore=noseCount();
 const countFx=id=>voices.filter(v=>v.buffer&&v.buffer===touchBuffers.get(id)).length;
 assert(!$('panel').innerHTML.includes('指をさしだす'));
 run(21);assert.match($('say').textContent,/すん/);
 assert.equal(noseCount(),noseBefore);assert(!s.log.some(x=>x.includes('鼻が')));
 assert.equal(countFx('sniff'),2);
 pause();const left=s.finger;run(35);assert.equal(s.finger,left);
 readResume();run(14);assert.match($('say').textContent,/ちょん/);
 assert.equal(noseCount(),noseBefore+1);assert.equal(countFx('nose'),1);
 assert(s.log.some(x=>x.includes('鼻が')));run(43);assert(!s.finger);
 activate('finger');run(22);activate('finger');run(30);
 assert.equal(countFx('nose'),1);assert.equal(noseCount(),noseBefore+1);
 activate('cross');activate('finger');run(40);
 assert.match($('say').textContent,/身を引いた/);
 assert.equal(countFx('nose'),1);assert.equal(noseCount(),noseBefore+1);
 assert(!s.log.some(x=>x.includes('鼻が')));
 activate('boop');settings.vibe=false;run(76);settings.vibe=true;
 assert.equal(countFx('nose'),2);assert.equal(noseCount(),noseBefore+1);
 activate('boop');activate('masterAudio');run(76);
 assert.equal(countFx('nose'),2);assert.equal(noseCount(),noseBefore+2);
 activate('masterAudio');activate('sated');s.name='そら';run(2);
 for(let n=0;n<7;n++)rub();
 assert.equal(s.touch.phase,'content');assert(!voice);assert(!press);
 assert.equal($('say').textContent,'そらは満足したようだ。');
 assert($('panel').innerHTML.includes('そっと手を引く'));
 assert(!$('panel').innerHTML.includes('data-act="finger"'));
 const spot=JSON.stringify(s.cat);
 run(90);assert.equal(s.scene,'pet');activate('leave');run(23);
 assert.equal(s.life.phase,'afterPetWash');assert.equal(s.scene,'room');
 assert.equal(JSON.stringify(s.cat),spot);assert.equal(countFx('brush'),2);
 assert(valid(s));run(52);assert.equal(s.life.phase,'rest');
 assert.equal(localStorage.getItem(key),keep);
 for(const id of ['touch','fur','nuzzle','nose','sniff','paws','land','nip','brush','swat']){
  const pcm=touchSamples(id);
  assert(pcm.every(x=>Number.isFinite(x)&&Math.abs(x)<.3));
  assert(pcm.some(x=>Math.abs(x)>.01));assert.equal(Math.abs(pcm.at(-1)),0);
 }
 activate('roomTouch');run(2);
 const touchTrial=()=>stage.onpointerdown(point(s.cat.x,s.cat.y-19));
 let touched=countFx('touch'),stroked=countFx('fur');
 touchTrial();drag(s.cat.x+43,s.cat.y-19);
 for(let i=0;i<25;i++)drag(s.cat.x-i,s.cat.y-19);
 assert.equal(countFx('touch'),touched+1);assert.equal(countFx('fur'),stroked+1);
 const fx=voices.at(-1);activate('masterAudio');assert(fx.stopped);drop();run(9);
 touchTrial();drop();assert.equal(countFx('touch'),touched+1);
 activate('masterAudio');settings.effects=false;run(7);
 touchTrial();drop();assert.equal(countFx('touch'),touched+1);
 settings.effects=true;activate('masterAudio');activate('exit');
 assert.equal(localStorage.getItem(key),keep);
 console.log('Nose sync, sniff, shy cat, SFX mute, repeated strokes, name, gentle exit and grooming OK');
 activate('roomTouch');keep=localStorage.getItem(key);run(2);
 const pressCat=()=>stage.onpointerdown(point(s.cat.x,s.cat.y-19));
 const noLens=()=>{drawnLenses.length=0;run(2);assert.equal(drawnLenses.length,0)};
 const fixedLens=()=>{
  drawnLenses.length=0;run(3);
  assert.equal(drawnLenses.length,3);
  for(const [x,y] of drawnLenses){assert.equal(x,276);assert.equal(y,84)}
 };
 const trialCat={...s.cat};
 for(const [x,y] of [[74,166],[302,168],[173,213],[110,284],[44,255],[317,279]]){
  s.cat={x,y};s.life.pause=100;
  pressCat();run(4);fixedLens();
  for(const dx of [18,-32,41,-42,19,0]){
   drag(x+dx,y-19);fixedLens();assert.equal(s.target,null);assert.equal(s.scene,'room');
  }
  drop();assert(!press);assert(!pendingTap);noLens();
 }
 s.cat=trialCat;
 pressCat();drag(s.cat.x+21,s.cat.y-19);fixedLens();
 drag(8,345);noLens();drag(s.cat.x,s.cat.y);noLens();drop();assert(!s.target&&!pendingTap);
 for(const end of ['onpointercancel','onlostpointercapture','blur']){
  pressCat();run(4);fixedLens();
  if(end==='blur')hooks.blur();else stage[end]({pointerId:1});
  noLens();assert(!press&&!pendingTap);
 }
 stage.onpointerdown(point(94,277));drag(111,251);drop();assert.equal(s.target.x,111);
 activate('retry');run(2);
 const anchor={...s.p};stage.onpointerdown(point(94,277));run(7);assert(press.stick);
 assert.deepEqual(s.p,anchor);drag(122,277);run(4);assert(s.p.x>anchor.x);
 const stop=s.p.x;drop();run(4);assert(!s.target);assert.equal(s.p.x,stop);
 stage.onpointerdown(point(94,277));run(7);drag(68,277);run(3);
 stage.onpointercancel({pointerId:1});assert(!s.target&&!press);
 activate('retry');run(2);
 tapSeries=null;
 for(let i=1;i<=4;i++){
  // A fleeing cat can hop across the bowl. Follow the moving body and
  // touch its exposed side instead of tapping the dish at the landing point.
  const {x,y}=roomCatCenter();
  stage.onpointerdown(point(x<70&&Math.hypot(x-54,y-149)<19?71:x,y));
  run(2);assert(press?.catTap);drop();noLens();run(9);
  assert.equal(tapSeries.count,i);assert(!$('say').textContent.includes('ダブル'));
 }
 run(34);assert.match($('say').textContent,/ダブルタップ/);
 run(60);assert(!$('say').textContent.includes('ダブル'));
 activate('exit');assert.equal(localStorage.getItem(key),keep);
 for(const input of ['key','drag']){
  activate('jump-dojo-gate');keep=localStorage.getItem(key);run(7);assert.equal(s.life.phase,'checkpoint');
  const arrow=repeat=>hooks.keydown({key:'ArrowRight',repeat,preventDefault(){}});
  if(input==='key')arrow(false);
  else{stage.onpointerdown(point(94,277));run(6);drag(122,277)}
  run(12);assert.equal(dojoOffer(s),'gateDuel');assert(!keys.size&&!press);
  if(input==='key')arrow(true);else drop();
  run(5);assert.equal(dojoOffer(s),'gateDuel');
  arrow(false);run(2);assert(!dojoOffer(s));hooks.keyup({key:'ArrowRight'});
  activate('exit');assert.equal(localStorage.getItem(key),keep);
 }
 console.log('Fixed lens, stroke retention, lift / departure / interruption, floor drag, isolation and hint OK');
 activate('replay');run(88);activate('skip');hud();
 // Exercise the same screen classification and timing used by the live HUD.
 {
  const room={scene:'room',life:{phase:'rest'}};
  const views=['dialog',controlView(room,'gateDuel'),controlView({...room,relocation:{stage:'lure',other:true}}),...['room','pet','toy','food','sniff','hug'].map(scene=>controlView({...room,scene})),
   ...['onLap','wormTrap','hallClosed','toTray'].map(phase=>controlView({...room,life:{phase,time:0}})),
   ...['mop','vacuum','scoop'].map(chore=>controlView({...room,chore})),
   ...[{quiz:{}},{intro:true},{flow:{}},{scene:'pet',napTouch:{}},{scene:'pet',finger:1},{scene:'pet',scent:{}}].map(x=>controlView({...room,...x})),
   ...['ready','end','retired','pounce'].map(phase=>controlView({scene:'match',match:{phase}})),
   ...kitchenModes.map(mode=>controlView({scene:'kitchen',kitchen:{mode}})),
   ...relocationSteps.map(stage=>controlView({...room,relocation:{stage}}))];
  assert.equal(new Set(views).size,views.length);
  for(const view of ['room','toy','pet','lap','hall','tray','timed','move-lure-other'])assert(views.includes(view),view);
  assert.equal(controlView({scene:'kitchen',kitchen:{run:{}}}),'timed');
  assert.equal(controlView({scene:'match',match:{phase:'serveBall'}}),'timed');
  for(const a of views)for(const b of views){
   const owner={};assert(!guardPanel(owner,a,0));
   const lock=a!==b&&b!=='timed';
   assert.equal(guardPanel(owner,b,10),lock,a+' to '+b);
   assert.equal(guardPanel(owner,b,309),lock);assert(!guardPanel(owner,b,310));
  }
  console.log(views.length**2,'panel pairs, identical views, timed controls and 300 ms boundary OK');
 }
 activate('toy');hud();s.toy.phase='groom';s.toy.timer=4.39;playToy(s,.02);hud();
 assert.equal(s.scene,'room');assert($('panel').inert);run(6);assert(!$('panel').inert);
 activate('help');activate('back');hud();assert($('panel').inert);run(6);assert(!$('panel').inert);
 assert(dayEnabled());
 activate('toy');run(1);activate('leave');hud();activate('day');activate('next');
 assert(!popup.open);assert(!s.flow);assert.equal(s.day,1);
 const tap=()=>{stage.onpointerdown(point(s.cat.x,s.cat.y-19));drop()};
 tap();run(5);assert(pendingTap);run(3);assert.equal(s.scene,'room');
 assert(['hop','flee','approachKnee','stand',...Object.keys(touchRoutes),...Object.keys(touchNotes)].includes(s.life.phase));
 assert(!press);noLens();
 // The preceding single tap can lead into a roll, which has its own
 // approach gesture. Start the drag and double tap with a resting cat.
 stopActivity(s);restCat(s,12);s.cat={x:174,y:218};s.target=null;
 run(80);assert.equal(s.life.phase,'rest');stage.onpointerdown(point(s.cat.x,s.cat.y-19));drag(170,240);drop();run(10);assert(!pendingTap);
 stage.onpointerdown(point(s.cat.x,s.cat.y-19));stage.onpointercancel({pointerId:1});assert(!pendingTap);
 tap();assert(pendingTap);run(3);tap();assert.equal(s.action,'pet');run(64);assert.equal(s.scene,'pet');assert.equal(s.life.phase,'rest');assert(!press);noLens();assert(!panelButtonsHaveSound());
 assert.match($('panel').innerHTML,/増やし方/);activate('sniffHelp');assert.match(popup.innerHTML,/違う種類のお世話/);
 activate('back');assert.equal(s.scene,'pet');
 activate('leave');run(2);activate('day');assert(!popup.open);run(10);activate('day');
 assert.match(popup.innerHTML,/今日は食事を見送る/);activate('skipMeal');assert.equal(menu,'day');assert.match(popup.innerHTML,/今日は食事を見送って、2日目/);
 console.log('Single/double tap, drag, cancel, disabled day and explicit skip OK');
 activate('sceneAudio');assert(settings.sound);
 activate('next');assert.equal(menu,'earlyNight');activate('sleepEarly');run(20);assert.equal(s.flow.kind,'dusk');assert(currentScore.src.buffer.rate===24000);
 const firstOwl=currentScore.src;
 activate('masterAudio');assert(firstOwl.stopped);assert(!currentScore);
 assert.equal($('masterAudio').textContent,'音 OFF');
 activate('masterAudio');assert(currentScore);assert.equal(currentScore.src.offset,s.flow.t);
 const owl=currentScore.src;
 const bellEnd=2.66*cueRate,hootAt=Math.round(owlStart*cueRate);
 assert.equal(hootAt-bellEnd,.2*cueRate);
 assert(owl.buffer.data.slice(bellEnd,hootAt).every(v=>v===0));
 assert(owl.buffer.data.slice(hootAt,hootAt+.17*cueRate).some(v=>Math.abs(v)>.08));
 assert.equal(flowCaption({kind:'dusk',t:2.85}),'');
 assert.match(flowCaption({kind:'dusk',t:2.86}),/ホッ/);
 assert.equal(flowCaption({kind:'dusk',t:4.79}),'');
 assert.equal(owl.buffer.data.length,122613);
 assert(owl.buffer.data.slice(hootAt+46293).every(v=>v===0));
 pause();assert(owl.stopped);readResume();run(2);
 assert(currentScore.src.offset>.8);run(97);
 assert.equal(s.flow.kind,'dawn');assert(currentScore.src!==owl);run(93);assert(!currentScore);assert(!s.flow);
 activate('food');run(41);assert.equal(currentScore.flow.kind,'focus');run(50);
 activate('serve');run(15);assert.equal(currentScore.flow.kind,'pour');run(105);assert(!currentScore);
 assert.equal(s.meal,'eat');assert(chewing);
 const firstCrunch=chewing.src;assert.equal(firstCrunch.buffer.rate,24000);
 assert(firstCrunch.buffer.data.some(x=>Math.abs(x)>.05));
 tap();run(9);assert.equal(s.life.phase,'peek');assert(!chewing);run(22);assert(chewing);
 const atBowl=voices.length;activate('desk');run(24);
 assert.equal(s.meal,'watch');assert(!chewing);
 const whileWatching=voices.length;run(16);assert.equal(voices.length,whileWatching);
 activate('food');run(46);assert.equal(s.meal,'eat');assert(voices.length>atBowl);
 const bite=chewing.src;pause();assert(bite.stopped);assert(!chewing);
 readResume();run(23);assert(chewing);assert.notEqual(chewing.src,bite);
 activate('menu');activate('sound');assert(!settings.sound);activate('back');
 const muted=voices.length;run(45);assert.equal(voices.length,muted);assert(!chewing);
 activate('menu');activate('sound');activate('back');run(25);assert(chewing);
 run(260);assert.equal(s.meal,'done');assert(!chewing);
 console.log('Crunch starts with bites, stops on watching, pause, mute and completion OK');
 console.log('Dusk, dawn, muted cues, food, back, interruptions and sound resume OK');
 assert.equal(s.prior,'');activate('day');
 if(popup.innerHTML.includes('data-act="holiday-review"'))activate('holiday-review');
 assert.match(popup.innerHTML,/2日目　今日のまとめ/);assert.doesNotMatch(popup.innerHTML,/昨日|食事を見送った/);activate('exit');
 const home=s,write=localStorage.setItem,priorHome=localStorage.getItem(key);
 activate('menu');localStorage.setItem=()=>{throw Error('full')};activate('saveTitle');
 assert.equal(menu,'saveError');assert.equal(s,home);assert.equal(localStorage.getItem(key),priorHome);
 localStorage.setItem=write;activate('back');activate('menu');activate('saveTitle');
 assert.equal(menu,'title');const beforeMeeting=localStorage.getItem(key);
 assert.equal(JSON.parse(beforeMeeting).revision,s.revision);run(70);
 {
  const before=JSON.stringify(s),hint={lastElementChild:{}},logo={},canvas={parentElement:{style:{}},getContext:()=>g};
  popup.querySelector=id=>({'#welcomeArt':canvas,'.demoHint':hint,'.homeLogo':logo})[id];
  const samples=[[6,''],[9,'床をトン'],[13,'器をトン'],[15,'大きな器'],[20,'猫をトントン'],[24,'頭から背中'],[29,'猫じゃらし'],[34,'']];
  for(const [t,text] of samples){
   drawWelcome(welcomeAt+t*1000);
   assert.equal(logo.hidden,!!text);assert.equal(hint.hidden,!text);
   if(text)assert(hint.lastElementChild.textContent.startsWith(text));
  }
  assert.equal(demoCycle,34);
  for(let round=0;round<3;round++){
   for(const t of [10.9,16.4,20.25,20.5,22.9,24.6,26.25,29,31.8]){
    const at=demoCycle*round+t;
    assert.equal(demoFrame(at).round,round);
    drawWelcome(welcomeAt+at*1000);
   }
  }
  window.matchMedia=()=>({matches:true});drawWelcome(welcomeAt+9000);assert(hint.hidden);
  delete window.matchMedia;delete popup.querySelector;
  playOpening(true);assert(!openingSource&&!openingPending);
  assert.equal(JSON.stringify(s),before);
  console.log('Opening jingle once, mute, idle demo, reduced motion and title isolation OK');
 }
 assert.equal(localStorage.getItem(key),beforeMeeting);
 for(const age of ['kitten','young','adult']){
  activate('lab');activate('compareHome');assert.equal(menu,'compare');
  $('housePick').onchange({target:{value:'garden'}});
  $('agePick').onchange({target:{value:age}});activate('tryHome');
  assert(trial);assert.equal(lifeSize(s),growth[age].size);run(3);
  activate('retry');assert.equal(s.previewAge,age);assert.equal(s.residence,'garden');activate('exit');
  assert.equal(s,home);assert.equal(localStorage.getItem(key),beforeMeeting);
 }
 assert(growth.kitten.size<growth.young.size&&growth.young.size<growth.adult.size);
 assert.equal(menu,'title');assert(!popup.innerHTML.includes('data-act="meet"'));
 activate('menu');assert(!popup.innerHTML.includes('data-act="meet"'));
 activate('prefs-display');assert.match(popup.innerHTML,/今の猫の毛柄を変更/);activate('coatPicker');assert.equal(menu,'coatPicker');
 activate('coat-snow');activate('menu');assert.equal(localStorage.getItem(key),beforeMeeting);
 activate('back');activate('lab');activate('lab-start');activate('lab-meet');activate('choose-shelf');$('catname').value='よる';activate('begin');
 assert(trial);assert.equal(s.coatId,'tuxedo');assert.equal(s.name,'よる');
 activate('retry');assert.equal(s.coatId,'tuxedo');run(100);activate('menu');
 assert($('suspend').hidden);activate('suspend');assert.equal(menu,'menu');
 assert(!popup.innerHTML.includes('data-act="saveTitle"'));activate('saveTitle');assert(trial);activate('exit');
 assert.equal(menu,'title');assert.equal(s,home);assert.equal(localStorage.getItem(key),beforeMeeting);
 activate('continue');hud();assert(!$('suspend').hidden);
 const beforePause=localStorage.getItem(key);
 localStorage.setItem=()=>{};activate('suspend');
 assert.equal(menu,'saveError');assert(!popup.innerHTML.includes('閉じて大丈夫'));
 assert.equal(localStorage.getItem(key),beforePause);
 localStorage.setItem=write;activate('suspend');
 assert.equal(menu,'suspended');assert.match(popup.innerHTML,/saveComplete/);assert.match(popup.innerHTML,/このまま閉じて大丈夫/);
 const snapshot=localStorage.getItem(key);
 assert.deepEqual(JSON.parse(snapshot),JSON.parse(JSON.stringify(s)));
 run(40);assert.equal(localStorage.getItem(key),snapshot);assert.equal(s.clock,JSON.parse(snapshot).clock);
 activate('back');assert(!popup.open);
 activate('menu');activate('suspend');assert.equal(menu,'suspended');
 activate('savedTitle');assert.equal(menu,'title');activate('continue');
 {
  const saved=s;
  s=fresh('みけ');chooseStart(s,'2026-11-03');s.revision=saved.revision;witness(s,'stare');
  roomPhase(s.life,'floorSlide');s.life.time=.4;
  viewEntry(0);playEntry(now);assert(viewing);pause();
  assert.equal(menu,'resume');assert(!viewing);assert.equal(s.life.phase,'floorSlide');
  const stored=JSON.parse(localStorage.getItem(key));assert.equal(stored.life.time,.4);
  readResume();assert.equal(s.life.time,.4);
  run(2);assert(s.life.time>.4);assert($('albumToast').innerHTML);
  saved.revision=s.revision;s=saved;
 }
 {
  const saved=s;
  s=fresh();s.revision=saved.revision;
  until=0;close();hud();
  assert.equal($('bonusToast').hidden,false);
  assert.match($('bonusToast').innerHTML,/あとから「住まい」/);
  const beforeDesk=s.work;
  s.work={phase:'shift',desk:{office:true}};
  bonusToast(now);assert($('bonusToast').hidden&&!activeBonus);
  bonusToast(now+13000);assert(!shownBonuses.get(s).has('welcome'));
  s.work=beforeDesk;hud();assert(!$('bonusToast').hidden);
  activate('bonus-later');hud();assert($('bonusToast').hidden);
  assert.deepEqual(pendingBonuses(s),['welcome']);
  s.budget={...wallet(s),offer:1};hud();assert($('transferToast').hidden);
  advance(now+=3100);hud();
  assert(!$('transferToast').hidden&&$('bonusToast').hidden);
  assert.match($('panel').innerHTML,/transferPending/);
  advance(now+=7000);hud();assert($('transferToast').hidden);
  assert.match(roomActions(),/transferPending/);
  activate('estate-menu');activate('estate-transfer');activate('estate-menu');activate('back');hud();
  assert($('transferToast').hidden&&wallet(s).offer===1);
  assert.match(roomActions(),/transferPending/);
  s.budget.offer=2;hud();assert(!$('transferToast').hidden);
  declineTransfer(s);hud();assert($('transferToast').hidden);
  assert.doesNotMatch(roomActions(),/transferPending/);
  delete s.budget;
  activate('estate-menu');assert.match(popup.innerHTML,/bonus-pick-welcome/);
  activate('goods-shop');assert.match(popup.innerHTML,/お祝いで無料/);
  activate('goods-view-small');assert.match(popup.innerHTML,/コインは減りません/);
  activate('goods-cancel');assert(!s.goods);
  activate('bonus-pick-welcome');activate('goods-view-mat');
  const priorSettings=settings;
  settings={sound:false,effects:false,bgm:false,audioDefault:1};
  const before=localStorage.getItem(key);
  localStorage.setItem=()=>{throw new Error('storage full')};
  try{activate('goods-commit')}finally{localStorage.setItem=write}
  assert.equal(menu,'goodsError');assert(!s.goods);assert(!s.claimedBonuses);
  assert(!canListen('goods-gift'));
  assert.equal(localStorage.getItem(key),before);
  close();activate('estate-menu');activate('bonus-pick-welcome');
  activate('goods-view-mat');activate('goods-commit');
  assert($('panel').inert);
  assert.equal(panelReadyAt,performance.now()+panelGuardMs);
  assert.deepEqual(s.claimedBonuses,['welcome']);assert.equal(wallet(s).coins,16);
  assert(canListen('goods-gift'));
  settings.heard=['race-B'];
  restoreSongs(JSON.parse(localStorage.getItem(key)));
  assert(canListen('goods-gift')&&canListen('welcome')&&canListen('race-B'));
  assert(!canListen('goods-shop')&&!canListen('race-A'));
  settings=priorSettings;write(config,JSON.stringify(settings));
  assert.equal(JSON.parse(localStorage.getItem(key)).goods.bed,'mat');
  activate('goods-commit');assert.equal(wallet(s).coins,16);assert($('bonusToast').hidden);
  saved.revision=s.revision;s=saved;
  console.log('Gift toast, dismissal, free shop, cancellation, storage failure and receipt OK');
 }
 {
  const prior=settings,v=fresh();
  settings={sound:false,effects:false,bgm:false,heard:['opening']};
  trial='test';unlockSongs('goods-gift');trackSceneSongs(v);
  trackSceneSongs({...v,scene:'jigsaw',jigsaw:{phase:'inspect'}});
  trackSceneSongs({...v,quiz:{phase:'ask'}});trial=null;
  assert.deepEqual(settings.heard,['opening']);
  const old=fresh();
  ensureGuests(old).people[9].history.push({day:1,result:'drop',held:0});
  restoreSongs(old);
  assert(!canListen('guest')&&!canListen('claws')&&!canListen('assembly')&&!canListen('quiz-start'));
  old.guests.people[0].history.push({day:1,result:'apart',held:0});
  old.buildTimes={plane:201};old.catGuides={1:{correct:1,nature:'patient',hearty:false}};
  old.log=[diaryLines.care.trim,diaryLines.play.jigRage].map(line=>'1日目　'+line);
  restoreSongs(old);
  assert(['guest','claws','assembly','complete','rampage','quiz-start','quiz-clock','quiz-correct'].every(canListen));
  assert(!canListen('failure')&&!canListen('quiz-incorrect'));
  settings.heard=['opening'];
  unlockSongs('office','sales','proof');
  const guest=(i,phase)=>trackSceneSongs({...v,scene:'care',visit:{kind:'guest',i,phase}});
  guest(0,'arrive');guest(9,'delivery');assert(!canListen('guest'));
  guest(0,'meet');assert(canListen('guest'));
  const clip=phase=>trackSceneSongs({...v,scene:'clipping',clip:{phase}});
  clip('sofa');assert(!canListen('claws'));clip('ready');assert(canListen('claws'));
  const jig=phase=>trackSceneSongs({...v,scene:'jigsaw',jigsaw:{phase}});
  jig('countdown');assert(!canListen('assembly'));
  jig('watch');assert(canListen('assembly')&&!canListen('complete')&&!canListen('rampage'));
  jig('rage');assert(canListen('rampage')&&!canListen('failure'));
  jig('lost');assert(canListen('failure')&&!canListen('complete'));
  jig('inspect');assert(canListen('complete'));
  const quiz=(phase,pick=-1)=>trackSceneSongs({...v,scene:'room',quiz:{phase,pick,options:['one','two','three'],answer:'two'}});
  quiz('clue');assert(!canListen('quiz-start')&&!canListen('quiz-clock'));
  quiz('ask');assert(canListen('quiz-start')&&canListen('quiz-clock'));
  quiz('reveal',1);assert(!canListen('quiz-correct')&&!canListen('quiz-incorrect'));
  quiz('result',1);assert(canListen('quiz-correct')&&!canListen('quiz-incorrect'));
  quiz('result',0);assert(canListen('quiz-incorrect'));
  v.claimedBonuses=['welcome'];v.log=['1日目　4コインでねこ座布団を置いた。'];
  v.diary.jobs=Array.from({length:20},(_,i)=>(i+1)+'food');
  restoreSongs(v);
  assert(canListen('promotion')&&canListen('goods-shop'));
  for(const scene of ['toy','sniff','room']){v.scene=scene;trackSceneSongs(v)}
  v.life.phase='underSofa';trackSceneSongs(v);
  for(const track of ['step','classic']){
   v.thrill={track};trackSceneSongs(v);
   if(track==='step')assert(canListen('Smooth-Steps')&&!canListen('thriller'));
  }
  delete v.thrill;v.scene='kitchen';
  for(const track of ['A','B']){
   v.kitchen={run:{track}};trackSceneSongs(v);
   if(track==='A')assert(canListen('race-A')&&!canListen('race-B'));
  }
  v.scene='match';
  for(const a of [newMatch(),newMole(),newReceive()]){
   v.match=a;trackSceneSongs(v);assert(!canListen(matchSong(a)));
   a.phase=a.receive?'rally':a.mole?'watchHoles':'intro';trackSceneSongs(v);
  }
  assert(!canListen('win')&&!canListen('lose'));
  v.match.phase='result';Object.assign(v.match.receive,{points:3,catPoints:2});
  trackSceneSongs(v);assert(canListen('win')&&!canListen('lose'));
  v.match={...newMole(),phase:'end',cat:3};trackSceneSongs(v);
  unlockSongs('otetsuki');
  assert.deepEqual(JSON.parse(localStorage.getItem(config)).heard.sort(),[...songKeys].sort());
  settings=prior;write(config,JSON.stringify(settings));
  console.log('All '+songKeys.length+' songs while muted, legacy receipts, random variants and trial isolation OK');
 }
 const newer={...s,revision:s.revision+1};write(key,JSON.stringify(newer));
 activate('suspend');assert.equal(menu,'saveError');assert(blocked);
 assert.equal(localStorage.getItem(key),JSON.stringify(newer));assert(!popup.innerHTML.includes('もう一度保存'));
 console.log('Manual suspension, readback failure, pause, return, title and conflict OK');
 assert.equal(s.prior,'called');console.log('HTML: UI, resume, two days, scratch, import OK');
}.toString()+')()',env));
