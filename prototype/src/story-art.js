// The veranda and the western window have different sills. Keep the scenery
// visible and clip the visitor behind the sill as it rises and ducks away.
const visitorX=view=>Math.min(147,view.right-17);
const rainX=view=>Math.min(158,view.right-17);
function windowVisitor(t,sill,x=147){
 const lift=smooth(t,.3,1.4),leave=smooth(t,3.7,4.94);
 const y=sill-5-Math.round(22*lift)+Math.round(50*leave);
 const fur='#34304b',light='#50495f';
 g.save();g.translate(x-147,0);g.beginPath();g.rect(122,0,54,sill);g.clip();
 // Keep the paws anchored to the sill while scaling the more distant cat.
 g.translate(147,sill);g.scale(.60,.60);g.translate(-147,-sill);
 oval(147,y+24,14,17,fur);
 oval(147,y+15,8,6,ink);
 shape([132,y,134,y-21,146,y-12,159,y-19,161,y],ink,ink,2);
 oval(147,y,17,14,ink);
 shape([135,y-17,136,y-10,141,y-13],light,light,1);
 shape([157,y-16,152,y-12,158,y-9],light,light,1);
 for(const x of [140,154]){
  r(x-3,y-3,6,5,gold);r(x,y-3,2,5,ink);r(x-2,y-3,2,1,cream);
 }
 r(146,y+2,3,2,'#ee9174');
 for(const d of [-1,1]){
  const x=147+d*10,py=sill-2+Math.round(10*(1-smooth(t,.55,1.1)+smooth(t,3.75,4.15)));
  oval(x,py,6,5,fur);
  for(const dx of [-2,1])r(x+dx,py,1,2,light);
 }
 g.restore();
}
// Scenery below the cat, then foreground folds, paws and reflections.
function boxLift(m,t){return m==='new-protest'?8*smooth(t,1.5,2.2)*(1-smooth(t,3,4)):0}
function boxFrontArt(x,y){
 block(x-22,y-7,44,14,'#e39950');r(x-4,y-6,8,12,'#ffda93');
}
function storyRoom(s){
 const {phase:m,time:t}=s.life,h=s.house;
 if(h.paper){
  const size=h.paper===2?14:5;
  block(100-size,72-size,2*size,2*size,'#42354a','#ddaa75');
  for(const d of [-1,1])r(98+d*size,67,4,7,cream);
 }
 if(m==='curtain-hide'||m==='curtain-climb'){
  g.save();g.translate(curtainX(s)-241,0);
  for(let i=0;i<5;i++){
   r(218+11*i,5,11,107+i%2*4,'#c23351');r(219+11*i,5,4,106,'#ef5867');
  }
  r(218,5,55,3,gold);g.restore();
 }
 if(m==='fusuma'){
  const shift=fusumaShift(t);
  block(114,4,91,100,'#46334c');
  block(116-shift,6,87,96,'#fbe3b4','#8f5435');block(183-shift,56,10,15,'#584039');
  for(let i=0;i<4;i++)r(122-shift+i*9,76-i*5,11,9,'#ca9760');
 }
 if(m==='sun-patch'||m==='veranda'){
  const x=roomStories[m][2]+sunStride(s)*(smooth(t,1,2.8)+smooth(t,3.8,5.5)),y=roomStories[m][3];
  g.save();g.globalAlpha=.45;
  for(let i=0;i<7;i++)r(x-22-i*3,y-33+i*6,64,7,'#fff9ac');
  g.restore();
 }
 const view=roomWindow(s);
 if(m==='window-cat')windowVisitor(t,view.sill,visitorX(view));
 if(m==='night-glass'||m==='rain-drop'){
  throughWindow(s.residence,m==='night-glass',({left,top,right,sill,mid})=>{
  const w=right-left,height=sill-top;
  r(left,top,w,height,m==='night-glass'?'#303159':'#8197b6');
  if(m==='night-glass'){
   for(let i=0;i<12;i++)r(left+i*11%w,top+4+(19*i)%35,2,2,cream);
   oval(mid+Math.round(w*.22),top+13,8,8,'#ffe591');g.globalAlpha=.54;
   if(t)cat(mid<130?mid+18:mid-34,sill+7*smooth(t,1.6,2),0,roomCatScale,true);
  }else for(let i=0;i<29;i++)r(left+i*7%w,top+(i*37+t*35)%height,2,6,'#c7f2ff');
  if(m==='rain-drop')oval(rainX(view),rainY(t,view),2,3,cream,'#a6dded');
  });
 }
 if(m==='cushion'||m==='new-pillow'&&!h.sofaPillow){
  const x=m==='cushion'?108:141,y=m==='cushion'?179:212;
  block(x,y,76,38,'#ce5274');block(x+4,y+3,68,31,'#ff9e95',cream);
 }
 if(m==='kotatsu'){
  block(92,164,94,50,'#c0474b');block(99,156,80,31,'#df9856');
  for(let i=0;i<5;i++)r(99+i*17,188,4,25,'#f59962');
 }
 if(m==='new-boxes'||m==='moveMole'||m==='new-protest'){
  for(const x of m==='new-protest'?[148]:unpackBoxes){
   const y=boxFloor-boxLift(m,t);
   block(x-22,y-20,44,25,'#7b4333');boxFrontArt(x,y);
  }
 }
 if(m==='hall-run'){
  for(const y of [264,296])r(0,y,360,4,'#844534');
  for(let x=0;x<360;x+=34)r(x,268,2,28,'#bc7039');
 }
 if(m==='next-room')hallway({door:'open'});
}
// One articulated pose replaces the whole cat. Coordinates below are in
// adult floor pixels, with the working paw on the left before mirroring.
function reachPose(x,y,t,right,dx,dy,effort,glance=false,step=0){
 const size=roomCatScale/.54,high=clamp((-dy/size-9)/29,0,1);
 const rise=effort*high,lean=effort*(1-high);
 const hip=10-7*rise,back=-16-3*rise+2*lean;
 const sx=-10-5*lean,sy=-16-19*rise+5*lean;
 const tx=-12+effort*(12-dx/size),ty=-3+effort*(dy/size+3);
 const length=Math.hypot(tx-sx,ty-sy);
 const ratio=Math.min(1,23/Math.max(1,length));
 const px=sx+(tx-sx)*ratio,py=sy+(ty-sy)*ratio;
 shadow(x,y,23*size,4*size);
 g.save();g.translate(x,y);g.scale(right?-size:size,size);
 const flick=4*Math.sin(t*5);
 const tail=[hip,back,hip+12,back+2,hip+20,back-5,hip+21+flick,back-16,hip+17+flick,back-20];
 shape(tail,null,ink,8);shape(tail,null,catStyle.fur,5);shape(tail.slice(-4),null,catStyle.stripe,5);
 function foot(a,b){
  g.save();g.translate(a,b);g.scale(.54,.54);paw(0,0);g.restore();
 }
 for(const d of [-1,1]){
  const hx=hip+d*6+step*d*4,hy=-3-3*Math.max(0,d*step);
  limb(hip+d*4,back,hx,hy,5,d<0?catStyle.shade:catStyle.fur);foot(hx,hy);
 }
 const braceX=sx-6,braceY=-3-26*rise;
 limb(sx,sy,braceX,braceY,4,catStyle.shade);foot(braceX,braceY);
 limb(hip,back,sx,sy,10);
 oval(hip,back,10,10,catStyle.fur);
 g.save();g.scale(.5,.5);markCat('bowl',hip*2,back*2);g.restore();
 oval(sx-3,sy+1,4,6,catStyle.bib,catStyle.bib);oval(sx,sy-5,8,3,red);
 // Fold at the elbow as the paw comes back under the chest.
 const bend=Math.min(6,Math.max(0,23-length)*.45);
 const ex=(sx+px)/2+bend,ey=(sy+py)/2+3;
 limb(sx+2,sy,ex,ey,4);limb(ex,ey,px,py,4);
 shoulderFur(sx+2,sy,4,2,0);foot(px,py);
 g.save();g.translate(sx-3+10*rise,sy-10+lean*2);
 g.scale(glance?-.54:.54,.54);
 face(0,0,false,glance?.08:.24*rise-.15*lean);
 g.restore();g.restore();
}
function rainY(t,{top,sill}){return top+3+(37+t*35)%(sill-top-6)}
function storyCat(s){
 const {phase:m,time:t,right}=s.life,{x,y}=s.cat,z=roomCatScale;
 const stride=8+Math.floor(s.catTime*13)%4;
 const base=(frame=0,up=0,facing=right)=>{
  shadow(x,y,23,4);cat(x,y-up,frame,z,facing);
 };
 if(!t)return base(stride);
 const reply=s.life.napReply;
 if(pillowStory(m)&&s.house.sofaPillow){
  const elapsed=Math.min(t,roomStories[m][4]-t)-.52;
  if(elapsed<0)return cat(x,y,10,z,right);
  g.save();g.translate(x,y);g.scale(z/.56,z/.56);g.translate(-scratchBowl.x,-scratchBowl.y+4);
  bowlPose({phase:'bowlSleep',time:elapsed,right:false,napReply:reply},{kind:'nap'});
  g.restore();return;
 }
 if(reply&&!goodsEvents[m]){
  const facing=pillowStory(m)?right:true;
  shadow(x,y,23,4);
  g.save();g.translate(Math.round(x),Math.round(y));g.scale(facing?-z:z,z);
  const atlas=coatSheet(catStyle);
  if(reply.kind==='tail'){
   const start=5*152;
   g.drawImage(atlas,start,0,105,136,-77,-127,105,136);
   g.drawImage(atlas,start+105,71,47,65,28,-56,47,65);
   g.save();g.translate(44,-56);
   g.rotate(1.6*(smooth(reply.t,.88,napHit)-smooth(reply.t,1.3,2)));
   g.drawImage(atlas,start+105,0,47,74,-16,-71,47,74);g.restore();
  }else if(reply.kind==='blink'){
   cat(0,0,0,1);slowBlinkFace(sleepingEyes(reply));silentFace(sleepingMouth(reply.t));
  }else{
   cat(0,0,5,1);
   if(reply.kind==='ear')replyFace(reply,-27,-44,0);
  }
  g.restore();return;
 }
 if(goodsEvents[m])return goodsCat(s);
 if(m==='dish-ask'){
  if(s.life.i2Quiet){
   const look=(t>.53&&t<1.16)||(t>1.83&&t<2.64);
   base(look?0:17,look?2:0,look&&s.p.x>x);
   return;
  }
  const call=t>.85&&t<1.65||t>2.2&&t<3.2;
  base(call?2:0,call?2:0,t>.65&&s.p.x>x);
  if(call)bubble('にゃ〜！',x+18,y-62);
  return;
 }
 if(m==='sofa-tease'){
  const at=teaseAt(s),elapsed=t-at;
  const glance=smooth(t,.75,.91)*(1-smooth(elapsed,-.42,-.28));
  const lift=smooth(t,.14,.68)*(1-smooth(elapsed,1.32,1.82));
  if(lift===0)return base(0,0,false);
  // Keep the hind paws at the cat's actual floor position, even for kittens.
  const size=lifeSize(s);
  g.save();g.translate(x,y);g.scale(size,size);
  scratchRoom(sofaStrokeTime(s),lift,glance,elapsed<0);
  g.restore();
  if(glance)bubble('ちらっ',x+51,y-76);
  return;
 }
 if(m==='shoji-poke'||m==='shoji-head'){
  const head=m==='shoji-head',at=head?2.25:teaseAt(s);
  const glance=!head&&t>.75&&t<at-.28;
  const lift=smooth(t,.25,.9)-smooth(t,at+.35,at+.94);
  const peek=smooth(t,at+.32,at+.81)-smooth(t,at+1.63,at+2.18);
  const tap=smooth(t,at-.28,at)-smooth(t,at+.08,at+.3);
  g.save();g.globalAlpha*=1-peek;
  reachPose(x,y,t,false,x-100-5*(1-tap),72-y+5*(1-tap),lift,glance);
  g.restore();
  if(glance)bubble('ちらっ',x+34,y-62);
  if(t>at-.08&&t<at+.14)for(let i=0;i<3;i++)r(92+i*6,62-Math.abs(i-1)*3,2,5,gold);
  if(peek>0){
   g.save();g.globalAlpha*=peek;g.translate(100,72);
   if(head){g.scale(z,z);face(0,0,false,.18*Math.sin(t*5))}
   else{oval(0,0,4,4,catStyle.iris);r(-1,-3,2,6,ink);r(-2,-2,2,2,cream)}
   g.restore();
  }
  return;
 }
 if(m==='tatami-bits'){
  const bx=207-100*smooth(t,.42,2.45);
  for(let i=0;i<3;i++)r(bx+4*i,183-8*Math.abs(Math.sin(t*6+i))*(1-smooth(t,2,3)),4,3,'#977044');
  base(t>1&&x>129?stride:19,18*Math.sin(Math.PI*smooth(t,1,1.64)),false);return;
 }
 if(m==='tatami-edge'){
  const probe=smooth(t,.35,.96)-smooth(t,3.44,3.95);
  return reachPose(x,y,t,false,x-173+3*Math.sin(9*t),-4+Math.sin(9*t),probe);
 }
 if(m==='fusuma'){
  const pull=smooth(t,.16,.8)-smooth(t,3.6,4);
  const step=Math.sin(t*15)*smooth(t,.8,1.1)*(1-smooth(t,3.3,3.6));
  return reachPose(x,y,t,false,x-188+fusumaShift(t),98-y,pull,false,step);
 }
 if(m==='rain-drop'){
  const view=roomWindow(s),drop=rainY(t,view),bat=smooth(drop,view.sill-22,view.sill-8)*(1-smooth(drop,view.sill-7,view.sill-3));
  const reach=bat*smooth(t,0,.35)*(1-smooth(t,4.68,5));
  return reachPose(x,y,t,false,x-rainX(view),drop-y,reach);
 }
 if(m==='cool-floor'||m==='new-explore'){
  g.save();g.translate(x,y);g.scale(1.12,m==='cool-floor'?.64:.78);
  cat(0,0,m==='cool-floor'?5:stride,z,true);g.restore();return;
 }
 if(m==='rug-skid'||m==='drift'){
  if(t<.69||m==='drift'&&t>1.53)base(stride,2*Math.sin(t*27));
  else{
   g.save();g.translate(x,y);g.rotate(m==='drift'?-.52*smooth(t,.78,1.46):0);floorPose({x:0,y:0},{phase:'floorSlide',time:t-.69});g.restore();
  }
  return;
 }
 if(m==='rug-hide'||m==='curtain-hide'||m==='new-hide'||m==='kotatsu'){
  const duration=roomStories[m][4],u=smooth(t,.35,1.4)-smooth(t,duration-1.2,duration-.2);
  // Clip the body behind the cloth rather than showing a second tail.
  g.save();g.globalAlpha*=1-smooth(u,.64,.96);base(8,0,false);g.restore();
  const a=m==='curtain-hide'?'#a62e4c':m==='kotatsu'?'#c0474b':m==='new-hide'?'#a85343':'#347778';
  if(u>0){
   const w=46*u*lifeSize(s);
   const top=m==='curtain-hide'?6:m==='new-hide'?69:y-37;
   r(x-23*lifeSize(s),top,w,y-5-top,a);
   for(let i=0;i<w-5;i+=10)r(x-22*lifeSize(s)+i,top,3,y-6-top,'#ffffff38');
   if(m==='kotatsu'&&t>2)for(const d of [-1,1])oval(x+9*d*lifeSize(s),y-1+2*Math.sin(t*5),4*lifeSize(s),6*lifeSize(s),catStyle.socks);
   else if(u>=.94)limb(x+17*lifeSize(s),y-10,x+32*lifeSize(s),y-19+5*Math.sin(t*6),3);
  }
  return;
 }
 if(m==='curtain-climb'){
  cat(x,y,t>1.85&&t<6.85?0:stride,z,true);
  if(t>1.9&&t<6.85)bubble('にゃぁ…',x-56,43);
  return;
 }
 if(m==='night-glass'||m==='window-cat'){
  const arch=smooth(t,1.3,1.7)-smooth(t,3.2,4.4);
  base(arch>.4?20:0,storyLift(s),false);
  if(arch>.2){
   const tail=[x+11,y-15,x+19,y-19,x+23,y-30,x+20,y-39,x+24,y-44];
   shape(tail,null,ink,7+6*arch);shape(tail,null,catStyle.fur,4+6*arch);
   shape(tail.slice(-4),null,catStyle.stripe,4+6*arch);
  }
  if(t>1.45&&t<2.5)bubble('！',x+40,y-57);
  return;
 }
 if(m==='sun-patch'||m==='veranda'){
  base(t%2.7<.61&&t>2.69?stride:5,0,true);return;
 }
 if(m==='new-boxes'){
  const u=clamp((t%1.6)/.47,0,1);
  base(u<1?22:0,storyLift(s));
  for(const bx of unpackBoxes)boxFrontArt(bx,boxFloor);
  return;
 }
 if(m==='new-protest'||m==='next-room'){
  base(0,0,s.p.x>x);
  if(m==='new-protest'&&t>1.5){
   const lip=boxFloor-boxLift(m,t)-6;
   boxFrontArt(148,lip+6);
   if(dist(s.p,{x:170,y:lip})<48)limb(s.p.x,s.p.y-29,170,lip,4,'#ffbf84');
  }
  if(t>.4&&t<3.3)bubble(m==='new-protest'?'にゃっ！':'にゃ〜',x-25,y-62);
  return;
 }
 if(m==='balcony-watch'){
  const {left,right,y:rail}=layoutFor(s).rail;
  base(0,storyLift(s),s.p.x>x);
  if(s.residence==='loft'){
   // Leave the centre of the railing open for the ladder.
   block(left,12,8,7,'#ec9551');block(right-6,12,7,7,'#ec9551');return;
  }
  block(left,rail,right-left,8,'#a35037');
  for(let i=left+4;i<right-5;i+=16)block(i,rail+8,6,18,'#cc7d44');return;
 }
 if(m==='stair-hide'&&t<2.2){base(0);block(x-19,y-12,38,12,'#914a39');return}
 if(m==='stair-run'||m==='stair-hide'||m==='cushion'){
  const jump=storyLift(s);
  base(jump>2?22:0,jump);return;
 }
 if(m==='hall-run')return base(t<1.6?19:20);
 if(pillowStory(m)){
  return base(t<1.5?19:5);
 }
 base(stride,Math.abs(Math.sin(19*t))*3);
}
