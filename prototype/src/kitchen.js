// A visit to the kitchen is optional. Dirt belongs to the surfaces it
// touched, not to a list of active quests. Bits 1/2/4/8/16 = paw, chest, back, forehead, tail.
const flourSpots=[{x:97,y:248},{x:136,y:277},{x:171,y:291},{x:213,y:308},{x:255,y:301},{x:290,y:321}];
const bathSpots=[{x:118,y:257},{x:158,y:211},{x:237,y:202},{x:143,y:154},{x:277,y:136}];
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
 shut:'台所の扉を閉めた。向こうで小さな足音がした。',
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
const busyKitchen=k=>k&&(!['idle','safe','tidy'].includes(k.phase)||!!k.run);
function enterKitchen(s){
 if(!freeRoom(s)||s.chore||inLap(s)||s.intro||s.diary.stamp)return false;
 stopActivity(s);s.target=null;s.action='';s.holding=0;
 s.scene='kitchen';s.kitchen??=newKitchen();
 // Separate temperament for water and moving air, retained with this cat.
 s.diary.bath??={water:Math.random()<.35,air:Math.random()<.45};
 return true;
}
function kitchenPhase(k,phase){k.phase=phase;k.t=0}
function kitchenTool(k,mode){k.mode=mode;k.tool=0;delete k.hand}
function leaveKitchen(s){
 if(s.scene!=='kitchen')return;
 const k=s.kitchen;
 s.scene='room';restCat(s,4);s.p={x:159,y:292};
 if(k.phase==='tidy'&&k.washed)roomPhase(s.life,'afterPetWash');
 settle(s);
}
function cook(s){
 const k=s.kitchen;
 if(k.phase!=='idle'||k.run)return;
 kitchenPhase(k,'mix');note(s,kitchenLines.mix);
}
function putFlourAway(s){
 const k=s.kitchen;
 if(k.phase!=='reach'&&k.phase!=='paw')return;
 if(k.dirt){
  kitchenPhase(k,'floor');k.step=0;
 }else{
  kitchenPhase(k,'safe');note(s,kitchenLines.safe);
 }
}
function knockFlour(s){
 const k=s.kitchen;
 if(k.phase!=='reach'&&k.phase!=='paw')return;
 kitchenPhase(k,'fall');k.dirt=fullCoat;k.floor=1;
 note(s,kitchenLines.fall);
}
function finishKitchen(s){
 const k=s.kitchen;
 if(k.phase!=='floor'||k.dirt||k.wet||k.floor)return;
 k.closed=false;kitchenPhase(k,'tidy');kitchenTool(k,'room');
 // One event, even if the floor needed a second pass.
 complete(s,'flour');
}
function kitchenDoor(s){
 const k=s.kitchen;
 if(k.run||k.phase!=='floor'||k.mode!=='room')return;
 k.closed=!k.closed;k.t=0;
 if(k.closed)note(s,kitchenLines.shut);
}
function careForCat(s){
 const k=s.kitchen;
 if(k.mode!=='room'||k.run)return;
 if(k.phase==='paw')putFlourAway(s);
 if(k.phase!=='floor')return;
 if(k.wet||k.dirt)kitchenTool(k,k.dirt?(k.dirt===1&&!k.wet?'wipe':'rinse'):'dry');
}
function kitchenWalk(s,dt){
 const k=s.kitchen;
 if(k.closed||k.mode!=='room')return;
 if(k.dirt&1){
  if(k.t>1.55&&k.step<5){
   k.t=0;k.floor|=1<<++k.step;note(s,kitchenLines.track);
  }
 }else if(!k.wet&&(k.floor&1)&&k.t>5){
  // A clean cat returning to the pile gets only one paw dirty.
  k.dirt=1;k.step=0;k.t=0;note(s,kitchenLines.again);witness(s,'whiteAgain');
 }
}
function scrubKitchen(s,pt,from=pt){
 const k=s.kitchen,m=k.mode;
 if(m==='room'||k.run)return false;
 const mask=m==='sweep'?'floor':m==='dry'?'wet':'dirt';
 const before=k[mask],spots=m==='sweep'?flourSpots:bathSpots;
 k.hand={x:clamp(pt.x,0,360),y:clamp(pt.y,0,360)};
 for(let i=0;i<spots.length;i++){
  const radius=m==='sweep'?(i?19:33):36;
  if(sweepHit(from,pt,spots[i],radius))k[mask]&=~(1<<i);
 }
 if(before===k[mask])return false;
 if(m==='rinse')k.wet|=before&~k.dirt;
 if(k[mask])return true;
 note(s,kitchenLines[({sweep:'floor',rinse:'wash',dry:'dry',wipe:'wipe'})[m]]);
 if(m==='dry')k.washed=true;
 kitchenTool(k,m==='rinse'?'dry':'room');k.t=0;
 if(m==='sweep'&&k.dirt&&!k.closed)k.step=0;
 finishKitchen(s);
 return true;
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
 k.dishes=[];
 k.run={t:0,lap:1,laps,plate:'shelf',vase:'shelf',jump:''};
}
function catchDish(s,what){
 const n=s.kitchen.run;
 if(!n)return;
 if(what==='vase'&&n.vase==='shelf'&&n.t<3.6){
  n.vase=s.kitchen.vase='saved';note(s,kitchenLines.vase);
 }else if(what==='plate'&&n.plate==='fall'){
  n.plate='saved';s.kitchen.dishes.push(n.plate);note(s,kitchenLines.saved);
 }else if(['dodge','leap'].includes(what)&&n.t>=4.3&&n.t<6.4&&!n.jump)n.jump=what;
}
function tickRace(s,dt){
 const k=s.kitchen,n=k.run,t=n.t+=dt;
 if(t>=1.8&&n.plate==='shelf')n.plate='fall';
 if(t>=3.55&&n.plate==='fall'){n.plate='broken';k.dishes.push(n.plate);note(s,kitchenLines.broken)}
 if(t>=3.6&&n.vase==='shelf'){n.vase=k.vase='tipped';note(s,kitchenLines.tipped)}
 if(t>=3.85&&t-dt<3.85)knockFlour(s);
 if(t>=6.4&&t-dt<6.4){
  n.jump||='leap';note(s,kitchenLines[n.jump]);
 }
 if(t<8.4)return;
 if(n.lap<n.laps){
  n.lap++;n.t=0;n.jump='';n.plate=k.dishes.length<2?'shelf':'empty';note(s,kitchenLines.encore);
 }else delete k.run;
}
function tickKitchen(s,dt){
 const k=s.kitchen;
 if(k.run){tickRace(s,dt);return}
 k.tool+=dt;
 if(k.fan>0){
  k.fan=Math.max(0,k.fan-dt);
  if(!k.fan&&s.diary.bath.air&&k.mode==='dry'){
   k.wet=0;k.washed=true;note(s,kitchenLines.dry);
   kitchenTool(k,'room');k.t=0;finishKitchen(s);
  }
 }
 if(k.mode!=='room')return;
 k.t+=dt;
 if(k.phase==='mix'&&k.t>=2.4)kitchenPhase(k,'reach');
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
 return ['kitchen',k.phase,Math.round(k.t*100),k.dirt,k.wet,k.floor,k.step,+k.closed,+k.washed,k.dishes?.length||0,k.vase||''];
}
function replayKitchen(f){
 return {...newKitchen(),phase:f[1],t:f[2]/100,dirt:f[3],wet:f[4],floor:f[5],step:f[6],closed:!!f[7],washed:!!f[8],dishes:Array(f[9]).fill('saved'),vase:f[10]};
}
function validKitchen(s){
 const k=s.kitchen,d=s.diary;
 const bit=v=>typeof v==='boolean',num=(n,limit)=>Number.isInteger(n)&&n>=0&&n<=limit;
 const time=t=>Number.isFinite(t)&&t>=0&&t<=1e12;
 if(d?.bath!==undefined&&(!d.bath||!bit(d.bath.water)||!bit(d.bath.air)))return false;
 if(d?.lastRace!==undefined&&!(typeof d.lastRace==='string'&&/^\d{8}$/.test(d.lastRace)))return false;
 if(k===undefined)return s.scene!=='kitchen';
 if(!k||!d?.bath||!kitchenPhases.includes(k.phase)||!kitchenModes.includes(k.mode)||
  !time(k.t)||!time(k.tool)||!bit(k.closed)||!bit(k.washed)||!num(k.step,5)||
  !num(k.dirt,fullCoat)||!num(k.wet,fullCoat)||!num(k.floor,63)||(k.dirt&k.wet)||
  (k.fan!==undefined&&(!time(k.fan)||k.fan>1.4))||
  (k.hand!==undefined&&(!k.hand||!time(k.hand.x)||!time(k.hand.y)||k.hand.x>360||k.hand.y>360)))return false;
 if(s.scene==='kitchen'&&(s.action||s.target||s.flow||s.chore||!['empty','done'].includes(s.meal)))return false;
 if(k.mode!=='room'&&(k.phase!=='floor'||!({sweep:k.floor,wipe:k.dirt===1&&!k.wet,rinse:k.dirt,dry:k.wet&&!k.dirt})[k.mode]))return false;
 if(k.phase==='floor'&&!(k.dirt||k.wet||k.floor))return false;
 if(k.phase==='paw'&&(k.dirt!==1||k.floor||k.wet))return false;
 // v0.18.0 treated forehead and tail as part of the back.
 if(k.phase==='fall'&&(![7,fullCoat].includes(k.dirt)||k.floor!==1||k.wet))return false;
 if(['idle','safe','tidy','mix','reach'].includes(k.phase)&&(k.floor||k.dirt||k.wet))return false;
 if(k.dishes!==undefined&&(!Array.isArray(k.dishes)||k.dishes.length>2||k.dishes.some(x=>!['saved','broken'].includes(x))))return false;
 if(k.vase!==undefined&&!['saved','tipped'].includes(k.vase))return false;
 const n=k.run;
 return n===undefined||!!(n&&k.dishes&&k.dishes.length===Math.min(2,n.lap-1+Number(['saved','broken'].includes(n.plate)))&&
  (n.plate==='empty')===(n.lap===3)&&n.vase===(k.vase??'shelf')&&k.mode==='room'&&['reach','fall','safe'].includes(k.phase)&&time(n.t)&&n.t<8.4&&
  num(n.laps,3)&&n.lap>=1&&num(n.lap,n.laps)&&['shelf','fall','broken','saved','empty'].includes(n.plate)&&
  ['shelf','tipped','saved'].includes(n.vase)&&['','dodge','leap'].includes(n.jump));
}
