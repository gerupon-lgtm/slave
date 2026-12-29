const unpackBoxes=[96,148,200],boxFloor=177;
// The first stop is reached on foot. Only the time spent at the stop counts.
const roomStories={
 'dish-ask':['ごはんを催促','器のそばで振り返ります。',87,159,3.6,'空の器の前で、こちらを見て鳴いた。'],
 'shoji-poke':['障子に爪先で穴','下僕をちらり。前足を止めた間に「こら！」で先回り。',127,119,6,'障子を爪先でぷすっ。小さな穴から目が合った。'],
 'shoji-head':['障子からこんにちは','小さな穴に鼻を入れて、ずぼっ。破れた障子はタップで補修。',127,119,5,'障子の小さな穴から、顔がまるごと出てきた。'],
 'sofa-tease':['ソファで反応待ち','前足を掛けたところで、声をかけるか、近くまで歩いてみよう。',62,128,5,'こちらを見ながらソファで爪を研いだ。'],
 'tatami-bits':['畳くずを追いかける','爪とぎで飛び出した畳くずを追って、もうひと跳び。',226,185,4,'自分で出した畳くずに飛びついた。'],
 'tatami-edge':['畳の隙間','畳の縁を嗅いで、前足を差し込む。',195,197,4,'畳の隙間を前足で探っていた。'],
 'fusuma':['ふすまを開ける','隙間に前足をかけて、じりじり横へ。',202,119,4,'ふすまを自分で開けてしまった。'],
 'cushion':['座布団を先取り','座ろうとする下僕より先に座布団へ。',198,184,4,'座ろうとした座布団を先に取られた。'],
 'kotatsu':['こたつから足だけ','潜ったあと、暑くなって後ろ足がにょきっ。',149,218,5,'こたつから後ろ足だけ出ていた。'],
 'drift':['フローリングでドリフト','走ってきた勢いで、お尻を振って方向転換。',51,290,3,'フローリングで滑りながら方向転換した。'],
 'cool-floor':['ひんやりした床','昼下がり、お腹をぺたり。',218,182,5,'ひんやりした床にお腹をつけて伸びた。'],
 'rug-hide':['カーペットに潜る','端をめくって、しっぽだけ出して隠れる。',274,242,5,'カーペットの端からしっぽが見えていた。'],
 'rug-skid':['カーペットごと急停止','勢いよく走り込んで、敷物ごとずざざっ。',62,252,3,'急ブレーキでカーペットまでずれた。'],
 'curtain-climb':['カーテン登り','降りられずに鳴いたら、カーテンをタップして助けよう。',241,121,8,'カーテンの上から、おそるおそる降りてきた。'],
 'curtain-hide':['カーテンの裏','しっぽと足が出ているよ。',241,121,5,'カーテンに隠れたつもり。足としっぽが丸見え。'],
 'night-glass':['夜の窓ガラス','窓に映った自分にびっくり。しっぽに注目。',176,121,5,'夜の窓に映った自分に、しっぽが膨らんだ。'],
 'rain-drop':['雨粒ハンター','ガラスを流れる雨粒に前足を伸ばす。',177,121,5,'窓を流れる雨粒を追いかけた。'],
 'window-cat':['窓の向こうの猫','外の猫と、窓越しににらめっこ。',174,121,5,'窓の外の猫としばらく見つめ合った。'],
 'sun-patch':['日向ぼっこ','日の当たる場所が移ると、眠い目を開けてお引っ越し。',124,178,8,'日だまりを追いかけて寝直した。'],
 'veranda':['縁側で日向ぼっこ','庭を眺めて、日差しに合わせて移動する。',128,116,8,'縁側で日の当たる場所を追いかけた。'],
 'hall-run':['廊下の大運動会','長い廊下を走り抜け、部屋でスライディング。',47,290,2,'廊下から全速力で部屋に飛び込んできた。'],
 'stair-hide':['階段の待ち伏せ','階段を上がってきた下僕に、横からぴょん。',237,182,5,'階段の陰から下僕に飛びついた。'],
 'stair-run':['階段の一段飛ばし','子猫は一段ずつ。成猫は一段飛ばしで駆け上がる。',109,248,4,'階段を軽快に駆け上がった。'],
 'balcony-watch':['吹き抜けから監視','手すりの上から、下僕をじっと追う。',151,123,5,'吹き抜けの上からずっと見られていた。'],
 'next-room':['別室からの呼び出し','鳴き声に駆けつけると、何も起きていない。',310,133,5,'別室に呼ばれた。特に用事はなかった。'],
 'new-explore':['新居をそろそろ探索','腰を落として、少しずつ知らない部屋へ。',105,185,5,'新しい部屋を低い姿勢で歩いた。'],
 'new-hide':['家具の裏に隠れる','初めての部屋。しばらくソファの陰から様子を見る。',91,117,6,'引っ越し初日、ソファの陰からこちらを見ていた。'],
 'pillow-nap':['ソファのクッションで昼寝','ソファにぴょん。緑のクッションで丸くなります。',94,116,7,'箱よりもクッションがよかったらしい。ソファですやすや。'],
 'new-pillow':['見慣れたクッション','匂いを確認すると、緊張が解けて丸くなる。',185,237,5,'いつものクッションでやっと眠れた。'],
 'new-boxes':['荷解きの箱をはしご','空になった箱から次の箱へ。',unpackBoxes[0],boxFloor,5,'荷解きするそばから次々と箱に入った。'],
 'new-protest':['空箱を片付けないで','箱を持ち上げた下僕に抗議する。',148,boxFloor,5,'空箱を片付けようとしたら抗議された。'],
 'new-race':['新居に慣れた大運動会','数日後。今度は堂々と新しい部屋を駆け回る。',59,287,5,'引っ越して数日。新居で初めての大運動会。'],
 ...goodsStories
};
const pillowSeat={x:40,y:74};
const pillowStory=m=>m==='pillow-nap'||m==='new-pillow';
const futureHomes=['hall-run','stair-hide','stair-run','balcony-watch','next-room'];
const gardenStories=['shoji-poke','shoji-head','tatami-bits','tatami-edge','fusuma','cushion','kotatsu','veranda'];
const studioStories=['sofa-tease','drift','cool-floor','rug-hide','rug-skid','curtain-climb','curtain-hide'];
const tease=m=>m==='shoji-poke'||m==='sofa-tease';
const outside=m=>m==='hallClosed'||m==='hallAgain';
function storyFits(s,m){
 if(storyHomes[m])return storyHomes[m].includes(homeId(s));
 const garden=s.residence==='garden';
 return garden?!studioStories.includes(m):!gardenStories.includes(m);
}
function roomDaylight(hour){
 return hour>=6&&hour<18;
}
function idleStory(s){
 const h=s.house,hour=s.clock/3600%24,day=roomDaylight(hour);
 const pool=['rain-drop','window-cat',day?'sun-patch':'night-glass'];
 if(s.residence==='garden'){
  pool.push(h.paper?'shoji-head':'shoji-poke','tatami-edge','fusuma','kotatsu');
  if(day)pool.push('veranda');
  if(h.tatamiMarks)pool.push('tatami-bits');
 }else{
  pool.push('sofa-tease','drift','rug-hide','rug-skid','curtain-climb','curtain-hide');
  if(hour>=11&&hour<16)pool.push('cool-floor');
  for(const id of futureHomes)if(storyFits(s,id))pool.push(id);
 }
 if(h.invitation==='wait'&&h.paper!==2&&Math.random()<.45)return s.residence==='garden'?(h.paper?'shoji-head':'shoji-poke'):'sofa-tease';
 if(h.sofaPillow)pool.push('pillow-nap');
 const choices=pool.filter(m=>m!==h.lastStory&&!(tease(m)&&h.invitation==='play')&&!(m==='shoji-head'&&h.paper===2));
 if(h.invitation==='play')delete h.invitation;
 return choices[Math.floor(Math.random()*choices.length)];
}
function startStory(s,m){
 if(s.living)s.living.lured=false;
 const l=s.life;
 l.round++;l.previous='floor';s.house.lastStory=m;
 roomPhase(l,m);
}
function roomWindow(s){
 const {window,tower}=layoutFor(s);
 return displayedGoods(s).tower?{...window,right:Math.min(window.right,tower-34)}:window;
}
const curtainCatch={x:215,y:135};
function curtainX(s){
 const room=layoutFor(s);
 return displayedGoods(s).tower||['loft','house'].includes(homeId(s))?Math.min(161,room.window.right-27):room.curtain;
}
function rescuePoint(s){return {x:curtainX(s)-26,y:curtainCatch.y}}
function storyLift(s){
 const {phase:m,time:t}=s.life;
 if(m==='balcony-watch')return (s.cat.y-layoutFor(s).rail.y)*(smooth(t,0,.5)-smooth(t,4.5,5));
 if(m==='stair-run'){
  const step=ageOf(s)==='kitten'?.25:.5;
  return t<step||t>=3?0:8*Math.abs(Math.sin(Math.PI*t/step))*(1-smooth(t,1.5,2));
 }
 if(m==='stair-hide')return 19*Math.sin(Math.PI*smooth(t,2.2,2.67));
 if(m==='cushion')return 19*Math.sin(Math.PI*smooth(t,.35,.7));
 if(m==='sideJump')return 35*Math.sin(Math.PI*clamp((t-.33)/.63,0,1));
 if(m==='window-cat'||m==='night-glass')return 14*Math.sin(Math.PI*smooth(t,1.35,1.94));
 if(m==='new-boxes'&&t>1.6&&t<3.7)return 37*Math.sin(Math.PI*clamp((t%1.6)/.47,0,1));
 return 0;
}
function sunStride(s){
 const items=displayedGoods(s);
 if(s.life.phase==='veranda')return items.tower?18:27;
 return items.toy?20:48;
}
const storyHomes={'stair-run':['house'],'stair-hide':['house'],'balcony-watch':['loft'],'hall-run':['one','two','house'],'next-room':['two','one','house']};
function fusumaShift(t){return 38*smooth(t,.8,3.6)}
function teaseAt(s){return s.house.invitation==='wait'?3.6:2.35}
// Both the brush sound and the paws start on contact, after the glance.
function sofaStrokeTime(s){
 return Math.max(0,Math.min(5*scratchBeat,s.life.time-teaseAt(s)));
}
function canWarn(s){
 if(s.quiz||s.intro||s.chore||s.scent||s.action||!freeRoom(s))return false;
 const {phase:m,time:t}=s.life;
 return m==='scratch'||m==='tatamiScratch'||t>0&&(m==='sofa-tease'||m==='shoji-poke'&&t<teaseAt(s));
}
function stopTease(s,how){
 if(!tease(s.life.phase)||s.life.time>=teaseAt(s))return false;
 s.house.invitation=how;restCat(s,2);
 if(how==='wait')roomPhase(s.life,'lookBack');
 return true;
}
function storyTick(s,dt){
 const l=s.life,m=l.phase,c=s.cat,h=s.house;
 let [,,x,y,end,line]=roomStories[m];
 if(m==='dish-ask'&&l.i2Quiet)line='器の前で、こちらを何度も見ていた。';
 if(m==='dish-ask'&&l.i2Shy){x=105;y=191;line='器から少し離れたところで、ちらちらこちらを見ていた。'}
 const layout=layoutFor(s);
 if(m==='balcony-watch')x=194;
 if(m==='curtain-climb'||m==='curtain-hide')x=curtainX(s);
 if(m==='stair-run'||m==='stair-hide')({x,y}=layout.stairs[0]);
 if(m==='inspection'){
  const spot=inspectionSpot(s);x=spot.x-30*lifeSize(s)-17;y=spot.y+6;
 }else if(goodsEvents[m]?.slot==='tower')x=layout.tower;
 // Approach the paper/window within reach before starting the gesture.
 if(pillowStory(m)&&h.sofaPillow){x=94;y=116}
 if(m==='shoji-poke'||m==='shoji-head'){
  x=100+25*lifeSize(s);y=72+46*lifeSize(s);
 }else if(m==='rain-drop'){
  x=Math.min(158,layout.window.right-17)+23*lifeSize(s);y=layout.window.sill-4+43*lifeSize(s);
 }else if(m==='fusuma')x=188+25*lifeSize(s);
 const go=(x,y,speed)=>{
  if(Math.abs(c.x-x)>1)l.right=c.x<x;
  return walk(c,{x,y},speed,dt);
 };
 if(m==='mat-first'&&!s.target)walk(s.p,{x:252,y:276},68,dt);
 if(!l.time&&pillowStory(m)&&h.sofaPillow&&dist(c,{x,y})>0){go(x,y,120);return}
 if(!l.time&&!go(x,y,m==='mat-first'?189:120))return;
 const t=l.time+=dt;
 if(pillowStory(m)&&h.sofaPillow){
  // Feet and touch target follow the same arc in both directions.
  const u=clamp(t/.52,0,1)-clamp((t-end+.52)/.52,0,1);
  l.right=t>end-.52;
  c.x=x+(pillowSeat.x-x)*u;
  c.y=y+(pillowSeat.y-y)*u-20*Math.sin(Math.PI*u);
 }
 if(m==='dish-ask'&&l.i2Shy&&t>2.85)go(81,204,46);
 if(goodsEvents[m])goodsTick(s,m,t,dt,go);
 if(tease(m)){
  const at=teaseAt(s);
  if(m==='sofa-tease')l.right=false;
  if(t<at&&s.target&&dist(s.p,c)<74){stopTease(s,'wait');return}
  if(t>=at&&t-dt<at){
   if(m==='shoji-poke')h.paper=1;else if(clawSnags(s))h.sofaThreads=true;
   note(s,line);
  }
 }
 if(m==='shoji-head'&&t>=2.25&&t-dt<2.25){h.paper=2;note(s,line)}
 if(m==='fusuma')go(x-fusumaShift(t),y,100);
 if(m==='tatami-bits'&&t>1)go(128,181,150);
 if(m==='rug-hide'&&t>.5&&t<1.5)go(237,242,64);
 if(m==='rug-hide'&&t>4)go(x,y,67);
 if(m==='rug-skid')go(t<.68?188:216,y,t<.68?220:80);
 if(m==='drift'){
  if(t<.78)go(219,290,224);
  else if(t<1.54)go(265,246,94);
  else go(132,185,191);
 }
 if(m==='sun-patch'||m==='veranda')go(x+Math.min(2,Math.floor(t/2.7))*sunStride(s),y,78);
 if(m==='new-explore')go(x+Math.floor(t/1.25)*34,y,52);
 if(m==='new-race')go(...[[289,285],[267,137],[79,188],[59,287]][Math.min(3,Math.floor(t/1.24))],228);
 if(m==='new-boxes')go(unpackBoxes[Math.min(2,Math.floor(t/1.6))],y,155);
 if(m==='stair-run'){
  const step=ageOf(s)==='kitten'?1:2;
  const n=t<3?Math.min(6,Math.floor(t/(.25*step))*step):Math.max(0,6-2*Math.ceil((t-3)/.28));
  const tread=layout.stairs[n];
  go(tread.x,tread.y,129);
 }
 if(m==='stair-hide'||m==='next-room'||m==='new-protest'){
  const goal=m==='stair-hide'?{x:151,y:164}:m==='next-room'?{x:252,y:152}:{x:196,y:184};
  if(!s.target)walk(s.p,goal,64,dt);
  if(m==='stair-hide'&&t>2.2)go(166,159,148);
 }
 if(m==='cushion'&&t>.35)go(145,202,206);
 if(m==='curtain-climb'){
  if(t>=1.8&&t-dt<1.8)livingBreak(s,'curtain');
  if(h.helping){
   if(t-dt<6.85){
    if(dist(s.p,rescuePoint(s))<3)l.time=6.85;
    else if(s.target&&dist(s.target,rescuePoint(s))<1)l.time=Math.min(6.7,t);
    else delete h.helping;
   }else if(dist(s.p,rescuePoint(s))>5)delete h.helping;
  }
  // Keep hit testing at the visible height even on a last-second rescue.
  c.y=y-64*(smooth(l.time,.1,1.85)-smooth(l.time,6.85,7.96));
 }
 if(t<end||m==='sofa-tease'&&t<teaseAt(s)+1.95)return;
 if(m==='curtain-climb'&&h.helping){
  delete h.helping;note(s,diaryLines.room.rescue);restCat(s,3);return;
 }
 if(tease(m))h.invitation='watch';else note(s,line);
 if(m==='inspection'&&activeParcel(s)?.story){
  const p=activeParcel(s);p.checked=true;
  startStory(s,p.story);return;
 }
 if(goodsEvents[m])finishDelivery(s,m);
 if(m==='new-boxes'&&!s.target&&offerMole(s,'moveMole'))return;
 if(m==='hall-run'){roomPhase(l,'floorRun');l.right=true}
 else restCat(s,3);
}

const hallArrival=.6,hallReturn=hallArrival+6;
function canCloseHall(l){
 return l.phase==='inHall'&&l.time>=hallArrival&&l.time<hallReturn||
        l.phase==='hallAgain'&&l.time<3.1;
}
function doorControl(s){
 const m=s.life.phase;
 if(m==='hallClosed')return s.life.time>=.45?'扉を開け直す':'';
 if(m==='inHall'||m==='hallAgain')return '扉を閉める';
 return m==='doorWait'&&s.house.door==='shut'?'扉を開ける':'';
}
function storyControl(s){
 const {phase:m,time:t}=s.life;
 if(m==='watchFeet')return '音の方へ';
 if(outside(m)||m==='inHall')return doorControl(s);
 if(m==='curtain-climb'&&t>1.8&&t<6.85&&!s.house.helping)return '猫を下ろす';
 if(s.house.paper&&s.residence==='garden'&&ownerRoom(s)&&!s.chore&&!s.action&&!inLap(s)&&m==='rest')return '障子を補修';
 return '';
}
function storyAction(s){
 const label=storyControl(s);
 if(!label)return;
 if(s.life.phase==='watchFeet')return findScratch(s);
 if(s.life.phase==='curtain-climb'){
  s.house.helping=true;s.target=rescuePoint(s);
 }else if(s.life.phase==='rest'){
  delete s.house.paper;note(s,diaryLines.room.patch);
  if(mealInProgress(s))mealReply(s,'paper');else startStory(s,'shoji-poke');
 }else inspect(s,'door');
}
function storyCaption(s){
 const {phase:m,time:t}=s.life;
 if(outside(m))return m==='hallAgain'?(t<3.1?'下僕「……入らないの？」':'やっと帰ってきた。'):t<.45?'ぱたん。':'にゃあ〜！　扉の向こうから声がする。';
 if(m==='curtain-climb'&&s.house.helping)return '下僕「はい、つかまって。」';
 if(m==='inHall'&&canCloseHall(s.life))return '廊下へ出た。扉を閉めてみる？';
 if(!Object.hasOwn(roomStories,m))return '';
 if(!t)return 'とことこ。';
 if(pillowStory(m)&&s.house.sofaPillow){
  if(t<.52||t>roomStories[m][4]-.52)return 'ぴょんっ。';
  if(t<1.5)return 'すん、すん……。';
  return m==='new-pillow'?'いつもの匂い。……すやすや。':'下僕「やっと使ってくれた……！」';
 }
 if(goodsEvents[m])return goodsCaption(s);
 if(tease(m))return t<teaseAt(s)?'ちらっ。前足が止まった。':m==='shoji-poke'?'ぷすっ。……目が合った。':'バリバリッ！';
 if(m==='curtain-climb')return t<1.8?'よじよじ。':t<6.85?'降りられないみたい。':'すとん。';
 if(m==='shoji-head')return t<2.25?'すんすん……。':'びりっ。こんにちは。';
 return roomStories[m][0];
}
