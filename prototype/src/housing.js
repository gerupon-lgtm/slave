// Amounts are game coins. Only the transition to a new game day pays income.
const residences={
 studio:{name:'1K',rent:2,fee:4,rooms:['居間'],detail:'台所は扉の向こう。居間の床で滑って遊べる。',wall:'#d97650'},
 one:{name:'1LDK',rent:3,fee:6,rooms:['居間','寝室'],detail:'扉の向こうに、静かな寝室。',wall:'#398783'},
 two:{name:'2LDK',rent:5,fee:9,rooms:['居間','書斎','寝室'],detail:'本棚の陰やベッドの下まで猫を探せる。',wall:'#536aa1'},
 garden:{name:'庭付き和室',rent:4,fee:7,rooms:['和室','縁側'],detail:'畳と障子、庭を眺める日だまり。',wall:'#57824e'},
 loft:{name:'ロフト付き',rent:4,fee:8,rooms:['居間','ロフト'],detail:'はしごの先で猫が下僕を観察。',wall:'#905779'},
 house:{name:'二階建て',rent:6,fee:12,rooms:['居間','階段','２階の寝室'],detail:'階段を駆ける足音。２階から聞こえる声。',wall:'#924934'}
};
const homeIds=Object.keys(residences),homeIncome=8;
const homeId=v=>v.residence??'studio';
// The regional house reuses the same rooms and keeps all historical home IDs.
const ruralHouse={...residences.house,name:'庭付き二階建て',rent:1,detail:'窓の外は田んぼ。２階からは山と小鳥も。'};
const dwelling=v=>v.budget?.companyHouse&&homeId(v)==='house'?ruralHouse:residences[homeId(v)];
// Logical room coordinates shared by actors, scenery and pointer targets.
const roomLayouts=Object.fromEntries(homeIds.map(id=>{
 const garden=id==='garden',annex=['loft','house'].includes(id);
 return [id,{
  window:annex?{left:id==='loft'?83:73,right:id==='loft'?149:136,top:3,sill:64}:
   {left:garden?121:132,right:garden?253:229,top:garden?6:0,sill:garden?82:64},
  curtain:annex?161:241,tower:annex?249:225,bed:{x:198,y:274},
  stairs:Array.from({length:7},(_,i)=>({x:184+i*3,y:116-i*12})),
  rail:{left:171,right:215,y:42}
 }];
}));
const layoutFor=v=>roomLayouts[homeId(v)];
const wallet=v=>v.budget??{coins:16,count:0,offer:0,lastRent:0};
const oldSteps=['pack','tape','hide','lure','approach','bait','miss','carry','ready','depart'];
const relocationSteps=[...oldSteps,'unpack','search','shy','explore','settled','tour','return'];
// Rates refer to one invitation. Never re-roll a decision while drawing or restoring.
const carrierTools={
 wand:'猫じゃらし',food:'餌',paste:'ちゅーる',silvervine:'またたび',
 call:'名前を呼ぶ',finger:'指を出す',wait:'離れて待つ',snack:'おやつ',force:'強制捕獲'
};
const carrierRates={
 playful:  {wand:50,food:55,paste:75,silvervine:90,call:35,finger:75,wait:20,snack:60},
 patient:  {wand:30,food:60,paste:80,silvervine:95,call:60,finger:45,wait:40,snack:65},
 sensitive:{wand:15,food:35,paste:55,silvervine:75,call:20,finger:30,wait:65,snack:45}
};
// Both diary entries mean the regular portion was eaten. Extra scoops never count.
function foodInterest(v){
 let bonus=v.hearty?6:0;
 for(let day=v.day;day>0&&day>v.day-3;day--){
  if([diaryLines.food.empty,diaryLines.food.left].some(line=>v.log?.includes(day+'日目　'+line)))bonus+=2;
 }
 return bonus;
}
function carrierChance(v,id){
 if(id==='force')return 100;
 const base=carrierRates[v.nature||'patient'][id];
 return base+(['food','paste','snack'].includes(id)?foodInterest(v):0);
}
function invitationLine(id,won){
 const lines={
  finger:['差し出した指をくんくん。そのままキャリーへ。','指先を嗅いだが、ぷいっと横を向いた。'],
  wait:['少し離れたら、自分からキャリーへ入った。','離れて待つと、そのまま箱でくつろぎ始めた。'],
  call:['名前を呼ぶと、駆け寄ってキャリーに入った。','呼んだら耳だけこちらを向いた。'],
  force:['そっと抱き上げて、キャリーに入れた。']
 };
 return lines[id]?.[won?0:1]??carrierTools[id]+(won?'につられて、キャリーに入った。':'には少し反応したけれど、隠れたまま。');
}
function tryCarrier(s,id,random=Math.random){
 const j=s.relocation;
 if(j?.stage!=='lure'||!Object.hasOwn(carrierTools,id))return false;
 const won=id==='force'||random()*100<carrierChance(s,id);
 j.attempt={id,won};
 const spot=homeSpot(s);
 j.target={x:spot.x+(id==='wait'?151:id==='call'?105:33),y:spot.y+28};
 relocatePhase(j,'approach');return true;
}
function rememberCarrier(s,id,won){
 const records=s.carrierRecords??={};
 const result=records[id]??={tries:0,entered:0};
 result.tries++;if(won)result.entered++;
 note(s,invitationLine(id,won));
}
function finishCarrierAttempt(s){
 const j=s.relocation,{id,won}=j.attempt;
 rememberCarrier(s,id,won);
 delete j.attempt;relocatePhase(j,won?'ready':'miss');
}
const moveLines={
 decline:'今回は転勤を断った。いつもの部屋で一緒に暮らす。',
 pack:'荷造り中の箱を猫に取られた。',carry:'キャリーに入った。さあ、一緒に出発。',
 safe:'新居でもいつもの匂いの毛布に頬を寄せた。',settled:'新しい家を自分の足で巡った。ようやく、いつもの日常。'
};
const arrivalLine=id=>residences[id].name+'へ引っ越した。荷物の隙間にしっぽが見える。';
function movingPrice(to,reason){
 const fee=residences[to].fee;
 return reason==='transfer'?fee-Math.floor(fee/2):fee;
}
function deferOffer(v){
 if(wallet(v).offer===v.day&&!v.budget.branch)v.budget={...wallet(v),offer:0,nextOffer:v.day+1};
}
function checkTransfer(v){
 if(privacyRequired(v)||!fireEmployed(v))return;
 if(typeof branchCheck==='function')return branchCheck(v);
 const b=wallet(v);
 if(!b.offer&&v.day>=(b.nextOffer??3)&&workInfo(v).duty)v.budget={...b,offer:v.day};
}
function properties(v,transfer){
 const ids=homeIds.filter(id=>id!==homeId(v));
 if(!transfer)return ids;
 if(wallet(v).branch&&branchLocal(wallet(v)))return ['house'];
 const b=wallet(v),first=(Math.floor(b.offer/5)+b.count)%ids.length;
 return [ids[first],ids[(first+2)%ids.length]];
}
function housingBlock(v){
 if(v.relocation)return '引っ越しの途中です。新居で猫が落ち着くまで待とう。';
 if(v.chore)return '掃除を終えるか、道具をしまってからにしよう。';
 if(!ownerRoom(v)||v.intro)return '部屋に戻ってから「住まい」を開こう。';
 if(v.meal==='pause')return 'ごはんの途中で止まっています。距離や視線を変えてみよう。';
 if(mealInProgress(v))return '猫がごはんを食べ終わるまで待とう。';
 if(inLap(v))return '膝の上に猫がいます。床をタップして立ち上がろう。';
 if(outside(v.life.phase)||v.life.phase==='inHall')return '猫が部屋に戻るまで待とう。';
 if(v.life.phase==='wormTrap')return '猫が手を離してくれるまで待とう。';
 if(v.thrill||v.scent||v.house.flehmen)return '猫の反応が落ち着くまで待とう。';
 if(v.action)return '今の作業が終わってから「住まい」を開こう。';
 const k=v.kitchen;
 if(busyKitchen(k)){
  if(k.run||k.pausedRun)return '台所で運動会の続きを見届けよう。';
  if(debris(k))return '台所で落ちた物を拾おう。「目印」で場所を確認できます。';
  if(k.wet||k.dirt)return '台所で猫の体をきれいにしよう。扉の向こうにいたら開けてね。';
  if(kitchenDirty(k))return '台所で「床を拭く」を選ぼう。';
  if(roomDirty(k))return '部屋の白い足跡をタップして拭こう。';
  return '台所でホットケーキと小麦粉の様子を確認しよう。';
 }
 return '';
}
function declineTransfer(v){
 if(!wallet(v).offer||v.relocation)return false;
 if(['support','lead'].includes(v.budget.branch?.kind))careerDecline(v);
 v.budget={...wallet(v),offer:0,nextOffer:v.day+10};
 delete v.budget.branch;
 note(v,moveLines.decline);return true;
}
function beginRelocation(v,to,reason){
 if(housingBlock(v)||!['own','transfer','tour','privacy'].includes(reason))return false;
 const tour=reason==='tour',transfer=reason==='transfer',b=wallet(v);
 if(tour&&to!==homeId(v))return false;
 if(transfer&&b.branch&&(b.branch.step!=='confirm'||b.branch.to!==to||branchBlock(v)))return false;
 if(reason==='privacy'){
  if(!privacyDue(v)||!homeIds.includes(to)||moveReserve(v)!==movingPrice(to,reason))return false;
 }else if(!tour&&(privacyRequired(v)||!properties(v,transfer).includes(to)||(transfer&&!b.offer)||b.coins<movingPrice(to,reason)))return false;
 stopActivity(v);v.holding=0;v.target=null;v.cue=0;
 const j=v.relocation={from:homeId(v),to,reason,stage:tour?'tour':'pack',t:0,
  owner:{...v.p},cat:{...v.cat},target:{...v.p},right:v.life.right,
  calm:0,treats:2,blanket:false,reply:'',hide:Math.floor(Math.random()*dwelling(v).rooms.length)};
 if(tour)j.hide=dwelling(v).rooms.length-1;
 return true;
}
function relocatePhase(j,stage){
 j.stage=stage;j.t=0;j.reply='';
}
function arriveHome(s){
 const j=s.relocation;
 if(j?.stage!=='depart')return;
 const b=wallet(s);
 if(j.reason==='privacy'){
  if(!payReservedMove(s,movingPrice(j.to,j.reason)))return;
 }else if(!payCoins(s,movingPrice(j.to,j.reason),j.reason==='transfer'?'転勤の自己負担':'引っ越し','move'))return;
 if(typeof branchArrive==='function')branchArrive(s,j);
 s.budget={...s.budget,count:b.count+1,offer:0,nextOffer:s.day+10};
 livingMove(s);watchMove(s);
 guestMove(s);s.residence=j.to;fanMove(s);privacyMove(s);
 // Preserve daily credits and portable items. Dirt and fixture damage belong to the old address.
 const h=s.house,n=furnishings();
 for(const k of ['water','tray','extraFood','invitation','box','boxPlan','goodsBox','thrillSeen','traySniffed'])if(h[k]!==undefined)n[k]=h[k];
 if(h.door!=='shut'){n.door='through';n.doorPlan='through'}
 if(ownsPillow(h))n.sofaPillow=true;
 s.house=n;s.life=roomLife();s.diary.reel=[];s.diary.sample=0;
 s.cat={x:119,y:234};s.p={x:227,y:252};s.greeting=20;s.visiting=false;
 j.owner={...s.p};j.target={...s.p};j.cat={...s.cat};
 j.hide=j.to==='two'?1+Math.floor(Math.random()*2):dwelling(s).rooms.length-1;
 relocatePhase(j,'unpack');note(s,arrivalLine(j.to));
 if(s.budget.companyHouse)note(s,'猫ヶ岳　庭に小鳥が来た。'+s.name+'はさっそく２階の窓へ。');
}
const roomIndex=p=>Math.floor(p.x/360);
const roomLimit=s=>dwelling(s).rooms.length*360;
const cameraLeft=s=>clamp(s.relocation.owner.x-180,0,roomLimit(s)-360);
function homeSpot(s){
 const i=s.relocation.hide;
 const name=dwelling(s).rooms[i];
 if(name==='書斎')return {x:i*360+63,y:187};
 if(name.includes('寝室'))return {x:i*360+98,y:199};
 return {x:i*360+98,y:224};
}
const reachedHidingSpot=v=>dist(v.relocation.cat,homeSpot(v))<4;
function walkHome(j,goal,speed,dt){
 if(Math.abs(j.cat.x-goal.x)>1)j.right=goal.x>j.cat.x;
 return walk(j.cat,goal,speed,dt);
}
function moveOwner(v,x,y){
 const j=v.relocation;
 if(!j||!['search','tour','hide','lure','shy','explore'].includes(j.stage))return;
 j.target={x:clamp(x,25,roomLimit(v)-25),y:clamp(y,143,284)};
}
function housingChoice(s,id){
 const j=s.relocation;
 if(!j)return false;
 const m=j.stage;
 if(m==='lure'&&Object.hasOwn(carrierTools,id))return tryCarrier(s,id);
 if(m==='lure'&&id==='switch'){j.other=!j.other;return true}
 if(j.reason!=='privacy'&&id==='cancel'&&['pack','tape','hide','lure','ready'].includes(m)){
  if(j.reason==='transfer'&&s.budget.branch?.step==='letter'){
   // Cancellation before departure does not incur the recommendation refusal cooldown.
   delete s.budget.branch;
   s.budget.offer=0;s.budget.nextOffer=s.day+10;
   j.cancelled=true;
  }
  relocatePhase(j,'return');return true;
 }
 if(id==='pack'&&m==='pack'&&j.t>=1){
  note(s,moveLines.pack);relocatePhase(j,'tape');
 }else if(id==='seal'&&m==='tape'&&j.t>=1){
  ensureNature(s);
  relocatePhase(j,'hide');
 }else if(id==='leave'&&m==='ready'){
  note(s,moveLines.carry);relocatePhase(j,'depart');
 }else if(id==='open'&&m==='unpack'&&j.t>=1){
  // Step out at the carrier, not at the room's old default cat position.
  j.cat={x:184,y:245};j.right=homeSpot(s).x>j.cat.x;
  relocatePhase(j,'search');
 }else if(id==='home'&&['tour','settled'].includes(m)){
  relocatePhase(j,'return');
 }else if(id==='find'&&['hide','lure','search','tour'].includes(m)){
  moveOwner(s,(m==='tour'?j.cat.x:homeSpot(s).x)+55,244);
 }else if(m==='shy'&&['call','finger','wait','snack','blanket','stroke'].includes(id)){
  if(j.reply||id==='snack'&&!j.treats||id==='blanket'&&j.blanket||id==='stroke'&&!j.blanket)return false;
  if(id==='snack')j.treats--;
  if(id==='wait')moveOwner(s,homeSpot(s).x+148,264);
  else if(id!=='call')moveOwner(s,homeSpot(s).x+51,homeSpot(s).y+30);
  if(id==='blanket'){j.blanket=true;note(s,moveLines.safe)}
  j.reply=id;j.t=0;
  const gentle=s.nature==='sensitive'||s.range==='far';
  const favourite=gentle?['wait','blanket']:['finger','stroke','call'];
  j.calm+=id==='snack'?36:favourite.includes(id)?32:16;
 }else return false;
 return true;
}
function tickHousing(s,dt){
 const j=s.relocation,m=j.stage,t=j.t+=dt,spot=homeSpot(s);
 s.catTime+=dt;
 walk(j.owner,j.target,166,dt);
 if(m==='pack'||m==='tape'){
  walkHome(j,{x:m==='pack'?141:184,y:232},157,dt);
 }else if(m==='hide'){
  if(walkHome(j,spot,184,dt))relocatePhase(j,'lure');
 }else if(m==='approach'){
  if(dist(j.owner,j.target)<1)relocatePhase(j,'bait');
 }else if(m==='bait'){
  if(t>1.55){
   if(!j.attempt.won)finishCarrierAttempt(s);
   else{
    j.target={x:217,y:266};relocatePhase(j,'carry');
   }
  }
 }else if(m==='miss'){
  if(t>1.5)relocatePhase(j,'lure');
 }else if(m==='shy'){
  const hidden=walkHome(j,spot,184,dt);
  if(!hidden)return;
  if(j.reply&&t>1.05)j.reply='';
  j.calm=Math.min(150,j.calm+dt*4.5+(j.blanket?dt*2:0));
  if(j.calm>=100){
   j.calm=0;
   relocatePhase(j,'explore');
  }
 }else if(m==='carry'){
  if(j.attempt.id==='force'){
   j.cat={x:j.owner.x-33,y:j.owner.y-28};j.right=true;
   if(dist(j.owner,j.target)<1)finishCarrierAttempt(s);
  }else if(walkHome(j,{x:184,y:238},j.attempt.id==='wand'?190:146,dt))finishCarrierAttempt(s);
 }else if(m==='depart'&&t>=1.4){
  if(j.reason==='transfer'&&typeof branchCommitArrival==='function')branchCommitArrival(s);
  else arriveHome(s);
 }
 else if(m==='search'){
  if(walkHome(j,spot,197,dt)&&dist(j.owner,j.cat)<98)relocatePhase(j,'shy');
 }else if(m==='explore'){
  const goal=t<1.5?{x:spot.x+114,y:254}:{x:147,y:223};
  if(walkHome(j,goal,t<1.5?107:204,dt)&&t>2.5){
   j.target={x:223,y:245};note(s,moveLines.settled);relocatePhase(j,'settled');
  }
 }else if(m==='tour'){
  const far=roomLimit(s)-96;
  const goal={x:Math.floor(t/6)%2?82:far,y:227};
  walkHome(j,goal,184,dt);
  j.hide=roomIndex(j.cat);
 }else if(m==='return'&&t>=.65){
  const home=!j.cancelled&&j.reason!=='tour'&&homeId(s)===j.to;
  delete s.relocation;
  if(home){
   s.cat={x:147,y:223};s.p={x:223,y:245};
   const night=s.clock/3600%24>=21||s.clock/3600%24<5;
   if(s.house.sofaPillow&&(night||Math.random()<.4))s.house.afterPillow=night?'new-race':'new-boxes';
   startStory(s,s.house.sofaPillow?'new-pillow':night?'new-race':'new-boxes');
  }else restCat(s,3);
 }
}
function validHousing(s){
 if(!s||s.residence!==undefined&&!homeIds.includes(s.residence))return false;
 const b=s.budget,j=s.relocation;
 if(s.hearty!==undefined&&typeof s.hearty!=='boolean')return false;
 if(s.carrierRecords!==undefined){
  const records=s.carrierRecords;
  if(!records||typeof records!=='object'||Array.isArray(records))return false;
  for(const [id,result] of Object.entries(records)){
   if(!Object.hasOwn(carrierTools,id)||!result||!Number.isSafeInteger(result.tries)||result.tries<=0||
     !Number.isSafeInteger(result.entered)||result.entered<0||result.entered>result.tries)return false;
  }
 }
 const int=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 if(b!==undefined&&(!b||!isCoins(b.coins)||(b.nextOffer!==undefined&&!int(b.nextOffer,1e7+10))||!int(b.count,1e8)||!int(b.lastRent,6)||!int(b.offer,s.day)))return false;
 if(typeof validBranch==='function'&&!validBranch(s))return false;
 if(j===undefined)return true;
 if(!j||!homeIds.includes(j.from)||!homeIds.includes(j.to)||!relocationSteps.includes(j.stage)||
  !['own','transfer','tour','privacy'].includes(j.reason)||s.scene!=='room'||s.flow||s.thrill||s.chore||s.action||s.target||
  !['empty','done'].includes(s.meal)||s.life?.phase!=='rest'||s.intro||s.scent||s.house?.flehmen||busyKitchen(s.kitchen))return false;
 if(j.other!==undefined&&typeof j.other!=='boolean')return false;
 if(['approach','bait','carry'].includes(j.stage)){
  if(!j.attempt||!Object.hasOwn(carrierTools,j.attempt.id)||typeof j.attempt.won!=='boolean'||
     (!j.attempt.won&&(j.stage==='carry'||j.attempt.id==='force')))return false;
 }else if(j.attempt!==undefined)return false;
 const tour=j.reason==='tour',old=oldSteps.includes(j.stage);
 const privacy=j.reason==='privacy';
 if(privacy&&(old?!privacyDue(s)||moveReserve(s)!==movingPrice(j.to,j.reason):s.privacy?.stage!=='moved'))return false;
 // A city house and the company house have the same floor plan, at different addresses.
 const samePlan=j.reason==='transfer'&&j.from==='house'&&j.to==='house'&&
  (old?b?.branch&&branchLocal(b):b?.rural||j.cancelled);
 if(j.cancelled!==undefined&&(j.cancelled!==true||j.stage!=='return'||j.reason!=='transfer'))return false;
 if(!privacy&&!samePlan&&tour!==(j.from===j.to)||tour&&!['tour','return'].includes(j.stage)||!tour&&j.stage==='tour')return false;
 if(j.stage==='return'?![j.from,j.to].includes(homeId(s)):homeId(s)!==(old?j.from:j.to))return false;
 if(!tour&&!old&&j.stage!=='return'&&(!b||b.count===0||b.offer))return false;
 if(!privacy&&old&&(wallet(s).coins<movingPrice(j.to,j.reason)||j.reason==='transfer'&&(!wallet(s).offer||!properties(s,true).includes(j.to))))return false;
 const point=p=>p&&Number.isFinite(p.x)&&p.x>=0&&p.x<roomLimit(s)&&Number.isFinite(p.y)&&p.y>=0&&p.y<=360;
 return point(j.owner)&&point(j.cat)&&point(j.target)&&int(j.hide,dwelling(s).rooms.length-1)&&
  Number.isFinite(j.t)&&j.t>=0&&j.t<1e9&&Number.isFinite(j.calm)&&j.calm>=0&&j.calm<=150&&int(j.treats,2)&&
  typeof j.right==='boolean'&&typeof j.blanket==='boolean'&&['','call','wait','finger','snack','blanket','stroke'].includes(j.reply);
}
