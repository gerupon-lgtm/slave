'use strict';
// The prototype has one cat. The ledger belongs to this home, never
// to a display name. Derive stamps and opportunities instead of incrementing
// counters in animations, click handlers or replay.
const chores={
 flour:['粉の後始末',1,'すっかり、きれい！'],
 food:['ごはん',1,'ごはんを出した！'],door:['扉',1,'扉を開けた！'],box:['空き箱',2,'空き箱を置いた！'],
 toy:['猫じゃらし',1,'ひと遊びした！'],tray:['トイレ',2,'砂をならした！'],water:['水',1,'水を替えた！']
};
const extras={
 karuta:['猫あるあるカルタ・完走',1,'９枚取り終えた！'],
 ball:['猫と下僕とラリーと・完走',1,'最後まで遊んだ！'],mole:['ネズミ争奪戦・完走',1,'最後まで遊んだ！'],
 snack:['おやつ',1,'手からおやつを食べた！'],vine:['またたび',1,'またたびを置いた！'],quilt:['布団',1,'すきまを作った！'],
 service:['完璧な給仕',2,'ごはんを最後まで見守った！'],returning:['食事の付き添い',1,'食卓に戻った！'],
 pet:['なでて満足',1,'満足そうに目を閉じた！'],laprest:['膝を貸す',1,'動かずに耐えた！'],hold:['抱っこ',1,'腕に身を預けた！'],
 sleep:['安眠死守',2,'起こさずに済んだ！'],sand:['猫砂掃除',1,'砂を片づけた！'],prints:['足跡掃除',1,'床を拭いた！'],clean:['トイレの神様',2,'トイレも床もきれい！'],
 safe:['事故予防',2,'小麦粉を守った！'],rescue:['白猫救出作戦',3,'洗って乾かした！'],
 plate:['お皿の救出',1,'お皿を受け止めた！'],vase:['花瓶の救出',1,'花瓶を守った！'],
 intact:['被害ゼロ',3,'無事に走り終えた！'],pickup:['運動会の後始末',2,'破片を片づけた！'],
 playday:['本日の専属遊び係',2,'遊びに付き合った！'],
 dojo:['道場・完走',1,'最後まで戦った！'],champ:['道場・猫の勝利',2,'猫が勝った！'],improve:['道場・記録更新',1,'猫が勝った！'],
 mercy:['再審査',1,'特別に１個！']
};
const cardSize=20,cardGoals=[1,1,1,1,2,2,2,3];
const standardTrials=new WeakSet();
function catGrade(roll=Math.random()){
 return roll<.05?-1:roll<.70?0:roll<.90?1:roll<.98?2:5;
}
function rankAt(base,cards,prior=0){
 let level=base;
 while(level<titles.length){
  const need=prior>0?1:cardGoals[level-1];
  if(cards<need)return {level,need,cards};
  cards-=need;prior--;level++;
 }
 return {level,need:0,cards:0};
}
const titles=['飼い主','お世話係','専属お世話係','使用人','見習い下僕','一人前の下僕','熟練下僕','筆頭下僕','終身名誉下僕'];
function rankName(d,lv){
 if(lv===2&&d.role)return d.role==='mother'?'お母さん':'お父さん';
 return titles[lv-1];
}
const jobKind=id=>id.replace(/^\d+/,'');
const jobDay=id=>parseInt(id,10);
const faceValue=(d,i)=>d.grades?.[d.jobs[i]]?.value??(i<d.legacy&&jobKind(d.jobs[i])==='food'?2:chores[jobKind(d.jobs[i])][1]);
const scentEntries={
 pads:'肉球の香り',tuck:'嗅ぐ寸前にすっ',push:'肉球で鼻ぺちゃ',claw:'鼻に爪、ちくっ',
 sniffBack:'お互いにすんすん',turn:'鼻先でぷいっ',chomp:'鼻にガブッ！',slap:'嗅ぎすぎ注意'
};
const scentId=k=>'scent-'+k;
const endings={
 sakanade:'さかなで',inspection:'検品ねこ',
 ...Object.fromEntries(Object.entries(scentEntries).map(([k,name])=>[scentId(k),name])),
 wormTrap:'おなかは罠',wormRoll:'いもむしごろごろ',thriller:'猫スリラー',
 napStill:'寝息のおすそわけ',napEar:'耳だけぴくっ',napTail:'しっぽだけご立腹',napPush:'肉球でお断り',napSwat:'寝起きの一発',
 idleClaws:'気まぐれにバリバリ',idleNap:'ぴったりの寝床',
 flehmen:'フレーメン反応',bowlClaws:'トイレのあとにバリバリ',bowlNap:'そのまま、おやすみ',
 whiteCat:'白猫になりました',whiteAgain:'洗ったばかりなのに',
 early:'呼ぶ前に戻ってきた',called:'ご飯の付き添い',stayed:'そこにいてね',
 selfReturn:'ひとりで戻れます',alone:'離れて見守る食卓',
 through:'ちょっと廊下まで',pass:'開けてほしかっただけ',
 nest:'本体は箱',ignore:'今日は、箱より床',silent:'サイレントニャー',
 pawPause:'行き場を失った前足',stare:'そこに何かいる？',chatter:'窓辺のクラッキング',ankle:'とばっちり',protest:'鳥を返して',
 bliss:'ひと吸いのしあわせ',zen:'無の境地',escape:'あと一歩だったのに',
 duck:'手を伸ばしただけなのに',slipOut:'猫は液体',cuddle:'腕の中のぬくもり',bellyHug:'おなかまでおまかせ',resist:'そろそろ下ろして',nose:'鼻ちょん',wash:'仕上げは自分で',
 lap:'動けません',belly:'ヘソ天',around:'回り込んだはずが',dashOut:'さっき掃除したところ',grit:'足の裏に一粒',
 checkpoint:'関所',tail:'完全潜伏',caught:'現行犯',clue:'疑わしきは罰せず',sideJump:'横っ跳び',chase:'追いかけっこ',again:'延長戦',awardCat:'表彰状の正しい使い方',awardBox:'特別賞の中身',
 wakeHeat:'暖房係、起床',heater:'ファンヒーターの守り神',heaterTop:'天板で香箱座り',fanOff:'節電担当大臣'
};
const albumSize=Object.keys(endings).length,discoverySeconds=4.2,noticeGap=.6;
const albumJob=count=>'album'+String.fromCharCode(97+count/5);
for(let i=5;i<albumSize;i+=5)extras[albumJob(i)]=['図鑑 '+i+'件',i%10?2:3,'図鑑が'+i+'件に！'];
extras.collection=['図鑑完成',5,'全種類を発見！'];
Object.assign(chores,extras);
// The same easing drives the rise and the return to all fours.
const doorReach={start:1.1,up:1.78,down:2.92,end:3.6,glance:3.85,leave:5.25};
function doorHeight(t){
 const {start,up,down,end}=doorReach;
 return smooth(t,start,up)-smooth(t,down,end);
}
const doorAt={x:313,y:137},boxAt={x:42,y:259};
function doorStand(s){
 const size=lifeSize(s);
 return {x:338-45*.54*size,y:59+61*size};
}
const doorPhases=['hallClosed','hallAgain','toDoor','doorWait','inHall','turnAway'];
const boxPhases=['toBox','boxWait','boxJump','inBox','boxOut','pastBox'];
const housePhases=[...doorPhases,...boxPhases,'silent','slowBlink','blinkMeow'];
const smells=['bliss','zen','escape'];
const maxLogEntries=524288;
function newDiary(day=1){
 return {grades:{},mornings:day-1,legacy:0,role:'',jobs:[],attempts:[],album:[],reel:[],ticket:'',sniff:null,stamp:null,discovery:null};
}
function furnishings(){
 return {sand:[],water:false,tray:false,scuffs:false,door:'shut',box:'none',doorPlan:'',boxPlan:'',looked:false};
}
// Only legacy cushion parcels can provide a pillow.
const floorPillow=h=>!h.goodsBox&&!h.sofaPillow&&['placed','nest','ignore'].includes(h.box);
const ownsPillow=h=>!!h.sofaPillow||floorPillow(h);
function upgradeDiary(s){
 if(!s.diary){
  s.diary=newDiary();
  // Only credit a pre-upgrade serving that was actually recorded.
  for(let day=1;day<=Math.min(2,s.day);day++)if(s.log.includes(day+'日目　'+diaryLines.food.serve))s.diary.jobs.push(day+'food');
 }
 if(s.diary.mornings===undefined||!s.house){
  // Keep the value of every v0.12 serving and the title already granted.
  s.diary.legacy=s.diary.jobs.length;s.diary.mornings=s.day-1;
 }
 if(!s.diary.grades){
  s.diary.priorCards=Math.min(8,Math.floor(progress(s.diary).points/cardSize));
  s.diary.grades={};
  // Credit historical album milestones only on migration, without a long queue.
  const d=s.diary;
  if(d.stamp)d.stamp.index=stampIndex(d);
  for(let i=5;i<=d.album.length&&i<albumSize;i+=5)d.jobs.push(s.day+albumJob(i));
  // The pre-grades album was complete at 61 entries, independent of later additions.
  if(d.album.length>=61)d.jobs.push(s.day+'collection');
 }
 s.house={...furnishings(),...s.house};
 // Older saves cleared claw marks overnight. Only trust records since the last move.
 if(!s.house.scuffs&&s.day>1){
  const arrival=arrivalLine(homeId(s));
  for(let i=s.log.length-1;i>=0;i--){
   const line=s.log[i];
   if(line.endsWith(arrival)||line.endsWith(diaryLines.room.mend))break;
   if(line.endsWith(diaryLines.room.caught)||line.endsWith(diaryLines.room.clue)){
    s.house.scuffs=true;break;
   }
  }
 }
 if(!s.gameStart&&s.diary.jobs.some(job=>/^[1-9]\d*box$/.test(job)&&job!==s.day+'box'))s.house.sofaPillow=true;
}
function progress(d){
 let points=0,old=0,n=0,zeros=0;
 const totals=Object.create(null);
 for(let i=0;i<d.jobs.length;i++){
  const kind=jobKind(d.jobs[i]);
  points+=faceValue(d,i);
  if(i<d.legacy)old=points;
  if(!faceValue(d,i))zeros++;
  if(Object.hasOwn(extras,kind))continue;
  n++;
  totals[kind]=(totals[kind]||0)+1;
 }

 const earned=Math.min(Math.floor(n/2),n-Math.max(0,...Object.values(totals)));
 const base=old>=9?6:old>=6?5:old>=3?2:1;
 const {level,cards,need}=rankAt(base,Math.floor(points/cardSize),d.priorCards);
 const filled=points%cardSize;
 return {level,title:rankName(d,level),next:rankName(d,level+1),points,filled,base,cards,need,zeros,left:need?(need-cards)*cardSize-filled:0,
  sniffNeeded:n===2*earned?2:1,sniffOther:Object.keys(totals).find(id=>totals[id]>n/2),
  available:earned-d.attempts.length,happy:(d.scentJoy||0)+(d.catWins||0)+d.attempts.reduce((v,x)=>v+(x==='zen'?2:x==='bliss'?1:0),0)};
}
// Queue only the presentation. Each job is credited and saved immediately.
// The cursor is implicit for a single stamp, including pre-v0.18 saves.
const stampIndex=d=>d.stamp.index??d.jobs.length-1;
function stampBeat(a,i=0){return 1.2+i*(a.fast?.64:1.35)+(i>0&&a.roll&&i>=(a.cross||1)?1.35:0)}
function rankBeat(d){
 return stampBeat(d.stamp,Math.max(0,faceValue(d,stampIndex(d))-1))+(d.stamp.up?1.1:3.4);
}
const rankHold=4.5,rankFade=.65;
function cardOpacity(t,at,promoting=false){
 if(promoting)return smooth(t,0,.6)*(1-smooth(t,at-.3,at));
 return smooth(t,0,.6)*(1-smooth(t,at-noticeGap-.65,at-noticeGap));
}
// Older saves used small only for repeat chores. Decide from the actual award.
const pawBeat=i=>.16+i*.32, pawArrival=i=>pawBeat(i)+1.03;
function fullStamp(d,n=faceValue(d,stampIndex(d))){
 const a=d.stamp;
 if(a.up||a.roll)return true;
 const cross=a.cross??(cardSize-progress({...d,jobs:d.jobs.slice(0,stampIndex(d))}).filled);
 return n>=cross;
}
function stampDuration(d){
 if(!fullStamp(d)){
  const n=faceValue(d,stampIndex(d));
  return n?pawArrival(n-1)+.38:2.8;
 }
 return rankBeat(d)+(d.stamp.up?rankHold+2*rankFade:0);
}
function stampFrame(d,p){
 const a=d.stamp,i=stampIndex(d),n=faceValue(d,i),at=rankBeat(d);
 if(i!==d.jobs.length-1)p=progress({...d,jobs:d.jobs.slice(0,i+1)});
 if(!fullStamp(d,n)){
  let landed=0;
  while(landed<n&&a.t>=pawArrival(landed))landed++;
  return {n,landed,filled:p.filled-n+landed,title:p.title,rank:p,finished:false};
 }
 let index=0;
 while(index+1<n&&a.t>=stampBeat(a,index+1)-(a.fast?.19:.43))index++;
 const u=a.t-stampBeat(a,index),position=p.points-n+index;
 const {level,cards,need}=rankAt(p.base,Math.floor(position/cardSize),d.priorCards);
 const slot=position%cardSize,filled=slot+(n&&u>=0?1:0);
 // The printed paws arrive one by one. Display a multi-paw receipt's
 // entire credit immediately, on the current sheet and then the next.
 const total=n>1?Math.min(cardSize,slot+n-index):filled;
 // A rollover may have several more paws to print. The new level is
 // visible as soon as the threshold paw lands, even while eating.
 const promoted=a.up&&a.t>=stampBeat(a,cardSize-(p.points-n)%cardSize-1);
 return {at,n,u,slot,filled,total,promoted,left:(need-cards)*cardSize-total,title:rankName(d,level),next:rankName(d,level+1),
  finished:a.t>=at,rank:p};
}
function stampFor(d,index){
 const kind=jobKind(d.jobs[index]),jobs=d.jobs.slice(0,index);
 const old=progress({...d,jobs}),value=faceValue(d,index),cross=cardSize-old.filled;
 return {index,t:0,kind,cross,fast:value>2,roll:cross<value,up:!!old.next&&old.left<=value};
}
function complete(s,kind,grade){
 const d=s.diary,id=s.day+kind;
 if(!Object.hasOwn(chores,kind)||d.jobs.includes(id))return false;
 if(!kind.startsWith('album')&&!['collection','mercy','improve'].includes(kind))workEngaged(s,true);
 if(d.stamp)d.stamp.index=stampIndex(d);
 const fixed=kind.startsWith('album')||['collection','mercy','improve','ball','mole','karuta'].includes(kind);
 const rolled=grade??(fixed||standardTrials.has(s)?0:catGrade());
 const bonus=kind==='dojo'||kind==='champ'?Math.max(0,rolled):rolled;
 const value=bonus<0?0:chores[kind][1]+bonus;
 (d.grades??={})[id]={value,appeal:!value&&Math.random()<.2?'open':''};
 d.jobs.push(id);
 // If another activity interrupted a fully visible promotion and earned
 // its own receipt, return to that receipt. Never skip an unseen title.
 if(d.stamp?.up&&d.stamp.t>=rankBeat(d)+rankFade&&!canStamp(s))advanceStamp(d);
 d.stamp??=stampFor(d,d.jobs.length-1);
 if(['tray','sand'].includes(kind)&&d.jobs.includes(s.day+'tray')&&d.jobs.includes(s.day+'sand'))complete(s,'clean');
 if(['toy','champ','dojo','improve'].includes(kind)&&d.jobs.includes(s.day+'toy')&&
    ['champ','dojo'].some(k=>d.jobs.includes(s.day+k)))complete(s,'playday');
 return true;
}
function dojoCredit(s,cat){
 const has=k=>s.diary.jobs.includes(s.day+k);
 if(has('champ')||has('improve')||has('dojo')&&!cat)return;
 complete(s,has('dojo')?'improve':cat?'champ':'dojo');
}
function appealGrade(s,id,roll=Math.random()){
 const g=s.diary.grades?.[id];
 if(!g||g.appeal!=='open'||s.diary.jobs.includes(s.day+'mercy'))return false;
 g.appeal=roll<.1?'yes':'no';
 if(g.appeal==='yes')complete(s,'mercy');
 return true;
}
// Owner actions may overlap a meal. Autonomous room events wait their turn.
const ownerRoom=s=>s.scene==='room'&&!s.flow;
function freeRoom(s){return ownerRoom(s)&&!mealInProgress(s)}
function callInterest(s){
 ensureNature(s);newFeeling(s);
 return (s.nature==='playful'?.08:s.nature==='sensitive'?-.06:0)+
  (s.contact.tone==='open'?.13:s.contact.tone==='cross'?-.17:0);
}
function mealReply(s,id,roll=Math.random()){
 if(!ownerRoom(s)||!mealInProgress(s)||s.life.phase!=='rest')return;
 ensureNature(s);newFeeling(s);
 const loud=['hey','vacuum','repeat'].includes(id),friendly=['name','call','box','door'].includes(id);
 const shy=s.nature==='sensitive',curious=s.nature==='playful';
 const mood=s.contact.tone;
 const interest=(friendly?.66:loud?.72:.36)+(curious?.15:shy&&loud?.2:0)
  +(mood==='open'?.12:mood==='cross'&&!loud?-.22:0)-(s.hearty?.18:0);
 if(roll>=interest)return;
 const startled=loud&&roll<(shy?.68:mood==='cross'?.47:.18);
 const approach=friendly&&roll<(curious?.36:.14)+(mood==='open'?.19:mood==='cross'?-.18:0);
 const kind=startled?'startle':approach?'approach':'look';
 s.house.reply={kind,left:startled?.72:approach?1.4:1};
 s.meal='pause';
}
function tickReply(s,dt){
 const a=s.house.reply;
 if(!a)return false;
 a.left-=dt;
 if(a.left<=0){delete s.house.reply;return false}
 if(a.kind==='approach'&&dist(s.cat,s.p)>29)walk(s.cat,s.p,67,dt);
 return true;
}
function inspect(s,kind){
 if(!ownerRoom(s)||s.chore)return false;
 const h=s.house,l=s.life;
 if(kind==='door'&&canCloseHall(l)){
  if(l.phase==='inHall'){
   h.door='through';note(s,diaryLines.room.out);witness(s,'through');
  }
  roomPhase(l,'hallClosed');return true;
 }
 if(kind==='door'&&l.phase==='hallClosed'&&l.time>=.45){
  note(s,diaryLines.room.hesitate);roomPhase(l,'hallAgain');return true;
 }
 if(kind==='door'&&l.phase==='hallClosed')return true;
 if(kind==='door'&&['inHall','hallAgain'].includes(l.phase)){
  // Finish crossing the threshold before shutting the door.
  l.closeAfterCross=true;return true;
 }
 if(kind==='box'&&!['sealed','unpacked'].includes(h.box))return false;
 if(s.action===kind)return true;
 s.greeting=20;s.holding=0;s.cue=0;
 const destination=kind==='door'?{x:257,y:148}:{x:134,y:277};
 move(s,destination.x,destination.y,kind);
 return true;
}
function shutDoor(s){
 s.house.door='shut';s.house.doorPlan='';
 note(s,diaryLines.room.close);
}
function useObject(s,kind){
 const h=s.house;
 if(kind==='door'&&h.door!=='shut'){
  shutDoor(s);
  if(mealInProgress(s))mealReply(s,kind);
  return;
 }
 if(kind==='door'&&h.door==='shut'){
  h.door='open';
  h.doorPlan||=Math.random()<(s.nature==='playful'?.68:.48)?'through':'pass';
  note(s,diaryLines.room.open);complete(s,'door');if(revealDoorstep(s))return;
 }else if(kind==='box'&&h.box==='sealed'){
  h.box='unpacked';note(s,h.sofaPillow?diaryLines.room.cover:diaryLines.room.unpack);
 }else if(kind==='box'&&h.box==='unpacked'){
  h.box='placed';
  h.boxPlan||=Math.random()<(s.nature==='sensitive'?.5:.76)?'nest':'ignore';
  if(!h.sofaPillow)h.pillowAt=s.catTime;
  note(s,h.sofaPillow?diaryLines.room.put:diaryLines.room.placePillow);complete(s,'box');
 }
 if(mealInProgress(s))return mealReply(s,kind);
 if(kind==='box'&&h.box==='placed'){
  roomPhase(s.life,'toBox');
 }else if(kind==='door')roomPhase(s.life,'toDoor');
 else restCat(s,6);

}
// A request can be ignored. Only the object persists across interruptions.
// If the cat is called or fed, it can come back to look later.
function checkRoom(s,dt){
 if(s.action==='door'&&s.life.phase==='doorWait'){
  const l=s.life;
  if(l.time>=doorReach.down)l.time=Math.min(doorReach.end,l.time+dt);
  else l.time=Math.min(doorReach.start,l.time+dt);
  return true;
 }
 if(!freeRoom(s)||s.action||s.holding>0||s.intro)return false;
 const h=s.house,l=s.life,c=s.cat,m=l.phase;
 const far=dist(s.p,boxAt)>111;
 if(m==='rest'){
  if(l.time<.38)return false;
  if(h.door==='open')roomPhase(l,'toDoor');
  else if(h.box==='placed'&&far)roomPhase(l,'toBox');
  else return false;
  return true;
 }
 if(!housePhases.includes(m))return false;
 const go=(pt,v)=>{
  if(Math.abs(pt.x-c.x)>1)l.right=pt.x>c.x;
  return walk(c,pt,v,dt);
 };
 const next=k=>roomPhase(l,k);
 const finish=()=>{if(s.meal==='empty')next('returnBowl');else restCat(s,2.3)};
 const t=l.time+=dt;
 if(m==='slowBlink'||m==='blinkMeow'){
  l.right=c.x<s.p.x;
  if(t>=2.85){
   note(s,diaryLines.gesture.blink);
   if(m==='blinkMeow')next('silent');else finish();
  }
 }else if(m==='silent'){
  l.right=c.x<s.p.x;
  if(t>1.25&&t-dt<=1.25){note(s,diaryLines.gesture.silent);witness(s,'silent')}
  if(t>2.3)finish();
 }else if(m==='toDoor'){
  // Shorter cats walk closer to the door before standing up.
  if(go(doorStand(s),124))next('doorWait');
 }else if(m==='doorWait'){
  l.right=h.door==='shut'||t<.74||t>1.45;
  if(h.door==='shut'){
   // Still a request while the cat looks back. Accept the normal door tap
   // until the cat actually gives up; don't make opening it mandatory.
   l.right=t<doorReach.glance;
   if(t>doorReach.leave)finish();
  }
  else if(t>1.55)next(h.doorPlan==='through'?'inHall':'turnAway');
 }else if(m==='inHall'){
  if(t<.65)go({x:316,y:91},112);
  // Capture the walk out before the six-second pause displaces it from the reel.
  if(t>=hallArrival&&t-dt<hallArrival)witness(s,'through');
  if(l.closeAfterCross&&canCloseHall(l)){inspect(s,'door');return true}
  if(t>hallReturn&&go(doorAt,103)){
   h.door='through';note(s,diaryLines.room.through);witness(s,'through');
   if(l.closeAfterCross)shutDoor(s);
   finish();
  }
 }else if(m==='hallClosed'){
  if(t>=.45&&t-dt<.45)note(s,diaryLines.room.again);
  if(t>9)next('hallAgain');
 }else if(m==='hallAgain'){
  if(t>3.1&&go(doorAt,103)){if(l.closeAfterCross)shutDoor(s);finish()}
 }else if(m==='turnAway'){
  if(go({x:182,y:213},97)){
   h.door='pass';note(s,diaryLines.room.pass);witness(s,'pass');finish();
  }
 }else if(m==='toBox'){
  if(go({x:92,y:241},118))next('boxWait');
 }else if(m==='boxWait'){
  l.right=!far&&t>1.1;
  if(t>=1.15&&t-dt<1.15&&h.box==='placed'){
   note(s,diaryLines.room.inspect);witness(s,'inspection');
  }
  if(h.box!=='placed'||!far){if(t>4.2)finish()}
  else if(t>1.33)next(h.boxPlan==='nest'?'boxJump':'pastBox');
 }else if(m==='boxJump'){
  if(go(boxAt,108))next('inBox');
 }else if(m==='inBox'){
  if(t>.87&&h.box==='placed'){
   h.box='nest';note(s,diaryLines.room.nest);witness(s,'nest');
  }
  if(t>=2.2&&t-dt<2.2&&offerMole(s,'boxMole'))return true;
  if(t>5){l.goal={x:135,y:234};next('boxOut')}
 }else if(m==='boxOut'){
  if(go(l.goal,173))finish();
 }else if(m==='pastBox'){
  if(go({x:181,y:251},105)){
   h.box='ignore';note(s,diaryLines.room.ignore);witness(s,'ignore');restCat(s,3.5);
  }
 }
 return true;
}
function nameCall(s,roll=Math.random()){
 if(!ownerRoom(s)||s.action||s.chore)return false;
 if(mealInProgress(s)){mealReply(s,'name',roll);return true}
 if(s.life.phase==='legLook')return true;
 if(s.life.phase==='legWash'&&s.life.time<legGroomEnd('legWash')-.7){
  const raised=Math.min(.65,s.life.time);
  roomPhase(s.life,'legLook');s.life.time=raised;
  note(s,diaryLines.touch.legLook);return true;
 }
 if(sleepingAnswer(s,roll))return true;
 if(inLap(s)||s.life.phase==='bowlSleep')return false;
 enterRoom(s);stopActivity(s);s.greeting=20;s.holding=0;s.cue=0;
 const interest=callInterest(s);
 // Keep the original silent reply rate. Some start with two slow blinks.
 const silent=.38-interest,approach=.79+interest*.5;
 const warm=s.contact.tone==='cross'?.15:s.nature==='patient'?.6:.42;
 if(roll<silent){
  s.life.right=s.cat.x<s.p.x;
  roomPhase(s.life,roll<silent*(1-warm)?'silent':'blinkMeow');
 }else if(roll<silent+(approach-silent)*warm*.65){
  s.life.right=s.cat.x<s.p.x;roomPhase(s.life,'slowBlink');
 }else if(roll<approach)s.holding=4;
 else roomPhase(s.life,'lookBack');
 return true;
}
function sniffChoice(s,roll){
 const trust=s.contact.trust;
 const chance=s.contact.tone==='cross'?.82:s.nature==='sensitive'?.55:s.nature==='patient'?.29:.4;
 return roll<chance-.18*trust?'escape':roll>.8?'zen':'bliss';
}
function startSniff(s,forcedNap){
 if(s.napTouch&&['bite','leave'].includes(s.napTouch.pet))return false;
 const d=s.diary;
 if(s.scene!=='pet'||s.finger||petLocked(s.touch)||!progress(d).available||!['empty','done'].includes(s.meal))return false;
 if(!d.ticket||s.catTime>=d.reconsider){
  d.ticket=sniffChoice(s,Math.random());d.reconsider=s.catTime+20;
 }
 d.sniff={t:0,tried:false};
 if(s.napTouch)d.sniff.nap=forcedNap||napResult(d.ticket,Math.random());
 d.reel=[];d.sample=0;s.pet=0;s.touch=newTouch();s.scene='sniff';return true;
}
function leanIn(s){
 const d=s.diary,a=d.sniff;
 if(s.scene!=='sniff'||!a||a.tried||a.t<1.25||!progress(d).available)return false;
 if(a.nap)d.ticket=napSniffs[a.nap];
 a.tried=true;a.t=0;d.attempts.push(d.ticket);
 return true;
}
function sniffDone(a){return a.t>=(a.nap?3.4:1.95)}
function tickSniff(s,dt){
 const d=s.diary,a=d.sniff;
 a.t=Math.min(6,a.t+dt);
 if(a.nap){
  if(a.tried&&a.t>=3.4&&a.t-dt<3.4){
   note(s,diaryLines.touch[a.nap]);
   if(a.nap==='still')complete(s,'sleep');
   witness(s,'nap'+a.nap[0].toUpperCase()+a.nap.slice(1));
  }
  return;
 }
 if(a.tried&&a.t>=1.95&&a.t-dt<1.95){
  note(s,diaryLines.touch[d.ticket]);
  witness(s,d.ticket);
 }
}
function finishSniff(s){
 const d=s.diary;
 if(d.sniff.tried){
  if(!sniffDone(d.sniff))return false;
  if(d.sniff.nap)exitNap(s,d.sniff.nap==='swat');
  else if(d.ticket==='escape'){
   s.life.goal={x:s.cat.x<180?285:76,y:202};s.life.right=s.cat.x<180;roomPhase(s.life,'flee');
  }else roomPhase(s.life,'afterPetWash');
  d.ticket='';delete d.reconsider;
 }
 if(s.napTouch)exitNap(s);
 d.sniff=null;return true;
}

// Record poses, not screenshots or input. A replay has no random decisions,
// no calls to tick(), no live timers, no audio and no writes to the home.
// Hundredths of a second, through the receipt stamp or the cat settling in the box.
const deliveryReplayEnd=430;
const frameMax=46,pawFrames=67,inspectionFrames=185;
function packSpots(list){return (list||[]).flatMap(p=>[Math.round(p.x),Math.round(p.y)])}
function unpackSpots(points=[]){
 return Array.from({length:points.length/2},(_,i)=>({x:points[i*2],y:points[i*2+1]}));
}
// Old room frames have flat x,y pairs. New ones keep each paw heading too.
function packPrints(prints=[]){
 return prints.map((p,i)=>[Math.round(p.x),Math.round(p.y),roomPrintAngle(prints,i)]);
}
function unpackPrints(data=[]){
 return Array.isArray(data[0])?data.map(([x,y,angle])=>({x,y,angle})):unpackSpots(data);
}
function pose(s){
 const l=s.life,d=s.diary,h=s.house;
 const n=Math.round;
 const flags=+!!h.highSeat+2*!!h.afterSniff+4*!!h.sofaPillow+8*!!h.sofaThreads+16*!!h.goodsBox+32*!!h.awardPaper+64*!!h.awardBox+
  128*!!l.alternateKick+(l.openCarton==='ship'?512:l.openCarton?256:0);
 if(s.scene==='kitchen')return kitchenPose(s.kitchen);
 if(s.scene==='hug')return ['hug',n(d.hug.t*100),d.hug.result];
 if(s.scene==='sniff')return ['sniff',n(d.sniff.t*100),+d.sniff.tried,d.ticket,...(d.sniff.nap?[d.sniff.nap,+l.right]:[])];
 if(s.scene==='pet'&&s.finger)return ['nose',n(s.finger*100),s.contact.tone];
 // Snapshot only visible purchases. Never resolve an old clip against today's inventory.
 const goods=Object.fromEntries(Object.entries(displayedGoods(s)).filter(([,id])=>id));
 const opening=watchingParcel(s);
 const season=typeof seasonalShot==='function'&&seasonalShot(s);
 const furnished=!!season||!!opening||Object.keys(goods).length>0;
 const reply=l.napReply?{kind:l.napReply.kind,t:n(l.napReply.t*100)/100}:null;
 return ['room',n(s.catTime*100),n(s.cat.x),n(s.cat.y),n(s.p.x),n(s.p.y),+s.look,+!!s.target,
  l.phase,n(l.time*100),+l.right,n(l.wand.x),n(l.wand.y),h.door,h.box,s.meal,n(s.remaining*100),
  s.prior,n(s.age*100),n((s.greeting??20)*100),+s.visiting,+!!s.cue,+!!s.holding,l.round,+h.water,+h.tray,+h.scuffs,packSpots(h.sand),
  +!!h.scatter,+!!h.invited,+(inLap(s)&&progress(d).level===titles.length),packPrints(s.kitchen?.prints),h.extraFood||0,
  ...(furnished?[flags,homeId(s),reply,goods,...(opening?[[opening.id,n(opening.watch*100),...(opening.ship?[1]:[])]]:l.phase==='inspection'?[verdict(s)]:season?[null]:[]),...(season?[season]:[])]:reply?[flags,homeId(s),reply]:homeId(s)!=='studio'||h.sofaPillow||h.sofaThreads||h.goodsBox||h.awardPaper||h.awardBox||l.alternateKick?[flags,homeId(s)]:l.phase==='relief'?[flags]:[])];
}
// Record what was actually on screen. For room, tray and kitchen shots keep
// the regular replay frame so position, direction and remaining dirt survive.
function flehmenPose(s,{kind,t}=s.house.flehmen){
 const picture=kind==='food'?['food',s.house.extraFood||0]:
  s.scene==='toy'?['toy',s.toy.origin.x,s.toy.origin.y,s.toy.x,s.toy.y]:pose(s);
 return ['flehmen',kind,Math.round(t*100),picture,s.house.bits||0,s.house.raked||0];
}
// Toy and pour scenes have no ordinary reel. Sample the real grip and bowl
// in the 1.5 s before the freeze. A negative timestamp marks the lead-in.
function recordLead(s,kind,t){
 const d=s.diary;
 if(t< -1.5||t>=0||d.album.some(e=>e.id==='flehmen'))return;
 const last=d.reel.at(-1);
 if(last?.[0]!=='flehmen'||last[1]!==kind||last[2]>=0)d.reel=[];
 else if(Math.floor(Math.min(-1,Math.round(t*100))/10)===Math.floor(last[2]/10))return;
 d.reel.push(flehmenPose(s,{kind,t:Math.min(t,-.01)}));
}
function recordFlehmen(s,a){
 const d=s.diary;
 if(d.album.some(e=>e.id==='flehmen'))return;
 if(a.t>=flehmenStart(a.kind)+flehmenBeat.capture)return witness(s,'flehmen');
 // Replay advances every 100 ms. Sampling fixed intervals avoids a shorter
 // pause on phones that render only two or three frames per interval.
 const last=d.reel.at(-1);
 if(last?.[0]==='flehmen'&&Math.floor(Math.round(a.t*100)/10)===Math.floor(last[2]/10))return;
 d.reel.push(flehmenPose(s));
 if(d.reel.length>flehmenMax)d.reel.shift();
}
function replayFlehmen(f,day){
 const [,kind,time,base,bits,raked]=f;
 const lead=Math.min(0,time/100);
 let v;
 if(base[0]==='food'){
  v={scene:'food',cat:bowl,meal:'done',remaining:0,catTime:0,house:{extraFood:base[1]},flow:{kind:'pour',t:2.32+lead,extra:true,sniffFood:true}};
 }else if(base[0]==='toy'){
  const [,x,y,tx,ty]=base;
  v={scene:'toy',catTime:0,toy:{...toy(),phase:'groom',timer:1.5+lead,origin:{x,y},x:tx,y:ty}};
 }else{
  v=frameState(base,day);
  v.scene=base[0]==='nose'?'pet':base[0];
 }
 v.diary??=newDiary(day);
 v.house??={};
 if(time>=0)v.house.flehmen={kind,t:time/100,scene:v.scene};
 if(kind==='tray'){v.chore='scoop';v.house.bits=bits;v.house.raked=raked}
 return v;
}
function frameState(frame,day){
 if(frame[0]==='delivery'){
  const [,i,t,absent,rare,count,residence]=frame;
  return {...fresh(),day,residence,guests:{people:{[i]:{type:i,count}}},
   visit:{kind:'guest',phase:'delivered',i,t:t/100,door:true,absent:!!absent,rare:!!rare}};
 }
 if(frame[0]==='reverse')return {catTime:frame[1]/100,touch:{phase:'reverse',bristle:frame[2],timer:frame[1]/100}};
 if(frame[0]==='scent')return {scent:{part:frame[1],result:frame[2],t:frame[3]/100},catTime:frame[4]/100};
 if(frame[0]==='flehmen')return replayFlehmen(frame,day);
 if(frame[0]==='kitchen')return {kitchen:replayKitchen(frame)};
 if(frame[0]==='hug')return {diary:{hug:{t:frame[1]/100,result:frame[2]}}};
 if(frame[0]==='nose')return {finger:frame[1]/100,contact:{tone:frame[2]}};
 if(frame[0]==='sniff')return {life:{right:!!frame[5]},diary:{ticket:frame[3],sniff:{t:frame[1]/100,tried:!!frame[2],nap:frame[4]}}};
 const [,time,x,y,px,py,look,move,phase,t,right,wx,wy,door,box,meal,remaining,prior,age,greeting,visiting,cue,holding,round]=frame;
 const opening=Array.isArray(frame[37])?frame[37]:null;
 return {day,...(frame[38]?seasonReplay(frame[38]):{}),...(opening?{deliveries:[{id:opening[0],...(opening[2]?{ship:true}:{}),previous:frame[36]?.[goodsCatalog[opening[0]][0]],watch:opening[1]/100,elapsed:parcelClock(opening[1]/100)}]}:{previewVerdict:frame[37]}),residence:frame[34]??'studio',devoted:!!frame[30],kitchen:{prints:unpackPrints(frame[31])},catTime:time/100,cat:{x,y},p:{x:px,y:py},look:!!look,target:move?{x:px,y:py}:null,
  ...(frame[36]?{goods:{...frame[36]}}:frame[35]&&goodsEvents[phase]?{goods:{bed:goodsEvents[phase].item}}:{}),
  life:{phase,time:t/100,alternateKick:!!(frame[33]&128),openCarton:frame[33]&512?'ship':frame[33]&256?'plain':undefined,napReply:frame[35],right:!!right,wand:{x:wx,y:wy},round},house:{door,box,awardPaper:!!(frame[33]&32),awardBox:!!(frame[33]&64),goodsBox:!!(frame[33]&16),water:!!frame[24],tray:!!frame[25],scuffs:!!frame[26],sand:unpackSpots(frame[27]),scatter:!!frame[28],invited:!!frame[29],extraFood:frame[32]||0,sofaThreads:!!(frame[33]&8),sofaPillow:!!(frame[33]&4),highSeat:!!(frame[33]&1),afterSniff:!!(frame[33]&2)},meal,remaining:remaining/100,
  prior,age:age/100,greeting:greeting/100,visiting,cue,holding};
}
// Each prop lasts just for the opening pose, never for a whole shift.
function awardCatMorning(s,gift){
 s.cat={x:189,y:190};
 if(gift==='shield'){
  s.house.awardBox=true;
  note(s,'営業部　特別賞の盾を取り出したら、'+s.name+'が化粧箱にすっぽり。');
 }else{
  s.house.awardPaper=true;
  note(s,'営業部　賞状を置いたら、'+s.name+'が真ん中に座った。');
 }
}
function awardCatHere(s){
 return (s.house.awardPaper||s.house.awardBox)&&(!s.scene||s.scene==='room')&&s.meal==='empty'&&s.life.phase==='rest'&&
  !s.action&&!s.target&&!s.holding&&!s.house.reply&&s.age<4.5;
}
function witness(s,id){
 const d=s.diary;
 if(!id||d.album.some(e=>e.id===id))return;
 let end=id==='flehmen'&&s.house.flehmen?flehmenPose(s):pose(s);
 if(s.kitchen?.alone&&['alone',...outcomes].includes(id))end=pose({...s,scene:'room'});
 const maxFrames=id==='inspection'&&activeParcel(s)?.watch?inspectionFrames:id==='pawPause'?pawFrames:id==='wormRoll'?wormFrames:id==='flehmen'?flehmenMax:frameMax;
 const frames=(id==='flehmen'?d.reel:d.reel.filter(f=>f[0]===end[0])).slice(1-maxFrames);
 if(id.startsWith('scent-')&&s.scent){
  // Rebuild this short deterministic take, without a previous attempt or idle frames.
  const {part,result,t}=s.scent;
  frames.length=0;
  const sample=ms=>['scent',part,result,ms,Math.max(0,Math.round((s.catTime-t)*100)+ms)];
  for(let i=0;i<scentEnd*100;i+=10)frames.push(sample(i));
  end=sample(scentEnd*100);
 }
 if(id==='inspection'&&sniffDelivery(s.visit)){
  const a=s.visit;
  frames.length=0;
  const sample=t=>['delivery',a.i,t,+a.absent,+a.rare,s.guests.people[a.i].count,homeId(s)];
  for(let t=0;t<deliveryReplayEnd;t+=10)frames.push(sample(t));
  end=sample(deliveryReplayEnd);
 }
 if((id==='awardCat'||id==='awardBox')&&awardCatHere(s)){
  // A brief glimpse still gives the diary the whole tail-tuck and the punchline on replay.
  frames.length=0;
  for(let time=0;time<=360;time+=10){
   const frame=end.slice();
   frame[1]=frame[18]=time;
   if(time<360)frames.push(frame);else end=frame;
  }
 }
 if(id==='sakanade'){
  frames.length=0;
  for(let level=1;level<=4;level++)
   for(let t=0;t<(level===4?220:70);t+=10)frames.push(['reverse',t,level]);
  end=['reverse',220,4];
 }
 if(id==='thriller')frames.length=0;
 frames.push(end);
 d.album.push({id,day:s.day,clock:Math.floor(s.clock||0),house:wallet(s).count,trust:s.contact?.trust??0,cat:residentId(s),...(ageOf(s)?{stage:ageOf(s)}:{}),name:s.name,coatId:s.coatId??defaultCoat,frames});
 if(id==='thriller'&&s.thrill)d.album.at(-1).thrill={...s.thrill,t:0};
 // Album entries are unique and ordered. Keep the first unannounced
 // entry as the cursor, so a second discovery cannot overwrite it.
 const count=d.album.length;
 if(count===albumSize&&!d.jobs.some(x=>jobKind(x)==='collection'))complete(s,'collection');
 else if(count%5===0)complete(s,albumJob(count));
 d.discovery??={id,t:0};
}
// A water change or a discovery can also cross the threshold during a
// meal. Resume the same title and jingle after eating, at any level.
function mealPromotion(s){
 return s.diary.stamp?.up&&mealInProgress(s);
}
// The compact paw flight can share the screen with the cat inspecting
// fresh litter. Keep the large certificate out of the way until it leaves.
function canStamp(s){
 if(typeof holidayActive==='function'&&holidayActive(s))return false;
 // A short chime gets the caption first. The clock at the door keeps
 // running. Answering it pauses the award until we return to the room.
 if(s.guests?.bell&&doorNotice(s))return false;
 // During a meal only pause the title and jingle; paws land as usual.
 if(mealPromotion(s)&&s.diary.stamp.t>=rankBeat(s.diary))return false;
 return ownerRoom(s)&&!s.relocation&&!s.chore&&(!traySequence(s)||
  s.diary.stamp?.kind==='tray'&&!fullStamp(s.diary));
}
function canAnnounce(s){
 // Scenes with their own progress display or clock must not show a frozen card.
 if(s.clip||s.visit||s.quiz||s.jigsaw||s.scene==='boxStory'||s.scene==='room'&&s.guests?.bell)return false;
 return !s.relocation&&!s.thrill&&!s.flow&&!s.match&&!s.chore&&!traySequence(s)&&!s.house?.flehmen&&!(s.scene==='room'&&s.diary.stamp)&&!(s.scene==='kitchen'&&(s.kitchen.mode!=='room'||s.kitchen.run));
}
// Only the animation queue is transient. A shift may interrupt an
// ordinary stamp, but never dismiss a zero result, full card or promotion.
// Inspecting a parcel during a shift can earn an album bonus before the
// room can show it. Keep that receipt, even behind an earlier zero result.
// Preserve the queue boundary when one of those precedes a small award.
function settleStamps(d,through){
 while(d.stamp&&stampIndex(d)<=through){
  const i=stampIndex(d);
  const unseenAlbum=d.stamp.t===0&&(d.stamp.kind.startsWith('album')||d.stamp.kind==='collection');
  if(unseenAlbum||!faceValue(d,i)||fullStamp(d)){
   d.stamp.beforeWork=through;
   break;
  }
  d.stamp=i+1<d.jobs.length?stampFor(d,i+1):null;
 }
}
// A new activity ends only the ordinary receipt that was already on screen.
// Unseen awards, zero results and full cards keep their place in the queue.
function finishShownStamp(d){
 if(d.stamp?.t>0&&faceValue(d,stampIndex(d))&&!fullStamp(d))settleStamps(d,stampIndex(d));
}
// A holiday scene pauses the room clock. File the visible sheet, but
// keep an unseen promotion and any later jobs for the return to the room.
function tuckAwayStamp(d){
 const a=d?.stamp;
 if(!a||!a.t)return;
 if(!fullStamp(d))return finishShownStamp(d);
 if(a.up&&a.t<rankBeat(d)+rankFade)a.t=Math.max(a.t,rankBeat(d));
 else advanceStamp(d);
}
function advanceStamp(d){
 const next=stampIndex(d)+1,through=d.stamp.beforeWork;
 d.stamp=next<d.jobs.length?stampFor(d,next):null;
 if(through!==undefined)settleStamps(d,through);
}
function watchDiary(s,dt,obscured=false,captionBusy=false){
 const d=s.diary;
 if(s.flow)return;
 if(d.stamp&&canStamp(s)&&!obscured&&!captionBusy){
  d.stamp.t+=dt;
  if(mealPromotion(s))d.stamp.t=Math.min(d.stamp.t,rankBeat(d));
  else if(d.stamp.t>stampDuration(d))advanceStamp(d);
 }
 if(d.discovery&&!obscured&&canAnnounce(s)&&(d.discovery.t+=dt)>=discoverySeconds){
  const i=d.album.findIndex(e=>e.id===d.discovery.id);
  const next=i>=0&&d.album[i+1];
  d.discovery=next?{id:next.id,t:0}:null;
 }
 if(s.scene==='toy'&&s.toy.phase==='groom'&&s.toy.timer<1.5){recordLead(s,'groom',s.toy.timer-1.5);return}
 const f=s.scene==='kitchen'&&s.kitchen.mode==='room'&&!s.kitchen.run?'kitchen':s.scene==='room'?'room':s.scene==='hug'?'hug':s.scene==='sniff'?'sniff':s.scene==='pet'&&s.finger?'nose':'';
 if(d.reel.length&&d.reel[0][0]!==f){d.reel=[];d.sample=0}
 if(!f)return;
 d.sample=(d.sample||0)-dt;
 if(d.sample<=0){
  d.sample=Math.max(0,d.sample+.1);d.reel.push(pose(s));
  const limit=activeParcel(s)?.watch&&!activeParcel(s).checked?inspectionFrames:pawPhases.includes(s.life.phase)?pawFrames:s.life.phase==='wormRoll'?wormFrames:s.life.phase==='relief'&&s.house.afterSniff?flehmenMax:frameMax;
  if(d.reel.length>limit)d.reel.splice(0,d.reel.length-limit);
 }
 const l=s.life;
 if(f==='nose'&&!s.touch.flehmen&&noseTime(s)>2.57&&s.contact.tone!=='cross')witness(s,'nose');
 if(f!=='room')return;
 if(!obscured&&awardCatHere(s))witness(s,s.house.awardBox?'awardBox':'awardCat');
 if(l.phase==='stare'&&l.time>1.45)witness(s,'stare');
 if(l.phase==='chatter'&&l.time>2.54)witness(s,'chatter');
 if(l.phase==='afterPetWash'&&l.time>2.42)witness(s,'wash');
 if(['ankle','protest'].includes(l.phase)&&l.time>1.04)witness(s,l.phase);
}
const photoLabels={eat:'ごはんの時間',chatter:'窓辺の小鳥',inBox:'箱のほうが好きみたい',bowlSleep:'まあるくなって、すやすや',
 onLap:'ひざの上でひと休み',bellyUp:'おなかを見せてごろん',wash:'せっせと毛づくろい',slowBlink:'ゆっくり、まばたき',
 'dish-ask':'器の前でおねだり','sun-patch':'ひなたぼっこ',scratch:'爪とぎに夢中',fetch:'遊びに行こう',
 'rain-drop':'雨粒を追いかけて',doorWait:'扉の向こうが気になる',headRub:'すりすり',carry:'得意げにおもちゃを運ぶ',
 belly:'腕の中でごろん',resist:'もう下りたいみたい',cuddle:'腕の中のぬくもり',slipOut:'するりと腕の中から',snapshot:'アルバムの一枚',discovery:'初めてのしぐさ'};
function validRoomFrames(arr){
 const doors=['shut','open','through','pass'],boxes=['none','sealed','unpacked','placed','nest','ignore'];
 const num=(v,max=1e12)=>Number.isFinite(v)&&v>=0&&v<=max;
 const bit=v=>v===0||v===1;
 const scoops=v=>Number.isInteger(v)&&num(v,maxScoops);
 const spots=(v,max=18)=>Array.isArray(v)&&v.length<=max*2&&v.length%2===0&&v.every(n=>num(n,360));
 const prints=v=>spots(v)||Array.isArray(v)&&v.length<=18&&v.every(p=>Array.isArray(p)&&p.length===3&&
  num(p[0],360)&&num(p[1],360)&&Number.isFinite(p[2])&&Math.abs(p[2])<=Math.PI);
 const frames=arr=>Array.isArray(arr)&&arr.length<=Math.max(inspectionFrames,flehmenMax,wormFrames)&&arr.every(f=>{
  if(!Array.isArray(f))return false;
  if(f[0]==='flehmen'){
   const [,kind,t,base,bits,raked]=f;
   if(f.length!==6||!Array.isArray(base))return false;
   const lead=(kind==='food'||base[0]==='toy')&&t<0&&Number.isInteger(t)&&t>=-150;
   if(!lead&&!num(t,Math.round(flehmenDuration(kind)*100))||
    !Number.isInteger(bits)||!num(bits,7)||!Number.isInteger(raked)||!num(raked,7))return false;
   if(kind==='food')return base.length===2&&base[0]==='food'&&scoops(base[1]);
   if(kind==='finger')return base[0]==='nose'&&frames([base]);
   if(kind==='tray')return bits>0&&base[0]==='room'&&frames([base]);
   if(kind!=='groom')return false;
   if(base[0]==='toy')return base.length===5&&base.slice(1).every(n=>num(n,360));
   return ['room','kitchen'].includes(base[0])&&frames([base]);
  }
  if(f[0]==='kitchen')return (f.length===11||(f.length===17||(f.length===18||(f.length===19||f.length===20&&(f[19]==='alone'||f[19]&&validDodge(f[19])))&&Number.isInteger(f[18])&&num(f[18],(1<<26)-1))&&Number.isInteger(f[17])&&num(f[17],15))&&[11,13,15].every(i=>bit(f[i]))&&
   Number.isInteger(f[12])&&num(f[12],3)&&Number.isInteger(f[14])&&num(f[14],f[9])&&spots(f[16]))&&kitchenPhases.includes(f[1])&&f.slice(2,10).every(Number.isSafeInteger)&&num(f[9],2)&&['','saved','tipped'].includes(f[10])&&num(f[2])&&num(f[3],fullCoat)&&num(f[4],fullCoat)&&num(f[5],63)&&num(f[6],returnFromDoor)&&bit(f[7])&&bit(f[8]);
  if(f[0]==='delivery')return f.length===7&&[9,11].includes(f[1])&&num(f[2],deliveryReplayEnd)&&bit(f[3])&&bit(f[4])&&Number.isSafeInteger(f[5])&&f[5]>0&&homeIds.includes(f[6]);
  if(f[0]==='reverse')return f.length===3&&num(f[1],225)&&[1,2,3,4].includes(f[2]);
  if(f[0]==='scent')return f.length===5&&validScentResult(f[1],f[2])&&Number.isInteger(f[3])&&num(f[3],265)&&num(f[4],1e14);
  if(f[0]==='hug')return f.length===3&&num(f[1],500)&&hugs.includes(f[2]);
  if(f[0]==='sniff')return (f.length===4||f.length===6&&Object.hasOwn(napSniffs,f[4])&&bit(f[5]))&&num(f[1],600)&&bit(f[2])&&smells.includes(f[3]);
  if(f[0]==='nose')return f.length===3&&num(f[1],360)&&['open','quiet','cross',''].includes(f[2]);
  // The album samples times in hundredths, so check the pose, not a
  // sub-frame boundary where a nap can change to a walk.
  const roomReply=validNapReply(f[35])&&
   ['bowlSleep','onLap','bellyUp','mat-curl','bed-chin','pillow-nap','new-pillow','sun-patch','veranda'].includes(f[8]);
  const seasonal=f.length===39&&typeof seasonSnapshotValid==='function'&&seasonSnapshotValid(f[38]);
  const furnished=(f.length===37||seasonal&&f[37]===null||(f.length===38||seasonal)&&(f[8]==='inspection'&&inspectionResults.includes(f[37])||
   f[8]==='rest'&&Array.isArray(f[37])&&(f[37].length===2||f[37].length===3&&f[37][2]===1)&&typeof f[37][0]==='string'&&Object.hasOwn(goodsCatalog,f[37][0])&&num(f[37][1],810)))&&(f[35]===null||roomReply)&&!!f[36]&&validGoods({goods:f[36]});
  const current=(f.length===32||(f.length===33||(f.length===34&&f[8]==='relief'||(f.length===35||f.length===36&&roomReply||furnished)&&homeIds.includes(f[34]))&&Number.isInteger(f[33])&&num(f[33],735)&&num(f[33]&127,95)&&(!(f[33]&128)||f[8]==='wormTrap'))&&scoops(f[32]))&&[28,29,30].every(i=>bit(f[i]))&&prints(f[31]);
  return (f.length===24||(f.length===28||current)&&[24,25,26].every(i=>bit(f[i]))&&spots(f[27],spray.length))&&f[0]==='room'&&[1,9,18,23].every(i=>num(f[i],1e14))&&
   [2,3,4,5,11,12].every(i=>num(f[i],360))&&[6,7,10,20,21,22].every(i=>bit(f[i]))&&
   activities.includes(f[8])&&doors.includes(f[13])&&boxes.includes(f[14])&&
   ['empty','done','return','eat','call','watch','follow','pause','solo'].includes(f[15])&&
   num(f[16],1300)&&['','alone',...outcomes].includes(f[17])&&num(f[19],2000);
 });
 return frames(arr);
}
function validDiary(s){
 const d=s.diary,h=s.house;
 if(d===undefined&&h===undefined)return s.day<=2&&!s.match&&!s.chore&&!extraPhases.includes(s.life?.phase)&&!['hug','sniff','match'].includes(s.scene)&&!housePhases.includes(s.life?.phase)&&!['door','box'].includes(s.action);
 if(!d||!h||!validMoments(s)||!validMatch(s))return false;
 if(typeof validSeason==='function'&&!validSeason(h.season))return false;
 if(['door','box','tray','water','seat'].includes(s.action)&&(!(s.action==='tray'?canScoop(s):ownerRoom(s))||!s.target))return false;
 if(housePhases.includes(s.life?.phase)&&!['empty','done'].includes(s.meal))return false;
 const doors=['shut','open','through','pass'],boxes=['none','sealed','unpacked','placed','nest','ignore'];
 const num=(v,max=1e12)=>Number.isFinite(v)&&v>=0&&v<=max;
 if(h.awardPaper!==undefined&&h.awardPaper!==true||h.awardBox!==undefined&&h.awardBox!==true||
  h.awardPaper&&h.awardBox)return false;
 if(h.hugs!==undefined&&(!Number.isInteger(h.hugs)||!num(h.hugs,10)))return false;
 if(h.sofaPillow!==undefined&&h.sofaPillow!==true||h.pillowAt!==undefined&&!num(h.pillowAt))return false;
 if(h.traySniffed!==undefined&&h.traySniffed!==true||d.flehmenWait!==undefined&&!num(d.flehmenWait,60))return false;
 if(h.flehmen!==undefined){
  const a=h.flehmen;
  if(!a||!Object.hasOwn(flehmenDefaults,a.kind)||!num(a.t,flehmenDuration(a.kind))||
   !['pet','room','food','toy','kitchen'].includes(a.scene))return false;
 }
 const scoops=v=>Number.isInteger(v)&&num(v,maxScoops);
 if(h.extraFood!==undefined&&(!scoops(h.extraFood)||h.extraFood&&s.meal==='empty'))return false;
 const frames=validRoomFrames;
 const capture=m=>m&&(m.house===undefined||Number.isSafeInteger(m.house)&&m.house>=0)&&(m.trust===undefined||num(m.trust,1))&&(m.cat===undefined||Number.isSafeInteger(m.cat)&&m.cat>0);
 const shot=m=>capture(m)&&Number.isInteger(m.day)&&m.day>0&&m.day<=s.day&&Number.isSafeInteger(m.clock)&&m.clock>=0&&
  knownCoat(m.coat)&&typeof m.stage==='string'&&Object.hasOwn(growth,m.stage)&&typeof m.kind==='string'&&
  Object.hasOwn(photoLabels,m.kind)&&(m.kind==='discovery'||['room','hug'].includes(m.frame?.[0]))&&frames([m.frame]);
 if(h.moments!==undefined&&(!Array.isArray(h.moments)||h.moments.length>3||!h.moments.every(m=>shot(m)&&m.day===s.day)))return false;
 if(d.photos!==undefined&&(!Array.isArray(d.photos)||!d.photos.every(m=>shot(m)&&(m.favorite===undefined||typeof m.favorite==='boolean'))||d.photos.filter(m=>m.favorite).length>1||new Set(d.photos.map(m=>m.day)).size!==d.photos.length))return false;
 const legacy=d.mornings===undefined;
 if(legacy?s.day>2||d.legacy!==undefined:!Number.isSafeInteger(d.mornings)||d.mornings!==s.day-1)return false;
 if(d.priorCards!==undefined&&(!Number.isSafeInteger(d.priorCards)||d.priorCards<0||d.priorCards>8))return false;
 if(d.grades!==undefined){
  if(!d.grades||typeof d.grades!=='object'||Array.isArray(d.grades)||!Array.isArray(d.jobs))return false;
  const ids=new Set(d.jobs);
  for(const [id,g] of Object.entries(d.grades)){
   const k=jobKind(id);
   if(!ids.has(id)||!Object.hasOwn(chores,k)||!g||!Number.isInteger(g.value)||
    (g.value!==0&&![0,1,2,5].includes(g.value-chores[k][1]))||
    !['','open','yes','no'].includes(g.appeal)||g.value&&g.appeal)return false;
  }
 }
 if(!['','father','mother'].includes(d.role)||!Array.isArray(d.jobs)||d.jobs.length>Object.keys(chores).length*s.day||
  (!legacy&&(!Number.isInteger(d.legacy)||d.legacy<0||d.legacy>Math.min(6,d.jobs.length)))||
  new Set(d.jobs).size!==d.jobs.length||!d.jobs.every((v,i)=>typeof v==='string'&&
   ((legacy||i<d.legacy)?/^[12](food|box|door)$/.test(v):/^[1-9]\d*[a-z]+$/.test(v)&&Object.hasOwn(chores,jobKind(v)))&&
   jobDay(v)<=s.day&&(!i||jobDay(v)>=jobDay(d.jobs[i-1])))||
  !Array.isArray(d.attempts)||d.attempts.length>Math.floor(d.jobs.length/2)||!d.attempts.every(x=>smells.includes(x))||
  !['',...smells].includes(d.ticket)||progress(d).available<0)return false;
 if(!legacy&&(!Array.isArray(h.sand)||h.sand.length>spray.length||h.sand.some(p=>!p||!num(p.x,360)||!num(p.y,360))||
  h.water!==d.jobs.includes(s.day+'water')||h.tray!==d.jobs.includes(s.day+'tray')||typeof h.scuffs!=='boolean'))return false;
 if(typeof h.looked!=='boolean'||!doors.includes(h.door)||!boxes.includes(h.box)||!['','through','pass'].includes(h.doorPlan)||!['','nest','ignore'].includes(h.boxPlan)||
  (h.door!=='shut'&&!d.jobs.includes(s.day+'door'))||
  h.goodsBox!==undefined&&(h.goodsBox!==true||!['placed','nest','ignore'].includes(h.box)||s.closet?.items?.[s.closet.box-1]?.ship!=='opened')||
  !h.goodsBox&&(!['none','sealed','unpacked'].includes(h.box))!==d.jobs.includes(s.day+'box')&&
   !(h.box==='none'&&s.closet?.items?.some(r=>r.ship==='opened'))||
  (h.door==='open'&&!h.doorPlan)||(h.box==='placed'&&!h.boxPlan))return false;
 if(s.scene==='hug'){
  if(!d.hug||!hugs.includes(d.hug.result)||!num(d.hug.t,5)||!['empty','done'].includes(s.meal))return false;
 }else if(d.hug!==undefined)return false;
 const a=d.sniff;
 if(s.scene==='sniff'){
  if(!d.ticket||!a||typeof a.tried!=='boolean'||!num(a.t,6)||!['empty','done'].includes(s.meal)||
   (a.tried?d.attempts.at(-1)!==d.ticket:!progress(d).available))return false;
 }else if(a!==null||d.ticket&&!progress(d).available)return false;
 if(s.life?.closeAfterCross!==undefined&&(s.life.closeAfterCross!==true||!['inHall','hallAgain'].includes(s.life.phase)))return false;
 if(outside(s.life?.phase)&&(h.door!=='through'||!freeRoom(s)||s.action))return false;
 if(h.door==='shut'&&['inHall','turnAway'].includes(s.life?.phase))return false;
 if(['boxJump','pastBox','inBox','boxOut'].includes(s.life?.phase)&&!['placed','nest'].includes(h.box))return false;
 if(d.stamp&&((d.stamp.fast!==undefined&&typeof d.stamp.fast!=='boolean')||
  (d.stamp.cross!==undefined&&(!Number.isInteger(d.stamp.cross)||d.stamp.cross<1||d.stamp.cross>20))))return false;
 if(d.stamp!==null&&!(d.stamp&&(d.stamp.index===undefined||Number.isInteger(d.stamp.index)&&num(d.stamp.index,d.jobs.length-1))&&num(d.stamp.t,20)&&(d.stamp.roll===undefined||typeof d.stamp.roll==='boolean')&&(d.stamp.small===undefined||typeof d.stamp.small==='boolean')&&typeof d.stamp.up==='boolean'&&Object.hasOwn(chores,d.stamp.kind)&&d.jobs[stampIndex(d)]===s.day+d.stamp.kind))return false;
 if(d.stamp?.beforeWork!==undefined&&(!Number.isInteger(d.stamp.beforeWork)||
  d.stamp.beforeWork<stampIndex(d)||d.stamp.beforeWork>=d.jobs.length))return false;
 if(d.reconsider!==undefined&&!num(d.reconsider))return false;
 if(d.sample!==undefined&&!num(d.sample,.11))return false;
 if(!frames(d.reel)||!Array.isArray(d.album)||d.album.length>albumSize||
  !d.album.every(e=>capture(e)&&(e.clock===undefined||Number.isSafeInteger(e.clock)&&e.clock>=0)&&(e.thrill===undefined||e.id==='thriller'&&validThrill(e.thrill)&&e.frames?.[0]?.[0]===(e.thrill.kind==='race'?'kitchen':'room'))&&(e.stage===undefined||typeof e.stage==='string'&&Object.hasOwn(growth,e.stage))&&validCoat(e.coatId)&&typeof e.id==='string'&&Object.hasOwn(endings,e.id)&&Number.isInteger(e.day)&&e.day>=1&&e.day<=s.day&&
   typeof e.name==='string'&&e.name.trim()&&e.name.length<=16&&frames(e.frames)&&e.frames.length)||
  new Set(d.album.map(e=>e.id)).size!==d.album.length)return false;
 return d.discovery===null||!!(d.discovery&&num(d.discovery.t,discoverySeconds)&&d.album.some(e=>e.id===d.discovery.id));
}

// The decision is made once, before the hands enter the frame.
const hugs=['duck','slipOut','cuddle','belly','resist'];
function beginHug(s,forced=''){
 if(s.scene!=='pet'||s.finger||petLocked(s.touch)||!['empty','done'].includes(s.meal))return false;
 const f=s.contact,roll=Math.random();
 const duck=f.tone==='cross'?.72:s.nature==='sensitive'?.38:.21;
 const rest=clamp(.18+f.trust*.46+(f.tone==='open'?.12:0)+(traitValue(s,'touch')-50)*.002,.1,.72);
 const recent=s.house.hugs||0;
 const willing=roll>1-rest;
 const struggle=Math.min(.76,.07+recent*.075+(f.tone==='cross'?.3:0)+(s.nature==='playful'?.1:0));
 const result=forced||(roll<duck?'duck':willing?(Math.random()<.08+.43*f.trust?'belly':'cuddle'):
  Math.random()<struggle?'resist':'slipOut');
 s.house.hugs=Math.min(10,recent+1);
 s.diary.hug={t:0,result};s.diary.reel=[];s.diary.sample=0;
 s.scene='hug';s.touch=newTouch();s.pet=0;
 return true;
}
function tickHug(s,dt){
 const a=s.diary.hug;
 a.t=Math.min(5,a.t+dt);
 const at={duck:1.55,slipOut:3.05,cuddle:2.5,belly:3.03,resist:3.97}[a.result];
 if(a.t>=at&&a.t-dt<at){
  note(s,diaryLines.touch[a.result]);
  witness(s,a.result==='belly'?'bellyHug':a.result);if(['cuddle','belly'].includes(a.result))complete(s,'hold');
 }
}
function finishHug(s){
 const {t,result}=s.diary.hug;
 const escaped=result==='duck'&&t>=.56||result==='slipOut'&&t>=2.12||result==='resist'&&t>=3.19;
 if(escaped){
  s.life.goal={x:s.cat.x>180?65:287,y:232};
  s.life.right=s.cat.x<180;roomPhase(s.life,'flee');
 }else restCat(s,3);
 delete s.diary.hug;
}

// A short sniff is part of petting. It never reserves a full sniff ticket.
// Model coordinates stay fixed for saved replays and articulated paws.
const scentModel={left:[159,239],right:[273,239],nose:[216,145]};
const scentScale=.64,scentX=78,scentY=92;
const scentSpots=Object.fromEntries(Object.entries(scentModel).map(([part,[x,y]])=>
 [part,[scentX+x*scentScale,scentY+y*scentScale]]));
const scentHit=1.08,scentEnd=2.65;
function scentChoice(part,count,roll){
 const slap=Math.min(.8,.2*count);
 if(roll<slap)return 'slap';
 const p=(roll-slap)/(1-slap);
 return part==='nose'?(p<.7?'chomp':p<.9?'sniffBack':'turn'):
  p<.25?'claw':p<.5?'push':p<.7?'tuck':'pads';
}
function startScent(v){
 if(v.scene!=='pet'||v.napTouch||v.finger||v.scent||petLocked(v.touch))return false;
 if(v.touch.phase==='pat')touchPhase(v.touch,'idle');
 v.scent={part:'',result:'',t:0};return true;
}
function tryScent(v,part,roll=Math.random()){
 const a=v.scent;
 if(!a||a.part&&a.t<scentEnd||!Object.hasOwn(scentSpots,part))return false;
 const count=v.catTime<v.scentUntil?v.scentCount:0;
 a.part=part;a.result=scentChoice(part,count,roll);a.t=0;
 v.scentUntil=v.catTime+10;v.scentCount=Math.min(4,count+1);
 return true;
}
function tickScent(v,dt){
 const a=v.scent;
 if(!a.part)return;
 const before=a.t;
 a.t=Math.min(scentEnd,a.t+dt);
 if(before<scentHit&&a.t>=scentHit){
  v.diary.scentJoy=(v.diary.scentJoy||0)+1;
  note(v,scentResponses[a.result][2]);
 }
 if(before<scentEnd&&a.t===scentEnd)witness(v,scentId(a.result));
}
function validScentResult(part,k){
 return typeof part==='string'&&Object.hasOwn(scentSpots,part)&&
  (k==='slap'||(part==='nose'?['chomp','sniffBack','turn']:['claw','push','tuck','pads']).includes(k));
}
function validScent(v){
 const a=v.scent,j=v.diary?.scentJoy;
 if(j!==undefined&&(!Number.isSafeInteger(j)||j<0))return false;
 if(v.scentUntil!==undefined||v.scentCount!==undefined){
  if(!Number.isFinite(v.scentUntil)||![1,2,3,4].includes(v.scentCount))return false;
 }
 if(a===undefined)return true;
 if(!a||v.scene!=='pet'||v.napTouch||v.finger||petLocked(v.touch))return false;
 if(a.part==='')return a.result===''&&a.t===0;
 return validScentResult(a.part,a.result)&&Number.isFinite(a.t)&&a.t>=0&&a.t<=scentEnd;
}
