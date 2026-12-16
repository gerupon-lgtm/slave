// Same 360px coordinates for touch targets, film frames and live play.
function kitchenCorner(s){
 const t=s.catTime;
 block(124,304,72,57,'#a25639');block(122,301,76,35,'#db914f');
 r(125,304,70,4,'#ffc877');r(127,335,66,3,'#6f3436');
 for(const x of [128,161]){block(x,340,31,23,'#be7141');r(x+12,344,7,3,gold)}
 block(128,309,29,6,ink);block(130,306,25,19,red);
 r(134,310,4,10,'#ff9180');block(139,299,8,6,ink);
 block(128,303,29,6,'#ffbb69');
 for(let i=0;i<3;i++)r(137+Math.sin(t*3+i)*2+4*i,294-i*2+Math.sin(t*3+i)*2,2,5,'#fff4d9dd');
 printLabel('台所',176,318,14,ink,32);
 if(s.kitchen?.floor)pad(186,300,.4,'white',.24);
}
function stove(k){
 const n=k.run,mix=k.phase==='mix',t=k.t;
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
 block(70,5,131,94,'#a15337');block(77,10,117,80,n?'#303361':'#4ea7cf');
 if(n){oval(145,38,13,13,cream,cream);oval(139,35,11,11,'#303361','#303361');for(let i=0;i<6;i++)spark(83+i*18,21+i%3*27,2,cream)}
 else for(const [x,y] of [[84,39],[150,31],[109,69]]){
  r(x,y,31,5,cream);r(x+8,y-4,17,5,cream);r(x+11,y-7,9,5,cream);
 }
 r(132,13,6,75,cream);r(79,48,112,5,cream);
 block(65,89,141,11,'#f29b51');
 block(4,19,57,8,'#b46746');
 for(let i=0;i<2;i++){
  const x=18+i*27;block(x-3,21,7,42,i?red:teal);oval(x,67,10,12,i?'#fab764':'#69778b');r(x-6,61,3,7,cream);
 }
 // The cat peers over the counter. Keep the sleeve of fur behind the
 // bag and the reaching paw clear of both eyes.
 const reaching=k.phase==='paw'||k.phase==='reach';
 const reach=k.phase==='paw'?1:smooth(t,.4,4.6);
 if(reaching)cat(12+11*reach,186-47*reach,0,.76,true);
 // Counter and cupboards.
 block(-8,126,235,84,'#ac543b');
 for(let i=0;i<3;i++){
  const x=3+i*74;block(x,146,69,55,'#e99653');r(x+5,165,58,3,'#ba693a');block(x+21,151,27,8,bronze);
  r(x+7,171,55,23,'#f6ad60');r(x+9,172,51,3,'#ffcf83');
 }
 block(-8,122,243,23,'#cd794c');r(0,125,232,7,cream);
 block(130,119,91,14,'#435163');r(137,124,10,4,red);r(155,124,10,4,cream);
 block(186,106,46,9,ink);oval(172,111,34,13,'#53485b');oval(172,108,31,9,ink);
 oval(172,mix?105-24*Math.sin(Math.PI*t/2.4):105,24,7,'#ffcb69','#b76539');
 if(!mix)block(166,98,12,8,cream,'#d28636');
 for(let i=0;i<3;i++)r(160+i*10+3*Math.cos(i+t*3),88-((t*15+i*13)%23),3,8,'#fff9e8d9');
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
  g.save();g.translate(55+shift*38+spill*21,122+shift*9+spill*112);g.rotate(.12*shift+1.32*spill);
  block(-23,-48,46,51,'#fff7de');block(-24,-50,48,9,'#ec6261');r(-20,-6,40,6,'#eb7357');
  printLabel('小麦粉',0,-22,12,teal,38);g.restore();
  if(reaching&&reach>.1){
   const x=39+28*reach,y=128-25*reach;
   limb(48,124,x,y,6);paw(x,y);
   if(k.dirt)powder(x,y,.41);
  }
 }
}
function powder(x,y,size=1){
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(size,size);
 for(const [dx,dy,w,h] of [[0,5,24,8],[-8,0,12,7],[4,-4,11,9],[14,2,8,6]])oval(dx,dy,w,h,'#fffaf1','#fffaf1');
 r(-12,8,23,3,'#efdcd9');r(-24,-6,4,4,'white');r(21,-8,3,3,'white');
 g.restore();
}
function droplets(x,y,t){
 for(let i=0;i<3;i++){
  const px=x+(i-1)*12,py=y+Math.sin(t*4+i)*3-i%2*12;
  shape([px-6,py,px,py-11,px+6,py,px+4,py+5,px-4,py+5],'#77ecff','#2b689a',2);
  r(px-3,py-2,3,4,'white');
 }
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
  block(x-25,y-13,50,27,'#91ecdc');r(x-20,y-11,4,22,aqua);r(x+15,y-11,3,22,aqua);
  block(x-10,y-29,24,30,'#ffbc8e');block(x-13,y-48,30,23,shirt.blue);r(x-10,y-34,24,4,cream);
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
 dustyCat(k,195,272,2,wind&&!likes.air||rinse&&likes.water?5:0);
 if(wind&&!likes.air){block(65,113,142,123,'#8fe7d7');r(76,118,7,112,aqua);r(188,118,6,112,aqua);bubble('……',137,86)}
 else if(wind)for(let i=0;i<4;i++)r(285+(t*65+i*9)%40,117+22*i,31,3,'white');
 for(let i=0;i<3;i++){
  const {x,y}=bathSpots[i];
  if(k.wet&1<<i)droplets(x,y,t);
  else if(k.dirt&1<<i)spark(x+14,y-10,5,bronze);
 }
 block(6,294,348,34,'#eaffff');r(11,318,338,7,'#80d1d7');
 for(let j=0;j<7;j++){const x=20+j*46;oval(x,285+4*Math.sin(t+j),10,9,'#bff6ee','white');r(x-4,280,5,3,'white')}
 if(rinse&&t<1.3)bubble(likes.water?'ほわ……':'みゃっ！',112,90);
 towel(k.hand,rinse);
}
function fallingDish(n){
 const u=clamp((n.t-1.8)/1.75,0,1);
 return {x:248-66*u,y:98+159*u*u};
}
function drawRace(k){
 const n=k.run,t=n.t;
 if(n.plate==='fall'){
  const p=fallingDish(n);g.save();g.translate(p.x,p.y);g.rotate(t*5);oval(0,0,24,9,cream);g.restore();
 }
 if(n.plate==='broken')for(let j=0;j<5;j++){const x=152+j*13,y=251+j%2*13;shape([x,y,x+5,y-9,x+10,y+3],cream)}
 if(n.vase==='tipped')for(let i=0;i<5;i++)oval(271+i*13,236+(i*31)%17,5,5,i%2?gold:red);
 if(t<4.3){
  const x=t<1.8?18+t*131:t<3.4?253+20*(t-1.8):285-137*(t-3.4);
  cat(x,100+3*Math.sin(t*21),8+Math.floor(t*10)%4,.73,t<3.4);return;
 }
 const u=clamp((t-5.7)/.7,0,1),dodged=n.jump==='dodge';
 const x=171+(dodged?117*smooth(t,5.35,6.2):0);
 shadow(x,306,77,10);block(x-68,267,60,38,'#3f486c');block(x-21,254,81,51,shirt.blue);r(x+6,256,8,46,cream);block(x+47,254,42,44,'#753f34');block(x+44,247,40,40,'#ffbc84');r(x+50,255,4,10,ink);
 cat(161+10*u,101+(dodged?191:153)*u-56*Math.sin(Math.PI*u),u>0&&u<1?10:0,.78);
}
function drawKitchen(s){
 const k=s.kitchen,t=k.t;
 if(!['room','sweep'].includes(k.mode))return bathView(s);
 stove(k);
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
 for(let i=1;i<6;i++)if(k.floor&1<<i){
  const p=flourSpots[i];pad(p.x,p.y,.52,'#fffaf3',i%2?.73:1.4);
 }
 if(!k.closed){
  if(k.phase==='tidy'&&k.washed&&t<4.1)wash(195,272,t,false,.87);
  else if(k.phase!=='paw'&&k.phase!=='reach'){
   const i=k.phase==='floor'?k.step:3,from=flourSpots[Math.max(0,i-1)],to=flourSpots[i];
   const f=i?smooth(t,0,.5):1,back=!k.dirt&&!k.wet&&k.floor&1?smooth(t,2.5,5):0;
   const x=(from.x+(to.x-from.x)*f)*(1-back)+115*back,y=to.y-19-(to.y-from.y)*(1-f)-37*back;
   shadow(x,y,39,6);dustyCat(k,x,y,.82,f<1||back>0?8+Math.floor(t*9)%4:0,!!k.dirt);
  }
 }
 if(k.mode==='sweep')towel(k.hand,false);
}
