// Same 360px coordinates for touch targets, film frames and live play.
function kitchenCorner(s){
 const t=s.catTime;
 block(124,304,72,57,'#a25639');block(122,301,76,35,'#db914f');
 r(125,304,70,4,'#ffc877');r(127,335,66,3,'#6f3436');
 for(const x of [128,161]){block(x,340,31,23,'#be7141');r(x+12,344,7,3,gold)}
 block(128,309,29,6,ink);block(130,306,25,19,red);
 r(134,310,4,10,'#ff9180');block(139,299,8,6,ink);
 block(128,303,29,6,'#ffbb69');
 if(s.kitchen?.phase==='mix')for(let i=0;i<3;i++)r(137+Math.sin(t*3+i)*2+4*i,294-i*2+Math.sin(t*3+i)*2,2,5,'#fff4d9dd');
 printLabel('台所',176,318,14,ink,32);
 if(s.kitchen&&(kitchenDirty(s.kitchen)||debris(s.kitchen)))pad(186,300,.4,'white',.24);
}
function utensil(item,x,y,angle){
 const wood=item.bit===loose.spoon;
 g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle);
 block(-4,-25,9,44,wood?red:teal);r(-2,-20,2,29,wood?'#ff9882':'#75d5c7');
 if(wood){
  shape([-5,8,5,8,10,22,9,30,-9,30,-10,22],'#ffbb5d',ink,2);
  for(const dx of [-4,0,4])r(dx-1,16,2,10,'#ad562b');
 }else{
  oval(0,20,11,11,'#9caec2');oval(0,19,8,7,'#5d6081','#eefbff');r(-6,15,4,4,cream);
 }
 g.restore();
}
function flourBag(x,y,angle){
 g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle);
 block(-23,-48,46,51,'#fff7de');block(-24,-50,48,9,'#ec6261');r(-20,-6,40,6,'#eb7357');
 printLabel('小麦粉',0,-22,12,teal,38);g.restore();
}
// One costume and head palette for the stove and the last lap at midnight.
function kitchenOwner(gender,x,y,pose,grip=null){
 const {kneel=0,lean=0,smile=false,shock=false,tears=0,blink=false,stride=0}=pose;
 shadow(x,y,32,6);
 g.save();g.translate(x,y);g.scale(-1.85,1.85);g.imageSmoothingEnabled=false;
 for(const i of [-11,1]){
  const step=(i<0?-1:1)*stride;
  block(i,-21+11*kneel,11,17-10*kneel+step,'#3a4372');
  if(kneel<.5)ownerShoe(i-1,-8+step);
  else oval(i+5,-4,6,5,'#3a4372');
 }
 g.translate(0,11*kneel);g.rotate(lean);
 block(-14,-43,28,26,shirt.blue)
 for(const i of [-38,-28])r(-12,i,24,4,shirt.stripe)
 limb(-13,-37,-15,-23,5,shirt.blue);r(-18,-32,7,3,cream);oval(-15,-20,4,5,shirt.skin)
 for(const i of [-9,5])r(i,-43,4,15,'#ffcf88')
 shape([-9,-38,8,-38,9,-29,13,-14,-12,-14,-9,-30],'#e56348',ink,2)
 r(-10,-28,20,3,'#ffce80');r(-6,-23,12,6,'#ffc378');r(-4,-22,8,4,'#ec8353')
 g.drawImage(ownerHead(gender,false,smile||blink||tears>0),-23,-75);
 if(shock){
  for(const dx of [-6,7]){
   oval(dx,-53,4,5,cream);r(dx-1,-54,2,4,ink);
   r(dx-3,-60,6,1,ink);
  }
  r(-3,-49,8,4,shirt.skin);oval(1,-48,2,2,ink);
 }else if(tears){
  for(const dx of [-7,8])r(dx,-52,2,Math.ceil(8*tears),'#68ddff');
  r(-3,-49,8,4,shirt.skin);
  r(-2,-48,6,1,ink);r(-3,-47,2,1,ink);r(3,-47,2,1,ink);
 }
 const tx=grip?(x-grip.x)/1.85:15,ty=grip?(grip.y-y)/1.85:-20;
 const ex=grip?(tx+12)/2+3:16,ey=grip?(ty-36)/2+3:-28;
 limb(12,-36,ex,ey,5,shirt.blue);limb(ex,ey,tx,ty,5,shirt.blue);
 shape([ex-3,ey,ex+3,ey],null,shirt.stripe,2);
 if(!grip)oval(tx,ty,4,5,shirt.skin);
 g.restore();
}
// All timing uses the saved kitchen clock. No cookware remains on the race route.
function pancakeScene(k,gender=ownerGender(s)){
 const t=k.phase==='idle'?0:k.t;
 if(k.phase!=='idle'&&k.phase!=='mix')return;
 const hot=t>0&&t<bake.off;
 const lift=smooth(t,bake.off,bake.off+.38);
 const away=smooth(t,bake.off+.34,bake.plate);
 const serve=smooth(t,bake.serve,bake.serve+.72);
 const flip=smooth(t,bake.flip,bake.flip+.87);
 const toss=Math.sin(Math.PI*flip);
 const panX=172+250*away,panY=108-20*lift-4*toss,angle=.09*toss+.14*away;
 const grip={x:panX+69*Math.cos(angle),y:panY+69*Math.sin(angle)};
 const retreat=smooth(t,bake.plate,bake.plate+.85);
 const stride=away>0&&away<1||retreat>0&&retreat<1?Math.round(Math.sin(34*t)*2):0;
 kitchenOwner(gender,287+250*(away-retreat),206,{stride,smile:t>bake.butter},t<bake.plate?grip:null);
 if(away<1){
  g.save();g.translate(0,15*away);g.globalAlpha=1-away;
  block(122,118,100,16,'#435163');r(129,123,10,4,hot?red:'#29263a');r(147,123,10,4,cream);
  if(hot)for(let i=0;i<5;i++)oval(140+16*i,117,5,4+Math.sin(19*t+i),'#60dcfd','#3877b7');
  g.restore();
 }
 if(t<bake.plate){
  g.save();g.translate(panX,panY);
  g.rotate(angle);
  block(35,-4,47,10,'#44334a');r(49,-2,29,3,'#ae7150');
  oval(0,3,44,15,'#514859');oval(0,-2,44,14,'#9690a0');oval(0,-2,41,12,ink);
  g.restore();
  toolFingers(grip,1.68,angle);
 }
 // Slide the blue-rimmed dish under the cake as the pan lifts away.
 if(lift>0&&serve<1){
  const x=172-244*(1-smooth(t,bake.off+.16,bake.plate))+250*serve;
  oval(x,116,49,15,'#7aa4bd');oval(x,112,50,15,'#fff9df');oval(x,112,42,11,'#c3ebec','#3989a8');
 }
 if(t>.28&&serve<1){
  const spread=smooth(t,.28,1.24),slide=smooth(t,bake.off+.31,bake.plate);
  const x=172+250*serve-13*Math.sin(Math.PI*slide);
  const y=105-4*spread-53*toss-20*lift-11*Math.sin(Math.PI*slide)+26*slide;
  // Support the cake while the pan moves out and the dish slides in.
  if(t>bake.off-.35&&t<bake.plate+.38){
   const reach=smooth(t,bake.off-.35,bake.off)-smooth(t,bake.plate,bake.plate+.38);
   g.save();g.translate(x-254*(1-reach),y+6);g.rotate(.16);
   block(-102,-4,93,8,'#965031');r(-92,-2,44,2,'#f6b065');
   oval(-3,0,29,5,'#b9ced8');g.restore();
  }
  const browned=flip>.5;
  g.save();g.translate(x,y);g.scale(.16+.84*spread,(.3+.7*spread)*Math.max(.1,Math.abs(Math.cos(Math.PI*flip))));
  oval(0,3,34,12,browned?'#b55d29':'#ffdc91','#854025');
  oval(0,0,34,12,browned?'#ffcf70':'#fff2bf','#af592c');
  if(browned){
   oval(0,-1,30,10,'#e59338','#e59338');
   oval(-2,-2,25,7,'#f6ad44','#f6ad44');
   r(-20,-4,6,2,'#ffda83');r(9,3,4,2,'#dc792d');
  }else{
   for(let i=0;i<10;i++){
    const age=t-1.05-i*.112;
    if(age>0)oval((i*17)%45-22,(i*5)%11-5,age<.19?3:2,age<.19?2:1,cream,'#d2994a');
   }
  }
  if(t>=bake.butter){
   const f=smooth(t,bake.butter,bake.butter+.38);
   g.save();g.translate(10*(1-f),-5-106*(1-f));g.rotate(-.2);
   block(-9,-6,18,12,'#ffc936','#9e571b');r(-7,-5,14,6,'#fff5a6');r(-6,-5,10,2,'#fffdf1');g.restore();
   if(t>bake.butter+.38&&t<bake.serve){spark(29,-17,4,cream);spark(-26,-12,3,gold)}
  }
  g.restore();
 }
 // The spout and batter stream meet at the same point.
 if(t<1.55){
  const f=smooth(t,0,.28)-smooth(t,1.15,1.55);
  g.save();g.translate(172,51-93*(1-f));
  if(t>.28&&t<1.15)r(-3,0,6,53,'#fff0b7');
  g.rotate(f*.72);
  oval(-48,-10,12,13,'#87bfc6');oval(-48,-10,7,8,'#456880');
  block(-44,-28,38,40,'#caeff0');r(-41,-16,32,24,'#ffe6a4');
  block(-46,-30,42,7,'#fff9e9');r(-11,-25,5,25,'#fff0b7');r(-7,-4,9,6,'#fff0b7');
  for(let j=0;j<3;j++)r(-38,-13+6*j,9,2,'#ad6543');
  g.restore();
 }
}
const sillY=89,lidShelf={x:113,y:sillY-6};
function stove(k,afterMidnight=false,thrill=null,size=1,gender=ownerGender(s)){
 const n=k.run,t=k.t,night=k.night||n||afterMidnight;
 r(0,0,360,360,'#e89d60');
 for(let i=0;i<8;i++){
  const y=204+21*i;
  r(0,y,360,20,i%2?'#ffc47c':'#f8b16a');r(0,y,360,2,'#bd7047');r(0,y+2,360,1,'#ffe19a');
  for(let j=0;j<4;j++){const x=(33*i)%99+j*99;r(x,y,2,21,'#cc7847');r(x+13,y+12,26,2,'#e99a58')}
 }
 r(0,0,360,203,'#639f99');
 for(let i=0;i<9;i++)for(let j=0;j<15;j++){
  const x=j*25,y=i*23;r(x,y,24,22,i%2===j%2?'#acd8b7':'#bfe8cf');
  r(x,y,24,2,'#ecf4d1');r(x,y,2,22,'#e0efcd');
 }
 // Window, wall rail and utensils.
 block(70,5,104,94,'#a15337');block(77,10,90,80,night?'#303361':'#4ea7cf');
 if(night){oval(103,29,12,12,cream,cream);oval(98,25,10,10,'#303361','#303361');for(let i=0;i<6;i++)spark(83+i*15,21+i%3*27,2,cream)}
 else for(const [x,y] of [[84,39],[134,31],[109,69]]){
  r(x,y,31,5,cream);r(x+8,y-4,17,5,cream);r(x+11,y-7,9,5,cream);
 }
 r(119,13,6,75,cream);r(79,48,86,5,cream);
 block(65,sillY,112,11,'#f29b51');
 if(!thrill&&!(k.fallen&loose.lid))looseLid(n&&n.lap===n.laps?n.t:0,0);
 block(4,19,57,8,'#b46746');
 for(const item of utensils){
  if(!(k.fallen&item.bit))utensil(item,item.hook,46,0);
  r(item.hook-2,22,4,4,gold);
 }
 // The paw is part of the reaching sprite. Lift the whole cat behind
 // the worktop, keeping its wrist and shoulder in the same coordinate frame.
 const reaching=!k.alone&&!n&&(k.phase==='paw'||k.phase==='reach');
 const {x:cx,y:cy,reach}=reaching?kitchenCatPose(k):{};
 // Keep the paw at the seam as the body changes size.
 const bodyX=cx+42*(1-size),bodyY=cy-26*(1-size);
 if(reaching)cat(bodyX,bodyY,reach<.4?0:22,.78*size,true);
 // Counter and cupboards.
 block(-8,126,235,84,'#ac543b');
 for(let i=0;i<3;i++){
  const x=3+i*74;block(x,146,69,55,'#e99653');r(x+5,165,58,3,'#ba693a');block(x+21,151,27,8,bronze);
  r(x+7,171,55,23,'#f6ad60');r(x+9,172,51,3,'#ffcf83');
 }
 block(-8,122,243,23,'#cd794c');r(0,125,232,7,cream);
 // Narrow pantry door at the right.
 block(278,13,74,197,'#9a5036');block(285,21,60,187,k.closed?'#e59652':'#493b57');
 if(k.closed){block(290,27,50,82,'#6ba6ac');block(293,135,11,13,gold)}
 else{r(289,75,53,92,'#605066');r(289,167,53,37,'#ac6750');block(325,23,18,182,'#db814c');block(319,124,12,10,gold)}
 block(178,104,94,13,'#bd663c');r(181,106,88,4,'#ffce7a');
 block(254,117,8,16,'#a15337');
 if(!k.vase){
  for(let i=0;i<3;i++){const x=shelfVase+(i-1)*12,y=59-i%2*14;limb(shelfVase,84,x,y,2,'#518446');oval(x,y,8,8,i%2?gold:'#ff8971');r(x-2,y-2,5,5,cream)}
  oval(shelfVase,90,14,14,aqua);block(shelfVase-10,72,20,8,'#63dbca');r(shelfVase-8,85,4,9,'#a7f4e6');
 }
 const left=2-(k.dishes?.length||0)-(n?.plate==='fall'?1:0);
 for(let i=0;i<left;i++)oval(shelfDish,98-8*i,22,6,cream);
 if(k.phase==='idle'||k.phase==='mix'||k.phase==='reach'||k.phase==='paw'||k.phase==='fall'&&t<.68){
  const shift=k.phase==='reach'?smooth(t,1,4.8):['paw','fall'].includes(k.phase)?1:0;
  const spill=k.phase==='fall'?smooth(t,0,.62):0;
  if(k.fallen&loose.bag)flourBag(95-65*spill,129+103*spill,.12+1.71*spill);
  else flourBag(69+shift*26+spill*19,122+shift*7+spill*109,.12*shift+1.32*spill);
  if(reaching&&reach>.39){
   const x=cx+42,y=cy-26;
   g.save();g.beginPath();g.rect(0,0,130,123);g.clip();
   // Redraw just the connected foreleg in front of the near seam.
   g.translate(bodyX,bodyY);g.scale(-.78*size,.78*size);
   g.drawImage(coatSheet(catStyle),6*152,2*136+86,43,27,-77,-41,43,27);
   g.restore();
   if(k.dirt)powder(x,y,.39);
  }
 }
 if(!n&&!thrill&&k.mode!=='sweep')pancakeScene(k,gender);
}
function powder(x,y,size=1){
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(size,size);
 for(const [dx,dy,w,h] of [[0,5,24,8],[-8,0,12,7],[4,-4,11,9],[14,2,8,6]])oval(dx,dy,w,h,'#fffaf1','#fffaf1');
 r(-12,8,23,3,'#efdcd9');r(-24,-6,4,4,'white');r(21,-8,3,3,'white');
 g.restore();
}
function waterDrop(x,y,t){
 const py=y+Math.round(2*Math.sin(t*4+x));
 shape([x-7,py,x,py-12,x+7,py,x+5,py+6,x-5,py+6],'#77ecff','#2b689a',2);
 r(x-3,py-3,3,5,'white');
}
function dustyCat(k,x,y,scale,frame=0,right=false){
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(right?-scale:scale,scale);
 cat(0,0,frame,1);
 if(k.dirt&16)powder(41,-68,.28);
 if(k.dirt&8)powder(-26,-59,.76);
 if(k.dirt&4){powder(17,-40,.67);powder(9,-27,.51)}
 if(k.dirt&2)powder(-17,-24,.49);
 if(k.dirt&1)powder(-34,-10,.42);
 g.restore();
}
const brushRest={x:179,y:237};
function towel(p,shower){
 if(!p)return;
 const {x,y}=p;
 if(shower){
  // Angle the shower brush outwards, keeping the water over the contact.
  const tilt=clamp((x-180)/48,-1,1);
  g.save();g.translate(x,y);
  if(shiftedGrip()){
   const grip=gripPoint(p);
   g.rotate(Math.atan2(grip.x-x,y-grip.y));
   const length=dist(p,grip);
   limb(0,-27,0,-length,6,'#a8cdd9');
   block(-8,-length-11,16,24,gold);
  }
  const dx=handleX(x,53)-x;
  if(!shiftedGrip())limb(0,-29,dx,-69+18*Math.abs(tilt),6,'#a8cdd9');
  for(let i=-2;i<=2;i++){
   shape([i*6,-22,i*7,-2],null,'#2d95b9',3);
   shape([i*6,-22,i*7,-2],null,'#b8faff',1.5);
   r(i*6-2,-25,4,9,'#fff1bd');
  }
  oval(0,-30,19,10,'#65abc9');r(-9,-34,16,3,cream);
  g.restore();
 }else{
  g.save();g.translate(Math.round(x),Math.round(y));
  block(-25,-12,52,29,'#4bb9ae');block(-25,-16,52,28,'#91ecdc');
  r(-19,-14,4,24,aqua);r(14,-14,4,24,aqua);r(-12,-13,22,3,'#ecfff7');
  // Rotate the wrist around the towel without flipping the contact patch.
  const hand=towelHandle(p),dx=hand.x-x;
  if(dx<0)g.scale(-1,1);
  g.rotate(Math.atan2(hand.y-y,Math.abs(dx))-Math.atan2(towelGrip.y,towelGrip.x));
  const ratio=dist(hand,p)/Math.hypot(towelGrip.x,towelGrip.y);
  g.scale(ratio,ratio);
  shape([19,5,26,4,37,8,48,16,39,33,23,21,18,16,19,10,12,6,13,1,17,1,23,4],'#ffbc8e');
  shape([20,10,25,12,29,16],null,'#cf754f');
  g.translate(towelGrip.x,towelGrip.y);g.rotate(.55);
  block(-13,-15,36,30,shirt.blue);r(-7,-13,4,26,shirt.stripe);r(-11,8,32,5,shirt.shadow);
  g.restore();
 }
}
function bathView(s){
 const k=s.kitchen,t=k.tool,rinse=k.mode==='rinse',wind=k.fan>0;
 const likes=s.diary.bath;
 r(0,0,360,360,'#5192a9');
 for(let j=0;j<9;j++)for(let i=0;i<10;i++){
  const x=i*38,y=j*37;r(x,y,36,35,(i+j)%2?'#98ded8':'#aee6df');r(x,y,36,3,'#d6f5e3');
 }
 block(251,58,109,12,'#549fb5');
 for(let i=0;i<3;i++){
  const x=262+i*31;block(x+6,11,10,15,cream);block(x,22,22,36,[aqua,red,gold][i]);
  r(x+4,34,14,9,cream);
 }
 block(15,189,330,153,'#398baa');block(25,198,310,122,'#71cfe7');
 for(let j=0;j<5;j++)r(37+j*66,217+j%2*48,24,3,'#b0f7f0');
 shadow(185,276,110,15);
 const shy=wind&&!likes.air;
 const duck=shy?smooth(1.4-k.fan,0,.28)*smooth(k.fan,0,.26):0;
 if(wind)for(let i=0;i<3;i++){
  const x=16+Math.round((t*86+i*27)%46),y=146+19*i;
  shape([x+25,y-2,x+11,y,x,y-3],null,'#efffff',3);
 }
 g.save();g.translate(195+10*duck,272);g.scale(1,1-.19*duck);
 const clean=k.wiping&&t>=.68;
 dustyCat(clean?{...k,dirt:0}:k,0,0,2,shy||rinse&&likes.water||k.wiping&&t>.79&&t<1.06?5:0);g.restore();
 if(shy){
  // Folds arch over the ears, leaving the tucked muzzle and paws visible.
  g.save();g.translate(148+10*duck,181-78*(1-duck));g.globalAlpha=clamp(duck*3,0,1);
  shape([-78,60,-71,-15,-52,-38,-15,-47,30,-39,52,-22,64,-23,95,5,112,33,98,43,79,41,60,20,43,9,28,0,12,-7,-14,-4,-41,6,-55,41,-57,58],'#56bcb3',ink,3);
  shape([-77,54,-70,-21,-54,-40,-26,-46,5,-45,30,-39,56,-20,81,-8,101,18,88,23,65,21,44,3,9,-14,-21,-14,-49,-1,-62,44,-65,53],'#92ecdc',ink,3);
  shape([-68,43,-61,-7,-44,-22,-20,-26,10,-25,38,-14,62,5,87,12],null,'#37a59f',5);
  shape([-52,-32,-35,-38,-11,-39,12,-35],null,'#e3fff1',4);
  g.restore();
 }
 for(const [i,{x,y}] of bathSpots.entries()){
  if(shy&&(i===1||i===3))continue;
  if(k.wet&1<<i)waterDrop(x,y,t);
  else if(!clean&&k.dirt&1<<i)spark(x+14,y-10,5,bronze);
 }
 block(6,294,348,34,'#eaffff');r(11,318,338,7,'#80d1d7');
 for(let j=0;j<7;j++){const x=20+j*46;oval(x,285+4*Math.sin(t+j),10,9,'#bff6ee','white');r(x-4,280,5,3,'white')}
 if(rinse&&t<1.3)bubble(likes.water?'ほわ……':'みゃっ！',112,90);
 if(k.wiping){
  const p=bathSpots[0],reach=smooth(t,0,.16),away=smooth(t,.76,1.23);
  const rub=Math.sin(2*Math.PI*3*t)*reach*(1-away);
  const x=k.wiping.x+(p.x-k.wiping.x)*reach+13*rub-80*away;
  const y=k.wiping.y+(p.y-k.wiping.y)*reach-4*rub+140*away;
  towel({x,y},false);
 }else towel(k.hand||(rinse&&shiftedGrip()?brushRest:!rinse&&!shy?towelRest:null),rinse);
}
function brokenPlates(k){return k.dishes?.filter(v=>v==='broken').length||0}
// Shards land on both sides of the landing spot and across the foreground.
// The same landing points drive drawing and the pickup hit test.
const shardSpots=[
 [[125,224,-.5,1],[159,237,.2,.72],[212,206,1.4,1.12],[234,258,.6,.62],
  [110,276,1.9,.67],[145,324,-.45,1.1],[185,338,2.5,.92],[231,321,1.2,.84],[269,341,.3,.55]],
 [[100,215,.2,.6],[149,207,-.9,.87],[187,224,.55,1.03],[196,250,2,.65],
  [73,275,.4,.72],[120,305,1.8,.66],[157,300,2.3,.73],[205,344,.44,1.1],[247,337,-.2,.86]]
];
const bouquet=[[238,226,-.91],[329,270,.73],[306,315,-.65]];
const lidRest={x:43,y:332};
const pickupHints=new WeakSet(),pickupTimes=new WeakMap();
function dropTargets(k){
 const targets=[],mask=remainingDrops(k);
 const add=(bit,x,y,r)=>{if(mask&bit)targets.push({bit,x,y,r})};
 shardSpots.forEach((plate,i)=>plate.forEach(([x,y],j)=>add(1<<(9*i+j),x,y,19)));
 add(vaseBit,287,231,26);
 bouquet.forEach(([x,y],i)=>add(flowerBit<<i,x,y,20));
 add(looseBit*loose.bag,52,238,32);
 add(looseBit*loose.lid,lidRest.x,lidRest.y,20);
 for(const q of utensils)add(looseBit*q.bit,q.x,q.y,26);
 return targets;
}
function debrisHit(k,p){
 let best=null,d=Infinity;
 for(const target of dropTargets(k)){
  const gap=dist(p,target);
  if(gap<=target.r&&gap<d){best=target;d=gap}
 }
 return best;
}
function markDrops(k){
 if(!pickupHints.has(k)||k.mode!=='room'||k.run)return;
 for(const p of dropTargets(k)){
  g.beginPath();g.arc(p.x,p.y,11,0,2*Math.PI);
  g.lineWidth=4;g.strokeStyle=ink;g.stroke();g.lineWidth=2;g.strokeStyle=gold;g.stroke();
 }
}
function scatterPlate(i,age,mask){
 for(const [j,[tx,ty,tilt,size]] of shardSpots[i].entries()){
  if(!(mask&1<<(9*i+j)))continue;
  const f=clamp(age/(.32+j%3*.095),0,1),travel=1-(1-f)**2;
  const x=182+(tx-182)*travel,y=257+(ty-257)*travel;
  const hop=4*f*(1-f)*(23+j%4*9);
  shadow(x,y+6,11*size,3);
  g.save();g.translate(Math.round(x),Math.round(y-hop));g.rotate(tilt+5*(1-f));g.scale(size,size);
  if(j%3===1){
   shape([-10,5,-5,-7,1,-4,7,-8,8,6,2,4],'#fffdf4',ink,2);
   shape([-8,0,-4,-4,1,-2,6,-5],null,'#448eae',2);
  }else{
   shape([-12,-3,-7,-7,4,-8,11,-4,1,9],cream,ink,2);
   shape([-9,-2,-4,-5,3,-5,8,-3],null,'#3187ab',3);
   shape([-4,1,3,0,1,4],'white',null);
  }
  g.restore();
  if(f===1){r(tx+12,ty+4,4,4,ink);r(tx+12,ty+4,3,2,cream)}
 }
}
function tippedVase(age,mask){
 const u=clamp(age/.49,0,1),spill=smooth(age,.33,.86);
 const x=shelfVase+(287-shelfVase)*u,y=90+141*u*u;
 if(spill>0&&(mask&vaseBit)){
  oval(293,254,Math.round(47*spill),Math.round(13*spill),'#72ccd3','#41799f');
  oval(272,265,Math.round(13*spill),Math.round(5*spill),'#72ccd3','#41799f');
  if(spill>.6){
   r(257,252,19,2,'#c8f9ee');r(312,259,11,2,'#e9fffa');
   oval(302,276,5,3,'#89dce6','#41799f');oval(315,274,3,2,'#65c7d3','#41799f');
  }
 }
 for(const [i,[tx,ty,tilt]] of bouquet.entries()){
  if(!(mask&flowerBit<<i))continue;
  const f=smooth(age,.16,.82),a=x+(i-1)*12;
  g.save();g.translate(a+(tx-a)*f,59-i%2*14+(ty-59+i%2*14)*f*f);
  g.rotate(tilt*f);
  shape([0,0,4,15,(1-i)*12,27],null,'#376542',3);
  shape([3,17,10,11,11,15,5,20],'#88b541','#376542',1);
  for(const [dx,dy] of [[0,-6],[-6,-1],[6,-1],[-4,5],[4,5]])oval(dx,dy,5,5,i===1?gold:'#ff6161','#853645');
  oval(0,0,4,4,cream,'#ce5936');g.restore();
  if(f===1)for(const [dx,dy] of [[-18,6],[14,-12]])oval(tx+dx,ty+dy,4,3,i===1?gold:'#fa5c52','#963644');
 }
 if(!(mask&vaseBit))return;
 shadow(287,244,23,5);
 g.save();g.translate(x,y-8*Math.sin(Math.PI*spill));g.rotate(1.98*u);
 oval(0,0,15,14,aqua);block(-9,-17,18,13,'#46c8bc');block(-11,-21,22,8,'#67ecd2');
 r(-9,-5,5,10,'#a7f4e6');g.restore();
}
function drawDebris(k){
 if(debris(k))paintDrops(k,remainingDrops(k));
 const fading=pickupTimes.get(k);
 if(!fading||k.mode!=='room')return;
 for(const [bit,start] of fading){
  const u=smooth(performance.now()-start,0,260);
  if(u>=1){fading.delete(bit);continue}
  g.save();g.translate(0,-18*u);g.globalAlpha*=1-u;
  paintDrops(k,bit);g.restore();
 }
}
function paintDrops(k,mask){
 const n=k.run,count=brokenPlates(k);
 if(mask&looseBit*loose.lid)looseLid(6.4,4);
 for(let i=0;i<count;i++){
  const fresh=n?.plate==='broken'&&i===count-1;
  scatterPlate(i,fresh?n.t-3.55:1,mask);
 }
 if(k.vase==='tipped')tippedVase(n?.lap===1?n.t-3.6:1,mask);
 if((mask&looseBit*loose.bag)&&(k.phase!=='fall'||k.t>=.68)){
  shadow(51,260,28,5);flourBag(30,232,1.83);
 }
 for(const q of utensils)if(mask&looseBit*q.bit){
  const u=n?.lap===q.lap?clamp((n.t-q.at)/.75,0,1):1;
  const x=q.hook+(q.x-q.hook)*u,y=46+(q.y-46)*u*u;
  if(u>.8)shadow(x,q.y+8,25,5);
  utensil(q,x,y,q.angle*u+4*Math.PI*u);
 }
}
// Keep the rim on the windowsill while rocking. The fall and the
// settled pickup share the same endpoints, including during album replay.
function lidPose(t,elapsed){
 const u=clamp(elapsed-thrillImpact+1,0,1),bounce=Math.max(0,elapsed-thrillImpact);
 const tilt=t>3.76?.27*Math.sin((t-3.76+elapsed)*16)*(1-smooth(t,6.4,6.9)):0;
 const lift=Math.hypot(17*Math.sin(tilt),6*Math.cos(tilt))-6;
 return {
  x:lidShelf.x+(lidRest.x+16-lidShelf.x)*u-16*smooth(bounce,0,.65),
  y:lidShelf.y+(lidRest.y-lidShelf.y)*u*u-lift*(1-u)-11*Math.abs(Math.sin(14*bounce))*Math.exp(-4*bounce),
  angle:tilt*(1-u)+Math.PI*2*u
 };
}
function looseLid(t,elapsed){
 const {x,y,angle}=lidPose(t,elapsed);
 g.save();g.translate(x,y);g.rotate(angle);
 oval(0,0,17,6,ink);oval(0,-2,15,5,'#a6c7cd');oval(-2,-4,10,2,cream);oval(0,-8,5,4,ink);
 g.restore();
}
// Walk off the landing spot before handing the cat back to the floor scene.
// Another lap instead starts on the left end of the counter.
function raceExitPose(k){
 const n=k.run,t=n.t,again=n.lap<n.laps;
 const goal=again?{x:18,y:122,right:true}:kitchenCatPose(k);
 const u=smooth(t,6.82,again?8.39:8.18);
 const startY=292;
 if(u===1)return {...goal,frame:0,z:again ? .73 : .82};
 const hop=again?86:0;
 const x=171+(goal.x-171)*u,y=startY+(goal.y-startY)*u-hop*Math.sin(Math.PI*u);
 const right=goal.x>171;
 const frame=u===0?0:hop?10:8+Math.floor(t*10)%4;
 return {x,y,right,frame,z:.78+((again ? .73 : .82)-.78)*u};
}
const raceReactions=new Image();
raceReactions.src='data:image/png;base64,@REACTIONS@';
function drawRaceReaction(k,elapsed,thriller=false,gender=ownerGender(s)){
 const result=raceOutcome(k),j=Math.round(elapsed*30);
 const since=elapsed-thrillImpact,startled=thriller&&since>=0;
 const lost=!startled&&result==='lost',kneel=lost?smooth(j,7,22):0;
 const shock=startled||result==='partial'&&!(j>=127&&j<130);
 const y=298+1.25*Math.sin(j*.13)-(startled?10*Math.sin(Math.PI*clamp(since/.26,0,1)):0);
 const x=313+92*(1-smooth(j,0,8));
 kitchenOwner(gender,x,y,{kneel,lean:lost?smooth(j,14,28)*.23:0,smile:!startled&&result==='intact',
  shock,blink:!shock&&!startled&&result==='partial',tears:lost?smooth(j,7,13):0});
 if(startled&&since<.55){
  for(const sign of [-1,0,1]){
   g.save();g.translate(x+sign*20,y-150+6*Math.abs(sign));g.rotate(.4*sign);
   block(-3,-12,6,14,gold);g.restore();
  }
 }
}
function drawRaceHands(n){
 const t=n.t;
 function grab(time,x,y,side,kind,miss=false){
  const a=t-time;if(a<-.29||a>.55)return;
  const approach=raceTrials.has(n)?smooth(a,-.29,0):smooth(a,0,.10),away=smooth(a,.09,.55),q=1-approach+away;
  let X=x+side*(kind===1?220:156)*q,Y=y+100*q-9*Math.sin(Math.PI*smooth(a,0,.4))
  if(miss){X+=16;Y+=3}
  g.save();g.translate(X,Y);g.scale(side,1);
  function stick(x,y,u,v,r,c){g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=r;g.stroke()}
  for(const [w,c] of [[34,ink],[30,'#437299']])stick(42,24,255,142,w,c)
  stick(47,13,34,35,5,cream)
  for(const [w,c] of [[23,ink],[19,'#ffc58c']])stick(32,19,6,12,w,c)
  for(const [w,c] of [[13,ink],[9,'#ffc58c']])for(let j=0;j<3;j++)stick(6,13+j*3,-17+j*3,7+j*5,w,c)
  if(a>=0&&!miss){
   // Keep the saved object at the contact point until the palm reaches it.
   g.save();g.translate((x-X)*side*(1-approach), (y-Y)*(1-approach));
   if(kind===1){g.save();g.rotate(.73*(1-smooth(a,0,.13)));oval(0,-2,24,9,cream);oval(0,-4,17,4,'#fffbeb','#e4b87c');g.restore()}
   if(kind===2){
    for(let i=0;i<3;i++){let x=(i-1)*12,y=-27-i%2*14;limb(0,-2,x,y,2,'#518446');oval(x,y,8,8,i%2?gold:'#ff8971');r(x-2,y-2,5,5,cream)}
    oval(0,-3,14,14,aqua);block(-10,-21,20,8,'#63dbca');r(-8,-8,4,9,'#a7f4e6')
   }
   if(kind===3){g.save();g.scale(-1,1);flourBag(0,7,.09);g.restore()}
   g.restore();
  }
  stick(21,12,9,3,13,ink);stick(21,12,9,3,9,'#ffc58c')
  g.restore()
  if(!miss&&a>=0&&a<.3){
   for(let j=0;j<6;j++){let m=j*Math.PI/3,R=30+48*a;spark(X+Math.cos(m)*R,Y+Math.sin(m)*R,5-12*a,'#fffbc9')}
  }
 }

 const trial=raceTrials.get(n);
 if(trial==='intact'&&t<1.25)grab(1.25,shelfVase,93,1,2);
 if(trial&&trial!=='lost'&&t<2.66)grab(2.66,fallingDish({t:2.66}).x,136,1,1);
 if(trial==='intact'&&t<3.52)grab(3.52,69,122,-1,3);
 for(const h of raceHands.get(n)||[]){
  grab(h.t,h.x,h.y,h.kind==='bag'?-1:1,{plate:1,vase:2,bag:3,miss:1}[h.kind],h.kind==='miss');
 }

}
function drawRace(k,thrill,size=1,gender=ownerGender(s)){
 const n=k.run,t=n.t;
 if(thrill)looseLid(t,thrill.t);
 if(n.plate==='fall'){
  const p=fallingDish(n);g.save();g.translate(p.x,p.y);g.rotate(t*5);oval(0,0,24,9,cream);g.restore();
 }
 if(k.floor&1&&k.t>=.68)powder(97,244,1.48);
 const raceCat=(x,y,frame,z,right=false)=>{
  z*=size;
  if(k.dirt&&k.t>.22)dustyCat(k,x,y,z,frame,right);
  else cat(x,y,frame,z,right);
  if(k.fallen&loose.bag&&k.t<.65){
   const f=k.t/.65;
   for(let j=0;j<6;j++)powder(97+(j*15-15)*f,96-50*Math.sin(f*Math.PI)+j*3,.38*(1-f));
  }
 };
 drawRaceHands(n);
 if(n.lap===1&&t<.76){
  const u=smooth(t,.06,.76);
  raceCat(200-171*u,274-152*u-78*Math.sin(Math.PI*u),u?10:0,.82-.09*u);
  return;
 }
 if(t<4.3){
  const x=t<1.8?(n.lap===1?29+173*(t-.76)/1.04:18+t*184/1.8):t<3.4?202+20*(t-1.8):
   t<3.85?234-106*(t-3.4)/.45:128+33*smooth(t,3.85,4.3);
  const footY=91+12*smooth(x,163,195)+31*(1-smooth(x,35,70));
  raceCat(x,footY+3*Math.sin(t*21),8+Math.floor(t*10)%4,.73,t<3.4);return;
 }
 const u=clamp((t-5.7)/.7,0,1);
 if(thrill){
  const age=thrill.t;
  // Delay the first dance step without delaying the startle or the return walk.
  const clock=age>=thrillReturn+lidPause-thrillPause?age-lidPause+thrillPause:age-.16-clamp(age-2.02,0,.88);
  thrillerPose(clock,192,292,.78*size,false,{...raceRest(k),scale:.82*size,landing:age},k.dirt);
  drawRaceReaction(k,age,thrill.kind==='race',gender);return;
 }
 if(n.lap===n.laps&&t>=6.4)drawRaceReaction(k,t-6.4,false,gender);
 if(!thrill&&t>6.82){
  const p=raceExitPose(k);
  shadow(p.x,p.y,39,6);raceCat(p.x,p.y,p.frame,p.z,p.right);return;
 }
 raceCat(161+10*u,91+201*u-56*Math.sin(Math.PI*u),u>0&&u<1?10:0,.78);
}
function flourPrint(p,angle=kitchenAngles.get(p.x+','+p.y)??0,z=.5){
 pad(p.x+1,p.y+1,z+.06,'#ba754a',angle);pad(p.x,p.y,z,'#fffaf3',angle);
}
function drawKitchen(s){
 const state=s.kitchen;
 const k=state.pausedRun&&!state.alone?{...state,run:state.pausedRun}:state,t=k.t;
 if(!['room','sweep'].includes(k.mode))return bathView(s);
 const size=lifeSize(s);
 stove(k,s.clock<4*3600,null,size,ownerGender(s));drawDebris(k);
 if(k.run)return drawRace(k,null,size,ownerGender(s));
 if(!k.alone&&k.phase==='fall'&&(!k.night||t<2.45)){
  if(t<.68){
   const u=t/.68;
   cat(23+78*u,139+99*u-35*Math.sin(Math.PI*u),10,.76*size,true);return;
  }
  const y=247-smooth(t,.7,1.42)*47;
  for(const x of [74,115])shape([x-9,y+14,x-7,y-9,x+10,y+14],catStyle.fur);
  powder(97,236,2.5);
  if(t<1.38)for(let i=0;i<10;i++)powder(97+80*Math.cos(i*2.4)*(t-.68),235-92*Math.sin(4*(t-.68))*(i%5+1)/5,.28);
  return;
 }
 if(k.floor&1)powder(97,244,1.48);
 for(let i=1;i<6;i++)if(k.floor&1<<i)flourPrint(flourSpots[i]);
 for(const p of k.extra||[])flourPrint(p);
 if(k.mode==='sweep')cleaningOwner(s,k.hand||{x:179,y:242},true);
 if(k.alone){
  markDrops(k);
  if(k.mode==='sweep')floorTool(k.hand||{x:179,y:242},true);
  return;
 }
 if(k.dodge){
  const d=k.dodge,{frame,lift}=dodgeFrame(d);
  if(!d.descend)shadow(d.x,d.y,39,6);
  dustyCat(k,d.x,d.y-lift,.82*size,d.descend?10:frame,d.right);
 }else if(k.outside){
  if(k.closed){
   // Only the cat in the hall is behind the window.
   g.save();g.translate(315,103-18*size);g.scale(.60*size,.60*size);face(0,0,false,.15);g.restore();
   block(290,103,50,4,'#b46f42');
  }else dustyCat(k,310,204,.62*size,0);
 }else if(!debris(k)&&k.phase==='tidy'&&k.washed&&t<4.1)wash(195,272,t,false,.87*size,flehmenTime(s,'groom'));
 else if(k.phase!=='paw'&&k.phase!=='reach'){
  const {x,y,moving,right}=kitchenCatPose(k);
  shadow(x,y,39,6);dustyCat(k,x,y,.82*size,moving?8+Math.floor(t*9)%4:0,right);
 }
 markDrops(k);
 if(k.mode==='sweep')floorTool(k.hand||{x:179,y:242},true);
}
