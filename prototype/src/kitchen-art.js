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
function stove(k){
 const n=k.run,mix=k.phase==='mix',t=k.t,night=k.night||n;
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
 block(70,5,131,94,'#a15337');block(77,10,117,80,night?'#303361':'#4ea7cf');
 if(night){oval(103,29,12,12,cream,cream);oval(98,25,10,10,'#303361','#303361');for(let i=0;i<6;i++)spark(83+i*18,21+i%3*27,2,cream)}
 else for(const [x,y] of [[84,39],[150,31],[109,69]]){
  r(x,y,31,5,cream);r(x+8,y-4,17,5,cream);r(x+11,y-7,9,5,cream);
 }
 r(132,13,6,75,cream);r(79,48,112,5,cream);
 block(65,89,141,11,'#f29b51');
 block(4,19,57,8,'#b46746');
 for(let i=0;i<2;i++){
  const x=18+i*27;block(x-3,21,7,42,i?red:teal);oval(x,67,10,12,i?'#fab764':'#69778b');r(x-6,61,3,7,cream);
 }
 // The paw is part of the reaching sprite. Lift the whole cat behind
 // the worktop, keeping its wrist and shoulder in the same coordinate frame.
 const reaching=!n&&(k.phase==='paw'||k.phase==='reach');
 const reach=k.phase==='paw'?1:smooth(t,.12,3.85);
 const cx=4+24*reach,cy=173-45*reach;
 if(reaching)cat(cx,cy,reach<.4?0:22,.78,true);
 // Counter and cupboards.
 block(-8,126,235,84,'#ac543b');
 for(let i=0;i<3;i++){
  const x=3+i*74;block(x,146,69,55,'#e99653');r(x+5,165,58,3,'#ba693a');block(x+21,151,27,8,bronze);
  r(x+7,171,55,23,'#f6ad60');r(x+9,172,51,3,'#ffcf83');
 }
 block(-8,122,243,23,'#cd794c');r(0,125,232,7,cream);
 block(130,119,91,14,'#435163');r(137,124,10,4,mix?red:'#29263a');r(155,124,10,4,cream);
 if(mix)for(let i=0;i<4;i++)oval(150+14*i,117,5,4,'#60dcfd','#3877b7');
 block(186,106,46,9,ink);oval(172,111,34,13,'#53485b');oval(172,108,31,9,ink);
 const cooling=!night&&k.phase==='reach'&&t<1.7;
 if(mix||cooling){
  oval(172,mix?105-24*Math.sin(Math.PI*t/2.4):105,24,7,'#ffcb69','#b76539');
  if(!mix)block(166,98,12,8,cream,'#d28636');
  g.save();if(cooling)g.globalAlpha=1-smooth(t,.5,1.7);
  for(let i=0;i<3;i++)r(160+i*10+3*Math.cos(i+t*3),88-((t*15+i*13)%23),3,8,'#fff9e8d9');
  g.restore();
 }
 // Narrow pantry door at the right.
 block(254,13,98,197,'#9a5036');block(261,21,84,187,k.closed?'#e59652':'#493b57');
 if(k.closed){block(266,27,74,82,'#6ba6ac');block(269,135,11,13,gold)}
 else{r(265,75,77,92,'#605066');r(265,167,77,37,'#ac6750');block(325,23,18,182,'#db814c');block(319,124,12,10,gold)}
 block(228,104,132,13,'#bd663c');r(232,106,125,4,'#ffce7a');
 if(!k.vase){
  for(let i=0;i<3;i++){const x=294+(i-1)*12,y=59-i%2*14;limb(294,84,x,y,2,'#518446');oval(x,y,8,8,i%2?gold:'#ff8971');r(x-2,y-2,5,5,cream)}
  oval(294,90,14,14,aqua);block(284,72,20,8,'#63dbca');r(286,85,4,9,'#a7f4e6');
 }
 const left=2-(k.dishes?.length||0)-(n?.plate==='fall'?1:0);
 for(let i=0;i<left;i++)oval(248,98-8*i,22,6,cream);
 if(k.phase==='idle'||k.phase==='mix'||k.phase==='reach'||k.phase==='paw'||k.phase==='fall'&&t<.68){
  const shift=k.phase==='reach'?smooth(t,1,4.8):['paw','fall'].includes(k.phase)?1:0;
  const spill=k.phase==='fall'?smooth(t,0,.62):0;
  g.save();g.translate(69+shift*26+spill*19,122+shift*7+spill*109);g.rotate(.12*shift+1.32*spill);
  block(-23,-48,46,51,'#fff7de');block(-24,-50,48,9,'#ec6261');r(-20,-6,40,6,'#eb7357');
  printLabel('小麦粉',0,-22,12,teal,38);g.restore();
  if(reaching&&reach>.39){
   const x=cx+42,y=cy-26;
   g.save();g.beginPath();g.rect(0,0,130,123);g.clip();
   // Redraw just the connected foreleg in front of the near seam.
   g.translate(cx,cy);g.scale(-.78,.78);
   g.drawImage(sheet,6*152,2*136+86,43,27,-77,-41,43,27);
   g.restore();
   if(k.dirt)powder(x,y,.39);
  }
 }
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
function towel(p,shower){
 if(!p)return;
 const {x,y}=p;
 if(shower){
  limb(x+18,y-44,x+68,y-18,6,'#a8cdd9');
  oval(x+14,y-43,19,10,'#65abc9');r(x+4,y-46,16,3,cream);
  for(let i=-1;i<3;i++){
   const jet=[x+12+i*7,y-30,x+i*9,y-4];
   shape(jet,null,'#2d95b9',3);shape(jet,null,'#b8faff',1.5);
  }
 }else{
  g.save();g.translate(Math.round(x),Math.round(y));
  block(-25,-12,52,29,'#4bb9ae');block(-25,-16,52,28,'#91ecdc');
  r(-19,-14,4,24,aqua);r(14,-14,4,24,aqua);r(-12,-13,22,3,'#ecfff7');
  // A folded corner leads to the hand. The wrist sits under the finger.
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
 dustyCat(k,0,0,2,shy||rinse&&likes.water?5:0);g.restore();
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
  else if(k.dirt&1<<i)spark(x+14,y-10,5,bronze);
 }
 block(6,294,348,34,'#eaffff');r(11,318,338,7,'#80d1d7');
 for(let j=0;j<7;j++){const x=20+j*46;oval(x,285+4*Math.sin(t+j),10,9,'#bff6ee','white');r(x-4,280,5,3,'white')}
 if(rinse&&t<1.3)bubble(likes.water?'ほわ……':'みゃっ！',112,90);
 towel(k.hand||(!rinse&&!shy?towelRest:null),rinse);
}
function fallingDish(n){
 const u=clamp((n.t-1.8)/1.75,0,1);
 return {x:248-66*u,y:98+159*u*u};
}
function brokenPlates(k){return k.dishes?.filter(v=>v==='broken').length||0}
function debrisHit(k,p){
 return brokenPlates(k)&&p.x>128&&p.x<230&&p.y>216&&p.y<298||
  k.vase==='tipped'&&p.x>=240&&p.y>210&&p.y<275;
}
function drawDebris(k){
 if(!debris(k))return;
 for(let i=0;i<brokenPlates(k);i++)for(let j=0;j<5;j++){
  const x=145+j*14+i*12,y=233+j%2*11+i*32;
  shape([x,y,x+5,y-9,x+10,y+3],cream);
  r(x+3,y-2,4,2,'#82b6c8');
 }
 if(k.vase==='tipped'){
  shape([263,221,326,243,291,240],null,'#44744a',3);
  for(let i=0;i<5;i++)oval(271+i*13,220+(i*31)%17,5,5,i%2?gold:red);
  oval(258,232,14,11,aqua);block(265,234,14,9,'#63dbca');
 }
}
function drawRace(k){
 const n=k.run,t=n.t;
 if(n.plate==='fall'){
  const p=fallingDish(n);g.save();g.translate(p.x,p.y);g.rotate(t*5);oval(0,0,24,9,cream);g.restore();
 }
 if(k.floor&1&&k.t>=.68)powder(97,244,1.48);
 if(t<4.3){
  const x=t<1.8?18+t*131:t<3.4?253+20*(t-1.8):285-137*(t-3.4);
  cat(x,100+3*Math.sin(t*21),8+Math.floor(t*10)%4,.73,t<3.4);return;
 }
 const u=clamp((t-5.7)/.7,0,1),dodged=n.jump==='dodge';
 const x=171+(dodged?117*smooth(t,5.35,6.2):0);
 shadow(x,306,77,10);block(x-68,267,60,38,'#3f486c');block(x-21,254,81,51,shirt.blue);r(x+6,256,8,46,cream);block(x+47,254,42,44,'#753f34');block(x+44,247,40,40,'#ffbc84');r(x+50,255,4,10,ink);
 cat(161+10*u,101+(dodged?191:153)*u-56*Math.sin(Math.PI*u),u>0&&u<1?10:0,.78);
}
function flourPrint(p,i,z=.5){
 const angle=i%2?.76:1.39;
 pad(p.x+1,p.y+1,z+.06,'#ba754a',angle);pad(p.x,p.y,z,'#fffaf3',angle);
}
function drawKitchen(s){
 const k=s.kitchen,t=k.t;
 if(!['room','sweep'].includes(k.mode))return bathView(s);
 stove(k);drawDebris(k);
 if(k.run)return drawRace(k);
 if(k.phase==='fall'){
  if(t<.68){
   const u=t/.68;
   cat(23+78*u,139+99*u-35*Math.sin(Math.PI*u),10,.76,true);return;
  }
  const y=247-smooth(t,.7,1.42)*47;
  for(const x of [74,115])shape([x-9,y+14,x-7,y-9,x+10,y+14],fur);
  powder(97,236,2.5);
  if(t<1.38)for(let i=0;i<10;i++)powder(97+80*Math.cos(i*2.4)*(t-.68),235-92*Math.sin(4*(t-.68))*(i%5+1)/5,.28);
  return;
 }
 if(k.floor&1)powder(97,244,1.48);
 for(let i=1;i<6;i++)if(k.floor&1<<i)flourPrint(flourSpots[i],i);
 for(const [i,p] of (k.extra||[]).entries())flourPrint(p,i);
 const floor=k.phase==='floor';
 if(k.outside){
  if(k.closed){
   // Only the cat in the hall is behind the window.
   g.save();g.translate(300,85);g.scale(.76,.76);face(0,0,false,.15);g.restore();
   block(265,103,73,4,'#b46f42');
  }else dustyCat(k,296,204,.62,0);
 }else if(!debris(k)&&k.phase==='tidy'&&k.washed&&t<4.1)wash(195,272,t,false,.87);
 else if(k.phase!=='paw'&&k.phase!=='reach'){
  let x=debris(k)?72:200,y=274,moving=false,right=false;
  if(floor){
   const i=k.step,from=trackSpot(k,i);
   if(k.dirt&1){
    const to=trackSpot(k,Math.min(5,i+1));
    const f=smooth(t,.82,1.55);
    x=Math.min(308,from.x+(to.x-from.x)*f+20);y=from.y+(to.y-from.y)*f-7;
    moving=!k.closed&&f>0&&f<1&&i<5;right=true;
   }else{
    const f=(k.floor&1)?smooth(t,1.4,5):0;
    x=296-176*f;y=217+27*f;moving=!k.closed&&f>0&&f<1;
   }
  }
  shadow(x,y,39,6);dustyCat(k,x,y,.82,moving?8+Math.floor(t*9)%4:0,right);
 }
 if(k.mode==='sweep')floorTool(k.hand||{x:179,y:242},true);
}
