function goodsTower(id,x,y){
 const n=towerLevels[id],step=[0,34,29,25,23][n];
 shadow(x,y+1,30,5);
 block(x-27,y-6,54,10,'#a5653e');r(x-24,y-5,48,4,'#f7c083');
 const top=n===4?0:y-n*step;
 block(x-7,top,14,y-top,'#e7a45e');
 for(let k=top+3;k<y-6;k+=5)r(x-5,k,10,2,'#fff0be');
 if(n===4)block(x-16,0,32,7,'#985334');
 for(let i=1;i<=n;i++){
  const dx=i===n?0:i%2?-5:5,ty=y-step*i;
  block(x-24+dx,ty,48,10,'#ad6545');r(x-21+dx,ty+2,42,3,'#ffc38b');
  block(x-25+dx,ty-4,50,8,i===n?'#2a998e':'#e88856');
  r(x-21+dx,ty-3,42,2,i===n?'#98e4cb':'#ffcf84');
 }
 r(x+17,y-step+10,2,9,ink);oval(x+18,y-step+21,4,4,gold);
}
function goodsBed(id,x,y){
 shadow(x,y+5,36,6);
 if(id==='mat'){
  block(x-33,y-15,66,22,'#b4395c');block(x-31,y-17,62,19,'#ec7181','#963856');
  r(x-26,y-14,52,2,'#ffc59e');
  for(const d of [-1,1])for(const j of [-1,1])r(x+d*29-2,y+j*8-7,4,4,gold);
 }else{
  if(id==='dome'){
   oval(x,y-21,32,28,'#5089ac');oval(x,y-16,24,20,'#37243f');
   for(const d of [-1,1])block(x+17*d-5,y-50,10,9,'#89cada');
  }else oval(x,y-9,34,17,'#288277');
  oval(x,y-3,33,12,id==='dome'?'#609bbb':'#40ad99');
  oval(x,y-5,26,7,cream,'#bd724a');
 }
}
function toyMouse(x,y,motor,right){
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(right?-1:1,1);
 r(6,-3,9,2,'#973749');r(13,-6,2,4,'#973749');
 oval(0,-4,10,6,motor?'#4fb1c7':'#9291bc');oval(-3,-9,4,4,'#ff96a3');
 r(-7,-6,2,2,ink);r(-11,-4,3,3,'#d3385c');
 if(motor){r(2,-7,4,3,gold);r(2,0,5,3,ink)}
 g.restore();
}
function goodsToy(v,id=v.goods.toy){
 const m=v.life.phase,t=v.life.time,c=v.cat,live=t&&goodsEvents[m]?.slot==='toy';
 if(id==='auto'){
  const a=live?Math.min(t,4.3)*4.5:0;
  const x=207+19*Math.cos(a),y=190+10*Math.sin(a);
  oval(207,201,14,6,aqua);block(203,186,8,16,'#f79862');
  limb(207,188,x,y,2);oval(x,y,6,4,'#fa6483');return;
 }
 let x=200,y=202;
 if(live){
  if(m==='mouse-carry'&&t>.35&&t<4.45)return;
  if(m==='mouse-lost'){
   const u=smooth(t,.2,1.42)-smooth(t,3.65,5.24);
   if(u>.93)return;
   x-=144*u;y-=105*u;
  }else if(m!=='mouse-carry'){
   const motor=id==='motor',a=smooth(t,.23,1.32),b=smooth(t,1.72,2.98);
   x+=75*a-(motor?161:140)*b;
   x+=motor?150*smooth(t,3.05,4.28)-64*smooth(t,4.39,5.62):65*smooth(t,3.36,4.65);
  }
 }
 toyMouse(x,y,id==='motor',live&&v.life.right);
}
function drawGood(v,slot,id){
 if(slot==='tower')goodsTower(id,layoutFor(v).tower,147);
 if(slot==='bed')goodsBed(id,layoutFor(v).bed.x,layoutFor(v).bed.y);
 if(slot==='toy')goodsToy(v,id);
}
// The same 58 x 37 carton, tape and shipping mark stay in the owner's hands.
function deliveredCarton(v,x,y){
 g.save();g.translate(Math.round(x)-151,Math.round(y)-208);
 drawGoodsCarton(v,.55,true);g.restore();
}
function drawGoods(v){
 const queued=pendingDeliveries(v).some(p=>p.ship&&p.watch===0);
 if(hasPackage(v,'in')||queued)deliveredCarton(v,parcelDoor.x,parcelDoor.y+24);
 if(!v.goods){if(v.life.openCarton)drawGoodsCarton(v);return}
 const items=displayedGoods(v),p=activeParcel(v),t=p?.elapsed;
 for(const [slot,id] of Object.entries(items)){
  if(!id||p?.id===id&&watchingParcel(v)&&p.watch<unboxTime.placed)continue;
  g.save();
  if(slot==='tower'&&p?.id===id&&watchingParcel(v)&&p.watch>=unboxTime.placed){
   const h=.12+.88*smooth(p.watch,unboxTime.placed,unboxTime.placed+.52);
   g.translate(0,147*(1-h));g.scale(1,h);
  }
  if(p?.id===id&&t<unpack.placed){
   const u=smooth(t,unpack.reveal,unpack.placed);
   g.globalAlpha*=u;
   const spot=inspectionSpot(v);
   const rise=Math.sin(Math.PI*u);
   g.translate((151-spot.x)*(1-u),(176-spot.y)*(1-u)-35*rise);
   g.translate(spot.x,spot.y);g.scale(.26+.74*u,.26+.74*u);g.translate(-spot.x,-spot.y);
  }
  drawGood(v,slot,id);
  // Both ways of installing the small kit lead to this same first inspection.
  if(id==='small'&&p?.id===id&&v.life.phase==='inspection'&&v.life.time<1.6){
   const x=layoutFor(v).tower;
   g.globalAlpha*=Math.sin(Math.PI*v.life.time/1.6);
   spark(x-28,105,5);spark(x+24,97,4);spark(x+33,122,3);
  }
  g.restore();
 }
 if(watchingParcel(v))return;
 drawGoodsCarton(v,t);
}
function cartonLabel(nyamazon,y){
 if(nyamazon)courierMark(11,126,189,true);
 else r(128,y,11,8,cream);
}
// Redraw the near wall over a peeking or sleeping cat, with the same shipping mark.
function cartonOverlay(nyamazon=false){
 block(122,186,58,22,'#e79e53');r(146,188,10,18,'#ffdf9a');
 cartonLabel(nyamazon,192);
}
function drawGoodsCarton(v,t,nyamazon=false){
 if(!t&&((v.closet?.box&&!v.house.goodsBox)||v.life.openCarton))t=unpack.ready;
 nyamazon ||= !!activeParcel(v)?.ship||v.life.openCarton==='ship';
 const inside=['goods-box','inspection'].includes(v.life.phase);
 if(!inside&&!v.life.cartonLeft&&!t)return;
 g.save();
 if(!inside&&!t)g.globalAlpha*=smooth(v.life.cartonLeft,0,.75);
 const open=t?smooth(t,unpack.open,unpack.reveal):1;
 if(t){
  const land=smooth(t,0,.34);
  g.globalAlpha*=smooth(t,0,.14);
  g.translate(0,Math.round(-18*(1-land)-3*Math.sin(Math.PI*smooth(t,.34,.53))));
 }
 shadow(151,208,33,5);
 block(122,171,58,37,'#824631');
 // Two taped flaps fold out from opposite edges, leaving the same opening
 // used for the cat's jump and the front panel that hides its paws.
 for(const side of [-1,1]){
  g.save();g.translate(151+side*27,174);g.scale(-side,1);
  g.rotate(-Math.PI*open);
  block(-2,-5,30-10*open,10,'#ecac63');
  if(open<.6)r(22, -4,5,8,'#ffdf9a');
  g.restore();
 }
 const rim=180+Math.round(open*6);
 block(122,rim,58,208-rim,'#e79e53');r(146,rim+2,10,205-rim,'#ffdf9a');
 cartonLabel(nyamazon,190);
 g.restore();
}
function unpackOwner(v,p){
 const {x,y}=v.p,t=p.watch,a=unboxTime,slot=goodsCatalog[p.id][0];
 const {carry,leave}=parcelRoute(v,t),dest=inspectionSpot(v);
 if(p.ship&&t<a.arrive){
  if(v.life.openCarton)drawGoodsCarton(v);
  if(t<.5){deliveredCarton(v,parcelDoor.x,parcelDoor.y+24);human(v);return}
  const lift=smooth(t,.5,.8)*(1-smooth(t,a.arrive-.3,a.arrive));
  const stride=Math.round(2*Math.sin(17*v.catTime));
  shadow(x,y,16,4);
  g.save();g.translate(Math.round(x),Math.round(y)-Math.abs(stride));
  ownerBody(ownerGender(v),stride,true,false,v.catTime);g.restore();
  const bottom=y+24-22*lift;
  for(const side of [-1,1]){
   limb(x+side*11,y-30,x+side*26,y-21,5,shirt.blue);
   limb(x+side*26,y-21,x+side*28,bottom-14,4,shirt.skin);
  }
  deliveredCarton(v,x,bottom);
  for(const side of [-1,1])oval(x+side*28,bottom-14,4,4,shirt.skin);
  return;
 }
 if(t>=a.arrive&&dist(v.p,parcelRoute(v,t))>3){
  drawGoodsCarton(v,p.elapsed,p.nyamazon||p.ship);human(v);return;
 }
 const reached=dist(v.p,cartonStand)<1;
 const holding=t>=a.lift&&t<a.placed;
 const busy=t<a.lift?reached:t<a.placed+.1;
 const moving=!busy||carry>0&&carry<1||leave>0&&leave<1;
 const stride=moving?Math.round(2.5*Math.sin(v.catTime*17)):0;
 const inFront=y>207||carry>.18&&slot!=='tower';
 if(inFront)drawGoodsCarton(v,p.elapsed,p.nyamazon||p.ship);
 shadow(x,y,16,4);
 g.save();g.translate(Math.round(x),Math.round(y)-Math.abs(stride));
 ownerBody(ownerGender(v),stride,busy,false,v.catTime);
 g.restore();
 if(!inFront)drawGoodsCarton(v,p.elapsed,p.nyamazon||p.ship);
 if(!busy)return;
 const flap=smooth(p.elapsed,unpack.open,unpack.reveal);
 const open=smooth(t,a.open-.6,a.open)*(1-smooth(t,a.peek,a.peek+.55));
 const take=smooth(t,a.lift-.45,a.lift);
 const lift=smooth(t,a.lift,a.lift+.21),put=smooth(t,a.placed-.17,a.placed);
 const release=smooth(t,a.placed,a.placed+.1);
 const loadX=x+26*put,loadY=y-4-17*lift+12*put;
 const emerging=t>=a.lift&&lift<1;
 const small=slot==='toy',tower=slot==='tower';
 const hands=[];
 for(const side of [-1,1]){
  const restX=x+side*14,restY=y-14;
  // Grip each flap near the middle and turn it out around the taped hinge.
  const flapX=151+side*(27-17*Math.cos(Math.PI*flap));
  const flapY=174-17*Math.sin(Math.PI*flap);
  const grip=take*(1-release)*(small&&side===-1?0:1);
  const spread=small?0:tower?12:17;
  const hx=restX+open*(flapX-restX)+grip*(loadX+side*spread-restX);
  const hy=restY+open*(flapY-restY)+grip*(loadY-5-restY);
  const sx=x+side*11,sy=y-30-Math.abs(stride);
  const ex=(sx+hx)/2+side*4,ey=(sy+hy)/2+4;
  limb(sx,sy,ex,ey,5,shirt.blue);limb(ex,ey,hx,hy,4,shirt.skin);
  hands.push([hx,hy]);
 }
 if(holding){
  g.save();
  if(emerging){
   g.beginPath();g.rect(0,0,360,186);g.clip();
  }
  g.translate(loadX,loadY+7*(1-lift));
  g.scale(.12+.88*lift,.12+.88*lift);
  if(tower){
   // Carry the flat base and nested posts, then extend the tower on site.
   block(-14,-8,28,9,'#a5653e');block(-11,-14,22,7,'#e7a45e');
   block(-14,-17,28,5,aqua);
  }else{
   const scale=(small?.85:.55)+(small?.15:.45)*put;
   g.scale(scale,scale);g.translate(-dest.x,-dest.y);
   drawGood(v,slot,p.id);
  }
  g.restore();
 }
 for(const [hx,hy] of hands)oval(hx,hy,4,4,shirt.skin);
}
function drawUnboxing(v,p){
 unpackOwner(v,p);
 const {x,y}=v.cat,t=p.watch,a=unboxTime;
 const peek=smooth(t,a.peek,a.peek+.62)-smooth(t,a.lift-.38,a.lift+.18);
 const steppingBack=goodsCatalog[p.id][0]==='toy'&&t>a.lift&&t<a.lift+.47;
 const moving=steppingBack||t>.22&&t<=a.arrive&&dist(v.cat,{x:207,y:205})>1;
 shadow(x,205,25*lifeSize(v),4);
 const frame=moving?8+Math.floor(v.catTime*11)%4:peek>.45?19:0;
 g.save();g.translate(x,y);
 // Lean over the near edge, with the hind paws planted beside the box.
 g.rotate(-.23*peek);
 cat(0,0,frame,roomCatScale,moving&&!steppingBack&&v.life.right);
 g.restore();
 if(peek>.12){
  cartonOverlay(p.nyamazon||p.ship);
  if(peek>.8)for(const px of [161,171])block(px,183,8,7,catStyle.socks);
 }
}
// Settle against the back wall and look over the shoulder before jumping out.
function cartonCurl(x,y,z,t){
 const c=catStyle,settle=smooth(t,1.22,1.85)-smooth(t,4.22,4.63);
 const look=smooth(t,1.78,2.5)-smooth(t,3.86,4.37);
 g.save();g.translate(x,y-7);g.scale(z/.54,z/.54);
 g.translate(0,2*settle);
 scratchPath([[-22,-9],[-24,-24,-7,-32,9,-29],[20,-27,26,-19,23,-7],[12,-1,-15,-2,-22,-9]],c.fur,ink,1.4);
 if(c.stripe!==c.fur)for(const i of [0,1,2]){
  const a=i*6,b=-29+i*i;
  shape([a-2,b,a+2,b,a-1,b+7,a-3,b+8],c.stripe,null);
 }
 const tip=-15+2*Math.sin(5*t);
 for(const width of [7,5])scratchPath([[19,-17],[17,-11,-3,-10,tip,-14]],null,width===7?ink:c.fur,width);
 shape([tip,-14,tip+4,-13],null,c.stripe,5);
 g.translate(-14+3*look,-24+4*settle-4*look);
 g.scale(.57,.57);
 careHead(-.62+.85*look,.65-.55*look,t>3.2&&t<3.39,t,0,.24*look);
 g.restore();
}
function goodsCat(v){
 const {phase:m,time:t,right}=v.life,{x,y}=v.cat,z=roomCatScale;
 const end=goodsStories[m][4],walkFrame=8+Math.floor(t*11)%4;
 const still=(frame=0,lift=0)=>cat(x,y-lift,frame,z,right);
 if(m==='inspection'){
  const result=verdict(v),sniff=t>.6&&t<1.4||t>2.52&&t<3.3;
  const moving=t>=1.4&&t<2.5||result==='watch'&&t>3.32&&t<4.06;
  if(sniff){
   still(17+Math.floor(t*7)%4);
   bubble('くんくん',x,y-68);
  }else if(t>3.35&&result==='scratch'){
   still(walkFrame);
   for(let i=0;i<5;i++){
    const a=(t*3+i/5)%1;
    r(x-14-25*a,y-11*Math.sin(a*Math.PI),3,2,cream);
   }
  }else if(t>3.35&&result==='rub')still(30);
  else still(moving?walkFrame:0);
  return;
 }
 if(m==='goods-box'){
  const inside=smooth(t,.93,1.45)-smooth(t,4.51,5.08);
  g.save();
  if(inside>0){g.beginPath();g.rect(0,0,360,186);g.clip()}
  if(inside>.9)cartonCurl(x,y,z,t);
  else still(inside?10:0,inside*7);
  g.restore();
  if(t>.9&&t<5.1)cartonOverlay(!!activeParcel(v)?.ship||v.life.openCarton==='ship');
  return;
 }
 if(goodsEvents[m].slot==='tower'){
  const peak=towerRise(v.goods.tower,end/2,end);
  const atTop=147-y>peak-.5;
  if(m==='tower-down'&&t>2&&t<2.4)still(19,-2*Math.sin(t*35));
  else if(m==='tower-down'&&t>3.7)still(walkFrame);
  else still(atTop?(m==='tower-step'?5:0):y<147?10:19);
  if(atTop&&m==='tower-watch')bubble('じーっ',x+45,y-43);
  return;
 }
 if(['mat-knead','mat-curl','bed-chin'].includes(m)){
  const knead=m==='mat-knead',chin=m==='bed-chin';
  g.save();g.translate(x,y);g.scale(z/.56,z/.56);g.translate(-scratchBowl.x,-scratchBowl.y+4);
  bowlPose({phase:knead?'knead':'bowlSleep',time:knead?t:Math.min(t,end-t),right:false,napReply:v.life.napReply},{kind:knead?'knead':'nap'});
  g.restore();
  if(chin)block(x-30,y-4,60,10,'#40ad99');
 }else if(m==='bed-peek'){
  const inside=smooth(t,.3,1.12)-smooth(t,3.84,4.7);
  if(inside<.99)still(17);
  if(inside>0){
   g.save();g.globalAlpha=inside;goodsBed('dome',198,274);
   const u=smooth(t,1.55,2.08)-smooth(t,3.1,3.6);
   if(u>0){g.beginPath();g.rect(176,238,44,33);g.clip();g.translate(x,y+11-29*u);g.scale(z,z);face(0,0,false,.14)}
   g.restore();
  }
 }else if(goodsEvents[m].slot==='bed'){
  const settle=smooth(t,.42,1.3)-smooth(t,end-1.1,end-.3);
  still(settle>.6?5:0,settle*2);
  if(m==='mat-first'&&t>1&&t<3)bubble('♪',x,y-60);
 }else if(m==='toy-spin'){
  const tap=Math.max(0,Math.sin(4.5*t-Math.PI/2));
  still(tap>.3?16:19);
  if(tap>.3){g.save();g.translate(x+20*z,y-6);g.scale(z,z);limb(0,0,14*tap,-10*tap,5);paw(14*tap,-10*tap);g.restore()}
 }else{
  const lost=m==='mouse-lost'&&t>1.6&&t<4;
  still(lost?17:t<.48||t>end-.5?19:walkFrame);
  if(lost&&t>2.2)bubble('…？',x+23,y-55);
  if(m==='mouse-carry'&&t>.35&&t<4.45){
   const lift=smooth(t,.35,.68)-smooth(t,4.12,4.45);
   g.save();g.translate(200+(x+(right?1:-1)*30*z-200)*lift,y-33*z*lift);
   g.scale(1-.4*lift,1-.4*lift);toyMouse(0,0,false,right);g.restore();
  }
 }
}
