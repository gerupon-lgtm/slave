function hallway(h){
 const open=h.door!=='shut';
 r(278,0,82,110,'#ffd891');
 for(let x=283;x<360;x+=12)r(x,0,2,110,'#efad62');
 block(281,5,73,105,'#9b4c35');
 r(285,8,65,3,'#ffbb68');r(287,13,61,93,'#3a3047');
 if(open){
  r(290,15,56,60,'#61506a');r(291,18,13,56,'#776077');
  r(291,74,55,4,'#35283e');
  for(let i=0;i<3;i++)r(291,80+i*9,54,7,['#9a645d','#b37158','#d88956'][i]);
  block(289,13,18,94,'#a4533d');r(293,17,4,85,'#c07450');
  block(299,58,7,9,gold);
 }else{
  block(287,12,62,95,'#cf7443');
  block(293,18,50,32,'#9c503a');r(297,21,42,25,'#ffdb8e');r(298,22,40,23,'#80c7ca');
  r(300,23,12,19,'#bee6da');r(316,20,4,27,'#874636');r(296,32,43,4,'#874636');
  block(294,68,48,31,'#ae533b','#883936');r(297,71,42,24,'#d47c43');
  block(333,54,11,10,gold);r(335,56,4,3,cream);
 }
 r(282,107,72,4,ink);r(284,107,68,2,'#e9a464');
}
function parcel(h,front=false){
 const x=boxAt.x,y=boxAt.y,k=h.box;
 if(!front){
  shadow(x,y+7,33,6);
  block(x-27,y-32,54,39,'#a55337');
  if(k==='sealed'){
   block(x-28,y-35,56,17,'#ffc679');
   r(x-5,y-33,10,13,'#e28e4a');
   r(x+9,y-31,11,8,cream);
  }else{
   block(x-34,y-34,10,20,'#ffc77a');block(x+24,y-34,10,20,'#ffc77a');
   block(x-27,y-43,54,12,'#f3ac5d');
   r(x-24,y-31,48,15,'#653238');
   if(k==='unpacked'){
    oval(x,y-29,20,10,'#65cebd');r(x-17,y-30,34,3,cream);heart(x-10,y-40);
   }
  }
 }
 block(x-28,y-19,56,28,'#e09751');
 r(x-25,y-16,50,3,'#ffc781');r(x-25,y+2,50,4,'#bf653d');
 if(k==='sealed')r(x-5,y-17,10,13,'#f8bc71');
 else {r(x-23,y-17,46,5,'#f9bb6b');r(x-23,y-12,46,2,'#ad5e39')}
 r(x+9,y-8,13,9,cream);
 for(const i of [11,14,16,19])r(x+i,y-6,1,5,'#703945');
}
function houseCat(s){
 const l=s.life,m=l.phase,t=l.time,c=s.cat,h=s.house;
 if(m==='silent'){
  const jaw=smooth(t,.33,.68)-smooth(t,1.17,1.46);
  shadow(c.x,c.y,25,5);
  g.save();g.translate(Math.round(c.x),Math.round(c.y));g.scale(l.right?-roomCatScale:roomCatScale,roomCatScale);
  cat(0,0,0,1);
  if(jaw>.1){
   oval(-31,-32,7,Math.round(2+6*jaw),'#932f40');
   r(-34,-31+Math.round(3*jaw),7,3,'#ff9e99');
  }
  g.restore();
  if(t>.45&&t<1.7)bubble('……',c.x,c.y-66);
  return;
 }
 const moving=['toDoor','toBox','turnAway','pastBox','inHall'].includes(m);
 const jumping=m==='boxJump'||m==='boxOut';
 let up=jumping?-31*Math.sin(Math.PI*clamp(t/.495,0,1)):0;
 let frame=moving?8+Math.floor(s.catTime*11)%4:jumping?22:m==='inBox'&&t>1?5:0;
 if(m==='inBox')up=-8+Math.sin(t*3);
 if(m==='boxWait'&&t<1.1)frame=17+Math.floor(t*5)%4;
 if(m==='inHall'){
  const size=roomCatScale-.17*smooth(t,.03,.52)+.17*smooth(t,1.43,1.88);
  if(t<.59||t>1.34)cat(c.x,c.y,frame,size,t<.59);
  else if(t>.95)cat(c.x,c.y,0,size,false);
  else bubble('…',291,51);
  return;
 }
 shadow(c.x,c.y,24,4);
 cat(c.x,c.y+up,frame,roomCatScale,l.right);
 if(m==='inBox'||m==='boxJump'&&t>.39||m==='boxOut'&&t<.13){
  parcel(h,true);
  if(m==='inBox'){g.save();g.translate(c.x-8,c.y-19);g.scale(roomCatScale,roomCatScale);paw(-9,0);paw(12,0);g.restore()}
 }
 if(m==='doorWait'&&t>.4)bubble(h.door==='shut'?'にゃ？':'……',c.x-51,c.y-59);
 if(m==='boxWait'&&t>.36)bubble(t<1.3?'すんすん':'じーっ',c.x,c.y-62);
 if(m==='inBox'&&t<1.45)bubble('すぽっ',c.x+10,c.y-68);
 if(m==='turnAway'||m==='pastBox')bubble('すたすた',c.x,c.y-64);
}
function drawSniff(s){
 const {sniff:a,ticket:k}=s.diary,t=a.t;
 const lean=a.tried?smooth(t,.03,.84)-smooth(t,1.76,2.85):0;
 const retreat=k==='escape',blank=k==='zen';
 const away=retreat?(a.tried?1:smooth(t,.52,1.17)):0;
 const takeoff=retreat&&a.tried?smooth(t,.41,1.15):0;
 const lift=!retreat&&!blank?(a.tried?1:smooth(t,.25,1.1)):0;
 const x=193+away*18+takeoff*300;
 const y=282-45*Math.sin(takeoff*Math.PI);
 const size=1.86+lean*.22;
 shadow(x,284,95,13);
 if(takeoff>0)cat(x,y,takeoff<.8?22:10,size,true);
 else if(retreat&&away>.65)cat(x,y,0,size,true);
 else{
  g.save();g.translate(x,y);g.scale(size,size);
  standingCloseup(-4*lift,-4*lift,lift>.8,.26*lift);
  g.restore();
 }
 // The player's hand comes in under the chin. The blue cuff matches the room.
 sleeve(109+lean*18,245-lift*20+away*36+takeoff*102,2.74,1.57);
 if(a.tried){
  if(retreat&&t>.4)bubble('ひらりっ',260,120);
  if(!retreat&&lean>.2){
   for(let j=0;j<3;j++){
    const f=(t*1.72+j/3)%1;
    r(192-j*16+f*30,192-f*44,3,7,cream);
   }
   bubble('すぅーっ',213,116);
  }
  if(!retreat&&t>1.1)heart(254,141-15*Math.min(2,t-1.1));
 }else if(t>1.1)bubble(retreat?'ぷいっ':blank?'……':'すりっ',165,119);
}
// A pair of upturned palms. Reflect the whole wrist (including its thumb),
// then bend the sleeve down towards the player as the cat comes up.
function cradleHand(x,y,side,tilt,bend){
 const skin='#ffbf89',warm='#ed935e';
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(side*1.6,1.6);
 g.rotate(tilt);
 g.save();g.translate(34,0);g.rotate(bend);
 block(-3,-10,163,22,shirt.blue);r(0,5,157,5,shirt.shadow);r(4,-8,150,3,shirt.light);
 block(-5,-12,11,26,shirt.blue);r(-1,-10,3,22,shirt.stripe);
 g.restore();
 // Four staggered fingertips, a cupped palm and a separate, raised thumb.
 shape([31,-8,26,-10,23,-17,19,-20,16,-18,16,-15,18,-9,6,-12,3,-11,
  3,-8,0,-8,-1,-5,0,-3,2,-2,1,0,2,3,5,4,5,7,9,9,18,11,25,10,31,8],skin,ink,2);
 shape([7,6,17,8,24,7,30,4,30,8,24,9,18,10,9,8],warm,null);
 for(const [a,b] of [[3,-7],[2,-2],[5,3]])shape([a,b,11,b+2,15,b+2],null,'#bf694c',1.3);
 shape([18,-9,22,-6,23,-3],null,'#b7533d',1.4);
 shape([18,-17,20,-15,21,-12],null,'#ffdfae',2);
 r(5,-10,4,2,'#ffdfae');r(2,-6,3,2,'#ffdfae');
 g.restore();
}
function drawHug(s){
 const {t,result}=s.diary.hug;
 const duck=result==='duck',slip=result==='slipOut',cozy=result==='cuddle';
 const stretch=smooth(t,0,.72),lift=duck?0:smooth(t,.81,1.61);
 const drop=slip?smooth(t,2.12,2.59):0;
 const bolt=duck?smooth(t,.56,1.41):slip?smooth(t,2.47,3.14):0;
 const settle=cozy?smooth(t,1.51,2.24):0;
 const breathe=(5+3*Math.sin(t*4))*settle;
 const x=192-326*bolt,y=282-80*lift+80*drop+breathe;
 // Stop short on a dodge. On a slip the hands open first, leaving
 // a gap for the body instead of following it down through the floor.
 const open=slip?smooth(t,2.01,2.53):0;
 const withdraw=duck?smooth(t,1.24,1.96):slip?smooth(t,2.94,3.66):0;
 const reach=stretch*(1-.64*withdraw);
 const gap=154-(duck?107:143)*reach+72*open*(1-withdraw);
 const handY=338-(duck?30:65)*reach-80*lift+12*open+withdraw*(duck?0:65)+breathe;
 const tilt=.73-.39*reach+.25*open,bend=.06+.4*lift-.23*withdraw;
 if(bolt<1)shadow(x,286,96-28*lift,11);
 for(const side of [-1,1])cradleHand(188+side*gap,handY,side,tilt,bend);
 if(!drop||bolt>0){
  const frame=bolt?8+Math.floor(t*12)%4:duck&&t>.34?19:settle>.63?30:slip&&t>1.8?17:0;
  cat(x,y,frame,1.78);
 }else{
  g.save();g.translate(x,y-81);g.rotate(-.44*Math.sin(Math.PI*drop));cat(0,81,22,1.78);g.restore();
 }
 if(settle>.78)heart(107,56+3*Math.sin(t*5));
 if(duck&&t>.52&&t<1.8)bubble('サッ！',132,128);
 if(slip&&t>2.12&&t<3.36)bubble('するり',194,107);
 if(cozy&&t>1.95&&t<3.7)bubble('……♪',209,73);
}
