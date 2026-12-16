function fixturesArt(h){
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
 if(h.scuffs)for(let i=0;i<3;i++){
  shape([33+i*6,98,29+i*6,104,27+i*6,108],null,'#733634',3);
  shape([34+i*6,98,30+i*6,105],null,'#ffe49d',1.5);
 }
 for(const q of h.sand||[]){
  shadow(q.x,q.y+3,5,2);
  r(q.x-3,q.y-2,7,6,'#913d34');r(q.x-2,q.y-2,5,4,'#fff6d4');r(q.x-2,q.y-3,3,3,'white');
 }
}
function scoopView(s){
 const h=s.house;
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
 bubble(h.bits?'固まった砂をすくう':'砂を左右にならす',180,31);
 if(press?.tool){
  const {x,y}=press.tool;
  g.save();g.translate(x,y);g.rotate(-.41);
  block(-5,14,11,83,shirt.blue);block(-22,-15,44,41,'#d25b49');
  for(let i=-12;i<16;i+=8)r(i,-10,3,27,'#ffb573');
  g.restore();
 }
}
function cleaner(s){
 const head=s.house.head;
 if(!head)return;
 const {x,y}=head;
 shape([x,y,x-29,y-96],null,midnight,7);
 shape([x,y,x-29,y-96],null,'#a2a7b8',3);
 block(x-22,y-8,44,18,'#bd354c');r(x-17,y-5,33,4,'#ff8d79');r(x-17,y+5,33,2,midnight);
 block(x-9,y-15,16,13,'#b93340');
}
function lapPose(s){
 const {p,life:l}=s;
 const x=p.x,y=p.y-6,b=l.phase==='bellyUp';
 human({...s,target:null});
 for(const dir of [-1,1]){
  block(x+dir*10-10,y-16,19,21,'#805574');
  block(x+dir*12-9,y+1,18,8,sock);
 }
 g.save();g.translate(x+2,Math.round(y-17+Math.sin(l.time*2.8)));
 g.scale(.77,.77);
 oval(0,1,30,14,fur);oval(2,1,22,11,sock,sock);
 for(let i=0;i<3;i++)r(5+i*7,-12+i,3,6,stripe);
 limb(24,-1,34,2,5);limb(34,2,32,10,5,stripe);
 if(b){for(let a of [-5,11,23]){limb(a,0,a-1,-13,5);paw(a-1,-15)}}
 else{limb(26,9,12,12,5);limb(12,12,-8,12,5,stripe)}
 face(-19,b?1:-5,true,b?.37:-.1);paw(-22,11);
 g.restore();if(l.time%3>1)printLabel('Z z',x+41,y-42-Math.floor(l.time%3*3),13,ink);
}
function momentArt(s){
 const {life:l,cat:c,p}=s,t=l.time,m=l.phase;
 const x=c.x,y=c.y;
 if(m==='underSofa'){
  const off=Math.round(Math.sin(t*6)*4);
  limb(43,106,33,113,3);limb(34,113,21,113+off,3,stripe);return;
 }
 if(m==='watchFeet'||m==='scratch'){
  if(m==='scratch'){
   cat(56,134,18+Math.floor(t*7)%4,roomCatScale);
   const reach=3*Math.sin(t*31);
   limb(54,121,37,110+reach,4);oval(37,110+reach,4,3,sock);
  }
  if((typeof settings==='undefined'||settings.captions!==false)&&t%1.76<1.23){
   const near=dist(p,c)<150;
   block(0,44,near?110:88,25,midnight,gold);
   printLabel('バリバリ…',near?54:43,57,near?15:12,cream);
  }
  return;
 }
 if(m==='grit'){
  cat(x,y,0,roomCatScale,l.right);bubble('ザリッ！',p.x,p.y-79);return;
 }
 const dig=m==='digging',jump=m==='sideJump',still=m==='tagTurn'||m==='breakAway'&&t<.91||m==='checkpoint'||m==='toTray'&&t<2.66;
 const lift=jump?Math.round(18*Math.abs(Math.sin(Math.PI*clamp(t/.75,0,1)))):still?0:2*Math.sin(t*24);
 const frame=dig?18+Math.floor(t*7)%4:jump?20:still?0:8+Math.floor(t*11)%4;
 shadow(x,y+1,25,4);
 cat(x,y-lift,frame,roomCatScale,l.right);
 if(dig){
  block(291,255,65,15,'#39929a');r(293,257,61,4,'#79e3ca');
  for(let i=0;i<7;i++){
   const f=(t*1.9+i*.16)%1;
   r(319-f*44,247-Math.sin(f*Math.PI)*18+f*19,3,3,cream);
  }
 }
 if(m==='checkpoint'&&t<.58){
  const dir=l.right?1:-1;
  const q=smooth(t,.1,.31)*(1-smooth(t,.36,.55));
  const elbow=x+dir*(9+10*q),hand=x+dir*(10+22*q);
  limb(x+dir*7,y-16,elbow,y-9,4);
  limb(elbow,y-9,hand,y-4,3);oval(hand,y-4,5,4,sock);
  if(q>.88)for(let i=0;i<3;i++)r(hand+dir*7,y-17+i*5,4,2,gold);
 }
 if(m==='dashOut')bubble('ダダダッ！',x,y-71);
 if(m==='tagTurn'&&t<1.3)bubble('ちらっ',x,y-69);
 if(m==='sideJump')bubble('ぴょいっ',x,y-78);
}
