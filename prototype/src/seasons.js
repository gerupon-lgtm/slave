// The two appliances share a floor spot and live in the same closet. Inventory
// follows the game calendar. Only today's switch and the cat's actions persist.
// Keep a player's shipping box clickable, including older cushion saves.
const seasonalSpot=v=>v.house.box!=='none'?{x:117,y:210}:{x:39,y:234};
const seasonKinds=['','heater','fan'];
function seasonalAppliance(v){
 if(v.seasonFilm)return v.seasonFilm.kind;
 if(!v.gameStart)return '';
 const month=Number(gameDate(v).slice(5,7));
 return month>=11||month<=3?'heater':month>=6&&month<=9?'fan':'';
}
const seasonScenes=['','bed','doze','breakfast','piece','ask','approach','warm','fanWatch','step','off','strong','still','timer','base','look','top','down','absent'];
const seasonModes=['off','on','high','fixed','timer'];
function validSeason(a){
 const seconds=n=>Number.isFinite(n)&&n>=0&&n<1e8;
 return a===undefined||!!a&&seasonModes.includes(a.power)&&seasonScenes.includes(a.scene)&&seasonScenes.includes(a.plan)&&
  (a.wakePlan===undefined||['ask','breakfast','piece','doze'].includes(a.wakePlan))&&
  (a.stay===undefined||seconds(a.stay)&&a.stay<=40)&&
  seconds(a.t)&&seconds(a.wait)&&seconds(a.since)&&Number.isInteger(a.presses)&&a.presses>=0&&typeof a.woke==='boolean';
}
function seasonalState(v){
 return v.house.season??={scene:'',t:0,plan:'',power:'off',since:0,wait:14,presses:0,woke:false};
}
function seasonPhase(a,scene,plan=''){
 a.scene=scene;a.plan=plan;a.t=0;
}
function seasonClear(v){
 const a=v.house?.season;
 if(a){a.power='off';seasonPhase(a,'');a.wait=17}
}
function seasonRemote(v){
 return workDesk(v)&&!v.work.desk.office&&!v.work.desk.watching&&!workCatOnLap(v);
}
// Show yesterday's gaze or glance at the dish before the cat comes to the bed.
const beforeWake=v=>v.house.season?.scene==='bed'&&(v.flow?.kind==='dawn'||v.prior==='selfReturn'&&v.age<2.7||v.prior==='stayed'&&v.age<1.65);
function seasonRoom(v){
 if(beforeWake(v))return false;
 return v.scene==='room'&&!v.action&&!v.target&&!v.chore&&!v.quiz&&!v.quizInvite&&!v.visit&&!v.relocation&&
  !v.scent&&!v.thrill&&!v.intro&&!v.holding&&!v.house.reply&&!v.house.flehmen&&!v.house.dodge&&
  !v.house.seated&&!v.house.awardBox&&!v.house.awardPaper&&
  v.life.phase==='rest'&&['empty','done'].includes(v.meal)&&(!workDesk(v)||seasonRemote(v))&&!holidayActive(v)&&
  !watchingParcel(v)&&!v.guests?.bell;
}
// Set up before the dawn fade. Breakfast and all other room controls remain live.
function seasonMorning(v,choice='',lastWake=''){
 if(!v.gameStart||v.day<2||v.house.awardPaper||v.house.awardBox||v.relocation)return;
 const kind=seasonalAppliance(v);
 const change={'11-01':'石油ファンヒーターを出した。','04-01':'石油ファンヒーターをしまった。','06-01':'扇風機を出した。','10-01':'扇風機をしまった。'}[gameDate(v).slice(5)];
 if(change)note(v,'季節　'+change);
 if(kind||holidayToday(v)||gameDate(v).endsWith('-04-01')){
  const a=seasonalState(v);
  const n=(v.day+v.name.length+(v.catId||0))%5;
  if(gameDate(v).endsWith('-04-01')&&!choice){seasonPhase(a,'absent');return}
  if(!holidayToday(v))return;
  // Remember the invitation even when breakfast interrupted it. Older saves
  // can still identify yesterday's nap from the notebook.
  const asked=lastWake==='ask'||v.log.includes((v.day-1)+'日目　季節　'+seasonMemories.wakeHeat);
  const warm=kind==='heater'&&!asked&&(!v.diary.album.some(e=>e.id==='wakeHeat')||n<3);
  const plans=['doze','breakfast','piece','breakfast','doze'];
  const plan=choice||(warm?'ask':plans[n]!==lastWake?plans[n]:plans[n===4?1:n+1]);
  a.wakePlan=plan;
  seasonPhase(a,'bed',plan);v.p={x:108,y:297};
 }
}
function seasonSound(on){
 if(typeof sound==='function')sound(on?895:492);
}
const seasonMemories={
 wakeHeat:'起こされたのは私。二度寝したのは猫。',
 heaterTop:'天板が暖かくなったら、ひょいっと乗って香箱座り。',
 heater:'温風の正面には、今日も猫の背中。',
 fanOff:'扇風機をつけたら、前足で消された。'
};
function seasonRemember(v,id){
 note(v,'季節　'+seasonMemories[id]);
 if(typeof noticeCat==='function')noticeCat(v,id);
 witness(v,id);
}
// Reuse the decision at the switch or meal. Reloading cannot shorten a nap.
function heaterStay(plan,roll){
 const mood=roll*7%1;
 if(plan==='doze')return 28+10*mood;
 if(plan==='top')return 12+8*mood;
 return mood<.24?7+10*mood:13+12*mood;
}
// A cat can remember the warm spot after finishing something else. Roll
// once when the switch is pressed or the dish is emptied, never per frame.
// Empty scene + warm/top plan is a pending visit, kept across save/resume.
function rememberWarmth(v,roll){
 const a=v.house?.season;
 if(a?.power!=='on'||seasonalAppliance(v)!=='heater')return;
 const chance=roll??Math.random();
 a.woke=false;
 seasonPhase(a,'',chance<.19?'top':chance<.65?'warm':'');
 a.stay=heaterStay(a.plan,chance);
 a.wait=1.5+chance*2;
}
function switchSeason(v,roll=Math.random()){
 const kind=seasonalAppliance(v);
 if(!kind)return false;
 const a=seasonalState(v),on=a.power==='off',asked=a.scene==='ask';
 if(a.scene==='bed'&&a.plan==='ask'&&a.t>1.6&&kind==='heater')a.woke=true;
 if(beforeWake(v))seasonPhase(a,'');
 const near=dist(v.cat,seasonalSpot(v))<90;
 const perched=a.scene==='top';
 a.power=on?'on':'off';a.since=0;a.wait=25;
 seasonSound(on);
 if(!on){
  seasonPhase(a,perched?'down':near&&seasonRoom(v)?'look':'');
  return true;
 }
 a.presses++;
 // Don't drag the cat out of its meal, a visit, play, or the owner's arms.
 if(!seasonRoom(v)){
  seasonPhase(a,'');
  if(!mealInProgress(v))rememberWarmth(v,roll);
  return true;
 }
 const first=a.presses===1;
 if(!asked&&!first&&v.diary.album.some(e=>e.id==='heaterTop')&&roll>.79&&kind==='heater'){seasonPhase(a,'');return true}
 if(kind==='heater'){
  seasonPhase(a,'approach',a.woke?'doze':roll<.44?'top':'warm');
  a.stay=heaterStay(a.plan,roll);
 }
 else{
  const plan=first&&!v.diary.album.some(e=>e.id==='fanOff')?'off':
   roll<.47?'off':roll<.61?'strong':roll<.73?'still':roll<.83?'timer':roll<.93?'base':'fanWatch';
  seasonPhase(a,'approach',plan);
 }
 return true;
}
function seasonTap(v,x,y){
 if(v.intro||v.chore||v.scent||v.action||inLap(v)||workDesk(v)&&v.work.desk.office||v.relocation)return false;
 const a=v.house.season;
 if(a?.scene==='piece'&&seasonRoom(v)&&dist(v.cat,seasonMotion(v,a))<=1&&
    Math.abs(x-v.cat.x+9)<26&&Math.abs(y-v.cat.y+16)<24){
  seasonPhase(a,'');jigInvite(v,'fish');return true;
 }
 const kind=seasonalAppliance(v);
 if(!kind||Math.abs(x-seasonalSpot(v).x)>27||y<seasonalSpot(v).y-(kind==='fan'?58:43)||y>seasonalSpot(v).y+5)return false;
 // The bottom of a loaf overlaps the top edge of the heater's touch area.
 if(a?.scene==='top'&&Math.abs(x-v.cat.x)<=20&&y<=v.cat.y+1)return false;
 const preview=typeof morningTrial!=='undefined'&&morningTrial?.season==='top'&&morningTrial.holiday;
 return switchSeason(v,preview?0:Math.random());
}
function seasonMotion(v,a){
 const {x,y}=seasonalSpot(v);
 switch(a.scene){
  case 'bed':return {x:69,y:299};
  case 'ask':{
   const cycle=a.t%5.6;
   return {x:cycle<1.8?x+40:cycle<4.4?x-11:x+40,y:y+44};
  }
  case 'approach':case 'absent':return {x:x+1,y:y+43};
  case 'breakfast':return bowl;
  case 'piece':return {x:155,y:279};
  case 'step':return {x:x+29,y:y+7};
  case 'base':return {x:x+8,y:y+8};
 }
}
function seasonTick(v,dt){
 if(!v.gameStart)return false;
 const kind=seasonalAppliance(v);
 const a=v.house.season||(kind?seasonalState(v):null);
 if(!a)return false;
 if(a.power!=='off'){
  a.since+=dt;
  if(a.power==='timer'&&a.since>=12){a.power='off';seasonPhase(a,'look');seasonSound(false)}
 }
 if(!seasonRoom(v)){
  if(beforeWake(v)&&v.meal==='empty'&&!v.action&&!v.target)return false;
  if(a.scene){seasonPhase(a,'');a.wait=16;a.woke=false}
  return false;
 }
 if(!a.scene&&a.power==='on'&&kind==='heater'&&['warm','top'].includes(a.plan)){
  a.wait=Math.max(0,a.wait-dt);
  if(a.wait>0)return false;
  seasonPhase(a,'approach',a.plan);
 }
 if(!a.scene){
  // Ask again only occasionally and only in a quiet room.
  if(!kind||a.power!=='off'||!seasonRemote(v)&&v.age<9||workClock(v)>=1280)return false;
  if(kind==='heater'&&a.wakePlan&&a.wakePlan!=='ask'&&!a.presses&&workClock(v)<480)return false;
  a.wait=Math.max(0,a.wait-dt);
  if(a.wait>0)return false;
  seasonPhase(a,'ask');
 }
 a.t+=dt;
 const t=a.t,goal=seasonMotion(v,a);
 const arrived=!goal||walk(v.cat,goal,a.scene==='ask'?58:112*buildOf(v).pace,dt);
 if(a.scene==='bed'){
  if(t>1.5&&arrived&&v.prior==='called'&&!v.visiting){
   v.visiting=true;note(v,diaryLines.food.meet);
  }
  if(t>=4.6){
   a.woke=a.plan==='ask'&&kind==='heater';
   seasonPhase(a,a.plan);
   if(a.scene==='doze')note(v,'休日　起こしにきたはずが、ふたりで二度寝。');
  }
 }else if(a.scene==='ask'){
  if(t>=17){a.woke=false;seasonPhase(a,'');a.wait=60}
 }else if(a.scene==='top'||a.scene==='down'){
  const up=a.scene==='top';
  const u=clamp(t/.68,0,1),rise=up?u:1-u;
  v.cat.x=seasonalSpot(v).x+(1-rise);
  v.cat.y=seasonalSpot(v).y+43-82*rise-21*Math.sin(Math.PI*u);
  if(up&&t>=1.5&&t-dt<1.5)seasonRemember(v,'heaterTop');
  if(up&&t>=(a.stay??14))seasonPhase(a,'down');
  if(!up&&t>=.68){
   if(a.power==='on')seasonPhase(a,'warm','down');
   else{a.woke=false;seasonPhase(a,'');a.wait=34}
  }
 }else if(a.scene==='approach'){
  if(arrived&&a.since>1.1)seasonPhase(a,kind==='heater'?'warm':'fanWatch',a.plan);
 }else if(a.scene==='warm'){
  const captureAt=a.plan==='doze'?3:1.6;
  if(t>=captureAt&&t-dt<captureAt&&a.plan!=='down'){
   seasonRemember(v,a.woke?'wakeHeat':'heater');a.woke=false;
  }
  if(a.plan==='top'&&a.since>=6&&t>=3.4)seasonPhase(a,'top');
  else if(t>=(a.plan==='down'?4:a.stay??16))seasonPhase(a,'');
 }else if(a.scene==='fanWatch'){
  if(t>=2.8&&a.plan!=='fanWatch')seasonPhase(a,a.plan==='base'?'base':'step',a.plan);
  else if(t>=7)seasonPhase(a,'');
 }else if(a.scene==='step'){
  if(arrived&&t>1.35){
   const mode=a.plan;
   a.power={off:'off',still:'fixed',strong:'high',timer:'timer'}[mode]||'off';
   a.since=0;seasonPhase(a,mode);seasonSound(a.power!=='off');
   if(mode==='off')seasonRemember(v,'fanOff');
   else note(v,'季節　'+seasonCaption(v));
  }
 }else if(t>=(a.scene==='look'?2.6:5.5)){
  if(a.scene==='absent')note(v,'季節　ファンヒーターをしまったあとも、いつもの場所で香箱座り。');
  seasonPhase(a,'');a.wait=25;
 }
 return true;
}
function seasonCaption(v){
 const a=v.house.season;
 if(!a?.scene||!seasonRoom(v))return '';
 const t=a.t;
 if(a.scene==='bed')return t<2.2?'今日は休み。あと５分だけ……。':'顔をちょいちょい。ごはん？';
 if(a.scene==='ask')return a.woke&&t<3?'器を素通り。そっちか……。':t<7?'スイッチと、こっちを交互に見てる。':'まだ、つけないの？';
 if(a.scene==='warm')return t<1.6?'いちばん暖かい場所を確保。':a.plan==='doze'?'二度寝するのはお前かい！':'風が、こっちまで来ない。';
 return ({top:t<.68?'ひょいっ。':'暖まったところで、上で香箱座り。',down:'ぴょんっ。',approach:a.since-t>1?'あったかい場所、思い出した？':'ピッ。足音が近づいてくる。',fanWatch:'風と一緒に、首も左右に。',step:'あっ、そこは……。',off:'ピッ。今つけたのに……。',strong:'突然の強風。',still:'首振りを止めて、ひとりじめ。',timer:'切タイマーまで使いこなした。',base:'操作パネルを枕にした。',look:'……消した？',absent:'昨日まで、ここにあったのに。',piece:'朝からパズルのお誘い？',doze:'お休みだし、もう少し一緒に。',breakfast:'お休みでも、ごはんはいつもの時間。'})[a.scene]||'';
}
// The same snapshot is used by the notebook, camera and social posts.
function seasonalShot(v){
 const a=v.house.season,kind=seasonalAppliance(v);
 if(!kind&&!a?.scene)return null;
 return [kind,a?.power||'off',a&&seasonRoom(v)?a.scene:'',Math.round((a?.t||0)*100),Math.round((a?.since||0)*100),v.adoption?.gender??v.previewGender??''];
}
function seasonSnapshotValid(f){
 return Array.isArray(f)&&f.length===6&&seasonKinds.includes(f[0])&&seasonModes.includes(f[1])&&seasonScenes.includes(f[2])&&
  f.slice(3,5).every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1e10)&&['','male','female'].includes(f[5]);
}
function seasonReplay(f){
 const [kind,power,scene,t,since,gender]=f;
 return {seasonFilm:{kind,power,scene,t:t/100,since:since/100},previewGender:gender};
}
