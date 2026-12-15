const ink='#251e37', cream='#fff1c9', red='#cd384c', aqua='#2d9890', gold='#ffd86d';
function r(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
function block(x,y,w,h,c,b=ink){
 r(x+2,y,w-4,h,b);r(x,y+2,w,h-4,b);r(x+2,y+2,w-4,h-4,c);
}
function shadow(x,y,w,h){
 g.fillStyle='#612d3544';g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill();
}
function cat(x,y,f,scale,right=false){
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(right?-scale:scale,scale);
 g.drawImage(sheet,f%8*152,(f>>3)*136,152,136,-77,-127,152,136);g.restore();
}
function bubble(text,x,y){
 g.font='bold 14px sans-serif';g.textAlign='center';g.textBaseline='middle';
 let w=Math.ceil(g.measureText(text).width)+21; x=clamp(Math.round(x),w/2+3,357-w/2);y=clamp(y,16,338);
 block(x-w/2,y-14,w,28,cream);r(x-4,y+13,9,4,ink);r(x-3,y+12,7,3,cream);r(x-2,y+16,5,3,ink);
 g.fillStyle=ink;g.fillText(text,x,Math.round(y)+1);
}
function heart(x,y){
 ['0110110','1111111','1111111','0111110','0011100','0001000'].forEach((s,j)=>[...s].forEach((a,i)=>{if(+a)r(x+i*3,y+j*3,3,3,'#ff5060')}));
 r(x+4,y+3,4,3,cream)
}
function dish(x,y,s,food){
 g.save();g.translate(x,y);g.scale(s,s);shadow(0,8,24,6);
 block(-20,-2,40,14,red);r(-16,2,4,7,'#ff9382');block(-18,-8,36,13,cream);r(-14,-5,28,7,'#9e6659');r(-11,-6,22,4,'#633944');
 if(food>0)for(let i=0;i<Math.ceil(food*13);i++)r(-12+(i*7)%23,-4-(i*5)%7,4,4,['#e18139','#923f28','#ffc565'][i%3]);
 g.restore();
}
function human(s){
 const {p,look,target}=s;
 const facing=s.cat.x<p.x?-1:1;
 const dir=look?facing:-facing;
 const stride=target?Math.round(2.5*Math.sin(s.catTime*19)):0;
 shadow(p.x,p.y,17,5);g.save();g.translate(Math.round(p.x),Math.round(p.y)-Math.abs(stride));g.scale(dir,1);
 for(let side of [-1,1]){
  let x=side*6-5;block(x,-17,11,15+side*stride,'#62415a');
  block(x,-8+side*stride,14,9,cream);r(x+2,-4+side*stride,10,2,'#d79051')
 }
 block(-12,-36,24,23,'#345b9d');r(-10,-31,19,8,'#538ecc');r(-10,-25,20,3,cream);
 block(-12,-31,11,17,'#4979bf');block(-10,-19,10,8,'#ffbf84');
 block(-16,-59,32,28,'#6c3932');block(-5,-52,22,21,'#ffbf84');
 r(-14,-54,18,18,'#743e32');r(-11,-62,21,7,ink);r(-10,-60,19,9,'#86412b');r(-6,-58,12,4,'#b85d36');
 r(2,-55,16,6,'#70342a');r(4,-50,5,6,'#70342a');r(-4,-42,6,7,'#e89160');r(11,-45,3,6,ink);r(9,-38,6,3,'#f68a75');r(15,-36,2,2,ink);
 g.restore()
}
function roomBase(){
 g.drawImage(home,0,0,360,144,0,0,360,110);
 for(let i=0;i<12;i++){
  const y=110+22*i;
  r(0,y,360,22,['#f8b365','#f4a254','#faba6b'][i%3]);r(0,y,360,2,'#d78148');r(0,y+2,360,1,'#ffce7b');
  for(let j=0;j<4;j++){
   const x=(i*47)%114+114*j;
   r(x,y+2,2,20,'#d88748');r(x+6,y+9,18+i%4*6,2,'#e99753');r(x-28,y+14,13,2,'#ffca79')
  }
 }
 block(14,122,102,52,'#d43c52');block(18,126,94,44,'#ea5160',gold);
 for(let x of [25,102])r(x,129,3,38,'#ffa766');
 g.drawImage(home,1,144,358,138,77,195,206,87);
 // Bed at the bottom left, with a folded blanket.
 block(3,302,114,65,'#9d5036');block(7,306,106,57,'#f4a362');block(10,307,100,49,cream);
 block(16,312,40,22,'#fff7df','#af6951');block(12,331,96,30,'#28ad9c');
 for(let i=22;i<108;i+=15)r(i,334,2,24,'#91dbc2');
 r(14,339,92,3,'#91dbc2');r(14,351,92,3,'#91dbc2');
 // Desk and laptop
 block(205,304,151,60,'#a25235');block(205,301,151,54,'#d97c3d');r(208,304,145,45,'#efa452');
 block(232,294,63,35,'#344158');r(237,298,53,26,'#82d9df');r(237,298,53,5,'#30839d');
 r(240,306,26,15,cream);r(244,309,19,2,'#bb755a');r(244,314,15,2,'#bb755a');r(269,309,15,9,'#529fb7');
 block(228,326,71,19,'#999ba7');
 for(let y of [329,334])for(let x=233;x<293;x+=7)r(x,y,5,3,'#413750');
 r(256,339,16,3,'#dddaca');
 block(306,313,13,17,cream);r(308,316,9,4,'#763e30');block(324,313,23,30,red);r(327,316,16,6,cream);
 // A low bookcase in the opposite corner
 block(244,96,115,33,'#b36a37');r(248,100,107,24,'#632f36');
 for(let i=0;i<12;i++)r(251+i*8,103+i%3*3,7,20-i%3*3,[red,cream,aqua,gold][i%4]);
 r(244,95,115,5,'#ec9a4b')
}
function floorHint(t){
 const x=165,y=242;
 const pulse=t%1.5/1.5;
 g.save();
 g.strokeStyle=gold;g.lineWidth=2;g.globalAlpha=1-pulse;
 g.beginPath();g.arc(x,y,9+23*pulse,0,Math.PI*2);g.stroke();g.restore();
 block(x-5,y-5,10,10,gold);
 // Pixel finger on the rug, never on the object the cat is looking at.
 g.save();g.translate(x+1,y+2+Math.round(Math.abs(Math.sin(t*3))*5));
 block(-3,-2,9,21,cream);block(-3,9,23,16,cream);block(-9,12,10,9,cream);
 r(-5,14,20,5,cream);r(-1,7,5,8,cream);
 r(6,9,2,5,ink);r(12,10,2,5,ink);
 block(0,22,18,8,aqua);g.restore();
}
function drawRoom(s){
 const {cat:c,p,meal:m,catTime:t,prior,age}=s;
 roomBase();
 dish(54,148,.91,m==='empty'?0:s.remaining/13);
 if(s.intro)floorHint(t);
 if(s.target){let a=s.target;r(a.x-5,a.y,12,3,cream);r(a.x,a.y-5,3,12,cream)}
 if(p.y<c.y)human(s);
 const hello=s.greeting, opening=m==='empty'&&s.day===1&&!s.holding;
 const glance=opening&&(s.intro||hello<.42||hello>=1.05&&hello<1.76||
  (hello==null||hello>3)&&dist(c,bowl)<3&&age%6.5>4.5);
 const sniff=opening&&!glance&&dist(c,bowl)<3&&age%6.5<2;
 const pose=morningPose(s);
 const waitLong=m==='watch'&&prior==='early';
 let turn=glance||!!pose||m==='follow'||m==='call'||m==='watch'||m==='pause'||s.holding>0;
 let running=opening&&((hello>.42&&hello<1.05)||(hello>=1.76&&dist(c,bowl)>2))||m==='follow'||m==='return'||m==='solo'||pose==='approach'&&age>.65;
 let eat=m==='eat',pulse=Math.sin(t*10);
 let frame=sniff?(pulse>.4?19:17):eat?(pulse>0?20:17):running?8+Math.floor(t*9)%4:turn?0:Math.floor(t*3)%8;
 let lift=0;
 if(pose==='gaze'||pose==='greet'||waitLong){
  // Blink and flick the tail while holding eye contact.
  frame=Math.floor(t*3)%8;
  lift=1.3*Math.sin(t*3);
 }else if(pose==='glance'){
  frame=age<1.05||age>2.49?16:1;
  lift=-3*Math.sin(Math.PI*(age-.85)/1.85);
 }else if(!pose&&s.prior==='selfReturn'&&m==='empty'&&s.holding<=0&&age>=2.7){
  frame=age<3.2?18:age<4.5?20:Math.floor(t*3)%8;
 }
 if(waitLong&&s.wait<.48)frame=20-Math.floor(s.wait*9);
 shadow(c.x,c.y,28,5);cat(c.x,c.y+(eat?pulse*1.5:running?pulse*2:lift),frame,.54,turn&&p.x>c.x);
 if(p.y>=c.y)human(s);
 let label={watch:prior==='early'?'じーっ':'ぴたっ',follow:'トトトッ',call:'にゃー！',eat:'カリカリ',pause:'……',solo:'すたすた',return:'トコトコ'}[m];
 if(m==='empty'&&s.cue>0)label='にゃっ';
 if(pose==='gaze'&&age%6.5<4)label='じーっ';
 if(pose==='glance')label='ちらっ';
 if(pose==='approach'&&age>.65)label='トトトッ';
 if(m==='done'&&s.remaining===0&&(t%12)<2)label='ぺろっ';
 if(s.intro){
  bubble('あなた',p.x,p.y-88);
  if(age%5<2.6)bubble('にゃっ',c.x,c.y-69);
 }else if(glance&&hello>=1.05&&hello<1.76)label='ちらっ';
 else if(glance&&age%6.5>5.2)label='にゃ？';
 if(label)bubble(label,c.x,c.y-74);
}
function wandBase(a,t){
 const h=gripFor(a);
 // Physical grip strip, separate from the cat and the landing point.
 r(0,wand.strip,360,108,'#133744ba');
 r(0,wand.strip,360,2,'#badac0');
 for(let x=15;x<355;x+=12)r(x,wand.strip+5,5,2,'#a8d9c47a');
 if(a.phase==='wait'){
  const pulse=Math.round(Math.sin(t*4)*4);
  for(const sign of [-1,1]){
   const x=h.x+sign*(41+pulse);
   r(x-10,h.y-1,20,3,cream);
   for(let i=0;i<6;i++)r(x+sign*(10-i),h.y-i,3,2*i+1,cream);
  }
 }
 // Rotate the entire rigid pole around its grip. The tuft is on the far end.
 g.save();g.translate(h.x,h.y);g.rotate(Math.atan2(a.x-h.x,h.y-a.y));
 r(-3,-wand.length,7,wand.length,ink);r(-1,-wand.length,3,wand.length,'#ffbf63');
 r(-1,-wand.length,1,wand.length,'#fff2ae');
 block(-10,-24,21,48,gold);r(4,-22,5,44,'#cf6e42');
 for(let y=-17;y<20;y+=7)r(-8,y,17,2,'#d87942');
 r(-6,-21,3,41,cream);block(-8,-31,17,10,aqua);
 g.restore();
 if(a.phase==='wait'){
  g.strokeStyle=cream;g.lineWidth=2;g.beginPath();
  g.arc(h.x,h.y,25+2*Math.cos(t*5),0,Math.PI*2);g.stroke();
 }
}
function plume(a){
 const h=gripFor(a);
 g.save();g.translate(a.x,a.y);g.rotate(Math.atan2(a.x-h.x,h.y-a.y));
 for(const i of [-1,1,0]){
  g.save();g.rotate(i*.74);block(-6,i?-25:-32,12,i?25:32,i===1?gold:i?'#ee4d5d':'#ff7361');
  r(-2,i?-20:-27,3,i?17:24,cream);g.restore()
 }
 block(-7,-6,14,14,gold);r(-3,-3,4,4,cream);g.restore();
}
function drawToy(s){
 const a=s.toy,t=s.catTime,m=a.phase;
 let right=(m==='jump'||m==='end'&&a.result!=='pass'?a.target:a.x)>180;
 wandBase(a,t);
 let x=180,y=149,j=0,f=s.sleepy?31:Math.floor(t*3)%8;
 if(m==='watch')f=s.sleepy?(a.timer<.3?5:31):16;
 if(m==='wiggle')f=18+Math.floor(t*10)%4;
 if(m==='jump'||m==='end'&&a.result!=='pass'){
  j=m==='end'?1:clamp(a.timer/.52,0,1);
  // Commit to one arc. Only follow through with the paw after a catch.
  const adjust=a.result==='catch'?1-(1-clamp(a.timer/.11,0,1))**2:0;
  const tx=a.target+(a.x-a.target)*adjust,ty=a.land+(a.y-a.land)*adjust;
  x+=(clamp(tx+(right?-51:51),72,288)-x)*j;
  y+=(ty+17-y)*j;
  f=j===1?(a.result==='catch'?25:17):j<.25?10:22+Math.floor(j*3);
 }
 shadow(x,y,65,10);
 if(a.result==='catch')plume(a);
 if(m==='wiggle'){
  // Front paws stay planted. Alternate rear steps shift the haunch and tail.
  g.save();g.translate(x,y);g.scale(right?-1:1,1);
  const dx=Math.round(Math.sin(a.timer*16)*6);
  for(let i=0;i<136;i++){
   const d=Math.round(dx*clamp((119-i)/55,0,1));
   g.drawImage(sheet,f%8*152,(f>>3)*136+i,77,1,-77,i-127,77,1);
   g.drawImage(sheet,f%8*152+77,(f>>3)*136+i,75,1,0,i-127,75+d,1);
  }
  g.restore()
 }else cat(x,y-59*Math.sin(j*Math.PI),f,1,right);
 if(a.result!=='catch')plume(a);
 if(m==='end')bubble({pass:'……すぴー',miss:'あれっ？',catch:'がしっ！'}[a.result],x,y-120);
}
function draw(s){
 g.imageSmoothingEnabled=false;
 if(s.scene==='room')drawRoom(s);
 else{
  g.drawImage(home,0,0,360,360);
  if(s.scene==='toy')drawToy(s);
  else{
   const t=s.catTime;
   shadow(194,292,103,13);
   cat(204,291,s.pet>0?30:Math.floor(t*3)%8,1.85);
   if(s.scene==='food')dish(87,296,1.85,0);
   else if(s.finger>0){
    let shift=Math.round(Math.max(0,.35-s.finger,s.finger-1.25)*145);
    block(-10-shift,218,93,56,'#e69868');
    block(42-shift,200,94,24,'#ffc48a');
    r(42-shift,216,37,11,'#ffc48a');
    for(let i=0;i<3;i++)block(51-shift,222+16*i,38-i*3,19,'#f8b783');
    block(-10-shift,215,43,68,aqua);r(22-shift,217,6,64,cream);
    heart(117,116,1);
   }else if(s.pet>0)heart(107,122+Math.sin(t*5)*6);
   else if(s.pet<0)bubble('もうちょっと…',122,118);
  }
 }
}
