// Validation build only. Each entry creates an isolated, playable home.
// Advance the model without timers, audio, DOM events or writes to storage.
function prepareUntil(v,ready){
 for(let n=0;n<1000;n++){
  if(ready())return;
  tick(v,.02);
 }
 throw Error('Event prerequisite did not complete');
}
function checkState(base){
 if(Object.hasOwn(extraTrials,base))return extraState(base);
 if(Object.hasOwn(dailyTrials,base))return dailyState(base);
 const v=fresh(s.name,outcomes.includes(base)?base:'');
 v.life.pause=30;v.life.birdIn=-1;
 if(v.day===1){v.p={x:211,y:232};v.cat={x:168,y:238}}
 return v;
}
// A mix of existing sentences, using the same format as a real diary.
function checkJournal(v){
 const {food,touch,play,rest,care,room,window:bird,gesture,dojo}=diaryLines;
 const extra=[
  [bird.chatter,bird.gone],[room.open,room.pass],[rest.seat,rest.lap],
  [care.rake,care.dash],[touch.eyes,touch.purr],[play.fetch,play.offer],
  [gesture.knee,gesture.silent],[v.name+dojo.win],[room.unpack,room.put,room.nest]
 ];
 for(let day=1;day<=30;day++){
  v.day=day;
  note(v,food.serve);
  note(v,records[outcomes[(day-1)%outcomes.length]]);
  note(v,food.empty);
  for(const text of extra[(day-1)%extra.length])note(v,text);
 }
 v.diary.mornings=v.day-1;v.clock+=86400*(v.day-1);
}
function checkTray(v,high=v.house.highSeat,sniff=false){
 v.house.highSeat=high;v.house.afterSniff=sniff;
 prepareUntil(v,()=>v.chore==='scoop');
 for(const p of clumps)cleanAt(v,p);
 cleanAt(v,{x:299,y:179},{x:55,y:179});
 prepareUntil(v,()=>v.life.phase==='relief');
}
function napCheck(v){
 v.house.water=true;complete(v,'water');complete(v,'toy');v.diary.stamp=null;
 v.cat={...scratchBowl};v.life.bowlVisit='nap';v.life.right=false;
 roomPhase(v.life,'bowlSleep');v.life.time=1.5;
}
function checkIdleBowl(visit){
 return v=>{
  v.cat={x:248,y:182};v.p={x:285,y:269};
  startBowlVisit(v,visit);
 };
}
function checkAfterTray(route,nap=false){
 return v=>{
  checkTray(v);
  v.house.trayRoute=route;v.house.bowlNap=nap;
  prepareUntil(v,()=>v.life.phase==='digging'&&v.life.time>=digEnd-.85);
 };
}
function checkToy(v,phase){
 v.scene='toy';v.sleepy=phase==='sleep';moveGrip(v,245,300);
 const wait=k=>prepareUntil(v,()=>v.toy.phase===k);
 if(phase==='walk'){
  for(let n=0;n<5;n++){
   wait('jump');moveGrip(v,n%2?245:93,300);wait('miss');
  }
 }
 if(phase==='miss'){wait('jump');moveGrip(v,93,300);return}
 if(phase==='slip'){wait('hold');moveGrip(v,96,300);wait('kick');return}
 wait(phase);
}
function checkMeal(v,kind){
 v.p={...side};v.cat={...bowl};v.scene='food';
 if(kind==='alone'){v.range='far';v.p={...desk}}
 if(kind==='pour'){beginFlow(v,'pour');return}
 serve(v);
 if(kind==='stamp')return;
 prepareUntil(v,()=>v.meal==='eat'&&!v.diary.stamp);
 if(kind==='top-up'){prepareUntil(v,()=>v.remaining<=6.5);return}
 if(kind==='avert'){v.gaze='avert';return}
 if(kind==='alone'||kind==='stayed'){
  prepareUntil(v,()=>v.remaining<2);return;
 }
 move(v,desk.x,desk.y);
 if(kind==='early'){
  prepareUntil(v,()=>v.meal==='watch');
 }else{
  prepareUntil(v,()=>v.meal==='call');
  if(kind==='selfReturn'){prepareUntil(v,()=>v.wait>=5);return}
 }
 move(v,side.x,side.y);
}
function checkMatch(v,kind){
 beginPet(v,'quiet');enterMatch(v,kind==='bored'?'bored':'finish');
 const a=v.match;
 matchPhase(a,'invite');
 if(kind==='idle'){a.t=7;return}
 if(kind==='play')return;
 if(kind==='review'||kind==='clean'){
  a.me=a.cat=2;
  if(kind==='review')a.plan='review';
 }else if(kind==='dodge')a.me=2;else if(kind==='bored')a.me=1;else a.cat=2;
 holdHand(a);a.feint=false;a.wait=.64;a.windup=.42;
 if(['dodge','review','clean'].includes(kind)){
  prepareUntil(v,()=>a.phase==='pounce');pullHand(a);
 }
}
function kitchenCheck(v,id){
 enterKitchen(v);cook(v);
 const k=v.kitchen;
 prepareUntil(v,()=>k.phase==='reach');
 if(id==='night'||id==='encore'||id==='shards')v.clock=3600;
 if(id==='shards'){
  beginRace(k,2);putFlourAway(v);
  // Two laps plus the optional dance exceed the preparation limit together.
  prepareUntil(v,()=>!k.run||v.thrill);
  if(v.thrill)prepareUntil(v,()=>!k.run&&!v.thrill);
  return;
 }
 if(id==='powder-door'){
  knockFlour(v);prepareUntil(v,()=>k.phase==='floor'&&k.step===2);
  v.diary.discovery=null;kitchenDoor(v);return;
 }
 if(id==='night'){beginRace(k,1);return}
 if(id==='encore'){
  beginRace(k,3);prepareUntil(v,()=>k.run.plate==='fall');
  catchDish(v,'plate');
  // The first lap sets the stage. Don't add its off-screen spill to the trial album.
  const setup={...v,diary:{...v.diary,album:[],reel:[]}};
  prepareUntil(setup,()=>k.run.lap===2);return;
 }
 if(id==='flour'){k.t=2.8;return}
 prepareUntil(v,()=>k.phase==='paw');
 if(id==='paw')return;
 if(id==='wipe'){careForCat(v);return}
 knockFlour(v);prepareUntil(v,()=>k.phase==='floor'&&k.step===5);
 v.diary.discovery=null;
 if(id==='floor'){kitchenTool(k,'sweep');return}
 careForCat(v);
 if(id==='bath')return;
 for(const spot of bathSpots)scrubKitchen(v,spot);
 if(id==='dryer'){v.diary.bath.air=false;return}
 for(const spot of bathSpots)scrubKitchen(v,spot);
 k.t=1.2;
 if(id==='room-prints'){
  prepareUntil(v,()=>k.dirt===1&&k.step===2);
  v.diary.discovery=null;leaveKitchen(v);
 }
}
const checks=[];
const deliveryChecks={
 'goods-gift':['お迎えのお祝い','small','welcome','tower-up'],
 'goods-shop':['グッズ購入','mat','','mat-knead'],
 'goods-upgrade':['タワーの買い替え','medium','','tower-step'],
 'goods-carton':['グッズより段ボール','mouse','','goods-box']
};
const pendingChecks=new WeakMap();
function tickDeliveryCheck(v,dt){
 const preview=pendingChecks.get(v);
 if(!preview||(preview.left-=dt)>0)return;
 pendingChecks.delete(v);
 const [,item,grant,story]=preview.spec;
 if(v.scene!=='room'||v.life.phase!=='rest')return;
 if(!installGoods(v,item,grant,()=>story==='goods-box'?0:1))return;
 v.deliveries[0].story=story;
 until=0;
}
function registerChecks(){
 let group;
 function add(id,name,hint,setup,base='',entry=''){
  checks.push({id,name,hint,group,entry,base,setup});
 }
 group='お世話・おやつと布団';
 for(const [id,label,kind,roll,hint] of [
  ['snack-eat','おやつをぱくっ','snack',0,'手のひらのおやつを差し出します。'],
  ['snack-refuse','おやつにぷいっ','snack',1,'食べなかったおやつはしまえます。'],
  ['vine-roll','またたびでごろごろ','vine',0,'またたびを置いたら、寝返りを見守ります。'],
  ['vine-sniff','またたびをひと嗅ぎ','vine',.67,'鼻を近づける様子を見てみよう。'],
  ['vine-pass','またたびを素通り','vine',1,'気分が乗らない日もあります。'],
  ['quilt-sleep','布団にもぐる','quilt',1,'前足の下の布団をタップします。'],
  ['quilt-again','もう一度ホリホリ','quilt',0,'めくったら少し待って、二度目のお願いを聞きます。']
 ])add(id,label,hint,v=>{ensureNature(v);startVisit(v,kind,id==='vine-sniff'&&v.nature==='sensitive'?.35:roll)});
 group='来客と配達';
 add('doorbell','ピンポーン！','玄関へ向かうか、少し待ってみましょう。誰が訪ねてきたかな？',v=>{
  ensureGuests(v).seed=14; // Day two, the chef waits for an answer.
  workAdvance(v,guestArrivalAt(v,3));
  v.age=12;tickDoorstep(v,.01);
 },'stayed');
 add('home-parcel','実家からのお届けもの','玄関へ。荷物を受け取ったら猫の検品を待ちましょう。留守なら玄関に不在票が残ります。',v=>{
  ensureGuests(v).seed=25; // Day two, the first of the two courier slots.
  workAdvance(v,guestArrivalAt(v,9));
  v.age=12;tickDoorstep(v,.01);
 },'stayed');
 guestKeys.forEach((key,i)=>add('guest-'+key,guestNames[i]+['の呼び名','の膝でひと眠り','と窓辺でお話','の手料理','とコロコロ','のおすそ分け','とふたりきり','の発明品','のお見合い写真','のお出迎え','のいい匂い','の置き配'][i],
  i<3?'隠れたら物音を頼りに探します。猫の様子を見て、待つか抱いてもらいましょう。「見送る」で名前を決められます。':i<9?'出迎えてから、来客のしぐさや猫の反応を見てみよう。':'玄関先で受け取って、猫が何に興味を示すかを見てみよう。',v=>{
   const b=ensureGuests(v);
   b.people.forEach((p,j)=>p.type=[0,4,2,1,3,5][j]??j);
   if(i===8)b.people[i].count=1;
   startGuest(v,i,()=>.3);
   v.visit.arrivalRoll=i===2?.02:.95;
   v.visit.gift=i===0;
  }));
 group='猫スリラー';
 add('thriller-nap','猫スリラー・昼寝','眠っていた猫に触れた瞬間から。',v=>{
  napCheck(v);v.life.time=4;tryThrill(v,'nap',Math.random,true);
 },'','thriller');
 for(const [id,track,title] of [['step','step','Smooth Steps・メイン曲'],['classic','classic','猫スリラー・レア曲']]){
  add('thriller-'+id,title,'昼寝の場面でこの曲を試します。音とBGMをオンにしてください。',v=>{
   napCheck(v);v.life.time=4;tryThrill(v,'nap',Math.random,true);v.thrill.track=track;
  },'','thriller');
 }
 add('thriller-toy','猫スリラー・じゃらし','着地した猫に羽が当たった瞬間から。',v=>{
  checkToy(v,'miss');prepareUntil(v,()=>v.toy.phase==='miss');
  moveGrip(v,245,274);tryThrill(v,'toy',Math.random,true);
 },'awake','thriller');
 add('thriller-race','猫スリラー・運動会','棚の上を駆け抜けて、着地した後に……。',v=>{
  kitchenCheck(v,'night');prepareUntil(v,()=>v.kitchen.run.t>=3.25);
 },'','thriller');
 for(const [result,label,hint] of [
  ['intact','被害ゼロ','花瓶もお皿も小麦粉も守って、ほっとひと息。'],
  ['partial','一部破損','お皿だけを守った下僕が、呆然と立ち尽くす。'],
  ['lost','全滅','間に合わず、下僕が膝から崩れ落ちる。']
 ]){
  add('kitchen-'+result,'台所・'+label,hint+' 救出から猫スリラーまで自動再生。',v=>{
   kitchenCheck(v,'night');const n=v.kitchen.run;
   n.track='B';
  },'','thriller');
 }
 group='毛づくろい';
 add('leg-wash','その足のまま？','後ろ足を上げたら、画面上部の猫の名前をタップ。',v=>{
  v.cat={x:177,y:227};v.p={x:262,y:270};roomPhase(v.life,'legWash');
 });
 add('groom','なでた後の毛づくろい','手を引いた場所で、前足をぺろぺろ。',afterPet,'sated','wash');
 add('wash','部屋でひとりで毛づくろい','なでた後と、猫の大きさや向きを比較。',v=>roomPhase(v.life,'wash'));
 add('toy-groom','じゃらしの後の毛づくろい','羽を放した瞬間から。ここは接写。',v=>checkToy(v,'groom'),'awake');
 group='フレーメン反応';
 add('flehmen-groom','毛づくろいの途中で、ぴたっ','前足をなめたまま、ぴたっ。少し待って、拡大される顔に注目。',v=>roomPhase(v.life,'wash'),'','flehmen');
 add('flehmen-finger','指をすんすん、そのあと','指先をすんすん。動きが止まったら、口元に注目。',v=>{beginPet(v,'sated');offerFinger(v)},'','flehmen');
 add('flehmen-food','満腹なのに、いい匂い','完食後にもう一杯。すんすんしたあとの表情に注目。',v=>{
  checkMeal(v,'stayed');prepareUntil(v,()=>v.meal==='done');v.diary.stamp=null;
  v.diary.discovery=null;v.scene='food';beginFlow(v,'pour');
 },'','flehmen');
 add('flehmen-tray','掃除前のトイレ','においを嗅いで、ぴたり。固まった砂はそのまますくえます。',v=>{
  v.cat={x:310,y:256};v.p={...fixtures.tray};goToFixture(v,'tray');
 },'','flehmen');
 group='手帳・日記';
 add('diary','30日分の日記','日別・種類別を切り替え、見出しを開いたり、日や種類で絞り込んだりできます。',checkJournal);
 group='スタンプ・昇格';
 add('stamp-zero','スタンプ0個（猫の気分）','猫じゃらしのあと、猫がスタンプを押してくれない場面です。次の操作まで結果を表示します。',v=>{
  complete(v,'toy',-1);
  v.diary.grades[v.day+'toy'].appeal='';
 });
 add('love','無償の愛','０個査定の10回目。スタンプカードから異議を申し立てられます。',v=>{
  seedPrints(v,36);
  for(let i=1;i<=9;i++)v.diary.grades[i+'toy']={value:0,appeal:''};
  complete(v,'toy',-1);v.diary.grades[v.day+'toy'].appeal='open';
 });
 add('lucky','気まぐれで＋５','あと１マスで１枚目が満タン。次のカードにも押します。',v=>{
  seedPrints(v,99);complete(v,'toy',5);
 });
 add('promotion','19個から昇格','ごはんの１個で満タン。猫の前足と昇格音を確認。',v=>{seedPrints(v,119);checkMeal(v,'stamp')},'stampFood');
 add('rollover','２個押して繰り越し','空き箱で満タン。次のカードに１個。',v=>{
  seedPrints(v,119);v.house.box='unpacked';v.house.boxPlan='nest';v.p={...boxAt};useObject(v,'box');
 },'stampBox');
 add('card','昇格直前のカード','見習い下僕の19個目。カードを閉じて、ごはんを出せます。',v=>seedPrints(v,119));
 add('water','水を替えて初めての押印','器に着くとスタンプが１個。',null,'waterTest');
 add('quiet-stamp','いつものひと遊び','肉球がぽんっ。左下の枚数表示を押すとカードを開けます。',v=>{seedPrints(v,4);complete(v,'toy')});
 add('double-paw','肉球が２つ','ぽんっ、ぽんっ。２つの肉球が順に左下へ。',v=>{seedPrints(v,4);complete(v,'clean',0)});
 add('gold-paw','金色の肉球','いつもの１個に、気まぐれで金色の１個をおまけ。',v=>{seedPrints(v,4);complete(v,'toy',1)});
 add('full-paw','満タン・昇格なし','１枚目が満タン。次の昇格まではあと１枚。',v=>{seedPrints(v,99);complete(v,'toy',0)});
 group='台所・小麦粉';
 for(const [id,name,hint,entry] of [
  ['flour','小麦粉の袋がずれる','見守ると粉の山から耳が出ます。やり直して、袋をしまうこともできます。','whiteCat'],
  ['paw','白い前足','前足だけ拭いてみる。しばらく待つと袋が落ちます。'],
  ['wipe','前足を拭く','白い前足にタオルを当てると、きゅっきゅっと拭いて手を引きます。'],
  ['floor','先に床を拭く','柄を動かし、ぞうきんで粉と足跡を拭く。扉を開けたままだと……。'],
  ['bath','白猫を洗う','前足、胸、背中、額、しっぽの白いところをなぞって洗い、乾かします。'],
  ['dryer','風が苦手な猫','風を当てたあと、タオルで水滴を拭き取ります。'],
  ['white-again','洗ったばかりなのに','扉を閉めないと、また粉の山に。','whiteAgain'],
  ['powder-door','台所の中で扉を閉める','扉を閉めた直後から。猫は台所の中にいます。開けるとまた歩きます。'],
  ['room-prints','部屋まで続く足跡','白い前足で台所から部屋へ。跡をタップして、柄を動かして拭きます。'],
  ['shards','運動会のあとの片づけ','落ちた物を１つずつタップ。小さな破片は「目印」で探せます。'],
  ['night','夜中の大運動会','お皿、花瓶、小麦粉。いくつ守れる？'],
  ['encore','大運動会・追加公演','守れたのはお皿１枚。花瓶と小麦粉は床に……。２枚目が割れると試算で300円です。']
 ])add(id,name,hint,v=>kitchenCheck(v,id),'',entry);
 group='家の操作';
 add('stick','床を長押しして移動','床を長押し。丸が出たら指を滑らせます。離すと停止。短く押すと目的地まで移動。',null);
 group='トイレ・掃除';
 add('scoop','柄を持ってトイレ掃除','黄色い柄を持ち、赤い先端で３か所の砂をすくいます。そのまま左右にならせます。砂を直接タップしても大丈夫です。',v=>prepareUntil(v,()=>v.chore==='scoop'),'trayClean');
 add('tray-dash','砂をかけて猛ダッシュ','お尻を少し上げて、勢いよく砂を飛ばします。',checkTray,'trayMess','dashOut');
 add('tray-clean','こぼさずに猛ダッシュ','腰を落として、そっと砂をかけます。',checkTray,'trayClean','dashOut');
 add('tray-low','腰を落として、盛大に','じっと一点を見つめたあと、砂が床まで飛びます。',v=>checkTray(v,false),'trayMess','dashOut');
 add('tray-high','お尻を上げて、そっと','すっと前足を伸ばし、静かに埋めます。',v=>checkTray(v,true),'trayClean','dashOut');
 add('tray-sniff','自分のにおいでフレーメン','すんすん、ぴたり。口が開いてから、静かに埋めます。',v=>checkTray(v,true,true),'trayClean','dashOut');
 add('bowl-direct','トイレから爪とぎに直行','ラグの左へ。前足を交互に動かし、お尻もふりふり。',checkAfterTray('direct'),'trayClean','bowlClaws');
 add('bowl-dash','猛ダッシュからの爪とぎ','砂を飛ばして駆け抜け、戻ってきたらバリバリ。',checkAfterTray('viaDash'),'trayMess','bowlClaws');
 add('bowl-nap','爪をといで、そのまま寝る','バリバリボウルの中で前足をしまい、しっぽを巻いて眠ります。',checkAfterTray('direct',true),'trayClean','bowlNap');
 add('after-tray-groom','トイレのあとに毛づくろい','ラグへ歩いていき、すました顔で前足をぺろぺろ。',checkAfterTray('wash'),'trayClean');
 add('grit','足の裏に一粒','猫砂を踏む直前から。音と反応を確認。',null,'stepSand','grit');
 add('vacuum','掃除機で砂を吸う','柄を動かして、砂の上にヘッドを通します。',null,'vacuumTest');
 for(const [kind,name] of [
  ['walk','歩いて避ける'],
  ['jump','ぴょんと跳んで避ける'],
  ['watch','じっと見つめてから避ける']
 ]){
  add('avoid-'+kind,name,'掃除機が自動で近づきます。猫の動きを見比べてみよう。「もう一度」で同じ動きを試せます。',v=>{
   v.cat={x:192,y:270};v.life.right=true;v.p={x:205,y:173};
   v.house.head={x:40,y:270};
  },'vacuumTest');
 }
 for(const [kind,title] of [['block','掃除機の前で通せんぼ'],['bat','掃除機にちょっかい']]){
  add('vacuum-'+kind,title,'ヘッドがゆっくり近づきます。猫が動いたら、横へよけて掃除を続けられます。',v=>{
   v.cat={x:192,y:270};v.p={x:205,y:173};v.house.head={x:40,y:270};
  },'vacuumTest');
 }
 group='バリバリボウル';
 add('idle-claws','気まぐれにバリバリ','ふらっとやってきて爪をとぎ、また歩き出します。',checkIdleBowl('claws'),'','idleClaws');
 add('idle-curl','爪とぎのついでにひと眠り','前足をしまって、そのまま丸くなります。',checkIdleBowl('curl'),'','bowlNap');
 add('idle-nap','今日は寝床','爪をとがずに、まっすぐお昼寝。',checkIdleBowl('nap'),'','idleNap');
 for(const [key,label,roll] of [['tail','しっぽバタン！',.05],['blink','眠い目からサイレントニャー',.4],['ear','耳だけぴくっ',.7],['still','そのまま、すやすや',.96]]){
  add('sleep-'+key,label,'お昼寝中に名前を呼びました。寝たままの反応を見てみよう。',v=>{
   napCheck(v);v.nature='patient';newFeeling(v,'quiet');nameCall(v,roll);
  });
 }
 add('nap-touch','寝ている猫に触れる','ボウルの猫をタップしてなでたり、猫吸いを試せます。',napCheck);
 for(const [pet,name] of Object.entries({purr:'寝ながらゴロゴロ',peek:'薄目を開けて、また眠る',belly:'寝たままへそ天',bite:'しつこい手に、かぷっ',leave:'黙って出ていく'})){
  add('nap-'+pet,name,'バリバリボウルで手を伸ばしたところから。',v=>{
   napCheck(v);enterNap(v,pet);Object.assign(v.napTouch,{active:true,total:pet==='bite'||pet==='leave'?620:80,x:172,y:145});
  });
 }
 for(const effect of ['tail','still','ear','push','swat']){
  const entry='nap'+effect[0].toUpperCase()+effect.slice(1);
  add('nap-'+effect,endings[entry],'眠っている猫に顔を寄せたところから。',v=>{
   napCheck(v);enterNap(v);startSniff(v,effect);
   prepareUntil(v,()=>v.diary.sniff.t>=1.25);leanIn(v);
  },'',entry);
 }
 group='膝の上・足元';
 add('worm-roll','いもむしごろごろ','仰向けの間におなかをタップ。遠いときは猫のそばまで歩くので、近づいてからもう一度タップ。',v=>{
  v.cat={x:209,y:232};v.p={x:278,y:282};roomPhase(v.life,'wormRoll');
 },'','wormRoll');
 add('worm-trap','おなかは罠','前足で手をつかまれると、接写でケリケリ、最後にガブッ。',v=>{
  v.cat={x:209,y:232};v.p={x:252,y:244};roomPhase(v.life,'wormRoll');
  prepareUntil(v,()=>v.life.time>=1.9);
  catchBelly(v,{x:v.cat.x,y:v.cat.y-20});
 },'','wormTrap');
 add('sleep-lap','膝の上で、しっぽバタン！','立ち上がらずに、膝の上の猫に呼びかけます。',v=>{
  v.life.time=2;nameCall(v,0);
 },'lapTest');
 add('lap','膝の上で眠る','立ち上がるときの選択は「はい」から。',v=>{v.cat={x:v.p.x+83,y:v.p.y-5};roomPhase(v.life,'sitDown')},'lapTest','lap');
 add('top-lap','最高位の下僕と膝乗り','立ち上がるときの選択は「いいえ」から。',null,'topLap','lap');
 add('belly','へそ天で再会','留守から戻ると、おなかを見せてぐっすり。',null,'rollOver','belly');
 add('gone','膝から降りたあと','留守から戻ると膝が軽い。手帳にも記録。',null,'lightKnees');
 add('left','関所・左から','歩き出した下僕の足を前足で引っかける。',null,'leftPaw','checkpoint');
 add('right','関所・右から','反対側から足を引っかける。左右の向きを比較。',null,'rightPaw','checkpoint');
 add('again','延長戦・横っ跳び','遊びを切り上げた下僕の前へ横っ跳び。勝負を誘い、待つとじゃらしを取りに行きます。',v=>{v.cat={x:112,y:207};v.p={x:174,y:209};v.life.wand={x:100,y:219};v.greeting=20;move(v,243,258)},'againTest','again');
 group='行き場を失った前足';
 for(const [i,[kind,name,hint]] of [
  ['Walk','歩きかけて、ぴたっ','足を浮かせたままひと休み。そのまま歩き出します。'],
  ['Foot','猫から足元へ・おまかせ','猫が歩いてきます。性格や気分で反応が変わります。'],
  ['Toy','おもちゃの前で','猫じゃらしに手を伸ばして、やっぱりやめます。'],
  ['Blank','何もないところで','片足を浮かせたまま、ぼんやり。近づいても試せます。'],
  ['Food','ごはんを思い出した！','途中で立ち止まり、器へ小走り。'],
  ['Lower','近づくと、そっと下ろす','下僕が自動で近づきます。何事もなかったような顔。'],
  ['Punch','近づくと、猫パンチ','下僕が自動で近づきます。足元に、ぺしっ。'],
  ['Lick','近づくと、ぺろぺろ','下僕が自動で近づきます。浮かせた手をなめてごまかします。'],
  ['Watch','近づいても、じーっ','下僕が自動で近づきます。片手は宙に浮いたまま。']
 ].entries()){
  add('paw-'+kind.toLowerCase(),name,hint,v=>{
   v.cat={x:174,y:220};v.p={x:62,y:267};v.life.round=i%2;
   if(kind==='Foot')return footTrial(v);
   if(kind==='Toy')v.life.wand={x:246,y:217};
   const reaction=!pawStops.includes(kind);
   startPawPause(v,reaction?'Blank':kind,3.5);
   if(reaction){
    v.life.right=false;v.p={x:38,y:217};
    pawTrials.set(v,kind);move(v,138,217);
   }
  },'','pawPause');
 }
 function footTrial(v,response,fromLeft=false){
  v.cat={x:fromLeft?105:241,y:220};v.p={x:fromLeft?250:96,y:217};
  v.life.round=fromLeft?1:0;
  startPawPause(v,'Foot',3.5);
  if(response)pawTrials.set(v,response);
 }
 for(const [i,[kind,name,hint]] of [
  ['Lower','そっと下ろす','足元まで来たのに、何事もなかったような顔。'],
  ['Punch','猫パンチ','足元でしばらく構えてから、ぺしっ。'],
  ['Lick','ぺろぺろ','足元で浮かせた前足をなめてごまかします。'],
  ['Watch','じーっ','前足を浮かせたまま、下僕を見つめます。']
 ].entries()){
  add('paw-foot-'+kind.toLowerCase(),'猫から足元へ・'+name,hint,
   v=>footTrial(v,kind,i%2===1),'','pawPause');
 }
 group='ソファ・追いかけっこ';
 add('claw-sofa','ソファを守れ！','爪を切る？　肉球を選び、もう一度タップ。いつでも切り上げられます。',v=>clawStart(v,'sofa'));
 for(const [id,title,count] of [['claw-rage','爪切り、大失敗',0],['claw-small','あと３本で大暴れ',14],['claw-last','最後の１本で大暴れ',17]]){
  add(id,title,'爪を１本切って、ソファの被害を比べよう。',v=>{
   v.nails={cut:Array.from({length:count},(_,i)=>i),last:v.day,angry:0};
   clawStart(v,'ready',0);
   if(count<17)v.clip.pat=count===0;
  });
 }
 add('claw-mend','直したばっかり！','「修繕」を押すと、縫い目をくんくん。さらに前足で……。',v=>{
  v.house.tears=7;clawStart(v,'bill');v.clip.pat=true;
 });
 add('scratch-hunt','音をたどって爪とぎ捜索','「音の方へ」か床のタップで近づき、見つけたら「こら！」。待ってからソファを調べると傷だけが残ります。',v=>{v.p={x:295,y:264}},'scratchTest');
 add('search','捜索BGMの試聴','部屋の曲だけを捜索BGMに切り替えます。猫が隠れる場面は「しっぽが見えてる」で試せます。',v=>{v.searchMusic=true},'searchMusic');
 add('tail','しっぽが見えてる','ソファの下に隠れた猫。近寄ると飛び出す。',null,'tailTest','tail');
 add('jump','横っ跳びから追いかけっこ','ソファの陰に近寄るところから。',v=>move(v,56,132),'tailTest','sideJump');
 add('chase','追いかけて振り返る','走り出した猫の行き先へ下僕が追いかける。',v=>{
  skipMoleOffers.add(v);move(v,56,132);prepareUntil(v,()=>v.life.phase==='playTag');move(v,v.life.goal.x,v.life.goal.y);
 },'tailTest','chase');
 add('caught','爪とぎを目撃','前足を交互に引っかけて、お尻をふりふり。ソファの横まで自動で歩きます。',v=>move(v,32,85),'scratchTest','caught');
 add('clue','傷だけを発見','音がやんだあと、左上のソファへ。近づくと、布に残る爪の跡が大きく見えます。',v=>{
  prepareUntil(v,()=>v.house.unseen);move(v,32,85);
 },'scratchTest','clue');
 group='引っ越し';
 add('moving-start','荷造りから新居まで','荷造り、キャリー、出発、和室での捜索を通して試します。',v=>beginRelocation(v,'garden','own'));
 for(const [nature,label] of [['playful','好奇心旺盛'],['patient','おっとり'],['sensitive','慎重'],['hearty','おっとりで食いしん坊']]){
  add('carrier-'+nature,'キャリーへ誘う・'+label,'「他の誘い方」で指や呼びかけに切り替え。検証中だけ成功率が見えます。',v=>{
   v.hearty=nature==='hearty';v.nature=v.hearty?'patient':nature;beginRelocation(v,'garden','own');
   const j=v.relocation;j.cat=homeSpot(v);relocatePhase(j,'lure');
  });
 }
 add('moving-offer','転勤を受ける・断る','お知らせが消えても「！」付きの「転勤の話」から物件を内見したり、断ったりできます。',v=>{v.budget={...wallet(v),offer:1}});
 add('moving-arrival','新居で猫を探す','２階まで足音を追い、慣れる様子を見守ります。',v=>{
  beginRelocation(v,'house','own');relocatePhase(v.relocation,'depart');arriveHome(v);
 });
 for(const id of homeIds)add('tour-'+id,residences[id].name+'を歩く','床をタップするか、左右のボタンで移動します。',v=>{
  v.residence=id;beginRelocation(v,id,'tour');
 });
 group='部屋・窓辺';
 add('door-return','閉めたらすぐに戻ってくる','右上の扉を開け、廊下に出たら６秒の間に「扉を閉める」。向こうから鳴いたらもう一度タップ。',v=>{
  v.house.doorPlan='through';v.cat=doorStand(v);v.p={x:257,y:148};roomPhase(v.life,'doorWait');
 });
 for(const [id,[name,hint]] of Object.entries(roomStories)){
  group=pillowStory(id)?'扉・通販の箱':goodsEvents[id]?'猫グッズ':futureHomes.includes(id)||id.startsWith('new-')?'広い家・引っ越し体験':'部屋・窓辺';
  add(id,name,hint,v=>{
   v.residence=storyHomes[id]?.[0]??(gardenStories.includes(id)?'garden':'studio');
   if(id==='inspection'){
    v.goods={tower:'small'};
    v.deliveries=[{id:'small',elapsed:0,watch:0,gift:true,box:false,story:'tower-up',verdict:'rub'}];
    v.p={x:94,y:269};restCat(v,0);return;
   }
   if(goodsEvents[id]){
    const {slot,item}=goodsEvents[id];v.goods={[slot]:item||'small'};
   }
   if(pillowStory(id)){
    v.house.sofaPillow=true;
    if(id==='new-pillow')v.residence='garden';
   }
   if(id==='shoji-head')v.house.paper=1;
   if(id==='tatami-bits')v.house.tatamiMarks=true;
   if(id==='night-glass')v.clock=21*3600;
   if(id==='cool-floor')v.clock=13*3600;
   v.p=tease(id)?{x:215,y:204}:{x:94,y:269};
   if(id==='cushion'){v.p={x:324,y:152};v.target={x:110,y:219}}
   startStory(v,id);
  },'',id==='inspection'?id:'');
 }
 group='家具のある住まい';
 for(const [id,home] of [['stair-run','house'],['stair-hide','house'],['balcony-watch','loft'],
    ['curtain-climb','two'],['rain-drop','one'],['night-glass','garden'],['kotatsu','garden'],
    ['veranda','garden'],['new-boxes','studio']]){
  const [title,hint]=roomStories[id];
  add('furnished-'+id,residences[home].name+'・'+title,'タワー、ドーム型ベッド、自動おもちゃを設置。'+hint,v=>{
   v.residence=home;v.goods={tower:'pole',bed:'dome',toy:'auto'};
   if(id==='night-glass')v.clock=21*3600;
   if(id==='stair-hide')v.previewAge='kitten';
   v.p={x:94,y:269};startStory(v,id);
  });
 }
 group='猫グッズ';
 for(const [id,[name,item,grant]] of Object.entries(deliveryChecks)){
  add(id,name,goodsCatalog[item][1]+(grant?'を受け取って':'を購入して')+'、段ボールの到着・開封・設置から猫の反応まで自動で進みます。音・BGM・効果音をオンにしてね。',v=>{
   if(id==='goods-upgrade')v.goods={tower:'small'};
   if(!grant)v.claimedBonuses=['welcome'];
   v.p={x:94,y:269};
   if(id==='goods-carton'){
    if(!installGoods(v,item,grant,()=>0))throw Error('Missing delivery');
    Object.assign(v.deliveries[0],{ship:true,story:'goods-box'});
   }
  });
 }
 group='広い家・引っ越し体験';
 add('kitten-stairs','子猫の階段','一段ずつ、慎重に上がる子猫。',v=>{
  v.residence='house';v.previewAge='kitten';startStory(v,'stair-run');
 });
 group='部屋・窓辺';
 add('floor-slide','フローリングでスライディング','助走をつけて急ブレーキ。止まったあとの顔にも注目。',v=>{
  v.residence='studio';v.cat={x:94,y:227};startFloorEvent(v);
 });
 add('tatami-scratch','畳で爪とぎ','和室で畳をひと掻き。爪とぎ中に「こら！」と声をかけてみよう。',v=>{
  v.residence='garden';v.p={x:103,y:250};startFloorEvent(v);
 });
 add('door-ask','扉を開けてほしい','鳴いて立ち上がったら、右上の取っ手か「扉を開ける」をタップ。通るかどうかは猫の気分。',v=>{
  v.cat={x:225,y:192};v.p={x:165,y:228};roomPhase(v.life,'toDoor');
 });
 for(const [id,name,roll] of [['slow-blink','ゆっくり、うんうん',.45],['blink-meow','まばたきからサイレントニャー',.3]]){
  add(id,name,'名前を呼んだら、こちらを向いてゆっくり二度まばたき。'+(id==='blink-meow'?'最後は声を出さずに、にゃあ。':''),v=>{
   v.nature='patient';newFeeling(v,'quiet');v.p={x:260,y:246};
   nameCall(v,roll);
  });
 }
 add('silent','サイレントニャー','名前を呼ぶと、声を出さずにお返事。',null,'silentName','silent');
 add('stare','空中をじっと凝視','走り回ったあと、急に何もないところを見る。',v=>prepareUntil(v,()=>v.life.phase==='stare'),'sky','stare');
 add('bird','窓辺のクラッキング','鳥を見つけて、カカカッ。',v=>{v.cat={x:161,y:139};roomPhase(v.life,'chatter')},'','chatter');
 for(const [id,name] of [['protest','鳥のあと・抗議'],['ankle','鳥のあと・がぶっ']]){
  add(id,name,'鳥が飛び去り、窓から下僕の足元へ。',v=>{
   v.birdEnding=id;v.cat={x:161,y:139};roomPhase(v.life,'seekOwner');
  },id,id);
 }
 add('fetch','じゃらしを持ってくる','足元に羽を置く。触らず待つと、ひとり遊び。',v=>roomPhase(v.life,'fetch'));
 for(const [id,name,n] of [['soft','そっと目を細める',.26],['nuzzle','おでこをすり寄せる',.41],['room-nip','手に甘噛み',.61],['knee','膝に前足をかける',.07],['flee','逃げて振り返る',.94]]){
  add(id,name,'部屋で猫を１回タップした直後。',v=>tapCat(v,n),'roomTouch');
 }
 group='扉・通販の箱';
 add('pillow-open','通販の箱を開ける','左の箱をタップして開封。もう一度タップしてクッションを取り出します。',v=>{
  v.house.box='sealed';v.p={x:134,y:277};v.house.boxPlan='nest';
 });
 add('pillow-floor','クッションを箱の横へ','取り出したら少し離れて見守ります。猫が選ぶのは……。',v=>{
  v.house.box='sealed';useObject(v,'box');v.house.boxPlan='nest';v.p={...desk};useObject(v,'box');v.diary.stamp=null;
 });
 add('pillow-morning','翌朝、ソファの上に','日付が変わるとクッションは左上のソファへ。空き箱は片付きます。',v=>{
  v.house.box='sealed';useObject(v,'box');useObject(v,'box');tomorrow(v);v.life.pause=12;
 });
 add('pillow-move','クッションも一緒にお引っ越し','「ここで暮らす」で新居へ。持ってきたクッションを猫が見つけます。',v=>{
  v.house.sofaPillow=true;beginRelocation(v,'garden','own');relocatePhase(v.relocation,'depart');arriveHome(v);
  const j=v.relocation;j.cat={x:147,y:223};j.owner=j.target={x:223,y:245};relocatePhase(j,'settled');
 });
 for(const [id,base] of [['through','doorThrough'],['pass','doorPass'],['nest','boxNest'],['ignore','boxIgnore']]){
  const door=base.startsWith('door');
  add(id,dailyTrials[base],door?'扉を開けた後、猫が動き出す。':'空き箱を置き、離れて見守る。',v=>{
   if(!door){v.house.box='unpacked';v.p={...desk}}
   useObject(v,door?'door':'box');
   v.diary.stamp=null; // Start with the cat's reaction unobscured.
  },base,id);
 }
 group='なでる・抱っこ';
 add('waist','腰トントン','しっぽの付け根の少し手前を、指で軽くトントン。',v=>beginPet(v,'quiet'));
 add('sakanade','さかなで','背中をなでたときの、ちょっとした変化に注目。',v=>{
  beginPet(v,'more');
 },'','sakanade');
 add('nose','指に鼻ちょん','指を差し出した瞬間から。音と振動も確認。',v=>{beginPet(v,'sated');offerFinger(v)},'boop','nose');
 for(const [id,name] of [['more','ゴロゴロと催促'],['quiet','静かになでられる'],['cross','今はやめて'],['nip','接写で甘噛み'],['bite','手にガブッ'],['topBite','最高位でガブッ'],['wrestle','手を抱えてケリケリ'],['sudden','催促したのに…']]){
  add(id,name,id==='sudden'?'催促されたらもう一度なでてみよう。':'なでた直後のしぐさと下僕の反応。',v=>{
   if(id!=='topBite')beginPet(v,id);
   stroke(v,['more','quiet','cross','sudden'].includes(id)?100:v.touch.limit);
  },id);
 }
 for(const [id,base] of [['duck','hugDuck'],['slipOut','hugSlip'],['cuddle','hugRest'],['bellyHug','hugBelly'],['resist','hugResist']]){
  add(id,dailyTrials[base],'両手を伸ばして抱き上げようとする瞬間から。',null,base,id);
 }
 add('around','逃げる先へ回り込む','抱っこをかわした猫と下僕の追いかけっこ。',v=>{
  prepareUntil(v,()=>v.diary.hug.t>.8);finishHug(v);v.scene='room';startDetour(v);
 },'hugRound','around');
 group='猫吸い';
 add('scent','猫吸い入門編','「匂いをかぐ」を選んで、肉球か鼻先にタップ。猫吸い０回から試せます。',v=>beginPet(v,'quiet'));
 for(const [part,id,roll] of [['left','claw',0],['nose','chomp',0],['right','push',.4],['left','pads',.8],
  ['left','tuck',.6],['nose','sniffBack',.8],['nose','turn',.95],['right','slap',0]]){
  add(scentId(id),scentEntries[id],'下僕の鼻に注目。反応が終わると図鑑に登録されます。',v=>{
   beginPet(v,'quiet');startScent(v);
   if(id==='slap'){v.scentCount=1;v.scentUntil=v.catTime+10}
   tryScent(v,part,roll);
  },'',scentId(id));
 }
 for(const [id,base] of [['bliss','smellBliss'],['zen','smellZen'],['escape','smellEscape']]){
  add(id,dailyTrials[base],'お世話２つを終えて、顔を寄せたところから。',v=>{
   prepareUntil(v,()=>v.diary.sniff.t>=1.25);leanIn(v);
  },base,id);
 }
 group='猫じゃらし';
 add('toy-grip','じゃらしの持ち方','「持ち方」を選んで羽を振ってみよう。',v=>{v.scene='toy';v.sleepy=false},'awake');
 for(const [id,name,hint] of [
  ['wiggle','おしりフリフリ','前足を踏ん張り、お尻を左右に２往復。ぐっと伏せて、羽に飛びつきます。'],
  ['miss','飛びついて空振り','ジャンプの直後に羽を引いたところから。'],
  ['hold','羽を抱え込む','引っ張ったときと待ったときの違いを試す。'],
  ['kick','後ろ足でケリケリ','両腕で抱え、蹴り始める瞬間から。'],
  ['slip','羽がすり抜ける','強く引くと抜ける。もう一度飛びつく。'],
  ['walk','飽きて立ち去る','空振りが続いた後、羽を残して立ち去る。'],
  ['sleep','眠くて耳だけぴくっ','眠いときにじゃらしを振った直後。']
 ])add('toy-'+id,name,hint,v=>checkToy(v,id),id==='sleep'?'sleepy':'awake');
 group='ねこぱんち道場';
 add('dojo-claws','爪とぎ直後の特別入場','速さを選んで対戦開始。といだばかりの前足に注目！',v=>{
  v.cat={...scratchBowl};startBowlVisit(v,'claws');
  prepareUntil(v,()=>!!v.life.lastClaws);stopActivity(v);beginPet(v,'quiet');enterMatch(v);
 });
 add('dojo-gate','関所から勝負','足に前足が触れたら、勝負を受けるか通り過ぎるか選べます。',null,'leftPaw','checkpoint');
 add('dojo-kick','ケリケリから勝負','手を抱えたあとに、まれに勝負を挑む場面です。ここでは必ず誘います。',v=>{
  beginPet(v,'wrestle');stroke(v,v.touch.limit);prepareUntil(v,()=>v.touch.phase==='handKick');v.touch.challenge=true;
 });
 for(const [id,title] of [['again','延長戦の誘い'],['chase','追いかけっこから勝負']]){
  const original=checks.find(c=>c.id===id);
  add('dojo-'+id,title,'振り返った猫の誘いに応じると、道場の速さを選べます。',original.setup,original.base,original.entry);
 }
 for(const [id,name,hint] of [
  ['play','すぐに対戦','手を長押し。猫が飛び出した瞬間に離す。'],
  ['clean','２対２・審議なし','下僕がかわしてそのまま勝利。'],
  ['review','２対２・猫による審議','回避後の審議で「異議あり！」か「見送る」を選べます。'],
  ['cat','猫の３本目','手を出した状態から、猫が３本先取。'],
  ['dodge','下僕の３本目','回避直後から、下僕が３本先取。'],
  ['bored','２本で飽きる','１対１のあと、猫が飽きて立ち去る。'],
  ['idle','手を出さずに待つ','10秒のうち残り３秒。手を出さずにいると勝敗なし。']
 ])add('dojo-'+id,name,hint,v=>checkMatch(v,id),id==='bored'?'trialBored':'trialMatch');
 group='うちの子クイズ';
 for(const [id,title,forced] of [
  ['play','うちの子クイズ・三択',''],
  ['scratch','当てても止まらない爪とぎ','sofa-tease'],
  ['food','器の前でおねだり','dish-ask'],
  ['hide','カーテンにかくれんぼ','curtain-hide']
 ])add('quiz-'+id,title,'このあと何をする？　三択で予想したら、実際の行動を見届けよう。',v=>{
  v.nature=s.nature||'playful';v.hearty=!!s.hearty;v.sleepy=s.sleepy;
  v.residence=forced?'studio':homeId(s);
  startQuiz(v,forced);watchClue(v.quiz);
 });
 for(const [topic,[title]] of Object.entries(quizTopics)){
  add('quiz-'+topic,title,topic==='yesterday'?'昨日お皿を割った見本で、思い出を再生します。':'三択で予想し、猫の動きで答え合わせ。',v=>{
   v.nature=s.nature||'playful';v.hearty=!!s.hearty;v.sleepy=s.sleepy;
   v.residence=homeId(s);
   if(topic==='yesterday'){note(v,kitchenLines.broken);tomorrow(v)}
   startQuiz(v,'',Math.random,topic);watchClue(v.quiz);
  });
 }
 add('quiz-cuddle','正解後の甘え・すりすり','爪とぎを当てた直後から。30回目の正解で称号を獲得し、必ず甘えに来ます。手帳の取扱説明書も確認できます。',v=>{
  v.nature=s.nature||'playful';v.hearty=!!s.hearty;v.residence='studio';
  v.catGuides={1:{correct:29,nature:v.nature,hearty:v.hearty}};
  startQuiz(v,'sofa-tease');
  pickQuiz(v,v.quiz.options.indexOf('sofa-tease'),()=>0);
  prepareUntil(v,()=>v.quiz.phase==='result');
 });
 group='猫あるあるカルタ';
 add('karuta','ソファの下の絵札','食後、猫が絵札を発見。９枚の札を取り合ってみましょう。',v=>{
  v.meal='done';v.remaining=0;v.outcome='stayed';roomPhase(v.life,'findKaruta');
 });
 add('karuta-guard','その札は渡さない','１枚目を押さえた前足にタップすると猫パンチ！　押さえる前なら先取りできます。',v=>{
  v.meal='done';v.remaining=0;v.outcome='stayed';roomPhase(v.life,'findKaruta');
 });
 group='組み立て遊び';
 add('plane-build','飛行機のプラモデル','胴体を置いたら、説明書に注目。翼はどちらからでも。',planeStart);
 add('carton-ruin','別宅、ぺしゃんこ','猫が壊したら、スマホで再注文。「翌日へ」で届きます。',v=>boxPhase(v,'ruin',3));
 add('carton-order','ニャマゾンで再注文','壊れたハウスを片づけた後の買い替えです。「注文する」をタップして、部屋から翌日へ。',v=>{
  boxPhase(v,'ruin',3);tickBoxStory(v,boxScenes.ruin);boxChoice(v,'box-phone');
 });
 add('carton-delivery','ニャマゾンが届いた','開封を見守ったら組み立てて、部屋に置こう。',v=>boxPhase(v,'delivery'));
 add('carton-nap','そっちかい！','作り直した別宅と、空になった配送用の箱。選ぶのは……。',v=>boxPhase(v,'nap'));
 add('carton-build','段ボールハウス','入口を付けると、屋根を待ちきれない住人が……。',cartonStart);
 add('carton-drag','床板をずるずる','猫が床板を引きずります。遠い端を少し引くか、胴を手前へ引いて「今！」で離そう。',v=>{
  cartonStart(v);const a=v.jigsaw;a.stolen=a.order.indexOf(0);a.attacks=1;
  a.origin={x:225,y:189};jigDropPreview.set(a,false);
 });
 add('carton-chase','紙を追って大崩壊','組み立てるを押して、猫が顔を出したら左の丸めた紙をタップ。',v=>{
  cartonStart(v);chasePreview.add(v.jigsaw);
 });
 group='お迎え祝い';
 add('tower-build','キャットタワーの組み立て','金色の位置に部品をドラッグ。猫が見ている間はゆっくり。',v=>{
  installGoods(v,'small','welcome');towerStart(v,true);
 });
 group='ジグソーパズル';
 add('jigsaw','ジグソーパズル','９枚か16枚。秒数は「検証メニュー」→「検証条件」で変更できます。',v=>jigStart(v));
 add('jigsaw-carry','ピースの持ち去り','猫の胴を手前に引いて、離さずにつかまえてみよう。',v=>{
  jigStart(v);const a=v.jigsaw;a.done=[0,1,2,3,4,5];a.stolen=6;a.attacks=1;
  a.origin=jigHome(6);
 });
 add('jigsaw-drop','ぽろっと落とす','胴を手前に引くと必ず落とします。すぐ指を離すと成功。つかみ続けると……。',v=>{
  jigStart(v);const a=v.jigsaw;a.done=[0,1,2,3,4,5];a.stolen=6;a.attacks=1;
  a.origin=jigHome(6);jigDropPreview.set(a,true);
 });
 add('jigsaw-last','最後の１ピース','最後の１枚をそっと置いて、検品ねこの反応を見てみよう。',v=>{
  jigStart(v);v.jigsaw.done=[0,1,2,3,4,5,6,7];
 });
 group='猫と下僕とラリーと';
 add('ball-play','猫と下僕とラリーと','左右に動いて返球。相手が逃したら１点。「シャー」も猫に１点。３点先取で勝ち！',v=>{
  inviteDuel(v,'rollBall');enterMatch(v);
 });
 add('ball-mouse','ネズミに夢中','最初の１球でネズミが横切ります。手に当てて返せば下僕に１点。',v=>{
  inviteDuel(v,'rollBall');enterMatch(v);
 });
 add('ball-invite','足もとにボール',challengeDuration+'秒ほど待つと手帳に「気まぐれ」が残ります。勝負を受けたら、遊んだあとに「あそぶ」を確認。',v=>inviteDuel(v,'rollBall'));
 group='旧・バウンドキャッチボール';
 for(const [kind,title,hint] of [
  ['classic','旧ルールの対戦','「ボールを投げる」で開始。返球が左の輪に入ったらタップ。'],
  ['roll','ころころ返球','転がってくる球を左の輪でキャッチ。'],
  ['drive','強い返球','前足で弾く速い球。左の輪に注目。'],
  ['delay','時間差の返球','振り上げた前足が止まります。返ってくるまで待とう。'],
  ['skip','返すと見せかけて','毛づくろいを始めます。手を出すとお手つき。'],
  ['keep','ボールを抱え込む','ボールは猫のもの。取り返さずに待とう。'],
  ['leave','リードして帰る','猫が１点リード。飽きて帰ったら猫の勝ち。'],
  ['draw','勝負はおあずけ','下僕がリード中に猫が立ち去るとノーゲーム。'],
  ['review','２対２・捕球の審議','キャッチ成功直後から。「異議あり！」と見送りを試せます。']
 ])add('ball-'+kind,title,hint,v=>{
  beginPet(v,'quiet');enterMatch(v);
  const a=v.match=newBall(1,kind==='review'?'review':kind==='classic'?'':'finish');
  matchPhase(a,'serveBall');
  if(kind==='classic')return;
  if(kind==='leave')a.cat=1;
  if(kind==='draw')a.me=1;
  if(kind==='review')a.me=a.cat=2;
  throwBall(a,kind==='draw'?'leave':kind==='review'?'roll':kind);
  if(kind==='review'){prepareUntil(v,()=>canCatch(a));reachBall(a)}
 });
 group='ネズミ争奪戦「下僕、そこ！」';
 for(const [id,label] of [['move','荷解きの箱から勝負'],['box','箱の穴から前足'],['sofa','ソファの下のネズミ'],['bed','布団の下で動く足'],['wand','家具に隠した猫じゃらし']]){
  add('mole-'+id,label,'「勝負を受ける」で対戦。'+challengeDuration+'秒待つと元の遊びに戻ります。',v=>{
   if(id==='box'){
    v.house.box='unpacked';v.house.boxPlan='nest';v.p={...boxAt};useObject(v,'box');
    v.p={x:215,y:202};prepareUntil(v,()=>v.life.phase==='inBox'&&v.life.time>1);
   }
   if(id==='move'){v.p={x:94,y:269};v.cat={x:unpackBoxes[2],y:boxFloor}}
   if(id==='bed'){v.p={...fixtures.seat};v.cat={x:v.p.x+59,y:v.p.y-3}}
   if(id==='sofa')v.cat={x:147,y:163};
   if(id==='wand'){v.scene='toy';v.sleepy=false;moveGrip(v,75,267)}
   offerMole(v,id+'Mole',0);
  });
 }
 for(const [id,label] of [['swing','先取りと猫の空振り'],['chase','下僕の手を追いかける'],['double','２連敗から両手で勝負'],['miss','猫の空振りと再挑戦'],['slow','ゆっくり'],['normal','ふつう'],['fast','すばやい']]){
  add('mole-'+id,label,id==='miss'?'最初の空振りのあとに中央をタップ。':'中央に注目。前足が届く前にタップ！',v=>{
   beginPet(v,'quiet');enterMatch(v);
   const speed=['slow','normal','fast'].indexOf(id),a=v.match=newMole(Math.max(0,speed),'finish');
   if(id==='double')a.me=a.streak=2;
   nextMole(a,'mouse',()=>.1);
   Object.assign(a.mole,{fumble:id==='miss',chase:id==='chase',delay:moleRanges[a.speed][1]});
   if(id==='swing'||id==='chase'){matchPhase(a,'pop');a.t=.72;hitMole(a,1)}
  });
 }
 for(const [kind,title,hint] of [
  ['play','下僕、そこ！','速さを選んで３点先取の対戦。猫の視線がヒント。'],
  ['cat-early','猫のフライング','押さずに待つと、猫が先にバシッ！　得点は変わらず仕切り直します。'],
  ['cat-inquiry','猫のフライングと審議','押さずに見てみよう。猫がお手つきしたのに、判定は……？'],
  ['early','フライングでお手つき','「まだ待って！」の間に、どの穴でも下のボタンでも押してみよう。猫に１点。待てば通常どおり対戦できます。'],
  ['mouse','ネズミを先取り','ネズミが出たら中央をタップ。'],
  ['paw','予約した穴の前足','左の前足を叩くと、猫に２点。'],
  ['tie','同時にタッチ','同時に叩いたら猫の１点です。'],
  ['block','両前足で穴を塞ぐ','左右は猫の前足。真ん中のネズミを狙おう。'],
  ['carry','ネズミを持ち去る','先に捕まえた猫がくわえていきます。'],
  ['pin','下僕の手を押さえる','早く手を出しすぎました。猫の１点です。'],
  ['wait','前足が引くまで待つ','「いま！」が出てから中央をタップ。'],
  ['echo','残像！　前足のあとにネズミ','中央の前足は見送って、同じ穴にネズミが出たらタップ。'],
  ['face','穴から猫の顔','猫の顔が出たら何もせずに見送ろう。'],
  ['review','猫による審議','２対２でネズミを先取。猫が判定を始めます。'],
  ['objection','異議あり！','５秒以内に異議を申し立ててみよう。']
 ])add('mole-'+kind,title,hint,v=>{
  beginPet(v,'quiet');enterMatch(v);
  const review=kind==='review'||kind==='objection';
  if(kind==='play'){v.match=newMole();return}
  const a=v.match=newMole(0,review?'review':'finish');
  nextMole(a,kind==='echo'?'echo':kind==='wait'?'pin':moleKinds.includes(kind)?kind:'mouse',()=>.1);
  a.mole.chase=a.mole.fumble=false;
  if(kind==='cat-early')a.mole.falseStart='plain';
  if(kind==='cat-inquiry')a.mole.falseStart='inquiry';
  if(kind==='early')a.wait=2;
  if(!review&&!['tie','carry','pin'].includes(kind))return;
  matchPhase(a,'pop');
  if(kind==='carry'){tickMatch(v,moleLimit(a));return}
  if(kind==='tie')a.t=moleLimit(a);
  if(review)a.me=a.cat=2;
  hitMole(a,a.mole.target);
  if(kind==='objection')tickMatch(v,2.61);
 });
 add('mole-occupy','盤面を占拠！','１対１から、台の上でお昼寝。穴が全部ふさがって勝負の行方は……？',v=>{
  beginPet(v,'quiet');enterMatch(v);
  const a=v.match=newMole(1,'finish');
  a.me=a.cat=1;occupyBoard(v);
 });
 add('mole-burst','本気の先取り','「ふつう」の速さで、中央にネズミが出ます。先にタップできるかな？　猫が勝つとくわえて去ります。',v=>{
  beginPet(v,'quiet');enterMatch(v);
  const a=v.match=newMole(1,'finish');
  nextMole(a,'burst',()=>.1);
 });
 add('mole-sulk','負けて、ぷいっ！','下僕が３点目を先取。猫の表情としっぽに注目。',v=>{
  beginPet(v,'quiet');enterMatch(v);
  const a=v.match=newMole();
  a.me=2;a.cat=1;
  nextMole(a,'mouse',()=>.5);matchPhase(a,'pop');a.t=.62;
  hitMole(a,a.mole.target,()=>.5);
 });
 group='ごはん';
 add('pour','器にごはんを出す','ご飯を注ぐところから、押印とカリカリの音まで。',v=>checkMeal(v,'pour'));
 add('top-up','残っているのに足す','まだ半分ほど残っています。「器に足す」か、器をタップ。戻ると食事の続きです。',v=>{
  checkMeal(v,'top-up');v.scene='food';
 });
 add('seconds','完食したのにもう一杯','「ごはん追加」で器に近づいて、もう一度入れてみよう。スタンプは１日１回です。',v=>{
  checkMeal(v,'stayed');prepareUntil(v,()=>v.meal==='done');v.diary.stamp=null;
  v.diary.discovery=null;v.life.pause=30;
 });
 add('avert','そばにいて、でも見ないで','食事が止まったら「目をそらす」を押す。',v=>checkMeal(v,'avert'));
 for(const [id,name] of [['early','呼ばれる前に戻る'],['called','呼ばれてから戻る'],['selfReturn','猫だけで器へ戻る'],['stayed','そばで完食を見届ける'],['alone','離れて完食を見届ける']]){
  add('meal-'+id,name,records[id],v=>checkMeal(v,id),'',id);
 }
 group='夜と翌朝';
 add('dusk','おやすみから翌朝へ','フクロウ、暗転、朝のジングルと鳥の声。',v=>beginFlow(v,'dusk'));
 add('dawn','朝の始まり','朝のジングル、鳥の声と明るくなる部屋。',v=>beginFlow(v,'dawn'));
 for(const id of outcomes)add('morning-'+id,'前日・'+({early:'先に戻った',called:'呼ばれて戻った',stayed:'そばにいた',selfReturn:'猫だけ戻った'})[id],'２日目の朝、食事前のしぐさ。',null,id);
 group='季節の家電';
 for(const id of ['wakeHeat','heater','heaterTop','fanOff']){
  add('season-'+id,endings[id],'家電のスイッチが入ったら、猫の様子を見てみよう。',v=>{
   const summer=id==='fanOff';
   chooseStart(v,summer?'2026-07-11':'2026-12-12');
   const a=seasonalState(v);
   v.cat={x:60,y:277};v.p={x:117,y:291};v.greeting=20;
   a.woke=id==='wakeHeat';
   switchSeason(v,id==='heaterTop'?0:.7);
  },'',id);
 }
 group='猫の体調と通院';
 for(const [id,label,hint] of [
  ['check','初めての健診','隠れた子を探して、キャリーに誘ってみよう。'],
  ['vaccine','予防接種','先生にお願いし、そばで声をかけます。'],
  ['watch','いつもと違う朝','家で様子を見たあと、病院で相談できます。'],
  ['again','２度目の通院','前回の経験でキャリーへの反応が変わります。'],
  ['floor','薬を飲んだふり','床を確かめます。服薬は後回しにもできます。']
 ])add('clinic-'+id,label,hint,v=>{if(!clinicTrial(v,id))throw Error(id)});
 group='家計・仕事・SNS・NYASA';
 addEconomyChecks(add);
 group='営業部の仕事・査定・転勤';
 if(typeof addSalesChecks==='function')addSalesChecks(add);
 add('award-cat',endings.awardCat,'表彰の翌朝。賞状をそっと床に置いてみると……。',v=>{
  v.p={...desk};awardCatMorning(v);
 },'','awardCat');
 add('award-box',endings.awardBox,'営業部特別賞の盾をもらったよ。箱を開けたら……。',v=>{
  v.p={...desk};awardCatMorning(v,'shield');
 },'','awardBox');
}
registerChecks();

// Only allow known event IDs, never a serialized home or an arbitrary action.
// Preview only. This choice never edits the cat in the saved home.
let previewCoat='';
function previewId(){
 return previewCoat||normal?.coatId||s.coatId||defaultCoat;
}
function coatSelector(){
 return '<label class="coatPreview">柄<select id="checkCoat" aria-label="検証用の猫の柄">'+
 Object.entries(catCoats).map(([id,c])=>'<option value="'+id+'">'+esc(c.label)+'</option>').join('')+'</select></label>';
}
function bindCoatSelector(event){
 const chooser=$('checkCoat');
 chooser.value=previewId();
 chooser.onchange=()=>{
  if(knownCoat(chooser.value))previewCoat=chooser.value;
  if(event&&$('checkUrl'))$('checkUrl').value=checkUrl(event);
 };
}
// Keep the selected event's index, not a page number. The page size can
// change on rotation, and 「次へ」 traverses every match across page breaks.
let currentCheck=null,checkQuery='',checkGroup='',checkIndex=0,checkShown=checks;
function normalizeCheck(text){
 return text.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96))
  .replace(/毛[づず]くろい|けずくろい/g,'けづくろい').replace(/ご飯/g,'ごはん')
  .replace(/ぜろ/g,'0').replace(/探索/g,'捜索').replace(/爪とぎ/g,'つめとぎ').replace(/抱っこ/g,'だっこ').replace(/猫/g,'ねこ');
}
function matchingChecks(){
 const words=normalizeCheck(checkQuery).split(/\s+/).filter(Boolean);
 return checks.filter(c=>{
  if(checkGroup&&c.group!==checkGroup)return false;
  const text=normalizeCheck([c.name,c.id,c.group,c.hint,c.entry?'あるある図鑑 登録':'',endings[c.entry]].join(' '));
  return words.every(w=>text.includes(w));
 });
}
function renderCheckList(turn=0){
 const list=$('checkList');
 const size=Math.max(1,Math.min(5,Math.floor((list.clientHeight||350)/66)));
 const last=Math.max(0,Math.ceil(checkShown.length/size)-1);
 const first=size*Math.max(0,Math.min(last,Math.floor(checkIndex/size)+turn));
 if(turn)checkIndex=first;
 const page=checkShown.slice(first,first+size);
 $('checkRange').textContent=page.length?(first+1)+'〜'+(first+page.length)+' / ':'';
 $('checkCount').textContent=checkShown.length+'件';
 $('checkPrev').disabled=!first;
 $('checkNext').disabled=first+size>=checkShown.length;
 list.style.gridTemplateRows='repeat('+(page.length?size:1)+',minmax(0,1fr))';
 list.innerHTML=page.map(c=>'<div class="checkChoice">'+
  btn('jump-'+c.id,'<span><small>'+esc(c.group)+'</small>'+esc(c.name)+'</span>','startCheck')+
  '<button data-act="info-'+c.id+'" aria-label="'+esc(c.name)+'の詳細とリンク">詳細</button></div>').join('')||
  '<div class="checkEmpty">該当するイベントがありません。'+btn('check-clear','絞り込みを解除')+'</div>';
}
window.addEventListener('resize',()=>{if(menu==='checks'&&popup.open)renderCheckList()});
function checkMenu(message=''){
 syncCheckLink('#events');
 display('checks','<section class="checkMenu"><div class="checkHeading"><h2 tabindex="-1">イベント確認</h2>'+
 btn('back',trial?'再開':'戻る')+'</div>'+
 '<div class="checkFilter"><input id="checkQuery" type="search" aria-label="イベントを検索" placeholder="名前・図鑑で検索" maxlength="64">'+
 '<select id="checkGroup" aria-label="種類"><option value="">すべての分類</option>'+
 [...new Set(checks.map(c=>c.group))].map(g=>'<option>'+g+'</option>').join('')+
 '</select></div>'+(message?'<small id="checkMessage" role="alert">'+esc(message)+'</small>':'')+
 '<div id="checkList"></div><div class="checkPager"><button id="checkPrev" data-act="check-prev-page">‹ 前へ</button>'+
 '<span role="status"><span id="checkRange"></span><span id="checkCount"></span></span>'+
 '<button id="checkNext" data-act="check-next-page">次へ ›</button></div>'+
 '<div class="checkFoot">'+coatSelector()+(trial?btn('check-exit','お試しを終了'):'<small>試遊中のみ反映</small>')+'</div></section>');
 bindCoatSelector();
 const filter=$('checkGroup'),query=$('checkQuery');
 filter.value=checkGroup;query.value=checkQuery;
 filter.onchange=query.oninput=()=>{
  $('checkMessage')?.remove?.();
  checkQuery=query.value;checkGroup=filter.value;checkIndex=0;
  checkShown=matchingChecks();renderCheckList();
 };
 checkShown=matchingChecks();
 renderCheckList();
 popup.querySelector?.('h2')?.focus({preventScroll:true});
}
function checkUrl(c){
 return location.origin+location.pathname+'?v=@VER@'+(previewCoat?'&coat='+previewCoat:'')+'#event='+c.id;
}
let racePreview='',previewDelay;
function checkInfo(c){
 checkIndex=Math.max(0,checkShown.indexOf(c));
 syncCheckLink('#event='+c.id);
 const web=/^https?:$/.test(location.protocol);
 display('checkInfo','<section class="checkDetail"><div class="checkIntro"><h3>'+c.group+'</h3>'+
  heading(c.name)+'<p>'+c.hint+'</p>'+
  (c.entry?'<small>図鑑　「'+endings[c.entry]+'」</small>':'')+'</div>'+
  coatSelector()+'<div class="checkControls">'+
 (c.id==='night'?btn('check-race-track','曲　'+(racePreview||'ランダム')+'　⇄')+
  btn('check-race-delay','号砲から曲まで　'+raceLabels[previewDelay??raceTiming()]+'　⇄')+btn('check-bake','ホットケーキを焼くところから','mint'):'')+
 (currentCheck===c&&trial?btn('check-result','判定を見る','mint'):'')+
  btn('jump-'+c.id,'確認を始める','sun')+(c.base?btn('manual-'+c.id,'個別検証の条件から試す'):'')+'</div>'+
  '<div class="checkShare"><small role="status" id="copyReport">試遊の記録は終了時に消えます。</small>'+
  (web?'<input readonly id="checkUrl" aria-label="このイベントのリンク" value="'+esc(checkUrl(c))+'">'+btn('copy-'+c.id,'リンクをコピー'):'')+
  '</div><div class="checkBack">'+btn('checks','一覧へ','mint')+btn('back',trial?'元の場面へ':'閉じる','link')+'</div></section>');
 bindCoatSelector(c);
}
async function copyCheck(c){
 const out=$('copyReport'),input=$('checkUrl');
 try{await navigator.clipboard.writeText(checkUrl(c));out.textContent='コピーしました。'}
 catch{input.focus();input.select();out.textContent='選択中のリンクをコピーしてください。'}
}
function openCheckLink(){
 if(!testEdition)return;
 if(typeof salesPlaying!=='undefined'&&salesPlaying)return;
 if(recording||popup.open&&!['title','checks','checkInfo'].includes(menu))return;
 const h=location.hash||'';
 if(h==='#lab'&&menu==='title'){
  history.replaceState(null,'',location.pathname+location.search);
  return lab();
 }
 if(h!=='#events'&&!h.startsWith('#event='))return;
 const requested=/(?:^|[?&])coat=([a-z0-9-]+)(?:&|$)/.exec(location.search||'')?.[1];
 if(knownCoat(requested))previewCoat=requested;
 checkQuery=checkGroup='';checkIndex=0;checkShown=checks;
 const c=checks.find(c=>h==='#event='+c.id);
 if(c)checkInfo(c);
 else checkMenu(h==='#events'?'':'該当するイベントがありません。一覧から選んでください。');
}
function syncCheckLink(hash=''){
 if(location.hash==='#events'||location.hash?.startsWith('#event=')){
  try{history.replaceState(null,'',location.pathname+location.search+hash)}catch{}
 }
}
function nextCheck(){
 const i=checkShown.indexOf(currentCheck);
 return i<0||checkShown.length<2?null:checkShown[(i+1)%checkShown.length];
}
// Keep the initial result readable even after the menu or keyboard fades out.
let heldStamp=null;
function holdingStampResult(){
 return !!heldStamp&&heldStamp===s.diary.stamp;
}
function releaseStampResult(){
 if(!popup.open)heldStamp=null;
}
for(const type of ['pointerdown','click','keydown'])document.addEventListener(type,releaseStampResult,true);
function setCheck(c){
 currentCheck=c;
 if(!c||checkDecision?.home!==s)startDecision();
 heldStamp=c?.id==='stamp-zero'&&s.diary.stamp?.kind==='toy'?s.diary.stamp:null;
 const bar=$('checkBar');bar.hidden=!c;
 if(!c){bar.innerHTML='';syncCheckLink();return}
 syncCheckLink('#event='+c.id);
 bar.innerHTML=btn('info-'+c.id,c.name,'checkName')+btn('check-result','判定')+btn('check-retry','もう一度','mint')+
  (nextCheck()?btn('check-next','次へ'):'<button disabled>次へ</button>')+btn('checks','一覧')+btn('check-exit','終了');
}
// Some scenes roll reactions or start a timer before startTrial takes
// control. Apply the same choices to this isolated state during setup.
const preparingChecks=new WeakSet();
function setupCheck(v,setup){
 preparingChecks.add(v);
 try{setup?.(v)}finally{preparingChecks.delete(v)}
}
function runCheck(c){
 checkIndex=Math.max(0,checkShown.indexOf(c));
 let v;
 try{
  v=checkState(c.base);v.coatId=previewId();setupCheck(v,c.setup);
  if(c.id==='night'){
   if(racePreview)v.kitchen.run.track=racePreview;
   v.kitchen.run.delay=previewDelay??raceTiming();
  }
  if(!valid(v))throw Error('Invalid event state');
 }catch(e){
  console.error(c.id,e);checkMenu('場面を準備できませんでした。別の項目を選んでください。');return;
 }
 startTrial(v,c.id==='card',c);
}
function checkAction(id){
 if(id==='check-race-track'||id==='check-race-delay'){
  if(id==='check-race-track')racePreview=racePreview==='A'?'B':racePreview==='B'?'':'A';
  else previewDelay=((previewDelay??raceTiming())+1)%3;
  checkInfo(checks.find(c=>c.id==='night'));return true;
 }
 if(id==='back'&&['checks','checkInfo'].includes(menu)){
  if(currentCheck)setCheck(currentCheck);else syncCheckLink();
  if(menu==='checks'&&fromTitle&&!trial){activate('lab-events');return true}
  return false;
 }
 if(id!=='checks'&&!/^(check-|jump-|info-|copy-|manual-)/.test(id))return false;
 if(recording){flash('録画を停止してから切り替えてください。');return true}
 unlockScore();
 if(menu==='checks'&&(id==='check-prev-page'||id==='check-next-page')){
  renderCheckList(id==='check-prev-page'?-1:1);return true;
 }
 if(id==='check-result'){decisionPage();return true}
 if(id==='check-bake'){
  const v=checkState();v.coatId=previewId();v.clock=3600;
  enterKitchen(v);startTrial(v,false,checks.find(c=>c.id==='night'));
  return true;
 }
 if(id==='checks')checkMenu();
 else if(id==='check-clear'){checkQuery=checkGroup='';checkIndex=0;checkMenu()}
 else if(id==='check-retry'&&currentCheck){
  const v=JSON.parse(trial);
  if(currentCheck.id==='worm-trap')v.life.alternateKick=Math.random()<.5;
  if(currentCheck.id==='dojo-kick')v.touch.alternateKick=Math.random()<.5;
  if(currentCheck.id==='night'&&v.kitchen.run){
   v.kitchen.run.track=racePreview||(Math.random()<.5?'A':'B');
   v.kitchen.run.delay=previewDelay??raceTiming();
  }
  startTrial(v,cardTrial,currentCheck);
 }
 else if(id==='check-next'&&currentCheck&&nextCheck())runCheck(nextCheck());
 else if(id==='check-exit')endTrial();
 else{
  const c=checks.find(c=>c.id===id.slice(id.indexOf('-')+1));
  if(!c)return true;
  if(id.startsWith('info-'))checkInfo(c);
  if(id.startsWith('copy-'))copyCheck(c);
  if(id.startsWith('jump-'))runCheck(c);
  if(id.startsWith('manual-')&&c.base)activate(c.base);
 }
 return true;
}
