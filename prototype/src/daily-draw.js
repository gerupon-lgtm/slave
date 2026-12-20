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
function parcelPillow(x,y,width=25){
 oval(x,y+2,width,9,'#288b8b');
 oval(x,y,width,9,'#65cebd');
 r(x-width+4,y+2,2*width-8,2,cream);
 for(const d of [-1,1])r(x+d*(width-6)-1,y-3,3,3,'#288b8b');
}
function sofaAndPillow(v){
 const h=v.house;
 if(!h)return;
 if(h.scuffs)scuffMarks();
 if(h.sofaThreads)for(let i=0;i<3;i++)r(62+i*7,69+i%2*2,2,13,cream);
 if(h.sofaPillow)parcelPillow(pillowSeat.x,pillowSeat.y,30);
 else if(floorPillow(h)){
  const u=h.pillowAt===undefined?1:smooth(v.catTime-h.pillowAt,0,.55);
  parcelPillow(boxAt.x,boxAt.y-29-28*u-10*Math.sin(Math.PI*u),20+5*u);
 }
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
    if(h.sofaPillow){block(x-15,y-35,30,14,'#65cebd');r(x-13,y-29,26,2,cream)}
    else{parcelPillow(x,y-29,20);heart(x-10,y-40)}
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
 if(m==='doorWait'&&h.door==='shut')return askDoor(c,t);
 if(m==='slowBlink'||m==='blinkMeow'){
  const closed=replyBlink(t);
  shadow(c.x,c.y,25,5);
  g.save();g.translate(Math.round(c.x),Math.round(c.y));
  g.scale(l.right?-roomCatScale:roomCatScale,roomCatScale);
  cat(0,0,0,1);
  slowBlinkFace(closed);
  g.restore();return;
 }
 if(m==='silent'){
  const jaw=smooth(t,.33,.68)-smooth(t,1.17,1.46);
  shadow(c.x,c.y,25,5);
  g.save();g.translate(Math.round(c.x),Math.round(c.y));g.scale(l.right?-roomCatScale:roomCatScale,roomCatScale);
  cat(0,0,0,1);
  silentFace(jaw);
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
 if(m==='hallClosed'){
  if(t>.45){
   bubble('にゃあ〜！',267,48);
   g.save();g.translate(319+6*Math.sin(t*4),108);g.scale(.61,.61);paw(0,0);g.restore();
  }
  return;
 }
 if(m==='hallAgain'){
  cat(c.x,c.y,t<3.1?0:8+Math.floor(t*12)%4,roomCatScale-.17*(1-smooth(t,3.1,3.55)),false);
  if(t<2.8)bubble('……',263,57);
  return;
 }
 if(m==='inHall'){
  const size=roomCatScale-.17*smooth(t,.03,.52)+.17*smooth(t-hallReturn,.03,.48);
  cat(c.x,c.y,t<.59||t>hallReturn?frame:0,size,t<.59);
  if(t>.65&&t<1.4)bubble('…',274,51);
  return;
 }
 shadow(c.x,c.y,24,4);
 cat(c.x,c.y+up,frame,roomCatScale,l.right);
 if(m==='inBox'||m==='boxJump'&&t>.39||m==='boxOut'&&t<.13){
  parcel(h,true);
  if(m==='inBox'){g.save();g.translate(c.x-8,c.y-19);g.scale(roomCatScale,roomCatScale);paw(-9,0);paw(12,0);g.restore()}
 }
 if(m==='doorWait'&&t>.4)bubble('……',c.x-51,c.y-59);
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
// The pelvis sinks first. Front feet stay on the palms until the shoulders
// fold through. Once grounded the cat can spread sideways, not through the rug.
function slipPose(t){
 const lift=smooth(t,.81,1.61),hang=smooth(t,1.51,2.12);
 const hip=smooth(t,2.12,2.98),chest=smooth(t,2.53,3.56),head=smooth(t,2.78,3.75);
 const spread=smooth(t,3.03,3.91),run=smooth(t,4.04,4.94);
 const floor=282-80*lift,arch=hip-chest;
 return {lift,hang,hip,chest,head,spread,run,floor,arch,
  hx:144+22*hip-63*spread,hy:floor-78+10*hang+18*hip+96*head-6*smooth(t,3.74,4.02),
  sx:166+12*hip-32*spread,sy:floor-53+5*hang+11*hip+91*chest,
  px:224-31*hip+46*spread,py:floor-55+7*hang+102*hip+4*spread,
  open:smooth(t,2.12,2.73),withdraw:smooth(t,3.16,4.06)};
}
function drawSlip(t){
 const a=slipPose(t),c=catStyle;
 const {hx,hy,sx,sy,py,hip,chest,spread,hang,run,arch}=a;
 const px=a.px+20*Math.sin(run*Math.PI*2)*Math.sin(run*Math.PI);
 const gap=154-143*smooth(t,0,.72)+21*a.open+9*chest+98*a.withdraw;
 const handY=a.floor-9+65*(1-smooth(t,0,.72))+9*hip+111*a.withdraw;
 const tilt=.73-.39*smooth(t,0,.72)+.18*chest;
 const slide=379*run,step=slide/15;
 const wave=Math.sin(step)*Math.min(1,run*9);
 shadow(192-slide,286,96-30*a.lift+28*hip+33*spread,10);
 for(const sign of [-1,1])cradleHand(188+sign*gap,handY,sign,tilt,.06+.4*a.lift-.29*a.withdraw);
 g.save();g.translate(-slide,0);
 // A lingering tail follows the hips and the tip is the last part to leave.
 const tail=[],sink=smooth(t,2.64,3.96),tip=smooth(t,3.12,4.12);
 for(let i=0;i<=28;i++){
  const u=i/28,b=u*u;
  tail.push(px+(99+6*sink)*u-(62+13*u)*b*(1-tip)+12*Math.sin(t*4+u*3)*b,
   py-89*u+9*Math.sin(5*u)*(1-sink)+sink*78*u+tip*22*b+9*Math.sin(t*4-4*u)*b);
 }
 shape(tail,null,ink,23);shape(tail,null,c.fur,16);
 for(const i of [6,14,22])shape(tail.slice(i*2,i*2+6),null,c.tailBand,15);
 shape(tail.slice(-8),null,c.stripe,16);
 const leg=(front,near)=>{
  const down=front?smooth(t,near?2.99:2.8,near?3.64:3.43):smooth(t,near?2.15:2.24,near?2.8:2.9);
  const x=front?sx:px,y=front?sy:py;
  const stride=wave*(front?1:-1)*(near?1:-1);
  const drape=a.open*(1-down);
  const toeX=x+(front?(near?5:-30)-drape*(near?27:24)-spread*(near?71:82)
   :(near?8:-21)+spread*18)+stride*14;
  const toeY=Math.min(near?276:269,a.floor-(near?4:15)+hang*7+down*93)-Math.max(0,stride)*12;
  const kneeX=front?x+(near?4:-16)-drape*16:x-10+9*spread;
  const path=[x,y,kneeX,(y+toeY)*.5,toeX,toeY-7];
  shape(path,null,ink,front?26:31);shape(path,null,near?c.fur:c.shade,front?20:25);
  oval(toeX,toeY,14,10,c.socks);
  for(const j of [-6,1])r(toeX+j,toeY+2,2,6,c.toes);
 };
 leg(false,false);leg(true,false);
 // Sample the curved spine so the waist can narrow independently of the ribs.
 const spine=[];
 for(let i=0;i<=26;i++){
  const u=i/26,m=Math.sin(Math.PI*u);
  spine.push([sx+(px-sx)*u+arch*11*Math.sin(2*Math.PI*u),sy+(py-sy)*u+m*(-6+15*hang-15*spread)+wave*4*m,
    30-5*spread-(5+7*arch)*m]);
 }
 for(const edge of [true,false])for(const [x,y,w] of spine){
  g.beginPath();g.arc(x,y,w+(edge?3:0),0,2*Math.PI);g.fillStyle=edge?ink:c.fur;g.fill();
 }
 for(const i of [9,15,21]){
  const [x,y,w]=spine[i];
  const mark=1-smooth(arch,.16,.58);
  if(mark>0)shape([x-6*mark,y-w+2,x+1,y-w+2+12*mark,x+4*mark,y-w+2],c.stripe,null);
 }
 leg(false,true);leg(true,true);
 for(const [x,y,radius] of [[px,py,16],[sx,sy,13]]){
  g.fillStyle=c.fur;g.beginPath();g.arc(x,y,radius,0,2*Math.PI);g.fill();
 }
 g.save();g.translate(hx,hy+wave*3);g.scale(1.78,1.78);
 face(0,0,t>2.2&&t<3.87,-.12*hang-.24*arch+.1*spread);g.restore();
 g.restore();
}
function drawHug(s){
 const {t,result}=s.diary.hug;
 if(result==='slipOut')return drawSlip(t);
 const duck=result==='duck',cozy=result==='cuddle';
 const stretch=smooth(t,0,.72),lift=duck?0:smooth(t,.81,1.61);
 const bolt=duck?smooth(t,.56,1.41):0;
 const settle=cozy?smooth(t,1.51,2.24):0;
 const breathe=(5+3*Math.sin(t*4))*settle;
 const x=192-326*bolt,y=282-80*lift+breathe;
 const withdraw=duck?smooth(t,1.24,1.96):0;
 const reach=stretch*(1-.64*withdraw);
 const gap=154-(duck?107:143)*reach;
 const handY=338-(duck?30:65)*reach-80*lift+breathe;
 const tilt=.73-.39*reach,bend=.06+.4*lift-.23*withdraw;
 if(bolt<1)shadow(x,286,96-28*lift,11);
 for(const side of [-1,1])cradleHand(188+side*gap,handY,side,tilt,bend);
 cat(x,y,bolt?8+Math.floor(t*12)%4:duck&&t>.34?19:settle>.63?30:0,1.78);
 if(settle>.78)heart(107,56+3*Math.sin(t*5));
 if(duck&&t>.52&&t<1.8)bubble('サッ！',132,128);
 if(cozy&&t>1.95&&t<3.7)bubble('……♪',209,73);
}

// The origin is the tip of the player's nose. Mirror only the profile.
function scentProfile(x,y,side,flinch){
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(side,1);g.rotate(-.13*flinch);
 const skin='#ffbf87',hair='#733c35';
 oval(-112,108,63,54,shirt.blue);r(-174,108,125,155,shirt.blue);r(-155,79,94,7,shirt.stripe);
 block(-114,20,56,49,skin);
 shape([-119,-71,-42,-75,-19,-56,-18,-22,-2,-5,0,2,-5,7,-19,8,-20,33,-34,45,-94,44,-126,9],skin,ink,4);
 shape([-137,13,-147,-67,-116,-96,-53,-99,-17,-85,-10,-57,-42,-62,-51,-40,-66,-48,-76,3,-108,2,-115,20],hair,ink,4);
 r(-108,-88,46,8,'#aa5b3d');r(-62,-83,21,7,'#aa5b3d');
 oval(-84,0,14,17,skin);r(-90,-6,8,12,'#e88e62');
 shape([-53,-25,-44,-21,-34,-25],null,ink,4);
 shape([-46,17,-37,23,-27,20],null,ink,4);
 for(let i=0;i<3;i++)r(-58+i*7,-6,4,8,'#fb806b');
 r(-15,1,7,4,'#cf704c');
 g.restore();
}
// The elbow stays by the ribs. The forearm lifts toward the viewer,
// then the toes open above the wrist. The nose follows, never drives the elbow.
function clawPose(px,py,side,lift){
 const u=px-side*16*lift,v=py-36*lift;
 const angle=-side*.36*lift;
 return {u,v,angle,elbowX:px+side*(12-19*lift),elbowY:247+3*lift,
  wristX:u-18*Math.sin(angle),wristY:v+(7+11*lift)*Math.cos(angle)};
}
// The swat has its own wind-up, contact and recovery, independent of the face.
function scentArm(px,py,inward,k,t,nose,react,roll){
 if(k==='claw')return clawPose(px,py,inward,roll);
 const swat=k==='slap',tuck=k==='tuck'?react:0,push=k==='push'?react:0;
 const wind=swat?smooth(t,.66,.94)-smooth(t,.94,scentHit):0;
 const strike=swat?smooth(t,.94,scentHit)-smooth(t,1.12,1.38):0;
 const lift=swat?smooth(t,.73,nose?1.07:.96)-smooth(t,1.17,1.56):0;
 const u=px+inward*(22*tuck-34*push+12*wind+(nose?0:-22)*strike);
 const v=py+27*tuck-9*push-(nose?87:26)*lift+(nose?0:22)*strike;
 const angle=inward*(.52*tuck-.53*push+.28*wind+(nose?-.12:-.85)*strike);
 return {u,v,angle,wristX:u-14*Math.sin(angle),wristY:v+(14-12*tuck)*Math.cos(angle),
  elbowX:px+inward*(12+9*tuck-12*push-9*lift-8*strike),elbowY:247+14*tuck-(nose?29:2)*lift};
}
function scentPaw(tuck,turn){
 const c=catStyle;
 oval(0,0,8,9,c.socks);
 // Roll the pads out of view when the paw folds. Keep a clear white cuff.
 g.save();g.translate(0,-1);g.scale(1,1-.94*tuck-.25*turn);
 if(tuck<.86){
  oval(0,2,2,2,c.pad,c.pad);
  for(const d of [-3,0,3])r(d-1,d?-3:-4,2,2,c.toePad);
 }
 g.restore();
}
// Keep the ears, forehead and collar on the same frame. The closed-eye
// atlas cell shifts the silhouette by a pixel, so borrow only its eyes.
function scentHead(closed){
 face(0,0,false,0);
 if(!closed)return;
 g.save();g.beginPath();
 g.rect(-19,-5,13,11);g.rect(0,-5,13,11);g.clip();
 face(0,0,true,0);
 g.restore();
}
function drawScent(s){
 const {part,result:k,t}=s.scent,c=catStyle;
 const right=part==='right',side=right?-1:1,nose=part==='nose',swat=k==='slap';
 const lean=smooth(t,.05,.85)-smooth(t,1.74,2.57);
 const react=smooth(t,k==='chomp'?.9:.96,scentHit)-smooth(t,swat?1.21:1.52,1.91);
 const hit=['claw','chomp','slap'].includes(k);
 const recoil=hit?smooth(t,scentHit,1.26)-smooth(t,1.48,2.2):0;
 const shove=k==='push'?react*34:swat?recoil*55:0;
 const near=(right?273:159)-side*(swat?20:k==='claw'?0:8);
 const claw=k==='claw';
 const flinch=claw?smooth(t,scentHit,1.28):recoil;
 const hook=k==='claw'?smooth(t,.64,1.04)-smooth(t,1.58,2.02):0;
 g.save();g.translate(scentX-(right?72*lean:0),scentY);
 g.scale(scentScale,scentScale);
 const x=(nose?216-(k==='chomp'?0:swat?33:13):near)-side*(245*(1-lean)/scentScale+shove+12*flinch+(claw?30:0));
 const y=(nose?145:claw?170:239)+22*(1-lean)+5*flinch+2*Math.sin(17*t)*lean;
 const turn=k==='turn'?smooth(t,.84,1.16)-smooth(t,1.52,2.02):0,bite=k==='chomp'?react:0;
 const snuffle=k==='sniffBack'?(smooth(t,.76,1.08)-smooth(t,1.49,1.91))*(1+.12*Math.sin(t*17)):0;
 shadow(222,307,108,13);
 shape([272,273,314,288,333,275,335,253],null,ink,30);
 shape([272,273,314,288,333,275,335,253],null,c.fur,23);
 shape([333,275,335,253],null,c.stripe,22);
 oval(220,235,82,72,c.fur);
 oval(218,230,59,66,c.bib,c.bib);
 for(const d of [-1,1])oval(220+d*56,291,31,17,c.socks);
 // Paint the upper legs behind the chin and the forearms in front.
 const arms=[];
 for(const [key,[px,py]] of Object.entries(scentModel)){
  if(key==='nose')continue;
  const active=key===(right?'right':'left'),inward=key==='left'?1:-1;
  const tuck=active&&k==='tuck'?react:0;
  const roll=active?hook:0;
  const {u,v,angle,wristX,wristY,elbowX,elbowY}=scentArm(px,py,inward,active?k:'',t,nose,react,roll);
  const shoulder=px+inward*20;
  const path=[shoulder,183,px+inward*10,211,elbowX,elbowY];
  shape(path,null,ink,42);shape(path,null,c.fur,36);
  arms.push({u,v,angle,tuck,roll,elbowX,elbowY,wristX,wristY});
 }
 const hx=226+26*turn-14*bite-12*snuffle,hy=125-11*bite+3*snuffle+2*Math.sin(s.catTime*3);
 g.save();g.translate(hx,hy);g.scale(3.26,3.26);
 g.rotate(.16*turn-.1*bite);
 scentHead(bite>.6||k==='pads'&&lean>.8);
 if(bite>.1){
  const h=Math.round(2+3*bite);
  oval(-3,9+h,7,h,ink);
  if(h>=4)r(-6,10+h,7,2,'#ae4450');
  if(bite>.45)for(const d of [-1,1])canine(r,-3+4*d,11,true,d);
 }
 g.restore();
 if(part&&lean>0){
  // Keep the human full size, anchored at the nose in the cat's coordinates.
  g.save();g.translate(x,y);g.scale(1/scentScale,1/scentScale);
  scentProfile(0,0,side,recoil);g.restore();
 }
 for(const {u,v,angle,tuck,roll,elbowX,elbowY,wristX,wristY} of arms){
  // The forearm passes in front of the chin as the cat lifts the paw.
  const forearm=[elbowX,elbowY,wristX,wristY];
  shape(forearm,null,ink,39);shape(forearm,null,c.fur,33);
  {
   g.save();g.translate(u,v);g.rotate(angle);
   const size=3.55-.48*roll-.82*tuck;
   g.scale(size,size);
   scentPaw(tuck,Math.abs(angle));
   const extend=react*(1-smooth(t,1.39,1.57));
   if(roll&&extend>0){
    for(const d of [-1,0,1]){
     const root=4*d,tip=root-.85*d,base=d?-6:-7;
     const end=base-(d?4:5.8)*extend;
     shape([root-1.25,base,root-.7,end+1,tip,end,root+1.25,base],cream,ink,.65);
    }
   }
   g.restore();
  }
 }
 if(bite>.65)shape([x-9,y-7,x-2,y-6,x-6,y+1],cream,ink,2);
 if(hit&&t>=scentHit&&t<1.45){
  for(const d of [-1,1])shape([x-30*side,y+d*29,x-39*side,y+d*40,x-31*side,y+d*39,x-37*side,y+d*51],null,gold,5);
 }
 g.restore();
 if(part&&t>.52&&t<1.73)bubble(t<scentHit?'すん…':scentResponses[k][0],96,40);
 if(t>1.58&&t<2.54)heart(right?319:71,101-30*(t-1.58));
}

// Anchor the paw to the knob in room coordinates, even for a kitten.
function askDoor(c,t){
 const z=roomCatScale,rise=doorHeight(t);
 const reach=rise*(1-.24*(smooth(t,2,2.24)-smooth(t,2.24,2.46)));
 const jaw=smooth(t,.24,.41)-smooth(t,.61,.82);
 shadow(c.x,c.y,21,4);
 g.save();g.translate(c.x,c.y);g.scale(-z,z);
 const hip=-20-13*rise,shoulder=-34-48*rise;
 const tail=[11,hip,27,hip+7,37,-9,49,-7,57,-12+5*Math.sin(6*t)];
 shape(tail,null,ink,13);shape(tail,null,catStyle.fur,9);shape(tail.slice(-4),null,catStyle.stripe,8);
 limb(9,hip,-9,shoulder,18);oval(10,hip,21,19,catStyle.fur);
 markCat('bowl',10,hip);
 for(const d of [-1,1]){
  limb(11+d*9,hip,11+d*12,-6,8);paw(11+d*12,-6);
 }
 oval(-11,shoulder,16,14,catStyle.bib);
 oval(-12,shoulder-4,14,4,red);
 for(const d of [-1,1]){
  if(d===1)face(-14+26*rise,shoulder-21,false,.32,0,jaw);
  const u=d===1?reach:rise*.68;
  const x=(-20+8*d)*(1-u)+(c.x-338)*u/z;
  const y=-6*(1-u)+(59-c.y)*u/z;
  const sx=-16+d*6,sy=shoulder+5;
  const elbow=(sx+x)/2+7*rise;
  limb(sx,sy,elbow,(sy+y)/2,6);limb(elbow,(sy+y)/2,x,y,5);paw(x,y);
 }
 g.restore();
 if(t>.24&&t<1.19)bubble('にゃあ〜',c.x-53,c.y-65);
}
