function coord(e){
 let a=stage.getBoundingClientRect();
 const x=(e.clientX-a.left)*360/a.width,y=(e.clientY-a.top)*360/a.height,cam=legCamera(s);
 return cam?{x:cam.x+x/cam.z,y:cam.y+y/cam.z}:{x,y};
}
const doubleTapMs=320;
function roomLift(s){
 return s.life.phase==='lapDown'?lapLift(s.life.time):s.life.phase==='hop'?hopHeight(s.life.time):s.life.phase==='stand'?9:storyLift(s);
}
function roomCatCenter(){
 return {x:s.cat.x,y:s.cat.y-19*lifeSize(s)-roomLift(s)};
}
function catHit(pt){
 if(isHidden(s)||passingSofa(s.life.phase)&&pt.x<sofaEdge.x&&pt.y<sofaEdge.y)return false;
 // The dish and the wand remain separate touch targets at the cat's paws.
 if(pt.x<70&&Math.hypot(pt.x-54,pt.y-149)<19)return false;
 return dist(pt,roomCatCenter())<39&&!hitsWand(s,pt);
}
// Allow a finger to pass over the ears and tail without handing it to the floor.
// Once contact really ends, only another pointerdown can start a new lens.
function keepCatContact(pt){
 const c=roomCatCenter();
 return pt.x>=0&&pt.x<=360&&pt.y>=0&&pt.y<=360&&
  Math.hypot((pt.x-c.x)/76,(pt.y-c.y)/62)<=1;
}
function countCatTouch(){
 if(s.action||!['empty','done'].includes(s.meal))return;
 if(tapSeries?.state!==s||s.catTime-tapSeries.last>8)
  tapSeries={state:s,last:s.catTime,count:0,hint:Infinity};
 tapSeries.last=s.catTime;
 if(++tapSeries.count===4)tapSeries.hint=s.catTime+1.6;
}
function tapDeadline(now){
 if(!pendingTap||now<pendingTap.until)return;
 const same=pendingTap.state===s;pendingTap=null;
 if(same&&!s.flow&&s.scene==='room'&&!popup.open&&!document.hidden){
  countCatTouch();tapCat(s);save();
 }
}
function interact(pt,down){
 if(s.scene==='sniff'||s.scene==='hug')return;
 if(s.scene==='room'&&down&&!s.intro&&!hitsWand(s,pt)){
  if(pt.x>=269&&pt.x<=337&&pt.y>=103&&pt.y<=153&&hasPackage(s,'in')){
   press=null;activate('goods-parcel-'+(s.closet.items.findIndex(r=>r.ship==='in')+1));return;
  }
  const item=s.house.box!=='none'&&pt.x<77&&pt.y>=211&&pt.y<273?'box':'';
  if(item){press=null;activate(item);return}
 }
 if(s.scene==='room'&&down&&hitsWand(s,pt)){
  activate('toy');return;
 }
 if(s.intro&&down&&dist(pt,{x:s.cat.x,y:s.cat.y-16})>=34&&!(pt.x<75&&pt.y>114&&pt.y<174)&&!(pt.y>297&&pt.x>199)){
  walkTo(pt.x,pt.y);save();return;
 }
 if(s.scene==='toy'){
  if(down){
   // The tilted handle can extend above the shaded strip at either edge.
   const mode=wandMode(),b=shaft(s.toy),h=mode==='direct'?heldTip(s.toy):b.h;
   const dx=pt.x-h.x,dy=pt.y-h.y;
   const along=clamp(dx*Math.sin(b.angle)-dy*Math.cos(b.angle),-24,31);
   const onGrip=dist(h,pt)<29||mode!=='direct'&&
    Math.hypot(dx-along*Math.sin(b.angle),dy+along*Math.cos(b.angle))<18;
   if(mode==='classic'&&!onGrip&&pt.y<wand.strip){
    press=null;flash('画面下の黄色い持ち手を動かしてね。');return;
   }
   // A re-grab close to the grip must not kick the feather away.
   press.dx=onGrip?h.x-pt.x:0;press.dy=onGrip?h.y-pt.y:0;
   press.dragged=false;
   press.trail=onGrip?[{x:s.toy.x,y:s.toy.y,at:performance.now()}]:[];
   if(!onGrip&&s.toy.phase==='wait')guideWand(pt,true);
   until=0;
  }else{
   const now=performance.now(),trail=press.trail;
   press.dragged=true;guideWand({x:pt.x+press.dx,y:pt.y+press.dy});
   while(trail.length&&now-trail[0].at>100)trail.shift();
   if(trail.some(p=>fastFeather(s,p,now-p.at,Math.random,trail.at(-1)))){releasePointer();save();return}
   trail.push({x:s.toy.x,y:s.toy.y,at:now});
  }
 }else if(s.scene==='pet'){
  if(down)primePurr();
  const inFur=s.napTouch?Math.hypot((pt.x-180)/112,(pt.y-188)/65)<1:(Math.hypot((pt.x-154)/54,(pt.y-204)/52)<1||
   Math.hypot((pt.x-222)/75,(pt.y-236)/47)<1||
   Math.hypot((pt.x-235)/53,(pt.y-(s.touch.bristle>=3?191:215))/38)<1);
  const inspect=testEdition&&trial&&currentCheck?{level:s.touch.bristle||0,phase:s.touch.phase,travel:s.touch.travel}:null;
  const prev=press.fur;press.fur=inFur?{x:pt.x,y:pt.y}:null;
  if(!inFur)delete press.backStart;
  if(!down&&prev&&inFur){
   press.dragged=true;
   const length=dist(pt,prev);if(length>0)learn(learnedTouch|learnedStroke);
   if(backStroke(s,press,prev,pt)){
    if(s.touch.phase==='reverse'){
     stopPurr(true);
    }
   }else if(stroke(s,length,pt)){
    if(s.napTouch?.pet==='bite')touchSound('nip');
    if(isPurring(s))startPurr();
    else stopPurr(true);
   }
  }
  if(inspect)checkPetResult(pt,inFur,prev,inspect);
 }else if(s.scene==='food'){
  if(down&&dist(pt,{x:87,y:296})<58)activate('serve');
 }else if(down&&pt.x<75&&pt.y>114&&pt.y<174)activate('food','dish');
 else if(down&&pt.y>297&&pt.x>199)activate('desk');
 else if(down&&s.scene==='room'&&!s.intro)press.floorAt=s.catTime;
 else walkTo(pt.x,pt.y);
}
// A short tap keeps the familiar destination. Hold still to steer from
// this spot, without walking toward the thumb while it is at rest.
function steer(){
 if(press?.floorAt===undefined||s.scene!=='room'||s.chore||s.flow||inLap(s))return;
 if(!press.stick&&s.catTime-press.floorAt<.24)return;
 const stick=press.stick??={x:0,y:0};
 if(Math.hypot(stick.x,stick.y)<5){s.target=null;s.action='';return}
 walkTo(s.p.x+stick.x,s.p.y+stick.y);
}
// A second contact must not move the owner or operate another tool.
let toolPointer=null;
document.addEventListener('pointerdown',e=>{
 const tool=e.target.closest?.('#roomTools button');
 if(toolPointer!=null||tool&&press){
  e.preventDefault();e.stopImmediatePropagation();return;
 }
 if(tool){
  toolPointer=e.pointerId;
  tool.setPointerCapture?.(toolPointer);
 }
},true);
function endToolPress(e){if(toolPointer===e.pointerId)toolPointer=null}
for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,endToolPress,true);
$('caption')?.addEventListener?.('click',e=>{
 if(!e.target.closest('button,a,input'))recallWords();
});
stage.onpointerdown=e=>{
 if(toolPointer!=null)return;
 if(!popup.open)dismissResume();
 if(s.quiz||s.thrill||s.life.phase==='wormTrap')return;
 if(press||popup.open||s.flow||cleanTrayView(s))return;e.preventDefault();
 if(typeof holidayPointer==='function'&&holidayActive(s)){
  const pt=coord(e);
  if(s.holidayPlay.phase!=='tidy'&&e.isPrimary!==false&&(e.button??0)===0&&seasonTap(s,pt.x,pt.y)){
   draw(s);hud();save();return;
  }
  return holidayPointer(e,'down');
 }
 if(s.clip)return clawPointer(coord(e));
 if(s.scene==='boxStory')return;
 if(s.jigsaw){
  jigDown(s.jigsaw,coord(e),e.timeStamp);
  if(jigHands.has(s.jigsaw)){press={id:e.pointerId,scene:s.scene};stage.setPointerCapture(e.pointerId)}
  return;
 }
 if(s.visit){
  const pt=coord(e);
  if(s.visit.phase==='hide'&&!s.visit.entering){
   const i=guestSearchIndex(s,pt);
   if(i>=0)activate('guest-'+i);
   return;
  }
  if(s.visit.phase==='wait'&&(s.visit.kind==='quilt'?pt.y>=170&&pt.y<308&&pt.x>54&&pt.x<300:pt.y>205))activate('visit-offer');
  return;
 }
 if(s.relocation){
  const pt=coord(e);moveOwner(s,pt.x+cameraLeft(s),pt.y);return;
 }
 if(s.scene==='room'){
  const {x,y}=coord(e),m=s.life.phase,control=storyControl(s);
  // Require a short tap, not a drag across a rolling ball or a second finger.
  // Shrink the extra touch padding near the cat, keeping the yarn itself live.
  if(m==='rollBall'&&e.isPrimary!==false&&(e.button??0)===0&&
     dist({x,y},rollBallPose(s))<=(dist({x,y},roomCatCenter())<22?16:23)){
   pendingTap=tapSeries=null;
   press={x,y,id:e.pointerId,scene:s.scene,ballAt:e.timeStamp??last};
   stage.setPointerCapture(e.pointerId);return;
  }
  if(e.isPrimary!==false&&(e.button??0)===0&&seasonTap(s,x,y)){
   pendingTap=tapSeries=null;until=0;draw(s);hud();save();return;
  }
  // Keep the visible dish, but give its surrounding padding to the active event.
  if(s.boxHome?.phase==='placed'&&Math.abs(x-boxSpot.x)<32&&y>boxSpot.y-57&&y<=boxSpot.y+3&&boxReady(s)){
   activate('box-visit');return;
  }
  const sofa=m==='watchFeet'||m==='scratch'||m==='sofa-tease'&&s.life.time>0;
  const dish=x>=37&&x<=70&&y>=140&&y<=158;
  if(sofa&&!dish&&x<=119&&y>=32&&y<=153&&!s.chore&&!s.scent&&!s.intro&&!s.action){
   pendingTap=tapSeries=null;
   if(m==='watchFeet'){move(s,114,153);save();return}
   if(canWarn(s)){activate('hey');hud();return}
  }
  if(canWarn(s)&&(m==='shoji-poke'&&x>=78&&x<=142&&y>=45&&y<=130||
      m==='tatamiScratch'&&catHit({x,y}))){
   pendingTap=tapSeries=null;activate('hey');hud();return;
  }
  // The handle overlaps the kitten's touch radius during the reach.
  if(!s.intro&&!s.chore&&!s.scent&&!inLap(s)&&x>=278&&y<111){
   activate('door');hud();return;
  }
  if(control&&(m==='curtain-climb'?Math.abs(x-curtainX(s))<34&&y<129:m==='rest'&&x>83&&x<118&&y<104)){
   activate('story-action');return;
  }
  if(outside(m))return;
 }
 if(s.scent){
  const pt=coord(e);
  for(const [part,[x,y]] of Object.entries(scentSpots)){
   if(Math.hypot(pt.x-x,pt.y-y)<34&&tryScent(s,part)){until=0;save();hud();break}
  }
  return;
 }
 if(s.match?.mole){
  const pt=coord(e),i=moleX.findIndex(x=>Math.abs(x-pt.x)<=53);
  if(e.isPrimary!==false&&i>=0&&pt.y>=164&&pt.y<=291)moleInput(i);
  return;
 }
 if(s.match){stage.setPointerCapture(e.pointerId);handDown(e.pointerId);return}
 if(s.scene==='room'&&inLap(s)){askToRise(coord(e));return}
 stage.setPointerCapture(e.pointerId);
 const now=e.timeStamp??last;
 tapDeadline(now);
 press={id:e.pointerId,scene:s.scene,...coord(e)};
 if(s.scene==='pet'&&!s.finger&&!s.napTouch&&!petLocked(s.touch)&&(e.button??0)===0)press.patAt=now;
 if(s.scene==='room'&&s.life.phase==='wormRoll'&&!s.action&&!s.chore&&
    !canReachBelly(s)&&(catHit(press)||dist(press,roomCatCenter())<20)){
  pendingTap=tapSeries=press=null;
  approachRoll(s);save();hud();return;
 }
 if(catchBelly(s,press)){
  pendingTap=tapSeries=press=null;save();hud();return;
 }
 if(s.scene==='kitchen'){kitchenPress(press);return}
 if(s.chore){toolInput(coord(e));return}
 if(s.scene==='room'&&!s.intro){
  if(press.y>=306&&press.x>=122&&press.x<=198){press=null;activate('kitchen');return}
  if(ownerRoom(s)&&s.kitchen?.prints?.some(q=>dist(press,q)<16)&&!catHit(press)){
   press=null;beginMop(s);save();return;
  }
  const line=homeTraceAt(s,press);
  if(line&&!catHit(press)&&!hitsWand(s,press)&&!dojoOffer(s)&&
    !(press.x>=269&&press.x<=337&&press.y<=153&&hasPackage(s,'in'))){
   pendingTap=tapSeries=press=null;
   flash(line,3);hud();return;
  }
  const obj=fixtureAt(press);
  if(obj&&!hitsWand(s,press)&&!catHit(press)){
   press=null;activate(obj);return;
  }
 }
 const again=pendingTap&&pendingTap.state===s&&now<pendingTap.until;
 const repeat=again&&dist(press,pendingTap)<28;
 pendingTap=null;
 if(s.scene==='room'&&(repeat||catHit(press))){
  learn(learnedTouch);press.catTap=true;press.twice=!!again;
  press.fur={x:press.x,y:press.y};press.since=s.catTime;
  if(!repeat&&s.life.phase!=='bowlSleep')touchSound('touch',.24);
  return;
 }
 interact(press,true)
};
stage.onpointermove=e=>{
 if(typeof holidayPointer==='function'&&holidayActive(s))return holidayPointer(e,'move');
 if(s.flow||press?.id!==e.pointerId||press.scene!==s.scene)return;
 let pt=coord(e);
 if(s.jigsaw){jigMove(s.jigsaw,pt,e.timeStamp);return}
 if(press.drop||press.ballAt!=null){if(dist(pt,press)>14)press.dragged=true;return}
 if(s.scene==='kitchen'){kitchenPress(pt);return}
 if(s.chore){toolInput(pt);return}
 if(press.catTap){
  if(s.life.phase==='wormRoll'&&!canReachBelly(s)){releasePointer();return}
  if(catchBelly(s,pt)){pendingTap=tapSeries=null;releasePointer();save();hud();return}
  if(!keepCatContact(pt)){releasePointer();return}
  const moved=dist(press.fur,pt);press.fur=pt;
  if(dist(pt,press)>=11)press.dragged=true;
  if(press.dragged&&moved>.5)touchSound('fur',.32);
  return;
 }
 if(press.stick){
  const scale=25/Math.max(25,dist(pt,press));
  press.stick={x:(pt.x-press.x)*scale,y:(pt.y-press.y)*scale};
  steer();return;
 }
 if(press.dragged||dist(pt,press)>4){
  delete press.floorAt;delete press.patAt;interact(pt,false);
 }
};
// Clear the already painted frame as well, even if the next frame is paused.
function releasePointer(){
 if(s.jigsaw)jigHands.delete(s.jigsaw);
 const end=press;
 if(end?.scene==='kitchen'&&s.kitchen&&s.kitchen.mode!=='sweep')delete s.kitchen.hand;
 press=null;
 if(end?.stick&&s.scene==='room'&&!s.action)s.target=null;
 if((end?.catTap||end?.stick)&&s.scene==='room')draw(s);
 return end;
}
stage.onpointerup=e=>{
 if(typeof holidayPointer==='function'&&holidayActive(s))return holidayPointer(e,'up');
 if(s.jigsaw){
  if(press?.id===e.pointerId){
   const placed=s.jigsaw.done.length;
   jigUp(s,e.clientX==null?null:coord(e),e.timeStamp);
   if(s.jigsaw.done.length>placed)touchSound('touch');
   releasePointer();save();hud();
  }
  return;
 }
 if(s.match){handUp(e.pointerId);return}
 if(press?.id!==e.pointerId)return;
 // Some touchscreens deliver the last part of a quick sweep only on release.
 if(press.scene==='toy'&&s.scene==='toy'&&!press.dragged&&e.clientX!=null&&e.clientY!=null){
  const pt=coord(e);
  if(dist(press,pt)>4)interact(pt,false);
  if(!press)return;
 }
 if(press.lastFloor&&press.scene===s.scene&&e.clientX!=null&&e.clientY!=null){
  const pt=coord(e);
  if(dist(pt,press.lastFloor)>1){
   if(s.scene==='kitchen'&&s.kitchen.mode==='sweep')kitchenPress(pt);
   else if(s.chore==='mop'||s.chore==='vacuum')toolInput(pt);
   if(!press)return;
  }
 }
 if(s.chore==='scoop'&&press.grip&&press.tool&&e.clientX!=null&&e.clientY!=null){
  const pt=coord(e);
  if(dist(pt,press)>1&&dist(scoopHandle(press.tool),{x:pt.x+press.grip.x,y:pt.y+press.grip.y})>1)toolInput(pt);
  if(!press)return;
 }
 const end=releasePointer();
 if(end.ballAt!=null){
  if(!end.dragged&&!popup.open&&!s.flow&&dojoOffer(s)==='rollBall'&&
     (e.timeStamp??last)-end.ballAt<=550&&(e.clientX==null||dist(end,coord(e))<=14))
   activate('acceptDuel');
  return;
 }
 // Wait until release. A drag starting on the same patch is still a stroke.
 if(end.patAt!=null&&!end.dragged&&!popup.open&&(e.timeStamp??last)-end.patAt<=450&&
    (e.clientX==null||dist(end,coord(e))<=4)&&patWaist(s,end)){
  stopPurr(true);touchSound('touch',.07);until=0;save();hud();return;
 }
 if(end.drop){
  if(!end.dragged&&!popup.open&&(e.clientX==null||dist(end,coord(e))<=14))collectDrop(end.drop);
  return;
 }
 if(end.floorAt!==undefined&&!end.stick&&s.scene==='room'&&!s.flow&&!s.chore&&!inLap(s)&&!popup.open)walkTo(end.x,end.y);
 if(!end.catTap||s.scene!=='room'||s.flow||popup.open)return;
 if(end.dragged||(e.clientX!=null&&dist(end,coord(e))>=11)){
  if(end.dragged)countCatTouch();
  return;
 }
 if(s.life.phase==='bowlSleep'){tapSeries=null;if(tryThrill(s,'nap')){pendingTap=null;save()}else {touchSound('touch',.24);activate('pet')}return}
 if(end.twice){tapSeries=null;activate('pet');return}
 pendingTap={state:s,x:end.x,y:end.y,until:(e.timeStamp??last)+doubleTapMs};
};
stage.onlostpointercapture=stage.onpointercancel=e=>{if(typeof holidayPointer==='function'&&holidayActive(s))holidayPointer(e,'cancel');if(s.match)handUp(e.pointerId,true);if(press?.id===e.pointerId)releasePointer()};
stage.oncontextmenu=e=>e.preventDefault();
// Use click for the only dispatch, including keyboard activation. A hold
// followed by the browser's synthetic click must not call the cat twice.
let signalDown=null,signalLast=null;
function startSignal(e){
 const id=e.target.closest?.('[data-act]')?.dataset.act;
 if(!e.repeat&&['call','hey'].includes(id))signalDown={id,at:e.timeStamp};
}
function resetTitleIdle(){
 if(menu==='title'){welcomeAt=performance.now();welcomeFrame=-1}
}
document.addEventListener('pointermove',resetTitleIdle);
document.addEventListener('wheel',resetTitleIdle);
document.addEventListener('pointerdown',e=>{
 screenLight.retry();
 resetTitleIdle();
 if(!popup.open&&e.target.closest?.('[data-act]'))dismissResume();
 if(e.pointerType&&!press&&menu!=='gripMenu')lastPointer=e.pointerType;
},true);
document.addEventListener('pointerdown',startSignal);
document.addEventListener('pointercancel',()=>{signalDown=signalLast=null});
document.addEventListener('click',e=>{
 if(menu==='title'){
  if(e.target.closest('.titleActions a'))return;
  resetTitleIdle();
  if(e.target.closest('[data-act]')?.dataset.act!=='sceneAudio')playOpening(true);
 }
 const b=e.target.closest('[data-act]');if(!b||b.disabled||b.isConnected===false)return;
 if(!popup.open&&(b.closest('header')||b.dataset.act==='card')&&b.dataset.act!=='masterAudio')save();
 const id=b.dataset.act;
 // The ball uses the initial touch for timing. Keep keyboard/AT clicks.
 if((id==='ballInput'||id?.startsWith('hole-'))&&e.detail>0)return;
 let style='';
 if(id==='call'||id==='hey'){
  if(signalDown?.id===id&&e.timeStamp-signalDown.at>=520)style='long';
  else if(signalLast?.id===id&&e.timeStamp-signalLast.at<350)style='repeat';
  signalLast=style==='long'?null:{id,at:e.timeStamp};
 }else signalLast=null;
 signalDown=null;activate(id,style);hud();
});
document.addEventListener('keydown',e=>{
 if(typeof salesPlaying!=='undefined'&&salesPlaying)return;
 if(receiveView&&!popup.open)return;
 if(!popup.open&&(e.key.startsWith('Arrow')||e.key===' '||e.key==='Enter'))dismissResume();
 screenLight.retry();
 resetTitleIdle();
 if(popup.open){
  if(menu==='rise'&&e.repeat)e.preventDefault();
  return;
 }
 if(typeof holidayActive==='function'&&holidayActive(s)){
  if(e.key==='Escape')activate('holiday-room');
  else if(s.holidayPlay.hobby==='tv'&&e.key.startsWith('Arrow')){
   e.preventDefault();keys.add(e.key);
  }
  return;
 }
 if(s.flow||s.thrill||s.quiz||s.visit)return;
 if(s.jigsaw&&e.code==='KeyM'&&!e.altKey&&!e.metaKey&&!e.ctrlKey){
  if(!e.repeat&&!press&&jigPeek(s.jigsaw)){
   e.preventDefault();press={id:'jig-key',scene:s.scene};
  }
  return;
 }
 if(s.relocation){
  if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();activate(e.key==='ArrowRight'?'estate-right':'estate-left')}
  return;
 }
 if(s.match?.mole){
  if(['1','2','3'].includes(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
   e.preventDefault();if(!e.repeat)moleInput(Number(e.key)-1);
  }
  return;
 }
 if(s.match&&e.key===' '&&s.match.phase!=='ready'&&s.match.phase!=='end'){
  e.preventDefault();if(!e.repeat)handDown('space');return;
 }
 if(s.chore){if(e.key==='Escape')activate('putAway');return}
 if(inLap(s)&&e.key.startsWith('Arrow')){
  e.preventDefault();
  if(!e.repeat)askToRise({x:s.p.x+(e.key==='ArrowRight'?45:e.key==='ArrowLeft'?-45:0),y:s.p.y+(e.key==='ArrowDown'?45:e.key==='ArrowUp'?-45:0)});
  return;
 }
 if(s.scene==='room'&&!e.repeat&&e.key==='k'&&!e.ctrlKey&&!e.altKey&&!e.metaKey){activate('kitchen');hud();return}
 if(s.scene==='room'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&['d','b','n'].includes(e.key)){
  activate(({b:'box',d:'door',n:'nameCall'})[e.key]);hud();return;
 }
 if((e.key===' '||e.key==='Enter')&&['call','hey'].includes(e.target?.dataset?.act)){
  if(e.repeat)e.preventDefault();else startSignal(e);
 }
 if(e.key==='Escape'&&s.scene!=='room')activate('leave');
 if(e.key.startsWith('Arrow')){
  pendingTap=null;e.preventDefault();
  if(!e.repeat||!dojoOffer(s))keys.add(e.key);
 }
});
document.addEventListener('keyup',e=>{
 keys.delete(e.key);if(e.key===' ')handUp('space');
 if(e.code==='KeyM'&&press?.id==='jig-key')releasePointer();
});
window.matchMedia?.('(orientation: landscape)')?.addEventListener?.('change',()=>{
 keys.clear();pendingTap=null;releasePointer();
 if(menu==='gripMenu')gripMenu();
 if(handSource!=null)handUp(handSource,true);
});
window.addEventListener('blur',()=>{toolPointer=null;signalDown=signalLast=null;keys.clear();pendingTap=null;releasePointer();stopBuzz()});
// Capture non-bubbling toggles, including days added by "もっと前の日を見る".
popup.addEventListener?.('toggle',({target:group})=>{
 if(!group.open||!group.matches('details[name]'))return;
 const list=group.parentElement;
 // Older mobile browsers ignore the native exclusive group attribute.
 if(!('name' in group)){
  for(const other of list.querySelectorAll('details[open]')){
   if(other!==group&&other.getAttribute('name')===group.getAttribute('name'))other.open=false;
  }
 }
 // Collapsing a long section above can move the new heading off screen.
 const scroller=list.classList.contains('howTo')?popup:list;
 const top=group.getBoundingClientRect().top-scroller.getBoundingClientRect().top-scroller.clientTop;
 if(top<0||top+group.offsetHeight>scroller.clientHeight)scroller.scrollTop+=top;
},true);
popup.oncancel=e=>{e.preventDefault();if(menu==='karuta')return $('karutaFrame').contentWindow.requestExit?.();if(menu!=='title')activate(menu==='rise'?'riseNo':menu==='checkInfo'?'checks':menu==='view'?'album':'back')};
$('file').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 // UTF-8 needs at most three bytes per UTF-16 unit. Check the actual
 // record after decoding, just as for a local backup.
 if(f.size>3*saveFileLimit())return errorPage(tooLarge);
 try{preview(await f.text())}catch{errorPage('このファイルは読み込めません。')}
};
function pause(){
 if(clipURL)$('take')?.pause();
 if(recording)finishClip(true,'画面を離れたため、録画を終了しました。');
 if(typeof salesPlaying!=='undefined'&&salesPlaying){SalesGames.pause();save();return}
 if(receiveView&&!popup.open){receiveView.freeze();save();return}
 if(handSource!=null)handUp(handSource,true);
 stopGoodsCue();
 stopThriller();
 if(viewing)viewing.at=0;
 music.stop();
 keys.clear();releasePointer();last=0;
 // A film is a separate canvas. Returning to the app must restore the live home.
 if(!popup.open||menu==='view'&&!trial&&!fromTitle){
  save();display('resume',heading('ひとやすみ')+(recording?'<div id="resumeClip" role="status">録画を終了しています…</div>':'')+resumePanel());
 }
}
document.addEventListener('visibilitychange',()=>{
 resetTitleIdle();
 if(document.hidden){pauseRoomNotice();pause();if(openingSource)stopOpening();if(menu==='songs')creditAction('stopSong')}
 else playOpening();
});
window.addEventListener('pagehide',pause);
window.addEventListener('storage',e=>{
 if(e.key===key||e.key===null)checkOtherScreen();
});
// Play only the current syllable, so closing the room cannot queue a whole call.
let roomCue='';
function kickBeat(t,alternate){
 let count=0;
 for(const peak of alternate?kickAlternateTimes:kickPairTimes){
  if(t>=peak)count++;
  if(alternate&&t>=peak+.1775)count++;
 }
 return count;
}
let petKickCue=0;
function roomSounds(s){
 const {phase:m,time:t}=s.life;
 if(m!=='doorWait'||s.house.door==='shut')reactionSounds(m,t);
 if(m==='dish-ask'&&!s.life.i2Quiet){
  const beat=t>=2.2?2:t>=.85?1:0;
  if(beat&&roomCue!==m+beat)touchSound('meow');
  roomCue=m+beat;return;
 }
 if(m==='wormTrap'){
  const beat=t>=trapBite?'bite':t>=trapGrab?kickBeat(t,s.life.alternateKick):-1;
  if(beat>=0&&roomCue!==m+beat){
   roomCue=m+beat;
   touchSound(beat==='bite'?'nip':beat?'paws':'touch',.08);
   if(settings.vibe)navigator.vibrate?.(beat==='bite'?55:16);
  }
  return;
 }
 const chatter=m==='chatter'||m==='watchSky';
 const hit=m==='roomNip'||m==='ankle';
 const k=chatter?Math.floor(t*6):hit?(t>=.32?1:0):m==='protest'?Math.floor(t*2):0;
 if(m==='relief'){
  const index=t<.17?-1:t<.59?0:t<inspectAt+.14?1:t<inspectAt+.54?2:3;
  if(index>=0&&roomCue!==m+index){roomCue=m+index;touchSound(index>1?'sniff':'softBrush')}
  return;
 }
 if(m==='digging'){
  const index=coverStrokes(s.house).findLastIndex(v=>t>=v.at);
  if(index>=0&&roomCue!==m+index){roomCue=m+index;touchSound(s.house.scatter?'brush':'softBrush')}
  return;
 }
 if(m==='sofa-tease'){
  const beat=t<teaseAt(s)?-1:scratchStroke(sofaStrokeTime(s));
  if(beat>=0&&roomCue!==m+beat)touchSound('brush');
  roomCue=m+beat;return;
 }
 if(m==='bowlScratch'&&t>=3.5)return;
 const scraping=m==='tatamiScratch'||m==='scratch'||m==='watchFeet'||m==='bowlScratch';
 const id=m+(scraping?scratchStroke(t):k);
 if(roomCue===id)return;
 roomCue=id;
 if(scraping){
  if(scratchStroke(t)>=0)touchSound('brush',.12,false,undefined,m==='watchFeet'?scratchCue(s):null);
  return;
 }
 if(m==='checkpoint'&&t<.12)touchSound('paws');
 if(hit&&k&&t<.5){
  touchSound('nip');
  if(settings.vibe)navigator.vibrate?.(m==='ankle'?45:17);
  return;
 }
 const call=m==='protest'&&(k===0||k===3);
 if(!effectsEnabled()||!audio||(!call&&(!chatter||!chatting(m,t))))return;
 try{
  const a=audio.currentTime,o=audio.createOscillator(),v=audio.createGain();
  const len=call ? .46 : .046,base=call?(k?570:710):m==='chatter'?860:690-k*18;
  o.type='triangle';o.frequency.setValueAtTime(base,a);
  o.frequency.linearRampToValueAtTime(base*1.18,a+.22*len);
  o.frequency.linearRampToValueAtTime(base*.63,a+len);
  v.gain.setValueAtTime(0,a);v.gain.linearRampToValueAtTime(call ? .049 : .034,a+.005);
  v.gain.exponentialRampToValueAtTime(.0001,a+len);
  o.connect(v);v.connect(gameOutput());playShort(o,a,len);
 }catch{}
}
// Cosmetic cross-fade only. Keep simulation, input and saved state independent
// of the frame rate. Existing meal and overnight fades own their transitions.
function cameraView(v){
 if(v.scene==='room'){
  if(v.quiz?.topic==='yesterday'&&v.quiz.phase==='act')return 'memory';
  if(v.relocation)return 'relocation';
  if(v.chore==='scoop'||cleanTrayView(v))return 'tray';
  if(trapClose(v))return 'trap';
  if(sitting.includes(v.life.phase)||v.life.phase==='lapDown')return 'lap';
  return 'room';
 }
 if(v.scene==='kitchen'){
  const k=v.kitchen;
  if(k.alone)return 'kitchen-alone';
  if(!['room','sweep'].includes(k.mode))return k.mode;
  return k.closed&&k.outside?'window':'kitchen';
 }
 if(v.scent)return 'scent';
 if(v.napTouch)return 'nap-close';
 if(v.scene==='pet'&&v.finger>0)return 'finger';
 return v.scene;
}
let lastView='',viewOwner,blend;
function drawLive(now){
 const view=cameraView(s);
 // Keep the 360-unit hit grid. Only television needs the double-density buffer.
 const size=typeof holidayActive==='function'&&holidayActive(s)&&s.holidayPlay.hobby==='tv'?720:360;
 if(stage.width!==size){
  stage.width=stage.height=size;
  g.scale(size/360,size/360);g.imageSmoothingEnabled=false;
  blend=null;lastView='';
 }
 // A kit has labels baked into the canvas. Don't blend them over the room.
 if(viewOwner!==s||s.flow||s.visit||view==='jigsaw'||view==='boxStory'||lastView==='jigsaw'||lastView==='boxStory')blend=null;
 else if(lastView&&view!==lastView&&!reduceMotion()){
  // Finger and pet are the same close-up. Keep hand motion in step with its button.
  const hand=view==='finger'&&lastView==='pet'||lastView==='finger'&&view==='pet';
  // On leaving play, reveal only the room. A second cat or an old hand
  // over the furniture makes it hard to tell where the player can tap.
  const back=s.scene==='room'&&['toy','pet','finger','nap-close','sniff','hug','scent','match'].includes(lastView);
  // Keep the first playable frame legible, even after a box invitation.
  const play=view==='toy'||view==='match'||view==='pet'&&lastView==='room';
  blend=back||play?{start:now,duration:150}:
   {image:pictureOf(stage),start:now,duration:hand?75:lastView==='tray'?trayFade*1000:view==='tray'?650:560};
 }
 viewOwner=s;lastView=s.flow?'':view;
 draw(s);
 if(!blend)return;
 const alpha=1-smooth(now-blend.start,0,blend.duration);
 if(alpha<=0){blend=null;return}
 g.save();
 if(blend.image){g.globalAlpha=alpha;g.drawImage(blend.image,0,0)}
 else{g.globalAlpha=.5*alpha;r(0,0,360,360,ink)}
 g.restore();
}
function loop(now){
 if(typeof letterFrame==='function')letterFrame(now);
 if(recording)clipCountdown(now);
 else if(pendingClip)showPendingClip();
 // Resolve a conflict before another shift, task or resumed negotiation can
 // run. Opening the dialog does not write or merge either copy.
 if(!document.hidden&&!popup.open&&interruptedSave()){
  if(typeof salesPlaying!=='undefined'&&salesPlaying)releaseSales();
  showSaveConflict();last=0;requestAnimationFrame(loop);return;
 }
 if(typeof salesPlaying!=='undefined'&&salesPlaying){last=0;requestAnimationFrame(loop);return}
 const livingDay=(!trial&&started&&!fromTitle)||lifeReplay();
 if(livingDay&&!document.hidden&&!blocked)calendarFrame(now);
 if(receiveFrame(now)){last=0;requestAnimationFrame(loop);return}
 if(s.match&&popup.classList?.contains('leaving')){last=0;requestAnimationFrame(loop);return}
 let dt=last?Math.min((now-last)/1000,s.thrill?.t<thrillImpact+thrillDelay(s.thrill?.kind) ? .06 : s.flow?1.5:.5):0;last=now;
 if(popup.open&&typeof privateChatFrame==='function')privateChatFrame(now,dt);
 if(popup.open&&menu==='view')playEntry(now);
 if(popup.open&&welcoming(menu))syncMusic();
 if(popup.open&&!document.hidden&&['title','meet','naming','compare','tutorial'].includes(menu))drawWelcome(now);
 if(!popup.open&&!document.hidden){
  if(readingResume(s)){
   resumeHold.left-=dt;
   if(resumeHold.left>1e-6){
    if(!s.flow&&!s.match&&!s.thrill&&!(s.scene==='kitchen'&&s.kitchen.run))syncMusic();
    requestAnimationFrame(loop);return;
   }
   resumeHold=null;dt=0;
  }
  if(typeof tvResume==='function')tvResume(s);
  if(typeof holidayFrame==='function'&&holidayActive(s)){
   holidayFrame(dt);
   if(s.holidayPlay.hobby==='tv'&&now-savedAt>2500){save();savedAt=now}
   syncMusic();drawLive(now);hud();requestAnimationFrame(loop);return;
  }
  if((livingDay||trial&&currentCheck?.id.startsWith('job-'))&&typeof workFrame==='function'&&workFrame(dt)){
   if(typeof salesPlaying!=='undefined'&&salesPlaying){last=0;requestAnimationFrame(loop);return}
   if(workDesk(s)&&!workLunch(s))unlockSongs('office');
   syncMusic();
   if(now-savedAt>2500){save();savedAt=now}
   drawLive(now);hud();requestAnimationFrame(loop);return;
  }
  if(livingDay&&!press&&!pendingTap&&!keys.size&&!signalDown&&!recording&&
     now>=until&&!roomFeed().queue.length&&offerQuiz(s)){
   tapSeries=null;sound(830);save();
  }
  steer();
  if(!s.thrill&&!s.flow&&s.scene==='room'&&!s.chore&&!cleanTrayView(s)&&!inLap(s)&&keys.size){
   const dx=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')),dy=Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'));
   walkTo(s.p.x+dx*8,s.p.y+dy*8)
  }
  const previousLife=s.life.phase,previousQuiz=s.quiz?.phase,previousCall=s.quiz&&quizCall(s.quiz);
  const jigBefore=s.jigsaw?.phase,previousDigit=jigDigit(s.jigsaw);
  const finishingReverse=s.scene==='pet'&&s.touch.bristle===4;
  const previousOffer=dojoOffer(s);
  const beforeScent=s.scent?.t;
  const beforeNap=s.diary.sniff?.tried?s.diary.sniff.t:-1;
  const was=s.match?.phase,matchTimer=s.match?.t||0;
  if(was==='intro'&&matchTimer===0&&settings.sound&&settings.bgm!==false&&audio?.decodeAudioData&&music.track!=='dojo'&&s.match.load<1.2){
   s.match.load+=dt;dt=0;
  }
  const raceBefore=s.scene==='kitchen'&&s.kitchen?.run,priorRaceTime=raceBefore?.t;
  const kitchenBefore=s.scene==='kitchen'?s.kitchen.phase:'';
  const previousFinger=s.finger,priorStamp=s.diary.stamp,priorTime=priorStamp?.t||0,priorHug=s.diary.hug?.t||0;
  // Keep the morning card visible without skipping the first note when
  // the tutorial was dismissed before the opening or gift cue finished.
  if(s.flow?.kind==='dawn'&&audio?.state==='running'){
   // A network failure must never hold the morning screen indefinitely.
   const cue=goodsCues[0];
   if(cue&&!cue.buffer&&audio.currentTime-cue.requested>3)stopGoodsCue();
   if(openingSource&&!openingDownbeat&&audio.currentTime-openingRequested>3)stopOpening();
   if(goodsCues.length||openingSource)dt=Math.min(dt,Math.max(0,.18-s.flow.t));
  }
  if(currentCheck&&holdingStampResult())dt=0;
  if(s.jigsaw&&jigHands.get(s.jigsaw)?.kind==='sample')dt=0;
  if(currentCheck)tickDeliveryCheck(s,dt);
  const priorClip=s.clip?.phase,priorClipTime=s.clip?.t;
  const reply=s.life.napReply,replyTime=reply?.t;
  const parcel=pendingDeliveries(s)[0],waiting=parcel?.elapsed===0;
  const captionBusy=stampCaptionBusy(now);
  // A queued announcement may temporarily replace a live invitation.
  // Give the player the remaining time when the prompt returns.
  if(s.quizInvite&&$('reviewInvite').hidden){
   s.quizInvite+=dt;
   s.life.pause=Math.max(s.life.pause,s.life.time+s.quizInvite-s.catTime);
  }
  while(dt>0){const step=Math.min(dt,.04);tick(s,step,!!press?.catTap,captionBusy);dt-=step}
  if(s.clip){
   const a=s.clip;
   if(a.phase!==priorClip){
    if(a.phase==='pause')touchSound('snip');
    if(a.phase==='rage'){touchSound('growl');if(settings.vibe)navigator.vibrate?.([55,30,70])}
    if(a.phase==='dash')touchSound('paws');
    if(a.phase==='bill')touchSound('land');
   }
   if(a.phase==='rage'&&priorClip==='rage'&&priorClipTime<clawContact&&a.t>=clawContact)touchSound('swat');
   if(a.t>0&&(a.phase==='shred'||a.phase==='sofa')){
    const beat=scratchStroke(scratchClock(a.phase,a.t));
    const prev=priorClip===a.phase&&priorClipTime>0?scratchStroke(scratchClock(priorClip,priorClipTime)):-1;
    if(beat>=0&&beat!==prev)touchSound('brush',0);
   }
  }
  if(jigDigit(s.jigsaw)&&jigDigit(s.jigsaw)!==previousDigit)touchSound('touch');
  if(s.jigsaw&&s.jigsaw.phase!==jigBefore){
   const cue={carry:'nip',return:'land',rage:'growl',scatter:'thump',won:'sniff'}[s.jigsaw.phase];
   if(cue)touchSound(cue);
  }
  if(finishingReverse&&s.scene==='room'){
   press=null;pendingTap=null;keys.clear();until=0;dayReadyAt=now+420;stopBuzz();
  }
  if(typeof doorstepSounds==='function')doorstepSounds(s);
  if(reply?.kind==='tail'&&replyTime<napHit&&reply.t>=napHit)touchSound('thump',.65);
  // One cue per arrival, including gifts revealed after the tutorial and dawn.
  if(waiting&&parcel.elapsed>0&&(!blocked||trial)){
   unlockSongs(parcel.gift?'goods-gift':'goods-shop');
   playGoodsCue(parcel.gift);save();
  }
  if(s.quiz&&quizCall(s.quiz)>previousCall)touchSound('meow');
  if(s.quiz?.phase==='affection'&&s.life.phase==='headRub'&&previousLife!=='headRub')touchSound('nuzzle',1);
  if(previousQuiz!==s.quiz?.phase)save();
  if(!previousOffer&&s.scene==='room'&&dojoOffer(s)){
   // A held direction led to the encounter. Only a new gesture can walk past.
   if(keys.size||press?.stick)s.life.goal={...s.p};
   keys.clear();releasePointer();pendingTap=null;until=0;
  }
  if(s.scent){
   const {t,result}=s.scent;
   if(beforeScent<scentEnd&&t===scentEnd)save();
   if(beforeScent<.58&&t>=.58)touchSound('sniff');
   if(beforeScent<scentHit&&t>=scentHit){
    touchSound(({slap:'swat',claw:'nip',chomp:'nip',push:'thump',sniffBack:'sniff'})[result]||'fur');
    save();
   }
  }
  if(raceBefore){
   const n=raceBefore;
   if(priorRaceTime<3.55&&n.t>=3.55&&n.plate==='broken')sound(2300);
   if(priorRaceTime<6.4&&n.t>=6.4&&n.lap===n.laps&&raceOutcome(s.kitchen)==='lost')touchSound('thump',.68);
   for(const h of raceHands.get(n)||[])if(!h.heard&&h.kind!=='miss'){
    h.heard=true;sound(({plate:998,vase:785,bag:1175})[h.kind]);
   }
  }
  if(kitchenBefore==='mix'&&s.kitchen.phase==='reach'){
   if(!trial)tryNight(s,Date.now());
   else if(currentCheck?.id==='night'){
    beginRace(s.kitchen,1);
    if(racePreview)s.kitchen.run.track=racePreview;
    s.kitchen.run.delay=previewDelay??raceTiming();
   }
  }
  if(kitchenBefore&&kitchenBefore!==s.kitchen.phase){
   save();
   if(s.kitchen.phase==='fall')touchSound('land');
   if(s.kitchen.phase==='paw')touchSound('brush');
  }
  if(was){
   matchCues(was);
   if(!s.match){handSource=null;dayReadyAt=performance.now()+420;flash(s.name+'は あきた。勝敗なし。',1.3)}
  }
  if(s.diary.sniff?.nap==='tail'&&beforeNap>=0&&tailHits.some(at=>beforeNap<at&&s.diary.sniff.t>=at))touchSound('thump');
  if(s.diary.sniff?.nap==='swat'&&beforeNap>=0&&beforeNap<1.1&&s.diary.sniff.t>=1.1)touchSound('swat');
  greetingCues(previousFinger);
  const hug=s.diary.hug;
  if(hug?.result==='cuddle'&&priorHug<1.62&&hug.t>=1.62)touchSound('nuzzle');
  tapDeadline(now);
  if(s.scene!=='room'||s.flow||s.action)tapSeries=null;
  if(press?.catTap&&(s.scene!=='room'||s.flow||s.action||!keepCatContact(press.fur)))press=null;
  if(s.relocation){
   const j=s.relocation;
   if(housingDirection(s)&&j.t>0&&j.t%.7<.12)touchSound('paws',.55);
   if(j.stage==='tape'&&j.t<.15)touchSound('brush',.5);
 }else if(!s.flow&&s.scene==='room')roomSounds(s);
  if(inLap(s)||s.chore)keys.clear();
  if(voice&&!isPurring(s))stopPurr();
  if(s.flow||s.thrill){keys.clear();press=null;pendingTap=null;until=0}
  if(s.scene==='pet'&&s.touch.phase==='handKick'){
   const beat=kickBeat(s.touch.timer+grabTime,s.touch.alternateKick);
   if(beat&&beat!==petKickCue){sound(147);if(settings.vibe)navigator.vibrate?.(16)}
   petKickCue=beat;
  }else petKickCue=0;
  const stampBeforeTick=s.diary.stamp===priorStamp?priorTime:0;
  stampAudio(stampBeforeTick);
  if(s.diary.stamp&&canStamp(s)){
   const a=s.diary.stamp;
   for(let i=0;i<faceValue(s.diary,stampIndex(s.diary));i++){
    const beat=fullStamp(s.diary)?stampBeat(a,i):pawBeat(i);
    if(stampBeforeTick<beat&&a.t>=beat){
     touchSound('stamp',0);
     if(settings.vibe)navigator.vibrate?.(19);
     save();
    }
   }
  }
  trackSceneSongs(s);
  syncScore(s.flow);syncCrunch(s);syncMusic();
  if(sniffDelivery(s.visit))reactionSounds('delivery',s.visit.t);
  if(s.scene==='pet'&&s.touch.phase==='patBite')reactionSounds('patBite',s.touch.timer);
  if(s.scene==='pet'&&s.touch.phase==='reverse'){
   const {level,t}=reversePose(s.touch);
   if(level===1)reactionSounds('reverseNip',t);
   if(level===4)reactionSounds('reverse',t);
  }
  const state=(s.clip?.phase||'')+(s.boxHome?.phase||'')+(s.jigsaw?.phase||'')+(s.visit?.phase||'')+(s.relocation?.stage||'')+(s.thrill?.kind||'')+(s.scene==='kitchen'?kitchenPanelKey(s.kitchen):'')+(s.chore||'')+(s.flow?.kind||'')+s.meal+s.scene+s.toy.phase+s.touch.phase+s.life.phase+(s.diary.karutaDay||0)+!!s.intro+s.house.door+s.house.box+s.diary.album.length+s.diary.jobs.length+'|'+(s.diary.discovery?.id||'');
  if(state!==lastEvent){
   if(s.meal==='call'&&s.scene==='room')sound(710);
   if(s.scene==='room'&&s.life.phase==='grit'&&s.life.time<.15){
    touchSound('nip');if(settings.vibe)navigator.vibrate?.(35);
   }
   if(!s.flow&&s.scene==='room'&&s.life.phase==='notice')sound(1120);
   if(!s.flow&&s.scene==='room'&&s.life.phase==='offer')sound(540);
   if(s.scene==='toy'){
    const phase=s.toy.phase;
    if(phase==='hold'&&s.toy.catches)sound(330);
    if(phase==='kick'){
     sound(155);
     if(settings.vibe)navigator.vibrate?.([16,86,15,87,18]);
    }
    if(phase==='slip')sound(570);
   }
   if(s.scene==='pet'&&s.touch.phase==='ask')touchSound('fur');
   if(s.scene==='pet'&&petLocked(s.touch)){
    press=null;
    const beat={reverse:[15],nip:[14],bite:[58],grab:[19]}[s.touch.phase];
    if(beat&&s.touch.timer<.2){
     if(s.touch.phase==='nip')touchSound('nip');else if(s.touch.phase!=='reverse')sound(147);
     if(settings.vibe)navigator.vibrate?.(beat);
    }
   }
   if(press&&press.scene!==s.scene)press=null;
   lastEvent=state;save()
  }
  if(now-savedAt>2500){save();savedAt=now}
  reviewFrame();drawLive(now);hud();showJigIntro()
 }
 requestAnimationFrame(loop)
}
Promise.all([sheet.decode(),peopleSheet.decode(),home.decode(),hands.decode()]).then(()=>{
 try{
  const raw=readRecord(gameStorage());
  if(raw){
   blocked=true;problem='保存の読み取り失敗';
   const v=JSON.parse(raw);
   if(valid(v)){
    upgradeToy(v.toy);upgradeContact(v);s=v;started=true;blocked=false;problem='';
    lastRecord={owner:s,revision:s.revision,raw,unchecked:false};
   }
  }
  const cfg=JSON.parse(gameStorage().getItem(config));
  if(cfg){
   // Use the test build's new master default once. Subsequent mute choices persist.
   settings={...settings,...cfg,sound:cfg.audioDefault===1?cfg.sound!==false:true,audioDefault:1};
  }
 }catch{if(!blocked)problem='端末保存不可・設定で書き出し'}
 unlockSongs('opening');
 if(started)restoreSongs(s);
 screenLight.start();
 if(morningPreview())prepareMorning(morningTrial.office,morningTrial.cameras);
 else{updateSoundSwitch();draw(s);hud();title();openCheckLink()}
 openingPending=menu==='title';playOpening();
 window.addEventListener('hashchange',openCheckLink);requestAnimationFrame(loop)
}).catch(()=>{$('say').textContent='画像を読み込めませんでした。もう一度開いてください。'});
