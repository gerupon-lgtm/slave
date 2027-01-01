'use strict';
// World-space reach and drawing use the same growth scale.
const growth={
 kitten:{label:'子猫',size:.81,pace:1.27,speed:.87,nap:.31},
 young:{label:'若猫',size:.91,pace:1.12,speed:1.12,nap:.13},
 adult:{label:'成猫',size:1,pace:1,speed:1,nap:.2}
};
const ageOf=v=>v.previewAge??v.adoption?.stage;
const buildOf=v=>growth[ageOf(v)]??growth.adult;
function lifeSize(v){return buildOf(v).size}
const youngMorning=7,adultMorning=30;
const comesOfAge=a=>Math.max(adultMorning,a.youngDay+7);
// One draw at adoption. A cat that likes company may still dislike being held.
function initialTraits(sex,random=Math.random){
 const draw=()=>20+Math.floor(random()*61);
 const bias=sex==='male'?5:sex==='female'?-5:0;
 return {company:draw()+bias,play:draw()-bias,touch:draw()};
}
function traitValue(s,key){
 const a=s.adoption;
 return clamp((a?.traits?.[key]??50)+(a?.experience?.[key]??0),0,100);
}
function validTraits(a){
 if(a.traits===undefined&&a.experience===undefined)return true;
 const within=(n,lo,hi)=>Number.isInteger(n)&&lo<=n&&n<=hi;
 return ['company','play','touch'].every(k=>within(a.traits?.[k],0,100)&&
   (k==='touch'?within(a.experience?.[k],-24,24):within(a.experience?.[k],0,32)));
}
// Read the completed day's observations once. Absence, replaying a scene
// and repeating the same action cannot add extra days of experience.
function learnFromDay(s){
 const a=s.adoption;
 if(!a||s.previewAge)return;
 const did=kind=>s.diary.jobs.includes(s.day+kind);
 const gentle=did('pet')||did('hold'),company=gentle||did('laprest'),play=did('toy');
 const rough=s.log.includes(s.day+'日目　'+diaryLines.touch.punch);
 if(!company&&!play&&!rough)return;
 // Start older homes without a new roll or retrospective changes.
 a.traits??={company:50,play:50,touch:50};
 const e=a.experience??={company:0,play:0,touch:0};
 e.company=clamp(e.company+(company?4:play?-2:0),0,32);
 e.play=clamp(e.play+(play?4:company?-2:0),0,32);
 e.touch=clamp(e.touch+(gentle?3:0)-(rough?5:0),-24,24);
}
function validGrowth(a,day){
 if(a.stage==='kitten')return a.youngDay===undefined&&a.habit===undefined;
 if(!Number.isSafeInteger(a.youngDay)||a.youngDay<youngMorning||a.youngDay>day||
    !['play','company',''].includes(a.habit))return false;
 return a.stage===(day>=comesOfAge(a)?'adult':'young');
}
// The stored transition date lets a long-running v0.58 home experience youth.
function growOvernight(s){
 const a=s.adoption;
 if(!a||s.previewAge)return;
 if(a.stage==='kitten'&&s.day>=youngMorning){
  let play=0,company=0;
  for(const job of s.diary.jobs){
   const kind=jobKind(job);
   if(kind==='toy')play++;
   if(['pet','laprest','hold'].includes(kind))company++;
  }
  a.habit=play===company?'':play>company?'play':'company';
  a.stage='young';a.youngDay=s.day;
  note(s,diaryLines.gesture.young);
 }else if(a.stage==='young'&&s.day>=comesOfAge(a)){
  a.stage='adult';note(s,diaryLines.gesture.adult);
 }
}
function birthday(s){
 const a=s.adoption;
 return a&&(a.stage==='young'&&s.day===a.youngDay||a.stage==='adult'&&s.day===comesOfAge(a));
}
function idleChoices(s){
 const l=s.life,age=ageOf(s),a=s.adoption;
 const recent=a?.experience;
 // A new routine can outweigh, but never erase, a kitten's old habit.
 const lead=recent?recent.company-recent.play:0;
 const habit=lead>=12?'company':lead<=-12?'play':a?.habit;
 const choices=['zoom','rub'];
 if(age==='kitten'||habit==='company')choices.push('rub');
 if(age==='young')choices.push('zoom');
 if(!s.sleepy&&!l.cooldown){
  choices.push('fetch');
  if(age==='young'||habit==='play')choices.push('fetch');
 }
 if(s.meal==='done')choices.push('wash');
 return choices.filter(a=>a!==l.previous);
}
function pickIdle(s,choices,roll=Math.random()){
 const weights=choices.map(act=>act==='rub'?25+1.5*traitValue(s,'company'):
                              act==='fetch'?25+1.5*traitValue(s,'play'):100);
 let ticket=roll*weights.reduce((sum,w)=>sum+w,0);
 for(let i=0;i<choices.length;i++)if((ticket-=weights[i])<0)return choices[i];
 return choices.at(-1);
}
const outcomes = ['early','called','stayed','selfReturn'];
const records = {
 early:'呼ばれる前に戻ると、また食べ始めた。',
 called:'にゃーと呼ばれた。一緒に器に戻ると食べ始めた。',
 stayed:'そばにいたら、最後までカリカリと食べた。',
 selfReturn:'呼びに来た。待っていると、ひとりで器に戻った。',
 alone:'離れたところで、最後まで食べた。'
};
const bowl={x:88,y:158}, side={x:124,y:163}, desk={x:253,y:286};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function walk(p,to,speed,dt){
 const d=dist(p,to), k=d?Math.min(1,speed*dt/d):1;
 p.x+=(to.x-p.x)*k;p.y+=(to.y-p.y)*k;
 return k===1;
}
// The lower strip controls the grip. Only the tip belongs to the cat's play field.
const wand={length:110,gain:1.38,left:75,right:285,top:266,bottom:333,strip:252};
function tipFor(x,y){
 const gx=clamp(x,wand.left,wand.right),gy=clamp(y,wand.top,wand.bottom);
 const dx=(gx-180)*(wand.gain-1);
 return {x:gx+dx,y:gy-Math.sqrt(wand.length**2-dx**2)};
}
function gripFor(a){
 const x=180+(a.x-180)/wand.gain;
 return {x,y:a.y+Math.sqrt(wand.length**2-(a.x-x)**2)};
}
function toy(){
 const tip=tipFor(107,315);
 return {...tip,wand:1,start:0,phase:'wait',timer:0,target:tip.x,result:'',
  origin:{x:180,y:149},catches:0,misses:0,tugs:0,fun:0,pull:0,effort:0,
  pin:null,right:false};
}
// Keep the phase, timer, aim and outcome when resuming a v0.2 toy scene.
function upgradeToy(a){
 if(a.wand!==1){
  const rebase=(x,y)=>tipFor(180+(x-180)/wand.gain,wand.top+(y-175)/163*(wand.bottom-wand.top));
  const next=rebase(a.x,a.y);
  if(a.land!=null){
   const target=rebase(a.target,a.land);
   a.target=target.x;a.land=target.y;
  }
  Object.assign(a,next,{wand:1});
 }
 if(!a.origin){
  const old={...a};Object.assign(a,toy(),old);
  a.right=a.target>180;
  if(a.phase==='end'){
   a.timer=0;
   if(a.result==='catch'){pinFeather(a);a.right=a.x>180}
   else if(a.result==='miss'){a.misses=1;a.origin=landing(a.target,a.land,a.right);a.phase='miss'}
   else a.phase='sleep';
  }
 }
}
// Times are relative to the gesture, including after pausing or reopening.
// One opportunity per gesture. Trial overrides are tied to a temporary home,
// never serialized in a normal save or copied into a new day.
const flehmenDefaults={food:15,finger:10,groom:5,tray:20};
// Seconds from the instant the cat stops, shared by live play and replay.
// At the tray the first second is still part of the sniff.
const flehmenBeat={still:1.85,raised:2.42,part:2.1,open:2.85,zoom:2.64,enlarged:3.1,
 capture:5.16,relax:5.3,end:5.64};
const flehmenStart=kind=>kind==='tray'?1:0;
const flehmenDuration=kind=>flehmenStart(kind)+flehmenBeat.end;
// Reserve 15 lead-in poses plus the sniff, pause and final still.
const flehmenMax=16+Math.ceil(10*(flehmenStart('tray')+flehmenBeat.capture));
const flehmenTrials=new WeakMap();
// Validation and everyday play share the same preferences in the test build.
// Do not apply a saved test condition to an ordinary home, even after a reload.
function trialConditions(v){
 if(typeof testEdition==='undefined'||!testEdition)return;
 if((typeof trial!=='undefined'&&trial)||(typeof morningPreview==='function'&&morningPreview())||
    (typeof preparingChecks!=='undefined'&&preparingChecks.has(v)))return settings;
}
function responseRate(value,fallback){
 return Number.isInteger(value)&&value>=0&&value<=100?value:fallback;
}
function flehmenRate(kind,v){
 return responseRate(trialConditions(v)?.flehmen?.[kind],flehmenDefaults[kind]);
}
function chooseFlehmen(s,kind){
 if(flehmenTrials.has(s))return flehmenTrials.get(s)===kind;
 const rate=flehmenRate(kind,s);
 return rate===100||!!rate&&!s.diary.flehmenWait&&Math.random()*100<rate;
}
function groomTime(s){
 if(s.scene==='toy'&&s.toy.phase==='groom')return s.toy.timer;
 if(s.scene==='room'&&!s.chore&&['wash','afterPetWash'].includes(s.life.phase))return s.life.time;
 if(s.scene==='kitchen'&&s.kitchen.phase==='tidy'&&s.kitchen.washed&&!debris(s.kitchen)&&s.kitchen.mode==='room')return s.kitchen.t;
 return -1;
}
function flehmenTime(s,kind){
 const a=s.house?.flehmen;
 return a?.kind===kind?a.t:-1;
}
function startFlehmen(s,kind){
 s.house.flehmen={kind,t:0,scene:s.scene};
 // Keep the lead-in so the album shows the interrupted lick or sniff.
 const d=s.diary,base=kind==='finger'?'nose':kind==='groom'?s.scene:'';
 d.reel=d.reel.slice(-15).filter(f=>f[0]===base||f[0]==='flehmen'&&f[1]===kind&&f[2]<0&&f[3][0]===s.scene);
 d.sample=0;
}
function cancelFlehmen(s){
 if(s.house?.flehmen){
  delete s.house.flehmen;
  s.diary.reel=[];s.diary.sample=0;
 }
}
function stillSniffing(s,a){
 if(s.scene!==a.scene)return false;
 if(a.kind==='food')return s.flow?.kind==='pour'&&s.flow.sniffFood;
 if(a.kind==='finger')return s.finger>0;
 if(a.kind==='tray')return s.chore==='scoop'&&s.house.bits>0;
 return !s.flow&&groomTime(s)>=1.5;
}
// Pause only the gesture clock. Menu pause and resume use the same saved
// time as the rest of the game. Withdrawing a finger or cleaning still works.
function tickFlehmen(s,dt){
 const a=s.house?.flehmen;
 if(!a)return false;
 if(!stillSniffing(s,a)){cancelFlehmen(s);return false}
 const before=a.t,opened=flehmenStart(a.kind)+flehmenBeat.open;
 a.t+=dt;
 if(a.t>=opened&&before<opened){
  s.diary.flehmenWait=60;
  note(s,diaryLines.gesture[a.kind+'Face']);
 }
 recordFlehmen(s,a);
 if(a.t>=flehmenDuration(a.kind)-1e-8){
  if(a.kind==='finger')s.finger=greetingLength-2.96;
  if(a.kind==='food')delete s.flow.sniffFood;
  cancelFlehmen(s);
 }
 return true;
}
const greetingLength=3.6,noseAt=1.7;
function noseTime(s){return greetingLength-s.finger}
function offerFinger(s){
 if(s.scene==='pet'&&(s.finger||petLocked(s.touch)))return false;
 if(s.scene!=='pet')beginPet(s);
 delete s.touch.flehmen;
 s.pet=0;s.finger=greetingLength;
 touchPhase(s.touch,'idle');
 return true;
}
function contentCat(s){
 s.pet=0;touchPhase(s.touch,'content');
 note(s,diaryLines.touch.content);complete(s,'pet');
}
const petCases=['more','nip','bite','wrestle','sudden'];
// Trust survives the night. A feeling lasts across short visits, including
// immediately leaving and re-opening the close-up. None is a visible score.
function contact(trust=.2){
 return {trust,tone:'',until:0,onset:0,rewarded:false};
}
function feeling(s,roll){
 const cross=s.nature==='sensitive' ? .28 : .16;
 const willing=.19+.45*s.contact.trust+(s.nature==='patient' ? .09 : s.nature==='sensitive' ? -.06 : 0);
 return roll<cross?'cross':roll<cross+willing?'open':'quiet';
}
function newFeeling(s,forced=''){
 const f=s.contact;
 if(!forced&&f.tone&&f.until>s.catTime)return;
 f.tone=forced==='quiet'||forced==='cross'?forced:forced?'open':feeling(s,Math.random());
 f.until=s.catTime+(forced?3600:16+Math.random()*14);
 f.onset=forced?0:105+Math.round(70*Math.random());f.rewarded=false;
}
function isPurring(s){
 const c=s.touch,f=s.contact;
 if(s.scene!=='pet'||c.bristle)return false;
 // A nap has its own mood roll. Respect a current waking mood if present.
 if(s.napTouch)return (!f.tone||s.catTime>=f.until||f.tone==='open')&&
  s.napTouch.active&&s.napTouch.pet==='purr'&&s.napTouch.t<1.24;
 return c.phase==='stroke'&&c.timer<.84&&
  f.tone==='open'&&s.catTime<f.until&&c.travel>=f.onset;
}
function newTouch(){
 return {phase:'idle',timer:0,travel:0,requests:0,mood:'',limit:0};
}
function touchPhase(c,phase){
 if(c.phase==='pat'&&phase!=='pat'){delete c.pats;delete c.patTime}
 if(c.phase==='patBite')delete c.biteBow;
 c.phase=phase;c.timer=0;
}
function beginPet(s,forced=''){
 const c=s.touch=newTouch();
 ensureNature(s);
 newFeeling(s,forced);
 const moods={
  patient:['more','more','more','more','nip','sudden'],
  sensitive:['bite','nip','bite','wrestle','sudden','more'],
  playful:['wrestle','wrestle','nip','wrestle','more','sudden']
 };
 c.mood=(forced==='quiet'||forced==='sated')?'more':forced==='cross'?'nip':forced||moods[s.nature][Math.floor(Math.random()*6)];
 // Preserve the dedicated continuous purr test. Ordinary cats have a limit.
 if(forced==='more')c.endless=true;
 const tolerance=.75+traitValue(s,'touch')*.005;
 c.limit=forced?480:(s.nature==='patient'?900:s.nature==='sensitive'?360:540)*(Math.random()*.45+.8)*tolerance;
 s.pet=0;s.finger=0;s.scene='pet';
}
// The album and its exported movie share the timing of the live reactions.
// A real drag skips the lead-in and starts at the instant the cat reacts.
const reverseTiming={first:1.7,interval:3.2,bite:1.45,punch:2.75,release:3.75,rise:.9,fall:1.2,end:7.15};
const reverseLast=reverseTiming.first+3*reverseTiming.interval;
const reverseDuration=reverseLast+reverseTiming.end;
function reversePose(c){
 if(!c.showStrokes)return {level:c.bristle,t:c.timer,active:c.phase==='reverse'};
 const index=Math.min(3,Math.floor(c.timer/reverseTiming.interval));
 return {level:index+1,t:c.timer-reverseTiming.first-index*reverseTiming.interval,active:true};
}
const settleSeconds=5;
function easeBristle(c){
 if(c.bristle===3)c.puff=1;
 if(--c.bristle)c.settle=settleSeconds;
 else{delete c.bristle;delete c.settle}
}
// Count a deliberate pass along the back once, independent of pointer frequency.
function backStroke(s,press,prev,pt){
 const c=s.touch;
 if(s.napTouch||s.finger||petLocked(c))return false;
 // A calming pass belongs to the meter until the finger is lifted.
 if(press.calming)return true;
 if(!prev||!pt||pt.x<123||press.brushed){
  delete press.backStart;
  return false;
 }
 const start=press.backStart??=prev,dx=pt.x-start.x;
 if(Math.abs(pt.y-start.y)>32){press.backStart=pt;return false}
 if(dx>=34){
  press.brushed=true;
  if(!c.bristle)return false;
  press.calming=true;
  easeBristle(c);
  return true;
 }
 if(start.x<210||dx>=0)return !!c.bristle;
 if(dx>-40)return true;
 press.brushed=true;
 if(c.bristle===2)c.puff??=0;
 c.bristle=Math.min(4,(c.bristle||0)+1);
 c.settle=settleSeconds;c.travel=0;s.pet=0;
 touchPhase(c,'reverse');
 note(s,diaryLines.touch.reverse);
 return true;
}
function petLocked(c){
 return ['patBite','reverse','nip','bite','grab','handKick','free','kickDuel','content'].includes(c.phase);
}
// Share the current pose with the hit test, including the slow return to rest.
const patRiseTime=.35,patRestAt=2.65,patHipLift=16;
function patBow(c){
 return smooth(c.patTime,0,patRiseTime)*smooth(patRestAt-c.timer,0,1);
}
// Tap the lower back, just ahead of the tail. Keep the contact rhythm
// separate from stroke distance and the cat's original response to petting.
function patWaist(s,pt){
 const c=s.touch;
 if(s.scene!=='pet'||s.napTouch||s.scent||s.finger||c.bristle||c.puff||petLocked(c))return false;
 // Sweep the original oval upwards so the player can follow the hip or stay put.
 const lift=c.phase==='pat'?patHipLift*patBow(c)*(c.pats===1?.58:1):0;
 const dy=pt.y-clamp(pt.y,204-lift,204);
 if(Math.hypot((pt.x-247)/34,dy/30)>1)return false;
 if(c.phase!=='pat'){
  newFeeling(s);
  c.patTime=0;c.pats=0;s.pet=0;
 }else if(c.timer>patRestAt-1){
  // Mirror the settling curve onto the rise; the count lasts a little longer.
  c.patTime=patRiseTime*Math.max(0,patRestAt-c.timer);
 }
 const base=s.nature==='patient'?8:s.nature==='sensitive'?6:7;
 const mood=s.contact.tone==='open'?1:s.contact.tone==='cross'?-1:0;
 const limit=clamp(base+mood+Math.round((traitValue(s,'touch')-50)/40),5,10);
 touchPhase(c,'pat');
 if(++c.pats>=limit){
  c.biteBow=patBow(c);
  touchPhase(c,'patBite');
  note(s,diaryLines.touch.patBite);
 }else if(c.pats===2)note(s,diaryLines.touch.pat);
 return true;
}
// Only movement over fur counts. A stationary finger, the nose greeting and
// time spent in the background cannot push the cat past its tolerance.
function stroke(s,travel,point){
 if(s.napTouch)return napStroke(s,travel,point);
 const c=s.touch;
 if(!travel||petLocked(c)||s.finger>0)return false;
 workEngaged(s,true);
 if(!c.mood)beginPet(s);
 const a=s.touch;
 const again=a.phase==='ask';
 if(a.phase==='idle')newFeeling(s);
 a.travel+=travel;
 if(s.contact.tone==='cross'){
  s.pet=0;
  if(a.travel<168){
   touchPhase(a,'refuse');
   note(s,diaryLines.touch.pullBack);
  }else{
   a.mood='nip';touchPhase(a,'nip');note(s,diaryLines.touch.nip);
  }
  return true;
 }
 if((a.mood==='sudden'&&again)||(a.mood!=='more'&&a.travel>=a.limit)){
  const gentle=a.mood==='nip';
  touchPhase(a,gentle?'nip':'bite');s.pet=0;
  note(s,gentle?diaryLines.touch.nip:diaryLines.touch.bite);
 }else{
  if(again&&!s.contact.rewarded){
   s.contact.trust=Math.min(1,s.contact.trust+.08);s.contact.rewarded=true;
  }
  if(a.mood==='more'&&!a.endless&&a.travel>=a.limit){
   contentCat(s);return true;
  }
  touchPhase(a,'stroke');s.pet=1;
  if(isPurring(s))note(s,diaryLines.touch.purr);
  note(s,diaryLines.touch.eyes);
 }
 return true;
}
const grabTime=.45;
function tickPet(s,dt){
 if(s.scent)return tickScent(s,dt);
 if(s.napTouch)return tickNap(s,dt);
 const c=s.touch;
 if(s.finger>0){
  const before=noseTime(s);
  s.finger=Math.max(0,s.finger-dt);
  if(before<1.65&&noseTime(s)>=1.65&&chooseFlehmen(s,'finger')){
   s.finger=greetingLength-1.65;c.flehmen=true;
   startFlehmen(s,'finger');return;
  }
  if(before<noseAt&&noseTime(s)>=noseAt)
   note(s,s.contact.tone==='cross'?diaryLines.touch.shy:diaryLines.touch.nose);
  return;
 }
 c.timer+=dt;
 if(c.phase==='pat'||c.phase==='patBite'){
  const happy=c.phase==='pat';
  // The tongue keeps its own rhythm across taps. Resting clears the count.
  if(happy)c.patTime+=dt;
  if(c.timer>=(happy?3:1.8))touchPhase(c,'idle');
  return;
 }
 // Keep the current width when the player changes direction mid-transition.
 if(c.puff!=null){
  const inflate=c.bristle>=3;
  c.puff=clamp(c.puff+(inflate?dt/reverseTiming.rise:-dt/reverseTiming.fall),0,1);
  if(c.puff===0&&!inflate)delete c.puff;
 }
 if(c.phase==='reverse'){
  const finish=c.bristle===4;
  const record=reverseTiming.release;
  if(finish&&c.timer>=record&&c.timer-dt<record){
   note(s,diaryLines.touch.punch);
   witness(s,'sakanade');
  }
  if(finish&&c.timer>=reverseTiming.end){
   s.scene='room';s.touch=newTouch();s.pet=0;s.finger=0;
   s.target=null;s.action='';s.toy=toy();
  }else if(!finish&&c.timer>=1.35)touchPhase(c,'idle');
  return;
 }
 if(c.settle){
  let remaining=c.settle-dt;
  while(c.bristle&&remaining<=1e-9){
   easeBristle(c);
   remaining+=settleSeconds;
  }
  if(c.bristle)c.settle=remaining;
 }
 if(c.phase==='refuse'&&c.timer>1.4){
  c.travel=0;touchPhase(c,'idle');
 }else if(c.phase==='stroke'&&c.timer>.92){
  s.pet=0;
  if(!c.endless&&c.mood!=='sudden'&&c.travel>=c.limit*.7){
   contentCat(s);
  }else if(c.mood==='more'||(c.mood==='sudden'&&c.requests===0)||(c.travel<c.limit*.56&&c.requests===0)){
   c.requests++;touchPhase(c,'ask');
   note(s,diaryLines.touch.rub);
  }else touchPhase(c,'calm');
 }else if(c.phase==='ask'&&c.timer>2.7)touchPhase(c,'calm');
 else if(c.phase==='calm'&&c.timer>1.6){
  c.travel=0;c.requests=0;touchPhase(c,'idle');
 }else if(c.phase==='bite'&&c.timer>.46&&c.mood==='wrestle'){
  c.alternateKick=Math.random()<.5;touchPhase(c,'grab');note(s,diaryLines.touch.grab);
 }else if(c.phase==='grab'&&c.timer>grabTime){
  // Decide once per kick, before a save or pause can interrupt the release.
  if(['empty','done'].includes(s.meal)&&Math.random()<(typeof holidayOdds==='function'?holidayOdds(s,.1):.1))c.challenge=true;
  touchPhase(c,'handKick');note(s,diaryLines.touch.handKick);
 }else if((c.phase==='handKick'&&c.timer>trapEnd-grabTime)||(c.phase==='nip'&&c.timer>.68)||(c.phase==='bite'&&c.timer>.56)){
  touchPhase(c,'free');
 }else if(c.phase==='free'&&c.timer>.63){
  c.travel=0;c.requests=0;touchPhase(c,c.challenge?'kickDuel':'idle');delete c.challenge;
 }else if(c.phase==='kickDuel'&&c.timer>=challengeDuration){
  passDuel(s,true);
 }
}
function upgradeContact(s){
 upgradeDiary(s);pauseHand(s.match);
 s.life??=roomLife();
 s.contact??=contact();
 // Existing visits must finish before another bird can come.
 s.life.birdIn??=s.life.previous==='notice'?laterBird():firstBird();
 if(!s.touch){
  s.touch=newTouch();s.nature='';
  if(s.scene==='pet'&&s.pet>0&&!s.finger){
   s.touch.phase='stroke';s.touch.mood='more';s.touch.limit=480;
  }else s.pet=0;
 }
}
// The cat has its own rhythm while the room is open. Eating, direct contact
// and a call take precedence. A dropped wand stays where it was left.
const rack={x:302,y:182};
// Delay in free room time, independent of the order of the cat's activities.
function firstBird(){
 const roll=Math.random();
 if(roll<.2)return -1;
 return roll<.48?2.3+Math.random()*5.1:12+Math.random()*44;
}
function laterBird(){return 95+Math.random()*85}
function roomLife(){
 return {phase:'rest',time:0,pause:5.4+Math.random()*2.8,birdIn:firstBird(),previous:'',round:0,right:false,
  wand:{...rack},goal:{...bowl},cooldown:0};
}
// Pause on an unfinished step. The album already records phase, time, feet,
// facing and round, so it can play the same paw and response without rerolling.
// Pause duration starts once the toes have cleared the floor.
const pawRaiseTime=.22;
const pawStops=['Walk','Foot','Toy','Blank','Food'];
const pawEnd={Walk:'Step',Food:'Run',Toy:'Away',Blank:'Lower',Foot:'Lower'};
const pawDuration={Punch:.83,Watch:1.75,Lick:1.68,Lower:.56,Step:.36,Run:.36,Away:.7};
const pawPhases=[...pawStops.flatMap(k=>['towardPaw'+k,'heldPaw'+k]),
 ...Object.keys(pawDuration).map(k=>'heldPaw'+k),'pawSteps','pawRun'];
// Fixed choices belong only to isolated event trials.
const pawTrials=new WeakMap();
function startPawPause(s,kind,duration){
 const l=s.life,c=s.cat;
 l.round++;l.pause=pawRaiseTime+duration;l.pawReadyAt=s.catTime+75;
 const sign=c.x<180?1:-1;
 if(kind==='Walk')l.goal={x:c.x+sign*47,y:clamp(c.y,176,262)};
 if(kind==='Food')l.goal={x:(c.x+bowl.x)/2,y:(c.y+bowl.y)/2};
 if(kind==='Foot')l.goal={x:s.p.x+(s.p.x<180?1:-1)*Math.round(34*lifeSize(s)+8),y:s.p.y+3};
 if(kind==='Toy')l.goal={x:l.wand.x+(l.wand.x<180?1:-1)*34,y:l.wand.y+5};
 if(kind==='Blank')l.goal={x:clamp(c.x,119,242),y:clamp(c.y,176,245)};
 roomPhase(l,'towardPaw'+kind);
}
function tryPawPause(s,random=Math.random){
 const l=s.life;
 if(s.target||s.intro||l.round<2||s.catTime<(l.pawReadyAt??0)||random()>=.11)return false;
 const pool=['Walk','Blank','Foot'];
 if(wandAvailable(s)&&!l.cooldown)pool.push('Toy');
 if(s.meal==='empty'&&dist(s.cat,bowl)>105)pool.push('Food');
 startPawPause(s,pool[Math.floor(random()*pool.length)],3+.95*random());
 return true;
}
function pawResponse(s,roll){
 const grumpy=s.contact?.tone==='cross',play=s.nature==='playful';
 const close=Math.abs(s.p.y-s.cat.y)<19&&Math.abs(s.p.x-s.cat.x)<43*lifeSize(s)+6;
 if(close&&roll<(play?.48:grumpy?.38:.18))return 'Punch';
 if(roll<(s.nature==='sensitive'?.65:.53))return 'Lower';
 if(roll<(s.nature==='patient'?.63:.78))return 'Lick';
 return 'Watch';
}
function tickPawPause(s,go){
 const l=s.life,m=l.phase,t=l.time,c=s.cat;
 if(m.startsWith('towardPaw')){
  if(!go(l.goal,88))return;
  const kind=m.slice('towardPaw'.length);
  if(kind==='Foot')l.right=s.p.x>c.x;
  if(kind==='Toy')l.right=l.wand.x>c.x;
  if(kind==='Walk')l.goal={x:l.right?285:75,y:c.y};
  if(kind==='Blank')l.right=s.p.x>c.x;
  roomPhase(l,'heldPaw'+kind);
  return;
 }
 if(m==='pawSteps'||m==='pawRun'){
  const arrived=go(l.goal,m==='pawRun'?171:84);
  if(t>=.48||arrived)witness(s,'pawPause');
  if(arrived)restCat(s,3);
  return;
 }
 const kind=m.slice('heldPaw'.length);
 if(pawStops.includes(kind)){
  // Even an early approach must leave time to see the paw. Check reach
  // at the end so a passing owner can't be punched from across the room.
  if(t<Math.max(l.pause,pawRaiseTime+3))return;
  const near=dist(c,s.p)<43*lifeSize(s)+6&&Math.abs(s.p.y-c.y)<19;
  const trial=pawTrials.get(s);
  pawTrials.delete(s);
  if(near){
   l.right=s.p.x>c.x;
   roomPhase(l,'heldPaw'+(trial||pawResponse(s,Math.random())));
  }else roomPhase(l,'heldPaw'+pawEnd[kind]);
  return;
 }
 if(t<pawDuration[kind])return;
 note(s,diaryLines.gesture.pawPause);
 if(kind==='Step')roomPhase(l,'pawSteps');
 else if(kind==='Run'){l.goal={...bowl};roomPhase(l,'pawRun')}
 else if(kind==='Away'){
  l.right=!l.right;l.goal={x:clamp(c.x+(l.right?84:-84),55,305),y:218};roomPhase(l,'pawSteps');
 }else{witness(s,'pawPause');restCat(s,3)}
}
const activities=[...pawPhases,...extraPhases,...housePhases,'rest','notice','window','chatter','watchSky','fetch','carry','offer',
 'swat','pounce','zoom','dash','stare','rub','settle','wash','legWash','legLook','returnBowl','hop','flee','lookBack','approachKnee','stand','peek',
 'toStroke','toNuzzle','toNip','softStroke','headRub','roomNip','afterPetWash','droop','seekOwner','protest','ankle'];
const touchRoutes={toStroke:'softStroke',toNuzzle:'headRub',toNip:'roomNip'};
const touchNotes={softStroke:'喉は鳴らさず、なでる手に目を細めた。',headRub:'手のひらに、おでこをすりつけてきた。',roomNip:'なでようとした手に、かぷっ。'};
function atSide(p,right,gap=43){
 return {x:p.x+(right?-gap:gap),y:p.y+6};
}
function sideFor(p,c){return p.x<76?false:p.x>284?true:p.x>c.x}
function offended(s){
 Object.assign(s.contact,{tone:'cross',until:s.catTime+12,onset:0,rewarded:false});
}
function roomPhase(l,phase){
 if(phase==='wormTrap')l.alternateKick=Math.random()<.5;
 else delete l.alternateKick;
 delete l.napReply;
 delete l.i2Quiet;delete l.i2Shy;
 delete l.closeAfterCross;
 if(l.retryLap)delete l.retryLap;
 if(l.bowlVisit&&!bowlPhases.includes(phase))delete l.bowlVisit;
 l.phase=phase;l.time=0;
}
function restCat(s,seconds){
 const l=s.life;
 if(!l)return;
 roomPhase(l,'rest');l.pause=seconds;
}
function stopActivity(s){
 cancelFlehmen(s);
 if(s.house){delete s.house.helping;delete s.house.seated;delete s.house.reply}
 const l=s.life;
 if(!l)return;
 if(l.phase==='carry')l.wand=carriedWand(s);
 if(l.phase==='sideJump')s.house.invited=false;
 restCat(s,5.5);
}
function carriedWand(s){
 return {x:s.cat.x+(s.life.right?23:-23),y:s.cat.y-13};
}
// Keep the toy in the room even when a meal or visit prevents picking it up.
function wandOnFloor(s){
 return !!s.life?.wand&&s.life.phase!=='carry';
}
function wandAvailable(s){
 return wandOnFloor(s)&&!s.visit&&['empty','done'].includes(s.meal);
}
// Use the same endpoints for rendering and for taps anywhere along the stick.
function floorWand(s){
 const l=s.life,tip=l.wand,offered=l.phase==='offer';
 const sign=offered?(l.right?-1:1):(tip.x>180?1:-1);
 const tilt=offered ? .13 : .35;
 return {tip,sign,tilt,dx:sign*32*Math.cos(tilt),dy:32*Math.sin(tilt)};
}
function hitsWand(s,pt){
 if(!wandAvailable(s)||(pt.x<75&&pt.y>114&&pt.y<174))return false;
 const {tip,dx,dy}=floorWand(s);
 const k=clamp(((pt.x-tip.x)*dx+(pt.y-tip.y)*dy)/(dx*dx+dy*dy),0,1);
 const distance=dist(pt,{x:tip.x+k*dx,y:tip.y+k*dy});
 return distance<18&&distance<dist(pt,{x:s.cat.x,y:s.cat.y-16})-4;
}
function takeWand(s){
 workEngaged(s,true);
 finishShownStamp(s.diary);
 const l=s.life;
 stopTease(s,'play');
 if(l.phase==='offer'||l.phase==='carry')note(s,diaryLines.play.offer);
 stopActivity(s);l.wand={...rack};l.cooldown=38;
}
function foot(s){
 const p=s.p;
 return {x:p.x+(p.x<180?58:-58),y:clamp(p.y-3,163,282)};
}
// A tap is an invitation. Keep the meal clock intact if the cat only
// looks up. A second tap is handled separately, before any reaction.
function tapCat(s,roll=Math.random()){
 if(s.scene!=='room'||s.flow||s.action)return;
 enterRoom(s);s.greeting=20;s.cue=0;s.afterToy=0;s.holding=0;
 const l=s.life,c=s.cat,p=s.p;
 stopActivity(s);
 l.right=p.x>c.x;
 if(!['empty','done'].includes(s.meal)){
  roomPhase(l,'peek');return;
 }
 const near=dist(c,p)<95;
 // Quiet attention, a forehead push or a nip. Keep knees, jumps and retreats.
 if(roll< (near ? .17 : .12)){
  l.right=p.x<62?false:p.x>298?true:l.right;
  roomPhase(l,'approachKnee');
 }else if(roll<.65){
  l.right=sideFor(p,c);
  const nipAt=s.nature==='sensitive' ? .49 : .56;
  roomPhase(l,roll<.36?'toStroke':roll<nipAt?'toNuzzle':'toNip');
 }else if(roll<.81){
  roomPhase(l,'hop');
 }else{
  // Prefer moving away from the player. At the wall, turn onto the rug.
  const dir=c.x<p.x?-1:1;
  l.goal={x:clamp(c.x+dir*131,45,315),y:c.y<215?266:162};
  if(Math.abs(l.goal.x-c.x)<48)l.goal.x=c.x<180?212:148;
  // Going straight into a close-up after retreating keeps the same reaction.
  offended(s);
  l.right=l.goal.x>c.x;roomPhase(l,'flee');
 }
}
function tickTap(s,dt){
 const l=s.life,c=s.cat,p=s.p,m=l.phase;
 // A parting groom is local to the spot where petting ended. Keep any meal
 // and its remaining time intact until the cat puts its paw down.
 if(m==='afterPetWash'){
  l.time+=dt;
  if(l.time>=3.6)restCat(s,2.5);
  return true;
 }
 if(!touchRoutes[m]&&!touchNotes[m]&&!['hop','flee','lookBack','approachKnee','stand','peek'].includes(m))return false;
 l.time+=dt;
 const t=l.time;
 if(touchRoutes[m]){
  if(p.x<76||p.x>284)l.right=sideFor(p,c);
  if(walk(c,atSide(p,l.right),149,dt))roomPhase(l,touchRoutes[m]);
  else if(t>3.2)restCat(s,2);
 }else if(touchNotes[m]){
  if(dist(c,atSide(p,l.right))>9){restCat(s,2);return true}
  if(t>.32&&t-dt<=.32){
   note(s,touchNotes[m]);
   if(m==='roomNip')offended(s);
   if(m==='softStroke')Object.assign(s.contact,{tone:'quiet',until:s.catTime+10,onset:0,rewarded:false});
   if(m==='headRub')Object.assign(s.contact,{tone:'open',until:s.catTime+10,onset:136,rewarded:false});
  }
  if(t>(m==='roomNip'?1.25:2.15))restCat(s,3);
 }else if(m==='peek'){
  if(t>.92)restCat(s,3);
 }else if(m==='hop'){
  if(t>.18)note(s,diaryLines.gesture.hop);
  if(t>.88)restCat(s,3.1);
 }else if(m==='flee'){
  if(t>.14&&walk(c,l.goal,235,dt)){
   note(s,diaryLines.gesture.flee);
   l.right=p.x>c.x;roomPhase(l,'lookBack');
  }
 }else if(m==='lookBack'){
  l.right=p.x>c.x;if(t>1.45)restCat(s,3.15);
 }else if(m==='approachKnee'){
  if(p.x<62)l.right=false;
  if(p.x>298)l.right=true;
  const knee={x:p.x+(l.right?-32:32),y:p.y+11};
  if(walk(c,knee,142,dt))roomPhase(l,'stand');
  else if(t>3.2)restCat(s,2);
 }else{
  if(Math.abs(c.x+(l.right?32:-32)-p.x)>7||Math.abs(c.y-11-p.y)>7||t>2.05)restCat(s,4);
  else if(t>.43)note(s,diaryLines.gesture.knee);
 }
 return true;
}
function legGroomEnd(phase){return phase==='legLook'?6.65:8}
function living(s,dt){
 const l=s.life,c=s.cat;
 if(!l||!['empty','done'].includes(s.meal)||s.holding>0||s.action)return false;
 const empty=s.meal==='empty';
 if(empty&&((s.day>=2&&s.age<8)||(s.day===1&&s.greeting<2.5)))return false;
 if(l.birdIn>0)l.birdIn=Math.max(0,l.birdIn-dt*(s.budget?.rural?1.5:1));
 l.time+=dt;l.cooldown=Math.max(0,l.cooldown-dt);
 const m=l.phase,t=l.time;
 const go=(goal,speed)=>{
  if(Math.abs(goal.x-c.x)>1)l.right=goal.x>c.x;
  return walk(c,goal,speed*buildOf(s).speed,dt);
 };
 const next=phase=>roomPhase(l,phase);
 function finish(){
  if(empty)next('returnBowl');
  else restCat(s,2.5+Math.random()*4);
 }
 if(pawPhases.includes(m)){tickPawPause(s,go);return true}
 if(m==='rest'){
  const bird=l.birdIn===0&&l.previous!=='notice';
  const delivery=pendingDeliveries(s)[0];
  if(delivery?.elapsed<unpack.ready)return true;
  if(t<l.pause)return false;
  if(s.house.afterPillow&&!s.target&&!s.intro){
   const nextStory=s.house.afterPillow;delete s.house.afterPillow;
   startStory(s,nextStory);return true;
  }
  if(tryGoods(s)||trySofaHide(s))return true;
  const choices=idleChoices(s);
  // Keep an invitation within reach even on a morning without birds.
  const offer=choices.includes('fetch')&&(empty?l.round===1:l.round===0);
  if(!offer&&!bird&&l.round>=2&&!s.house.looked&&(s.house.door==='shut'||s.house.box==='sealed')){
   s.house.looked=true;
   next(s.house.door==='shut'&&(s.house.box!=='sealed'||Math.random()<.5)?'toDoor':'toBox');
   return true;
  }
  if(!offer&&!bird&&!s.target&&!s.intro&&l.previous!=='floor'&&
     (s.residence==='garden'&&l.round===0||l.round>=2&&Math.random()<.28)){
   startFloorEvent(s);return true;
  }
  if(!offer&&!bird&&!s.target&&!s.intro&&l.previous!=='floor'&&l.round>=2&&Math.random()<.38){
   startStory(s,idleStory(s));return true;
  }
  if(!offer&&!bird&&tryPawPause(s))return true;
  if(!offer&&!bird&&tryIdleBowl(s))return true;
  if(!offer&&!bird&&!s.target&&!s.intro&&l.previous!=='wormRoll'&&
     c.x>57&&c.x<303&&c.y>155&&c.y<300&&dist(c,s.p)>60&&Math.random()<.16){
   l.previous='wormRoll';l.round++;next('wormRoll');return true;
  }
  const act=offer?'fetch':bird?'notice':pickIdle(s,choices);
  if(act==='notice')l.birdIn=laterBird();
  l.previous=act;l.round++;
  next(act==='wash'&&Math.random()<.5?'legWash':act);
  l.goal={x:c.x<180?281:82,y:207};
  return true;
 }
 if(m==='notice'){
  l.right=c.x<176;
  if(t>.83)next('window');
 }else if(m==='window'){
  const w=roomWindow(s),x=clamp(161,w.left+26,w.right-28);
  if(aroundWater(c,{x,y:111},go,145))next('chatter');
 }else if(m==='chatter'){
  l.right=t<2.1;
  if(t>.4)note(s,diaryLines.window.chatter);
  if(t>3.5)next('watchSky');
 }else if(m==='watchSky'){
  if(t>2.65)next('droop');
 }else if(m==='droop'){
  if(t>.48)note(s,diaryLines.window.gone);
  if(t>2.15){l.right=sideFor(s.p,c);next('seekOwner')}
 }else if(m==='seekOwner'){
  // Approach at a walk. A moving player may get away from the ambush.
  const right=sideFor(s.p,c);
  if(aroundWater(c,atSide(s.p,right,38),go,109)){
   l.right=right;
   next(s.birdEnding||(Math.random()<.32?'ankle':'protest'));
  }else if(t>4.3)finish();
 }else if(m==='protest'||m==='ankle'){
  const nip=m==='ankle';
  if(dist(c,atSide(s.p,l.right,38))>10){finish();return true}
  const impact=nip ? .32 : .44;
  if(t>impact&&t-dt<=impact){
   note(s,nip?diaryLines.window.ankle:diaryLines.window.protest);
   if(nip)offended(s);
  }
  if(t>(nip?1.55:3.1))finish();
 }else if(m==='fetch'){
  const sign=l.wand.x>180?-1:1;
  if(go({x:l.wand.x+sign*23,y:l.wand.y+13},108)){
   l.right=s.p.x>c.x;next('carry');
  }
 }else if(m==='carry'){
  const f=foot(s);
  if(go(f,150)){
   l.right=s.p.x>c.x;
   l.wand={x:clamp(c.x+(l.right?29:-29),55,305),y:clamp(c.y+9,182,282)};
   note(s,diaryLines.play.fetch);
   next('offer');
  }
 }else if(m==='offer'){
  l.right=l.wand.x>c.x;
  if(t>5.4){
   l.goal={x:l.wand.x<180?254:107,y:232};next('swat');
  }
 }else if(m==='swat'){
  l.right=l.goal.x>c.x;
  if(t>.3&&walk(l.wand,l.goal,302,dt)&&t>=.3+shortWiggle)next('pounce');
 }else if(m==='pounce'){
  if(go({x:l.wand.x+(l.right?-19:19),y:l.wand.y+1},239)){
   note(s,diaryLines.play.solo);
   l.cooldown=28;next('wash');
  }
 }else if(m==='zoom'||m==='dash'){
  if(go(l.goal,m==='zoom'?199:252)){
   if(m==='zoom'){l.goal={x:l.goal.x>180?116:264,y:256};next('dash')}
   else next('stare');
  }
 }else if(m==='stare'){
  if(t>.52)note(s,diaryLines.gesture.stare);
  if(t>3.95)finish();
 }else if(m==='rub'){
  if(go(foot(s),98)||t>5){l.right=s.p.x>c.x;next('settle')}
 }else if(m==='settle'){
  if(t<1.1)go({x:s.p.x+(l.right?-28:28),y:clamp(s.p.y+4,154,296)},49);
  if(t>1&&dist(c,s.p)<42)note(s,diaryLines.gesture.approach);
  if(t>(ageOf(s)==='adult'?6:4.1)||dist(c,s.p)>88)finish();
 }else if(m==='legWash'||m==='legLook'){
  if(t>legGroomEnd(m))finish();
 }else if(m==='wash'){
  if(t>3.1)finish();
 }else if(m==='returnBowl'&&go(bowl,90)){
  restCat(s,3.1+Math.random()*2.7);
 }
 return true;
}
function fresh(name='もなか',prior='',range='near',gaze='either',sleepy=false){
 return {schema:1,coatId:defaultCoat,name,prior,range,gaze,sleepy,day:prior?2:1,scene:'room',
  house:furnishings(),diary:newDiary(prior?2:1),life:roomLife(),contact:contact(),intro:false,afterToy:0,greeting:20,p:{...desk},cat:{...bowl},target:null,action:'',look:true,near:false,
  meal:'empty',remaining:13,wait:0,outcome:'',called:false,away:false,solo:false,
  age:0,cue:0,visiting:false,played:false,nature:'',touch:newTouch(),pet:0,finger:0,catTime:0,holding:0,
  toy:toy(),log:[],clock:7*3600,lead:0,deferred:0,saved:0,revision:0};
}
// Only a new playthrough gets the walk-up. Skip and replay never change the saved home.
function firstMorning(name){
 const v=fresh(name);
 v.intro=true;v.life.pause=2.6+Math.random()*3.4;v.cat={x:88,y:221};
 return v;
}
const kittens={
 lace:{coat:'monaka',place:'靴ひものそば',suggestion:{female:'もなか',male:'きなこ'}},
 yarn:{coat:'silver',place:'毛糸のそば',suggestion:{female:'すず',male:'そら'}},
 shelf:{coat:'tuxedo',place:'棚の下',suggestion:{female:'おはぎ',male:'ごま'}}
};
// Every kitten has equal odds. Each meeting includes both sexes.
const litters=[
 {lace:'female',yarn:'male',shelf:'female'},
 {lace:'male',yarn:'female',shelf:'male'},
 {lace:'female',yarn:'female',shelf:'male'},
 {lace:'male',yarn:'male',shelf:'female'},
 {lace:'female',yarn:'male',shelf:'male'},
 {lace:'male',yarn:'female',shelf:'female'}
];
function drawLitterIndex(random=Math.random){return Math.floor(random()*litters.length)}
// gender refers to the player in existing saves. Never infer a cat's sex
// from a name or a coat, which can change after adoption.
function catSexLabel(sex){
 return sex==='female'?'女の子':sex==='male'?'男の子':'';
}
function ensureNature(s){
 if(!s.nature)s.nature=['patient','sensitive','playful'][Math.floor(Math.random()*3)];
}
function adoptKitten(name,id,gender,catSex=litters[drawLitterIndex()][id]){
 const v=firstMorning(name);
 ensureNature(v);
 v.hearty=Math.random()<1/3;
 v.coatId=kittens[id].coat;
 v.catId=1;ensureGuests(v);
 v.adoption={id,gender,catSex,stage:'kitten',traits:initialTraits(catSex),experience:{company:0,play:0,touch:0}};
 v.residence='studio';
 return v;
}
function enterRoom(s){
 if(!s.intro)return;
 s.intro=false;s.greeting=0;
}
// The save format uses the original sentences. Keep each observation and
// its topic together, so old and new diaries share the same index.
const scentResponses={
 pads:['すぅ……','下僕「香ばしい……」','肉球の匂いを堪能した。'],
 tuck:['すっ','下僕「あとちょっとだったのに」','鼻を近づけたら前足をしまわれた。'],
 push:['むぎゅ','下僕「もう少し押して……」','肉球で鼻を押し返された。'],
 claw:['チクッ！','下僕「爪、刺さってる……♥」','鼻に爪を立てられた。下僕は幸せ。'],
 sniffBack:['すん、すん','下僕「そっちも気になる？」','鼻先を嗅いだら嗅ぎ返された。'],
 turn:['ぷいっ','下僕「そ、そんな……」','鼻が触れる直前に、横を向かれた。'],
 chomp:['ガブッ！','下僕「鼻は痛い……けど幸せ」','鼻を噛まれた。下僕は幸せ。'],
 slap:['ぺしっ！','下僕「ご褒美です」','しつこく嗅いで猫パンチをもらった。']
};
const diaryLines={
 // A stable sentence per invitation lets note() keep just one per game day.
 whim:{
  quiz:'「何がしたいの？」と考えているうちに、もう目が合わない。',
  rollBall:'足もとに転がってきたボール。拾おうとしたら、もう猫のもの。',
  karuta:'絵札を１枚出したところで、今日のカルタはおしまい。',
  moveMole:'荷解きを手伝ってくれたのは、前足１本、ほんの一瞬。',
  boxMole:'箱の穴から前足が出た。指を出したら、もういない。',
  sofaMole:'ソファの下のネズミ。ふたりで見つめただけで終わった。',
  bedMole:'布団がもぞもぞ。つま先を引っ込めたら、ぴたりとやんだ。',
  wandMole:'じゃらしを握り直したら、もういつもの遊びに戻っていた。',
  gateDuel:'足首を押さえた小さな関所。通行料を決める前に閉まった。',
  againDuel:'横っ跳びで「もう一戦！」。次に持ってきたのはじゃらしだった。',
  chaseDuel:'追いついたとたん、追いかけっこのルールが変わったらしい。',
  kickDuel:'ケリケリのあと、前足を構えたまま……やっぱりやめた。'
 },
 food:{
  ...records,
  serve:'器にご飯を出した。',
  extra:'まだ残っている器に、カリカリを足した。',
  second:'食べ終わったあと、もう一度カリカリを入れた。',
  left:'食事はおしまい。足した分が残った。',
  meet:'ご飯の前に、こちらへ迎えに来た。',
  glance:'器の前から、一度だけ振り返った。',
  gaze:'器のそばで、こちらをじっと見ていた。',
  away:'離れると、食べるのをやめた。',
  wait:'顔を上げて、器の前で待っていた。',
  call:'足元まで来て、にゃーと鳴いた。',
  near:'近づくと、ぴたりと止まった。',
  look:'目を向けると止まった。',
  avert:'よそを向くと止まった。',
  far:'離れると食べ始めた。',
  watching:'見ていると食べ始めた。',
  aside:'目をそらすと食べ始めた。',
  empty:'器が空になった。',
  water:'器をすすいで、新しい水を入れた。',
 },
 touch:{
  pat:'腰をトントンしたら、うつろな目で空中をペロペロ。',
  patBite:'腰をトントンしすぎた。空気をなめていた口で、ガブッ。',
  punch:'しっぽを膨らませ、ガブッときてから猫パンチ。',
  reverse:'毛並みに逆らったら、指をかぷっとされた。',
  snack_eat:'手のひらのおやつをひと粒。ぺろり。',snack_refuse:'おやつに顔を背けた。今日はしまっておこう。',
  vine_roll:'またたびの隣で、くねくねと寝返り。',vine_sniff:'またたびをひと嗅ぎして満足した。',vine_pass:'またたびの横を素通りした。',
  quilt_sleep:'布団をめくったら、すきまですやすや。',digAgain:'布団から出たと思ったら、また掘り始めた。',
  ...touchNotes,
  ...Object.fromEntries(Object.entries(scentResponses).map(([k,v])=>['scent_'+k,v[2]])),
  content:'なでていると、満足そうに目を閉じた。',
  pullBack:'手を近づけると、すっと身を引いた。',
  nip:'指先を、かぷっと甘噛みした。',
  napLeave:'撫ですぎたら、黙ってボウルから出ていった。',
  still:'猫吸いの間も、丸くなったまま眠っていた。',
  ear:'顔を寄せたら、耳だけぴくぴく。',
  tail:'猫吸いをしたら、しっぽだけが抗議していた。',
  push:'顔を寄せると、前足でそっと押し返された。',
  swat:'ボウルで寝ていた猫から、寝起きの一発。',
  bite:'いきなり手にガブッ。',
  purr:'喉が小さく鳴りだした。',
  eyes:'なでると目を細めた。',
  shy:'匂いをかいで、少し離れた。',
  nose:'鼻が、指先にちょんと触れた。',
  rub:'手を止めると、頭をぐいっと押しつけてきた。',
  grab:'手を両前足で抱え込んだ。',
  handKick:'下僕の手に、後ろ足でケリケリ。',
  zen:'顔を寄せても、遠くを見たまま。下僕は大満足。',
  bliss:'あごを預けてくれた。ふわっと、おひさまの匂い。',
  escape:'顔を寄せると、ひらりと逃げた。',
  duck:'手を伸ばすと、腕の下をすり抜けた。',
  belly:'腕の中で、ごろんとおなかを見せてくれた。',
  resist:'前足で胸を押されたので、そっと下ろした。',
  slipOut:'抱き上げたはずなのに、腕の中からするり。',
  cuddle:'抱き上げると、腕に体を預けてきた。',
  legLook:'名前を呼んだら、後ろ足を上げたまま真顔でこっちを見た。',
  wash:'そっと手を引くと、その場で毛づくろいを始めた。',
 },
 play:{
  cartonIn:'屋根を載せる前に、段ボールハウスに入居された。',
  cartonBuilt:'住人を中に入れたまま、段ボールハウスに表札を付けた。',
  cartonTheft:'段ボールハウスの部品をくわえていかれた。',
  cartonChase:'紙を追って飛び出した猫が、作りかけの段ボールハウスを壊した。',
  planePaper:'飛行機の説明書を広げたら、猫が座った。',
  planeBuilt:'猫の検品を受けて、飛行機のプラモデルが完成した。',
  planeTheft:'猫が飛行機の部品をくわえていった。',
  planeRage:'猫が暴れて飛行機がばらばらになった。',
  cartonRage:'猫が大暴れして段ボールをばらばらにした。',
  towerGift:'お迎え祝いにキャットタワー（小）を選んだ。',
  towerBuilt:'キャットタワー（小）を組み立てた。',
  towerTheft:'タワーの部品をくわえていかれた。',
  towerRage:'猫が大暴れしてタワーの部品が散らばった。',
  jigsaw:'猫の隣でジグソーパズルを完成させた。',
  jigTheft:'ジグソーパズルのピースをくわえていかれた。',
  jigRage:'取り返したピースを手に、散らばったパズルを見つめた。',
  karutaFound:'ソファの下から、猫がカルタの絵札を引っぱり出した。',
  karutaWin:'カルタで先に札を取った。悔しそうな前足が札をかきまぜた。',
  karutaCat:'カルタは猫の勝ち。札の上で得意げな顔。',
  moleSleep:'「下僕、そこ！」で穴をぜんぶふさいでお昼寝。猫の勝ち！',
  moleWin:'「下僕、そこ！」でネズミを３回先取りした。',
  moleCat:'「下僕、そこ！」は猫の勝ち。前足にはかなわない。',
  ballWin:'返球を３回キャッチ！　猫はボールを見つめている。',
  ballCat:'バウンドキャッチボールは猫の勝ち。前足が速い。',
  ballAway:'ボールを置いて、猫はすたすた。勝負はおあずけ。',
  offer:'持ってきた猫じゃらしで、一緒に遊んだ。',
  fetch:'猫じゃらしをくわえてきて、足元に置いた。',
  solo:'自分で弾いた羽に、自分で飛びついた。',
  leave:'羽を残して、すたすたと行ってしまった。',
  groom:'急に羽を離して、毛づくろいを始めた。',
  ear:'耳だけが、ぴくっと動いた。',
  catch:'羽を両手で押さえた。',
  recatch:'抜けた羽に、また飛びついた。',
  miss:'飛びついた先に、もう羽はなかった。',
  kick:'両腕で抱き込んで、後ろ足でケリケリ。',
  slip:'引っ張ると、するっと抜けた。',
  block:'行く先に回り込んだ。一瞬、目が合った。',
  detour:'脇をすり抜けて、もう一度逃げた。',
  again:'片づけたのに、また誘いに来た。',
  circle:'逃げる先へ走った。',
 },
 rest:{
  idleNap:'バリバリボウルにすっぽり収まって、ひと眠り。',
  bowlSleep:'爪をといだその場所で、くるりと丸くなって眠った。',
  seat:'ベッドのふちに腰をおろした。',
  away:'戻ると、膝が軽くなっていた。',
  lap:'膝の上で眠ってしまった。',
  belly:'膝の上で、おなかを上にして眠っていた。',
  rise:'そっと立つと、膝から降りた。',
 },
 care:{
  trim:'爪切りは途中で切り上げた。残りはまた今度。',
  allClipped:'前足も後ろ足も、18本ぜんぶ切れた。',
  block:'掃除機の前に立ちはだかった。そこを掃除したいんだけど。',
  bat:'掃除機のヘッドを前足でちょいちょい。',
  afterTray:'用を足したあと、自分のにおいで口が開いた。',
  rake:'トイレの砂をならした。',
  vacuum:'床の砂を全部吸い取った。',
  spill:'勢いよく砂をかけた。床にも、ぱらぱら。',
  wall:'壁をかいた。砂はこぼれなかった。',
  clean:'夢中で砂をかいた。ひと粒もこぼれていない。',
  bowlScratch:'トイレを出て、バリバリボウルでひとしきり爪をといだ。',
  trayGroom:'トイレのあと、何事もなかったように毛づくろい。',
  dash:'掃除が終わったとたんに使って、猛ダッシュ。',
  grit:'猫砂を踏んだ。足の裏に一粒。',
 },
 room:{
  mend:'ソファを修繕した。さっそく匂いを調べに来た。',
  fury:'爪切りから逃げ出して、ソファで猛烈に爪とぎ。',
  survived:'最後の１本で大暴れ。でもソファは無傷だった。',
  boxRebuilt:'段ボールハウスをもう一度組み立てた。',
  boxInstalled:'段ボールハウスを部屋に置いた。',
  boxOrdered:'ニャマゾンで段ボールハウスを注文した。',
  boxUnboxed:'ニャマゾンの箱を開けたら、猫が中をのぞき込んだ。',
  boxCrushed:'飛び込んで壊した別宅。片づけた跡をじっと見ていた。',
  boxNap:'新しい家の隣で、配送用の箱に入って寝た。',
  boxRest:'別宅でひと眠り。',
  boxChew:'別宅の入口をかじった。',
  boxDent:'別宅の屋根に乗ってへこませた。',
  inspect:'通販の荷物をくんくん、検品した。',
  stopped:'爪を立てたところで「こら！」。傷が増える前に止めた。',
  again:'扉を閉めたら、すぐに向こうから呼ばれた。',
  hesitate:'開け直したのに、廊下に座っている。',
  patch:'破れた障子に新しい紙を貼った。',
  rescue:'降りられなくなった猫をカーテンから下ろした。',
  slide:'フローリングをすべって、素知らぬ顔で毛づくろい。',
  tatami:'畳で爪を研いだ。畳の目に、小さな爪の跡。',
  wormRoll:'おなかを上にして、右に左にごろごろ。',
  idleClaws:'ふらっとバリバリボウルに行って、爪をといだ。',
  caught:'ソファの端で、爪を立てるところを見てしまった。',
  clue:'ソファの傷と、そのそばにいる猫。現場は見ていない。',
  open:'廊下の扉を開けた。',
  close:'廊下の扉を閉めた。',
  out:'猫が廊下に出たので、扉を閉めた。',
  placePillow:'猫用クッションを箱の横に置いた。',
  cover:'通販の箱を開けた。クッションの替えカバーだ。',
  sofaPillow:'猫用クッションをソファに置いた。',
  unpack:'通販の箱を開けた。中身は、猫用のクッション。',
  put:'中身を出して、空き箱を床に置いた。',
  through:'廊下に出た。すぐ戻ってきた。',
  pass:'開けた扉の前で考えたあと、部屋の奥へ戻った。',
  nest:'こちらが離れたとたん、空き箱にすっぽり。',
  ignore:'空き箱をのぞいて、隣のラグに落ち着いた。',
 },
 window:{
  chatter:'窓の鳥を見て、カカカッと口を動かした。',
  gone:'鳥が飛び去った窓に向かって、もう少しだけカカカッ。うなだれた。',
  ankle:'鳥がいなくなったら、なぜか足をかじられた。',
  protest:'窓とこっちを交互に見て、長々と鳴いた。',
 },
 gesture:{
  young:'若猫になった。足がすらっと伸びて、走るのも速くなった。',
  adult:'成猫になった。足もとでくつろぐ時間が少し長くなった。',
  retryLap:'膝に届かず、もう一度ぴょん。',
  fingerFace:'指をすんすん。口が半分開いたまま、ぴたり。',
  foodFace:'満腹のはずが、カリカリを嗅いでぽかん。',
  groomFace:'毛づくろいの途中で、前足も口も止まった。',
  trayFace:'掃除前のトイレを嗅いで、口を少し開けたまま固まった。',
  hop:'その場でぴょんと跳ねた。',
  flee:'さっと逃げて、離れたところから見ている。',
  knee:'立ち上がって、膝に前足をちょこんとのせた。',
  pawPause:'片方の前足が、床につく寸前で止まった。',
  stare:'急に走るのをやめて、何もないところを見ていた。',
  approach:'呼んでいないのに、足元にすり寄ってきた。',
  checkpoint:'足首に前足をちょいと引っ掛けた。',
  blink:'名前を呼ぶと、ゆっくり二度まばたきした。',
  sleepBlink:'眠い目でふたつまばたき。声のないお返事のあと、またすやすや。',
  sleepTail:'寝ているところに声をかけたら、しっぽだけでバタン！',
  silent:'名前を呼ぶと、声を出さずに口だけ開けた。',
 },
 dojo:{
  win:'の勝ち。……もう一回。',
  dodge:'三度かわした。ぷいっと、そっぽを向かれた。',
  bored:'は あきた。勝負はおあずけ。',
 }
};
function note(s,msg){
 if(typeof observeMoment==='function')observeMoment(s,msg);
 const d=s.day+'日目　'+msg;
 if(!s.log.includes(d))s.log.push(d);
}
function tomorrow(s,continueHome=false){
 if(s.relocation||(s.day>1&&!continueHome)||s.chore||inLap(s)||s.scene!=='room'||!['empty','done'].includes(s.meal))return false;
 if(s.clinic&&clinicAway(s))return false;
 if(privacyDue(s)||typeof fireNeedsHelp==='function'&&fireNeedsHelp(s))return false;
 // A skipped daytime delivery remains outside, never lost at the day boundary.
 if(s.gameStart&&typeof advanceOrders==='function')advanceOrders(s,'home');
 if(typeof autoShift==="function")autoShift(s);
 const closingDate=s.gameStart?gameDate(s):financeDate();
 const closing=s.gameStart?{before:coinsOnHand(s),from:ledgerInfo(s).last,date:closingDate,day:s.day}:null;
 const socialPay=s.gameStart?closeGamePosts(s,closingDate):0;
 socialKeepPhotos(s);
 watchNight(s);
 learnFromDay(s);
 const n=fresh(s.name,s.house.memory||s.outcome,s.range,s.gaze,s.sleepy);
 clearDoorstep(s);
 delete s.playHint;delete s.hintUntil;
 delete s.quizInvite;
 n.coatId=s.coatId??defaultCoat;
 const info=workInfo(s);
 n.work=nextWork(s);
 n.freeBonus=livingBonus(s);
 n.budget=wallet(s);
 if(s.finance)n.finance=s.finance;
 if(ownsPillow(s.house))n.house.sofaPillow=true;
 if(s.house.goodsBox)Object.assign(n.house,{goodsBox:true,box:s.house.box,boxPlan:s.house.boxPlan});
 n.diary={...s.diary,mornings:s.day,reel:[],sample:0,stamp:null};delete n.diary.reconsider;n.diary.ticket='';
 Object.assign(n,{nature:s.nature,contact:contact(s.contact.trust),day:s.day+1,log:s.log.slice(),revision:s.revision,saved:s.saved,clock:(s.day*24+7)*3600});
 if(!busyKitchen(s.kitchen))delete s.kitchen;
 else if(!s.kitchen.run)s.kitchen.night=false;
 for(const k of ['paper','invitation','lastStory','tatamiMarks','tears','sofaThreads','scuffs','unseen'])if(s.house[k]!==undefined)n.house[k]=s.house[k];
 if(s.house.sand.length)n.house.sand=s.house.sand;
 delete s.scentCount;delete s.scentUntil;
 if(floorPillow(s.house))note(n,diaryLines.room.sofaPillow);
 const lastWake=s.house.season?.wakePlan;
 Object.assign(s,n);
 settlePayday(s,info,closingDate,socialPay);
 if(closing){
  const f=editLedger(s),recent=f.closings??=[];
  recent.push({...closing,after:coinsOnHand(s),to:f.last});
  if(recent.length>30)recent.shift();
 }
 workMorning(s,info);
 privacyMorning(s);
 checkTransfer(s);
 offerMorning(s);
 if(typeof socialAwardMorning==='function')socialAwardMorning(s);
 livingMorning(s);
 if(s.gameStart){
  openGameMorning(s);
  if(s.observations&&typeof observeDay==='function')observeDay(s,Date.now());
 }
 clawMorning(s);growOvernight(s);
 if(typeof seasonMorning==='function')seasonMorning(s,'',lastWake);
 if(s.guests?.paper===s.day)note(s,'来客　ご近所さんが約束の障子紙を届けてくれた。');
 return true;
}
function move(s,x,y,action=''){
 if(s.quiz)return;
 if(s.house)delete s.house.seated;
 enterRoom(s);
 if(action==='door'&&s.house.door==='shut'&&s.life.phase==='doorWait'){
  // Lower the paws as the owner walks over, even halfway through the stretch.
  const t=s.life.time,{start,up,down,end}=doorReach;
  if(t>start&&t<down)s.life.time=end-(Math.min(up,t)-start);
 }else if(action||roomChallenges.includes(s.life.phase)||['sitDown','lapHop','circle','breakAway'].includes(s.life.phase))stopActivity(s);
 if(!action&&s.residence==='garden'&&s.life.phase==='rest'&&freeRoom(s)&&!s.chore&&
    x>140&&x<220&&y>210&&y<249&&dist(s.p,{x,y})>78&&Math.random()<.42)startStory(s,'cushion');
 // A tap on the sofa means standing beside it, clear of the cat and the fabric.
 if(!action&&x<90&&y<113&&s.house){
  if(['watchFeet','scratch'].includes(s.life.phase)){x=114;y=153}
  else if(s.house.unseen){x=106;y=197}
 }
 s.target={x:clamp(x,26,335),y:clamp(y,132,298)};s.action=action;
}
function serve(s){
 if(s.scene!=='food'||s.meal!=='empty')return false;
 s.scene='room';s.meal='return';s.visiting=false;s.holding=0;
 complete(s,'food');note(s,diaryLines.food.serve);
 if(s.guests?.specialMeal===s.day)note(s,'来客　いつものごはんを前にこちらを見る。大将の料理は昨日だけです。');
 return true;
}
// Extra scoops stay in the bowl. They never reset the meal clock or award
// a second job. The third scoop is the tallest pile the bowl can show.
const maxScoops=3;
// This is the only refill that starts a new meal instead of stocking the bowl.
const asksForSeconds=v=>v.meal==='done'&&v.house.pace?.asking&&!v.house.extraFood;
function addScoop(s){
 if(s.scene!=='food'||s.meal==='empty')return false;
 if(asksForSeconds(s)){
  s.scene='room';anotherMeal(s);note(s,diaryLines.food.serve);return true;
 }
 s.house.extraFood=Math.min(maxScoops,(s.house.extraFood||0)+1);
 note(s,s.meal==='done'?diaryLines.food.second:diaryLines.food.extra);
 s.scene='room';
 return true;
}
// x/y track the unopposed tip. During a struggle the paws hold the real tip.
function heldTip(a){
 if(!a.pin)return a;
 const d=dist(a.pin,a),k=Math.min(.19,10/Math.max(1,d));
 return {x:a.pin.x+(a.x-a.pin.x)*k,y:a.pin.y+(a.y-a.pin.y)*k};
}
function landing(x,y,right){
 return {x:clamp(x+(right?-44:44),65,295),y:y+14};
}
function changeToy(a,phase){
 a.phase=phase;a.timer=0;
}
function pinFeather(a){
 a.pin={x:a.x,y:a.y};a.pull=0;a.effort=0;a.catches++;
 a.result='catch';changeToy(a,'hold');
}
function moveGrip(s,x,y,placing=false){
 const a=s.toy,tip=tipFor(x,y),delta=dist(tip,a);
 if(a.offer){
  if(placing||delta<1)return;
  passDuel(s);
 }
 if(a.phase==='wait'){
  if(placing)a.start=0;
  else a.start+=delta;
 }
 if(a.pin&&!placing){
  // Keep short swipes even if the finger lifts between two animation frames.
  a.pull=Math.max(a.pull,dist(a.pin,tip));
  a.effort+=delta;
 }
 a.x=tip.x;a.y=tip.y;
 if(a.phase==='wait'&&a.start>15)changeToy(a,'watch');
}
function flightTime(a){return a.catches+a.misses>0 ? .38:.52}
// Spend more of the original 1.86 seconds crouching, without changing
// when the first leap locks onto the feather or the sleepy response.
const shortWiggle=.62;
function wiggleTime(a){return a.catches+a.misses?shortWiggle:1.4}
function aimRight(a){
 // Don't turn around in mid-leap for a short drag across the center.
 if(a.x<70||a.x>290)return a.x>180;
 return a.x>a.origin.x;
}
function hiddenPlume(a){return (a.x<56||a.x>304)&&a.y<195}
function playToy(s,dt){
 if(s.toy.offer){if(s.toy.offer<=dt)passDuel(s,true);else s.toy.offer-=dt;return}
 const a=s.toy;
 a.timer+=dt;
 const m=a.phase,t=a.timer;
 function relax(){
  // Once the cat turns away, the player can wave the wand but it goes unnoticed.
  a.right=a.origin.x>180;
  const stroll=(a.tugs>0&&a.catches>=3)||a.misses>=3;
  changeToy(a,stroll?'walk':'groom');
  note(s,a.phase==='walk'?diaryLines.play.leave:diaryLines.play.groom);
  s.played=true;
 }
 if(m==='sleep'||m==='groom'||m==='walk'){
  if(t>=(m==='sleep'?2.4:m==='walk'?3.4:4.4)){
   s.scene='room';s.toy=toy();
   s.afterToy=m==='sleep'?0:2.5;
   if(m!=='sleep'&&!s.house.encore&&Math.random()<.28)s.house.encore=true;
  }
  return;
 }
 if(m==='wait')return;
 if(m==='watch'&&t>=((a.catches+a.misses)>0 ? .32:s.sleepy?.72:.46)){
  if(s.sleepy){
   a.result='pass';s.played=true;changeToy(a,'sleep');
   note(s,diaryLines.play.ear);return;
  }
  if(hiddenPlume(a)&&offerMole(s,'wandMole'))return;
  changeToy(a,'wiggle');
 }else if(m==='wiggle'&&t>=wiggleTime(a)){
  a.target=a.x;a.land=a.y;a.right=aimRight(a);
  changeToy(a,'jump');
 }else if(m==='jump'&&t>=flightTime(a)){
  s.played=true; // One observed response per day, even if the game of tug continues.
  if(Math.hypot(a.target-a.x,a.land-a.y)<46){
   pinFeather(a);complete(s,'toy');
   if(a.x<123||a.x>237)a.right=a.x>180;
   note(s,a.catches===1?diaryLines.play.catch:diaryLines.play.recatch);
  }else{
   a.origin=landing(a.target,a.land,a.right);
   a.result='miss';a.misses++;changeToy(a,'miss');
   note(s,diaryLines.play.miss);
  }
 }else if(m==='miss'&&t>.58){
  if(a.misses>=5||a.fun>8)return relax();
  changeToy(a,'watch');
 }else if(m==='hold'||m==='kick'){
  a.fun+=dt*(m==='kick'?1.7:1);
  const pulled=a.pull>12||a.effort>32;
  if(m==='hold'&&((pulled&&t>.13)||t>2.1)){
   changeToy(a,'kick');
   note(s,diaryLines.play.kick);
  }else if(m==='kick'){
   // A large tug breaks free sooner. A gentle wiggle keeps the hug going.
   const loose=a.pull>=35||a.effort>92;
   if(t>(loose ? .94:1.7)){
    a.origin=landing(heldTip(a).x,heldTip(a).y,a.right);
    if(pulled)a.tugs++;
    if(a.catches>=3||(a.fun>=7&&(!loose||a.catches>1))){
     a.pin=null;return relax();
    }
    if(loose){
     note(s,diaryLines.play.slip);
     a.release=heldTip(a);a.pin=null;changeToy(a,'slip');
    }else{
     a.pin=heldTip(a);a.pull=0;a.effort=0;changeToy(a,'hold');
    }
   }
  }
 }else if(m==='slip'&&t>.28){
  changeToy(a,'watch');
 }
}
// Only record a visible gesture. Calling the cat or opening a close-up
// before the glance must not create an entry for an unseen reaction.
function morningPose(s){
 if(s.day<2||s.meal!=='empty'||s.holding>0)return '';
 if(s.prior==='called')return !s.visiting?'approach':s.cue>0?'greet':'';
 if(dist(s.cat,bowl)>2)return '';
 if(s.prior==='stayed')return 'gaze';
 if(s.prior==='selfReturn'&&s.age>.85&&s.age<2.7)return 'glance';
 return '';
}
// Jaw and sound share the active meal clock. Brief gaps between mouthfuls
// freeze together when the cat lifts its head or the player opens a menu.
const bites=[.28,.81,1.38,2.32,2.86,3.58,4.63,5.11,5.72,6.61,7.23,8.35,8.91,9.43,10.36,10.95,11.78,12.35,12.79];
function mouth(s){
 const elapsed=13-s.remaining;
 let index=0;
 while(index+1<bites.length&&elapsed>=bites[index+1]-.14)index++;
 return {index,age:elapsed-bites[index]};
}
function eating(s,dt){
 const c=s.cat,p=s.p;
 const d=dist(p,bowl);
 if(d<73)s.near=true;
 if(d>95)s.near=false;
 if(s.action==='pet'&&['empty','done'].includes(s.meal))return;
 if(s.meal==='empty'){
  if((s.house.awardPaper||s.house.awardBox)&&awardCatHere(s))return;
  if(s.intro){if(s.age<2.65)return;enterRoom(s)}
  if(s.greeting!=null)s.greeting=Math.min(20,s.greeting+dt);
  if(s.holding>0){
   s.holding=Math.max(0,s.holding-dt);walk(c,{x:p.x+(p.x<185?42:-42),y:p.y},111,dt);return;
  }
  if(s.day===1&&s.greeting!=null&&s.greeting<2.5){
   // A few steps, a glance back, then a walk to the dish.
   if(s.greeting>.42&&s.greeting<1.05)walk(c,{x:77,y:192},65,dt);
   if(s.greeting>=1.76)walk(c,bowl,70,dt);
   return;
  }
  if(living(s,dt))return;
  if(s.prior==='called'&&!s.visiting){
   if(s.age>.65&&walk(c,{x:p.x+(p.x<185?42:-42),y:p.y},88,dt)){
    s.visiting=true;s.cue=2.5;note(s,diaryLines.food.meet);
   }
  }else if(s.cue<=0)walk(c,bowl,85,dt);
  if(morningPose(s)==='glance'&&s.age>1)note(s,diaryLines.food.glance);
  if(morningPose(s)==='gaze'&&s.age>1)note(s,diaryLines.food.gaze);
  return;
 }
 if(s.meal==='done'){
  if(s.holding>0){s.holding=Math.max(0,s.holding-dt);walk(c,{x:p.x+(p.x<185?42:-42),y:p.y},102,dt)}
  else living(s,dt);
  return;
 }
 if(tickReply(s,dt))return;
 if(s.meal==='solo'){
  if(!walk(c,bowl,100,dt))return;
  s.meal='eat';
  s.outcome=s.outcome||'selfReturn';note(s,records.selfReturn);
 }
 if(s.range==='near'&&!s.near&&s.outcome!=='selfReturn'&&!s.solo){
  if(!s.away){s.away=true;s.wait=0;note(s,diaryLines.food.away)}
  s.wait+=dt;
  if(s.called){
   s.meal='call';
   if(s.wait>=6){s.meal='solo';s.solo=true}
  }else if(s.wait<(s.prior==='early'?7:3)){
   s.meal='watch';
   if(s.prior==='early')note(s,diaryLines.food.wait);
  }else{
   s.meal='follow';
   if(dist(c,p)<=49){
    s.called=true;s.wait=0;s.meal='call';note(s,diaryLines.food.call);
   }else walk(c,p,97,dt);
  }
  return;
 }
 if(!walk(c,bowl,100,dt)){s.meal='return';return}
 if((s.range==='far'&&s.near)||(s.gaze==='look'&&!s.look)||(s.gaze==='avert'&&s.look)){
  if(s.meal==='eat')note(s,s.range==='far'&&s.near?diaryLines.food.near:s.look?diaryLines.food.look:diaryLines.food.avert);
  s.meal='pause';return;
 }
 if(s.meal==='pause')note(s,s.range==='far'&&!s.near?diaryLines.food.far:s.look?diaryLines.food.watching:diaryLines.food.aside);
 if(s.away&&!s.outcome){s.outcome=s.called?'called':'early';note(s,records[s.outcome])}
 s.away=false;s.called=false;s.wait=0;s.meal='eat';s.remaining=Math.max(0,s.remaining-dt*(s.hearty?1.25:1));
 if(!s.remaining){
  if(!s.outcome){s.outcome=s.near?'stayed':'alone';note(s,records[s.outcome])}
  s.contact.trust=Math.min(1,s.contact.trust+.12);
  s.meal='done';s.life.round=0;
  if(['called','selfReturn','early'].includes(s.outcome))s.house.memory=s.outcome;
  resetHunger(s);
  if(typeof rememberWarmth==='function')rememberWarmth(s);
  restCat(s,1.8);note(s,s.house.extraFood?diaryLines.food.left:diaryLines.food.empty);
  if(s.chore==='vacuum')roomPhase(s.life,'scoot');
  else if(s.house.seated&&s.house.trayCleanedAt===undefined)roomPhase(s.life,'sitDown');
  delete s.house.seated;
  visitCleanTray(s);
 }
}
// Scene changes use foreground time. The morning gesture and eating timers
// only start once the player can actually see the room and act again.
const owlStart=2.86; // Last bell ends at 2.66 s, followed by 200 ms of silence.
const owlLength=46293/24000; // Mono samples from the approved mid-pitch take.
const flowLength={dusk:owlStart+owlLength+.32,dawn:4.25,focus:2.35,pour:4.15,back:1.35};
const flowCut={focus:1.38,pour:3.08,back:.62};
function beginFlow(s,kind){
 if(s.flow)return false;
 if(kind==='dusk'&&typeof seasonClear==='function')seasonClear(s);
 s.flow={kind,t:0};
 if(['focus','pour','back'].includes(kind)&&s.meal!=='empty')s.flow.extra=true;
 return true;
}
function tickFlow(s,dt){
 const f=s.flow,k=f.kind,before=f.t;
 if(k==='pour'&&f.extra&&before===0&&s.meal==='done'&&dist(s.cat,bowl)<86&&chooseFlehmen(s,'food'))f.sniffFood=true;
 f.t+=dt;
 if(f.sniffFood&&before<2.32&&f.t>=2.32){
  f.t=2.32;startFlehmen(s,'food');return;
 }
 if(f.sniffFood)recordLead(s,'food',f.t-2.32);
 if(k!=='dawn')s.catTime+=dt;
 if(before<flowCut[k]&&f.t>=flowCut[k]){
  if(k==='focus')s.scene='food';
  if(k==='pour')f.extra?addScoop(s):serve(s);
  if(k==='back')s.scene='room';
 }
 if(f.t<flowLength[k])return;
 delete s.flow;
 if(k==='dusk'&&tomorrow(s,true))beginFlow(s,'dawn');
}
function validFlow(s){
 const f=s.flow;
 if(f===undefined)return true;
 if(!f||!Object.hasOwn(flowLength,f.kind)||!Number.isFinite(f.t)||f.t<0)return false;
 // v0.8.0 and v0.8.1 could be saved during their longer fades.
 // Let such saves finish the transition on the next tick.
 if(f.t>=(f.kind==='dusk'?6.1:flowLength[f.kind]))return false;
 if(f.sniffFood!==undefined&&!(f.sniffFood===true&&f.extra&&f.kind==='pour'&&s.meal==='done'&&f.t<=2.32))return false;
 if(f.extra!==undefined&&!(f.extra===true&&['focus','pour','back'].includes(f.kind)&&s.house&&s.meal!=='empty'))return false;
 if(f.kind==='dusk')return s.scene==='room'&&['empty','done'].includes(s.meal);
 if(f.kind==='dawn')return s.scene==='room'&&s.meal==='empty';
 const after=f.t>=flowCut[f.kind],room=f.kind==='focus'?!after:after;
 if(s.scene!==(room?'room':'food'))return false;
 if(f.extra)return f.kind!=='pour'||!after||!!s.house.extraFood||s.meal==='return';
 return s.meal===(after&&f.kind==='pour'?'return':'empty');
}
function settle(s){
 // Old releases accumulated wall time here. Resuming never advances the household.
 s.lead=0;s.deferred=0;
}
function resume(s,now){
 if(typeof restoreHolidayPlay==='function')restoreHolidayPlay(s);
 if(typeof restoreBulletins==='function')restoreBulletins(s);
 upgradeToy(s.toy);upgradeContact(s);
 if(s.gameStart&&typeof alignWorkCalendar==='function')alignWorkCalendar(s);
 if(!s.saved)s.saved=now;
 if(now-s.saved>=72*3600000){s.reunion=true;s.reunionDays=Math.floor((now-s.saved)/86400000)}
 s.deferred=0;
 s.saved=Math.max(now,s.saved);
 if(s.clinic&&clinicAway(s))return;
 if(s.scene==='room'&&['empty','done'].includes(s.meal))settle(s);
}
// Each cause gets one draw per game day, shared across saves and re-entries.
// The falling lid leads into the same contact frame as a tap or a feather.
// The cue starts at offset t - thrillPause. Keep the same silence on mute
// and in the album, even when the audio device is unavailable.
const thrillImpact=1.76,thrillPause=.32;
const thrillMusicEnd=7.4+thrillPause,thrillReturn=thrillMusicEnd+.4;
const thrillArrival=thrillReturn+1.29,thrillDuration=thrillArrival+.22;
// Only the kitchen lid has the longer pause. Room and toy cues keep their timing.
const lidPause=1.4;
const thrillDelay=kind=>kind==='race'?lidPause:thrillPause;
const thrillEnd=kind=>thrillDuration+thrillDelay(kind)-thrillPause;
const thrillStart=kind=>kind==='race'?0:thrillImpact;
const thrillDefaults={nap:5,toy:5,race:5};
function thrillRate(kind,v){
 return responseRate(trialConditions(v)?.thriller?.[kind],thrillDefaults[kind]);
}
// Pick once per event, independently of the trigger. Keep this choice on resume and replay.
function thrillTrack(mode,random=Math.random){
 if(mode==='classic'||mode==='step')return mode;
 return random()<.1?'classic':'step';
}
function tryThrill(s,kind,roll=Math.random,preview=false){
 const h=s.house,a=s.toy,n=s.kitchen?.run;
 if(s.flow||s.thrill||h.flehmen||(kind!=='race'&&s.diary.stamp))return false;
 if(kind==='nap'&&(s.scene!=='room'||s.life.phase!=='bowlSleep'||s.life.time<3.7||s.chore))return false;
 if(kind==='toy'&&(a.offer||s.scene!=='toy'||!a.misses||a.pin||!['watch','wiggle','miss'].includes(a.phase)))return false;
 if(kind==='race'&&(s.scene!=='kitchen'||!n||n.lap!==n.laps||n.t<6.4))return false;
 const bit={nap:1,toy:2,race:4}[kind];
 if(!bit)return false;
 const rate=preview?100:thrillRate(kind,s);
 if(!rate)return false;
 if(rate<100){
  if(h.thrillSeen||h.thrillTried&bit)return false;
  h.thrillTried=(h.thrillTried||0)|bit;
  if(roll()*100>=rate)return false;
 }
 h.thrillSeen=true;s.target=null;
 s.thrill={kind,t:thrillStart(kind),track:thrillTrack(typeof settings==='undefined'?undefined:settings.thrillMusic)};
 if(kind==='toy')Object.assign(s.thrill,{x:a.origin.x,y:a.origin.y,tx:a.x,ty:a.y,right:a.phase==='miss'?a.right:aimRight(a)});
 return true;
}
function fastFeather(s,p,ms,roll=Math.random,last=p){
 const a=s.toy;
 if(!a.misses||ms>100||dist(a,p)<Math.max(24,.78*ms))return false;
 const right=a.phase==='miss'?a.right:aimRight(a);
 return sweepHit(last,a,{x:a.origin.x+(right?28:-28),y:a.origin.y-43},20)&&tryThrill(s,'toy',roll);
}
function validThrill(a){
 return a&&[undefined,'step','classic'].includes(a.track)&&Number.isFinite(a.t)&&a.t>=0&&a.t<thrillEnd(a.kind)&&
  (a.kind==='nap'||a.kind==='race'||a.kind==='toy'&&typeof a.right==='boolean'&&
   [a.x,a.y,a.tx,a.ty].every(v=>Number.isFinite(v)&&v>=0&&v<=360));
}
// Finish at the same point that the ordinary room or kitchen draws next.
const thrillRest={x:245,y:274};
function raceRest(k){
 if(!(k.dirt&1))return {x:72,y:274,right:false};
 const p=trackSpot(k,0);
 return {x:p.x+20,y:p.y-7,right:true};
}
function tickThrill(s,dt){
 const a=s.thrill;
 a.t+=dt;
 if(a.t>=1.78&&a.t-dt<1.78)witness(s,'thriller');
 if(a.t<thrillEnd(a.kind))return;
 delete s.thrill;
 if(a.kind==='race'){
  s.kitchen.fallen=(s.kitchen.fallen||0)|loose.lid;
  delete s.kitchen.run;
  if(s.kitchen.phase==='fall')kitchenPhase(s.kitchen,'floor');
  return;
 }
 if(a.kind==='toy'){s.scene='room';s.toy=toy();s.afterToy=2.5}
 else {s.cat={...thrillRest};s.life.right=false;s.life.bowlReadyAt=s.catTime+60;restCat(s,4)}
}
// Clock acceleration applies only during active play, never to input windows.
const guidedTrials=new WeakSet();
const wallRate=30;
function advanceWallTime(v,dt){
 // Manual sleep is the only date boundary.
 v.clock=Math.min((Math.floor(v.clock/86400)+1)*86400-1,v.clock+wallRate*dt);
}
function aroundWater(c,goal,go,speed){
 if(Math.min(c.y,goal.y)<125&&Math.max(c.y,goal.y)>122){
  const bank=c.x<163?110:215;
  if(c.y>154&&goal.y<125){
   if(c.x>110&&c.x<215){go({x:bank,y:c.y},speed);return false}
  }
  if(c.y<125&&goal.y>153&&c.x>110&&c.x<215){
   go({x:bank,y:111},speed);return false;
  }
  if(goal.y<125&&c.y>111){go({x:bank,y:111},speed);return false}
  if(goal.y>153&&c.y<155){go({x:bank,y:155},speed);return false}
 }
 return go(goal,speed);
}
function mealPlan(v){
 const h=v.house;
 if(!h.pace){
  const day=Math.floor(v.clock/86400)*86400;
  const at=hour=>Math.random()<.2?null:day+hour*3600+Math.floor(Math.random()*121)*60;
  h.pace={lunch:at(11),supper:at(17),next:v.clock+(v.meal==='done'?14400+Math.random()*7200:480+Math.random()*420),tries:0,asking:false};
 }
 return h.pace;
}
function takeHomeMeal(v,slot){
 const plan=mealPlan(v);
 if(!Number.isFinite(plan[slot]))return null;
 plan[slot]=null;
 const gift=v.guests?.dish;
 const pancake=!v.house.ateCake&&v.log.includes(v.day+'日目　'+kitchenLines.mix);
 const food=gift?.day===v.day?gift.label:pancake?'ホットケーキ':'おにぎり';
 if(gift?.day===v.day)delete v.guests.dish;
 else if(pancake)v.house.ateCake=true;
 const name=slot==='lunch'?'お昼ごはん':'晩ごはん';
 note(v,'下僕の'+name+'。'+food+'を食べた。');
 return {name,food,start:v.clock};
}
function resetHunger(v){
 const p=mealPlan(v);
 p.next=v.clock+14400+Math.random()*7200;p.tries=0;p.asking=false;
}
function anotherMeal(v){
 stopActivity(v);
 Object.assign(v,{meal:'return',outcome:'',remaining:13,visiting:false,holding:0,solo:false,called:false,away:false,wait:0});
 mealPlan(v).asking=false;
}
// Diary entries are unique first sightings. Replays and old discoveries
// never count. Store both hits and misses across saves and house moves.
function tryKaruta(v,random=Math.random){
 const d=v.diary;
 if(v.meal!=='done'||d.stamp||d.discovery||v.playHint||d.album.length<5||
    experiencedGames(v).includes('karuta'))return false;
 // A first invitation is guaranteed at 51, even after a miss earlier today.
 if(d.karutaFound||d.album.length<=50){
  if(d.karutaDay===v.day||d.album.filter(entry=>entry.day===v.day).length<5)return false;
  d.karutaDay=v.day;
  if(random()>=(typeof holidayOdds==='function'?holidayOdds(v,.10):.10))return false;
 }
 roomPhase(v.life,'findKaruta');
 return true;
}
function requestFood(v,p){
 ensureNature(v);
 const level=p.tries++%5,active=v.nature==='playful',careful=v.nature==='sensitive';
 p.asking=true;
 // Pause between visits. A shy cat retreats for longer after looking up.
 p.next=v.clock+(active?(level===4?2400:780):careful?(level%2?3360:2100):2400);
 return {level,active,careful};
}
function tickPace(v){
 if(pendingDeliveries(v).length||v.life.cartonLeft)return;
 const h=v.house;
 if(v.scene!=='room'||v.intro||v.flow||v.visit||v.thrill||v.quiz||v.relocation||v.chore||v.action||v.target||
    v.cue||v.holding||v.quizInvite||v.guests?.bell||v.life.phase!=='rest'||v.age<3||h.dodge||h.flehmen||h.reply||h.seated||mealInProgress(v))return;
 const p=mealPlan(v);
 if(livingHousework(v,p))return;
 if(v.clock>=p.next){
  if(h.extraFood){
   h.extraFood--;anotherMeal(v);note(v,'器に残っていたごはんを食べ始めた。');return;
  }
  const {level,active,careful}=requestFood(v,p);
  if(active&&(level>=2||level===1&&Math.random()<.45)){
   v.holding=level<=2?3:5;
   note(v,level<=2?'ごはんを待ちきれず、足もとまで呼びに来た。':'ごはんの時間。足もとにまとわりついている。');
  }else{
   const opening=v.life.round===1&&v.meal==='empty';
   startStory(v,'dish-ask');
   if(opening)v.life.round=1;
   v.life.i2Quiet=careful||(!active&&level%2===0);
   if(careful)v.life.i2Shy=true;
  }
 }else if(!(typeof holidayResting==='function'&&holidayResting(v))&&!tryKaruta(v)&&v.age>(h.ballAt??65)&&!v.diary.stamp&&!v.diary.discovery&&!v.playHint){
  h.ballAt=v.age+300+Math.random()*150;
  inviteDuel(v,'rollBall');
 }
}
// Stable keys set menu order and link to the matching room icons.
const playTitles={dojo:'ねこぱんち道場',ball:'猫と下僕とラリーと',mole:'ネズミ争奪戦',karuta:'猫あるあるカルタ'};
const gameIds=Object.keys(playTitles);
function karutaTitle(v){return 'それ、'+v.name+'の。'}
function recordKaruta(v,me,cat){
 const d=v.diary;
 if(!experiencedGames(v).includes('karuta')){
  d.games=[...experiencedGames(v),'karuta'];d.newGame='karuta';
 }
 const key=me>cat?'karutaWins':'karutaCatWins';
 d[key]=(d[key]||0)+1;
 note(v,me>cat?diaryLines.play.karutaWin:diaryLines.play.karutaCat);
 complete(v,'karuta',0);
}
function experiencedGames(v){
 const d=v.diary;
 if(!d)return [];
 if(!d.games){
  const legacy={
   dojo:d.catWins||d.myWins||v.log.some(l=>l.endsWith(diaryLines.dojo.bored)),
   ball:d.ballWins||d.ballCatWins,mole:d.moleWins||d.moleCatWins,
   karuta:d.karutaWins||d.karutaCatWins
  };
  return gameIds.filter(id=>legacy[id]);
 }
 return d.games;
}
function trackGames(v){
 const a=v.match,d=v.diary;
 if(a){
  const k=a.mole?'mole':a.ball?'ball':'dojo';
  const played=a.me+a.cat>0||!['ready','intro','invite','serveBall','leave'].includes(a.phase);
  if(played&&!experiencedGames(v).includes(k)){
   d.games=[...experiencedGames(v),k];d.newGame=k;
  }
 }else if(v.scene==='room'&&!v.flow&&!v.intro){
  if(d.newGame&&!d.stamp&&!d.discovery&&!v.visit&&!v.quiz&&!v.guests?.bell){
   v.playHint=playTitles[d.newGame];
   v.hintUntil=v.catTime+4;delete d.newGame;
  }
  if(v.playHint&&v.catTime>=v.hintUntil){delete v.playHint;delete v.hintUntil}
 }
}
function validReview(v){
 if(!v)return false;
 const d=v.diary,h=v.house,p=h?.pace;
 const num=n=>Number.isFinite(n)&&n>=0&&n<=1e12;
 if(v.lessonFlags!==undefined&&(!Number.isInteger(v.lessonFlags)||v.lessonFlags<0||v.lessonFlags>511))return false;
 if(d?.games!==undefined&&(!Array.isArray(d.games)||d.games.length>gameIds.length||d.games.some(k=>!gameIds.includes(k))||new Set(d.games).size!==d.games.length))return false;
 if(d?.newGame!==undefined&&!gameIds.includes(d.newGame))return false;
 if(v.playHint!==undefined&&(!['ボール遊び',...Object.values(playTitles)].includes(v.playHint)||!num(v.hintUntil)))return false;
 if(h?.memory!==undefined&&!['early','called','selfReturn'].includes(h.memory))return false;
 if([h?.remembered,h?.ateCake,v.life?.i2Quiet,v.life?.i2Shy].some(flag=>flag!==undefined&&typeof flag!=='boolean'))return false;
 if(h?.ballAt!==undefined&&!num(h.ballAt))return false;
 if(d?.karutaFound!==undefined&&typeof d.karutaFound!=='boolean')return false;
 if(d?.karutaDay!==undefined&&(!Number.isInteger(d.karutaDay)||d.karutaDay<1||d.karutaDay>v.day))return false;
 if(p!==undefined&&(!p||![p.lunch,p.supper].every(n=>n===null||num(n))||!num(p.next)||!Number.isSafeInteger(p.tries)||p.tries<0||typeof p.asking!=='boolean'))return false;
 return true;
}

function tick(s,dt,obscured=false,captionBusy=false){
 if(typeof homeRoom!=='function'||!homeRoom(s))return tickWorld(s,dt,obscured,captionBusy);
 const personal=homePrivate(s),before=s.clock;
 tickWorld(s,dt,obscured,captionBusy);
 // The game, visits and transitions each have their own animation clocks.
 // Use a single wall clock for all of them, including the full-screen rally.
 s.clock=before;
 homeClock(s,dt*wallRate,personal);
}
function tickWorld(s,dt,obscured=false,captionBusy=false){
 if(s.scene==='clipping'){s.catTime+=dt;tickClaws(s,dt);return}
 if(s.scene==='boxStory'){s.catTime+=dt;tickBoxStory(s,dt);return}
 if(s.boxHome&&!obscured&&s.scene==='room'&&boxIdle(s,dt))return;
 if(!obscured&&s.house&&s.diary){
  if(!standardTrials.has(s))tickDoorstep(s,dt);
  if(!guidedTrials.has(s)&&!standardTrials.has(s)&&!skipMoleOffers.has(s))tickPace(s);
  trackGames(s);
 }
 if(s.visit)return tickVisit(s,dt);
 if(s.quiz)return tickQuiz(s,dt);
 if(s.relocation)return tickHousing(s,dt);
 if(s.thrill)return tickThrill(s,dt);
 if(s.diary?.flehmenWait)s.diary.flehmenWait=Math.max(0,s.diary.flehmenWait-dt);
 if(tickFlehmen(s,dt))return;
 const prior=s.flow,previous=s.outcome,groom=groomTime(s);
 const previousCat=s.kitchen?.outside&&(s.kitchen.dirt&1)&&s.scene==='room'?{...s.cat}:null;
 advanceHome(s,dt);
 if(groom>=0&&groom<1.5&&groomTime(s)>=1.5&&chooseFlehmen(s,'groom')){
  if(s.scene==='toy')s.toy.timer=1.5;
  else if(s.scene==='kitchen')s.kitchen.t=1.5;
  else s.life.time=1.5;
  startFlehmen(s,'groom');
 }
 if(s.house?.flehmen)return;
 if(!prior)roomTracks(s,previousCat);
 if(!previous&&s.outcome){
  witness(s,s.outcome);
  if(['stayed','alone'].includes(s.outcome))complete(s,'service');
  if(['called','early'].includes(s.outcome))complete(s,'returning');
 }
 if(!prior)watchDiary(s,dt,obscured,captionBusy);
}
function advanceHome(s,dt){
 if(s.flow)return tickFlow(s,dt);
 if(s.scene!=='kitchen'||!s.kitchen.run){advanceWallTime(s,dt)}
 s.catTime+=dt;
 // Resolve the invitation before the resting cat chooses its next activity.
 if(s.quizInvite)settleQuizInvite(s);
 if((s.house.awardPaper||s.house.awardBox)&&!awardCatHere(s)){
  delete s.house.awardPaper;delete s.house.awardBox;
 }
 if(s.scene!=='room')delete s.house.dodge;
 if(s.scene==='kitchen')return tickKitchen(s,dt);
 if(s.jigsaw)return tickJigsaw(s,dt);
 if(s.scene==='match')return tickMatch(s,dt);
 if(s.scene==='hug')return tickHug(s,dt);
 if(s.scene==='sniff')return tickSniff(s,dt);
 if(s.scene==='pet')return tickPet(s,dt);
 if(s.scene==='toy')return playToy(s,dt);
 if(s.scene!=='room')return;
 if(s.afterToy>0)s.afterToy=Math.max(0,s.afterToy-dt);
 s.age+=dt;s.cue=Math.max(0,s.cue-dt);
 tickCarton(s.life,dt);advanceParcel(s,dt);
 if(s.jigsaw)return;
 if(typeof seasonTick==='function'&&seasonTick(s,dt))return;
 if(s.life.phase==='lapDown'){momentTick(s,dt);return}
 if(roomDodge(s,dt))return;
 if(!s.action&&s.life.phase==='rest')visitCleanTray(s);
 if(s.chore&&mealInProgress(s))return eating(s,dt);
 if(s.chore==='scoop')return;
 if(s.chore==='mop')return;
 if(s.chore==='vacuum'){momentTick(s,dt);return}
 incidental(s);
 if(['checkpoint','grit'].includes(s.life.phase)){momentTick(s,dt);return}
 if(s.action==='pet'&&s.target){
  s.target.x=s.cat.x+(s.cat.x<180?43:-43);s.target.y=Math.min(s.cat.y+6,298);
 }
 if(s.target&&walk(s.p,s.target,s.action==='food'?90:144,dt)){
  s.target=null;
  if(s.action==='food')beginFlow(s,'focus');
  else if(Object.hasOwn(fixtures,s.action))arrive(s,s.action);
  else if(['door','box'].includes(s.action))useObject(s,s.action);
  else if(s.action==='pet'){
   if(dist(s.p,s.cat)<82)beginPet(s);
   else if(mealInProgress(s)&&typeof flash==='function')flash('今はごはんに夢中だ。');
  }
  s.action='';
 }
 if(s.scene==='room'&&!s.flow)checkFloor(s);
 if(s.scene==='room'&&!s.flow&&!s.chore&&!momentTick(s,dt)&&!tickTap(s,dt)&&!checkRoom(s,dt))eating(s,dt);
 if(s.scene==='room'&&['empty','done'].includes(s.meal))settle(s);
}
function validPlay(a,num,point){
 if(!a.origin)return a.origin===undefined&&['wait','watch','wiggle','jump','end'].includes(a.phase);
 const held=['hold','kick'].includes(a.phase);
 return point(a.origin)&&typeof a.right==='boolean'&&
  ['catches','misses','tugs','fun','pull','effort'].every(k=>num(a[k]))&&
  (held?point(a.pin):a.pin===null)&&(a.phase!=='slip'||point(a.release))&&
  (a.phase!=='miss'||num(a.land,360))&&a.phase!=='end';
}
function valid(s){
 if(!s||typeof validObservations==='function'&&!validObservations(s))return false;
 if(typeof validInbox==='function'&&!validInbox(s)||typeof validBulletins==='function'&&!validBulletins(s))return false;
 if(!validReview(s)||!validCoat(s?.coatId)||!validGuests(s)||!validVisit(s))return false;
 if(s.clinic!==undefined&&!validClinic(s))return false;
 if(!validNyasa(s)||!validOffer(s))return false;
 if(!validWatch(s)||!validCalendar(s)||!validWork(s)||!validFinance(s)||!validLiving(s))return false;
 if(s.awardDesks!==undefined&&!validAwardDesks(s))return false;
 if(!clawValid(s)||!validBoxHome(s)||!validHousing(s)||!validQuiz(s)||!validGoods(s))return false;
 const adoption=s?.adoption;
 if(s.firstMeeting!==undefined){
  const m=s.firstMeeting;
  if(!m||!adoption||Object.keys(m).length!==3||m[adoption.id]!==adoption.catSex||
    !litters.some(l=>Object.keys(kittens).every(key=>l[key]===m[key])))return false;
 }
 if(adoption!==undefined&&(!adoption||typeof adoption.id!=='string'||!Object.hasOwn(kittens,adoption.id)||
  (adoption.catSex!==undefined&&!['male','female'].includes(adoption.catSex))||!validTraits(adoption)||
  (adoption.chosenCoat===undefined?kittens[adoption.id].coat!==s.coatId:
   !knownCoat(adoption.chosenCoat)||adoption.chosenCoat!==s.coatId)||!validGrowth(adoption,s.day)||!['','male','female'].includes(adoption.gender)))return false;
 if(s.thrill!==undefined&&(!validThrill(s.thrill)||s.scene!==({nap:'room',toy:'toy',race:'kitchen'})[s.thrill.kind]||
   s.thrill.kind==='race'&&!s.kitchen?.run))return false;
 const choice=(v,...opts)=>opts.includes(v),num=(v,max=1e12)=>Number.isFinite(v)&&v>=0&&v<=max;
 const point=p=>p&&num(p.x,360)&&num(p.y,360);
 const a=s?.toy,c=s?.touch,l=s?.life,f=s?.contact;
 if(f!==undefined&&!(f&&num(f.trust,1)&&num(f.until)&&num(f.onset,200)&&
  choice(f.tone,'','open','quiet','cross')&&typeof f.rewarded==='boolean'))return false;
 if(l!==undefined&&!(l&&activities.includes(l.phase)&&num(l.time)&&(l.pawReadyAt===undefined||num(l.pawReadyAt))&&num(l.round)&&num(l.pause)&&
  (l.birdIn===undefined||l.birdIn===-1||num(l.birdIn,180))&&
  num(l.cooldown)&&typeof l.right==='boolean'&&point(l.wand)&&point(l.goal)&&
  choice(l.previous,'','floor','wormRoll','notice','zoom','rub','wash','fetch')))return false;
 if(c?.challenge!==undefined||c?.phase==='kickDuel'){
  if(s.scene!=='pet'||s.finger||s.napTouch||s.scent||c.mood!=='wrestle'||!['empty','done'].includes(s.meal))return false;
  if(c.challenge!==undefined&&(c.challenge!==true||!['handKick','free'].includes(c.phase)))return false;
 }
 if(c?.phase==='pat'||c?.phase==='patBite'){
  if(s.scene!=='pet'||s.finger||s.napTouch||s.scent||c.bristle||c.puff)return false;
 }
 if(c?.phase==='patBite'?!num(c.biteBow,1):c?.biteBow!==undefined)return false;
 if(c?.phase==='pat'){
  if(!Number.isInteger(c.pats)||c.pats<1||c.pats>9||!num(c.patTime,30)||c.timer>c.patTime)return false;
 }else if(c?.pats!==undefined||c?.patTime!==undefined)return false;
 if(c?.puff!==undefined&&!num(c.puff,1))return false;
 if(c?.showStrokes!==undefined&&(c.showStrokes!==true||c.phase!=='reverse'))return false;
 if(c&&(c.bristle!==undefined||c.settle!==undefined||c.phase==='reverse')&&
    (![1,2,3,4].includes(c.bristle)||!num(c.settle,settleSeconds)||!c.settle))return false;
 if(c?.flehmen!==undefined&&c.flehmen!==true)return false;
 if(c!==undefined&&!(c&&choice(s.nature,'','patient','sensitive','playful')&&
  choice(c.phase,'pat','patBite','reverse','idle','stroke','refuse','ask','calm','nip','bite','grab','handKick','free','kickDuel','content')&&(c.endless===undefined||typeof c.endless==='boolean')&&
  choice(c.mood,'',...petCases)&&num(c.timer)&&num(c.travel)&&num(c.requests)&&num(c.limit)))return false;
 return !!(s?.schema===1&&validKitchen(s)&&validDiary(s)&&validSocial(s)&&validPrivacy(s)&&validFan(s)&&!!moveReserve(s)===privacyRequired(s)&&(s.birdEnding===undefined||choice(s.birdEnding,'ankle','protest'))&&validFlow(s)&&(s.intro===undefined||s.intro===false||
  s.intro===true&&s.day===1&&s.meal==='empty'&&s.scene==='room'&&s.target===null)&&
  (s.greeting===undefined||num(s.greeting,20))&&typeof s.name==='string'&&s.name.trim()&&s.name.length<=16&&
  Number.isSafeInteger(s.day)&&s.day>=1&&s.day<=1e7&&choice(s.prior,'','alone',...outcomes)&&choice(s.outcome,'','alone',...outcomes)&&
  validJigsaw(s)&&validScent(s)&&choice(s.scene,'clipping','boxStory','jigsaw','room','kitchen','food','toy','pet','sniff','hug','match','care')&&choice(s.meal,'empty','done','return','eat','call','watch','follow','pause','solo')&&
  choice(s.range,'near','either','far')&&choice(s.gaze,'look','either','avert')&&
  choice(s.action,'','food','pet','door','box','seat','tray','water')&&point(s.p)&&point(s.cat)&&(s.target===null||point(s.target))&&
  point(a)&&(a.offer===undefined||s.scene==='toy'&&a.phase==='watch'&&num(a.offer,challengeDuration)&&a.offer>0&&hiddenPlume(a)&&!mealInProgress(s))&&(a.wand===undefined||a.wand===1)&&choice(a.phase,'wait','watch','wiggle','jump','end','hold','kick','slip','miss','sleep','groom','walk')&&validPlay(a,num,point)&&(s.afterToy===undefined||num(s.afterToy,3))&&choice(a.result,'','miss','catch','pass')&&
  num(a.timer)&&num(a.start)&&num(a.target,360)&&(!['jump','end'].includes(a.phase)||a.result==='pass'||num(a.land,360))&&
  ['look','near','solo','called','away','played','visiting','sleepy'].every(k=>typeof s[k]==='boolean')&&
  ['wait','age','cue','finger','catTime','clock','lead','deferred','holding','revision'].every(k=>num(s[k]))&&
  Number.isFinite(s.pet)&&s.pet>=-1&&s.pet<=2&&num(s.saved,8640000000000000)&&num(s.remaining,13)&&Array.isArray(s.log)&&s.log.length<=maxLogEntries&&s.log.every(t=>typeof t==='string'&&t.length<=160)&&
  (s.scene!=='food'||s.meal==='empty'||s.house&&!s.action&&!s.target)&&(s.meal!=='done'||s.remaining===0&&s.outcome));
}
