// All distances are in the room's 360px coordinate system. The small power
// lamp is deliberately visible even when the cat sits above the controls.
function drawSeasonUnit(v){
 const kind=seasonalAppliance(v);
 if(!kind)return;
 const a=v.seasonFilm||v.house?.season;
 const on=!!a&&a.power!=='off',hot=on&&a.since>1.1;
 const t=v.catTime||0,pulse=!on&&a?.scene==='ask'&&t%1.4<.8;
 const enamel='#ffedd4',edge='#a596a1',metal='#575471',lamp=on?'#57f8c1':pulse?'#ffce4c':'#9c7b81';
 g.save();g.translate(seasonalSpot(v).x,seasonalSpot(v).y);
 shadow(0,1,26,4);
 if(kind==='heater'){
  block(-23,-6,46,9,metal);
  block(-25,-39,50,39,'#cec3bb');
  r(-23,-35,44,29,enamel);r(20,-35,3,30,edge);
  r(-22,-36,44,2,'#fffef1');
  r(-22,-27,41,1,'#bb9076');
  block(-20,-24,39,20,metal);
  for(let y=-21;y<-5;y+=4){
   r(-17,y,33,2,hot?'#f38753':'#29243c');
   if(hot)r(-11,y,22,1,'#ffce6f');
  }
  r(-17,-33,13,4,metal);r(-15,-32,6,2,hot?'#a7fff1':'#938f99');
  block(6,-35,13,8,lamp);
  if(hot)for(let j=0;j<3;j++){
   const step=(t*1.36+j*.34)%1;
   const y=4+step*9,x=j*12-13+Math.sin(step*6)*1.8;
   r(x,y,3,4,'#ffe396');r(x+2,y+4,2,3,'#fff2ba');
  }
 }else{
  block(-17,-11,34,13,'#5597ac');r(-14,-9,28,6,'#d0fff1');
  block(-4,-31,9,25,'#85c6c6');block(5,-9,10,8,lamp);
  r(-11,-6,3,2,a?.power==='timer'?gold:metal);r(-7,-6,3,2,a?.power==='high'?red:metal);
  const yaw=on&&a.power!=='fixed'?Math.sin(a.since*2.1):0;
  const spin=on?a.since*(a.power==='high'?19:8):a?.scene==='off'?3.2*(1-Math.exp(-a.t*3)):0;
  g.save();g.translate(yaw*5,-37);g.scale(1-.21*yaw*yaw,1);
  oval(0,0,21,21,'#c2f8f7');oval(0,0,18,18,'#458ca7','#167788');
  for(let j=0;j<4;j++){
   g.save();g.rotate(spin+j*Math.PI/2);
   oval(4,-8,6,9,'#a2eee1','#70d3dc');g.restore();
  }
  for(let j=0;j<8;j++){
   const angle=Math.PI*j/8,x=Math.cos(angle)*18,y=Math.sin(angle)*18;
   shape([-x,-y,x,y],null,'#ecffff99',1);
  }
  oval(0,0,5,5,enamel,'#2c6780');g.restore();
  if(on)for(let i=0;i<2;i++)r(yaw*15-17+28*i,3+(t*24+i*4)%10,5,2,'#dff9ff');
 }
 if(pulse)spark(22,kind==='heater'?-36:-10,3);
 g.restore();
}
// Both front paws are folded under the chest. The tail follows the outline
// of the haunches, leaving a flat silhouette on the heater lid.
function seasonLoaf(v,t){
 const c=v.cat;
 shadow(c.x,c.y,20,3);
 g.save();g.translate(c.x,c.y);g.scale(roomCatScale,roomCatScale);
 const lift=1.4*Math.sin(t*3);
 oval(7,-19+lift,30,18,catStyle.fur);
 markCat('bowl',9,-20+lift);
 oval(-9,-17+lift,23,16,catStyle.bib,catStyle.fur);
 const tail=[33,-17,37,-11,33,-7,26,-5,8,-5,-2,-6];
 shape(tail,null,ink,11);shape(tail,null,catStyle.fur,7);
 shape(tail.slice(-4),null,catStyle.stripe,7);
 oval(-13,-24+lift,17,4,red);oval(-12,-20+lift,3,3,gold);
 face(-12,-37+lift,t>1.55&&t<5||t%3>.3&&t%3<.47,.045);
 g.restore();
}
function seasonSleep(v,t){
 const {x,y}=v.cat;
 shadow(x,y,20,4);g.save();g.translate(x-scratchBowl.x,y-scratchBowl.y+4);
 bowlPose({phase:'bowlSleep',time:t,right:true},{kind:'nap',wake:t<1.35},roomCatScale/.56);
 g.restore();
}
function seasonBed(v,t){
 if(mediaFraming.get(g.canvas)==='crop')return;
 const {x,y}=v.p,gender=ownerGender(v);
 // Droop toward the pillow, then sit upright when a paw touches the cheek.
 if(t>3.55){seatedOwner(x,y,false,gender);return}
 g.save();g.translate(x,y);g.rotate(-.18-.09*Math.cos(t*1.6));
 block(-17,-48,36,48,shirt.blue);r(-15,-36,32,6,shirt.stripe);
 g.drawImage(ownerHead(gender,false,t<2.7),-24,-74);
 g.restore();
 block(x-27,y-24,54,36,'#239590');r(x-25,y-22,50,5,'#b3f6cf');
 for(let i=-17;i<22;i+=12)r(x+i,y-17,2,18,'#69d7c7');
 r(x-25,y-9,50,2,'#69d7c7');
}
function drawSeasonActors(v){
 const a=v.seasonFilm||v.house?.season;
 if(!a?.scene||!v.seasonFilm&&!seasonRoom(v))return false;
 const {scene:m,t}=a,{x,y}=v.cat;
 const goal=seasonMotion(v,a),moving=goal&&dist(goal,v.cat)>1;
 const person=()=>{
  if(mediaFraming.get(g.canvas)==='crop')return;
  if(workDesk(v)&&!homeRoom(v))return;
  if(m==='bed'||m==='doze')seasonBed(v,m==='doze'?1:t);
  else human(v);
 };
 if(v.p.y<=y)person();
 let line='';
 if(moving){
  shadow(x,y,20,4);cat(x,y,8+Math.floor(t*11)%4,roomCatScale,goal.x>x);
 }else if(m==='bed'){
  if(t<3.55){
   const beat=smooth(t,1.45,1.85)*(.76+.24*Math.sin(11*t));
   reachPose(x,y,t,true,20,-37,beat);
  }else cat(x,y,0,roomCatScale,true);
  line=t<3?'にゃ〜':'にゃっ';
 }else if(m==='ask'){
  const glance=t%5.6;
  const look=glance>1.06&&glance<1.8||glance>3.42&&glance<4.4;
  reachPose(x,y,t,x<seasonalSpot(v).x,17,-15,.12,look);
  line=look?'にゃっ':'じーっ';
 }else if(m==='warm'||m==='doze'||m==='base'){
  if(m==='warm'&&t<1.2)seasonLoaf(v,t);
  else seasonSleep(v,m==='warm'?t-.9:t);
  if(t>2.4&&t<5.4)line='すぴー…';
 }else if(m==='top'||m==='down'){
  if(t<.68){cat(x,y,m==='top'?21:23,roomCatScale,true)}
  else{seasonLoaf(v,t);if(t>2&&t<3.5)line='ぬくっ'}
 }else if(m==='absent'){seasonLoaf(v,t);line='……'}
 else if(m==='fanWatch'){
  const turn=Math.sin(a.since*2.1);
  reachPose(x,y,t,turn>0,16,-6,.18);if(t>1.6)line='……';
 }else if(m==='step'||['off','strong','still','timer'].includes(m)){
  const paw=m==='step'?smooth(t,.76,1.35):1-smooth(t,.45,1.1);
  reachPose(x,y,t,false,20,-12,paw,t>1.22&&m!=='step');
  if(m!=='step'&&t<1.1)line='ピッ';
 }else{
  const frame=Math.floor(t*3)%4;
  shadow(x,y,20,4);cat(x,y,frame,roomCatScale,m==='look'&&v.p.x>x);
  if(m==='piece')holidayObject('puzzle',x,y,frame);
  line=m==='look'?'……？':m==='breakfast'?'ごはん':m==='piece'?'やる？':'';
 }
 if(v.p.y>y)person();
 if(line){
  // Leave both faces and the season switch unobscured, even for a long meow.
  const by=m==='bed'||m==='doze'?y-125:['ask','warm','fanWatch','look','base'].includes(m)?y-123:y-93;
  bubble(line,x,by);
 }
 return true;
}
