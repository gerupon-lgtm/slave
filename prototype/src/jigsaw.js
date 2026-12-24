// Slot numbers belong to the tray. order[slot] is the cell in the picture.
// Pointer capture is transient. A suspended game keeps every piece, even the stolen one.
const jigHands=new WeakMap();
const jigSeconds=60;
const jigVerdicts=['rub','sand','ignore','paw'];
const jigPhases=['ready','watch','away','sleep','lunge','carry','return','rage','scatter','inspect','won','lost'];
function jigHome(i){
 return {x:106+(i%5)*55+(i>=5?27:0),y:i<5?274:330};
}
function jigCell(i){return {x:181+i%3*54,y:86+Math.floor(i/3)*54}}
function jigStart(v){
 enterRoom(v);stopActivity(v);v.target=null;v.action='';v.scene='jigsaw';
 const order=Array.from({length:9},(_,i)=>i);
 for(let i=8;i;i--){
  const k=Math.floor(Math.random()*(i+1));
  [order[i],order[k]]=[order[k],order[i]];
 }
 v.jigsaw={phase:'ready',t:0,left:jigSeconds,order,done:[],risk:0,stolen:-1,
  origin:{x:0,y:0},notice:0,visits:0,attacks:0,verdict:''};
}
function validJigsaw(v){
 const a=v.jigsaw;
 if(v.scene!=='jigsaw')return a===undefined;
 const n=(x,max)=>Number.isFinite(x)&&x>=0&&x<=max;
 const slots=l=>Array.isArray(l)&&l.length<=9&&new Set(l).size===l.length&&l.every(i=>Number.isInteger(i)&&n(i,8));
 return !!a&&['empty','done'].includes(v.meal)&&jigPhases.includes(a.phase)&&
  n(a.t,100)&&n(a.left,jigSeconds)&&n(a.notice,3)&&n(a.risk,1)&&
  slots(a.order)&&a.order.length===9&&slots(a.done)&&
  Number.isInteger(a.stolen)&&a.stolen>=-1&&a.stolen<9&&!a.done.includes(a.stolen)&&
  (a.phase==='ready'||(a.stolen>=0)===['lunge','carry','return','rage'].includes(a.phase))&&
  n(a.origin?.x,360)&&n(a.origin?.y,360)&&[a.visits,a.attacks].every(i=>Number.isInteger(i)&&n(i,1000))&&
  (['won','inspect'].includes(a.phase)?a.done.length===9&&jigVerdicts.includes(a.verdict):a.done.length<9&&a.verdict==='');
}
function jigBegin(a){
 // The carry preview waits for Start so the player has time to read the controls.
 if(a.stolen>=0)jigPhase(a,'lunge');
 else jigPhase(a,'watch');
}
function jigPhase(a,phase){
 a.phase=phase;a.t=0;a.notice=0;a.risk=0;
}
function jigCanMove(a){return ['watch','sleep','away','carry'].includes(a.phase)}
function jigStruggle(u){
 const beat=2*Math.PI*(3*u+1.1*u*u);
 const lift=smooth(u,0,.12),force=lift*(.62+.38*smooth(u,.15,.72));
 return {lift,sway:9*force*Math.sin(beat),bounce:5*force*Math.sin(beat*2),
  tilt:.24*force*Math.sin(beat+.6),kick:force*Math.sin(beat-1)};
}
function jigPose(a){
 const t=a.t;
 let x=97,y=161;
 if(a.phase==='lunge'){
  const w=smooth(t,0,.42)*(1-smooth(t,.56,1.22));
  x+=(a.origin.x-x)*w;y+=(a.origin.y-y)*w;
 }else if(a.phase==='carry'){
  x-=34*smooth(t,.2,3.1);y-=22*smooth(t,.2,3.1);y+=2*Math.sin(t*6);
  const h=jigHands.get(a);
  if(h?.kind==='cat'&&h.held>0){
   const {lift,sway,bounce}=jigStruggle(h.held);
   x+=lift*(105-x)+sway;y+=lift*(151-y)+bounce;
  }
 }else if(a.phase==='return'){
  const w=1-smooth(t,0,.65);x+=(a.origin.x-x)*w;y+=(a.origin.y-y)*w;
 }else if(a.phase==='rage'){
  const w=smooth(t,0,.25);
  x+=(a.origin.x-x)*(1-w);y+=(a.origin.y-y)*(1-w);
  x+=Math.sin(t*38)*6*smooth(t,.16,.6)+145*smooth(t,.61,1.12);
  y-=46*Math.sin(Math.PI*smooth(t,.6,1.12));
 }else if(a.phase==='scatter'){
  x+=145*(1-smooth(t,.15,1.2));y-=32*Math.sin(Math.PI*smooth(t,.15,1.2));
 }else if(a.phase==='inspect'||a.phase==='won'){
  const w=a.phase==='won'?1:smooth(t,0,.8);
  x+=70*w;y+=w*(-20+5*Math.sin(t*10));
  if(a.phase==='won'){
   x-=(a.verdict==='rub'?22:58)*smooth(t,0,1.1);
   if(a.verdict==='rub')x+=18*Math.sin(t*7)*(1-smooth(t,1,2));
  }
 }
 return {x,y};
}
function jigReturn(a){
 a.origin=jigPose(a);jigPhase(a,'return');jigHands.delete(a);
}
function jigDown(a,pt,ms){
 if(!jigCanMove(a)||jigHands.has(a))return;
 a.notice=0;
 const m=jigPose(a);
 let kind='tile',slot=-1;
 if(a.phase==='carry'&&dist(pt,m)<25)kind='mouth';
 else if(a.phase==='carry'&&Math.hypot((pt.x-m.x+29)/51,(pt.y-m.y-3)/48)<1)kind='cat';
 else{
  slot=a.order.findIndex((_,i)=>i!==a.stolen&&!a.done.includes(i)&&dist(pt,jigHome(i))<29);
  if(slot<0)return;
 }
 jigHands.set(a,{kind,slot,start:pt,pt,ms,held:0,fast:0});
}
function jigMove(a,pt,ms){
 const h=jigHands.get(a);
 if(!h||!jigCanMove(a))return;
 const d=dist(pt,h.pt),dt=Math.max(8,ms-h.ms);
 const speed=1000*d/dt;
 h.ms=ms;h.pt=pt;
 if(h.kind==='cat'){if(pt.y-h.start.y<=24)h.held=0;return}
 if(h.kind==='mouth'){
  if(speed>440)h.fast+=d;
  if(h.fast>=22)return;
  if(dist(pt,h.start)>34)jigReturn(a);
  return;
 }
 // Only motion actually seen by the cat contributes. Integrate distance,
 // not the number of pointer events, and allow a short grace on waking.
 if(a.phase==='watch'&&a.t>.45){
  a.risk=clamp(a.risk+d*clamp((speed-205)/245,0,1)/87,0,1);
  if(a.risk>=1){
   a.stolen=h.slot;a.origin={x:clamp(pt.x,36,320),y:clamp(pt.y-14,76,319)};
   a.attacks++;jigHands.delete(a);jigPhase(a,'lunge');
  }
 }
}
function jigFits(pt,target){
 return Math.min(dist(pt,target),dist({x:pt.x,y:pt.y-14},target))<=26;
}
function jigUp(v,pt,ms){
 const a=v.jigsaw;
 if(!a)return;
 if(pt)jigMove(a,pt,ms);
 const h=jigHands.get(a);
 jigHands.delete(a);
 if(!h||h.kind!=='tile')return;
 const target=jigCell(a.order[h.slot]);
 if(!jigFits(h.pt,target)){
  a.notice=.95;return;
 }
 a.done.push(h.slot);a.notice=0;
 if(a.done.length===9){
  a.verdict=jigVerdicts[Math.floor(Math.random()*jigVerdicts.length)];
  jigPhase(a,'inspect');note(v,diaryLines.play.jigsaw);
 }
}
function tickJigsaw(v,dt){
 const a=v.jigsaw;
 if(a.phase==='ready'||a.phase==='lost')return;
 a.t=Math.min(90,a.t+dt);a.notice=Math.max(0,a.notice-dt);
 if(a.phase==='won')return;
 if(a.phase==='inspect'){
  if(a.t>=2.35)jigPhase(a,'won');
  return;
 }
 const h=jigHands.get(a);
 a.left=Math.max(0,a.left-dt);
 if(a.left<1e-8)a.left=0;
 if(!a.left&&!['rage','scatter'].includes(a.phase)){
  jigHands.delete(a);a.stolen=-1;jigPhase(a,'lost');return;
 }
 if(a.phase==='watch'){
  a.risk=Math.max(0,a.risk-.34*dt);
  if(a.t>=4.8){a.visits++;jigPhase(a,a.visits%2?'away':'sleep')}
 }else if(a.phase==='sleep'||a.phase==='away'){
  if(a.t>=(a.phase==='sleep'?4.3:2.8))jigPhase(a,'watch');
 }else if(a.phase==='lunge'&&a.t>=1.22){
  jigPhase(a,'carry');note(v,diaryLines.play.jigTheft);
 }else if(a.phase==='carry'){
  if(h?.kind==='cat'&&h.pt.y-h.start.y>24){
   h.held+=dt;
   if(h.held>=.85){
    a.origin=jigPose(a);jigHands.delete(a);jigPhase(a,'rage');
   }
  }else{
   if(h)h.held=0;
   if(a.t>=4.8&&!h)jigReturn(a);
  }
 }else if(a.phase==='return'&&a.t>=.68){
  a.stolen=-1;jigPhase(a,'away');
 }else if(a.phase==='rage'&&a.t>=1.12){
  a.origin=jigHome(a.stolen);a.stolen=-1;jigPhase(a,'scatter');note(v,diaryLines.play.jigRage);
 }else if(a.phase==='scatter'&&a.t>=1.55){
  a.done=[];jigPhase(a,'sleep');
 }
}
