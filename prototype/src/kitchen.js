// A visit to the kitchen is optional. Dirt belongs to the surfaces it
// touched, not to a list of active quests. Bits 1/2/4/8/16 = paw, chest, back, forehead, tail.
const flourSpots=[{x:97,y:248},{x:136,y:277},{x:171,y:291},{x:213,y:308},{x:255,y:301},{x:290,y:321}];
const bathSpots=[{x:118,y:257},{x:158,y:211},{x:237,y:202},{x:143,y:154},{x:277,y:136}];
const bathRadius=36;
// The cloth touches the coat at its centre. The hand holds its lower right corner.
const wipeDuration=1.55;
const towelRest={x:234,y:292},towelGrip={x:52,y:30};
const fullCoat=(1<<bathSpots.length)-1;
const kitchenPhases=['idle','mix','reach','paw','fall','floor','safe','tidy'];
const kitchenModes=['room','rinse','dry','wipe','sweep'];
const kitchenLines={
 mix:'ホットケーキを焼いた。袋の口が、少し開いたまま。',
 safe:'粉の袋を戸棚に戻した。前足が空を切った。',
 paw:'袋から引っ込めた前足だけが白い。',
 fall:'小麦粉の山から、三角の耳がふたつ出てきた。',
 track:'床に小さな白い足跡が続いていた。',
 again:'せっかく乾かしたのに、また片足だけ白い。',
 shut:'台所の扉を閉めた。',
 pickup:'台所に落ちたものを片づけた。',
 home:'部屋の床にも小さな白い足跡。',
 wipe:'白くなった前足をタオルで拭いた。',
 wash:'白い粉を洗い流した。',
 dry:'ふわふわに乾いた。すぐに自分でなめ直した。',
 air:'風を当てると、タオルの陰に隠れた。',
 floor:'床に残った粉と肉球の跡を拭き取った。',
 saved:'落ちてきたお皿を、ぎりぎりで受け止めた。',
 broken:'台所でお皿が一枚、割れた。',
 vase:'棚から花瓶を下ろした。直後、しっぽが横切った。',
 tipped:'しっぽが花瓶をかすめた。花が床に散った。',
 leap:'棚の上から、おなかに着地した。',dodge:'おなかを狙って飛んできた。すんでのところでかわした。',
 encore:'静かになったと思ったら、もう一周走り出した。'
};
function newKitchen(){
 return {phase:'idle',mode:'room',t:0,tool:0,dirt:0,wet:0,floor:0,step:0,closed:false,washed:false};
}
// Loose objects stay on the floor across laps. Collection never changes the dish ledger.
const loose={spoon:1,ladle:2,bag:4,lid:8};
const utensils=[
 {bit:loose.ladle,lap:3,at:.16,hook:18,x:94,y:326,angle:-1.13},
 {bit:loose.spoon,lap:2,at:.32,hook:45,x:45,y:295,angle:1.03}
];
// Stable bits: 9 shards per plate, vase, 3 flowers, then the four loose objects.
// Picking up shards never changes the dish ledger or the cost of breakage.
const vaseBit=1<<18,flowerBit=1<<19,looseBit=1<<22;
function droppedMask(k){
 const plates=Array.isArray(k.dishes)?k.dishes.filter(x=>x==='broken').length:0;
 return ((1<<(9*plates))-1)|(k.vase==='tipped'?15*vaseBit:0)|((k.fallen||0)*looseBit);
}
const remainingDrops=k=>!k||k.collected?0:droppedMask(k)&~(k.picked||0);
const debris=k=>!!remainingDrops(k);
function dropCount(k){
 let count=0;
 for(let bits=remainingDrops(k);bits;bits&=bits-1)count++;
 return count;
}
const kitchenDirty=k=>!!(k.floor||k.extra?.length);
const roomDirty=k=>!!k?.prints?.length;
const busyKitchen=k=>k&&(debris(k)||roomDirty(k)||!['idle','safe','tidy'].includes(k.phase)||!!k.run||!!k.pausedRun);
function enterKitchen(s){
 if(!ownerRoom(s)||s.chore||inLap(s)||s.intro)return false;
 stopActivity(s);s.target=null;s.action='';s.holding=0;
 s.scene='kitchen';s.kitchen??=newKitchen();
 // A visit that starts during a meal belongs to the owner alone.
 if(mealInProgress(s)){
  const k=s.kitchen;
  k.alone=true;s.p={x:159,y:292};
  if(k.run){k.pausedRun=k.run;delete k.run}
 }
 // Separate temperament for water and moving air, retained with this cat.
 s.diary.bath??={water:Math.random()<.35,air:Math.random()<.45};
 return true;
}
function kitchenPhase(k,phase){k.phase=phase;k.t=0}
function kitchenTool(k,mode){
 if(mode!=='room'&&mode!=='sweep')delete k.dodge;
 k.mode=mode;k.tool=0;delete k.hand;
 if(mode==='sweep')k.hand={x:179,y:242};
}
function pickUp(s,bit){
 const k=s.kitchen;
 if(s.scene!=='kitchen'||k.run||k.mode!=='room'||!Number.isInteger(bit)||bit<=0||bit>1<<25||
    (bit&(bit-1))||!(remainingDrops(k)&bit))return false;
 const before=kitchenCatPose(k);
 k.picked=(k.picked||0)|bit;
 if(!debris(k)){
  k.collected=true;delete k.picked;
  note(s,kitchenLines.pickup);complete(s,'pickup');finishKitchen(s);
  if(!k.alone&&!k.dodge&&dist(before,kitchenCatPose(k))>1)holdKitchenPose(k,before);
 }
 return true;
}
function leaveKitchen(s){
 if(s.scene!=='kitchen')return;
 cancelFlehmen(s);
 const k=s.kitchen;
 delete k.dodge;
 s.scene='room';restCat(s,4);s.p={x:159,y:292};
 if(k.pausedRun){k.run=k.pausedRun;delete k.pausedRun}
 if(k.alone){
  delete k.alone;
  if(!mealInProgress(s)){settle(s);visitCleanTray(s)}
  return;
 }
 if(k.phase==='floor'&&k.mode==='room'&&(!k.closed||k.outside)){
  k.outside=true;k.t=0;s.cat={...kitchenExit};
  if(k.dirt&1){k.lastPrint={...s.cat};roomPhase(s.life,'trackHome')}
 }
 if(k.phase==='tidy'&&k.washed)roomPhase(s.life,'afterPetWash');
 settle(s);
}
const bake={flip:2.35,off:3.95,plate:5.05,butter:5.15,serve:6.64,done:8.16};
function cook(s){
 const k=s.kitchen;
 if(k.phase!=='idle'||k.run)return;
 kitchenPhase(k,'mix');
}
function putFlourAway(s){
 const k=s.kitchen;
 if(k.pausedRun||k.phase!=='reach'&&k.phase!=='paw')return;
 // A race has its own landing. In ordinary play start at the actual paw pose.
 if(!k.run&&!k.alone){
  holdKitchenPose(k,kitchenCatPose(k));
  k.dodge.descend=true;
 }
 if(k.run)recordCatch(k.run,'bag',69+26*smoothBag(k.t),122+7*smoothBag(k.t));
 if(k.dirt){
  kitchenPhase(k,'floor');k.step=0;
 }else{
  kitchenPhase(k,'safe');note(s,kitchenLines.safe);complete(s,'safe');
 }
}
function knockFlour(s){
 const k=s.kitchen;
 if(k.pausedRun||k.phase!=='reach'&&k.phase!=='paw')return;
 kitchenPhase(k,'fall');k.dirt=fullCoat;k.floor=1;
 note(s,kitchenLines.fall);
}
function finishKitchen(s,afterSweep=false){
 const k=s.kitchen;
 if(k.phase!=='floor'||k.dirt||k.wet||kitchenDirty(k)||roomDirty(k)||debris(k))return;
 // Walk to the grooming spot even if the last stain was far from the cat.
 if(afterSweep&&!k.alone&&!k.dodge){
  holdKitchenPose(k,kitchenCatPose(k));
 }
 k.closed=false;k.outside=false;kitchenPhase(k,'tidy');kitchenTool(k,'room');
 // One event, even if the floor needed a second pass.
 complete(s,'flour');if(k.washed)complete(s,'rescue');
}
function kitchenDoor(s){
 const k=s.kitchen;
 if(k.run||k.phase!=='floor'||k.mode!=='room')return;
 k.closed=!k.closed;
 if(k.outside){k.t=0;delete k.dodge}
 if(k.closed)note(s,kitchenLines.shut);
}
function kitchenCareReady(k){
 return !k.alone&&!k.run&&!k.pausedRun&&k.mode==='room'&&!(k.closed&&k.outside)&&
  (k.phase==='paw'||k.phase==='floor'&&!!(k.dirt||k.wet));
}
function careForCat(s){
 const k=s.kitchen;
 if(!kitchenCareReady(k))return;
 if(k.phase==='paw')putFlourAway(s);
 if(k.phase!=='floor')return;
 if(k.wet||k.dirt)kitchenTool(k,k.dirt?(k.dirt===1&&!k.wet?'wipe':'rinse'):'dry');
}
// The first route retains the six v0.18 save bits. Later walks use
// other lanes. Each print belongs to the floor where the paw landed.
function trackSpot(k,i){
 const p=flourSpots[i];
 if(!i||!k.lane)return p;
 const dx=[0,7,-8,26][k.lane],dy=[0,-30,-55,-68][k.lane];
 return {x:Math.min(306,p.x+dx),y:Math.max(218,p.y+dy)};
}
// pad() points up at zero. Positive canvas angles turn clockwise.
function printAngle(from,to){
 return Math.atan2(to.x-from.x,from.y-to.y);
}
// Kitchen routes are fixed. Key by landing spot so cleaning or replaying
// part of a route never changes the direction of the remaining prints.
const kitchenAngles=new Map();
for(let lane=0;lane<=3;lane++){
 for(let i=1;i<flourSpots.length;i++){
  const p=trackSpot({lane},i);
  kitchenAngles.set(p.x+','+p.y,printAngle(trackSpot({lane},i-1),p));
 }
}
// Steps 0–5 are print positions. Keep the return leg in saves and replays.
const returnFromEnd=6,returnFromDoor=7;
function smooth(t,a,b){
 const p=clamp((t-a)/(b-a),0,1);
 return p*p*(3-2*p);
}
function kitchenRoute(k){
 const t=k.night&&k.phase==='fall'?0:k.t,floor=k.phase==='floor'||k.phase==='fall';
 if(k.outside)return {x:310,y:204};
 if(!k.run&&k.phase==='mix'&&t>bake.serve){
  const run=smooth(t,bake.serve,bake.done-.56),hop=smooth(t,bake.done-.56,bake.done);
  return {x:200-151*run-45*hop,y:274-26*run-75*hop-38*Math.sin(Math.PI*hop),moving:true,right:hop>.35};
 }
 if(!k.run&&(k.phase==='reach'||k.phase==='paw')){
  const reach=k.phase==='paw'?1:smooth(t,.12,3.85);
  return {x:4+24*reach,y:173-45*reach,right:true,reach};
 }
 if(k.phase==='tidy'&&k.washed&&t<4.1)return {x:195,y:272};
  let x=debris(k)?72:200,y=274,moving=false,right=false;
  if(floor){
   if(k.dirt&1){
    if(k.step>=returnFromEnd){
     const end=trackSpot(k,5),start=trackSpot(k,0),f=smooth(t,0,.82);
     const x=k.step===returnFromDoor?310:Math.min(308,end.x+20);
     const y=k.step===returnFromDoor?204:end.y-7;
     return {x:x+(start.x+20-x)*f,y:y+(start.y-7-y)*f,moving:!k.closed&&f<1,right:false};
    }
    const i=k.step,from=trackSpot(k,i);
    const to=trackSpot(k,Math.min(5,i+1));
    const f=smooth(t,.82,1.55);
    x=Math.min(308,from.x+(to.x-from.x)*f+20);y=from.y+(to.y-from.y)*f-7;
    moving=!k.closed&&f>0&&f<1&&i<5;right=true;
   }else{
    const f=(k.floor&1)?smooth(t,1.4,5):0;
    x=310-190*f;y=217+27*f;moving=!k.closed&&f>0&&f<1;
   }
  }
 return {x,y,moving,right};
}
function kitchenCatPose(k){
 const d=k.dodge;
 return d?{x:d.x,y:d.y,right:d.right,moving:d.moving}:kitchenRoute(k);
}
function holdKitchenPose(k,{x,y,right=false}){
 k.dodge={x,y,right,goal:{x,y},t:toolCooldown,wait:0,jump:false,moving:false};
}
function kitchenDodge(k,dt){
 const d=k.dodge;
 if(!d)return false;
 if(d.descend){
  // goal holds the takeoff point. The floor clock stays paused until landing.
  d.t+=dt;
  const u=clamp((d.t-toolCooldown)/.58,0,1),end=kitchenRoute(k);
  d.x=d.goal.x+(end.x-d.goal.x)*u;
  d.y=d.goal.y+(end.y-d.goal.y)*u-4*46*u*(1-u);
  d.right=true;d.moving=true;
  if(u>=1)delete k.dodge;
  return true;
 }
 if(d.t<dodgeDuration(d)){
  advanceDodge(d,dt);return true;
 }
 d.t+=dt;
 if(k.mode==='sweep'){
  d.moving=false;return true;
 }
 // Rejoin the paused walk before placing another print.
 const returning=k.phase==='floor'&&k.step>=returnFromEnd&&(k.dirt&1);
 const goal=returning?kitchenRoute({...k,step:0,t:0}):
  k.phase==='tidy'&&k.washed?{x:195,y:272}:kitchenRoute(k);
 d.right=goal.x>d.x;d.moving=true;
 if(walk(d,goal,175,dt)){
  d.moving=false;
  if(d.t>=toolCooldown){
   if(returning){k.step=0;k.t=.82}
   delete k.dodge;
  }
 }
 return true;
}
function kitchenWalk(s,dt){
 const k=s.kitchen;
 if(k.closed)return;
 if(k.outside){
  if(!(k.dirt&1)&&!(k.floor&1))return;
  if(k.t<1.4)return;
  // Re-enter at the door and walk to the original destination. Replaying
  // the whole print route here would replace prints already wiped away.
  const door=kitchenCatPose(k);
  k.outside=false;
  if(k.dirt&1){k.step=5;k.t=0}
  holdKitchenPose(k,door);
  return;
 }
 if(k.dirt&1){
  if(k.step>=returnFromEnd&&k.t>=.82)k.step=0;
  if(k.t>1.55&&k.step<5){
   const i=++k.step;k.t=0;
   if(!k.lane)k.floor|=1<<i;
   else{
    const p=trackSpot(k,i),extra=k.extra??=[];
    if(!extra.some(q=>dist(p,q)<12))extra.push(p);
   }
   note(s,kitchenLines.track);
  }
 }else if(!k.wet&&(k.floor&1)&&k.t>5){
  const before=kitchenCatPose(k);
  k.lane=(k.lane||0)%3+1;
  k.dirt=1;k.step=0;k.t=0;holdKitchenPose(k,before);note(s,kitchenLines.again);witness(s,'whiteAgain');
 }
}
const kitchenExit={x:176,y:288};
function roomPrintAngle(prints,i){
 return prints[i].angle??printAngle(prints[i-1]||kitchenExit,prints[i]);
}
function roomTracks(s,previous){
 const k=s.kitchen;
 if(!k?.outside||!(k.dirt&1)||s.scene!=='room'||s.chore||k.mode!=='room'||isHidden(s))return;
 const c=s.cat,prints=k.prints??=[];
 if(prints.length>=18||k.lastPrint&&dist(k.lastPrint,c)<24)return;
 // Measure before the alternating paw offset and the floor limits are applied.
 const from=previous&&(previous.x!==c.x||previous.y!==c.y)?previous:k.lastPrint||kitchenExit;
 k.lastPrint={...c};
 const spot={angle:printAngle(from,c),x:Math.round(clamp(c.x,27,328)),y:Math.round(clamp(c.y+(prints.length%2?4:-4),140,297))};
 if(prints.some(p=>dist(p,spot)<17))return;
 prints.push(spot);note(s,kitchenLines.home);
}
function beginMop(s){
 if(!ownerRoom(s)||!roomDirty(s.kitchen)||s.chore||inLap(s))return;
 s.action='';s.target=null;s.holding=0;stopActivity(s);
 mealReply(s,'mop');s.chore='mop';s.house.head={x:179,y:242};
}
function mopRoom(s,head,from){
 const k=s.kitchen;
 s.house.head=head;
 // Freeze inferred headings from old saves before removing their neighbours.
 k.prints.forEach((p,i)=>{p.angle??=roomPrintAngle(k.prints,i)});
 k.prints=k.prints.filter(p=>!sweepHit(from,head,p,20));
 if(!roomDirty(k)){
  endChore(s);complete(s,'prints');finishKitchen(s);
 }
}
function scrubKitchen(s,pt,from){
 const k=s.kitchen,m=k.mode;
 if(m==='room'||k.run||k.wiping)return false;
 const beforeCat=m==='sweep'&&!k.alone&&!k.outside?kitchenCatPose(k):null;
 if(beforeCat)avoidTool(s,pt,from);
 from??=pt;
 const mask=m==='sweep'?'floor':m==='dry'?'wet':'dirt';
 const before=k[mask],count=k.extra?.length||0,spots=m==='sweep'?flourSpots:bathSpots;
 k.hand={x:clamp(pt.x,0,360),y:clamp(pt.y,0,360)};
 for(let i=0;i<spots.length;i++){
  const radius=m==='sweep'?(i?19:33):bathRadius;
  if(sweepHit(from,pt,spots[i],radius))k[mask]&=~(1<<i);
 }
 if(m==='sweep'&&count)k.extra=k.extra.filter(p=>!sweepHit(from,pt,p,20));
 // Removing the flour changes the clean cat's destination, never its position.
 if(beforeCat&&!k.dodge&&(before&1)&&!(k.floor&1)&&!(k.dirt&1)){
  holdKitchenPose(k,beforeCat);
 }
 if(before===k[mask]&&count===(k.extra?.length||0))return false;
 if(m==='wipe'){
  // Keep the paw dirty until the cloth has completed the stroke.
  k.dirt=before;k.wiping={...pt};k.tool=0;return true;
 }
 if(m==='rinse')k.wet|=before&~k.dirt;
 if(k[mask]||m==='sweep'&&k.extra?.length)return true;
 finishScrub(s,m);
 return true;
}
function finishScrub(s,m){
 const k=s.kitchen;
 note(s,kitchenLines[({sweep:'floor',rinse:'wash',dry:'dry',wipe:'wipe'})[m]]);
 if(m==='dry')k.washed=true;
 if(m==='dry'||m==='wipe')k.outside=true;
 kitchenTool(k,m==='rinse'?'dry':'room');
 // Sweeping pauses the walk. Resume the same stride unless starting a new lap.
 if(m!=='sweep')k.t=0;
 else if((k.dirt&1)&&!k.closed&&(k.outside||k.step===5)){
  k.step=k.outside?returnFromDoor:returnFromEnd;k.t=0;k.outside=false;
 }
 finishKitchen(s,m==='sweep');
}
function kitchenFan(s){
 const k=s.kitchen;
 if(k.mode!=='dry'||k.fan>0)return;
 k.fan=1.4;
 if(!s.diary.bath.air)note(s,kitchenLines.air);
}
// Offset-free local date. A manual game-day skip cannot start a night.
function nightDate(now){
 const zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'Asia/Tokyo';
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'}).formatToParts(now);
 const part=t=>parts.find(p=>p.type===t).value;
 return Number(part('hour'))<4?part('year')+part('month')+part('day'):'';
}
function tryNight(s,now,draw=Math.random){
 const k=s.kitchen;
 if(s.scene!=='kitchen'||k.phase!=='reach'||k.run)return;
 const date=nightDate(now);
 if(!date||date<=(s.diary.lastRace??''))return;
 s.diary.lastRace=date;
 if(draw()<.55)beginRace(k,draw()<.45?(draw()<.25?3:2):1);
}
// There are two real dishes. The third lap cannot bring either one back.
// Prices are an isolated comparison for T10, never a household charge.
function testBalance(k){return 1000-300*(k.dishes||[]).filter(x=>x==='broken').length}
function beginRace(k,laps){
 k.dishes=[];k.night=true;
 k.run={t:0,lap:1,laps,track:Math.random()<.5?'A':'B',plate:'shelf',vase:'shelf',jump:''};
}
// The catch is settled on input. Only its short animation lives outside the save.
// Shared by the shelf, the falling objects, the hand and touch targets.
const shelfDish=202,shelfVase=249;
function fallingDish(n){
 const u=clamp((n.t-1.8)/1.75,0,1);
 return {x:shelfDish+(182-shelfDish)*u,y:98+159*u*u};
}
function lateDish(n){
 return n.plate==='broken'&&n.t<3.95&&!(raceHands.get(n)||[]).some(h=>h.kind==='miss');
}
const raceHands=new WeakMap(),raceTrials=new WeakMap();
function smoothBag(t){const u=clamp((t-1)/3.8,0,1);return u*u*(3-2*u)}
function recordCatch(n,kind,x,y){
 const hands=raceHands.get(n)||[];
 hands.push({kind,x,y,t:n.t});raceHands.set(n,hands);
}
function raceOutcome(k){
 const saved=Number(k.vase==='saved')+Number(k.phase==='safe')+(k.dishes||[]).filter(v=>v==='saved').length;
 return !saved?'lost':saved===2+(k.dishes||[]).length?'intact':'partial';
}
const raceLines={intact:'下僕「……助かったぁ」',partial:'下僕「…………」',lost:'下僕「……ああぁ……」'};
function catchDish(s,what){
 const n=s.kitchen.run;
 if(!n)return;
 if(what==='vase'&&n.vase==='shelf'&&n.t<3.6){
  recordCatch(n,'vase',shelfVase,93);
  n.vase=s.kitchen.vase='saved';note(s,kitchenLines.vase);complete(s,'vase');
 }else if(what==='plate'&&n.plate==='fall'){
  const p=fallingDish(n);recordCatch(n,'plate',p.x,p.y);
  n.plate='saved';s.kitchen.dishes.push(n.plate);note(s,kitchenLines.saved);complete(s,'plate');
 }
}
const thrillRaces=new WeakSet();
function tickRace(s,dt){
 const k=s.kitchen,n=k.run,t=n.t+=dt;
 // A clean run stays clean. Each extra pass can knock one more utensil
 // off its hook if the kitchen is already a mess.
 for(const item of utensils){
  if(n.lap===item.lap&&t>=item.at&&t-dt<item.at&&debris(k))k.fallen|=item.bit;
 }
 const trial=raceTrials.get(n);
 if(trial==='intact'&&t>=1.25&&n.vase==='shelf')catchDish(s,'vase');
 if(t>=1.8&&n.plate==='shelf'){
  if(livingGrip(s,'plate')){n.plate='saved';k.dishes.push('saved')}
  else n.plate='fall';
 }
 if(trial&&trial!=='lost'&&t>=2.66&&n.plate==='fall')catchDish(s,'plate');
 if(trial==='intact'&&t>=3.52&&k.phase==='reach')putFlourAway(s);
 if(t>=3.55&&n.plate==='fall'){n.plate='broken';livingBreak(s,'plate');k.dishes.push(n.plate);note(s,kitchenLines.broken)}
 if(t>=3.6&&n.vase==='shelf'){
  if(livingGrip(s,'vase'))n.vase=k.vase='saved';
  else{n.vase=k.vase='tipped';livingBreak(s,'vase');note(s,kitchenLines.tipped)}
 }
 if(t>=3.85&&t-dt<3.85&&k.phase==='reach'){
  k.fallen|=loose.bag;knockFlour(s);
 }
 if(t>=6.4&&t-dt<6.4){
  n.jump='dodge'; // Preserve the floor landing in existing saves.
  if(n.lap===n.laps){
   const result=raceOutcome(k);
   if(result==='intact')complete(s,'intact');
   if(tryThrill(s,'race',Math.random,thrillRaces.has(n)))return;
  }
 }
 if(t<8.4)return;
 if(n.lap<n.laps){
  raceHands.delete(n);n.lap++;n.t=0;n.jump='';n.plate=k.dishes.length<2?'shelf':'empty';note(s,kitchenLines.encore);
 }else{
  delete k.run;

 }
}
function tickKitchen(s,dt){
 const k=s.kitchen;
 if(k.alone){
  if(mealInProgress(s))eating(s,dt);
  else{
   // Keep the last bite in the room's album. Join from the door on the next tick.
   delete k.alone;
   if(k.closed)k.outside=true;
   else if(!k.pausedRun&&!k.outside&&['idle','mix','safe','tidy','floor'].includes(k.phase)){
    holdKitchenPose(k,{x:310,y:204});
   }
  }
 }
 if(k.pausedRun)return;
 if(k.run){
  tickRace(s,dt);
  if(k.phase==='fall'){
   k.t=Math.min(2.45,k.t+dt);
   if(k.t>=.92&&k.t-dt<.92)witness(s,'whiteCat');
  }
  return;
 }
 k.tool+=dt;
 if(kitchenDodge(k,dt))return;
 if(k.wiping){
  if(k.tool>=wipeDuration){
   delete k.wiping;k.dirt=0;finishScrub(s,'wipe');
  }
  return;
 }
 if(k.fan>0){
  k.fan=Math.max(0,k.fan-dt);
  if(!k.fan&&s.diary.bath.air&&k.mode==='dry'){
   k.wet=0;k.washed=true;k.outside=true;note(s,kitchenLines.dry);
   kitchenTool(k,'room');k.t=0;finishKitchen(s);
  }
 }
 if(k.mode!=='room'||k.closed&&k.phase==='floor'||k.alone&&k.phase!=='mix')return;
 k.t+=dt;
 if(k.phase==='mix'&&k.t>=bake.done){
  note(s,kitchenLines.mix);kitchenPhase(k,'reach');
  if(k.alone)putFlourAway(s);
 }
 else if(k.phase==='reach'&&k.t>=4.8){
  kitchenPhase(k,'paw');k.dirt=1;note(s,kitchenLines.paw);
 }else if(k.phase==='paw'&&k.t>=3.2)knockFlour(s);
 else if(k.phase==='fall'){
  if(k.t>=.92&&k.t-dt<.92)witness(s,'whiteCat');
  if(k.t>=2.5)kitchenPhase(k,'floor');
 }else if(k.phase==='floor')kitchenWalk(s,dt);
}
// Snapshots use only visual state. No wall clock, random draw or input on replay.
function kitchenPose(k){
 return ['kitchen',k.phase,Math.round(k.t*100),k.dirt,k.wet,k.floor,k.step,+k.closed,+k.washed,k.dishes?.length||0,k.vase||'',
  +!!k.outside,k.lane||0,+!!k.night,k.dishes?.filter(q=>q==='broken').length||0,+!!k.collected,packSpots(k.extra),k.fallen||0,...(k.alone?[k.picked||0,'alone']:k.dodge?[k.picked||0,{...k.dodge}]:k.picked?[k.picked]:[])];
}
function replayKitchen(f){
 return {...newKitchen(),phase:f[1],t:f[2]/100,dirt:f[3],wet:f[4],floor:f[5],step:f[6],closed:!!f[7],washed:!!f[8],dishes:Array.from({length:f[9]},(_,i)=>i<f[14]?'broken':'saved'),vase:f[10],
  outside:!!f[11],lane:f[12]||0,night:!!f[13],collected:!!f[15],extra:unpackSpots(f[16]),fallen:f[17]||0,...(f[18]?{picked:f[18]}:{}),...(f[19]==='alone'?{alone:true}:f[19]?{dodge:{...f[19]}}:{})};
}
function validKitchen(s){
 const k=s.kitchen,d=s.diary;
 const bit=v=>typeof v==='boolean',num=(n,limit)=>Number.isInteger(n)&&n>=0&&n<=limit;
 const time=t=>Number.isFinite(t)&&t>=0&&t<=1e12;
 if(d?.bath!==undefined&&(!d.bath||!bit(d.bath.water)||!bit(d.bath.air)))return false;
 if(d?.lastRace!==undefined&&!(typeof d.lastRace==='string'&&/^\d{8}$/.test(d.lastRace)))return false;
 if(k===undefined)return s.scene!=='kitchen';
 if(!k||!validDodge(k.dodge)||!d?.bath||!kitchenPhases.includes(k.phase)||!kitchenModes.includes(k.mode)||
  !time(k.t)||!time(k.tool)||!bit(k.closed)||!bit(k.washed)||!num(k.step,returnFromDoor)||
  !num(k.dirt,fullCoat)||!num(k.wet,fullCoat)||!num(k.floor,63)||(k.dirt&k.wet)||
  (k.fan!==undefined&&(!time(k.fan)||k.fan>1.4))||
  (k.hand!==undefined&&(!k.hand||!time(k.hand.x)||!time(k.hand.y)||k.hand.x>360||k.hand.y>360)))return false;
 if(s.scene==='kitchen'&&(s.action||s.target||s.flow||s.chore||mealInProgress(s)&&!k.alone))return false;
 if(k.alone!==undefined&&(k.alone!==true||s.scene!=='kitchen'||k.run||!['room','sweep'].includes(k.mode)))return false;
 const point=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=360&&p.y>=0&&p.y<=360;
 if(k.wiping!==undefined&&(k.mode!=='wipe'||!point(k.wiping)||k.tool>=wipeDuration))return false;
 if(['outside','night','collected'].some(key=>k[key]!==undefined&&!bit(k[key]))||
  (k.lane!==undefined&&!num(k.lane,3))||(k.lastPrint!==undefined&&!point(k.lastPrint))||
  ['extra','prints'].some(key=>k[key]!==undefined&&(!Array.isArray(k[key])||k[key].length>18||!k[key].every(point))))return false;
 if(k.prints?.some(p=>p.angle!==undefined&&(!Number.isFinite(p.angle)||Math.abs(p.angle)>Math.PI)))return false;
 if((k.extra?.length||roomDirty(k))&&k.phase!=='floor')return false;
 if(k.mode!=='room'&&(k.phase!=='floor'||!({sweep:kitchenDirty(k),wipe:k.dirt===1&&!k.wet,rinse:k.dirt,dry:k.wet&&!k.dirt})[k.mode]))return false;
 if(k.phase==='floor'&&!(k.dirt||k.wet||kitchenDirty(k)||roomDirty(k)||debris(k)))return false;
 if(k.phase==='paw'&&(k.dirt!==1||k.floor||k.wet))return false;
 // v0.18.0 treated forehead and tail as part of the back.
 if(k.phase==='fall'&&(![7,fullCoat].includes(k.dirt)||k.floor!==1||k.wet))return false;
 if(['idle','safe','tidy','mix','reach'].includes(k.phase)&&(k.floor||k.dirt||k.wet))return false;
 if(k.dishes!==undefined&&(!Array.isArray(k.dishes)||k.dishes.length>2||k.dishes.some(x=>!['saved','broken'].includes(x))))return false;
 if(k.vase!==undefined&&!['saved','tipped'].includes(k.vase))return false;
 if(k.fallen!==undefined&&!num(k.fallen,15))return false;
 if(k.picked!==undefined&&(!num(k.picked,(1<<26)-1)||!k.picked||k.run||!debris(k)||(k.picked&~droppedMask(k))))return false;
 if(k.pausedRun!==undefined&&(!k.pausedRun||k.run||s.scene!=='kitchen'||!k.alone&&s.meal!=='done'))return false;
 const n=k.run??k.pausedRun;
 return n===undefined||!!(n&&(n.track===undefined||['A','B'].includes(n.track))&&
  (n.delay===undefined||[0,1,2].includes(n.delay))&&k.dishes&&k.dishes.length===Math.min(2,n.lap-1+Number(['saved','broken'].includes(n.plate)))&&
  (n.plate==='empty')===(n.lap===3)&&n.vase===(k.vase??'shelf')&&k.mode==='room'&&['reach','fall','safe'].includes(k.phase)&&time(n.t)&&n.t<8.4&&
  num(n.laps,3)&&n.lap>=1&&num(n.lap,n.laps)&&['shelf','fall','broken','saved','empty'].includes(n.plate)&&
  ['shelf','tipped','saved'].includes(n.vase)&&['','dodge','leap'].includes(n.jump));
}
