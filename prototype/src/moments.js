// One-room activities use the existing cat clock and walking routes.
// A trial chooses the initial situation. It never awards a separate result.
const sitting=['sitDown','lapHop','onLap','bellyUp'];
const hiddenCat=['underSofa','watchFeet','scratch'];
// Keep the sleeping room pose and its visit reason intact during the close-up.
const tailHits=[1.62,2.87];
// Replies run on their own clock so the same sleeping pose resumes afterwards.
const napDurations={tail:2.1,blink:4.9,ear:2.2,still:2.4};
const napHit=1.05;
function asleep(l){
 const {phase:m,time:t}=l;
 if(m==='bowlSleep'||m==='onLap')return t>=1.1;
 if(m==='bellyUp')return t>=1.7;
 if(m==='mat-curl'||m==='bed-chin')return t>=1.1&&t<=goodsStories[m][4]-1.1;
 if(pillowStory(m))return t>=1.5&&(!!l.napReply||t<roomStories[m][4]-.52);
 return (m==='sun-patch'||m==='veranda')&&t>0&&(t<2.69||t%2.7>=.61);
}
function sleepingAnswer(s,roll){
 const l=s.life;
 if(l.napReply)return true;
 if(!asleep(l))return false;
 ensureNature(s);newFeeling(s);
 const tail=s.contact.tone==='cross'?.5:s.nature==='sensitive'?.37:.24;
 const blink=s.contact.tone==='cross'?.1:s.nature==='patient'||s.contact.tone==='open'?.38:.24;
 const kind=roll<tail?'tail':roll<tail+blink?'blink':roll<tail+blink+.2?'ear':'still';
 l.napReply={kind,t:0};return true;
}
function validNapReply(a){
 return !!a&&typeof a.kind==='string'&&Object.hasOwn(napDurations,a.kind)&&Number.isFinite(a.t)&&a.t>=0&&a.t<=napDurations[a.kind];
}
function tickNapReply(s,dt){
 const a=s.life.napReply;
 a.t+=dt;
 if(a.kind==='blink'&&a.t>=4.12&&a.t-dt<4.12){
  note(s,diaryLines.gesture.sleepBlink);witness(s,'silent');
 }
 if(a.kind==='tail'&&a.t>=napHit&&a.t-dt<napHit)note(s,diaryLines.gesture.sleepTail);
 if(a.t>=napDurations[a.kind])delete s.life.napReply;
}
const napPets=['purr','peek','belly','bite','leave'];
const napSniffs={still:'bliss',ear:'bliss',tail:'zen',push:'escape',swat:'escape'};
function enterNap(s,pet){
 if(s.scene!=='room'||s.life.phase!=='bowlSleep'||s.action||s.chore)return false;
 delete s.life.napReply;
 s.target=null;s.finger=0;s.pet=0;s.touch=newTouch();s.scene='pet';
 s.life.time=Math.max(1.3,s.life.time);
 s.napTouch={pet:pet||'purr',t:0,total:0,x:180,y:185,active:false};
 return true;
}
function napStroke(s,length,point,roll){
 const a=s.napTouch;
 if(!length||a.pet==='bite'||a.pet==='leave')return false;
 if(!a.active){
  const u=roll??Math.random();
  a.pet=u<.48?'purr':u<.77?'peek':'belly';a.active=true;
  if(isPurring(s))note(s,diaryLines.touch.purr);
 }
 a.t=0;a.total+=length;
 if(point){a.x=point.x;a.y=point.y}
 if(a.total>=(s.nature==='sensitive'?385:605)){
  a.pet=Math.random()<.5?'bite':'leave';
  note(s,diaryLines.touch[a.pet==='bite'?'bite':'napLeave']);
 }
 return true;
}
function exitNap(s,wake=false){
 delete s.napTouch;
 if(wake){roomPhase(s.life,'leaveBowl');offended(s)}
 else s.life.time=Math.min(s.life.time,4);
}
function tickNap(s,dt){
 const a=s.napTouch;
 a.t=Math.min(30,a.t+dt);
 if(a.pet==='leave'&&a.t>=.92){
  exitNap(s,true);s.scene='room';s.touch=newTouch();
 }
}
function napResult(ticket,u){
 return ticket==='escape'?(u<.6?'push':'swat'):ticket==='zen'||u<.33?'tail':u<.64?'ear':'still';
}
function validNap(s){
 const a=s.napTouch;
 if(a===undefined)return !s.diary?.sniff?.nap;
 return !!a&&s.life?.phase==='bowlSleep'&&['pet','sniff'].includes(s.scene)&&!s.finger&&
  napPets.includes(a.pet)&&typeof a.active==='boolean'&&
  [a.x,a.y,a.t,a.total].every(n=>Number.isFinite(n)&&n>=0)&&a.x<=360&&a.y<=360&&a.t<=30&&
  (s.scene!=='sniff'||Object.hasOwn(napSniffs,s.diary?.sniff?.nap));
}
const scratchBowl={x:122,y:250};
const bowlPhases=['toScratchBowl','bowlScratch','bowlSleep','leaveBowl'];
// Keep a spontaneous visit independent of the last litter-box outcome.
const bowlVisits=['claws','curl','nap'];
function startBowlVisit(s,visit){
 const l=s.life;
 l.bowlVisit=visit;l.round++;
 l.bowlReadyAt=s.catTime+60;
 roomPhase(l,'toScratchBowl');
}
function tryIdleBowl(s){
 if(s.target||s.intro||s.catTime<(s.life.bowlReadyAt??0)||Math.random()>=buildOf(s).nap)return false;
 const roll=Math.random();
 startBowlVisit(s,roll<(s.sleepy?.25:.5)?'claws':roll<(s.sleepy?.5:.75)?'curl':'nap');
 return true;
}
const trayRoutes=['dash','direct','viaDash','wash'];
function afterTrayRoute(roll){
 return roll<.35?'dash':roll<.65?'direct':roll<.85?'viaDash':'wash';
}
const slideStart={x:46,y:290},brakeAt={x:166,y:290},tatamiAt={x:226,y:185};
const tatamiPhases=['toTatami','tatamiTest','tatamiScratch','tatamiLook'];
const slidePhases=['toSlide','floorRun','floorSlide'];
function startFloorEvent(s){
 s.life.previous='floor';s.life.round++;
 roomPhase(s.life,s.residence==='garden'?'toTatami':'toSlide');
}
const roomChallenges=['karuta','rollBall','moveMole','boxMole','sofaMole','bedMole','gateDuel','againDuel','chaseDuel'];
const extraPhases=[...roomChallenges,'findKaruta','pullKaruta',...Object.keys(roomStories),...slidePhases,...tatamiPhases,'wormTrap','wormRoll',...bowlPhases,'toGroom',...sitting,...hiddenCat,'toTray','relief','digging','dashOut','chaseStart','playTag','tagTurn','checkpoint','circle','breakAway','reinvite','scoot','sideJump','grit','trackHome','lapDown','sofaExit'];
const fixtures={seat:{x:94,y:295},water:{x:204,y:157},tray:{x:245,y:220}};
const clumps=[{x:111,y:135},{x:247,y:183},{x:147,y:224}];
const grains=[{x:297,y:273},{x:272,y:249},{x:258,y:270},{x:245,y:276},{x:304,y:284}];
// Timing follows the eager cat in shot/src/catwalk.js. Contact, sound,
// flight and landing share one clock, including the quiet upward glance.
const lookAtSand=.24+5*.34+1.12*.34,lookUntil=lookAtSand+.76;
const strokes=Array.from({length:16},(_,i)=>{
 const beat=i<6?.34:.235;
 const at=i<6?.24+i*beat:lookUntil+(.65+i-6)*beat;
 return {at,beat,side:i%2?1:-1,launch:at+.29*beat};
});
// The first two scoops make a hollow. Only the later cover strokes can spill.
const settleAt=1.65,turnBack=5.1,inspectAt=5.95,sniffStop=inspectAt+1;
const reliefEnd=h=>sniffStop+(h.afterSniff?flehmenBeat.end:.28);
const coverStrokes=h=>h.scatter?strokes:quietStrokes;
const quietStrokes=strokes.filter((_,i)=>[0,3,5,6,9,12,15].includes(i));
const sandFlight=.43;
// Three grains per stroke fan out beyond the lip after the glance.
// Drawing, floor clutter, saving and vacuuming share the same landing points.
const spray=[
 [281,258],[216,244],[325,283], [303,292],[261,242],[196,283],
 [226,262],[318,294],[272,279], [346,281],[206,258],[210,273],
 [278,287],[193,241],[319,276], [184,264],[257,261],[238,229],
 [273,267],[241,273],[301,280], [178,288],[267,225],[289,284],
 [313,279],[242,244],[253,287], [231,284],[263,280],[335,293]
].map(([x,y],i)=>{
 const launch=strokes[6+Math.floor(i/3)].launch+(i%3)*.045;
 const flight=.46+(i*7%5)*.052;
 return {x,y,launch,flight,land:launch+flight,height:28+(i*13%32)};
});
const digEnd=Math.max(...spray.map(q=>q.land))+.16;

function digTick(s,t,dt){
 const h=s.house;
 h.scatter??=Math.random()<(s.nature==='sensitive'?.45:.8);
 if(h.scatter)for(const {x,y,land} of spray){
  if(t>=land&&t-dt<land&&!h.sand.some(p=>dist(p,{x,y})<1))h.sand.push({x,y});
 }
 if(t>=digEnd){
  note(s,h.sand.length?diaryLines.care.spill:diaryLines.care.clean);
  // A spontaneous visit must not count as the owner's daily cleaning.
  if(!h.tray){restCat(s,4);return}
  const route=h.trayRoute??=afterTrayRoute(Math.random());
  if(route==='direct'||route==='viaDash')h.bowlNap??=Math.random()<.4;
  roomPhase(s.life,route==='wash'?'toGroom':route==='direct'?'toScratchBowl':'dashOut');
 }
}
const inLap=s=>['onLap','bellyUp'].includes(s.life.phase);
const isHidden=s=>hiddenCat.includes(s.life.phase);
// Show the finished surface before pulling the camera back to the room.
const trayHold=1.3,trayFade=.85;
const mealInProgress=s=>!['empty','done'].includes(s.meal);
const canScoop=s=>s.scene==='room'&&!s.flow&&!s.house.tray&&!s.house.sand?.length;
const cleanTrayView=s=>s.scene==='room'&&(s.life.phase==='toTray'&&s.life.time<trayHold||
 s.house?.trayCleanedAt!==undefined&&s.catTime-s.house.trayCleanedAt<trayHold);
const traySequence=s=>cleanTrayView(s)||s.scene==='room'&&['toTray','relief','digging','dashOut'].includes(s.life.phase);
// If the owner is away or holding a tool, wait until the room is visible.
function visitCleanTray(s){
 if(s.house.trayCleanedAt===undefined||s.scene!=='room'||s.chore||s.meal!=='done')return;
 roomPhase(s.life,'toTray');
 s.life.time=Math.min(trayHold,s.catTime-s.house.trayCleanedAt);
 delete s.house.trayCleanedAt;
}
function goToFixture(s,id){
 if(s.chore||!Object.hasOwn(fixtures,id)||!ownerRoom(s))return false;
 enterRoom(s);
 if(id==='tray'&&s.house.sand.length){beginVacuum(s);return true}
 if(s.house[id]===true)return false;
 const p=fixtures[id];s.holding=0;s.greeting=20;
 move(s,p.x,p.y,id);return true;
}
function arrive(s,id){
 const h=s.house;
 if(id==='water'&&!h.water){
  mealReply(s,id);h.water=true;note(s,diaryLines.food.water);complete(s,'water');
 }else if(id==='seat'){
  if(mealInProgress(s)){h.seated=true;mealReply(s,id)}
  else roomPhase(s.life,'sitDown');
  note(s,diaryLines.rest.seat);
 }else if(id==='tray'&&canScoop(s)){
  s.chore='scoop';h.bits??=7;h.raked??=0;
  if(h.bits&&!h.traySniffed){
   h.traySniffed=true;
   // The close-up can only feature a cat already beside the tray.
   if(!mealInProgress(s)&&s.life.phase==='rest'&&dist(s.cat,{x:324,y:256})<=94&&chooseFlehmen(s,'tray'))startFlehmen(s,'tray');
  }
 }
}
function sweepHit(p,q,at,radius,width=radius){
 const scale=radius/width,dx=(q.x-p.x)*scale,dy=q.y-p.y;
 const x=(at.x-p.x)*scale,y=at.y-p.y;
 const k=clamp((x*dx+y*dy)/(dx*dx+dy*dy||1),0,1);
 return Math.hypot(k*dx-x,k*dy-y)<=radius;
}
// Only floor tools use this response. Measure the head, not the player's grip.
const toolSamples=new WeakMap(),toolTrials=new WeakMap();
// Keep the approach identical on retry, outside the saved home.
function approachForCheck(s,dt){
 const demo=toolTrials.get(s);
 if(!demo)return false;
 if(s.chore!=='vacuum'){toolTrials.delete(s);return false}
 demo.time+=dt;
 const head=s.house.head,from={...head},speed=demo.kind==='jump'?490:94;
 head.x=40+Math.max(0,demo.time-.65)*speed;
 if(head.x<105)return true;
 head.x=105;
 // Use the scripted speed even on the final, shortened step.
 avoidTool(s,head,from,()=>demo.kind==='watch'?0:1,speed,demo.kind);
 toolTrials.delete(s);
 return false;
}
const toolHop={windup:.08,flight:.4,land:.08,reach:94,height:44};
const toolWalk={reach:76,speed:125};
const toolCooldown=1.35;
function dodgeDuration(d){
 return d.jump?toolHop.windup+toolHop.flight+toolHop.land:d.wait+toolWalk.reach/toolWalk.speed;
}
function avoidTool(s,head,from,roll=Math.random,approachSpeed,forced){
 const kitchen=s.scene==='kitchen',owner=kitchen?s.kitchen:s.house;
 if(kitchen&&owner.outside)return;
 const now=s.catTime,last=toolSamples.get(owner);
 toolSamples.set(owner,now);
 const d=owner.dodge;
 if(d&&(d.reaction||d.t<toolCooldown))return;
 const c=kitchen?kitchenCatPose(owner):s.cat;
 const radius=s.chore==='vacuum'?91:kitchen?69:57;
 const start=from||head;
 if(!sweepHit(start,head,c,radius))return;
 const speed=approachSpeed??dist(start,head)/Math.max(1/60,now-(last??now));
 const jump=speed>330||(!from&&dist(head,c)<34);
 const mood=jump?1:roll();
 const wait=mood<.22?.42:0;
 // A gentle approach leaves time for a curious cat to intercept the nozzle.
 if(!jump&&s.chore==='vacuum'&&s.life.phase==='scoot'){
  const curious=s.nature==='playful'?.79:s.nature==='sensitive'?.32:.56;
  const reaction=forced??(mood>=.22&&mood<curious?(mood<(.22+curious)/2?'block':'bat'):'');
  if(reaction==='block'||reaction==='bat'){
   const side=head.x<60?1:head.x>300?-1:c.x<head.x?-1:1;
   const goal={x:head.x+side*(reaction==='block'?32:21+33*lifeSize(s)),y:clamp(head.y+6,138,303)};
   if(dist(goal,c)<115&&Math.abs(goal.y-head.y)<=16){
    owner.dodge={x:c.x,y:c.y,goal,t:0,wait:0,jump:false,right:side<0,moving:true,reaction};
    return;
   }
  }
 }
 // Choose a landing away from both the head and the path, with room at walls.
 let goal,score=-Infinity;
 const reach=jump?toolHop.reach:toolWalk.reach;
 for(let i=0;i<12;i++){
  const angle=i*Math.PI/6;
  const p={x:c.x+reach*Math.cos(angle),y:c.y+reach*Math.sin(angle)};
  if(p.x<45||p.x>315||p.y<(kitchen?197:140)||p.y>(kitchen?316:297))continue;
  const value=dist(p,head)-.35*Math.abs(p.y-c.y)-(sweepHit(start,head,p,48)?90:0)
   -(kitchen?0:Math.max(0,54-dist(p,s.p)));
  if(value>score){goal=p;score=value}
 }
 if(!goal)return;
 owner.dodge={x:c.x,y:c.y,goal,t:0,wait,jump,right:head.x>c.x,moving:false};
}
function validDodge(d){
 const point=p=>p&&[p.x,p.y].every(n=>Number.isFinite(n)&&n>=0&&n<=360);
 return d===undefined||!!((d.reaction===undefined||['block','bat'].includes(d.reaction))&&(d.descend===undefined||d.descend===true)&&point(d)&&point(d.goal)&&Number.isFinite(d.t)&&d.t>=0&&
  [0,.42].includes(d.wait)&&[d.jump,d.right,d.moving].every(v=>typeof v==='boolean'));
}
function advanceDodge(d,dt){
 const time=d.t+=dt;
 const delay=d.wait+(d.jump?toolHop.windup:0);
 if(time<=delay)return;
 d.right=d.goal.x===d.x?d.right:d.goal.x>d.x;
 d.moving=!walk(d,d.goal,d.jump?toolHop.reach/toolHop.flight:toolWalk.speed,Math.min(dt,time-delay));
}
function dodgeFrame(d){
 const t=d.t-d.wait,u=clamp((t-toolHop.windup)/toolHop.flight,0,1);
 if(d.jump&&t<dodgeDuration(d))return {frame:u>0&&u<1?22:20,lift:4*toolHop.height*u*(1-u)};
 return {frame:d.moving?8+Math.floor(t*11)%4:0,lift:0};
}
function roomDodge(s,dt){
 if(approachForCheck(s,dt))return true;
 const h=s.house,d=h.dodge;
 if(!d)return false;
 if(!['rest','scoot'].includes(s.life.phase)||s.action||s.target){delete h.dodge;return false}
 if(d.reaction){
  if(s.chore!=='vacuum'){delete h.dodge;return false}
  d.t+=dt;
  d.moving=!walk(d,d.goal,186,dt);
  if(!d.moving&&!d.arrived){
   d.arrived=d.t;
   note(s,diaryLines.care[d.reaction]);
  }
  if(d.arrived&&d.t-d.arrived>=1.28)delete h.dodge;
 }else advanceDodge(d,dt);
 s.cat.x=d.x;s.cat.y=d.y;s.life.right=d.right;
 if(!d.reaction&&d.t>=toolCooldown)delete h.dodge;
 return true;
}
function cleanAt(s,pt,old){
 if(s.chore==='mop'||s.chore==='vacuum')avoidTool(s,pt,old);
 old??=pt;
 const h=s.house;
 if(s.chore==='scoop'){
  if(h.bits){
   for(let i=0;i<3;i++)if(sweepHit(old,pt,clumps[i],29))h.bits&=~(1<<i);
   if(!h.bits)cancelFlehmen(s);
  }else{
   for(let i=0;i<3;i++)if(sweepHit(old,pt,{x:93+i*87,y:179},50))h.raked|=1<<i;
   if(h.raked===7){
    delete s.chore;delete h.bits;delete h.raked;h.tray=true;
    note(s,diaryLines.care.rake);complete(s,'tray');
    if(mealInProgress(s))h.trayCleanedAt=s.catTime;
    else roomPhase(s.life,'toTray');
   }
  }
 }else if(s.chore==='mop'){
  mopRoom(s,pt,old);
 }else if(s.chore==='vacuum'){
  const head={x:clamp(pt.x,10,350),y:clamp(pt.y,20,350)};
  const d=h.dodge;
  // Stop at the obstacle; never vacuum a path through the cat.
  if(d?.reaction==='block'&&d.arrived){
   const from=h.head;
   // Even a single large pointer move must stop. Allow backing away if already touching.
   if(sweepHit(from,head,d,30)&&(dist(from,d)>30||
    (head.x-from.x)*(from.x-d.x)+(head.y-from.y)*(from.y-d.y)<0))return;
  }
  const count=h.sand.length;
  h.sand=h.sand.filter(p=>!sweepHit(old,head,p,18,23));h.head=head;
  if(h.sand.length<count&&typeof vacuumPulse!=='undefined')vacuumPulse.set(h,s.catTime);
  if(!h.sand.length){
   if(h.dodge?.reaction)delete h.dodge;
   note(s,diaryLines.care.vacuum);complete(s,'sand');delete s.chore;delete h.head;
   if(s.life.phase==='scoot')restCat(s,2);
  }
 }
}
function beginVacuum(s){
 if(!s.house.sand.length||!ownerRoom(s))return;
 // Switching tools ends the animation. Settle the rest of this spill first,
 // without putting back grains the robot already picked up.
 if(s.life.phase==='digging')digTick(s,digEnd,digEnd-s.life.time);
 s.target=null;s.action='';s.holding=0;stopActivity(s);
 s.chore='vacuum';s.house.head={x:185,y:279};
 if(mealInProgress(s))mealReply(s,'vacuum');else roomPhase(s.life,'scoot');
}
function endChore(s){
 cancelFlehmen(s);
 if(!s.chore)return;
 if(s.house.dodge?.reaction)delete s.house.dodge;
 delete s.chore;delete s.house.head;restCat(s,3);
}
const sofaEdge={x:86,y:106};
const passingSofa=phase=>phase==='sofaExit'||phase==='chaseStart';
const lapHopTime=l=>l.time-(l.retryLap?.96:0);
const lapFlight=.46;
function lapLift(t){
 const u=clamp(t/lapFlight,0,1);
 return 16*(1-u)+4*26*u*(1-u);
}
function wake(s,away=false){
 const l=s.life;
 l.goal={x:clamp(s.p.x+46,26,335),y:clamp(s.p.y+3,140,300)};
 // A long absence resumes after the landing, not at takeoff.
 if(away){Object.assign(s.cat,l.goal);restCat(s,2);return}
 l.right=l.goal.x>s.cat.x;roomPhase(l,'lapDown');
}
function lapReturn(s,secs,roll=Math.random()){
 if(!inLap(s)||secs<300)return;
 if(roll<.36){
  wake(s,true);note(s,diaryLines.rest.away);
 }else if(roll<.75)roomPhase(s.life,'bellyUp');
}
// The two front paws pull in turn. Share the stroke clock with the sound.
const scratchBeat=.25,scratchCycle=1.75;
function scratchStroke(t){
 const phase=t%scratchCycle,beat=Math.floor(phase/scratchBeat);
 return beat<5?beat:-1;
}
function showClue(s){
 return s.house?.scuffs&&s.diary?.discovery?.id==='clue'&&canAnnounce(s)&&!s.chore;
}
// Relative direction only. The caption never marks the hiding spot.
function scratchCue(s){
 const dx=s.cat.x-s.p.x,dy=s.cat.y-s.p.y,d=Math.hypot(dx,dy);
 const level=d<128?2:d<205?1:0;
 return {level,pan:clamp(dx/185,-.9,.9),gain:[.34,.62,1][level],
  arrow:Math.abs(dx)<45?'↑':dy< -45?(dx<0?'↖':'↗'):(dx<0?'←':'→')};
}
function findScratch(s){
 if(s.life.phase!=='watchFeet')return;
 const d=dist(s.cat,s.p),step=Math.min(1,98/Math.max(1,d-84));
 move(s,s.p.x+(114-s.p.x)*step,s.p.y+(153-s.p.y)*step);
}
function startHide(s,tail){
 s.cat={x:54,y:99};s.life.right=true;
 roomPhase(s.life,tail?'underSofa':'watchFeet');
}
function sideOfFoot(s){
 const sign=s.life.right?-1:1;
 return {x:s.p.x+sign*(10+29*lifeSize(s)),y:s.p.y-1};
}
function incidental(s){
 if(s.chore||!freeRoom(s)||s.holding||s.action||s.intro||s.life.phase!=='rest')return false;
 const h=s.house,l=s.life;
 if(h.hook&&s.target&&Math.abs(s.p.y-s.cat.y)<6){
  h.hook=false;roomPhase(l,'checkpoint');return true;
 }
 if(h.encore&&s.target){
  const sign=s.target.x>180?1:-1;
  l.goal={x:clamp(s.target.x-sign*117,42,315),y:clamp(s.target.y-7,160,280)};
  h.encore=false;roomPhase(l,'reinvite');return true;
 }
 if(s.target&&!h.blockedOnce&&s.age>15&&dist(s.p,s.cat)<55&&Math.abs(s.p.x-s.cat.x)>32&&Math.abs(s.p.y-s.cat.y)<16){
  h.blockedOnce=true;
  if(Math.random()<.17){
   l.right=s.p.x>s.cat.x;roomPhase(l,'checkpoint');return true;
  }
 }
 return false;
}
// Choose once, on the same tick that living() finishes the rest.
function trySofaHide(s){
 const h=s.house,l=s.life;
 if(s.intro||s.target||h.hiddenOnce||l.round<3||l.birdIn===0||dist(s.p,{x:55,y:140})<=110)return false;
 h.hiddenOnce=true;
 if(Math.random()>=.55)return false;
 roomPhase(l,'chaseStart');return true;
}
// The close-up cuts back to the rug. Leave a clear stretch of floor
// in front of the cat, including when the hug started against a wall.
const detour={span:112,gap:48,run:.9,line:1.1,arrive:2.35,standoff:1.32};
function detourStop(l){
 return {x:180+(l.right?1:-1)*(detour.span-detour.gap),y:l.goal?.y??219};
}
function startDetour(s){
 const {life:l,p}=s;
 l.right=p.x<=180;
 const side=l.right?1:-1;
 l.goal={x:180+detour.span*side,y:219};
 // If the usual stop is already under the cat, move the interception
 // point along the rug rather than repositioning the cat at takeoff.
 if(dist(s.cat,detourStop(l))<65)l.goal.y=s.cat.y<=219?275:159;
 roomPhase(l,'circle');note(s,diaryLines.play.circle);
}
const escapeLine=name=>name+'は にげだした！';
function detourLine(name,l){
 if(l.phase==='circle')return l.time<detour.line?escapeLine(name):'';
 if(l.phase==='breakAway')return 'しかし、まわりこまれてしまった！';
}
// Three slow gathers. The head reaches first, the hips catch up in short steps.
const wormEnd=7.2,wormFrames=Math.ceil(wormEnd*10)+2;
function wormTravel(t){
 const step=start=>{
  const f=clamp((t-start)/1.12,0,1);
  return f*f*(3-2*f);
 };
 return 5*step(1.38)+4*step(3.12)+6*step(5.04);
}
const trapGrab=.33,trapKick=.54,trapBite=2.9,trapRelease=3.08,trapEnd=3.4;
// Room coordinates: measure shoulder to belly, not player feet to tap.
const bellyReach=46;
function bellyOffset(s){
 const facing=s.cat.x<s.p.x?-1:1;
 return {x:s.p.x+9*facing-(s.cat.x+2),y:s.p.y-27-(s.cat.y-20)};
}
function canReachBelly(s){
 const {x,y}=bellyOffset(s);
 return Math.hypot(x,y)<=bellyReach+1e-8;
}
function approachRoll(s){
 const {cat:c,life:l}=s;
 const side=c.x<68?1:c.x>293?-1:s.p.x<c.x?-1:1;
 // Leave room for the cat to keep rolling after we arrive.
 const drift=(wormTravel(wormEnd)-wormTravel(l.time))*(l.right?.5:-.5);
 move(s,c.x+2+side*41+drift,c.y+12);
}
function catchBelly(s,pt){
 const l=s.life;
 if(l.phase!=='wormRoll'||s.scene!=='room'||s.action||s.chore||!canReachBelly(s))return false;
 const bend=(wormTurn(l.time+.1)+wormTurn(l.time-.1))/2;
 if(Math.abs(bend)>.58)return false;
 const dx=(pt.x-s.cat.x-2)*(l.right?-1:1)-3;
 const dy=pt.y-s.cat.y+20+2*bend;
 if(Math.hypot(dx/16,dy/10)>1)return false;
 s.target=null;roomPhase(l,'wormTrap');return true;
}
function momentTick(s,dt){
 const l=s.life,h=s.house,c=s.cat,p=s.p,m=l.phase;
 if(l.napReply){tickNapReply(s,dt);return true}
 if(Object.hasOwn(roomStories,m)){storyTick(s,dt);return true}
 if(!extraPhases.includes(m))return false;
 const t=l.time+=dt,to=k=>roomPhase(l,k);
 const go=(at,speed)=>{
  if(Math.abs(at.x-c.x)>1)l.right=c.x<at.x;
  return walk(c,at,speed,dt);
 };
 const out=()=>{l.goal={x:c.x<180?286:78,y:207};l.right=l.goal.x>c.x;to('playTag')};
 if(m==='toSlide'){
  if(go(slideStart,112)){l.right=true;to('floorRun')}
 }else if(m==='floorRun'){
  if(go(brakeAt,Math.min(260,90+t*320)))to('floorSlide');
 }else if(m==='floorSlide'){
  // Integrate the braking speed from the current position, including after a reload.
  const travel=u=>130*(1-Math.max(0,1-u)**2);
  c.x=Math.min(317,c.x+travel(t)-travel(t-dt));
  if(t>=1.48){note(s,diaryLines.room.slide);to('wash')}
 }else if(m==='toTatami'){
  if(go(tatamiAt,115)){l.right=false;to('tatamiTest')}
 }else if(m==='tatamiTest'){
  if(t>=1.22)to('tatamiScratch');
 }else if(m==='tatamiLook'){
  if(t>=1.15)to('tatamiScratch');
 }else if(m==='tatamiScratch'){
  if(t>=.25)h.tatamiMarks=true;
  if(t>=3.35){note(s,diaryLines.room.tatami);if(Math.random()<.35)startStory(s,'tatami-bits');else restCat(s,3)}
 }else if(m==='wormTrap'){
  if(t>=trapGrab&&t-dt<trapGrab)note(s,diaryLines.touch.grab);
  if(t>=trapKick&&t-dt<trapKick)note(s,diaryLines.touch.handKick);
  if(t>=trapBite&&t-dt<trapBite)note(s,diaryLines.touch.bite);
  if(t>=trapEnd){witness(s,'wormTrap');restCat(s,3)}
 }else if(m==='wormRoll'){
  const dx=wormTravel(t)-wormTravel(t-dt);
  c.x=clamp(c.x+(l.right?dx:-dx),43,317);
  if(t>=wormEnd&&t-dt<wormEnd){note(s,diaryLines.room.wormRoll);witness(s,'wormRoll')}
  if(t>=wormEnd+.18)restCat(s,3);
 }else if(m==='trackHome'){
  if(go({x:245,y:179},89))restCat(s,3);
 }else if(m==='sitDown'){
  const eagerness=traitValue(s,'company')-50;
  if(t>.48-eagerness*.008&&go({x:p.x+59,y:p.y-3},108+eagerness*.6)){
   if(dist(p,fixtures.seat)<20&&offerMole(s,'bedMole'))return true;
   to('lapHop');
   if(ageOf(s)==='kitten'&&Math.random()<.28)l.retryLap=true;
  }
 }else if(m==='lapHop'){
  l.right=false;
  if(l.retryLap&&t>=.62&&t-dt<.62)note(s,diaryLines.gesture.retryLap);
  if(lapHopTime(l)>.18&&go({x:p.x+5,y:p.y-8},98))to('onLap');
 }else if(m==='lapDown'){
  // Interpolate the remaining distance so a resumed jump follows the same arc.
  const u=t>=lapFlight?1:dt/(lapFlight-t+dt);
  c.x+=(l.goal.x-c.x)*u;c.y+=(l.goal.y-c.y)*u;
  if(t>=lapFlight)restCat(s,2);
 }else if(inLap(s)){
  if(t>(m==='bellyUp'?1.9:1.32)){
   if(m==='onLap'){note(s,diaryLines.rest.lap);witness(s,'lap');if(t>=10&&t-dt<10)complete(s,'laprest')}
   else{note(s,diaryLines.rest.belly);witness(s,'belly');if(t>=10&&t-dt<10)complete(s,'laprest')}
  }
  if(m==='onLap'&&t>32)to('bellyUp');
 }else if(m==='toTray'){
  if(t>2.66&&go({x:324,y:256},140)){
   h.highSeat??=Math.random()<.5;
   h.afterSniff??=chooseFlehmen(s,'tray');
   h.scatter??=Math.random()<(s.nature==='sensitive'?.45:.8);
   to('relief');
  }
 }else if(m==='relief'){
  const open=sniffStop+flehmenBeat.open;
  if(h.afterSniff&&t>=open&&t-dt<open){
   s.diary.flehmenWait=60;note(s,diaryLines.care.afterTray);
  }
  if(h.afterSniff&&t>=sniffStop+flehmenBeat.capture)witness(s,'flehmen');
  if(t>=reliefEnd(h))to('digging');
 }else if(m==='digging'){
  digTick(s,t,dt);
 }else if(m==='dashOut'){
  if(go({x:74,y:191},305)){
   note(s,diaryLines.care.dash);witness(s,'dashOut');
   if(h.trayRoute==='viaDash')to('toScratchBowl');else restCat(s,5);
  }
 }else if(m==='toScratchBowl'){
  if(go(scratchBowl,l.bowlVisit?88:148))to(l.bowlVisit==='nap'?'bowlSleep':'bowlScratch');
 }else if(m==='bowlScratch'){
  if(t>=3.42&&t-dt<3.42){
   l.lastClaws={day:s.day,time:s.catTime};
   if(l.bowlVisit){note(s,diaryLines.room.idleClaws);witness(s,'idleClaws')}
   else {note(s,diaryLines.care.bowlScratch);witness(s,'bowlClaws')}
  }
  if(t>=3.8){
   const curl=l.bowlVisit?l.bowlVisit==='curl':h.bowlNap;
   to(curl?'bowlSleep':'leaveBowl');
  }
 }else if(m==='bowlSleep'){
  if(t>=3.7&&t-dt<3.7){
   if(l.bowlVisit==='nap'){note(s,diaryLines.rest.idleNap);witness(s,'idleNap')}
   else {note(s,diaryLines.rest.bowlSleep);witness(s,'bowlNap')}
  }
  if(t>=(ageOf(s)==='kitten'?13:ageOf(s)==='young'?8:10))to('leaveBowl');
 }else if(m==='leaveBowl'){
  if(go({x:185,y:243},93)){l.bowlReadyAt=s.catTime+60;restCat(s,4)}
 }else if(m==='toGroom'){
  if(go({x:188,y:234},107)){
   note(s,diaryLines.care.trayGroom);to('wash');
  }
 }else if(m==='grit'){
  if(t>.17)witness(s,'grit');
  if(t>.83)restCat(s,2);
 }else if(m==='scoot'){
  if(dist(c,h.head)<91)go({x:h.head.x<180?306:42,y:153},175);
 }else if(m==='checkpoint'){
  if(t<.18)walk(c,sideOfFoot(s),165,dt);
  if(t>.32&&t-dt<=.32&&dist(c,sideOfFoot(s))<6){
   note(s,diaryLines.gesture.checkpoint);witness(s,'checkpoint');
  }
  if(t>.64){
   if(!s.action&&dist(c,sideOfFoot(s))<6)inviteDuel(s,'gateDuel');
   else restCat(s,3);
  }
 }else if(m==='findKaruta'||m==='pullKaruta'){
  if(s.target||s.action||s.chore||s.guests?.bell||s.quizInvite)restCat(s,3);
  else if(m==='findKaruta'){
   if(aroundWater(c,{x:sofaEdge.x+30*lifeSize(s),y:sofaEdge.y+4},go,113)){
    l.right=false;to('pullKaruta');
   }
  }else if(t>=1.25){
   inviteDuel(s,'karuta');l.right=false;
   s.diary.karutaDay=s.day;s.diary.karutaFound=true;
   note(s,diaryLines.play.karutaFound);
  }
 }else if(roomChallenges.includes(m)){
  if(m==='rollBall'&&t>rollFetch&&dt>0){
   // Even from a far corner, leave time to reach for the ball and turn.
   const goal=rollGoal(s),step=Math.min(dt,t-rollFetch);
   const speed=Math.max(188,dist(c,goal)/Math.max(step,rollReach-t+step));
   walk(c,goal,speed,step);
  }
  if(t>=challengeDuration)passDuel(s,true);
 }else if(m==='circle'){
  // The player actually goes around the cat. A cancelled detour earns no line.
  const side=l.right?1:-1;
  const stop=detourStop(l);
  const arrived=walk(c,stop,Math.min(300,145+dist(c,stop)),dt);
  if(t>detour.run){
   const bend=smooth(t,detour.arrive-.67,detour.arrive);
   walk(p,{x:l.goal.x+side*8*(1-bend),y:l.goal.y-50*(1-bend)},314,dt);
  }
  if(arrived&&t>=detour.arrive&&dist(p,l.goal)<3){
   note(s,diaryLines.play.block);to('breakAway');
  }
 }else if(m==='breakAway'){
  if(t>detour.standoff){
   l.right=c.x<p.x?false:true;
   if(go({x:p.x>180?43:313,y:180},253)){
    note(s,diaryLines.play.detour);witness(s,'around');to('tagTurn');
   }
  }
 }else if(m==='reinvite'){
  if(t>.48&&go(l.goal,184)){
   h.invited=true;l.right=p.x>c.x;
   l.goal={x:clamp(c.x+(l.right?70:-70),38,322),y:c.y};
   to('sideJump');note(s,diaryLines.play.again);
  }
 }else if(m==='chaseStart'){
  if(go({x:54,y:99},162))startHide(s,Math.random()<.55);
 }else if(m==='underSofa'){
  if(t>.88)witness(s,'tail');
  if(dist(p,c)<100||t>7){
    l.right=true;l.goal={x:147,y:163};to('sideJump');
   }
 }else if(m==='watchFeet'){
  if(dist(p,c)<104)to('scratch');
  else if(t>5.4){
   if(clawSnags(s)){h.scuffs=true;h.unseen=true}l.right=true;to('sofaExit');
  }
 }else if(m==='sofaExit'){
  if(go({x:128,y:129},112))to('tagTurn');
 }else if(m==='scratch'){
  walk(c,{x:54,y:132},116,dt);
  if(t>.88&&t-dt<=.88){
   if(clawSnags(s))h.scuffs=true;note(s,diaryLines.room.caught);witness(s,'caught');
  }
  if(t>scratchCycle*2)out();
 }else if(m==='sideJump'){
  if(!h.invited&&t<=.33)walk(c,{x:54,y:124},100,dt);
  if(t>.33&&t<=.96){
   const u=clamp((t-.33)/.63,0,1),v=clamp((t-dt-.33)/.63,0,1);
   const f=(u-v)/(1-v||1);
   c.x+=(l.goal.x-c.x)*f;c.y+=(l.goal.y-c.y)*f;
  }
  if(t>.96&&t-dt<=.96){
   Object.assign(c,l.goal);l.right=p.x>c.x;
   if(h.invited)witness(s,'again');
  }
  if(t>1.34&&t-dt<=1.34)witness(s,'sideJump');
  if(t>(h.invited?2.45:1.57)){
   if(h.invited){
    h.invited=false;inviteDuel(s,'againDuel');
   }else if(s.target||h.unseen||!offerMole(s,'sofaMole'))out();
  }
 }else if(m==='playTag'){
  if(go(l.goal,210)){
   const followed=dist(p,c)<124||h.followed;
   delete h.followed;
   if(followed)witness(s,'chase');
   if(followed&&!s.action)inviteDuel(s,'chaseDuel');
   else to('tagTurn');
  }else if(s.target&&dist(s.target,c)<92)h.followed=true;
 }else if(m==='tagTurn'){
  l.right=p.x>c.x;
  if(t>2.7)restCat(s,3);
 }
 return true;
}
function checkFloor(s){
 const h=s.house;
 if(h.unseen&&!isHidden(s)&&dist(s.p,{x:55,y:114})<100){
  h.unseen=false;note(s,diaryLines.room.clue);witness(s,'clue');
 }
 if(!freeRoom(s)||s.chore||s.action||s.life.phase!=='rest'||!s.target)return;
 const i=h.sand.findIndex(q=>dist(s.p,q)<11);
 if(i===-1)return;
 h.sand.splice(i,1);roomPhase(s.life,'grit');note(s,diaryLines.care.grit);if(!h.sand.length)complete(s,'sand');
}
function validMoments(s){
 if(s.life?.napReply!==undefined&&(!validNapReply(s.life.napReply)||!asleep(s.life)))return false;
 if(!validNap(s)||!validDodge(s.house?.dodge))return false;
 const d=s.house?.dodge;
 if(d?.reaction&&(s.chore!=='vacuum'||d.jump||d.t>3||d.arrived!==undefined&&!(Number.isFinite(d.arrived)&&d.arrived>0&&d.arrived<=d.t)))return false;
 const h=s.house,p=s.life?.phase;
 const spot=q=>q&&Number.isFinite(q.x)&&Number.isFinite(q.y)&&q.x>=0&&q.x<=360&&q.y>=0&&q.y<=360;
 if(s.chore!==undefined&&(!['scoop','vacuum','mop'].includes(s.chore)||!(s.chore==='scoop'?canScoop(s):ownerRoom(s))||s.action||s.target||s.flow))return false;
 if(h.trayCleanedAt!==undefined&&(!h.tray||s.meal==='empty'||!Number.isFinite(h.trayCleanedAt)||h.trayCleanedAt<0||h.trayCleanedAt>s.catTime))return false;
 if(s.life?.retryLap!==undefined&&(p!=='lapHop'||s.life.retryLap!==true||ageOf(s)!=='kitten'))return false;
 if(h.reply!==undefined&&(!h.reply||!mealInProgress(s)||!['look','startle','approach'].includes(h.reply.kind)||!Number.isFinite(h.reply.left)||h.reply.left<=0||h.reply.left>1.4))return false;
 if(h.seated!==undefined&&(h.seated!==true||!mealInProgress(s)||s.scene!=='room'))return false;
 if((s.chore==='vacuum'&&!mealInProgress(s))!==(p==='scoot')||s.chore==='vacuum'&&!h.sand?.length)return false;
 if(s.chore==='mop'&&!roomDirty(s.kitchen))return false;
 if(['vacuum','mop'].includes(s.chore)?!spot(h.head):h.head!==undefined)return false;
 const mask=n=>Number.isInteger(n)&&n>=0&&n<=7;
 if((s.chore==='scoop'||h.bits!==undefined||h.raked!==undefined)&&(h.tray||!mask(h.bits)||!mask(h.raked)))return false;
 if(['dashOut','toGroom'].includes(p)&&!h.tray)return false;
 if(['toTray','relief','digging'].includes(p)&&!h.tray&&!s.work?.desk)return false;
 if(roomChallenges.includes(p)&&(s.chore||s.action||s.target||s.relocation||s.scene!=='room'))return false;
 if(Object.hasOwn(roomStories,p)&&!storyFits(s,p))return false;
 if(h.afterPillow!==undefined&&(!h.sofaPillow||!['new-boxes','new-race'].includes(h.afterPillow)))return false;
 if(h.sofaThreads!==undefined&&typeof h.sofaThreads!=='boolean')return false;
 if(h.helping!==undefined&&typeof h.helping!=='boolean')return false;
 if(h.paper!==undefined&&(s.residence!=='garden'||![1,2].includes(h.paper)))return false;
 if(h.invitation!==undefined&&!['wait','watch','play'].includes(h.invitation))return false;
 if(h.lastStory!==undefined&&!Object.hasOwn(roomStories,h.lastStory))return false;
 if(tatamiPhases.includes(p)&&s.residence!=='garden'||slidePhases.includes(p)&&s.residence==='garden')return false;
 if(h.tatamiMarks!==undefined&&(s.residence!=='garden'||typeof h.tatamiMarks!=='boolean'))return false;
 const {bowlVisit,bowlReadyAt,lastClaws}=s.life??{};
 if(lastClaws!==undefined&&(!Number.isSafeInteger(lastClaws?.day)||lastClaws.day<1||
    !Number.isFinite(lastClaws.time)||lastClaws.time<0))return false;
 if(bowlReadyAt!==undefined&&(!Number.isFinite(bowlReadyAt)||bowlReadyAt<0))return false;
 if(bowlVisit!==undefined&&(!bowlPhases.includes(p)||!bowlVisits.includes(bowlVisit)))return false;
 if(bowlPhases.includes(p)&&!bowlVisit&&!h.tray)return false;
 if(h.trayRoute!==undefined&&!trayRoutes.includes(h.trayRoute))return false;
 if(h.bowlNap!==undefined&&typeof h.bowlNap!=='boolean')return false;
 if(extraPhases.includes(p)&&(!['empty','done'].includes(s.meal)||(s.scene!=='room'&&!s.napTouch)))return false;
 return ['hook','encore','scatter','highSeat','afterSniff','invited','unseen','hiddenOnce','blockedOnce','followed'].every(k=>h[k]===undefined||typeof h[k]==='boolean');
}

// Decide the response once. A reload or a repeated tap must not consume a second serving.
const careVisits={
 snack:{title:'おやつ',action:'手からあげる',results:['eat','refuse']},
 vine:{title:'またたび',action:'またたびを置く',results:['roll','sniff','pass']},
 quilt:{title:'布団',action:'布団をめくる',results:['sleep','again']}
};
function canVisit(s){
 return freeRoom(s)&&!s.intro&&!s.chore&&!s.quiz&&!s.relocation&&!s.thrill&&!inLap(s)&&
  !outside(s.life.phase)&&!dojoOffer(s)&&!s.action&&!s.house.flehmen&&!cleanTrayView(s)&&s.life.phase!=='wormTrap';
}
function startVisit(s,kind,roll=Math.random()){
 if(!canVisit(s)||!Object.hasOwn(careVisits,kind)||kind==='snack'&&s.diary.jobs.includes(s.day+'snack'))return false;
 ensureNature(s);
 const shy=s.nature==='sensitive';
 const result=kind==='snack'?(roll<(s.hearty?.94:shy?.53:.76)?'eat':'refuse'):
  kind==='vine'?(roll<(s.nature==='playful'?.65:shy?.18:.4)?'roll':roll<(shy?.57:.82)?'sniff':'pass'):
  roll<.4?'again':'sleep';
 stopActivity(s);s.action='';s.target=null;s.holding=0;delete s.house.dodge;
 s.scene='care';s.visit={kind,result,phase:'wait',t:0};
 return true;
}
function visitAction(s,action){
 const a=s.visit;
 if(!a||a.phase==='act')return false;
 if(action==='leave'){
  delete s.visit;s.scene='room';restCat(s,3);settle(s);return true;
 }
 if(action!=='offer'||a.phase!=='wait')return false;
 a.phase='act';a.t=0;
 return true;
}
function tickVisit(s,dt){
 const a=s.visit;
 s.catTime+=dt;
 // Answering a courier at home suspends timed assignments and the work clock.
 if(a.i!==9||!['shift','reply'].includes(s.work?.phase))advanceWallTime(s,dt);
 a.t=Math.min(60,a.t+dt);
 if(a.kind==='guest')return tickGuest(s,dt);
 if(a.phase!=='act')return;
 if(!a.recorded&&a.t>=1.12){
  a.recorded=true;
  note(s,diaryLines.touch[a.result==='again'?'digAgain':a.kind+'_'+a.result]);
  if(a.result!=='refuse')complete(s,a.kind);
 }
 if(a.t<(a.result==='roll'?6.6:a.result==='again'?3.2:2.35))return;
 if(a.result==='again'){
  a.result='sleep';a.phase='wait';a.repeat=true;a.t=0;delete a.recorded;
 }else a.phase='done';
}
function validVisit(s){
 const a=s.visit;
 if(!a)return s.scene!=='care'&&a===undefined;
 return s.scene==='care'&&s.diary&&s.house&&s.life?.phase==='rest'&&!s.flow&&!s.target&&!s.action&&!s.chore&&
  !s.relocation&&!s.quiz&&!s.thrill&&['empty','done'].includes(s.meal)&&
  (a.kind==='guest'||
  Object.hasOwn(careVisits,a.kind)&&careVisits[a.kind].results.includes(a.result)&&
  ['wait','act','done'].includes(a.phase)&&Number.isFinite(a.t)&&a.t>=0&&a.t<=60&&
  (a.repeat===undefined||a.repeat===true&&a.kind==='quilt'&&a.result==='sleep')&&
  (a.recorded===undefined||a.recorded===true)&&!!a.recorded===(a.phase!=='wait'&&a.t>=1.12)&&
  (a.phase!=='done'||a.recorded&&a.result!=='again'));
}
