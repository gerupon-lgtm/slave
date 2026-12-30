// The living room keeps all care stations. The adjoining rooms scroll at the same scale.
function homeTrim(id,furnished){
 const dark='#592f35',wood='#a95433',light='#ec9551',rim='#ffca78',beige='#ffdd9b'
 const loft=id==='loft',house=id==='house'
 const left=55,right=house?153:166,w=right-left
 // Wall, plinth and parquet meet at the same level as the front hallway.
 r(0,0,278,94,beige)
 for(let x=0;x<278;x+=14){r(x,0,2,86,'#f3a767');r(x+2,0,1,86,'#fff1c1')}
 r(0,82,278,13,wood);r(0,82,278,2,rim);r(0,84,278,6,'#cd7543');r(0,93,278,2,dark)
 block(left,-8,w,79,dark)
 r(left+3,0,w-6,66,wood)
 r(left+6,0,w-12,63,'#66c2ea')
 r(left+2,64,w-4,3,light);r(left+3,65,w-6,1,rim)
 for(let d of [-1,1]){
  g.save();g.translate(d===1?left-2:right+2,0);g.scale(d,1)
  shape([0,-3,28,-3,22,10,13,25,8,40,17,74,4,76,0,75], '#b92849',ink,2)
  shape([6,-2,18,-2,5,33,3,34],'#ec5163',null)
  shape([25,-2,27,-2,15,21,8,34,11,23],'#f36770',null)
  shape([5,44,11,73,6,74,2,46],'#f3576b',null)
  block(-1,37,12,6,gold);g.restore()
 }
 // keep the sofa sprite intact
 g.save()
 g.beginPath();g.moveTo(0,43);g.lineTo(71,43);g.lineTo(78,49);g.lineTo(78,60);g.lineTo(85,60);g.lineTo(89,64);g.lineTo(89,99);g.lineTo(82,99);g.lineTo(82,105);g.lineTo(0,105);g.closePath();g.clip()
 g.drawImage(home,0,0,360,144,0,0,360,110);g.restore()
 if(furnished){g.save();g.translate(-131,0)}
 {
  block(223,82,52,27,wood);r(226,85,46,20,'#683137')
  for(let i=0;i<7;i++)r(227+i*6,87+i%3*2,5,17-i%3*2,[red,cream,aqua,gold][i%4])
  block(221,78,55,6,light);r(223,79,51,2,rim)
  if(furnished)g.restore();else{
  if(!loft){
   block(234,17,31,28,dark);block(236,19,27,24,'#ed9e58');r(239,22,21,18,cream)
   for(let [x,y] of [[241,28],[245,25],[251,25],[255,28]])r(x,y,3,4,wood)
   r(245,34,9,4,wood);r(247,31,5,4,wood)
  }
  block(239,66,16,12,'#c5593f');block(237,64,20,6,'#fb8957');r(241,65,9,2,rim)
  shape([246,64,235,60,233,54,238,54,244,58,245,49,250,49,250,59,257,54,261,54,259,60,252,64],'#62a34e',dark,2)
  r(246,52,2,8,'#bada69')
 }
 }
 if(loft){
  const edge=furnished?228:276
  block(171,-4,edge-171,42,'#75443b')
  r(174,0,edge-177,32,'#4c3348')
  r(175,0,edge-179,5,'#68403c')
  for(let x=180;x<edge-4;x+=18)r(x,0,2,26,'#5e3842')
  for(let x=211;x<edge-4;x+=14)block(x,16,6,20,light)
  block(171,16,6,20,light)
  block(209,12,edge-208,7,light);r(211,13,edge-212,1,rim);block(169,12,10,7,light)
  block(169,32,edge-168,10,wood);r(171,33,edge-172,3,rim)
  for(let i=0;i<6;i++){let y=42+i*11,x=188-i*2;block(x,y,27,6,light);r(x+2,y+1,23,2,rim)}
  for(let x of [185,210]){
   shape([x,34,x-15,106],null,ink,8);shape([x,34,x-15,106],null,'#ac6139',5);shape([x-1,34,x-16,104],null,rim,2)
  }
 }else{
  block(162,-5,55,101,wood);r(166,0,47,94,'#5a3745')
  r(165,0,3,94,light)
  for(let i=0;i<10;i++){
   const x=194-4*i,y=18+i*10;
   block(x,y,216-x,12,'#b45a32')
   r(x+3,y+2,211-x,6,'#d47741')
   block(x-1,y-2,218-x,6,light);r(x+1,y-1,215-x,2,rim)
  }
  for(let i=0;i<4;i++)block(157+i*8,81-i*20,5,29,light)
  shape([159,82,191,2],null,ink,8);shape([159,82,191,2],null,light,5);shape([158,81,190,1],null,rim,2)
  block(154,78,10,10,wood);r(156,80,6,3,rim)
 }
}
const stepY=n=>210-12*n;
// Local coordinates within the 151 × 63 window shared with windowSky.
function countryView(period){
 const [far,near,field,water]=[
  ['#70a6a3','#46876c','#bbcb54','#c4e3cf'],['#66a2b9','#38867b','#abd444','#82d8e4'],
  ['#a16375','#754e71','#dd9e45','#ffca82'],['#403a65','#262640','#364958','#586183']
 ][period];
 for(let x=106;x<257;x+=3){
  const crest=Math.floor(Math.min(Math.abs(x-141)*.58+19,Math.abs(x-185)*.49+30,Math.abs(x-235)*.5+16));
  r(x,crest,4,52-crest,far);
  const y=Math.floor(37+7*Math.cos(x*.066));
  r(x,y,4,52-y,near);
 }
 r(106,49,151,14,field);r(106,53,151,2,water);r(106,59,151,3,water);
 for(let x=114;x<254;x+=26){r(x,51,3,6,field);r(x-3,58,5,5,field)}
 if(period!==3){
  for(const [x,y] of [[156,12],[167,18],[171,9]]){
   r(x,y,3,2,ink);r(x+5,y,3,2,ink);r(x+3,y+2,2,2,ink);
  }
 }else for(const x of [125,163,176,203,229])r(x,49+x%9,2,2,'#fff39f');
}
function drawHomeSection(id,index,v=s){
 const h=residences[id],name=h.rooms[index];
 if(index===0){roomBase(id,0,v);hallway({door:'shut'});return}
 if(name==='縁側'){
  gardenRoom(false,true);
  // Planks cover the whole tatami layer. Let their grain show through the sunlight.
  r(0,110,360,250,'#df9654');
  for(let y=110;y<360;y+=23){
   r(0,y,360,2,'#bc733c');r(0,y+2,360,2,'#f9bb6a');
   for(let x=(y*7)%104;x<360;x+=116)r(x,y+15,35,1,'#d98b4c');
  }
  for(let y=0;y<88;y+=2)r(106+Math.floor(y*.64),127+y,98,2,'#fff4bd91');
  for(const x of [10,272]){
   block(x,12,11,164,'#9d553c','#713d32');r(x+2,14,3,159,'#c77d4a');
   r(x-2,176,15,2,'#b76637');
  }
  return;
 }else{
  studioRoom();r(0,0,360,146,h.wall);r(0,137,360,9,ink);
  for(let x=0;x<360;x+=19)r(x,0,3,136,'#ffffff22');
  block(123,19,114,92,cream);block(130,26,100,76,'#79c5db');
  r(131,77,98,24,'#77ae75');
  if(id==='house'&&v?.budget?.rural){
   g.save();g.translate(131,27);g.scale(98/151,74/63);g.translate(-106,0);countryView(1);g.restore();
  }
  r(180,26,4,76,cream);r(130,62,100,4,cream);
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
  const arrived=!j.cancelled&&j.reason!=='tour'&&homeId(v)===j.to;
  const room={...v,relocation:null};
  if(arrived){room.cat={x:147,y:223};room.p={x:223,y:245}}
  paintRoom(room);g.save();g.globalAlpha=1-smooth(t,.35,.65);r(0,0,360,360,ink);g.restore();return;
 }
 const {x,y}=j.cat,spot=homeSpot(v),hiding=['hide','lure','approach','bait','miss','search','shy'].includes(m)&&reachedHidingSpot(v);
 const capturing=j.attempt?.id==='force'&&(m==='carry'||m==='bait'&&t>.7);
 const inside=['ready','depart','unpack'].includes(m),walking=dist(j.target,j.owner)>1;
 g.save();g.translate(-Math.round(left),0);
 h.rooms.forEach((name,i)=>{
  g.save();g.translate(360*i,0);drawHomeSection(id,i,v);if(!i&&j.reason==='tour'){drawGoods(v);sofaAndPillow(v)}g.restore();
 });
 // The box and its occupant share the tread, including the final approach.
 const spotLift=floorLift(h,spot);
 g.save();g.translate(0,-spotLift);
 if(oldSteps.includes(m)||['unpack','search','shy','explore'].includes(m)){
  g.save();g.translate(0,spotLift);
  if(!oldSteps.includes(m)&&j.hide===0)packedBox(62,177,true);
  else packedBox(141,232,m!=='pack');
  g.restore();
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
 if(m==='ready'){
  guestSprite({...v,visit:{i:5,t}},282,230,'rest');
  packedBox(240,236,true);bubble('元気でね',271,111);
 }
 const shade=m==='depart'?smooth(t,.25,1.4):m==='unpack'?1-smooth(t,0,.9):m==='return'?smooth(t,0,.35):0;
 if(shade){g.globalAlpha=shade;r(0,0,360,360,ink)}
 g.restore();
}

// Souvenir view for the offer, using the hills and paddies seen from upstairs.
function drawBranchTown(canvas){
 const previous=g;
 try{
  g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
  r(0,0,151,63,'#8edcff');
  for(const [x,y] of [[12,9],[79,12],[115,6]]){
   r(x,y,19,3,cream);r(x+4,y-3,9,3,cream);
  }
  g.save();g.translate(-106,0);countryView(1);g.restore();
  // Slate roof and an open veranda overlooking the fields.
  const edge='#422a39',wood='#975244',paper='#ffdfa4',tile='#395075',shine='#657fa6';
  r(0,53,57,9,'#71903e');r(0,60,79,3,'#a7794f');
  for(const [x,y,w] of [[17,22,24],[10,35,41]]){
   r(x,y,w,19,edge);r(x+1,y+1,w-2,17,paper);
   for(let i=0;i<7;i++){
    r(x-i,y+i,w+i*2,2,edge);
    r(x-i+2,y+i+1,w+i*2-4,1,i%3===0?shine:tile);
   }
   for(let n=x+4;n<x+w-5;n+=9){
    r(n,y+9,8,9,wood);r(n+1,y+10,6,7,'#7cc5d6');r(n+1,y+10,6,2,'#def4df');
   }
  }
  r(10,54,43,3,wood);r(12,57,40,1,edge);r(35,44,8,11,wood);r(40,50,1,1,cream);
  for(const [x,y] of [[5,46],[59,43],[138,46],[147,52]]){
   r(x,y,3,11,wood);
   for(let n=0;n<5;n++){
    r(x-n-1,y-12+3*n,5+2*n,4,'#2b6756');
    r(x-n,y-12+3*n,2+n,2,'#8db64a');
   }
  }
  // A neighbourhood cat at the garden gate.
  r(71,54,7,7,edge);r(71,52,2,2,edge);r(76,52,2,2,edge);
  r(72,56,1,1,cream);r(76,56,1,1,cream);r(78,60,4,1,edge);r(81,57,1,3,edge);
 }finally{g=previous}
}
