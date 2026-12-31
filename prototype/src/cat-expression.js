// Frame 0 of the room atlas, excluding the whisker touching the lower lid.
// Cache the 11px eye at native resolution so rotation cannot split its pixels.
const closeEyeTiles=new Map();
function closeEye(x,y,width=11,height=width,lookX=-1,lookY=0,dilate=false){
 const dx=Math.round(lookX),dy=Math.round(lookY);
 const key=[catStyle.iris,catStyle.atlasMuzzle,dx,dy,dilate].join('/');
 let tile=closeEyeTiles.get(key);
 if(!tile){
  tile=document.createElement('canvas');tile.width=tile.height=11;
  const ctx=tile.getContext('2d'),rim='#271c32';
  const rows=[2,3,4,5,5,5,5,5,4,3,2];
  const crescent=[0,1,2,1,2,2,2,1,2,1,0];
  for(let i=0;i<11;i++){
   const w=rows[i];
   ctx.fillStyle=rim;ctx.fillRect(5-w,i,2*w+1,1);
   if(i===0||i===10)continue;
   ctx.fillStyle=catStyle.iris;
   if(dx===-1&&!dy&&!dilate){
    ctx.fillRect(5+w-crescent[i],i,crescent[i],1);
   }else{
    for(let u=1-w;u<w;u++){
     if((u-dx)**2+(i-5-dy)**2>(dilate?21:15))ctx.fillRect(5+u,i,1,1);
    }
   }
  }
  ctx.fillStyle=catStyle.atlasMuzzle;
  ctx.fillRect(Math.max(2,3+dx),Math.max(2,2+dy),2,2);
  closeEyeTiles.set(key,tile);
 }
 g.save();g.imageSmoothingEnabled=false;
 g.drawImage(tile,x-width/2,y-height/2,width,height);
 g.restore();
}
// Expression overlays use local coordinates. Movement supplies the pose and timing.
function face(x,y,closed,angle,lick=0,jaw=0,ear=0,peek=false,gazeX=-1,gazeY=0){
 g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle);
 // Match the nose and eye centres of the room poses without cropping a sprite.
 g.translate(-3,0);g.scale(1.1,1.15);
 careHead(0,0,peek?.76:closed,0,lick,ear,gazeX,gazeY-smooth(jaw,.12,.8));
 g.restore();
 if(jaw>.04){
  g.save();g.translate(x,y);g.rotate(angle);flehmenFace(jaw);g.restore();
 }
}
function flehmenFace(jaw){
 // The eyes move with the head. Only the mouth is overlaid.
 const lip=catStyle.muzzle;
 const h=Math.ceil(6*jaw);
 r(-8,9,11,3,lip);
 r(-3,8,1,2,ink);
 r(-5,9,4,h,ink);
 r(-6,10,6,Math.max(1,h-1),ink);
 if(h>1)r(-5,10,4,h-1,'#632338');
 if(h>=4)r(-5,8+h,4,1,'#eb868c');
 if(h>=5)r(-4,7+h,2,1,'#eb868c');
}

// Mirror the taper so both tips curve one pixel toward the mouth.
function canine(rect,x,y,small=false,side=1){
 x=Math.round(x);y=Math.round(y);
 const base=small?3:5;
 rect(x-(base>>1),y,base,1,cream);
 if(!small)rect(x-1,y+1,3,1,cream);
 rect(x-(side>0?1:0),y+(small?1:2),2,1,cream);
 rect(x-side,y+(small?2:3),1,1,cream);
}

// Nose offsets in the close-up sprites at 1.85x (frames 30 and 16).
function biteCenter(catX,gentle){return catX-(gentle?58:55)}
function biteFace(x,gentle){
 const spread=gentle?7:8;
 r(x-1,223,2,4,ink);
 oval(x,229,gentle?10:12,gentle?3:5,ink);
 for(const side of [-1,1])canine(r,x+side*spread,gentle?228:227,gentle,side);
}

function replyBlink(t,linger=false){
 if(linger){
  const blink=u=>smooth(u,0,.32)-smooth(u,.87,1.18);
  return blink(t-.16)+blink(t-1.51);
 }
 const blink=u=>smooth(u,0,.38)-smooth(u,.64,1.04);
 return blink(t-.34)+blink(t-1.55);
}
function sleepingEyes(a){
 return Math.max(1-smooth(a.t,.12,.62),replyBlink(a.t-.34),smooth(a.t,4.04,4.62));
}
function sleepingMouth(t){return smooth(t,3,3.35)-smooth(t,3.89,4.18)}
function replyFace(a,x,y,angle){
 const t=a.t;
 g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle);
 if(a.kind==='blink'){
  face(0,0,sleepingEyes(a),0);
  g.translate(27,44);silentFace(sleepingMouth(t));
 }else{
  const twitch=a.kind==='ear'?Math.max(0,1-Math.abs(t-.76)/.17,1-Math.abs(t-1.28)/.16):0;
  face(0,0,true,0,0,0,twitch);
 }
 g.restore();
}
function slowBlinkFace(closed){
 if(closed<=0)return;
 // Keep the nose and whiskers fixed. Reveal the closed-eye pose from
 // both lids, compressing just the open eyes into the remaining gap.
 const atlas=coatSheet(catStyle),h=Math.round(14*(1-closed));
 for(const x of [29,49]){
  g.drawImage(atlas,5*152+x,76,16,16,x-77,-51,16,16);
  if(h>1)g.drawImage(atlas,x,77,16,14,x-77,-43-Math.floor(h/2),16,h);
 }
}
function silentFace(jaw){
 if(jaw<=.1)return;
 // Frame 0 has its nose at (-30,-38). Open the lower jaw only.
 const h=Math.round(1+5*jaw);
 r(-36,-35,13,4,catStyle.atlasMuzzle);
 r(-31,-37,2,3,ink);
 oval(-30,-35+h,6,h,'#932f40');
 if(h>=4)r(-33,-38+2*h,7,2,'#ff9e99');
}

function angryFace(rect){
 // Lower the eyelids toward the nose and turn down the corners of the mouth.
 for(const dir of [-1,1]){
  const eye=-31+dir*11;
  for(let k=-6;k<7;k++){
   const edge=-42-Math.round(k*.45);
   rect(eye+dir*k,-49,1,edge+49,catStyle.fur);
   rect(eye+dir*k,edge,1,2,ink);
  }
 }
 rect(-40,-36,18,6,catStyle.muzzle);rect(-35,-36,8,2,ink);
 rect(-38,-34,4,2,ink);rect(-28,-34,4,2,ink);
}

function matchMouth(x,y,open,box,rect){
 // Frame 30. The finger ends between the upper and lower jaws.
 box(x-7,y-2,15,open?9:6,ink,2);
 if(open)rect(x-4,y+3,9,2,'#e77476');
 else rect(x-7,y,10,2,'#ffbd88');
 for(const side of [-1,1])canine(rect,x+side*5,y-1,true,side);
}

function clerkFace(smile){
 for(const d of [-1,1]){
  g.save();g.scale(d,1);
  if(smile)shape([9,-1,14,-7,21,-9,27,-8,33,-2],null,midnight,3);
  else{
   shape([12,-12,24,-19],null,midnight,3);
   g.scale(d,1);
   closeEye(20*d,0,21,23);
   g.scale(d,1);
  }
  shape([32,9,41,7,51,9],null,midnight,2);shape([31,14,39,15,48,20],null,midnight,2);
  g.restore();
 }
 if(!smile)shape([-6,11,7,11,5,18,1,21,-3,19], '#ed7776');
 shape([-11,7,-8,11,-4,11,0,8,5,11,9,10,11,7],null,midnight,2);
 r(-1,1,2,8,midnight);shape([-4,0,4,0,4,3,0,6,-4,3],catStyle.cardNose,null);
}

// Eyelids follow the two different eye lines in the standing and arched poses.
function bristlingFace(catX,z,level,growl,eyesOnly=false){
 // Snap both edges of each pixel to avoid seams at the close-up scale.
 const rect=(x,y,w,h,color)=>{
  const left=Math.round((x-77)*z),top=Math.round((y-127)*z);
  r(catX+left,291+top,Math.round((x+w-77)*z)-left,Math.round((y+h-127)*z)-top,color);
 };
 const arched=level>=3,fur=catStyle.fur,lip=catStyle.atlasMuzzle;
 for(const side of [-1,1]){
  const cx=side<0?37:56,top=arched?(side<0?74:75):79;
  // The lids slope down towards the nose. Keep the original lower iris.
  for(let i=0;i<12;i++){
   const x=cx+side*(i-5)-(side>0?1:0);
   const h=level===2?4-Math.floor(i/4):7-Math.floor(i/2);
   rect(x,top,1,h,i<2?lip:fur);
   rect(x,top+h,1,2,ink);
  }
  if(!arched||side<0)rect(cx-1,top+(arched?8:6),1,1,cream);
 }
 if(eyesOnly)return;
 const x=arched?46:47,y=arched?89:92;
 rect(x-6,y,13,3,lip);
 if(growl){
  rect(x-5,y,11,4,ink);rect(x-4,y-1,9,1,ink);
  rect(x-2,y+2,5,1,'#e88186');
  for(const side of [-1,1])canine(rect,x+side*3,y,true,side);
 }else{
  rect(x-3,y,7,1,ink);
  for(const side of [-1,1])rect(x+side*4,y+1,1,level===2?1:2,ink);
 }
}
