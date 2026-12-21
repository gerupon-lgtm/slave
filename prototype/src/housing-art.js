// The living room keeps all care stations. The adjoining rooms scroll at the same scale.
function homeTrim(id){
 if(!id||id==='studio'||id==='garden')return;
 const color=residences[id].wall;
 const {stairs,window}=roomLayouts[id],left=window.right;
 block(left,11,29,86,color);r(left+2,16,25,76,'#ffdb98');
 if(id==='house'){
  for(const {x,y} of stairs)block(x-9,y,18,6,color);
 }else if(id==='loft'){
  for(let i=0;i<6;i++)block(left+3,81-i*11,22,5,color);
  for(const x of [left+2,left+23])r(x,20,4,70,ink);
 }else{
  const count=id==='two'?2:1,w=Math.floor(24/count);
  for(let i=0;i<count;i++){
   const x=left+3+w*i;block(x,23,w-1,68,color);r(x+3,52,4,5,gold);
   r(x+2,28,w-5,12,'#91d4cc');
  }
 }
}
const stepY=n=>210-12*n;
function drawHomeSection(id,index){
 const h=residences[id],name=h.rooms[index];
 if(index===0){roomBase(id);hallway({door:'shut'});return}
 if(name==='縁側'){
  gardenRoom();
  for(let i=0;i<8;i++){r(0,112+23*i,360,22,'#df9654');r(0,112+23*i,360,3,'#fbc47a')}
  for(const x of [10,272])block(x,12,11,164,'#7e4234');
  for(let i=0;i<4;i++)r(106+i*14,127+i*22,98,21,'#ffe2a1');
 }else{
  studioRoom();r(0,0,360,146,h.wall);r(0,137,360,9,ink);
  for(let x=0;x<360;x+=19)r(x,0,3,136,'#ffffff22');
  block(123,19,114,92,cream);block(130,26,100,76,'#79c5db');
  r(131,77,98,24,'#77ae75');r(180,26,4,76,cream);r(130,62,100,4,cream);
  if(name.includes('寝室')){
   block(33,116,152,79,'#a65143');block(34,126,151,61,cream);
   block(38,131,44,46,'#ffdc9c');block(86,125,100,63,'#c85164');r(91,130,12,52,'#ed8993');
   block(250,144,57,46,'#df984d');block(267,105,22,38,'#ffe397');
  }else if(name==='書斎'){
   for(const x of [23,257]){block(x,19,83,163,'#82462e');
    for(let i=0;i<4;i++)for(let n=0;n<6;n++){
     const size=23+(n*7+i*4)%12;
     block(x+6+n*12,56+i*39-size,11,size,[gold,cream,aqua,red][(n+i)%4]);
    }
   }
   block(134,154,114,44,'#b56542');r(144,160,94,4,gold);
  }else{
   for(let n=0;n<9;n++){
    const x=42+n*26,y=stepY(n);
    block(x,y,33,224-y,'#9d5537');block(x-3,y,39,8,'#ffbd72');
   }
   block(272,stepY(8),88,14,'#e18e4d');
   for(let i=0;i<4;i++)block(278+i*20,stepY(8)-40,6,41,cream);
   r(270,stepY(8)-42,90,6,ink);
  }
 }
 block(0,0,8,178,'#5c3741');r(0,178,8,14,gold);
}
const boxFront=-11,hidingBoxY=234;
function packedBox(x,y,sealed=false){
 block(x-31,y-30,62,45,'#ad5e32');block(x-29,y-29,58,17,sealed?'#ffbc6b':'#643842');
 block(x-31,y+boxFront,62,28,'#ed9951');
 if(sealed)r(x-5,y-28,10,43,'#ffe49c');
 else for(const d of [-1,1])block(x+(d<0?-43:27),y-24,17,10,'#ffc777');
 r(x+11,y-5,14,11,cream);
}
function carrierArt(x,y,inside){
 block(x-30,y-56,60,18,ink);r(x-22,y-51,44,9,gold);
 block(x-46,y-44,92,51,'#389698');block(x-37,y-39,74,39,ink);
 if(inside){g.save();g.translate(x,y-20);g.scale(roomCatScale,roomCatScale);face(0,0,false,.09);g.restore()}
 for(let i=-3;i<=3;i++)r(x+i*10-1,y-37,2,37,'#f9e2b9');
 r(x-43,y,86,4,'#87caba');
}
function housingDirection(v){
 const j=v.relocation,here=roomIndex(j.owner),there=roomIndex(j.cat),rooms=dwelling(v).rooms;
 if(here===there&&Math.abs(j.cat.x-j.owner.x)<132)return '';
 const up=rooms[there]==='ロフト'||rooms[there].includes('２階');
 const down=rooms[here]==='ロフト'||rooms[here].includes('２階');
 return (up?'上から ':down?'下から ':'')+(j.cat.x>j.owner.x?'とことこ →':'← とことこ');
}
function floorLift(h,p){
 if(!['階段','ロフト'].includes(h.rooms[roomIndex(p)]))return 0;
 // Blend at both ends so the same step always supports the feet,
 // independently of the vertical component of a tap.
 const x=p.x%360,u=smooth(x,8,42)*(1-smooth(x,276,352));
 const feet=stepY(clamp((x-42)/26,0,8));
 return (p.y-feet)*u;
}
function drawLure(j,owner,spot){
 const {id}=j.attempt,t=j.t;
 const x=spot.x+21,y=spot.y-18;
 if(id==='call'){bubble('おいで',owner.x,owner.y-82);return}
 if(id==='wait'){bubble('……',owner.x,owner.y-79);return}
 const hand={x:owner.x-11,y:owner.y-27};
 limb(owner.x,owner.y-33,hand.x,hand.y,5,'#ffbf84');
 if(id==='finger'){limb(hand.x,hand.y,x-8,y-4,3,'#ffbf84');return}
 if(id==='wand'){littleWand({x:x-19+6*Math.sin(12*t),y:y-11+5*Math.cos(16*t)},1,.28);return}
 if(id==='food'){dish(x,y+6,.67,1);return}
 if(id==='paste'){
  g.save();g.translate(x-12,y-1);g.rotate(.38);block(0,-3,26,9,red);r(7,-2,8,6,cream);r(-4,-1,5,4,'#efaa75');g.restore();return;
 }
 if(id==='silvervine'){
  shape([x-10,y-2,x+6,y+4],null,ink,7);shape([x-10,y-2,x+6,y+4],null,'#ce8748',4);
  for(let i=0;i<3;i++)r(x-8+i*6,y-8-6*Math.sin(6*t+i),3,3,'#b4d164');
 }
 if(id==='snack')for(let i=0;i<3;i++)oval(x-6+i*5,y+i%2*4,3,3,gold);
}
// Keep the chest behind the same edge that masks the lower half of the face.
function hidingPose(spot,lift,reply){
 const edge=spot.y===224?hidingBoxY+boxFront:spot.y+4;
 const rise=Math.min(1,lift)*(spot.y===224?37:32);
 const head=Math.round(edge+14-rise-reply);
 return {edge,head,chest:head+22};
}
function drawHidingCat(v,spot,lift,listening){
 const j=v.relocation,x=spot.x,base=spot.y;
 const reply=j.reply?6*smooth(j.t,0,.16)*(1-smooth(j.t,.76,1.05)):0;
 const {edge,head,chest}=hidingPose(spot,lift,reply);
 if(base!==224)block(x-27,base-12,54,16,ink);
 g.save();g.beginPath();g.rect(x-44,edge-64,71,64);g.clip();
 const wag=listening&&v.nature==='playful'?14:4;
 const tip=edge-16+5*Math.sin(v.catTime*wag);
 limb(x-10,edge+2,x-26,edge-6,4);
 limb(x-26,edge-6,x-30,tip,4);
 if(head-16<edge){
  oval(x,chest,14,20,catStyle.fur);
  oval(x-1,chest-4,9,14,catStyle.bib,catStyle.bib);
  g.translate(x,head);g.scale(roomCatScale,roomCatScale);
  face(0,0,false,-.1,0,0,listening&&v.nature==='patient'?.86:0);
 }
 g.restore();
 // Rest the paws on the lip as the shoulders come into view.
 const reach=smooth(edge-head,12,19);
 if(reach>0)for(const side of [-1,1]){
  g.save();g.translate(x+side*10,edge-1);g.scale(.66*reach*lifeSize(v),.66*reach*lifeSize(v));
  paw(0,0);g.restore();
 }
}
function drawHousing(v){
 const j=v.relocation,m=j.stage,t=j.t,id=homeId(v),h=dwelling(v),left=cameraLeft(v);
 if(m==='return'&&t>=.35){
  const arrived=j.reason!=='tour'&&homeId(v)===j.to;
  const room={...v,relocation:null};
  if(arrived){room.cat={x:147,y:223};room.p={x:223,y:245}}
  paintRoom(room);g.save();g.globalAlpha=1-smooth(t,.35,.65);r(0,0,360,360,ink);g.restore();return;
 }
 const {x,y}=j.cat,spot=homeSpot(v),hiding=['hide','lure','approach','bait','miss','search','shy'].includes(m)&&dist(j.cat,spot)<4;
 const capturing=j.attempt?.id==='force'&&(m==='carry'||m==='bait'&&t>.7);
 const inside=['ready','depart','unpack'].includes(m),walking=dist(j.target,j.owner)>1;
 g.save();g.translate(-Math.round(left),0);
 h.rooms.forEach((name,i)=>{
  g.save();g.translate(360*i,0);drawHomeSection(id,i);if(!i&&j.reason==='tour'){drawGoods(v);sofaAndPillow(v)}g.restore();
 });
 // The box and its occupant share the tread, including the final approach.
 const spotLift=floorLift(h,spot);
 g.save();g.translate(0,-spotLift);
 if(oldSteps.includes(m)||['unpack','search','shy','explore'].includes(m)){
  g.save();g.translate(0,spotLift);packedBox(141,232,m!=='pack');g.restore();
  if(!['pack','tape','ready','depart','unpack'].includes(m)&&spot.y===224)packedBox(spot.x,hidingBoxY);
 }

 if(j.blanket){block(spot.x+25,spot.y+10,65,20,'#ee6675');r(spot.x+31,spot.y+14,53,3,cream)}
 g.restore();
 if(oldSteps.includes(m)&&!['pack','tape'].includes(m)||m==='unpack')carrierArt(184,238,inside);
 if(!inside&&!capturing){
  if(hiding){
   const peek=m==='bait'?smooth(t,.08,.75)*(j.attempt.won?1:.55):m==='miss'?.55*(1-smooth(t,0,.48)):0;
   const listening=m==='lure'&&t%8>3.5;
   const lift=Math.max(j.calm/100,peek,listening?(v.nature==='sensitive'?.73:.46):0);
   g.save();g.translate(0,-spotLift);drawHidingCat(v,spot,lift,listening);
   if(j.reply==='snack')for(let i=0;i<3;i++)r(spot.x+38+i*5,spot.y+18-i%2*6,4,4,gold);
   g.restore();
  }else{
   const atBox=m==='pack'&&Math.abs(x-141)<3,step=8+Math.floor(v.catTime*13)%4;
   const climb=floorLift(h,j.cat);
   const running=['search','explore','tour','carry','hide'].includes(m)||m==='pack'&&!atBox;
   if(m==='tape'){
    r(123,200,59,6,cream);
    if(x<183){shadow(x,y-climb,22,4);cat(x,y-climb,step,roomCatScale,true)}
    else{
     const bat=.5+.5*Math.sin(10*t);
     reachPose(x,y-climb,t,false,x-163,204-y+climb+6*bat,smooth(t,.28,.62)*(1-.32*bat));
    }
   }else{
    shadow(x,y-climb,22,4);cat(x,y-climb,atBox?0:running?step:m==='settled'?5:19,roomCatScale,j.right);
    if(atBox)block(110,221,62,28,'#ed9951');
   }
  }
 }
 const owner={x:j.owner.x,y:j.owner.y-floorLift(h,j.owner)};
 human({...v,p:owner,cat:j.cat,target:walking?j.target:null});
 if(capturing){
  const rise=m==='carry'?1:smooth(t,.7,1.55);
  const cx=owner.x-33+12*rise,cy=owner.y-28-8*rise;
  cat(cx,cy,19,roomCatScale,false);
  limb(owner.x,owner.y-30,cx,cy-5,5,'#ffbf84');
 }else if(m==='bait')drawLure(j,owner,{x:spot.x,y:spot.y-spotLift});
 if(j.reply==='finger'||j.reply==='stroke')limb(owner.x,owner.y-31,owner.x-26,owner.y-24,4,'#ffbf84');
 g.restore();
 const current=roomIndex(j.owner),dir=housingDirection(v);
 g.save();block(8,8,344,31,ink);printLabel(h.name+'　'+h.rooms[current],132,24,14,cream,222);
 printLabel(dir||((current+1)+' / '+h.rooms.length),292,24,13,gold,106);
 if(m==='shy'){
  block(62,292,236,32,ink);printLabel('安心',91,308,13,cream,48);r(122,304,160,8,'#645c74');r(122,304,160*Math.min(1,j.calm/100),8,'#7adfb6');
 }
 if(m==='ready'){guestSprite(5,282,230,0,t,id);packedBox(240,236,true);bubble('元気でね',271,111)}
 const shade=m==='depart'?smooth(t,.25,1.4):m==='unpack'?1-smooth(t,0,.9):m==='return'?smooth(t,0,.35):0;
 if(shade){g.globalAlpha=shade;r(0,0,360,360,ink)}
 g.restore();
}
