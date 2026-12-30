// The cardboard rings and the front wall share one centre with the cat's landing.
function cardboardBowl(){
 const {x,y}=scratchBowl;
 shadow(x,y+9,37,7);
 oval(x,y,34,13,'#a86037');
 oval(x,y-4,37,14,'#d88645');
 oval(x,y-10,38,16,'#ffdda0');
 oval(x,y-10,33,12,'#e7ac69','#ad6839');
 for(let i=0;i<4;i++){
  g.beginPath();g.ellipse(x,y-10,28-i*6,9-i*2,0,0,Math.PI*2);
  g.strokeStyle='#b57240';g.lineWidth=1;g.stroke();
 }
 for(let i=-29;i<=29;i+=3){
  const dy=Math.round(14*Math.sqrt(1-i*i/1300));
  r(x+i,y-10+dy,1,2,'#94512f');
 }
 r(x-17,y+5,34,2,'#f9b154');
 r(x-5,y+5,11,6,'#713e31');
 r(x-3,y+6,7,3,cream);
}
const sleepTail=[24,-26,32,-22,37,-16,38,-9,34,-3,28,0,21,1,14,-1];
// Same impact instants drive the animation, sound and the recorded pose.
function swingNapTail(curl,t,hits=tailHits){
 const extend=smooth(t,.77,1.32)*(1-smooth(t,3.23,3.92));
 let angle=0;
 for(const at of hits){
  const d=t-at;
  angle+=1.99*smooth(d,-.65,-.26)*(1-smooth(d,-.115,0));
  if(d>=0&&d<.2)angle+=.19*Math.sin(Math.PI*d/.2)*(1-d/.2);
 }
 // Rotate each resting segment without stretching it, including on recoil.
 const down=[.62,.8,1.07,1.05,.78,.38,.13];
 const swing=[.06,.32,.78,1.12,1.16,1,.91];
 let x=curl[0],y=curl[1];
 for(let j=0;j<down.length;j++){
  const i=2*j+2,dx=curl[i]-x,dy=curl[i+1]-y;
  x=curl[i];y=curl[i+1];
  const len=Math.hypot(dx,dy),rest=Math.atan2(dy,dx);
  const a=rest+extend*(down[j]-angle*swing[j]-rest);
  curl[i]=curl[i-2]+len*Math.cos(a);
  curl[i+1]=curl[i-1]+len*Math.sin(a);
 }
}
function protestTail(curl,t,hits=tailHits){
 swingNapTail(curl,t,hits);
 const last=hits.findLast(at=>t>=at),age=t-last;
 if(age>=0&&age<.21){
  const x=curl.at(-2),y=curl.at(-1),u=age/.21;
  for(const d of [-1,0,1]){
   const a=1.95+d*.88;
   shape([x+(6+7*u)*Math.cos(a),y+(6+7*u)*Math.sin(a),x+17*Math.cos(a),y+17*Math.sin(a)],null,ink,4);
   shape([x+(6+7*u)*Math.cos(a),y+(6+7*u)*Math.sin(a),x+17*Math.cos(a),y+17*Math.sin(a)],null,gold,2);
  }
 }
}
// Anchor the profile at the nose. The shoulders follow a shallower arc.
function napVisitor(x,y,lean,punch,gender){
 g.save();g.translate(x,y);g.scale(-1,1);
 const skin=shirt.skin;
 g.save();g.translate(10,5);g.rotate(.14*(1-lean));
 shape([-219,-172,-107,-154,-60,-118,-29,-82,-24,-50,-43,-31,-113,-44,-206,-83],shirt.blue,ink,3);
 shape([-180,-104,-72,-83,-78,-73,-181,-94],shirt.stripe,null);
 shape([-122,-51,-97,-51,-82,-59,-76,-74,-82,-89,-100,-96,-125,-93],shirt.light,shirt.shadow,3);
 shape([-71,-56,-58,-83,-18,-78,-12,-36,-45,-32],skin,ink,3);
 shape([-74,-57,-60,-86,-52,-80,-62,-49],shirt.shadow,ink,2);
 g.restore();
 g.rotate(.58+.27*lean-punch*.33);
 ownerProfile(gender,2.5);
 g.restore();
}
const bowlBreath=t=>Math.sin(t*2.8);
function closeCardboardBowl(){
 const {x,y}=scratchBowl;
 g.save();g.translate(x,y);g.scale(1/2.06,1/2.06)
 shadow(0,19,76,14);
 function disc(cy,w,h,fill,border=ink){
  for(let i=-h;i<=h;i++){
   const d=Math.round(w*Math.sqrt(1-(i/(h+.25))**2));
   r(-d,i+cy,d*2+1,1,border);
   if(Math.abs(i)>h-2)continue;
   const inner=Math.round((w-2)*Math.sqrt(1-(i/(h-1.75))**2));
   r(-inner,i+cy,inner*2+1,1,fill);
  }
 }
 disc(0,70,27,'#a86037');
 disc(-8,76,29,'#d88645');
 disc(-21,78,33,'#ffdda0');
 disc(-21,68,25,'#e7ac69','#ad6839');
 for(let i=0;i<4;i++){
  const u=58-i*13,v=19-i*4;
  for(let a=0;a<360;a++){
   const theta=Math.PI*a/180;
   r(u*Math.cos(theta),-21+v*Math.sin(theta),2,1,'#b57240')
  }
 }
 for(let i=-60;i<=60;i+=6){
  const dy=Math.round(29*Math.sqrt(1-i*i/5500));
  r(i,-22+dy,2,3,'#94512f');
 }
 r(-35,11,70,4,'#f9b154');r(-10,11,22,12,'#713e31');r(-6,13,14,6,cream);
 g.restore()
}

// Rasterise the close-up on one shared two-pixel grid. Keep lettering crisp.
let napGrid;
function drawNapClose(s){
 const a=s.diary.sniff,p=s.napTouch,right=s.life.right,kind=a?a.nap:p.pet;
 const t=a?(a.tried?a.t:0):p.t;
 const elapsed=a?a.t:s.catTime;
 const belly=!a&&p.active&&kind==='belly'?smooth(p.total,0,75):0;
 const peek=!a&&p.active&&kind==='peek'&&t<.83;
 const lift=kind==='push'?smooth(t,.82,1.26)*(1-smooth(t,1.65,2.32)):
  kind==='swat'?smooth(t,.91,1.1)*(1-smooth(t,1.14,1.43)):0;
 const wake=kind==='swat'&&t>.88||kind==='bite'||kind==='leave';
 if(!napGrid){
  napGrid=document.createElement('canvas');
  napGrid.width=napGrid.height=180;
 }
 const target=g;
 g=napGrid.getContext('2d');
 g.save();g.imageSmoothingEnabled=false;g.scale(.5,.5);
 try{
 // The blue rug remains under the bowl in both orientations.
 r(0,0,360,360,'#28717c');
 for(let i=0;i<44;i++){const x=(i*73)%355,y=(i*137)%354;r(x,y,5,2,'#327f86');r(x+3,y+4,6,2,'#216872')}
 for(const y of [17,338]){
  r(0,y,360,4,'#185362');
  for(let x=0;x<360;x+=15)r(x,y+1,9,2,'#f4c27b');
 }
 g.save();g.translate(180,250);g.scale(4.12,4.12);g.translate(-scratchBowl.x,-scratchBowl.y);
 closeCardboardBowl();
 bowlPose({phase:'bowlSleep',time:2+elapsed,right},{kind,t,belly,peek,wake,lift});
 g.restore();
 g.save();
 if(right){g.translate(360,0);g.scale(-1,1)}
 if(a){
  const retreat=kind==='swat'?smooth(t,1.14,1.39):kind==='push'?(.13*smooth(t,1.19,1.51)+.87*smooth(t,1.65,2.1)):smooth(t,2.26,3.13);
  const lean=a.tried?smooth(t,.04,.91)*(1-retreat):0;
  const nest=lean*Math.sin(Math.max(0,t-.91)*8);
  const noseX=210+127*(1-lean),noseY=159-167*(1-lean)**2-27*(1-lean)+2*nest;
  napVisitor(noseX,noseY,lean,kind==='swat'?retreat:0,ownerGender(s));
  if(lean>.7&&kind!=='swat'&&kind!=='push'){
   for(let j=0;j<3;j++){
    const u=(t*2+j/3)%1;
    r(noseX-22+13*u-4*j,noseY-5-13*u,3,5,cream);
   }
  }
  if(lift)napPaw(t,lift,elapsed,kind==='swat');
 }else if(p.active&&t<1.4){
  const bite=kind==='bite',withdraw=smooth(t,bite?.48:.66,1.34);
  const x=bite?118:right?360-p.x:p.x,y=bite?191:p.y;
  sleeve(x+140*withdraw,y-158*withdraw,-.72,1.75);
  if(bite&&t<.46){
   // Re-enter the sleeping head's local coordinates above the fingers.
   g.save();g.translate(180,250-4.12*4);g.scale(4.12*.56,4.12*.56);
   g.translate(-26,Math.round(-32+bowlBreath(2+elapsed)));g.rotate(.13);
   oval(-3,11,5,3,ink);
   r(-3,10,5,2,shirt.skin);canine(r,-6,9,true,-1);
   g.restore();spark(137,188,7);
  }
 }
 g.restore();
 }finally{g.restore();g=target}
 g.save();g.imageSmoothingEnabled=false;g.drawImage(napGrid,0,0,360,360);g.restore();
 if(kind==='tail'&&tailHits.some(at=>t>=at&&t<at+.34))
  printLabel('バタン！',right?74:286,300,25,ink,127,1.9);
 if(kind==='swat'&&t>=1.1&&t<1.45)printLabel('ぺしっ！',right?252:108,65,22,ink,104,1.7);
 if(!a&&isPurring(s))heart(right?87:273,108-18*t);
}
function napSwing(a){
 if(a?.kind!=='tail')return 0;
 const t=a.t;
 return smooth(t,.24,.86)-smooth(t,.91,napHit)-.15*Math.sin(Math.PI*smooth(t,napHit,napHit+.22));
}
function bowlPose(l,response,size=1){
 const nap=l.phase==='bowlSleep',t=l.time;
 const tuck=nap?smooth(t,.04,1.16):0;
 const breath=tuck*bowlBreath(t);
 const knead=response?.kind==='knead';
 const active=knead?t>.35&&t<4.5:!nap&&scratchStroke(t)>=0&&t<3.5;
 const beat=(t%scratchCycle)/scratchBeat,cycle=beat*Math.PI;
 const sway=active?Math.sin(cycle):0;
 const hip=20+6*sway-7*tuck,top=-35+3*sway+9*tuck+breath;
 const close=nap&&!!response;
 const headX=(close?-30:-23)+4*tuck,headY=(close?-49:-45)+Math.abs(sway)*4+17*tuck+breath;
 g.save();g.translate(scratchBowl.x,scratchBowl.y-4);g.scale((l.right?-.56:.56)*size,.56*size);
 // A raised tail follows the hips, then folds around the resting paws.
 const raised=[hip+11,top-breath,40,top+4-breath,46,-40,46,-49,44,-58,46,-66,49,-72,54,-73+3*Math.sin(5*t)];
 const curl=raised.map((n,i)=>n+(sleepTail[i]-n)*tuck);
 if(response?.kind==='tail')protestTail(curl,response.t);
 const reply=l.napReply;
 if(reply?.kind==='tail'){
  // Reuse the curled tail's hinged segments, striking once and curling back.
  const time=reply.t+tailHits[0]-napHit;
  protestTail(curl,time+1.35*smooth(reply.t,1.29,1.94),[tailHits[0]]);
 }
 function tail(){
  shape(curl,null,ink,14);shape(curl,null,catStyle.fur,10);
  shape(curl.slice(-4),null,catStyle.stripe,9);
 }
 if(tuck<.7)tail();
 oval(hip,top,24,23,catStyle.fur);
 limb(hip,top,-11,-30+7*tuck,21);
 oval(hip+4,top+11,16,13,catStyle.fur);
 markCat('bowl',hip,top);
 if(!response?.belly)paw(hip-2,-7);
 oval(close?-17:-13,-25+5*tuck,9,12,catStyle.bib,catStyle.bib);
 for(const d of [-1,1]){
  if(response?.belly||d===1&&response?.lift>0)continue;
  const p=(beat+(d===1?1:0))%2;
  const pull=active?Math.sin((p-.5)*Math.PI):0;
  const x=(close?-27:-23)+d*11+(knead?2:13)*pull+10*tuck;
  const y=-4+d*4+4*pull-(active&&p>1?8*Math.sin((p-1)*Math.PI):0);
  const sx=-12+d*8,sy=-26+7*tuck;
  limb(sx,sy,x,y,7);
  if(d===1)shoulderFur(sx,sy,7);
  paw(x,y);
  if(active&&!knead&&p<.68){
   for(const k of [-1,1])r(x-11,y+3*k,7,2,'#fff2cd');
   r(x-15,y-5,3,3,gold);
  }
 }
 oval(close?-23:-15,headY+18,15,5,red);oval(close?-23:-14,headY+21,4,4,gold);
 const roll=response?.belly||0;
 if(roll){
  oval(10,-24,Math.round(23*roll),Math.round(18*roll),catStyle.bib,catStyle.bib);
  for(const sign of [-1,1]){
   const y=-24+sign*roll*15;
   limb(19,-24,28,y,7);
   rollFoot(28,y,.95,false,sign);
   limb(-3,-23,3,y,6);rollFoot(3,y,.81,true,sign);
  }
 }
 const ear=response?.kind==='ear'?Math.max(0,...[1.12,1.61].map(at=>1-Math.abs(response.t-at)/.14)):0;
 if(roll){
  g.save();g.translate(headX,headY);g.rotate(.13-.74*roll);careHead(-.32,.25,true,t);g.restore();
 }else if(reply)replyFace(reply,headX,headY,.31);
 else face(headX,headY,nap&&t>.57&&!response?.wake,(close?.13:.17+.14*tuck)-.74*roll,0,0,ear,response?.peek);
 if(tuck>=.7)tail();
 g.restore();
 if(nap&&!response&&t>1.3&&(!reply||reply.kind==='still')){
  const u=(t-1.3)%2;
  printLabel('z',scratchBowl.x+15+Math.round(3*u),scratchBowl.y-37-Math.round(u*6),11,cream,16,.75);
  if(u>.7)printLabel('Z',scratchBowl.x+27,scratchBowl.y-49-Math.round(u*4),14,cream,18,.75);
 }
}
function fixturesArt(h){
 cardboardBowl();
 // Bowl and the tray stay clear of the room's route to the dish.
 shadow(163,145,18,5);block(146,134,35,13,'#3687ba');
 block(145,129,37,12,cream);r(149,132,29,6,h.water?'#4fd6ec':'#428eae');
 r(151,139,24,3,'#75c4d0');r(152,133,10,2,'white');
 if(h.water)spark(179,127,4);
 shadow(322,268,35,6);
 block(291,230,65,41,'#387d89');block(290,224,67,39,'#71d6ca');
 block(294,227,59,30,'#cf9664');r(298,232,51,22,'#f9da96');
 for(let i=0;i<24;i++)r(301+i*17%46,233+i*5%20,2,2,i%2?'#b88154':cream);
 if(!h.tray)for(let i=0;i<3;i++)if((h.bits??7)&1<<i)oval(307+i*15,238+i%2*8,4,3,'#965842','#754230');
 r(295,259,57,3,'#b3f2de');r(307,264,31,2,'#64b9b5');
 for(const q of h.sand||[]){
  shadow(q.x,q.y+3,5,2);
  r(q.x-3,q.y-2,7,6,'#913d34');r(q.x-2,q.y-2,5,4,'#fff6d4');r(q.x-2,q.y-3,3,3,'white');
 }
}
// Torn threads stay on the upholstered front, between the piping and the seam.
function scuffMarks(){
 for(const [x,y,depth] of [[26,79,14],[34,77,18],[42,78,15]]){
  const bottom=y+depth;
  shape([x+1,y-1,x,y+5,x-4,bottom-3,x-8,bottom+1,x-5,bottom-5],ink,ink,1);
  shape([x,y,x-3,bottom-6,x-8,bottom],null,'#ffdd9e',1.8);
  r(x-4,y+4,2,1,'#fff1d9');r(x-3,bottom-4,3,1,'#fff1d9');
 }
}
function scuffDetail(){
 // Repeat the same crop without a player, cat or notification covering it.
 const x=43,y=160;
 g.save();
 for(const [a,b,radius] of [[32,103,3],[36,111,5],[x,y,41]]){
  g.beginPath();g.arc(a,b,radius,0,Math.PI*2);g.fillStyle=cream;g.fill();
  g.lineWidth=2;g.strokeStyle=ink;g.stroke();
 }
 g.beginPath();g.arc(x,y,37,0,Math.PI*2);g.clip();
 g.translate(x,y);g.scale(2.22,2.22);g.translate(-31,-85);
 g.drawImage(home,0,0,360,144,0,0,360,110);scuffMarks();g.restore();
}
// A low, folded pose. The sofa masks the top of the head and shoulders.
// The tail belongs to the same silhouette and lifts as the cat springs out.
function underCouch(t,exit=0){
 const size=roomCatScale/.54;
 g.save();g.translate(47,104);g.scale(size,size);g.translate(-47,-104);
 const rise=smooth(exit,0,.32),tip=Math.round(Math.sin(t*5)*4*(1-rise));
 const y=104+14*rise;
 shadow(45,y+5,29,4);
 g.save();
 const clear=smooth(rise,.12,.8);
 g.beginPath();g.rect(15,97-32*clear,56+20*clear,35+32*clear);g.clip();
 g.translate(47+7*rise,y);
 oval(-5,-4,17,9+Math.round(3*rise),catStyle.fur);
 markCat('sofa');
 oval(-13,-1,7,6,catStyle.fur);
 oval(-10,4,4,2,catStyle.socks,ink);
 oval(10,4,5,3,catStyle.socks,ink);
 g.save();g.translate(12+4*rise,-7-4*rise);g.scale(-.51,.51);
 face(0,0,false,-.05);g.restore();
 if(clear<1){g.globalAlpha=1-clear;r(-32,97-y,56,8,'#23162d50')}
 g.restore();
 const root=31+7*rise,mid=25+4*rise,end=14+12*rise;
 const lift=32*rise;
 shape([root,y-1,mid,111-lift*.5,end+4,114-lift,end-5,111+tip-lift],null,ink,8);
 shape([root,y-1,mid,111-lift*.5,end+4,114-lift,end-5,111+tip-lift],null,catStyle.fur,5);
 shape([end+4,114-lift,end-5,111+tip-lift],null,catStyle.stripe,5);
 r(mid-2,109-lift*.5,4,4,catStyle.stripe);g.restore();
}
function scoopView(s,finished=false){
 const h=finished?{bits:0,raked:7}:s.house;
 g.fillStyle='#141224b3';g.fillRect(0,0,360,360);
 block(17,47,326,271,'#377689');block(14,33,332,269,'#69cfc6');
 block(24,44,312,246,'#307485');block(31,54,298,228,'#df9c63');
 r(36,63,288,213,'#f5d395');
 for(let i=0;i<440;i++){
  const x=39+(i*73+i*i)%280,y=67+i*61%205;
  r(x,y,i%5+1,i%3+1,['#efb67e','#fff1bc','#d99663'][i%3]);
 }
 for(let i=0;i<3;i++){
  if(h.raked&1<<i){
   for(let j=0;j<9;j++){
    r(43+i*91,105+j*19,90,2,'#dc9e66');r(44+i*91,107+j*19,89,3,'#fff0b9');
   }
  }
  if(!(h.bits&1<<i))continue;
  const {x,y}=clumps[i];
  shadow(x,y+8,25,10);
  for(const [a,b] of [[-8,-4],[8,-7],[13,5],[-12,5],[1,7]])oval(x+a,y+b,10,8,'#a86849','#84452f');
  for(let j=0;j<14;j++)r(x-16+j*7%31,y-11+j*5%19,4,3,j%2?'#de9657':'#f5b675');
 }
 block(104,304,152,8,'#9ee2c6');
 if(finished){bubble('きれいになった。',180,31);return}
 bubble(h.bits?'固まった砂をすくう':'砂を左右にならす',180,31);
 const {x,y}=press?.tool??scoopHeads.get(h)??scoopRest;
 const grip=scoopHandle({x,y}),scoopLength=Math.hypot(grip.x-x,grip.y-y);
 g.save();g.translate(x,y);g.rotate(Math.atan2(x-grip.x,grip.y-y));
 block(-6,14,13,scoopLength,shirt.blue);
 r(-3,24,3,Math.max(1,scoopLength-36),'#9cd3ed');
 block(-22,-15,44,41,'#d25b49');
 for(let i=-12;i<16;i+=8)r(i,-10,3,27,'#ffb573');
 g.translate(0,scoopLength);
 block(-11,-21,23,44,press?.grip?'#ffb449':gold);
 r(-7,-17,5,33,'#fff2bc');
 for(let i=-9;i<=9;i+=9)r(1,i,7,3,'#d18336');
 g.restore();
}
function toolFingers({x,y},z,angle=0){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(z,z)
 block(-5,-5,11,11,shirt.skin);r(-3,-3,6,2,'#ffdeaa')
 r(-2,1,1,3,'#c4794e');r(1,1,1,3,'#c4794e')
 r(3,-3,4,4,ink);r(3,-2,3,2,shirt.skin)
 g.restore()
}
// Move both feet with the grip. Choose the nearer clear side, keeping the
// shoulders within a bent arm of the handle even at the edges of the screen.
const cleaningSteps=new WeakMap();
// Direct input targets the head. Keep its decorative handle on the canvas.
function visibleHandle(head){
 const {x,y}=floorHandle(head);
 return {x:clamp(x,10,350),y:clamp(y,12,348)};
}
function cleaningOwner(v,head,inside=false){
 const grip=visibleHandle(head),key=inside?v.kitchen:v.house;
 const prev=cleaningSteps.get(key),cat=inside?(v.kitchen.dodge||kitchenCatPose(key)):v.cat;
 let {x,y}=grip;
 function stand(side){
  const fx=clamp(x+32*side,21,339),fy=clamp(y+27,63,356);
  const blocked=p=>Math.abs(fx-p.x)<40&&p.y>fy-74&&p.y<fy+22;
  const edge=Math.abs(fx-x)<21||Math.sign(fx-x)!==side;
  const shaft=Math.sign(head.x-x)===side&&Math.abs(head.x-x)>22;
  const cost=(edge?150:0)+(blocked(head)?40:0)+(cat&&blocked(cat)?75:0)+(shaft?28:0)+
   (prev&&prev.side!==side?20:0);
  return {side,fx,fy,cost};
 }
 const l=stand(-1),rgt=stand(1);
 const target=l.cost<rgt.cost?l:rgt;
 let {side,fx,fy}=target;
 const vacuum=v.chore==='vacuum'&&!inside;
 // Let the feet catch up to the nozzle, never the other way round. Only
 // the drawing lags. Collisions and pickup still trace every pointer move.
 const dt=(v.catTime||0)-prev?.at;
 if(vacuum&&prev?.vacuum&&dt>=0&&dt<.4){
  const dx=fx-prev.fx,dy=fy-prev.fy,d=Math.hypot(dx,dy);
  const step=Math.min(1,dt*(335+5*d)/Math.max(d,.01));
  fx=prev.fx+dx*step;fy=prev.fy+dy*step;
  // Face the grip when the body has actually stepped around it.
  side=Math.abs(fx-x)<6?prev.side:Math.sign(fx-x);
  const shoulder={x:fx-11*side,y:fy-30};
  const reach=Math.min(1,29/Math.max(1,dist(shoulder,grip)));
  x=shoulder.x+(x-shoulder.x)*reach;
  y=shoulder.y+(y-shoulder.y)*reach;
 }
 const moved=prev?Math.min(8,Math.hypot(prev.fx-fx,prev.fy-fy)):0;
 const walk=(prev?.walk||0)+moved*.16;
 cleaningSteps.set(key,{fx,fy,walk,side,at:v.catTime||0,vacuum,hand:{x,y}});
 const stride=moved?Math.round(3*Math.sin(walk)):0;
 shadow(fx,fy,18,5);g.save();g.translate(fx,fy);g.scale(-side,1);
 g.save();g.beginPath();g.rect(-40,-80,80,85);g.rect(10,-32,14,22);g.clip('evenodd');
 ownerBody(ownerGender(v),stride,false,false,v.catTime||0);g.restore();
 const tx=(fx-x)*side,ty=y-fy;
 const ex=(tx+11)/2+2,ey=(ty-30)/2+6;
 limb(11,-30,ex,ey,6,shirt.blue);limb(ex,ey,tx,ty,5,shirt.blue);
 shape([ex-2,ey-2,ex+2,ey+1],null,shirt.stripe,3);
 g.restore();
}
const vacuumPulse=new WeakMap();
function floorTool(head,mop,house){
 const {x,y}=head,grip=(!mop&&cleaningSteps.get(house)?.hand)||visibleHandle(head);
 shape([x,y,grip.x,grip.y],null,midnight,8);
 shape([x,y,grip.x,grip.y],null,'#a2a7b8',4);
 if(mop){
  block(x-25,y-11,50,23,'#9ff6df');r(x-19,y-9,3,19,aqua);r(x+16,y-9,3,19,aqua);
  r(x-12,y+5,25,3,'#4ab9ae');
 }else{
  block(x-22,y-8,44,18,'#bd354c');r(x-17,y-5,33,4,'#ff8d79');const elapsed=s.catTime-vacuumPulse.get(house);
  r(x-17,y+5,33,2,elapsed<.32?cream:midnight);
  if(elapsed<.32)for(const offset of [-13,0,13]){
   const py=y+18-Math.floor(elapsed*25);
   r(x+offset-1,py,3,4,cream);r(x+offset-2,py+1,5,1,gold);
  }
 }
 block(x-9,y-15,16,13,mop?aqua:'#b93340');
 g.save();g.translate(grip.x,grip.y);g.rotate(Math.atan2(grip.x-x,y-grip.y));
 block(-8,-12,17,30,gold);r(-5,-9,5,20,'#fff2bc');r(-6,10,13,4,'#dd7f36');
 g.restore();
 toolFingers(grip,1.35,Math.atan2(grip.x-x,y-grip.y));
}
// Sitting front-on leaves a visible lap, even in the small room view.
function seatedOwner(x,y,devoted,gender){
 g.save();g.translate(x,y);shadow(0,0,35,6);
 block(-19,-48,38,42,shirt.shadow);r(-15,-43,30,31,shirt.blue);
 r(-15,-35,30,6,shirt.stripe);r(-15,-28,30,1,shirt.light);
 for(const sign of [-1,1]){
  const a=sign*22;
  oval(a,-13,12,14,'#374978');block(a-8,-4,17,9,shirt.stripe);r(a-6,0,13,2,'#e6954c');
  // Hands rest on the knees. The thumbs point in towards the lap.
  g.save();g.scale(sign,1);
  limb(21,-41,29,-28,7,shirt.blue);
  shape([24,-27,33,-29],null,shirt.stripe,2);
  shape([25,-25,31,-25,31,-19,28,-15,23,-15,22,-17,23,-20,20,-19,20,-22],
   shirt.skin,ink,1.8);
  r(26,-24,3,2,'#ffe5b8');r(25,-18,1,3,'#cb7652');r(28,-19,1,3,'#cb7652');
  g.restore();
 }
 g.imageSmoothingEnabled=false;
 g.drawImage(ownerHead(gender,false,devoted),-24,-75);
 if(devoted){
  shape([19,-61,15,-65,16,-68,19,-67,22,-68,23,-65],'#f45064',ink,1);
 }
 g.restore();
}
// The forepaws curl towards the chin and the hind feet splay past the hocks.
// Project the flanks, belly and paws from the same roll about the spine.
function wormTurn(t){
 const pass=center=>(smooth(t,center-.81,center-.1)+smooth(t,center+.1,center+.81))*.5;
 return 1-2*pass(1.9)+2*pass(3.7)-2*pass(5.6);
}
// One timeline for both close-ups. The second paw lags half a beat only
// when the grab selected alternating kicks. Drawing never consumes RNG.
const kickPairTimes=[.67,1,1.33,2.11,2.42],kickAlternateTimes=[.67,1.025,1.38,2.14,2.49];
function kickMotion(t,alternate){
 const times=alternate?kickAlternateTimes:kickPairTimes;
 function stroke(delay){
  let value=0;
  for(const at of times){
   const z=t-at-delay;
   value=Math.max(value,smooth(z,-.126,0)*(1-smooth(z,.048,.214)));
  }
  return value;
 }
 const near=stroke(0),far=alternate?stroke(.1775):near;
 const impact=Math.max(stroke(.037),alternate?stroke(.2145):0);
 return {near,far,impact};
}
// Scene coordinates use the approved 626-unit pose. The ankle and knee
// follow the moving hip. Only the far paw passes behind the sleeve.
function drawKickCat(t,alternate,right,trap){
 const c=catStyle,{near:a,far:b,impact:hit}=kickMotion(t,alternate);
 const x=Math.round((a+b)*2.7+1.8*Math.sin(t*3)),y=Math.round(-2*(a+b)+2*Math.sin(4*t));
 const bite=trap?smooth(t,2.75,2.91)*(1-smooth(t,3.02,3.2)):0;
 const release=smooth(t,3.08,3.4);
 const scale=trap?.54:.48;
 g.save();g.translate(180,trap?169:202);g.scale(right?-scale:scale,scale);g.translate(-313,-300);
 g.lineCap='round';g.lineJoin='round';
 const path=(points,fill,w=10,edge=ink)=>scratchPath(points,fill,edge,w);
 const line=(points,col=ink,w=10)=>scratchPath(points,null,col,w);
 scratchOval(301,380,201,63,'#14112b45');
 // The tail sweeps more slowly than the feet.
 const u=24*Math.sin(t*3.2-.8)+6*Math.cos(t*6),v=7*Math.sin(t*4);
 const tail=[[423,259],[511,246+v,576,202+u]];
 line(tail,ink,73);line(tail,c.fur,54);
 for(const f of [.52,.72,1]){
  const tx=423+176*f-23*f*f,ty=259+2*f*(1-f)*(-13+v)+(u-57)*f*f;
  g.save();g.translate(tx,ty);g.rotate(Math.atan2(2*(1-f)*(-13+v)+2*f*(-44+u-v),176-46*f));
  if(f===1)line([[-18,0],[0,0]],c.stripe,53);
  else scratchPath([[-18,-26],[6,-26],[15,1,4,26],[-6,26],[-3,-4,-18,-26]],c.stripe,null);
  g.restore();
 }
 // Far hock and toes.
 {
  const hx=400+x-6*b,hy=411+y+14*b,tx=306+x-39*b,ty=428+y+18*b;
  path([[326+x,314+y],[483+x,320+y,hx+27,hy-20],[hx+23,hy+12,hx-4,hy+18],
   [hx-43,ty+28,tx+24,ty+23],[tx-11,ty+22,tx-9,ty-21,tx+22,ty-24],[hx-38,hy-29]],c.shade);
  g.save();g.clip();
  scratchOval(tx+20,ty+2,48,35,c.socks);scratchOval(tx+20,ty+2,48,35,'#39273c1c');
  for(const i of [0,1])line([[tx+11+13*i,ty+10+7*i],[tx+15+13*i,ty+7*i,tx+22+13*i,ty-1+7*i]],c.toes,4);
  g.restore();
 }
 g.save();g.translate(x,y);
 path([[195,230],[278,130,387,181],[449,205,499,269,465,344],[443,391,351,398],[265,360],[192,356]],c.fur);
 g.clip();
 for(const stripe of [[[248,166],[269,183,280,213],[283,165]],[[301,158],[318,179,330,208],[336,207],[337,156]],[[359,157],[366,211],[381,210,391,168]],[[405,168],[411,204],[445,218],[437,177]]])scratchPath(stripe,c.stripe,null);
 scratchPath([[235,365],[277,330,302,269],[337,237,390,259],[407,412]],c.bib,null);
 g.restore();
 // Collar, far foreleg and hand.
 line([[212,211],[239,276],[190,340]],ink,33);
 line([[212,211],[239,276],[190,340]],red,17);
 scratchOval(230,269,13,13,gold,ink,6);
 line([[263,344],[207,371],[146,366]],ink,54);line([[263,344],[207,371],[146,366]],c.shade,35);
 scratchOval(143,366,31,27,c.socks,ink,9);
 g.save();g.translate(158*release,225*release);
 path([[149,443],[119,425,88,402,96,380],[102,374,111,378],[103,355,115,351],[124,348,133,352],[128,336,147,336],[160,327,178,338],[203,359],[234,398],[166,450]],'#ffd0a3');
 for(const [xx,yy] of [[107,376],[124,350],[149,336]])line([[xx,yy],[xx+28,yy+30]],ink,6);
 g.translate(197,423);g.rotate(.92+.063*hit);
 path([[-7,-49],[550,-49],[550,49],[-7,49]],shirt.blue);
 scratchPath([[17,27],[550,27],[550,44],[17,44]],shirt.shadow,null);
 path([[-7,-54],[-20,0,-7,54],[23,54],[13,0,23,-54]],shirt.blue);
 scratchPath([[-5,-49],[-15,0,-5,49],[4,49],[-6,0,4,-49]],shirt.stripe,null);
 g.restore();
 // Near forepaw holds the wrist while the shoulders stay relaxed.
 g.save();g.translate(-13*release,14*release+3*hit);
 path([[269,274],[324,325,269,347],[213,389],[178,404,154,378,181,350],[218,311,245,301]],c.fur);
 g.save();g.clip();scratchOval(176,380,50,51,c.socks);g.restore();
 for(const i of [0,1])line([[174+i*11,376+i*8],[176+i*11,368+i*8,181+i*11,367+i*8]],c.toes,4);
 g.restore();
 // Rounded thigh, forward knee, low hock and a flattened contact edge.
 {
  const kx=314+x-17*a,ky=288+y+10*a,hx=405+x-21*a,hy=397+y+10*a;
  const tx=294+x-53*a-5*hit,ty=372+y+32*a;
  const thigh=[[390+x,231+y],[345+x,223+y,kx,ky-36,kx,ky],
   [kx,ky+47,kx+40-12*a,ky+63-12*a],[tx+18,ty-31,tx+6,ty-15],
   [tx-13,ty+18,tx+19,ty+22],[tx+41,ty+24,hx-19,hy+8],[hx+4,hy+9,hx+15,hy-6],
   [467+x,381+y,503+x,289+y,451+x,234+y],[426+x,191+y,366+x,176+y]];
  scratchPath(thigh,c.fur,null);
  g.save();g.clip();
  scratchPath([[tx-13,ty-45],[tx+51,ty-39],[tx+65,ty-15,tx+58,ty+4],[tx+55,ty+34],[tx-14,ty+34]],c.socks,null);
  line([[tx+7,ty+4],[tx+11,ty-6,tx+20,ty-8]],c.toes,4);
  line([[tx+16,ty+15],[tx+20,ty+5,tx+29,ty+4]],c.toes,4);
  g.translate(x,y);
  for(const stripe of [[[391,231],[446,229,476,256],[474,276],[430,242,391,239]],[[401,266],[451,270,486,307],[479,331],[447,296,401,275]],[[418,312],[451,319,468,349],[453,369],[437,335,418,322]]])scratchPath(stripe,c.stripe,null);
  g.restore();line(thigh);
  line([[hx+15,hy-6],[hx+4-8*a,hy-35,hx+8-2*a,hy-57]],ink,9);
 }
 const blink=Math.max(...[.72,2.18].map(n=>smooth(t,n-.085,n-.008)*(1-smooth(t,n+.044,n+.127))));
 g.translate(132+6*bite,263+3*hit+16*bite-9*release);
 g.rotate(-.66+.07*release);g.scale(4.35,4.35);
 careHead(0,.1,Math.max(blink,bite),t,0,.12*hit);
 g.restore();
}
function drawTrapClose(s){
 const {x,y}=s.cat,clock=s.life.time;
 // Keep the floor directly under the cat when cutting to the close camera.

 r(0,0,360,360,'#f5ac63');
 g.save();g.translate(180,174);g.scale(3.95,3.95);g.translate(-x-2,-y+20);
 roomBase();g.restore();
 drawKickCat(clock,s.life.alternateKick,s.life.right,true);
 if(clock<trapKick)bubble('がしっ！',180,48);
 else if(clock<trapBite-.08)bubble('ケリケリッ！',180,48);
 else if(clock>=trapBite&&clock<trapRelease)bubble('ガブッ！',180,48);
}
function trapArm(s){
 const t=s.life.time;
 // Coordinates in the same mirrored space as the gripping paws.
 if(!canReachBelly(s))return; // Earlier recordings could start across the room.
 const offset=bellyOffset(s),sign=s.life.right?-1:1;
 const shoulderX=offset.x/(.69*sign),shoulderY=offset.y/.69;
 const reach=smooth(t,0,.23);
 const direction=Math.atan2(shoulderY,shoulderX);
 const arm=Math.max(0,Math.hypot(shoulderX,shoulderY)-23)*reach;
 const cuffX=shoulderX-arm*Math.cos(direction),cuffY=shoulderY-arm*Math.sin(direction);
 limb(shoulderX,shoulderY,cuffX,cuffY,8,shirt.blue);
 g.save();g.translate(cuffX,cuffY);g.rotate(direction);
 block(-25,-8,28,17,shirt.skin);oval(-23,0,9,8,shirt.skin);
 block(-4,-10,10,21,shirt.blue);r(-2,-8,2,17,shirt.stripe);
 g.restore();
}
// Local profile for the care close-ups. Project the far cheek and ear around
// the skull as the nose turns. The collar belongs to the shoulders, not the jaw.
function careHead(turn,down,shut,t,lick=0,ear=0){
 const c=catStyle, line=ink, nx=8*turn, ny=down*3;
 const edge=1.65;
 // Ears swivel at their roots. Keep the nearer ear visible above the temple.
 for(const d of [-1,1]){
  const far=d*turn,tip=d*(17-3*far+1.4*down+4*ear)+.7*Math.sin(4*t+d);
  const top=-25+7*ear+4*down+3*far+1.3*Math.cos(t*4+d);
  shape([d*5,-13,tip-d*2,top,tip,top,tip+d*2,top+5,d*21,-4],c.fur,line,edge);
  shape([d*10,-12,tip,top+4,d*18,-8],c.ear,null);
 }
 // Continuous cheek outline. Paint markings inside it, leaving the neck free
 // to pass behind the chin at every angle.
 const outline=[-22,1,-20,-7,-15,-12,-9,-15,0,-16,9,-15,15,-12,20,-7,22,1,
  21,7,16,12,9+nx*.28,15,nx*.42,16,-9+nx*.28,15,-16,12,-21,7];
 shape(outline,c.fur,null);
 g.save();g.clip();
 shape([-23,6,nx-10,3+ny,nx-6,ny,nx-2,-5+ny,nx,-6+ny,nx+3,-4+ny,
  nx+7,1+ny,nx+11,3+ny,23,6,21,17,-22,17],c.muzzle,null);
 if(c.fur!==c.stripe){
  for(const d of [-1,0,1]){
   const x=nx*.68+d*9, y=(d?-7:-5)+ny;
   shape([x-2,-17,x+2,-17,x+2,y-2,x,y,x-2,y-1],c.stripe,null);
  }
  for(const d of [-1,1]){
   for(const y of [-2,2])shape([d*23,y-2,d*15+nx*.65,y,d*23,y+1],c.stripe,null);
  }
 }
 g.restore();shape([...outline,...outline.slice(0,2)],null,line,edge);
 for(const d of [-1,1]){
  const far=d*turn, x=nx*.88+d*9, y=ny+.55*far;
  g.save();g.translate(x,y);g.scale(1-.26*far,1);
  if(shut===true||shut>=.94){
   shape([-4,-.6,-2,1,1,1.3,4,-.6],null,line,1.8);
  }else{
   if(shut)g.scale(1,1-shut);
   oval(0,0,5,5,c.iris,line);oval(0,0,3,4,line,line);r(-2,-3,2,2,cream);
  }
  g.restore();
  for(const h of [0,1]){
   const b=6+ny*.55+h*3;
   shape([nx*.7+d*10,b,d*(25-3*far),b+(h?2:-1)],null,line,1.05);
  }
 }
 const x=nx*1.12,y=ny+5;
 if(lick>0)oval(x,y+4+lick,3,2+lick,'#ff7990','#962e4b');
 shape([x-2,y,x+2,y,x,y+2],line,null);
 shape([x-3.5,y+3,x-2,y+4,x,y+2,x+2,y+4,x+3.5,y+3],null,line,1.2);
}
function restingHead(t,roll,closed,bite=0,sit=0,nod=0,walk=0){
 // X points from the head to the haunches. The bell follows gravity while
 // the nose leads the turn. Fur bridges the base of the skull and the bib.
 const c=catStyle;
 shape([3,-9,16,-10,19,0,16,10,3,9],c.fur,null);

 const bell=7*roll;
 shape([11,-10,14,-5,15,0,14,5,11,10],null,ink,4);
 shape([11,-10,14,-5,15,0,14,5,11,10],null,red,2.5);
 oval(16-Math.abs(roll),bell,2.6,2.6,gold);r(16-Math.abs(roll),bell,2,1,ink);
 g.save();
 g.rotate(-Math.PI/2+.74*roll+.11*bite);
 g.scale(.79,.77);
 careHead(-.81*roll+.83*walk,(.34+.25*Math.abs(roll))*(1-sit)+.63*nod*sit,closed,t);
 g.restore();
}
function toeBeans(c){
  for(const d of [-1,1]){
   g.save();g.translate(d*4.12,-2.18);g.rotate(d*.39);scratchOval(0,0,1.03,1.43,c.toePad);g.restore();
   g.save();g.translate(d*1.48,-4.21);g.rotate(d*.13);scratchOval(0,0,1.1,1.56,c.toePad);g.restore();
  }
  scratchPath([[-3.62,2.75],[-3.68,1.06,-2.22,1.15,-1.89,.05],[-1.22,-1.78,1.22,-1.78,1.89,.05],[2.3,1.17,3.75,1.18,3.62,2.75],[3.47,4.24,2.14,4.6,1.3,4.01],[.47,4.92,-.47,4.92,-1.3,4.01],[-2.13,4.61,-3.62,4.25,-3.62,2.75]],c.pad,null);
}
function rollFoot(x,y,k,front,side,roll=0,plant=0,flex=0){
 const opacity=g.globalAlpha,c=catStyle,face=Math.max(0,Math.cos(roll))*(1-plant);
 const spread=smooth(face,.18,.91);
 const yaw=side*(front?-.52:1.03);
 const turn=(side<0?0:Math.PI)-yaw;
 g.save();g.translate(x,y);g.scale(k,k);
 // The toes stay together as the wrist turns. Only expose the sole towards the camera.
 const axis=(roll>0?Math.PI:0);
 const delta=Math.atan2(Math.sin(turn-axis),Math.cos(turn-axis));
 g.rotate(axis+delta*spread-plant*(Math.PI/2-.07)+flex);
 const h=front?.93:1.06;
 g.scale(1,h);
 const top=-6.7-.9*spread;
 scratchPath([[-6.7,1.3],[-7.7,-3,-5.3,top+1,-3.5,top+1],[-2.2,top-.4,-1,top-.5,0,top+.1],
 [1.9,top-.55,2.8,top,3.7,top+1],[6.8,top+1.4,7.6,-1,6.4,2.2],
 [5.1,8.8,-5.7,9,-6.7,1.3]],c.socks,ink,1.8);
 if(spread<.67){
  g.globalAlpha*=1-smooth(spread,.12,.67);
  for(const d of [-1,1])scratchPath([[d*2.35,top+.54],[d*2.1,top+3.36]],null,c.toes,1.05);
  g.globalAlpha=opacity;
 }
 if(face>.43){
  g.globalAlpha*=smooth(face,.43,.77);
  g.translate(0,-2.6*(1-face));g.scale(1,.36+.64*face);
  toeBeans(c);
 }
 g.restore();
}
function wormPose(s){

 const {time:clock,right,phase}=s.life,{x,y}=s.cat;
 const trap=phase==='wormTrap',t=trap?1.9:clock;
 // As the cat settles, the hip opens and the tail follows the shoulder.
 const land=s.life.land??0;
 const u=s.life.vineTime??2, sit=1-smooth(u,.53,1.52),nod=s.life.visitSniff??smooth(u,.30,.99);
 const walk=s.life.walk??0,step=s.life.step??0;
 const seated=sit*land*(1-walk);
 const grace=1-smooth(u,.52,1.73), tilt=1.64*sit+1.47*walk;
 const grip=trap?smooth(clock,.1,trapGrab)*(1-smooth(clock,trapRelease,2.59)):0;
 const bite=trap?smooth(clock,trapBite-.14,trapBite)*(1-smooth(clock,trapRelease,2.5)):0;
 const lead=s.life.land===undefined?0:.055;
 const chest=wormTurn(t+.1+lead),hip=wormTurn(t-.1-lead),tail=wormTurn(t-.35);
 const bend=(chest+hip)/2,curl=Math.abs(bend),breath=Math.sin(t*2.6);
 const length=35-4*curl-5*land,depth=18+breath-2*curl+land;
 const gather=grip*smooth(clock,.25,.5)*(1-smooth(clock,2.22,2.5));
 const coil=gather;
 const spine=q=>bend*(7*q*q-3)+(hip-chest)*q*2+coil*5*Math.max(0,q)**2;
 const angle=q=>1.49*(bend+.5*(hip-chest)*q);
 // As the rib cage rolls, the back travels across the floor opposite the paws.
 const cy=y-20-8*bend;
 shadow(x,cy+9+10*land,34-6*land,8);
 g.save();g.translate(x+2,cy);
 g.scale(right?-.69:.69,.69);const rot=.09*(hip-chest)-.07*bend+tilt;
 g.rotate(rot);
 const local=(x,y)=>[x*Math.cos(rot)+y*Math.sin(rot),y*Math.cos(rot)-x*Math.sin(rot)];
 const blend=(a,b,k)=>a+(b-a)*k;
 const tailPath=[];
 for(let i=0;i<=15;i++){
  const f=i/15;
  const [tx,ty]=local((21+45*f-16*f*f)*(1-2*walk),13+28*f-32*f*f-7*f**4-36*f*walk);
  tailPath.push(blend(22+31*f+5*Math.sin(f*Math.PI),tx,grace),
   blend(spine(.8)-f*f*22*tail-6*Math.sin(f*Math.PI)+f*3*Math.sin(t*2)-gather*f*f*(5+7*Math.sin(clock*3.5)),ty,grace));
 }
 shape(tailPath,null,ink,12);shape(tailPath,null,catStyle.fur,8);
 shape(tailPath.slice(-8),null,catStyle.stripe,8);
 const grasp=trap?[]:null;
 function leg(front,side){
  const q=front?-.47:.54,a=angle(q),v=Math.sin(a),w=Math.cos(a);
  const near=-side*v,fold=Math.abs(v);
  let ax=front?-15:21,ay=spine(q)+side*(front?9:10)*w+3*v;
  let px=front?-8+side*2+fold*4+near*6:36-fold*13-near*6;
  let py=spine(q)+side*(front?15:22)*w+(front?26:29)*v+side*3*fold;
  if(land){
   const [sx,sy]=local(side*(front?-12:19)*(1-walk)+(front?14:-19)*walk,front?-4:9);
   ax=blend(ax,sx,land);ay=blend(ay,sy,land);
   const stride=side*(front?1:-1)*walk;
   const footX=side*(front?-10-5*nod:21)*(1-walk)+(front?15:-19)*walk;
   const [lx,ly]=local(footX+stride*10*Math.sin(step), (front?27:23)-8*Math.max(0,stride*Math.cos(step)));
   px=blend(px,lx,land);py=blend(py,ly,land);
  }
  // The room-scale paws gather only until the camera cuts to the grab.
  if(grip){
   px=blend(px,front?9+side*1.6:25,grip);
   py=blend(py,front?side*10.6+2:side*16,grip);
  }
  const release=trap?smooth(clock,trapRelease,2.62)*(1-smooth(clock,2.68,trapEnd)):0;
  if(front){
   px-=release*(side>0?9:2);py+=release*(side>0?10:4);
  }
  const mx=blend(front?-10:26-fold*4,px,land)+(front?0:grip*5);
  const my=ay+(py-ay)*.55+side*grip*(front?3:7);
  // Outline the whole leg before filling it so a foreshortened wrist
  // doesn't leave a dark ring immediately behind the white paw.
  g.save();
  if(!front&&body.length&&!land){
   // Let the belly fur cover the inside of both thighs while the outer
   // leg and kicking paws pass in front. Keep the player's sleeve intact.
   g.beginPath();g.rect(-80,-80,160,160);
   const cover=1-smooth(fold,.25,.85);
   for(let i=0;i<bib.length;i+=2){
    const q=(bib[i]-3)/length;
    g[i?'lineTo':'moveTo'](bib[i],spine(q)+(bib[i+1]-spine(q))*cover);
   }
   g.closePath();g.clip('evenodd');
  }
  if(front&&body.length&&!land){
   // Keep the shoulder coat continuous inside the torso. Only draw
   // the exposed section of the arm outside the rib cage.
   g.beginPath();g.rect(-100,-100,200,200);
   for(let j=0;j<bib.length;j+=2)g[j?'lineTo':'moveTo'](bib[j],bib[j+1]);
   g.closePath();g.clip('evenodd');
  }
  for(const inset of [0,2]){
   g.save();
   if(!inset&&front&&body.length&&!land){
    g.beginPath();g.rect(-100,-100,200,200);
    for(let j=0;j<body.length;j+=2)g[j?'lineTo':'moveTo'](body[j],body[j+1]);
    g.closePath();g.clip('evenodd');
   }
   const color=inset?catStyle.fur:ink;
   limbLayer(ax,ay,mx,my,(front?7-1.2*seated:9)-inset,color);
   limbLayer(mx,my,px,py,(front?6-.8*seated:7)-inset,color);g.restore();
  }
  // Continue the coat over the shoulder and hip, without a dark cap on
  // each joint. Clip the merge to the torso even when a paw kicks out.
  if(body.length){
   g.save();g.beginPath();
   for(let i=0;i<body.length;i+=2)g[i?'lineTo':'moveTo'](body[i],body[i+1]);
   g.closePath();g.clip();
   shoulderFur(ax,ay,front?7.7-1.2*seated:9,front?-3:4,-3*v-side*w*(front?.45:2));
   g.restore();
  }
  g.restore();
  function drawFoot(){
   // When the wrist folds across the chest, occlude the fur under the wrist.
   if(front&&body.length&&!land){
    const reach=trap ? (side>0 ? .38 : .28)*grip : smooth(near,.14,.85);
    if(reach>0){
     const ex=px+reach*(ax-px),ey=py+reach*(ay-py);
     if(trap)limbLayer(ex,ey,px,py,6,ink);
     limbLayer(ex,ey,px,py,4.8,trap?catStyle.socks:catStyle.fur);
    }
   }
   // Only the kicking shin passes over the hand. Keep the hip markings fixed.
   if(!front&&trap&&grip>0){
    const ex=px+(mx-px)*grip,ey=py+(my-py)*grip;
    limbLayer(ex,ey,px,py,6.5,ink);
    limbLayer(ex,ey,px,py,5,catStyle.fur);
   }
   // The pads turn in against the player's arm during a grab or kick.
   const tuck=front?grip:grip*.88;
   rollFoot(px,py,front ? .87+(side<0 ? .16*release : 0) : .94,front,side,a-side*1.32*tuck,land,front?0:-side*grip*1.23);
   if(front&&grip>.75){
    // Join the sock to the back of the paw, clear of the curled toes.
    limbLayer(px-6*grip,py,px-3,py,3.2*smooth(grip,.75,1),catStyle.socks);
   }
  }
  if(trap)grasp.push(drawFoot);else drawFoot();

 }
 // Hide the far pair behind the flank and bring both pairs forward on the back.
 const body=[],bib=[];
 const behind=(front,side)=>(land>.78?!front:side*Math.sin(angle(front?-.47:.54))>.36);
 for(const front of [false,true])for(const side of [-1,1]){
  if(behind(front,side)||front&&side*Math.sin(angle(-.47))>.18&&land===0)leg(front,side);
 }
 // The edge of the white patch disappears around the side of the torso.
 for(const side of [-1,1])for(let j=-22;j<=22;j++){
  const q=j*side/22,h=depth*Math.sqrt(1-q*q);
  body.push(3+length*q,spine(q)+side*h);
  // The underside is one continuous coat patch on the torso. Follow
  // the flank into the groin, leaving both legs in their outer coat.
  const u=q*(q>0?.97:.87),r=depth*Math.sqrt(1-u*u)-1;
  const width=(.94+.36*Math.max(q,0))*Math.sqrt(1-q**6);
  const hipPatch=.94+.12*smooth(q,.02,.28)-.39*smooth(q,.39,.63)+.42*smooth(q,.63,.83)+side*.052*Math.sin(15*q)+.055*Math.sin(53*q);
  const visible=smooth(q,0,.3)*(1-smooth(Math.abs(Math.sin(angle(u))),.32,.90));
  const turn=angle(u)*(1-smooth(land,.23,1))-1.48*walk;const phi=clamp(turn+side*(width+(hipPatch-width)*visible),-Math.PI/2,Math.PI/2);
  const neck=smooth(-q,.07,.46)*(1-land);
  const edge=spine(u)+r*Math.sin(phi);
  const throat=spine(u)+r*Math.sin(clamp(turn*.81+side*(.22+.21*smooth(q,-.65,-.25)+.03*Math.sin(q*37)),-1.57,1.57));
  bib.push(3+length*u,edge+(throat-edge)*neck);
 }
 shape(body,catStyle.fur,ink,2.5);
 for(const q of [.06,.29,.52]){
  const h=(depth-2)*Math.sqrt(1-q*q),px=3+length*q;
  for(const side of [-1,1]){
   const project=a=>spine(q)+h*Math.sin(clamp(angle(q)+side*a,-Math.PI/2,Math.PI/2));
   const base=project(2.25),end=project(1.04);
   if(Math.abs(base-end)>1)shape([px,base,px-2,end],null,catStyle.stripe,4);
  }
 }
 shape(bib,catStyle.bib,null);

 if(curl<.54){
  const n=spine(.22)+14*Math.sin(angle(.22));
  r(9,n-2,3,3,catStyle.belly);r(11,n-1,2,2,catStyle.navel);
 }
 // Blend the far shoulder into the coat as it passes behind the flank.
 if(!land)for(const side of [-1,1]){
  const v=Math.sin(angle(-.47)),amount=smooth(side*v,.12,.31);
  if(!amount)continue;
  g.save();g.beginPath();g.rect(-80,-80,160,160);
  for(let j=0;j<bib.length;j+=2)g[j?'lineTo':'moveTo'](bib[j],bib[j+1]);
  g.closePath();g.clip('evenodd');
  const ax=-15,ay=spine(-.47)+side*9*Math.cos(angle(-.47))+3*v;
  const py=spine(-.47)+side*15*Math.cos(angle(-.47))+26*v+side*3*Math.abs(v);
  g.beginPath();
  for(let j=0;j<body.length;j+=2)g[j?"lineTo":"moveTo"](body[j],body[j+1]+side*1.65);
  g.closePath();g.clip();
  g.globalAlpha*=amount;
  limbLayer(ax,ay,-10,ay+(py-ay)*.55,4.6,catStyle.fur);
  g.restore();
 }

 for(const front of [false,true])for(const side of [-1,1]){
  if(!behind(front,side)){
   g.save();
   if(front&&!land){
    const reveal=smooth(side*Math.sin(angle(-.47)),.18,.36);
    if(reveal>0){
     g.beginPath();g.rect(-100,-100,200,200);
     for(let j=0;j<body.length;j+=2){
      const q=(body[j]-3)/length;
      const y=spine(q)+(body[j+1]-spine(q))*reveal;
      g[j?'lineTo':'moveTo'](body[j],y);
     }
     g.closePath();g.clip('evenodd');
    }
   }
   leg(front,side);
   g.restore();
  }
 }
 // The sleeve covers the shoulders, then the paws close over the cuff.
 if(trap){
  trapArm(s);
  for(const drawFoot of grasp)drawFoot();
 }
 g.save();
 if(land){
  const [hx,hy]=local(30*walk-18*(s.life.visitSniff??smooth(u,.64,1.19)),-28+24*nod+17*walk);
  g.translate(blend(-length+2,hx,land),blend(spine(-1)+2*chest,hy,land));
  g.rotate(1.57*sit-tilt+.07*sit);

  // Anchor the chin at the neckline as the seated head comes forward.
  const portrait=1+.35*seated;
  g.translate(-15*(portrait-1),0);
  g.scale(portrait,portrait);
  restingHead(u,1-sit,nod>.76,0,sit,nod,walk);
 }else{
  g.translate(-length+2+10*bite,spine(-1)+2*chest+2*bite);
  restingHead(clock,trap?0:wormTurn(t-.04+lead*4),!trap||clock<.21||bite>.6,bite);
 }
 g.restore();
 if(bite>.75&&clock<trapBite+.23){
  for(const sign of [-1,1])shape([-17,sign*10,-14,sign*16,-10,sign*13,-7,sign*20],null,gold,3);
 }
 g.restore();
}
function lapPose(s){
 const {p,life:l}=s,t=l.time,m=l.phase,x=p.x,y=p.y;
 seatedOwner(x,y,s.devoted??(!!s.diary&&progress(s.diary).level===titles.length),ownerGender(s));
 blanketFeet(s);
 if(m==='sitDown'||m==='lapHop'){
  const jump=m==='lapHop'?clamp((lapHopTime(l)-.18)/.55,0,1):0;
  const miss=l.retryLap&&t>.18&&t<.62?15*Math.sin(Math.PI*(t-.18)/.44):0;
  shadow(s.cat.x,s.cat.y,23,4);
  cat(s.cat.x,s.cat.y-miss-24*jump-33*Math.sin(jump*Math.PI),jump||miss?10:m==='lapHop'?19:8+Math.floor(t*9)%4,roomCatScale,l.right);
  return;
 }
 const belly=m==='bellyUp',u=belly?smooth(t,.42,1.66):0;
 const settle=belly?1:smooth(t,.07,1.03);
 const turn=Math.sin(Math.PI*u),breath=Math.sin(t*2.62);
 g.save();g.translate(x+2,y-20-6*turn+Math.round(breath));g.scale(.69*lifeSize(s),.69*lifeSize(s));
 g.rotate((1-settle)*.23-.13*turn);
 // Tail unwinds as the pelvis rolls and all four pads turn towards the viewer.
 const swing=napSwing(l.napReply);
 const tailX=35+11*u,tailY=7+10*u+Math.round(2*Math.sin(t*2));
 limb(24,0,tailX,-3,6);
 g.save();g.translate(tailX,-3);g.rotate(belly?-1.95*swing:0);
 limb(0,0,3,tailY+3,6,catStyle.stripe);g.restore();
 if(u>.02){
  for(const sign of [-1,1]){
   const knee=sign*(8+11*u),ankle=sign*(10+15*u);
   limb(13,sign*6,25,knee,8);limb(25,knee,34,ankle,7);
   rollFoot(36,ankle,.98,false,sign);
  }
 }
 oval(4,1,33,18+Math.round(breath),catStyle.fur);
 markCat('lap');
 const w=15+Math.round(11*u),h=7+Math.round(10*u+breath);
 oval(5,7-7*u,w,h,catStyle.bib,catStyle.bib);
 if(u>.6){oval(24,0,11,9*smooth(u,.6,1),catStyle.bib,null);r(13,-2,3,3,catStyle.belly);r(15,-1,2,2,catStyle.navel)}
 if(u<1){
  const curl=smooth(u,0,1),tip=tailX+3;
  const bend=18+(tip-18)*curl,by=17+(tailY-17)*curl+3*turn;
  const at=l.napReply?.kind==='tail'?l.napReply.t:0;
  const reach=smooth(at,.2,.64)-smooth(at,1.31,2.04);
  g.save();g.translate(tip,tailY);g.rotate(-2.04*reach-1.28*swing);g.translate(-tip,-tailY);
  limb(tip,tailY,bend,by,7);limb(bend,by,-8+(tip+8)*curl,by,7,catStyle.stripe);
  g.restore();
 }
 // Roll the ears out towards the left knee, with the chin on the chest side.
 const hx=-26-7*u+Math.sin(settle*Math.PI)*8;
 g.save();g.translate(hx,2-9*(1-settle)-3*turn);g.scale(.77,.77);
 const angle=-.19-(Math.PI/2-.19)*u-.52*Math.sin(settle*Math.PI);
 if(l.napReply)replyFace(l.napReply,0,0,angle);
 else{
  g.rotate(angle);
  careHead(-.45*(1-u),.34,settle>.69,t);
 }
 g.restore();
 for(const sign of [-1,1]){
  const a=-6+sign*2,b=5+sign*(6+10*u)-5*u;
  limb(-16,sign*8,a,b,6);
  if(u<.5)paw(a,b);else rollFoot(a,b,.84,true,sign);
 }
 g.restore();
 if((!l.napReply||l.napReply.kind==='still')&&t>(belly?1.8:1.2)&&t%3>.6)printLabel('Z z',x+40,y-51-Math.floor(t%3*3),13,ink);
}
function sideways(c,l,invited){
 if(!invited&&l.time<.32)return underCouch(0,l.time);
 const u=clamp((l.time-.33)/.63,0,1),up=Math.sin(Math.PI*u);
 const arch=smooth(l.time,0,.32)*(1-smooth(l.time,.91,1.26));
 if(l.time>1.28){
  shadow(c.x,c.y,24,4);cat(c.x,c.y,0,roomCatScale,l.right);
  if(invited&&l.time>1.53)bubble('にゃっ？',c.x,c.y-73);
  return;
 }
 shadow(c.x,c.y,24-6*up,4);
 g.save();g.translate(c.x,c.y-35*up);g.scale(l.right?-roomCatScale:roomCatScale,roomCatScale);
 const top=-38-17*arch,swing=Math.sin(u*Math.PI*2)*9;
 limb(27,top+14,43,top-4,7);limb(43,top-4,47,top-32,7);
 limb(47,top-32,39,top-41,7,catStyle.stripe);r(38,top-20,14,6,catStyle.stripe);
 for(const side of [-1,1])for(const near of [-1,1]){
  const a=side*27,b=a+near*9+side*up*12+swing;
  limb(a,top+14,b,-7-up*6,7,near<0?catStyle.shade:catStyle.fur);paw(b,-5-up*6);
 }
 shape([-32,top+19,-30,top-1,-19,top-13,-6,top-18,8,top-18,24,top-10,36,top+1,38,top+20,26,top+28,9,top+20,-6,top+18,-20,top+28,-33,top+26],catStyle.fur,ink,3);
 shape([-17,top+22,-6,top+12,9,top+13,23,top+23,7,top+19,-6,top+17],catStyle.bib,catStyle.bib);
 markCat('sideJump',top);
 limb(-23,top+9,-33,-35,9);
 face(-34,-40-5*arch,false,-.09);
 g.restore();
}
// The near rim hides the bottoms of the paws in every pose.
function trayRim(){
 block(291,255,65,15,'#39929a');r(293,257,61,4,'#79e3ca');r(297,264,54,2,'#227379');
}
function rainbowPatch(t,cover){
 const colours=['#ff6a98','#ff9d4b','#ffed78','#57eab3','#62cfff','#9e88ff','#ef97fc'];
 const x=306,y=246;
 // Only coloured tiles are drawn, even on the first and last frames.
 for(let j=0;j<3;j++)for(let i=0;i<5;i++){
  if(!j&&(i===0||i===4))continue;
  const buried=i+j*2<cover*9;
  r(x+i*3,y+j*3,3,3,buried?(j===0?cream:'#ebc181'):colours[(i+2*j+Math.floor(t*5))%7]);
 }
 if(cover<.95)for(let i=0;i<2;i++){
  const a=1+Math.round(2*(.5+.5*Math.sin(t*8+i*3)));
  const u=x-1+16*i,v=y+2-5*i;
  r(u-a,v,2*a+1,1,'white');r(u,v-a,1,2*a+1,'white');
 }
}
function drawRelief(s){
 const t=s.life.time,h=s.house;
 const turn=smooth(t,.88,settleAt)-smooth(t,turnBack,inspectAt);
 const sit=smooth(t,1.36,2.04)*(1-smooth(t,turnBack,turnBack+.45));
 const side=1-2*turn,high=h.highSeat;
 const rake=t<.88?Math.sin(Math.PI*clamp((t-(t<.42?0:.42))/.42,0,1)):0;
 const sniff=smooth(t,inspectAt-.35,inspectAt+.18)*(1-smooth(t,sniffStop-.14,sniffStop+.22));
 const motion=flehmenMotion(h.afterSniff?t-sniffStop:0);
 const hip=side*19,front=-side*15,top=-31+(high?-10:13)*sit;
 const headY=-51-(high?25:8)*sit+15*sniff+sniff*2*Math.sin(t*19)-17*motion.lift+3*rake;
 const tailY=top-28+sit*(high?22:7)+Math.sin(t*4)*2;
 g.save();g.translate(323,253);g.scale(.58*lifeSize(s),.58*lifeSize(s));
 limb(hip,top,side*38,top-10,8);
 limb(side*38,top-10,side*49,tailY,7);
 limb(side*49,tailY,side*54,tailY-3,6,catStyle.stripe);
 // Hocks fold toward the chest while both front paws stay planted.
 for(const k of [-1,1]){
  const x=hip+k*9;
  limb(x,top,x-side*5,-7,9);paw(x-side*5,-5);
 }
 oval(hip,top,19,19,catStyle.fur);
 const shoulder=-34-(high?14:2)*sit;
 limb(hip,top,front,shoulder,21);
 markCat('relief',hip,top,side);
 const fx=-side*21;
 limb(front,shoulder,fx,headY,14);
 oval(front,shoulder+5,8,13,catStyle.bib,catStyle.bib);
 for(const k of [-1,1]){
  const x=front+k*9,step=k===(t<.42?-1:1)?rake:0;
  const stride=7*Math.sin(turn*Math.PI)*k;
  limb(x,shoulder+6,x-12*step+stride,-6-10*step,7);
  shoulderFur(x,shoulder+6,7,0,-3);
  paw(x-12*step+stride,-4-10*step);
 }
 oval(front,headY+18,16,5,red);oval(front,headY+22,4,4,gold);
 g.save();g.translate(fx,headY);g.scale(side<0?-1:1,1);
 face(0,0,false,.16*(1-sit)+sniff*.15-.23*motion.lift,0,motion.jaw);
 g.restore();g.restore();
 if(t>4.52)rainbowPatch(t,0);
 trayRim();
}
function drawDigging(s){
 const sequence=coverStrokes(s.house),power=s.house.scatter?1:.52;
 const t=s.life.time;
 const look=smooth(t,lookAtSand,lookAtSand+.19)*(1-smooth(t,lookUntil-.16,lookUntil));
 const paws=[{reach:0,lift:0},{reach:0,lift:0}];
 for(const {at,side,beat} of sequence){
  const p=(t-at)/beat;
  if(p<-.65||p>1.12)continue;
  const reach=smooth(p,-.65,0),rake=smooth(p,0,.58),back=smooth(p,.58,1.12);
  paws[side>0?1:0]={reach:power*(9*reach-16*rake+7*back),lift:power*(9*Math.sin(Math.PI*reach)+4*Math.sin(Math.PI*back))};
 }
 const bob=Math.round((paws[0].lift+paws[1].lift)*.23);
 // The hips stay in the tray. Both shoulders dip into the stroke.
 g.save();g.translate(323,252);g.scale(.55*lifeSize(s),.55*lifeSize(s));
 limb(29,-29,51,-49,8);limb(51,-49,47,-74+4*Math.sin(t*4),7);
 limb(47,-74+4*Math.sin(t*4),37,-79+4*Math.sin(t*4),7,catStyle.stripe);
 r(42,-61,13,6,catStyle.stripe);
 oval(12,-32,33,22,catStyle.fur);
 markCat('dig');
 oval(26,-21,17,16,catStyle.fur);paw(19,-5);
 for(let i=0;i<2;i++){
  const {reach,lift}=paws[i],x=-18+i*17;
  limb(x,-27+bob,x-reach*1.8,-7-lift*1.8,7);paw(x-reach*1.8,-6-lift*1.8);
 }
 // Rotate about the base of the skull. The neck stays tucked in the chest.
 oval(-10,-34,17,16,catStyle.fur);
 oval(-14,-29,10,5,red);oval(-15,-25,4,4,gold);
 g.translate(-20,-33+bob);g.rotate(.16-.43*look);g.translate(-3,-15);
 face(0,0,false,0);
 if(look>.5){
  upwardEyes();
 }
 g.restore();
 if(t<1.7)rainbowPatch(t,smooth(t,.15,1.65));
 trayRim();
 for(const {side,launch} of sequence){
  const age=t-launch;
  if(age<0||age>=sandFlight)continue;
  const u=age/sandFlight;
  for(let j=0;j<(s.house.scatter?5:1);j++){
   const f=clamp(u*1.48-j*.11,0,1);
   if(f<=0||f>=1)continue;
   const x=314+side*5+(j-1)*3+f*(10+j*3)*power;
   const y=248-(8+j*4)*power*4*f*(1-f);
   r(x,y,3,3,'#a86b34');r(x,y-1,3,2,cream);
  }
 }
 if(s.house.scatter)for(const q of spray){
  if(t<q.launch||t>=q.land)continue;
  const u=(t-q.launch)/q.flight;
  const x=314+(q.x-314)*u,y=248+(q.y-248)*u-4*q.height*u*(1-u);
  oval(x,y,3,3,cream,'#9b5b35');
  r(x-1,y-2,2,2,'white');
 }
}
// Gold with a dark pixel outline, like the lid landing in the kitchen.
function pawAlert(x,y,t){
 const bounce=Math.sin(Math.PI*Math.min(1,(t%1.65)*3));
 g.save();g.translate(x,y-5*bounce);g.rotate(.15);
 block(-5,-16,11,21,gold);block(-4,8,9,9,gold);
 r(-2,-13,3,11,cream);
 for(const d of [-1,1]){
  g.save();g.translate(14*d,-4);g.rotate(.62*d);
  block(-3,-6,7,13,gold);g.restore();
 }
 g.restore();
}
// Only the toe of each sock is visible below the hem.
function sockPeek(side,kick,wiggle){
 return 7+Math.round(side===1?3*kick+wiggle:kick);
}
function blanketFeet(s){
 const {p,life:l}=s;
 if(dist(p,fixtures.seat)>=20)return;
 const phase=(s.catTime??0)%2.4,t=l.time;
 const motion=l.phase==='bedMole'?1:l.phase==='lapHop'?1-smooth(t,0,.32):0;
 const kick=motion*Math.sin(Math.PI*clamp((phase-.14)/1.35,0,1));
 const wiggle=Math.sin(phase*13)*kick,up=6*kick+3*wiggle;
 const cover=l.phase==='sitDown'?smooth(t,0,.4):l.phase==='lapDown'?1-smooth(t,.08,lapFlight):1;
 if(!cover)return;
 const x=p.x,y=p.y;
 g.save();g.translate(x,y+25);g.scale(1,cover);g.translate(-x,-y-25);
 // The seated owner faces the viewer. Both socks point down the bed.
 for(const side of [-1,1]){
  const foot=x+side*12,tip=y+24+sockPeek(side,kick,wiggle);
  g.save();g.translate(foot,tip);g.scale(side,1);
  r(-6,y+20-tip,12,tip-y-23,ink);
  block(-6,-9,15,10,cream);
  r(-4,y+22-tip,8,tip-y-24,cream);
  r(-4,-6,8,2,'#d85757');
  r(-3,-4,9,3,'#f6ae8d');
  g.restore();
 }
 block(x-38,y-6,78,31,'#30998e');
 for(let i=0;i<74;i+=2){
  const puff=Math.max(0,1-((i-54-5*wiggle)/19)**2);
  const lift=Math.round((6+13*kick+3*wiggle)*puff);
  const top=y-6-lift;
  r(x-36+i,top-2,2,25+lift,ink);
  r(x-36+i,top,2,28+lift,i%16<4?'#98e4cb':'#57bcb2');
  r(x-36+i,top,2,5,cream);r(x-36+i,top+5,2,2,'#287a82');
  r(x-36+i,y+9-Math.round(lift*.6),2,3,'#98e4cb');
 }
 if(kick>.28)for(const d of [-1,1]){
  g.save();g.translate(x+19+21*d,y-23-up);g.rotate(.5*d);
  block(-2,-6,5,12,gold);g.restore();
 }
 g.restore();
}
// The opening sits below the near shoulder. Mirror the whole reach, including
// the toes, with the direction in which the cat greeted the player.
function boxReach(right,t,size=1){
 const side=right?1:-1,cycle=t%1.65;
 const reach=smooth(cycle,.12,.48)*(1-smooth(cycle,.8,1.32));
 const hook=Math.sin(Math.PI*smooth(cycle,.43,.96));
 return {side,hole:side*12,dx:side*(1+5*reach)*size,dy:(1+2*reach-3*hook)*size};
}
function boxPaw(x,y,right,t,size){
 const {side,hole,dx,dy}=boxReach(right,t,size);
 const ox=x+hole,oy=y-5;
 oval(ox,oy,11,9,'#42253a','#ac5936');
 oval(ox,oy,9,7,ink,ink);
 limb(ox,oy,ox+dx,oy+dy,5*size);
 g.save();g.translate(ox+dx,oy+dy);g.rotate(Math.atan2(dy,dx)-Math.PI/2);
 g.scale(.78*size,.78*size);paw(0,0);g.restore();
 pawAlert(x+side*12,y-78,t);
}
function momentArt(s){
 const {life:l,cat:c,p}=s,t=l.time,m=l.phase;
 const x=c.x,y=c.y;
 if(Object.hasOwn(roomStories,m))return storyCat(s);
 if(m==='boxMole'||m==='moveMole'){
  cat(x,y-8,16,roomCatScale,l.right);
  if(m==='boxMole')parcel(s.house,true);
  else for(const bx of unpackBoxes)boxFrontArt(bx,boxFloor);
  boxPaw(x,y,l.right,t,lifeSize(s));return;
 }
 if(m==='sofaMole'){
  const u=108-61*smooth(t,0,1.25);
  limb(u+8,108,u+16,103,2,'#ff929f');oval(u,107,10,6,'#86dce7');
  oval(u-3,101,4,4,'#ffafae');r(u-8,105,2,2,ink);
  cat(x,y,16,roomCatScale,false);bubble('！',x,y-66);return;
 }
 if(m==='bedMole'){
  blanketFeet(s);
  const phase=s.catTime%2.4,lean=smooth(phase,.42,.72)*(1-smooth(phase,1.2,1.65));
  const size=lifeSize(s),chest=x-10*lean;
  cat(chest,y,16,roomCatScale,false);
  if(lean>.05){
   g.save();g.translate(chest,y);g.scale(size,size);
   const reach=-11-10*lean,tip=-14+8*lean;
   limb(-8,-14,reach,tip,4);g.translate(reach,tip);g.scale(.63,.63);paw(0,0);
   g.restore();
  }
  return;
 }
 if(m==='pullKaruta'||m==='karuta'){
  const pull=m==='pullKaruta',u=pull?smooth(t,.56,1.09):1;
  const size=lifeSize(s),span=(35-10*u)*size;
  const effort=pull?smooth(t,.05,.47):1-smooth(t,0,.38);
  const cx=x-span-4,cy=y-6+11*u;
  g.save();g.translate(Math.round(cx),Math.round(cy));g.rotate(.22-.42*u);
  block(-10,-11,20,23,cream,red);
  r(-5,0,11,7,catStyle.fur);r(-5,-2,3,3,catStyle.fur);r(3,-2,3,3,catStyle.fur);
  r(-3,2,2,2,ink);r(2,2,2,2,ink);r(-1,5,3,2,catStyle.bib);
  g.font='bold 9px sans-serif';g.fillStyle=red;g.textBaseline='middle';g.textAlign='center';g.fillText('あ',-4,-5);
  g.restore();
  reachPose(x,y,t,false,span,-6+5*u,effort);
  if(!pull&&t<1.6)bubble('！',x,y-61*size);
  return;
 }
 if(roomChallenges.includes(m)){
  if(m==='rollBall')return drawRollBall(s);
  shadow(x,y+1,25,4);cat(x,y,Math.floor(t*3)%8,roomCatScale,l.right);
  bubble(t<1?'！':'にゃっ',x,y-78);
  return;
 }
 if(m==='floorSlide'||m==='tatamiTest'||m==='tatamiLook'||m==='tatamiScratch')return floorPose(c,l);
 if(m==='wormRoll'||m==='wormTrap')return wormPose(s);
 if(m==='underSofa')return underCouch(t);
 if(passingSofa(m)){
  // The cat is behind the sofa until it reaches the right or lower edge.
  const edge=sofaEdge;
  g.save();g.beginPath();g.rect(edge.x,0,360-edge.x,360);g.rect(0,edge.y,edge.x,360-edge.y);g.clip();
  shadow(x,y,24,4);cat(x,y,8+Math.floor(t*10)%4,roomCatScale,l.right);
  g.restore();return;
 }
 if(m==='circle'){
  const goal=detourStop(l);
  // Album frames contain the feet and facing but no destination.
  const running=l.goal?dist(c,goal)>1:Math.abs(goal.x-x)>1;
  shadow(x,y,24,4);
  cat(x,y-(running?2*Math.sin(t*27):0),running?8+Math.floor(t*14)%4:0,roomCatScale,running?goal.x>x:l.right);
  return;
 }
 if(m==='watchFeet'||m==='scratch'){
  if(m==='scratch'){
   g.save();g.translate(x,y);g.scale(lifeSize(s),lifeSize(s));g.globalAlpha=smooth(t,0,.27);scratchRoom(t);g.restore();
  }
  if((typeof settings==='undefined'||settings.captions!==false)&&scratchStroke(t)>=0){
   const {level,arrow}=scratchCue(s),width=98+level*18;
   const left=c.x<p.x?0:360-width;
   const top=m==='scratch'?18:40;
   block(left,top,width,29,midnight,gold);
   printLabel(m==='watchFeet'?arrow+' バリバリ…':'バリバリ！',left+width/2,top+15,12+level*2,cream,width-6);
  }
  return;
 }
 if(m==='grit'){
  cat(x,y,0,roomCatScale,l.right);bubble('ザリッ！',p.x,p.y-79);return;
 }
 if(m==='sideJump')return sideways(c,l,s.house.invited);
 if(m==='bowlScratch'||m==='bowlSleep')return bowlPose(l,null,lifeSize(s));
 if(m==='relief')return drawRelief(s);
 if(m==='digging')return drawDigging(s);
 const still=toolTrials.has(s)||m==='tagTurn'||m==='breakAway'&&t<=detour.standoff||m==='checkpoint'||m==='toTray'&&t<2.66;
 const stride=m==='floorRun'?11*t+6*t*t:11*t;
 const lift=still?0:2*Math.sin(m==='floorRun'?stride*2:t*24);
 const frame=still?0:8+Math.floor(stride)%4;
 if(m==='checkpoint'){
  const q=smooth(t,.1,.31)*(1-smooth(t,.36,.55));
  const dir=l.right?1:-1;
  const span=30*roomCatScale/.54;
  reachPose(x,y,t,l.right,span,-4,q);
  if(q>.88)for(let i=0;i<3;i++)r(x+dir*(span+7),y-17+i*5,4,2,gold);
  return;
 }
 shadow(x,y+1,25,4);
 cat(x,y-lift,frame,roomCatScale,l.right);
 if(m==='trackHome')powder(x+17*(l.right?1:-1),y-4,.26);
 if(m==='dashOut')bubble('ダダダッ！',x,y-71);
 if(m==='tagTurn'&&t<1.3)bubble('ちらっ',x,y-69);

}

// Both poses plant the front paws while the hindquarters keep moving.
function floorPose(c,l){
 const t=l.time,slide=l.phase==='floorSlide',test=l.phase==='tatamiTest',look=l.phase==='tatamiLook';
 const digging=!slide&&!test&&!look&&scratchStroke(t)>=0;
 const sway=slide?Math.sin(t*6)*(1-smooth(t,.35,1)):digging?Math.sin(t*Math.PI/scratchBeat):0;
 const hip=22+6*sway,top=(slide?-21:-35)+5*sway;
 shadow(c.x,c.y,27,4);
 g.save();g.translate(c.x,c.y);g.scale(slide?-roomCatScale:roomCatScale,roomCatScale);
 const tail=[hip+9,top,44,top-2,52,top-12,55,top-22,60+7*sway,top-30];
 shape(tail,null,ink,13);shape(tail,null,catStyle.fur,9);shape(tail.slice(-4),null,catStyle.stripe,8);
 oval(hip,top,22,19,catStyle.fur);limb(hip,top,-13,-23,18);
 markCat('bowl',hip,top);
 limb(hip,top,hip-3,-7,11);paw(hip-4,-6);
 for(const d of [-1,1]){
  const u=(t/scratchBeat+(d===1?1:0))%2;
  const lift=digging&&u>1?Math.sin(Math.PI*(u-1)):test&&d===1?Math.max(0,Math.sin((t-.54)*16)):0;
  const x=(slide?-45:-33)+d*8-(digging?14*Math.cos(Math.PI*u):0);
  const y=-6+3*d-11*lift;
  const sx=-13+d*7;
  // The chest overlaps the far shoulder, behind the reaching foreleg.
  if(d===1)oval(-14,-22,7,12,catStyle.bib,catStyle.bib);
  limb(sx,-21,x,y,6);
  if(d===1)shoulderFur(sx,-21,6);
  paw(x,y);
  if(digging&&u<.7)for(const j of [-1,1])r(x-12,y+3*j,8,2,cream);
 }
 const head=look?-55:test?-29-8*Math.cos(t*6):slide?-36-9*smooth(t,.85,1.25):-39+3*sway;
 oval(-20,head+18,13,4,red);oval(-24,head+21,4,4,gold);
 face(-24,head,slide&&t<.35,look?.32:slide?.09:-.18);
 if(slide&&t<.9)for(let i=0;i<3;i++)r(45+i*6+(t*93)%14,-6-i*10,24*(1-t),3,cream);
 g.restore();
 if(look)bubble('……？',c.x,c.y-62);
}

// A cupped palm facing up. Its centre is also the position of the treat.
function snackPalm(x,y,scale){
 g.save();g.translate(x,y);g.scale(scale,scale);
 g.lineJoin='round';g.lineCap='round';
 const shade='#ed935e',crease='#ce7549';
 scratchPath([[-19,40],[-19,29],[-27,23,-30,15,-34,8],[-42,-3],
  [-47,-13,-36,-17,-30,-10],[-22,-2],[-25,-19],
  [-27,-30,-13,-32,-11,-22],[-8,-12],[-9,-28],
  [-9,-38,6,-39,7,-28],[8,-12],[10,-23],
  [12,-33,26,-29,24,-19],[22,-8],[25,-14],
  [29,-23,40,-18,36,-7],[32,9],[31,17,26,24,21,29],[21,40]],
  shirt.skin,ink,2.6);
 scratchPath([[-18,29],[-5,34,12,29,20,25],[20,39],[-18,39]],shade,null);
 scratchPath([[-38,-4],[-30,1,-21,3,-17,17],[-26,17,-31,6,-38,-4]],shade,null);
 scratchPath([[-22,-2],[-14,2,-12,7,-11,15]],null,crease,2);
 scratchPath([[-7,18],[7,18,19,14,24,8]],null,crease,2.5);
 for(const [dx,dy] of [[-8,-12],[8,-12],[22,-8]])shape([dx,dy,dx,dy+6],null,crease,2);
 block(-27,35,56,134,shirt.blue);
 r(-25,37,7,132,shirt.shadow);r(21,37,6,132,shirt.light);
 r(-25,42,52,7,shirt.stripe);
 g.restore();
}

// Close-ups share the cat's coat, scale and facial expressions with the room.
function drawVisit(s){
 const {kind,result,phase,t}=s.visit,waiting=phase==='wait',u=waiting?0:t;
 const bed=kind==='quilt',vine=kind==='vine',roll=result==='roll'&&!waiting;
 const lift=smooth(u,0,.62),sniff=smooth(u,.3,1.04)-smooth(u,1.26,1.8);
 const turn=(result==='refuse'||result==='pass')*smooth(u,1.1,1.78);
 const tucked=bed?(smooth(u,.4,1.22)-(result==='again'?smooth(u,2.1,3.2):0)):0;
 const c=catStyle;
 g.save();
 r(0,0,360,360,bed?'#686386':'#e6b67c');
 for(let y=0;y<360;y+=36){
  r(0,y,360,2,bed?'#595673':'#cf9661');
  if(!bed)for(let x=(y%72?44:120);x<360;x+=180)r(x,y,2,36,'#cf9661');
 }
 if(!vine){block(16,24,328,294,bed?'#fff1d6':'#a13d4d');
 block(21,29,318,284,bed?'#bcdad9':'#f5bc69');
 block(26,34,308,274,bed?'#66899f':'#478581');
 for(let x=40;x<332;x+=20)for(const y of [46,295])shape([x-4,y,x,y-4,x+4,y,x,y+4],cream,null);}else r(0,0,360,360,"#478581");
 if(bed){block(58,67,244,120,cream);block(68,76,224,100,'#ffd7ad')}
 const retreat=result==='pass'?smooth(u,1.1,2.25):0;
 const withdraw=result==='eat'?smooth(u,1.42,2.22):turn;
 const snackY=kind==='snack'?Math.round(299-(36+40*lifeSize(s))*lift*(1-withdraw)):null;
 if(vine){
  // Keep the same head, scale and shoulders from waiting through the sniff.
  const walk=result==='pass'?smooth(u,.78,1.43):0;
  const dip=sniff*(1-walk);
  const poseTime=roll?u:.52*dip;
  g.save();const fall=1-smooth(poseTime,.72,1.75);
  const z=lifeSize(s),zoom=3*z;
  g.translate(179+fall*(1-6*z)+340*retreat,246-21*(1-z)+fall*(20+6*z));g.scale(zoom,zoom);
  wormPose({cat:{x:0,y:0},life:{phase:'wormRoll',time:roll?Math.min(6.6,Math.max(0,u-1.1)+1.1*smooth(u,4.95,6.46)):0,vineTime:poseTime,visitSniff:roll?null:dip,walk,step:retreat*16,land:fall,right:false}});
  g.restore();

 }else{
  sittingVisit(s,t,waiting,bed,turn,tucked,sniff,result,u,snackY);
 }
 if(bed){
  const y=261-48*tucked-28*(lift-tucked)+(waiting?3*Math.sin(10*t):0);
  for(let i=0;i<2;i++){
   const off=i*22;
   shape([0,227+off,68,224+off,124,y+off,180,y-6+off,236,y+off,292,224+off,360,227+off,360,366,0,366],i?'#b6465b':'#ffcf96',ink,3);
  }
  for(let j=0;j<3;j++)for(let i=0;i<6;i++){
   if(waiting&&j===0&&(i===2||i===3))continue;
   const x=i*64+20,y=296+30*j;
   shape([x-10,y,x,y-8,x+10,y,x,y+8],'#ffcc89',null);
   r(x-3,y-3,6,6,'#d16560');
  }
  if(tucked>.8)printLabel('Z z …',265,109+4*Math.sin(3*t),19,cream,72,1);
  if(waiting)printLabel('ここをめくる',180,294,16,cream,150,1.4);
 }else if(vine){
  const y=292-32*lift;
  shape([128,y+8,223,y-4],null,ink,13);shape([128,y+8,223,y-4],null,'#bf8044',8);
  for(let i=0;i<4;i++)r(141+20*i,y+1-3*i,3,7,'#875330');
  shape([206,y-4,217,y-24,241,y-22,224,y-7],'#9fce59',ink,2);
  if(u>0&&u<2)for(let i=0;i<5;i++)r(145+i*17,y-12-(u*30+i*11)%42,3,3,gold);
 }else{
  if(result!=='eat'||u<1.12){
   const bite=result==='eat'?smooth(u,.94,1.12):0;
   const y=snackY-Math.round(20*bite);
   oval(180,y,10-4*bite,7-2*bite,'#ba572b');r(176,y-4,6,3,gold);
  }else if(u<1.75)for(const d of [-1,1])r(180+18*d,snackY-13,4,4,gold);
  if(waiting){
   g.save();g.translate(68,269);g.rotate(.12*Math.sin(t*8));
   block(-30,-40,60,79,'#f27346');r(-27,-29,54,6,gold);r(-27,25,54,6,gold);
   oval(0,3,16,15,cream);shape([-10,4,3,-6,3,9],'#df7757',ink,2);g.restore();
  }
 }
 g.restore();
}

function vacuumReaction(s){
 const {dodge:d,head}=s.house;
 if(!d?.reaction||!d.arrived)return;
 const t=d.t-d.arrived,z=.54*lifeSize(s),sign=d.right?-1:1;
 if(d.reaction==='block'){
  printLabel('……',d.x,d.y-87*z,14,cream,40,1);
  return;
 }
 // Clip the reach to the foreleg even when the player pulls the head away.
 const hit=smooth(t,.05,.19)-smooth(t,.26,.42)+smooth(t,.52,.65)-smooth(t,.75,.96);
 const reach=clamp((d.x-head.x)*sign-17,17*z,39*z);
 const x=d.x-sign*(17*z+(reach-17*z)*hit);
 const y=d.y-5*z+clamp(head.y-d.y,-9*z,4*z)*hit-5*Math.sin(Math.PI*hit);
 limb(d.x-sign*12*z,d.y-15*z,x,y,4);
 g.save();g.translate(x,y);g.scale(sign*z,z);paw(0,0);g.restore();
 if(hit>.9&&Math.abs(x-head.x)<24&&Math.abs(y-head.y)<13){
  for(const dir of [-1,1])shape([x+dir*3,y-6,x+dir*6,y-10],null,gold,2);
 }
}
function sittingVisit(s,t,waiting,bed,turn,tucked,sniff,result,u,snackY){
 const c=catStyle,Z=lifeSize(s),lean=sniff*.56;
 g.save();g.translate(180+turn*15,245+16*tucked);g.scale(Z,Z);
 shadow(6,-1,90,11);
 let tail=[];
 for(let j=0;j<=30;j++){
  let a=j/30;
  tail.push(43+94*a-32*a*a+4*Math.sin(3*a),-20+58*a-67*a*a-14*a**4+4*a*a*Math.sin(t*4))
 }
 shape(tail,null,ink,24);shape(tail,null,c.fur,18);
 for(let i of [8,15,22])shape(tail.slice(2*i,2*i+6),null,c.tailBand,17);
 shape(tail.slice(-8),null,c.stripe,18);
 const lower=lean*24+tucked*15
 for(let d of [-1,1]){
  oval(d*41,-34,25,28,c.fur);
  oval(d*44,-10,21,11,c.socks);
  for(let i of [0,1])shape([d*(55+i*5),-46+i*12,d*(42+i*4),-43+i*11],null,c.tailBand,4)
 }
 const yh=-104+lower;
 shape([-37,-20,-42,-42,-33,yh+26,-23,yh,23,yh,33,yh+26,42,-42,37,-20,20,-11,-20,-11],c.fur,ink,3);
 oval(0,-48+lower*.4,28,35-Math.round(lower*.4),c.bib,c.bib);
 for(const d of [-1,1]){
  let dig=bed&&waiting?Math.sin(10*t)*d*6:0;
  const x=d*(23+lean*12),y=-2+dig-5*tucked;
  shape([d*24,yh+28,d*27,-38,x,y-6],null,ink,29);
  shape([d*24,yh+28,d*27,-38,x,y-6],null,c.fur,23);
  // The near shoulder becomes visible when the cat turns away from the snack.
  if(turn)shape([d*14,yh+9,d*25,yh+9,d*30,yh+19,d*30,yh+30,d*14,yh+24],c.fur,null);
  oval(x,y,16,11,c.socks);for(const n of [-5,3])r(x+n,y+1,2,7,c.toes)
 }
 const hy=-116+(bed?0:51)*sniff+23*tucked;
 const hx=6+turn*30,angle=.23*turn+.02*Math.sin(t*3);
 if(snackY==null){
  const collar=Math.min(hy,-58);oval(0,collar+34,34,7,red);oval(0,collar+43,8,8,gold);r(-3,collar+42,6,2,ink)
 }
 g.save();g.translate(hx-6,hy);g.rotate(angle);g.scale(2.42,2.42);
 careHead(.88*turn,.63*sniff+.4*tucked,tucked>.85||result==='eat'&&u>1.1,t,result==='eat'&&u>1.1&&u<1.7?2:0);
 g.restore();
 if(snackY!=null){
  // Let the fingers slide over the collar but under the chin and tongue.
  g.beginPath();g.rect(-150,-160,300,360);
  g.save();g.translate(hx,hy);g.rotate(angle);
  g.moveTo(-68,-40);g.lineTo(64,-40);g.lineTo(56,17);
  g.bezierCurveTo(34,49,-37,50,-59,19);g.closePath();g.restore();g.clip('evenodd');
  snackPalm(-turn*15/Z,(snackY-245)/Z,1/Z);
 }
 g.restore();
}
function napPaw(t,lift,elapsed,swat){
 let z=Math.sin(Math.PI*lift);
 let x=166+47*lift-5*z,y=234-69*lift-3*z;
 let ex=168+16*lift+2*z,ey=212-9*lift;
 const line=[171,190,ex,ey,x,y];
 shape(line,null,ink,32);shape(line,null,catStyle.fur,24);
 shoulderFur(171,190,16,0,-2);
 g.save();g.translate(180,250-4.12*4);g.scale(4.12*.56,4.12*.56);
 oval(-23,-14+Math.sin((2+elapsed)*2.8),15,5,red);oval(-23,-11+Math.sin((2+elapsed)*2.8),4,4,gold);face(-26,-32+Math.sin((2+elapsed)*2.8),!swat,.13);g.restore()
 if(lift<.18){g.save();g.translate(x,y);g.scale(2.3,2.3);paw(0,0);g.restore()}
 else {g.save();g.translate(x,y);g.rotate(.5*lift);g.scale(1.8*(1-.14*lift),1.85);oval(0,0,9,9,catStyle.socks);let off=4*lift;oval(off,2,3,3,catStyle.pad,catStyle.pad);for(let a of [-5,-1,3])r(a+off*.6,-5,3,3,catStyle.toePad);g.restore()}
 if(swat&&t>=1.1&&t<1.17){for(let [a,b] of [[1,-.7],[1,.1],[.7,.85]]){let p=[x+a*20,y+b*18,x+a*31,y+b*29];shape(p,null,ink,6);shape(p,null,gold,3)}}
}
