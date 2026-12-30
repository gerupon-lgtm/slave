// Expression overlays use local coordinates. Movement supplies the pose and timing.
function face(x,y,closed,angle,lick=0,jaw=0,ear=0,peek=false){
 g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle);
 g.beginPath();g.moveTo(-29,-28);g.lineTo(23,-28);g.lineTo(26,-4);
 g.lineTo(26,10);g.lineTo(16,17);g.lineTo(8,23);g.lineTo(-9,23);g.lineTo(-30,11);g.closePath();g.clip();
 const sheetX=closed?5*152:0;
 if(ear>0){
  g.drawImage(coatSheet(catStyle),sheetX,0,152,68,-50,-83+7*ear,152,68);
  g.drawImage(coatSheet(catStyle),sheetX,68,152,68,-50,-15,152,68);
 }else g.drawImage(coatSheet(catStyle),sheetX,0,152,136,-50,-83,152,136);
 if(peek)g.drawImage(coatSheet(catStyle),30,82,33,3,-20,-1,33,3);
 if(jaw>.04)flehmenFace(jaw);
 g.restore();
 if(lick>0){
  g.save();g.translate(x,y);g.rotate(angle);
  oval(-3,10+lick,4,2+lick,'#ff7990','#962e4b');g.restore();
 }
}
function flehmenFace(jaw){
 // E3 keeps the round eyes and a shared, slightly elevated gaze.
 const lip=catStyle.muzzle;
 if(jaw>.12){
  const d=smooth(jaw,.12,.8),rim='#271c32',iris=catStyle.iris;
  for(const x of [-13,6]){
   g.save();g.globalAlpha*=d;
   r(x-4,-1,9,5,iris);r(x-3,-2,7,7,iris);r(x-2,-3,5,9,iris);
   r(x-4,-2,7,5,rim);r(x-3,-3,5,7,rim);r(x-3,-4,4,9,rim);
   r(x-3,-3,2,2,'#fff5d6');
   g.restore();
  }
 }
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

function upwardEyes(){
  for(const x of [-13,6]){
   oval(x,0,6,6,catStyle.iris);oval(x-1,-2,4,4,ink,ink);r(x-3,-5,2,2,'white');
  }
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
  face(0,0,false,0);
  g.translate(27,44);slowBlinkFace(sleepingEyes(a));silentFace(sleepingMouth(t));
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
   shape([11,-5,16,-11,23,-12,29,-7,30,2,26,9,19,11,13,8,11,4],catStyle.cardIris,midnight,2.3);
   shape([12,-2,16,-5,21,-4,24,1,23,7,20,10,15,9,12,6],midnight,null);
   r(17,-3,4,4,'white');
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
