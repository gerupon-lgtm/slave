// The home match has no autonomous demo, and never reads standalone scores.
// In-flight inputs are transient. Completed exchanges and the final result
// are serialized together with the home that owns this particular match.
const matchBeat=60/156,fightCue=matchBeat*6,firstServe=matchBeat*8,matchHop=.58;
const reviewPhases=['reviewDive','review','verdict','objection'];
const reviewChance=.005,verdictTime=5;
function reviewing(a){return reviewPhases.includes(a.phase)}
function requestReview(a,random=Math.random){
 if(a.reviewed||a.plan!=='review'&&(a.plan||random()>=reviewChance))return false;
 a.reviewed=true;return true;
}
const matchScenes=['ready','intro','invite','stalk','warn','fake','pounce','hop','point',...reviewPhases,'award','leave','end'];
function newMatch(speed=1,plan=''){
 return {phase:'ready',t:0,speed,plan,me:0,cat:0,kind:'tap',wait:0,windup:0,feint:false,
  early:false,miss:false,open:0,held:false,load:0};
}
const challengeDuration=11,rollArrives=1.72,rollFetch=challengeDuration-3.9,rollToe=25;
const rollReach=challengeDuration-2.3;
// The invitation stays open as the cat comes to take back the ball.
function rollGoal(s){
 const side=s.life.right?1:-1;
 return {x:s.p.x-side*(rollToe+33*lifeSize(s)),y:s.p.y+6};
}
const moleOffers=['moveMole','boxMole','sofaMole','bedMole','wandMole'];
// Scripted event checks must reach the requested scene, including during setup.
const skipMoleOffers=new WeakSet();
function offerMole(s,kind,roll=Math.random()){
 if(skipMoleOffers.has(s)||typeof holidayResting==='function'&&holidayResting(s))return false;
 const rate=kind==='moveMole'?.65:kind==='boxMole'?.38:kind==='wandMole'?.18:.12;
 if(s.action||s.chore||s.quiz||s.relocation||s.thrill||!['empty','done'].includes(s.meal)||
    roll>=(typeof holidayOdds==='function'?holidayOdds(s,rate):rate))return false;
 if(kind==='wandMole')s.toy.offer=challengeDuration;
 else inviteDuel(s,kind);
 return true;
}
function dojoOffer(s){
 if(s.scene==='toy'&&s.toy.offer)return 'wandMole';
 if(s.scene==='pet'&&s.touch.phase==='kickDuel')return 'kickDuel';
 return s.scene==='room'&&roomChallenges.includes(s.life.phase)?s.life.phase:'';
}
function inviteDuel(s,phase){
 const l=s.life;
 // Preserve a walking destination while the cat blocks the way.
 l.goal={...(s.target||s.p)};s.target=null;l.right=s.p.x>s.cat.x;
 // Make space for the ball and the cat even against a side wall.
 if(phase==='rollBall'&&s.house)s.house.ballAt=Math.max(s.house.ballAt||0,s.age+270);
 if(phase==='rollBall')l.right=s.p.x>286||s.p.x>=74&&l.right;
 roomPhase(l,phase);
}
function passDuel(s,elapsed=false){
 const kind=dojoOffer(s);
 if(!kind)return;
 s.house.inviteQuietUntil=s.age+12;
 if(elapsed)note(s,diaryLines.whim[kind]);
 if(kind==='wandMole'){delete s.toy.offer;changeToy(s.toy,'wiggle');return}
 if(kind==='kickDuel'){touchPhase(s.touch,'idle');return}
 const l=s.life;
 if(dist(l.goal,s.p)>1)s.target={...l.goal};
 if(kind==='boxMole'){l.goal={x:135,y:234};roomPhase(l,'boxOut');return}
 if(kind==='bedMole'){roomPhase(l,'lapHop');return}
 if(kind==='againDuel'&&elapsed){
  l.previous='fetch';s.greeting=20;roomPhase(l,'fetch');
 }else restCat(s,3);
}
// Capture freshness on entry, so the speed selector need not be rushed.
function dojoEntry(s,plan=''){
 const a=newMatch(1,plan),claws=s.life.lastClaws;
 if(claws&&claws.day===s.day&&s.catTime>=claws.time&&s.catTime-claws.time<=20)a.polished=true;
 return a;
}
function enterMatch(s,plan=''){
 if(dojoOffer(s)==='karuta'||s.finger||!['empty','done'].includes(s.meal))return false;
 const offer=dojoOffer(s);
 if(offer){
  ensureNature(s);
  if(offer==='wandMole')s.toy=toy();
  stopActivity(s);s.target=null;s.action='';
 }else if(s.scene!=='pet'||petLocked(s.touch))return false;
 s.touch=newTouch();s.pet=0;s.scene='match';s.match=offer==='rollBall'?newReceive():moleOffers.includes(offer)?newMole():dojoEntry(s,plan);return true;
}
function matchTime(a){return [.54,.36,.26][a.speed]}
function matchPhase(a,k){a.phase=k;a.t=0}
function matchFinal(a){return a.me===3||a.cat>=3||a.mole?.result==='sleep'}
// The result can be certain before the score animation catches up.
function nextHandPending(a){return a.phase==='point'||a.phase==='award'||a.phase==='hop'||a.phase==='pounce'&&a.miss}
// Dojo, mouse race and rally count from the start of the result scene.
const rematchDelaySeconds=1;
function matchResultDuration(a){return a.ball?3.45:rematchDelaySeconds}
function matchLocked(a){
 if(a.phase==='occupy'||a.phase==='moleHit'||reviewing(a)||a.ball&&['caught','checkCatch','fumble','walkOff'].includes(a.phase))return true;
 if(a.phase==='hop')return a.cat===2;
 if(a.phase==='pounce'&&a.miss)return a.me===2;
 return matchFinal(a)&&(a.phase==='point'||a.phase==='award'||a.t<matchResultDuration(a));
}
function handAvailable(a){
 return !matchLocked(a)&&(a.phase==='intro'||a.phase==='invite'||nextHandPending(a));
}
function nextHandSeconds(a){
 const delay=a.phase==='hop'?matchHop:a.phase==='pounce'?matchTime(a):0;
 return (Math.ceil(Math.max(0,delay+matchCool(a)-a.t)*10)/10).toFixed(1);
}
function matchCool(a){return a.miss&&!matchFinal(a)?.68:1.42}
function serveHand(a){
 a.kind=['tap','bite','double'][a.me+a.cat]||(Math.random()<.44?'bite':'tap');
 a.wait=[1.05,.72,.51][a.speed]+.43*Math.random();
 a.windup=[.54,.38,.30][a.speed]+Math.random()*.68;
 a.feint=Math.random()<[.22,.39,.54][a.speed];
 a.early=a.miss=false;matchPhase(a,'stalk');
}
function holdHand(a){
 if(a.mole||a.ball||a.held||!handAvailable(a))return false;
 a.held=true;if(a.phase==='invite')serveHand(a);return true;
}
function pullHand(a,random=Math.random){
 if(!a.held)return;
 a.held=false;
 if(['stalk','warn','fake'].includes(a.phase)){
  a.early=true;a.miss=false;matchPhase(a,'hop');
 }else if(a.phase==='pounce'&&!a.miss&&a.t<matchTime(a)){
  a.miss=true;
  // Decide once, before accepting any hold for the next exchange.
  if(requestReview(a,random)){
   a.phase='reviewDive'; // keep the current paw trajectory
  }
 }
}
function pauseHand(a){
 if(!a)return;
 a.held=false;
 if(['stalk','warn','fake'].includes(a.phase)||a.phase==='pounce'&&!a.miss){
  matchPhase(a,'invite');a.open=0;
 }
}
function recordMole(s){
 const won=s.match.me===3,key=won?'moleWins':'moleCatWins';
 complete(s,'mole',0);
 s.diary[key]=(s.diary[key]||0)+1;
 note(s,s.match.mole.result==='sleep'?diaryLines.play.moleSleep:
  won?diaryLines.play.moleWin:diaryLines.play.moleCat);
}
function judgeHand(s,random=Math.random){
 const a=s.match,d=s.diary;
 const award=a.phase==='verdict'||a.phase==='objection';
 const scoring=a.mole?['moleHit']:a.ball?['caught','fumble']:['hop','pounce'];
 if(matchFinal(a)||!award&&!scoring.includes(a.phase))return;
 if(award)a.miss=false;
 if(a.miss)a.me++;else a.cat+=['paw','decoy'].includes(a.mole?.result)?2:1;
 matchPhase(a,award?'award':'point');
 // Only a settled score spends the day's reward, never a walk-off.
 if(matchFinal(a)&&a.ball)complete(s,'ball',0);
 if(a.mole){
  a.streak=a.miss?(a.streak||0)+1:0;
  if(matchFinal(a))recordMole(s);
  // At most one draw, on reaching two total points. Save the decision
  // with this point so reopening a game never triggers another draw.
  else if(!award&&!a.plan&&a.cat+a.me===2&&random()<.005)a.napNext=true;
  return;
 }
 if(a.ball){
  if(matchFinal(a))recordBall(s,a.cat===3);
  return;
 }
 if(a.miss)d.sulks=Math.min(3,(d.sulks||0)+1);
 if(a.cat===3){
  d.catWins=(d.catWins||0)+1;d.sulks=0;note(s,s.name+diaryLines.dojo.win);
 }else if(a.me===3){
  d.myWins=(d.myWins||0)+1;note(s,diaryLines.dojo.dodge);
 }
 if(matchFinal(a)){a.held=false;dojoCredit(s,a.cat===3)}
}
function tickMatch(s,dt){
 const a=s.match,m=a.phase;
 if(a.receive)return;
 a.t+=dt;
 if(a.mole&&!reviewing(a))return tickMole(s);
 if(a.ball&&!reviewing(a))return tickBall(s);
 const exposing=m==='pounce'||m==='hop'||m==='point'&&a.t<(a.miss?.26:.64);
 // A hold before Fight is only a reservation. The cat still waits for firstServe.
 const reach=exposing?!a.miss&&!a.early:a.held;
 const handDt=m==='intro'?clamp(a.t-fightCue,0,dt):dt;
 a.open=clamp(a.open+(reach?1:-1)*handDt*7.5,0,1);
 if(m==='intro'&&a.t>=firstServe){delete a.polished;if(a.held)serveHand(a);else matchPhase(a,'invite')}
 else if(m==='invite'&&a.t>=10)matchPhase(a,'leave');
 else if(m==='stalk'&&a.t>=a.wait)matchPhase(a,'warn');
 else if(m==='warn'&&a.t>=a.windup)matchPhase(a,a.feint?'fake':'pounce');
 else if(m==='fake'&&a.t>=.39){a.feint=false;a.windup=.24+.61*Math.random();matchPhase(a,'warn')}
 else if(m==='pounce'&&a.t>=matchTime(a)||m==='hop'&&a.t>=matchHop)judgeHand(s);
 else if(m==='reviewDive'&&a.t>=matchTime(a))matchPhase(a,'review');
 else if(m==='review'&&a.t>=2.6)matchPhase(a,'verdict');
 else if(m==='verdict'&&a.t>=verdictTime||m==='objection'&&a.t>=2.2)judgeHand(s);
 else if((m==='point'||m==='award')&&a.t>=matchCool(a)){
  if(matchFinal(a))matchPhase(a,'end');
  else if(a.cat===1&&a.me===1&&(a.plan==='bored'||a.plan===''&&Math.random()<.14)){
   a.held=false;matchPhase(a,'leave');s.house.encore=true;
  }else if(a.held)serveHand(a);
  else matchPhase(a,'invite');
 }else if(m==='leave'&&a.t>=2.4){
  note(s,s.name+diaryLines.dojo.bored);exitMatch(s);
 }
}
function exitMatch(s){
 const a=s.match;if(!a||matchLocked(a))return;
 delete s.match;s.scene='room';restCat(s,4);
 if(!a.mole&&!a.ball&&a.me>0&&a.cat<3)offended(s);
}
function validMatch(s){
 const a=s.match,d=s.diary;
 if(!['sulks','catWins','myWins','ballCatWins','ballWins','moleWins','moleCatWins','karutaWins','karutaCatWins'].every(k=>d[k]===undefined||Number.isSafeInteger(d[k])&&d[k]>=0&&d[k]<=(k==='sulks'?3:1e9)))return false;
 if(d.receiveBest!==undefined&&(!Array.isArray(d.receiveBest)||d.receiveBest.length!==3||!d.receiveBest.every(receiveCount)))return false;
 if(s.scene!=='match')return a===undefined;
 if(a?.receive!==undefined)return validReceive(a)&&['empty','done'].includes(s.meal);
 if(!a||!(a.mole?moleScenes:a.ball?ballScenes:matchScenes).includes(a.phase)||!['','bored','finish','review'].includes(a.plan)||!['empty','done'].includes(s.meal)||
  ![0,1,2].includes(a.speed)||!['tap','bite','double'].includes(a.kind)||
  !['t','load','wait','open','windup'].every(k=>Number.isFinite(a[k])&&a[k]>=0&&a[k]<1e9)||
  a.open>1||a.wait>2||a.windup>2||!['early','held','miss','feint'].every(k=>typeof a[k]==='boolean')||
  ![a.me,a.cat].every(n=>Number.isInteger(n)&&n>=0)||a.me>3||a.cat>(a.mole?4:3)||a.me===3&&a.cat>=3)return false;
 if(a.napNext!==undefined&&(a.napNext!==true||!a.mole||a.phase!=='point'||a.cat+a.me!==2))return false;
 if(a.polished!==undefined&&(a.polished!==true||a.mole||a.ball||!['ready','intro'].includes(a.phase)))return false;
 if(a.reviewed!==undefined&&typeof a.reviewed!=='boolean')return false;
 if(a.mole!==undefined&&!validMole(a))return false;
 if(a.ball!==undefined&&!validBall(a,d))return false;
 if(reviewing(a))return a.reviewed===true&&a.miss&&!a.early&&!a.held&&!matchFinal(a);
 if(a.phase==='award'&&(!a.reviewed||a.miss||a.early||!a.cat||a.me===3))return false;
 if(matchFinal(a))return ['point','award','occupy','end'].includes(a.phase)&&!!d[a.mole?(a.me===3?'moleWins':'moleCatWins'):a.ball?(a.me===3?'ballWins':'ballCatWins'):(a.me===3?'myWins':'catWins')];
 return a.phase!=='end';
}

// Saved games from before v0.78 and the original T84 checks keep the old rules.
function newReceive(){
 return {...newBall(),receive:{stage:'ready'}};
}
function receiveCount(n){return Number.isSafeInteger(n)&&n>=0&&n<=1e9}
const receiveGoal=3;
// Schedule at most one distraction. A short match can end before it arrives.
function rallyMousePitch(roll=Math.random){
 return roll()<1/3?6+Math.floor(roll()*5):0;
}
function rareHiss(distance,since,roll=Math.random){
 return Math.abs(distance)<10&&since>=12&&roll()<.08;
}
function validFlight(shot){
 return shot&&Number.isFinite(shot.goalX)&&shot.goalX>=0&&shot.goalX<=360&&
  Number.isFinite(shot.duration)&&shot.duration>0&&shot.duration<=1&&
  Number.isFinite(shot.reaction)&&shot.reaction>=0&&shot.reaction<shot.duration&&
  [-1,0,1].includes(shot.dir)&&typeof shot.slicing==='boolean'&&
  Number.isFinite(shot.travel)&&Math.abs(shot.travel)<=360&&
  Number.isFinite(shot.bend)&&Math.abs(shot.bend)<=60&&/^#[0-9a-f]{6}$/i.test(shot.color);
}
function validReceive(a){
 const b=a.receive;
 if(!b||a.mole!==undefined||!a.ball||a.ball.kind!=='roll'||a.ball.contact!==0||a.held||
    a.me!==0||a.cat!==0||a.t!==0||![0,1,2].includes(a.speed))return false;
 if(b.stage==='ready')return a.phase==='ready';
 const legacy=b.catPoints===undefined;
 if(legacy){
  if(![0,1,2,3].includes(b.lives)||b.stage==='pass'||
     (b.stage==='end'?b.lives!==0:!b.lives&&!['wait','miss'].includes(b.stage)))return false;
 }else{
  const top=Math.max(b.points,b.catPoints),done=!b.drill&&top===receiveGoal;
  if(typeof b.drill!=='boolean'||typeof b.mouseOn!=='boolean'||
     ![b.catPoints,b.skill,b.mouseWins,b.drillHigh].every(receiveCount)||
     b.points!==b.skill+b.mouseWins||b.cards>b.catPoints||
     ![-1,0,1].includes(b.lastTravel)||!Number.isFinite(b.tailSide)||Math.abs(b.tailSide)>1||
     ![0,1,2,3,4].includes(b.footBeat)||
     (b.drill?(b.mode!=='soft'||b.drillHigh<b.record||b.mouseWins||b.stage==='end'):
      (top>receiveGoal||Math.min(b.catPoints,b.points)>=receiveGoal))||
     (done?!['pass','winner','hiss','miss','wait','end'].includes(b.stage):b.stage==='end')||
     (['back','pass'].includes(b.stage)?!validFlight(b.shot):b.shot!==null))return false;
 }
 // v0.78 saves predate the mouse and the player's score.
 if(!legacy||b.points!==undefined||b.nextMouse!==undefined||b.stage==='winner'){
  if(!receiveCount(b.points)||b.points>b.count||!receiveCount(b.nextMouse)||
     (legacy||b.mouseOn&&!b.drill?b.nextMouse<b.count||b.nextMouse>b.count+10:b.nextMouse!==0)||
     b.stage==='pass'&&(b.bonk||!b.rally)||
     b.stage==='winner'&&(b.nextMouse!==b.count||b.bonk||!b.rally))return false;
 }
 if(!['set','back','pass','hold','in','miss','wait','hiss','winner','end'].includes(b.stage)||
   a.phase!==(b.stage==='end'?'result':'rally')||
   !['mix','soft','power','direct','curve'].includes(b.mode)||
   !['soft','power','direct','curve'].includes(b.type)||
   !['ready','queued','shown'].includes(b.treat)||b.treat==='shown'&&b.stage!=='hold'||
   ![b.rally,b.record,b.count,b.cards].every(receiveCount)||b.record<b.rally||
   ![0,1,2].includes(b.stockCount))return false;
 return ['fake','bonk','announced'].every(k=>typeof b[k]==='boolean')&&
   ['side','oldSide','hook'].every(k=>[1,-1].includes(b[k]))&&
   Number.isFinite(b.catchX)&&Math.abs(b.catchX)<=(legacy?1:2)&&
   ['player','fromX','target'].every(k=>Number.isFinite(b[k])&&Math.abs(b[k])<=1)&&
   ['catX','oldCat','impactX'].every(k=>Number.isFinite(b[k])&&b[k]>=0&&b[k]<=360)&&
   Number.isInteger(b.lastCard)&&b.lastCard>=-12&&b.lastCard<=b.count&&
   b.dur>0&&b.dur<4&&Number.isFinite(b.dur)&&Number.isFinite(b.t)&&b.t>=0&&b.t<=b.dur;
}
function receiveResult(v){
 const a=v.match;
 if(a?.phase!=='rally'||a.receive?.stage!=='end')return;
 a.phase='result';
 complete(v,'ball',0);
 const {points,catPoints,record}=a.receive;
 note(v,'猫と下僕とラリーと　下僕 '+points+' 対 '+catPoints+' '+v.name+'。'+(points>catPoints?'下僕':v.name)+'の勝ち！　最長'+record+'ラリー。');
}

// Bounce catch. The selected return and contact time survive pause and restore.
// Controls and scoring are independent of the dojo. Reviews use its clock.
const ballScenes=['ready','serveBall','toss','aim','returnBall','caught','checkCatch','fumble','passBall','claim','walkOff','retired',
 'review','verdict','objection','award','point','end'];
const ballKinds=['roll','drive','delay','skip','keep','leave'];
function newBall(speed=1,plan=''){
 return {...newMatch(speed,plan),ball:{kind:'roll',contact:0}};
}
function validBall(a,d){
 const b=a.ball;
 if(!b||!ballKinds.includes(b.kind)||!Number.isFinite(b.contact)||b.contact<0||b.contact>1||a.held||a.plan==='bored')return false;
 if(b.tossAt!==undefined&&(!Number.isFinite(b.tossAt)||b.tossAt<0||b.tossAt>tossTime))return false;
 if(['retired','walkOff'].includes(a.phase)&&b.kind!=='leave')return false;
 if(a.phase==='retired'&&a.cat>a.me&&!d.ballCatWins)return false;
 if(a.phase==='passBall'&&b.kind!=='skip'||a.phase==='claim'&&b.kind!=='keep')return false;
 if(a.phase==='checkCatch'&&(!a.reviewed||!a.miss))return false;
 if(a.phase==='caught'&&!a.miss||a.phase==='fumble'&&a.miss)return false;
 if(['returnBall','caught','checkCatch','review','verdict','objection','award'].includes(a.phase)&&!['roll','drive','delay'].includes(b.kind))return false;
 return true;
}
function recordBall(s,cat){
 const key=cat?'ballCatWins':'ballWins';
 s.diary[key]=(s.diary[key]||0)+1;
 note(s,diaryLines.play[cat?'ballCat':'ballWin']);
}
const tossTime=.76,catchStart=.53;
function returnTimeBall(a){return [1.32,1,.8][a.speed]*(a.ball.kind==='drive'?.68:1)}
function canCatch(a){return a.phase==='returnBall'&&a.t>=catchStart*returnTimeBall(a)&&a.t<returnTimeBall(a)}
function throwBall(a,forced=''){
 if(a.phase!=='serveBall')return;
 const roll=Math.random(),canLeave=a.me+a.cat>0&&Math.max(a.me,a.cat)<2;
 if(forced==='leave'&&!canLeave)forced='keep';
 a.ball.kind=forced||(roll<.32?'roll':roll<.59?'drive':roll<.77?'delay':roll<.91?'skip':
  roll>=.97&&canLeave?'leave':'keep');
 a.wait=.36+.48*Math.random()+(a.ball.kind==='delay'?.85:0);
 delete a.ball.tossAt;
 a.ball.contact=0;a.miss=a.early=false;
 matchPhase(a,'toss');
}
function canReachBall(a){return ['toss','aim','returnBall','passBall','claim'].includes(a.phase)}
function reachBall(a,random=Math.random){
 if(!canReachBall(a))return;
 a.miss=canCatch(a);a.early=!a.miss;
 if(a.phase==='toss')a.ball.tossAt=a.t;
 a.ball.contact=a.phase==='returnBall'?Math.min(1,a.t/returnTimeBall(a)):0;
 matchPhase(a,!a.miss?'fumble':requestReview(a,random)?'checkCatch':'caught');
}
function tickBall(s){
 const a=s.match,m=a.phase,b=a.ball;
 if(m==='toss'&&a.t>=tossTime)matchPhase(a,'aim');
 else if(m==='aim'&&a.t>=a.wait){
  matchPhase(a,({skip:'passBall',keep:'claim',leave:'walkOff'})[b.kind]||'returnBall');
 }else if(m==='returnBall'&&a.t>=returnTimeBall(a)){
  b.contact=1;matchPhase(a,'fumble');
 }else if((m==='caught'||m==='checkCatch')&&a.t>=.42){
  if(m==='checkCatch')matchPhase(a,'review');
  else judgeHand(s);
 }else if(m==='fumble'&&a.t>=.44)judgeHand(s);
 else if((m==='award'||m==='point')&&a.t>=1.35)matchPhase(a,matchFinal(a)?'end':'serveBall');
 else if((m==='passBall'||m==='claim')&&a.t>=1.75)matchPhase(a,'serveBall');
 else if(m==='walkOff'&&a.t>=2){
  if(a.cat>a.me)recordBall(s,true);
  else note(s,diaryLines.play.ballAway);
  matchPhase(a,'retired');
 }
}

// 下僕、そこ！  Keep the layout and settled contact in the save. A tap is
// accepted only in the open phase; a resumed hit never rolls for review again.
const catFalseStartScenes=['catEarly','catInquiry','catClear'];
const faceReturnTime=.6;
const moleScenes=[...catFalseStartScenes,'occupy','faceReturn','ready','watchHoles','pop','moleHit','review','verdict','objection','award','point','end'];
const moleKinds=['mouse','block','carry','pin','face'];
const moleSlots=[0,1,2];
function newMole(speed=1,plan=''){
 return {...newMatch(speed,plan),mole:{kind:'mouse',reserved:0,target:1,tap:-1,result:''}};
}
const moleRanges=[[1.05,1.55],[.64,1.03],[.42,.74]];
// Replace only ordinary mice with a quick snatch, once per match at most.
const moleBurstRanges=[null,[.26,.36],[.22,.31]];
function moleCarrying(b){
 return b.result==='carry'||(b.burst&&b.result==='tie');
}
// Accept in-progress rounds saved before the difficulty adjustment.
const savedMoleRanges=[[.9,1.95],[.55,1.4],[.35,.95]];
// The final 1/30 s remains a simultaneous touch, won by the cat.
function moleTapEnd(a){return moleLimit(a)-1/30}
function moleHint(a){
 if(a.speed!==0||a.phase!=='pop'||a.mole.kind==='face'||a.mole.kind==='pin'&&a.t<.56||a.t>=moleTapEnd(a))return -1;
 return a.mole.target;
}
function nextMole(a,forced='',random=Math.random,nature=''){
 // Choose once so reloads and animation frames never reroll a race.
 const playful=nature==='playful',careful=nature==='sensitive';
 const u=random(),reserved=Math.floor(3*random());
 const comeback=(a.streak||0)>=2;
 const burstEnd=a.speed===1?(comeback?.89:.77):(comeback?.95:.83);
 const burst=a.speed>0&&!a.burstUsed&&(forced?forced==='burst':u>=.59&&u<burstEnd);
 const kind=burst?'carry':forced||(comeback?'mouse':u<.16?'block':u<.33?'carry':u<.46?'pin':u<.59?'face':'mouse');
 a.mole={kind,reserved,target:(reserved+1+Math.floor(2*random()))%3,tap:-1,result:''};
 const b=a.mole,[lo,hi]=(burst?moleBurstRanges:moleRanges)[a.speed],roll=random();
 if(burst)b.burst=true;
 b.delay=lo+(hi-lo)*(playful?roll*roll:careful?Math.sqrt(roll):roll);
 b.fumble=kind==='mouse'&&random()<(playful?.24:careful?.04:.1);
 b.chase=kind==='mouse'&&random()<(playful?.32:.16);
 b.double=kind==='mouse'&&(a.streak||0)>=2;
 // The decoy uses the last part of the existing wait. Only the real mouse
 // starts the timer, sound, easy hint and simultaneous-touch window.
 if(forced==='echo'||(!forced&&!comeback&&!a.echoUsed&&u>=.95)){
  b.kind='mouse';b.echo=true;b.fumble=b.chase=false;a.echoUsed=true;
 }
 // One roll per preview, preserved on reload. Never repeat on the replay.
 if(!forced&&!b.echo&&!catFalseStartScenes.includes(a.phase)){
  const roll=random();
  if(roll<.05)b.falseStart=roll<.005?'inquiry':'plain';
 }
 a.wait=[1.38,1.1,.87][a.speed]+random()*.26;
 a.miss=false;
 matchPhase(a,'watchHoles');
}
function moleStrike(a){
 const b=a.mole;
 // delay used to end at the centre. Score on the leading edge, before
 // the follow-through. Short attacks have proportionally shorter swings.
 const delay=b.delay??[1.65,1.14,.83][a.speed];
 return delay-Math.min(.12,delay*.2)+(b.kind==='pin'?.56:0);
}
function moleLimit(a){
 return a.mole.kind==='face'?1.45:moleStrike(a)+(a.mole.fumble?.52:0);
}
function molePaw(b,i){return i===b.reserved||b.kind==='block'&&i!==b.target}
function decoyUp(a){
 const left=a.wait-a.t;
 return a.mole.echo&&left<=.60&&left>=.09;
}
function hitMole(a,i,random=Math.random){
 if(!moleSlots.includes(i)||!['watchHoles','pop'].includes(a.phase))return;
 const b=a.mole;
 b.tap=i;b.at=a.t;
 // No target has appeared yet. Even the reserved hole costs just one point.
 if(a.phase==='watchHoles'){
  delete b.falseStart;
  b.result=i===b.target&&decoyUp(a)?'decoy':'early';a.miss=false;matchPhase(a,'moleHit');return;
 }
 b.result=i===b.target&&b.kind!=='face'&&a.t>=moleTapEnd(a)?'tie':molePaw(b,i)?'paw':i!==b.target?'empty':
  b.kind==='face'?'face':b.kind==='pin'&&a.t<.56?'pin':'first';
 a.miss=b.result==='first';
 matchPhase(a,a.miss&&requestReview(a,random)?'review':'moleHit');
}
const occupationTime=2.5;
function occupyBoard(s){
 const a=s.match;
 delete a.napNext;
 a.mole={kind:'mouse',reserved:0,target:1,tap:-1,result:'sleep'};
 a.miss=false;
 matchPhase(a,'occupy');
 recordMole(s);
}
function tickMole(s){
 const a=s.match,b=a.mole;
 if(a.phase==='occupy'){
  if(a.t>=occupationTime)matchPhase(a,'end');
  return;
 }
 if(a.phase==='faceReturn'){
  if(a.t>=faceReturnTime)nextMole(a,'',Math.random,s.nature);
  return;
 }
 if(a.phase==='watchHoles'&&b.falseStart&&a.t>=a.wait*.65)matchPhase(a,'catEarly');
 else if(a.phase==='catEarly'&&a.t>=3.4){
  if(b.falseStart==='inquiry')matchPhase(a,'catInquiry');
  else nextMole(a,'',Math.random,s.nature);
 }
 else if(a.phase==='catInquiry'&&a.t>=2)matchPhase(a,'catClear');
 else if(a.phase==='catClear'&&a.t>=2.5)nextMole(a,'',Math.random,s.nature);
 else if(a.phase==='watchHoles'&&a.t>=a.wait){
  // A false start by either player does not consume the quick snatch.
  if(b.burst)a.burstUsed=true;
  matchPhase(a,'pop');
 }
 else if(a.phase==='pop'&&a.t>=moleLimit(a)){
  if(b.kind==='face'){matchPhase(a,'faceReturn');return}
  b.result=b.kind==='carry'?'carry':'late';
  matchPhase(a,'moleHit');
 }else if(a.phase==='moleHit'&&a.t>=.5)judgeHand(s);
 else if(['point','award'].includes(a.phase)&&a.t>=1.55){
  if(matchFinal(a))matchPhase(a,'end');
  else if(a.napNext)occupyBoard(s);
  else nextMole(a,'',Math.random,s.nature);
 }
}
function validMole(a){
 const b=a.mole;
 if(a.streak!==undefined&&(!Number.isInteger(a.streak)||a.streak<0||a.streak>a.me))return false;
 if(a.burstUsed!==undefined&&(a.burstUsed!==true||!a.speed))return false;
 if(a.echoUsed!==undefined&&a.echoUsed!==true)return false;
 if(b?.echo!==undefined&&(b.echo!==true||!a.echoUsed||b.kind!=='mouse'||b.falseStart||b.double||b.fumble||b.chase))return false;
 if(b?.burst!==undefined){
  const appeared=!['watchHoles',...catFalseStartScenes].includes(a.phase)&&b.result!=='early';
  if(b.burst!==true||b.kind!=='carry'||!a.speed||appeared!==!!a.burstUsed||
     b.delay===undefined||b.double||b.chase||b.fumble)return false;
 }
 const [lo,hi]=(b?.burst?moleBurstRanges:savedMoleRanges)[a.speed];
 if(b?.delay!==undefined&&(!Number.isFinite(b.delay)||b.delay<lo||b.delay>hi||
    ![b.fumble,b.chase,b.double].every(x=>typeof x==='boolean')))return false;
 if(b?.at!==undefined&&(!Number.isFinite(b.at)||b.at<0||b.at>3))return false;
 if(!b||a.ball!==undefined||a.held||a.early||a.plan==='bored'||!moleKinds.includes(b.kind)||
    !moleSlots.includes(b.reserved)||!moleSlots.includes(b.target)||b.reserved===b.target||
    !(b.tap===-1||moleSlots.includes(b.tap)))return false;
 if(a.phase==='occupy'||b.result==='sleep')return b.result==='sleep'&&b.kind==='mouse'&&b.tap===-1&&
  !b.falseStart&&!b.echo&&!a.miss&&a.cat+a.me===2&&(a.phase==='end'||a.phase==='occupy'&&a.t<occupationTime);
 if(b.falseStart!==undefined||catFalseStartScenes.includes(a.phase)){
  return ['plain','inquiry'].includes(b.falseStart)&&
   (['watchHoles','catEarly'].includes(a.phase)||b.falseStart==='inquiry'&&['catInquiry','catClear'].includes(a.phase))&&
   b.result===''&&b.tap===-1&&b.at===undefined&&!a.miss;
 }
 if(a.phase==='faceReturn')return b.kind==='face'&&a.t<faceReturnTime&&!a.miss&&b.tap===-1&&b.result===''&&b.at===undefined;
 if(['ready','watchHoles','pop'].includes(a.phase))return b.result===''&&b.tap===-1&&!a.miss&&
   (a.phase!=='ready'||!a.me&&!a.cat&&!a.reviewed);
 if(reviewing(a)||a.phase==='award'){
  if(b.result!=='first')return false;
 }
 if(b.result==='decoy')return !!b.echo&&b.tap===b.target&&a.wait-b.at<=.60&&a.wait-b.at>=.09&&!a.miss&&a.me<3&&
  (a.phase==='moleHit'||a.cat>=2&&['point','end'].includes(a.phase));
 if(a.cat===4&&b.result!=='paw')return false;
 if(b.result==='first')return b.tap===b.target&&b.kind!=='face'&&(a.miss||a.reviewed&&['award','end'].includes(a.phase));
 if(a.miss)return false;
 if(b.tap===-1)return b.kind!=='face'&&b.result===(b.kind==='carry'?'carry':'late');
 if(b.result==='early')return b.at!==undefined&&b.at<a.wait&&a.me<3&&
  (a.phase==='moleHit'||a.cat>0&&['point','end'].includes(a.phase));
 if(b.result==='tie')return b.tap===b.target&&b.kind!=='face';
 if(molePaw(b,b.tap))return b.result==='paw';
 if(b.tap!==b.target)return b.result==='empty';
 return ['face','pin'].includes(b.kind)&&b.result===b.kind;
}
