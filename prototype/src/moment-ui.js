const extraTrials={
 lapTest:'膝でうとうと',topLap:'最高位の下僕',rollOver:'へそ天で再会',lightKnees:'降りたあと',
 trayMess:'砂をかけて猛ダッシュ',trayClean:'こぼさない子',stepSand:'足の裏に一粒',vacuumTest:'砂を踏む前に',
 leftPaw:'関所・左から',rightPaw:'関所・右から',tailTest:'しっぽが見えてる',scratchTest:'バリバリ…',
 hugRound:'逃げる先へ回り込む',againTest:'延長戦',topBite:'最高位でガブッ',waterTest:'水を替える'
};
function extraState(id){
 const v=fresh(s.name),h=v.house,l=v.life;
 v.p={x:234,y:212};v.cat={x:134,y:206};
 l.birdIn=-1;l.pause=25;
 if(id==='topLap'||id==='topBite')seedPrints(v,260);
 if(['lapTest','topLap','rollOver','lightKnees'].includes(id)){
  v.p={...fixtures.seat};v.cat={x:v.p.x+7,y:v.p.y-8};roomPhase(l,'onLap');
  if(id==='rollOver'||id==='lightKnees')lapReturn(v,3600,id==='rollOver'?.5:.1);
 }else if(id==='topBite')beginPet(v,'bite');
 else if(id==='trayMess'||id==='trayClean'){
  h.trayRoute='dash';h.scatter=id==='trayMess';h.highSeat=h.scatter;h.afterSniff=false;h.traySniffed=true;goToFixture(v,'tray');
 }else if(id==='stepSand'||id==='vacuumTest'){
  h.tray=true;v.diary.jobs.push('1tray');h.sand=grains.map(pt=>({...pt}));
  if(id==='stepSand')move(v,275,278);else beginVacuum(v);
 }else if(['leftPaw','rightPaw'].includes(id)){
  l.right=id==='leftPaw';v.cat={x:v.p.x+(l.right?-39:39),y:v.p.y-1};v.p.y-=32;
  h.blockedOnce=true;move(v,234,284);h.hook=true;
 }else if(id==='tailTest'||id==='scratchTest')startHide(v,id==='tailTest');
 else if(id==='hugRound'){beginPet(v,'quiet');beginHug(v,'duck')}
 else if(id==='againTest')h.encore=true;
 else if(id==='waterTest')goToFixture(v,'water');
 return v;
}
function extraTrial(id){
 startTrial(extraState(id));
 if(id==='againTest')flash('遊びを終えたところ。少し歩いてみよう。',3);
}
function momentCaption(msg){
 const m=s.life.phase,h=s.house;
 if(m==='rest'&&s.action==='water')return '水を替えに向かっています。';
 if(m==='rest'&&s.action==='tray')return 'トイレ掃除に向かっています。';
 if(s.life.napReply){
  const {kind,t}=s.life.napReply;
  if(t<.65)return s.name+'……？';
  if(kind==='tail')return t<napHit?'……。':'しっぽ、バタン！';
  if(kind==='ear')return 'お耳だけ、ぴくっ。';
  if(kind==='blink')return t<2.95?'眠そうに、ぱちり。ぱちり。':t<4.3?'にゃあ……声は出ていない。':'また、すやすや。';
  return 'すぅ……すぅ……。';
 }
 const story=storyCaption(s);
 if(story)return story;
 if(m==='floorRun')return 'だだだだっ！';
 if(m==='floorSlide')return s.life.time<1?'ずざざざーっ！':'……。';
 if(m==='tatamiTest')return 'すんすん。ちょい、ちょい。';
 if(m==='tatamiScratch')return 'バリバリバリッ！　そこは畳！';
 if(m==='tatamiLook')return '……なに？';
 if(cleanTrayView(s))return '砂をきれいにならした。';
 if(s.chore==='scoop')return h.bits?'黄色い柄を動かすか、固まりをタップ。\n残り '+[1,2,4].filter(i=>h.bits&i).length+' か所':'左右になぞって砂をならそう。';
 if(s.chore==='mop')return '柄を動かして、白い足跡を拭こう。\nあと '+s.kitchen.prints.length+' か所';
 if(toolTrials.has(s))return '掃除機が近づいてきた。\n猫の様子を見てみよう。';
 if(s.chore==='vacuum'&&h.dodge?.reaction){
  return h.dodge.reaction==='block'?'通せんぼ！　少し待つか、横から回ろう。':'ヘッドを狙ってる……ちょいっ！';
 }
 if(s.chore==='vacuum')return '柄を動かして、ヘッドで砂を吸おう。\nあと'+h.sand.length+'粒';
 if(showClue(s))return 'ソファに爪の跡。\n……でも、現場は見ていない。';
 if(m==='wormTrap'){
  const t=s.life.time;
  return t<trapGrab?'そっ……':t<trapKick?'がしっ！':t<trapBite?'ケリケリケリッ！':t<trapRelease?'ガブッ！':'下僕「痛っ……」';
 }
 if(m==='wormRoll')return s.life.time<.7?'ころん。':'ごろん……ごろん……。';
 if(m==='toScratchBowl')return s.life.bowlVisit?'てくてく……。':'バリバリボウルへ、まっしぐら。';
 if(m==='bowlScratch')return s.life.time>=3.5||scratchStroke(s.life.time)<0?'ふぅ。':'バリッ、バリッ、バリッ！';
 if(m==='bowlSleep'&&s.life.time>1.5)return 'すぅ……。タップでそっと近づく。';
 if(m==='bowlSleep'){
  if(s.life.time<1.2)return 'くるり。';
  return s.life.bowlVisit==='nap'?'すぅ……すぅ……。':'下僕「そこで寝るの？」';
 }
 if(m==='leaveBowl')return 'すたすた。';
 if(m==='toGroom')return '何事もなかったように……';
 if(m==='relief'){
  const t=s.life.time;
  if(t<1)return 'ザッ、ザッ。';
  if(t<settleAt)return 'くるり。';
  if(t<turnBack)return '……。';
  if(t<inspectAt)return 'ちらっ。';
  return t<sniffStop?'すん、すん。':t<sniffStop+flehmenBeat.open?'……。':'下僕「自分のだよ？」';
 }
 if(m==='digging'&&!h.scatter)return s.life.time<lookAtSand?'さっ、さっ。':s.life.time<lookUntil?'……ん？':'そっ、そっ。';
 if(m==='watchFeet')return settings.captions===false?'……。':
  ['遠くで何かを引っかく音。','少し大きくなった。','すぐそばで聞こえる！'][scratchCue(s).level]+'\n音の方へ歩いてみよう。';
 if(m==='sideJump'&&h.invited)return s.life.time<1.05?'行く手に、ぴょんっ！':'下僕「えっ、まだ遊ぶの？」';
 if(m==='reinvite')return '下僕「よし、そろそろおしまい。」';
 if(m==='bellyUp'&&s.life.time<1.42)return 'もぞもぞ……ころん。';
 if(m==='onLap'&&s.life.time<1.16)return '膝の上で、くるっと。';
 if(m==='circle'||m==='breakAway')return detourLine(s.name,s.life);
 if(roomDirty(s.kitchen)&&m==='rest'&&ownerRoom(s))return '白い足跡……。跡をタップして床拭き。';
 return ({trackHome:'歩くたびに、白い肉球がぽん、ぽん。',sitDown:'ちょっと、ひと休み。',lapHop:'よいしょ。',onLap:s.name+'が ねている。',bellyUp:'おなかを見せて、ぐっすり。',
  toTray:'そわそわ……',digging:s.life.time<lookAtSand?'ザッ、ザッ、ザッ。':s.life.time<lookUntil?'……ん？':'ザザザザザッ！',dashOut:'下僕「さっき掃除したところ……」',
  grit:'ザリッ！　下僕は猫砂を踏んだ！',underSofa:'……。',chaseStart:'トットットッ。',playTag:'タタタッ！',
  tagTurn:'ちらっ。',checkpoint:'ちょいっ。',scratch:s.life.time<1.45?'バリバリ、バリバリ……':'下僕「あっ、そこで研いでる！」',
  sideJump:'ぴょいっ！'})[m]||msg;
}
function biteThought(lv){
 return lv===9?'ありがとうございます':lv>=7?'今日も元気でよろしい':lv>=5?'今日は機嫌が悪いのかな':lv>=2?'もう、しょうがないなぁ':'痛っ！　なんで！？';
}
function roundHug(){
 if(s.scene!=='hug'||s.diary.hug?.result!=='duck'||s.diary.hug.t<.8)return;
 leaveScene();startDetour(s);save();
}
let riseIntent=null;
function askToRise(intent){
 if(popup.open||!inLap(s))return;
 riseIntent=intent;
 const no=progress(s.diary).level===titles.length;
 const choice=(id,label,initial)=>btn(id,(initial?'▶　':'')+label,'mint');
 display('rise',heading(esc(s.name)+'が ねている。')+'<p>ほんとうに たちあがりますか？</p>'+
  row(choice('riseYes','はい',!no),choice('riseNo','いいえ',no)));
 popup.querySelector?.('[data-act='+(no?'riseNo':'riseYes')+']')?.focus({preventScroll:true});
}
function answerRise(yes){
 if(menu!=='rise')return;
 const intent=riseIntent;riseIntent=null;close();
 if(!yes){flash('下僕「足の感覚がない。」',2.5);return}
 wake(s);note(s,diaryLines.rest.rise);
 if(typeof intent==='string'&&intent!=='standUp')activate(intent);
 if(intent&&typeof intent==='object')move(s,intent.x,intent.y);
 save();
}
// A tap only starts the walk. Keep feedback in the day's UI, separate from
// the actual water/tray credits, and drop a stale notice as soon as we retry.
function syncCareWalk(){
 const feed=roomFeed(),before=feed.careWalk;
 const next=s.action==='water'||s.action==='tray'?s.action:undefined;
 if(before===next)return;
 feed.careWalk=next;
 if(next&&feed.carePaused)delete feed.carePaused[next];
 if(!before||s.house[before]||before==='tray'&&s.chore==='scoop')return;
 const paused=feed.carePaused??={};
 const interruption=paused[before]={};
 if(workDesk(s))return; // The start-of-shift greeting already mentions it.
 const name=before==='water'?'水替え':'トイレ掃除';
 announceRoom(name+'はまだです。\n「お世話」から再開できます。',3,()=>paused[before]===interruption&&!s.house[before]);
}
function momentAction(id){
 if(Object.hasOwn(extraTrials,id)){extraTrial(id);return true}
 if(id==='riseYes'||id==='riseNo'){answerRise(id==='riseYes');return true}
 if(id==='round'){roundHug();return true}
 if(id==='captions'){
  settings.captions=settings.captions===false;
  try{gameStorage().setItem(config,JSON.stringify(settings))}catch{}
  settingsPage(prefSection);return true;
 }
 // Use the same approach and once-per-day rules as a room tap.
 if(menu==='careMenu'&&(id==='tray'||id==='water'))close();
 if(popup.open||s.scene!=='room'||s.flow)return false;
 if(['book','menu','card','help','masterAudio'].includes(id))return false;
 if(inLap(s)&&id!=='nameCall'){askToRise(id);return true}
 if(s.chore){
  if(id==='putAway'){endChore(s);save()}
  return true;
 }
 if(Object.hasOwn(fixtures,id)){
  if(!goToFixture(s,id))flash(id==='tray'&&s.house.tray&&!s.house.sand.length?'砂はきれいになった。':id==='water'?'お水は替えたばかり。':'砂はきれいになった。');
  else{until=0;syncCareWalk();save()}
  return true;
 }
 return false;
}
// Remember the user's reach independently for a mouse and each touch orientation.
const gripModes={auto:'自動',bottom:'下',side:'左右',left:'左',right:'右',top:'上',direct:'直接'};
let lastPointer='';
function inputLayout(){
 const touch=lastPointer?lastPointer==='touch':window.matchMedia?.('(pointer: coarse)')?.matches;
 return !touch?'mouse':window.matchMedia?.('(orientation: landscape)')?.matches?'wide':'tall';
}
function gripMode(){
 const layout=inputLayout(),choice=settings.grips?.[layout];
 return choice&&Object.hasOwn(gripModes,choice)&&choice!=='auto'?choice:
  ({mouse:'classic',tall:'bottom',wide:'side'})[layout];
}
// Keep the feather in the original play field regardless of the grip.
function wandMode(){
 const mode=gripMode();
 return mode==='bottom'?'classic':mode;
}
function wandPoint(p,mode,inverse=false){
 if(mode==='direct')return p;
 if(mode==='top')return {x:p.x,y:p.y+(inverse?106:-106)};
 const y=p.y+(inverse?-1:1)*(mode==='side'?72:48);
 if(mode==='side')return {x:(inverse?toolX:handleX)(p.x,63),y};
 const origin=mode==='left'?26:117;
 return {x:inverse?35+(p.x-origin)*290/217:origin+(p.x-35)*217/290,y};
}
function guideWand(pt,placing=false){
 const mode=wandMode(),h=mode==='classic'?pt:gripFor(wandPoint(pt,mode,true));
 moveGrip(s,h.x,h.y,placing);
}
function cleaningGripLabel(){
 return inputLayout()==='mouse'?'持つ位置':'指の位置';
}
function gripButton(){
 const mode=gripMode();
 if(s.scene==='toy')return btn('gripMenu','持ち方　'+(gripModes[mode]||'自動'));
 return btn('gripMenu',cleaningGripLabel()+'　'+(gripModes[mode]||'標準'));
}
function gripMenu(){
 const layout=inputLayout(),current=settings.grips?.[layout]||'auto';
 const scoop=s.chore==='scoop';
 const select=key=>btn('grip-'+key,(current===key?'✓ ':'')+(scoop&&key==='direct'?'砂を直接さわる':gripModes[key]),current===key?'mint':'');
 display('gripMenu',heading(s.scene==='toy'?'猫じゃらしの持ち方':(scoop?'スコップ':'掃除道具')+'　'+cleaningGripLabel())+'<p>'+({mouse:'マウス・ペン',tall:'タッチ・縦画面',wide:'タッチ・横画面'})[layout]+
  (scoop?'の設定です。黄色い柄の位置を選ぶか、砂を直接さわれます。':s.scene==='toy'?'の設定です。「直接」なら羽を動かせます。':'の設定です。柄の位置を選べます。「直接」は触れた位置で掃除します。')+'</p>'+
  row(select('auto'),select('direct'))+row(select('left'),select('right'),select('side'))+
  row(select('bottom'),select('top'))+'<small>自動では縦画面は下、横画面は左右、マウスは道具ごとの標準位置です。</small>'+btn('back','戻る','link'));
}
function chooseGrip(key){
 if(!Object.hasOwn(gripModes,key))return;
 settings.grips={...settings.grips,[inputLayout()]:key};
 close();
 try{gameStorage().setItem(config,JSON.stringify(settings))}catch{flash('今回はこの持ち方で遊べます。')}
}
// Shorten the offset toward a boundary. The inverse uses the same bend,
// so even a speck at the edge can be reached without leaving the canvas.
function shiftAxis(v,sign,span,inverse){
 const gap=sign>0?360-v:v;
 const amount=inverse?Math.min(span,Math.max(0,2*(gap-10))):Math.min(span,Math.max(0,(gap-10)*2/3));
 return v+(inverse?-1:1)*sign*amount;
}
function gripPoint(p,mode=gripMode(),inverse=false){
 const vertical=mode==='top'||mode==='bottom',fixed=mode==='left'||mode==='right';
 const reach=vertical?34:69;
 const x=fixed?shiftAxis(p.x,mode==='left'?-1:1,79,inverse):(inverse?toolX:handleX)(p.x,reach);
 const y=shiftAxis(p.y,mode==='top'?-1:1,vertical?82:36,inverse);
 return {x,y};
}
function shiftedGrip(){return !['classic','direct'].includes(gripMode())}
// The rightmost grain lands at x=346. Bend the handle back towards the
// player so the head can reach its limit (337) with a thumb still 54px in.
// Use the same line for drawing and dragging, including a re-grab off centre.
function litterGrip(p,mode=gripMode(),inverse=false){
 const point=gripPoint(p,mode,inverse);
 const bend=232,end=306;
 if(mode==='left'||(inverse?p.x:point.x)<=bend)return point;
 const start=gripPoint({x:bend,y:0},mode,true).x,scale=(337-start)/(end-bend);
 point.x=inverse?start+(p.x-bend)*scale:bend+(p.x-start)/scale;
 return point;
}
function guideGrip(pt,head,project=gripPoint){
 const mode=press.mode??=gripMode();
 if(mode==='direct')return pt;
 const handle=project(head,mode);
 if(!press.grip){
  const grab=dist(pt,handle)<20;
  press.grip=grab?{x:handle.x-pt.x,y:handle.y-pt.y}:{x:0,y:0};
 }
 const p=project({x:pt.x+press.grip.x,y:pt.y+press.grip.y},mode,true);
 return {x:clamp(p.x,0,360),y:clamp(p.y,0,360)};
}
// A continuous change of angle across the centre keeps the tool head
// under control. Near the edges leave space for the end of the handle.
function handleX(x,reach){
 const offset=clamp((x-180)/40,-1,1)*reach;
 return x+Math.sign(offset)*Math.min(Math.abs(offset),Math.max(0,(Math.min(x,360-x)-14)*.8));
}
function toolX(grip,reach){
 const x=clamp(grip,0,360),d=Math.abs(x-180);
 const fromCentre=d<=40+reach?d*40/(40+reach):d-reach;
 if(d>=166)return x;
 const fromEdge=180-(Math.min(x,360-x)-11.2)*5;
 return 180+Math.sign(x-180)*Math.max(fromCentre,fromEdge);
}
const floorGrip=(p,mode,inverse)=>s.chore==='vacuum'?litterGrip(p,mode,inverse):gripPoint(p,mode,inverse);
const floorHandle=p=>shiftedGrip()?floorGrip(p):({x:handleX(p.x,29),y:p.y-96});
function guideTool(pt,head){
 press.lastFloor=pt;
 // A tap on a grain or the nozzle can start a direct sweep. Grabbing the
 // yellow handle still keeps the usual offset until that finger is lifted.
 if(s.chore==='vacuum'&&lastPointer==='touch'&&(!settings.grips?.[inputLayout()]||settings.grips[inputLayout()]==='auto')){
  press.direct??=dist(pt,floorHandle(head))>22&&
   (dist(pt,head)<=19||s.house.sand.some(grain=>dist(pt,grain)<=15));
  if(press.direct)return {x:clamp(pt.x,23,337),y:clamp(pt.y,14,348)};
 }
 if(gripMode()!=='classic'){
  const p=guideGrip(pt,head,floorGrip);
  return {x:clamp(p.x,23,337),y:clamp(p.y,14,348)};
 }
 if(!press.grip){
  const grip=floorHandle(head);
  press.grip=dist(grip,pt)<18?{x:grip.x-pt.x,y:grip.y-pt.y}:{x:0,y:0};
 }
 return {x:clamp(toolX(pt.x+press.grip.x,29),25,337),y:clamp(pt.y+press.grip.y+96,108,348)};
}
const scoopHeads=new WeakMap(),scoopRest={x:57,y:222};
const scoopHandle=head=>shiftedGrip()?litterGrip(head):({x:handleX(head.x,35),y:head.y+81});
function guideScoop(pt){
 const head=scoopHeads.get(s.house)??scoopRest;
 if(gripMode()==='direct'){scoopHeads.set(s.house,pt);return pt}
 if(shiftedGrip()){
  if(!press.tool&&!press.grip&&dist(pt,scoopHandle(head))>25)press.direct=true;
  const p=press.direct?pt:guideGrip(pt,head,litterGrip);
  const next={x:clamp(p.x,40,315),y:clamp(p.y,70,258)};
  scoopHeads.set(s.house,next);
  if(!press.tool&&!press.direct){press.tool=next;return null}
  return next;
 }
 if(!press.tool){
  const grip=scoopHandle(head);
  // Grab anywhere on the yellow handle without jumping to its centre.
  if(dist(pt,grip)<=29){
   press.grip={x:grip.x-pt.x,y:grip.y-pt.y};
   press.tool=head;
   return null;
  }
 }
 if(!press.grip)return pt;
 const next={x:clamp(toolX(pt.x+press.grip.x,35),48,295),y:clamp(pt.y+press.grip.y-81,82,244)};
 scoopHeads.set(s.house,next);
 return next;
}
function toolInput(pt){
 if(!press||!s.chore||toolTrials.has(s))return;
 if(s.chore==='scoop'){
  pt=guideScoop(pt);
  if(!pt)return;
 }
 const mop=s.chore==='mop';
 if(mop||s.chore==='vacuum')pt=guideTool(pt,s.house.head);
 const count=mop?s.kitchen.prints.length:s.house.sand.length,mask=s.house.bits,sum=s.house.raked;
 cleanAt(s,pt,press.tool);press.tool=s.chore==='vacuum'?s.house.head:pt;
 if(count!==(mop?s.kitchen.prints.length:s.house.sand.length)||mask!==s.house.bits||sum!==s.house.raked){
  touchSound('brush');save();
 }
 if(!s.chore){
  press=null;
  if(count)flash('床がすっきりした。');
 }
}
function fixtureAt(pt){
 if(dist(pt,{x:164,y:136})<21)return 'water';
 if(pt.x>=286&&pt.y>=217&&pt.y<=279)return 'tray';
 if(pt.x<118&&pt.y>=301)return 'seat';
 return '';
}

function visitCaption(a){
 if(a.kind==='guest')return guestCaption(s,a);
 if(a.phase==='wait')return a.kind==='snack'?'カサカサッ！　袋の音で振り向いた。\n手のひらから、ひと粒どうぞ。':
  a.kind==='vine'?'またたびを置いて、様子を見よう。':a.repeat?'出たと思ったら、またホリホリ！\nもう一度、布団をめくってみよう。':'ホリホリ……。\n前足の下の布団をタップしてめくろう。';
 if(a.t<1.12)return a.kind==='quilt'?'すきま、できたよ。':'すん、すん……';
 return {eat:'ぱくっ。手のひらまで、ぺろり。',refuse:'ぷいっ。今日は食べないみたい。\nおやつは残っています。',roll:'ころん、くねくね。',sniff:'ひと嗅ぎで満足したみたい。',pass:'すたすた……。素通りです。',sleep:'すやすや……。布団を半分とられた。',again:'あれ？　もう出ちゃうの？'}[a.result];
}
function visitMenu(){
 syncCareWalk();
 const used=s.diary.jobs.includes(s.day+'snack');
 const ready=canVisit(s),bell=doorPrompt(s),privacy=privacyNotice(s),shortcuts=trial||!s.gameStart;
 const h=s.house,sand=!!h.sand.length,offer=wallet(s).offer,cost=clawCost(s);
 const choice=(id,label,enabled=ready,style='')=>enabled?btn(id,label,style):'<button disabled>'+label+'</button>';
 const {careWalk,carePaused}=roomFeed();
 const water=h.water?'✓ 水替え済み':careWalk==='water'?'水替えに移動中':carePaused?.water?'水替えを再開':'水を替える';
 const tray=sand?'散った砂を掃除':h.tray?'✓ トイレ掃除済み':careWalk==='tray'?'トイレへ移動中':
  h.bits!==undefined?'トイレの続き':carePaused?.tray?'トイレ掃除を再開':'トイレ掃除';
 const wait=ready?'':mealInProgress(s)?'おやつなどは食後に':s.action?'移動が終わってから':'猫が落ち着いてから';
 display('careMenu','<section class="homeCare"><div class="careHeading">'+heading('お世話')+
  (bell?btn('guest-doorstep','ピンポーン！　玄関へ','sun'):wait?'<span>'+wait+'</span>':'')+
  '</div><div class="careGrid">'+
  choice('water',water,!h.water&&careWalk!=='water','mint')+
  choice('tray',tray,sand||!h.tray&&careWalk!=='tray','mint')+
  choice('visit-snack',used?'✓ おやつ済み':'おやつをあげる',ready&&!used)+
  choice('clip-open',clawEntry(),ready&&!clawBlocked(s))+
  choice('visit-vine','またたび')+choice('visit-quilt','布団をめくる')+
  clinicLink(s)+choice('guest-list','来客と配達')+'</div>'+
  (privacy?btn('privacy-menu',esc(privacy),bell?'':'sun'):'')+
  '<div class="careExtras">'+btn('desk','机へ','link')+
  (shortcuts||offer?btn('estate-menu',offer?'住まい・転勤の話':'住まい',offer?'mint':'link'):'')+
  (cost?choice('clip-mend','ソファ修繕 '+cost+'コイン',ready,'link'):'')+
  (shortcuts?socialLinks(s)+noticeLinks(s)+btn('work-menu','仕事　'+workInfo(s).place)+btn('cash-book','家計簿'):'')+
  '</div>'+btn('visit-back','部屋に戻る')+'</section>');
}
function visitPanel(a){
 if(a.kind==='guest')return guestPanel(a);
 if(a.phase==='act')return row('<button disabled>様子を見る…</button>');
 const put=a.kind==='snack'&&(a.phase==='wait'||a.result==='refuse');
 return row(btn('visit-leave',put?'しまう':'部屋に戻る'),a.phase==='wait'?btn('visit-offer',careVisits[a.kind].action,'sun'):'');
}
function visitControl(id){
 if(id==='menu'){if(!popup.open&&s.scene==='room'&&!s.flow&&!s.relocation&&!s.visit&&!s.quiz&&!s.chore&&!inLap(s)&&!outside(s.life.phase))visitMenu();return}
 if(menu==='careMenu'){
  if(id==='back'){close();return}
  if(!startVisit(s,id))return;
  close();if(id==='snack')touchSound('brush');
 }else if(!visitAction(s,id))return;
 if(id==='offer')touchSound(s.visit.kind==='quilt'?'fur':'touch');
 until=0;save();hud();
}
