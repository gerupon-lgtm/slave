// A little lakeside postcard, cut out of the same painting as the reference.
const jigCards=new WeakMap();
function jigTreat(){
 // An entire puzzle for a single snack. Most of the box really is blank.
 r(0,0,162,162,'#fff3cf');
 g.save();g.translate(81,81);g.rotate(-.22);
 block(-60,-14,120,28,'#dc3548');
 r(-55,-11,110,3,'#ff8264');r(-55,9,110,3,'#ad2143');
 for(const x of [-57,51])for(let i=0;i<3;i++)r(x+i*2,-12,1,25,'#ffae75');
 oval(-39,0,10,10,'#ffda60','#ffda60');
 shape([-47,-5,-43,-2,-39,-4,-33,0,-39,4,-43,2,-47,5],sealRed,null);
 r(-38,-1,2,2,ink);printLabel('にゃーる',9,0,17,'#fffbe5',72);
 g.restore();
}
function jigBird(){
 r(0,0,162,162,'#89d7cf');oval(115,40,31,31,'#fff1ac','#fff1ac');
 for(let i=0;i<12;i++)oval(i*17,142-i%4*11,24,30,i%2?'#55ad88':'#338f7a','#338f7a');
 shape([0,127,97,106,162,86,162,94,97,114,0,140],'#774139',ink);
 for(const [x,y] of [[12,19],[36,6],[154,92],[138,119],[51,155]]){
  oval(x,y,17,7,'#337565');oval(x-8,y+10,8,12,'#9bbf51');
  oval(x+5,y+7,5,5,'#f8604f');
 }
 for(const x of [80,92])shape([x,98,x-3,111,x+3,111],null,ink,3);
 shape([65,78,14,92,30,96,25,106,78,95],'#255289');
 oval(79,80,34,24,'#3373ac');oval(90,84,23,19,'#ffb044','#ffb044');
 shape([110,48,131,58,108,62],'#fc9648');
 oval(95,55,23,22,'#216499');oval(101,52,6,6,ink);r(101,48,3,3,cream);
 shape([82,70,64,65,34,87,63,88,79,81],'#56b7dd');
 shape([72,72,53,81],null,cream,3);
}
function jigVacuum(){
 r(0,0,162,162,'#efaa78');
 for(let y=0;y<162;y+=28){
  r(0,y,162,3,'#b36b58');r(y*3%150,y,3,28,'#b36b58');
 }
 r(0,0,162,47,'#83aec6');r(0,43,162,8,cream);
 shape([99,96,132,73,144,45,132,21,107,14,83,26,71,45],null,ink,14);
 shape([99,96,132,73,144,45,132,21,107,14,83,26,71,45],null,'#617590',9);
 oval(116,126,34,12,'#994e49','#994e49');
 oval(111,106,33,25,'#d93f58');oval(129,118,15,15,'#313653');
 oval(129,118,7,7,'#9caabd');block(92,94,22,10,cream);
 shape([73,41,33,122],null,ink,12);shape([73,41,33,122],null,'#d8e4e1',7);
 shape([7,126,59,115,69,131,13,144],'#374664');
 shape([14,129,55,121],null,'#f35e4a',5);
 for(const [x,y] of [[9,85],[73,150],[29,67],[58,104]])oval(x,y,4,3,cream);
}
// Postcards use the same household coat atlas as the room. Each has
// landmarks around the edges so that even a 5 x 5 corner is recognizable.
function jigFish(){
 r(0,0,162,162,'#b6e3db');
 block(-4,-5,131,95,'#76c7e0','#75414a');
 oval(31,31,17,17,'#fff4ac',gold);
 for(const [x,y] of [[-6,10],[52,23],[100,9]]){
  r(x,y,32,4,cream);r(x+5,y-5,18,5,cream);
 }
 r(78,0,6,88,'#915059');r(0,49,127,4,'#915059');
 r(0,92,162,70,'#d9946b');
 for(const y of [105,128,150])r(0,y,162,2,'#ad6357');
 block(96,34,76,88,'#ffe1a1','#8a4e42');
 r(103,38,66,12,'#de845e');
 cat(118,118,22,.93);
 shadow(48,142,48,10);
 oval(47,104,44,40,'#c2f4ec');
 g.save();g.beginPath();g.ellipse(47,104,42,38,0,0,2*Math.PI);g.clip();
 r(0,92,100,54,'#3dabc4');r(0,92,100,4,'#ecfff9');
 for(let i=0;i<8;i++)oval(i*11+7,135+(i%3)*3,7,5,[cream,gold,'#9795bc'][i%3],'#476d83');
 for(const side of [0,1])shape([17+58*side,137,12+60*side,113,24+60*side,130,22+58*side,118,30+53*side,136],'#76c666','#236879');
 shape([61,112,74,103,71,116,75,121,61,117],'#f65c35','#97454d');
 oval(49,114,15,9,'#ef4a38','#a23241');
 oval(42,113,4,4,cream);r(41,112,2,3,ink);r(51,108,6,4,gold);
 for(const [x,y] of [[27,103],[31,97],[19,108]])oval(x,y,2,2,'#97eaec',cream);
 g.restore();block(18,70,58,7,'#d8fbf3','#31587c');r(11,94,4,12,cream);
}
function jigStreet(){
 r(0,0,162,162,'#323059');
 oval(88,22,14,14,cream,gold);
 for(let i=0;i<18;i++)r(7+i*29%149,5+i*13%50,2,2,'#fbe39b');
 for(let i=0;i<5;i++){
  const y=45+(i*9)%17;
  block(24+i*21,y,25,42,'#56568a');
  for(let j=0;j<3;j++)r(29+i*21+j*6,y+8+j*3,4,7,j===1?'#e48b99':gold);
 }
 shape([0,92,162,92,162,162,0,162],'#847a98');
 for(const y of [98,110,127,150])r(0,y,162,2,'#5b567b');
 for(const x of [12,58,134,191])shape([81,78,x,162],null,'#5b567b',2);
 for(let side=0;side<2;side++){
  g.save();
  if(side){g.translate(162,0);g.scale(-1,1)}
  shape([-4,4,48,50,48,107,-4,140],side?'#296670':'#ad4665');
  shape([2,65,45,77,45,105,2,129],side?'#91dcce':'#ffc773');
  shape([-5,37,54,68,54,80,-5,63],side?'#5d9f99':'#f06a56');
  for(let i=0;i<3;i++)r(8+i*13,71+i*3,3,53-i*11,ink);
  r(41,16,3,31,ink);oval(42,30,11,14,side?'#ed5c4b':'#e6af5f');
  r(32,25,20,2,cream);r(32,35,20,2,cream);
  g.restore();
 }
 block(104,35,51,22,gold);printLabel('魚 市',129,46,14,'#843f4e',41);
 shadow(83,145,33,7);cat(81,144,0,.68,true);
}
function jigBento(){
 r(0,0,162,162,'#e78384');
 for(let i=0;i<8;i++){
  r(i*24,0,10,162,'#f4abab');r(0,i*24,162,10,'#ffd7b1aa');
 }
 block(10,41,143,108,'#942839');block(15,46,133,98,'#eb5550');
 block(18,50,78,90,cream,'#942839');block(98,50,46,90,'#f4bd6e','#942839');
 for(let i=0;i<16;i++)r(22+i*21%68,57+i*28%75,3,2,'#d8b590');
 oval(41,104,12,12,'#d03843','#922738');r(36,98,6,3,'#ff806c');
 for(let i=0;i<3;i++)block(102+i*13,56+i*3,12,34,gold,'#a05737');
 for(const [x,y] of [[115,104],[132,116],[112,129]])oval(x,y,11,10,'#5dae67','#236261');
 oval(126,130,9,8,'#e14f34','#8f273b');
 cat(64,77,5,.78,true);
 g.save();g.translate(89,77);g.rotate(.37);
 shape([16,-3,31,-12,29,0,32,11,16,4],'#ee9058');
 oval(0,0,23,9,'#f0a263');
 for(const x of [-7,1,9])shape([x,-6,x+5,5],null,'#9e4839',3);
 oval(-15,-1,3,3,ink);g.restore();
}
function jigBed(){
 r(0,0,162,162,'#fac584');r(0,0,162,51,'#ffdea5');
 block(46,-6,86,62,'#83d4db','#8b4b46');r(87,0,4,54,cream);
 for(const x of [25,118]){
  block(x,-4,24,66,'#dc6775','#9f3f5b');r(x+7,0,5,60,'#f48f88');
 }
 block(19,50,129,11,'#945047');
 block(5,59,153,100,'#974948');block(9,65,145,87,'#ef9a68');
 for(let i=0;i<5;i++)r(11+i*30,67,5,83,'#ffbd87');
 block(11,68,47,74,cream,'#ca7457');
 block(61,69,90,78,'#439b9f');
 for(const y of [76,136])r(66,y,80,4,'#96dbbd');
 shadow(76,125,48,7);
 cat(78,124,31,.88);
 oval(128,141,9,9,'#fa6748');r(124,134,4,4,'#ffc591');
}
function jigWelcome(){
 r(0,0,162,162,'#ba8163');
 for(const y of [15,65,101,140])r(0,y,162,2,'#975557');
 for(const x of [11,43,93,125])r(x,x<60?146:68,16,2,'#e5a777');
 for(const [x,y,angle,age] of [[50,52,-.16,'kitten'],[111,109,.13,'adult']]){
  const small=age==='kitten';
  g.save();g.translate(x,y);g.rotate(angle);
  block(-41,-44,82,89,cream,'#723946');r(-36,-38,72,62,small?'#b9e0d7':'#ffc999');
  r(-36,5,72,19,small?'#5499a1':'#cd725e');
  shadow(1,14,29,5);cat(2,14,small?0:5,small?.45:.58,true,age);
  printLabel(small?'お迎えの日':'いま',0,34,11,small?'#216266':'#a83e4f',71);
  r(-14,-48,27,12,'#fdce76d9');g.restore();
 }
 for(const x of [26,133]){
  const y=x===26?128:29;
  oval(x,y,9,7,'#f4ce95','#f4ce95');
  for(const d of [-11,-4,4,11])oval(x+d,y-15+Math.abs(d)/2,3,4,'#f4ce95','#f4ce95');
 }
}
function jigCard(picture='lake'){
 let cards=jigCards.get(catStyle);
 if(!cards){cards=new Map();jigCards.set(catStyle,cards)}
 if(cards.has(picture))return cards.get(picture);
 const c=document.createElement('canvas'),main=g;
 c.width=c.height=162;
 try{
  g=c.getContext('2d');g.imageSmoothingEnabled=false;
  const paint={lake:jigLake,treat:jigTreat,bird:jigBird,vacuum:jigVacuum,fish:jigFish,
   street:jigStreet,bento:jigBento,bed:jigBed,welcome:jigWelcome};
  (paint[picture]||jigLake)();
 }finally{g=main}
 cards.set(picture,c);return c;
}
function jigLake(){
  r(0,0,162,162,'#66cdea');r(0,39,162,27,'#9ce4eb');r(0,56,162,20,'#ffe2a2');
  oval(129,28,17,17,'#ffdf76','#ffdf76');
  for(const [x,y] of [[-5,22],[37,36],[117,49],[72,10]]){
   r(x,y,35,5,'#fff9db');r(x+8,y-5,20,6,'#fff9db');r(x+14,y-9,9,5,'#fff9db');
  }
  for(const [x,y] of [[53,14],[61,10],[18,41]]){
   r(x,y,2,2,ink);r(x+2,y+2,2,2,ink);r(x+4,y,2,2,ink);
  }
  shape([-4,83,54,49,82,26,100,45,151,83],'#626fa6',null);
  shape([82,26,100,45,151,83,100,79,87,51],'#4b5286',null);
  shape([53,50,82,26,106,50,92,45,95,54,81,44,72,52,73,44],'#fff4da',null);
  shape([0,53,18,57,48,76,75,80,112,71,162,55,162,94,0,94],'#198779',null);
  r(0,85,162,55,'#298cae');r(0,91,162,39,'#4bc2c9');
  for(let i=0;i<23;i++)r(i*37%161,87+i*11%41,5+i%9,2,i%3?'#a8eee0':'#fdf7be');
  shape([106,108,121,84,121,108],'#fff8db',null);
  shape([124,88,134,108,124,108],'#ff7549',null);
  r(122,82,2,30,ink);r(104,110,34,3,'#bf4057');r(109,113,24,3,ink);
  shape([0,98,62,119,75,138,162,114,162,162,0,162],'#439457',null);
  r(0,140,162,22,'#81bd49');
  for(let i=0;i<16;i++){
   const x=i*31%162,y=145+i*17%16;
   r(x-3,y-1,7,3,i%2?'#fff1c9':'#ff7b79');r(x-1,y-3,3,7,'#ffcf55');
  }
  cat(53,145,5,.8,true);
}
// One shared sign per internal seam. Even on blank cream, all
// silhouettes differ. Reverse the sign for the neighbouring tile.
function jigEdges(id,n){
 const col=id%n,row=Math.floor(id/n);
 if(n===3){
  const k=id%2?1:-1;
  return [row?k:0,col<2?-k:0,row<2?k:0,col?-k:0];
 }
 const horizontal=n===5?[1,-1,-1,1,1, -1,1,1,-1,-1, 1,1,-1,-1,1, 1,1,-1,1,1]:
  [1,-1,-1,-1, 1,-1,1,-1, 1,-1,1,-1];
 const vertical=n===5?[1,-1,1,-1, -1,1,1,-1, -1,-1,1,-1, 1,1,1,-1, -1,1,1,1]:
  [-1,1,-1, -1,-1,-1, 1,1,1, -1,1,-1];
 const side=row*(n-1)+col;
 return [row?-horizontal[id-n]:0,col<n-1?vertical[side]:0,
  row<n-1?horizontal[id]:0,col?-vertical[side-1]:0];
}
function jigPath(id,n){
 g.save();g.scale(3/n,3/n);
 g.beginPath();g.moveTo(-27,-27);
 function edge(x,y,dx,dy,bulge){
  const point=(s,h)=>[x+dx*s+dy*h*bulge,y+dy*s-dx*h*bulge];
  if(bulge){
   g.lineTo(...point(21,0));
   g.bezierCurveTo(...point(21,3),...point(17,9),...point(27,9));
   g.bezierCurveTo(...point(37,9),...point(33,3),...point(33,0));
  }
  g.lineTo(...point(54,0));
 }
 const [top,right,bottom,left]=jigEdges(id,n);
 edge(-27,-27,1,0,top);edge(27,-27,0,1,right);
 edge(27,27,-1,0,bottom);edge(-27,27,0,-1,left);g.closePath();g.restore();
}
function jigPiece(a,id,x,y,scale=1,loose=false){
 const n=Math.sqrt(a.order.length),d=162/n;
 g.save();g.translate(x,y);g.scale(scale,scale);
 if(loose){
  g.save();g.translate(1,3);jigPath(id,n);g.fillStyle='#572b37';g.fill();g.restore();
 }
 jigPath(id,n);g.save();g.clip();
 g.drawImage(jigCard(a.picture),-(id%n+.5)*d,-(Math.floor(id/n)+.5)*d);g.restore();
 g.strokeStyle=loose?'#39283a':'#2d354d66';g.lineWidth=loose?1.8:.8;g.stroke();g.restore();
}
// Bend the legs below the belly of the bristling pose (frame 11).
// Use the active coat sheet so the original socks and markings move too.
function jigKick(x,y,z,kick){
 const sheet=ageSheet(catStyle),sx=3*152,sy=136;
 g.save();g.translate(x,y);g.scale(-z,z);
 g.drawImage(sheet,sx,sy,152,105,-77,-127,152,105);
 for(const side of [-1,1]){
  const left=side<0?0:76;
  g.save();g.translate(0,-22);
  g.transform(1,0,side*kick*.46,1,0,0);
  g.drawImage(sheet,sx+left,sy+104,76,32,left-77,-1,76,32);
  g.restore();
 }
 g.restore();
}
function jigHoldBar(h,m){
 if(h?.kind!=='mouth')return;
 block(m.x-25,m.y+41,50,9,ink,cream);
 r(m.x-22,m.y+44,44*clamp(h.held/jigHoldTime,0,1),3,gold);
}
// Draw the same rotated footprint that accepts a pull, including the far end.
function jigGripping(a){
 return !a.drop&&(a.phase==='carry'||a.phase==='lunge'&&a.t>=.42||a.phase==='rage'&&a.t<.58);
}
function drawJigCargo(a,h,m,name){
 const p=a.phase,t=a.t,kit=jigKit(a);
 if(a.stolen<0||p==='ready')return;
 const q=jigCargo(a,m,h),home=jigHome(a.stolen,a);
 const tray=kit?kit[q.id].scale:jigTrayScale(a);
 let {x,y,z,angle}=q;
 if(a.drop){
  const d=a.drop,fall=clamp(d.t/.23,0,1);
  x=d.x+(q.heavy?30:19)*fall;y=d.y+(220-q.h/2-d.y)*fall*fall;
  y-=6*Math.sin(Math.PI*smooth(d.t,.23,.37));
  angle=d.angle*(1-fall);
 }
 if(p==='return'||p==='rage'){
  const u=p==='return'?smooth(t,a.drop ? .32 : 0,.65):smooth(t,.58,1.12);
  x+=(home.x-x)*u;y+=(home.y-y)*u;angle*=1-u;z+=(tray-z)*u;
 }
 if(p==='carry'&&q.heavy&&!a.drop){
  const edge=x+q.w*.42;
  shadow(edge,215,22,3);
  if(!h&&t<3.9&&Math.abs(t-1.8)>.32){
   for(let i=0;i<3;i++)r(edge+13+i*7+9*((t*3)%1),211+i%2*5,6,2,cream);
  }
 }
 g.save();
 if(jigGripping(a)){
  // Leave the original muzzle visible in front of the gripped edge.
  // This is a cutout in the part, not a second mouth painted over the face.
  const bite=jigBite(a,m,h);
  g.translate(bite.x,bite.y);g.rotate(bite.tilt);
  g.beginPath();g.rect(-400,-400,800,800);
  g.moveTo(-11,-9);g.lineTo(11,-9);g.lineTo(8,0);
  g.lineTo(4,1);g.lineTo(0,0);g.lineTo(-4,1);g.lineTo(-8,0);g.closePath();
  g.clip('evenodd');
  g.rotate(angle-bite.tilt);g.translate(q.dx,q.dy);
 }else{g.translate(x,y);g.rotate(angle)}
 if(!kit)jigPiece(a,q.id,0,0,z,true);
 else if(kit===cartonKit)cartonPart(q.id,0,0,z,false,name);
 else if(kit===planeKit){
  if(q.id===0)g.rotate(-Math.PI/2);
  planePart(q.id,0,0,z);
 }
 else towerPart(q.id,0,0,z);
 g.restore();
 if(h?.kind==='mouth')jigHoldBar(h,{x:h.start?.x??x,y:Math.min(178,h.start?.y??y)});
}
function jigCat(a,h,m){
 const t=a.t,p=a.phase,busy=h?.kind==='cat'&&h.held>0;
 const away=p==='away'||p==='won'&&a.verdict==='ignore';
 const sleep=p==='sleep',mad=p==='rage'||busy;
 const f=mad?11:p==='won'&&a.verdict==='rub'?5:p==='scatter'&&t<1.2?3:0;
 const inspect=a.picture==='tower'&&p==='inspect'?smooth(t,0,.8):0;
 const size=jigCatSize-.49*inspect,x=m.x-36+15*inspect,y=m.y+41-17*inspect+(sleep?2*Math.sin(3*t):0);
 const dragging=p==='carry'&&!a.drop&&jigLoad(a).heavy;
 if(busy){
  const {lift,kick}=jigStruggle(h.held),bite=jigBite(a,m,h);
  shadow(x+3,y+15*lift,57-10*lift,8);
  g.save();g.translate(bite.x,bite.y);g.rotate(bite.tilt);
  jigKick(-bite.dx,bite.dy,size,kick);
  bristlingFaceMirrored(-bite.dx,bite.dy,size,jigGripping(a));
  g.restore();
 }else shadow(x+3,y,57,8);
 // Frames 22/23 already lift one forepaw. Pivot at the hind foot
 // so the paw makes contact with the table during each scrape.
 const scrape=p==='won'&&['sand','paw'].includes(a.verdict)&&t>.4&&t<3.25;
 if(scrape){
  const sand=a.verdict==='sand',beat=(t-.4)*(sand?2.3:1.3);
  const weight=smooth(t,.4,.75)*(1-smooth(t,2.95,3.25));
  const sweep=Math.sin(beat*Math.PI*2);
  const base=x-33;
  g.save();g.translate(base,y);
  g.rotate(weight*(sand ? .3+.055*sweep : .12+.04*sweep));
  cat(33+(sand?-5:5)*sweep*weight,0,sweep>0?22:23,size,true);g.restore();
  if(sand&&sweep<0)for(let i=0;i<3;i++)r(x+45-i*6,y-i*3,5,2,cream);
 }else if(sleep){
  g.save();g.translate(x+7-scratchBowl.x,y-scratchBowl.y);
  bowlPose({phase:'bowlSleep',time:1.3+t,right:true},null,2.05);
  g.restore();
 }else if(dragging&&!busy){
  const stride=jigStride(t),bite=jigBite(a,m,h);
  g.save();g.translate(bite.x,bite.y);g.rotate(bite.tilt);
  // Pivot each pair of paws below the body, keeping the jaw pinned.
  const sheet=ageSheet(catStyle);
  g.translate(-bite.dx,bite.dy);g.scale(-size,size);
  g.drawImage(sheet,0,0,152,109,-77,-127,152,109);
  for(const side of [-1,1]){
   const left=side<0?0:76;
   g.save();g.translate(0,-18);g.transform(1,0,side*stride*.24,1-.14*Math.max(0,side*stride),0,0);
   g.drawImage(sheet,left,108,76,28,left-77,-1,76,28);g.restore();
  }
  g.restore();
 }else if(!busy)cat(x,y,f,size,!away);
 if(mad&&!busy)bristlingFaceMirrored(x,y,size,jigGripping(a));
 if((p==='watch'||p==='ready'||p==='spectate')&&f===0){
  const q=h?.pt||(p==='spectate' ? {x:m.x+12*Math.sin(3*t),y:72} : {x:234,y:176});
  const gaze=Math.atan2(q.y-m.y+10,q.x-m.x);
  for(const dx of [-11,11]){
   const u=m.x+dx,w=m.y-9;
   oval(u,w,6,6,catStyle.iris);
   oval(u+2*Math.cos(gaze),w+2*Math.sin(gaze),a.risk>.28?5:3,5,ink);
   r(u,w-3,2,2,cream);
  }
 }
 const cue=busy?(a.drop?'離して！':h.held>=jigReleaseAt?'今！':'ウー…'):
  a.drop&&p==='return'?'ぽろっ':dragging?'ずるずる…':mad?'シャーッ！':sleep?'すぅ…':away&&p==='away'?'…':
  p==='spectate'?'じーっ':p==='carry'?'むぐっ':p==='scatter'?'ガシャーン！':p==='inspect'?'くんくん':
  p==='watch'&&a.risk>.3?'！':p==='won'&&t<3.25?({sand:'カッ カッ',rub:'すりっ',paw:'ちょん',ignore:'ぷいっ'})[a.verdict]:'';
 if(cue)bubble(cue,busy||dragging?104:77,busy?64:a.picture==='plane'&&['watch','away','sleep','spectate'].includes(p)?113:72);

}
function bristlingFaceMirrored(x,y,z,eyesOnly=false){
 g.save();g.translate(2*x,y-291);g.scale(-1,1);bristlingFace(x,z,4,true,eyesOnly);g.restore();
}
// The five parts match the wood, sisal and green pad of goodsTower('small').
function towerPart(id,x,y,scale=1,guide=false,swing=0){
 g.save();g.translate(x,y);g.scale(scale,scale);
 const edge=guide?'#fff2aa':ink,wood=guide?gold:'#aa593d',light=guide?cream:'#ffc281';
 if(id===0||id===2){
  const w=id===0?156:140;
  block(-w/2,-10,w,20,wood,edge);r(3-w/2,-7,w-6,9,light);
  for(const side of [-1,1]){
   r(side*(w/2-13)-2,-3,4,4,edge);
   r(side*35-8,-5,16,2,wood);
  }
 }else if(id===1){
  block(-19,-30,38,60,wood,edge);
  for(let j=-25;j<25;j+=8){
   r(-16,j,32,6,light);r(-11,j,20,3,cream);
  }
  for(const j of [-31,24])block(-22,j,44,8,wood,edge);
 }else if(id===3){
  block(-73,-9,146,18,guide?gold:'#219386',edge);
  r(-68,-6,136,4,guide?cream:'#91e8bf');
  for(let j=-60;j<=60;j+=12)r(j,3,6,2,edge);
 }else{
  g.translate(0,-24);g.rotate(swing);
  r(-2,0,4,35,edge);oval(0,33,12,12,guide?cream:gold,edge);
  r(-8,32,16,4,'#ec813a');r(-6,26,5,4,cream);
 }
 g.restore();
}
// Open doorway: paint the tenant between the back wall and this cutout.
function cartonPart(id,x,y,scale=1,guide=false,name=''){
 g.save();g.translate(x,y);g.scale(scale,scale);
 const line=guide?cream:'#522b2b',kraft=guide?gold:'#efa963',dark=guide?'#edab36':'#bc663e';
 if(id===0){
  block(-87,-8,174,16,dark,line);r(-84,-6,168,6,kraft);
  for(let i=-80;i<81;i+=7)r(i,2,3,3,line);
 }else if(id===1){
  block(-78,-47,156,94,dark,line);
  block(-60,-39,120,84,guide?gold:'#633739',line);
  r(-56,-35,112,6,dark);
  for(const dx of [-74,64])r(dx,-43,10,88,kraft);
 }else if(id===2){
  shape([-79,46,-79,-47,79,-47,79,46,43,46,43,-8,33,-24,17,-32,-17,-32,-33,-24,-43,-8,-43,46],kraft,line,3);
  for(const dx of [-73,65])r(dx,-44,8,87,dark);
  for(const dx of [-60,48]){
   r(dx,-22,12,4,line);r(dx+4,-28,4,17,line);
   for(let j=0;j<3;j++)r(dx,j*7+16,12,3,dark);
  }
  r(-21,-45,42,9,guide?cream:'#ffe9b6');
 }else if(id===3){
  shape([-89,25,0,-35,89,25],dark,line,3);
  shape([-94,20,0,-43,94,20,90,29,0,-30,-90,29],guide?gold:'#e65343',line,3);
  for(let j=-2;j<=2;j++)r(j*7-2,-15,4,6,kraft);
 }else{
  block(-42,-12,84,24,guide?gold:'#fff3cb',line);
  for(const dx of [-37,35])r(dx,-2,3,3,dark);
  if(!guide)printLabel(name,0,1,14,line,64);
 }
 g.restore();
}
function drawPaperBall(ballX,ballY,angle){
 g.save();
 shadow(ballX,ballY+23,20,4);
 g.translate(ballX,ballY);g.rotate(angle);
 shape([-21,4,-17,-14,-5,-20,7,-15,17,-16,22,5,13,16,-3,20,-12,12],cream,ink);
 shape([-17,-14,2,-4,-4,13,13,16],null,'#c88e57',3);
 shape([2,-4,16,-13,11,4],null,'#c88e57',3);g.restore();
}
// The paper rebounds from the sill. The cat vaults over the front wall,
// knocking it flat before the loose pieces slide back into the tray.
function cartonChase(a){
 const t=a.t,roll=smooth(t,0,.46),bounce=smooth(t,.46,1.26);
 const leap=clamp((t-.44)/.78,0,1),land=smooth(leap,0,1);
 const cx=218-131*land,cy=133+76*leap-120*leap*(1-leap);
 const bx=paperBall.x+97*roll-144*bounce,by=paperBall.y+24*roll+12*bounce;
 shadow(cx,211,36,5);
 function panel(id,delay){
  const q=cartonKit[id],home=jigHome(a.done[id],a);
  const fall=clamp((t-delay)/.6,0,1),turn=fall*fall*Math.PI/2;
  const slide=smooth(t,1.46+.1*id,2.19+.1*id);
  const tip=Math.sin(turn)*(1-slide),flat=1-(id===2 ? .84 : .54)*tip;
  const scale=1-(1-q.scale)*slide;
  const x=q.x+(home.x-q.x)*slide+[18,33,-29][id]*tip;
  const y=q.y+(home.y-q.y)*slide+(id===0?5:46*(1-flat))-38*Math.sin(slide*Math.PI);
  g.save();g.translate(x,y);g.rotate([.08,.42,-.16][id]*tip);
  g.scale(scale,scale*flat);cartonPart(id,0,0);g.restore();
 }
 panel(1,.78);
 panel(0,.85);
 if(leap>.22)panel(2,.49);
 const turnBack=smooth(t,1.86,2.4);
 cat(cx-26*turnBack,cy-7*turnBack,t<.42?0:leap<1?10:t<1.86?22:0,
  .84+.18*land-.12*Math.sin(leap*Math.PI)+.17*turnBack,t<.24||t>=2.1);
 if(leap<=.22)panel(2,.49);
 if(t>.83&&t<1.62){
  const u=(t-.83)/.79;
  for(let i=0;i<7;i++)oval(227+Math.cos(i*2)*93*u,210-(25+i*7)*4*u*(1-u),6-4*u,4-2*u,cream,'#d59a61');
  bubble('バタン！',252,90);
 }
 g.save();g.globalAlpha=1-smooth(t,1.89,2.36);
 drawPaperBall(bx,by-44*Math.abs(Math.sin(2*Math.PI*bounce))*(1-bounce),roll*4-bounce*7);
 g.restore();
}
function cartonHouse(a,name){
 const p=a.phase,t=a.t,next=a.done.length;
 const inside=next>=3,enter=p==='inside',blocked=roofBlocked(a);
 const part=id=>{
  const q=cartonKit[id];g.save();
  if(id>next)g.globalAlpha=.22;
  cartonPart(id,q.x,q.y,1,id>=next,name);g.restore();
 };
 part(1);
 if(!blocked)part(3);
 if(inside){
  const jump=enter?clamp(t,0,1):1,land=smooth(jump,0,1);
  const hide=enter?smooth(t,3.1,3.8):1;
  const idle=Math.sin(t*4);
  const z=1.19-.35*smooth(jump,0,.48)+.23*hide;
  const x=61+157*land-11*hide+idle*hide*3;
  const y=202-69*land-97*jump*(1-jump)+hide*82+idle*2;
  if(jump<.65)part(2);
  g.save();g.beginPath();g.rect(hide>.75?165:0,44,360,169);g.clip();
  cat(x,y,jump<1?10:p==='won'?5:0,z,true);g.restore();
  if(jump>=.65)part(2);
  const cheekX=x-5,cheekY=y-39*z;
  if(blocked&&t>=1){
   if(t<3.1)bubble(a.notice?'むぎゅ':'にゅっ',cheekX,cheekY,'right');
   const {x:bx,y:by}=paperBall;
   const u=rolledPaper.has(a)?hide:0;
   g.save();
   if(t>=3.1&&!u)g.globalAlpha=1-hide;
   const ballX=bx+114*u,ballY=by-63*u*(1-u)+30*u;
   drawPaperBall(ballX,ballY,.16*Math.sin(9*t)+u*5);g.restore();
   if(t<3.1){
    printLabel('丸めた紙',bx,by-40,14,ink);
    printLabel('タップで転がす',bx,by+43,14,ink);
   }
  }else if(p==='inspect'||p==='won'){
   bubble(p==='won'?'すぅ…':'ここ、すき',cheekX,cheekY,'right');
  }
 }else part(2);
 part(0);
 if(!blocked)part(4);
}
function kitBoard(a,h,m,name){
 const kit=jigKit(a),box=kit===cartonKit;
 const drawPart=box?(id,x,y,z)=>cartonPart(id,x,y,z,false,name):towerPart;
 const p=a.phase,t=a.t,next=a.done.length,won=p==='won',scatter=p==='scatter';
 const moving=h?.kind==='tile'?a.order[h.slot]:-1;
 const fits=!roofBlocked(a)&&moving===next&&moving>=0&&jigFits(h.pt,kit[next],a);
 block(146,50,205,181,'#285665','#643837');
 for(let i=0;i<9;i++)r(151+i*24,54,1,172,'#346873');
 for(let i=0;i<7;i++)r(150,61+i*24,196,1,'#346873');
 if(box){
  if(!scatter&&p!=='chase')cartonHouse(a,name);
 }else for(let id=0;id<kit.length;id++){
  const q=kit[id];
  if(scatter)continue;
  g.save();
  if(id>next)g.globalAlpha=.26;
  towerPart(id,q.x,q.y,1,id>=next,id===4&&next===5 ? .28*Math.sin(6*t)*Math.exp(-t):0);
  g.restore();
 }
 block(5,241,350,114,'#884947');block(5,238,350,115,'#f8dba3');
 if(won||p==='inspect'){
  printLabel(box?(won?'入居済み！':'住み心地を確認中…'):(won?'ひと跳びで制覇！':'くんくん……'),180,277,22,ink);
  printLabel('部品 '+a.done.length+'個　持ち去り '+a.attacks+'回',180,315,15,'#81422f');
 }else{
  if(p==='ready')printLabel('組立順  '+kit.map(q=>q.name).join('→'),180,254,14,ink,332);
  else printLabel(p==='lost'?'時間切れ':scatter||p==='chase'?'最初から……':roofBlocked(a)?'屋根が載らない！':'次は '+kit[next].name,180,254,15,ink);
  for(let i=0;i<5;i++){
   const id=a.order[i],q=kit[id],home=jigHome(i,a),placed=a.done.includes(i);
   block(home.x-31,269,62,76,id===next?gold:cream,id===next?ink:'#b9784d');
   printLabel(q.name,home.x,333,12,ink,57);
   if((i===a.stolen&&p!=='ready')||i===h?.slot||p==='chase'&&placed)continue;
   if(scatter&&(placed||dist(home,a.origin)<1)){
    const w=smooth(t,0,1.45),start=placed?q:{x:108,y:277};
    g.save();g.translate(start.x+(home.x-start.x)*w,start.y+(home.y-start.y)*w-70*Math.sin(w*Math.PI));
    g.rotate(2*Math.PI*w);drawPart(id,0,0,q.scale+(1-w)*(placed?1-q.scale:0));g.restore();
   }else if(placed)printLabel('済',home.x,300,19,teal);
   else drawPart(id,home.x,home.y,q.scale);
  }
 }
 if(p==='chase'){cartonChase(a);return}
 if(won&&!box){
  const u=clamp(t/.72,0,1);
  cat(146+92*u,165-50*u-85*u*(1-u),u<1?10:5,.7,true);
  if(u===1)bubble('どやっ',106,84);
  return;
 }
 // Keep the face in front of the tall panels while gripping the near edge.
 const tall=box&&a.stolen>=0&&[1,2].includes(a.order[a.stolen])&&
  (p==='carry'||p==='lunge'||p==='return'&&t<.32||p==='rage'&&t<.58);
 if(tall)drawJigCargo(a,h,m,name);
 // Keep the tail in the preparation frame. Gameplay uses the original grip coordinates.
 if(!box||next<3)jigCat(a,h,box&&p==='ready'?{...m,x:m.x+12}:m);
 if(!tall)drawJigCargo(a,h,m,name);
 if(moving>=0){
  const q=kit[moving];
  g.save();
  if(roofBlocked(a)&&moving===3&&jigFits(h.pt,q,a))g.globalAlpha=.38;
  drawPart(moving,fits?q.x:h.pt.x,fits?q.y:h.pt.y-14,fits?1:jigLoad(a,h.slot).z);
  g.restore();
 }
}
function jigTrayScale(a){return a.order.length===25 ? .74 : a.order.length===16 ? .66 : .72}
function jigGrid(a,n,stroke){
 for(let i=0;i<a.order.length;i++){
  const q=jigCell(i,a);
  g.save();g.translate(q.x,q.y);jigPath(i,n);
  g.strokeStyle=stroke;g.lineWidth=1.2;g.stroke();g.restore();
 }
}
function drawJigsaw(a,name,best){
 // Keep the complete example and the original tray visible until play starts.
 if(a.phase==='countdown')a={...a,phase:'ready'};
 const count=a.order.length,n=Math.sqrt(count),trayScale=jigTrayScale(a);
 const p=a.phase,h=jigHands.get(a),m=jigPose(a),t=a.t;
 g.save();
 r(0,0,360,360,'#da945f');
 for(let i=0;i<10;i++){
  r(0,34+i*36,360,2,'#bf744e');r(0,36+i*36,360,2,'#f3ac6b');
  for(let j=0;j<5;j++)r((i*93+j*43)%354,41+i*36+j*5,12+8*j,2,'#cf8457');
 }
 r(0,0,360,40,ink);r(0,40,360,3,'#844436');
 printLabel(a.picture==='plane'?'飛行機のプラモデル':a.picture==='carton'?'段ボールハウス':a.picture==='tower'?'キャットタワー':jigPictures[a.picture]||'湖畔',76,20,16,cream,137);
 if(best!==undefined&&['ready','won','inspect','lost'].includes(p)){
  if(a.newBest)printLabel('新記録！',201,20,16,gold,86);
  else{
   printLabel('ベスト',201,10,11,'#a0edd9',86);
   printLabel(jigTimeText(best),201,26,15,'#a0edd9',86);
  }
 }else printLabel(a.done.length+' / '+count,201,20,16,cream);
 block(253,5,97,30,a.theftGrace?'#535275':a.left<=10?'#bb4052':'#236d70',cream);
 printLabel(h?.kind==='sample'?'一時停止':['inspect','won'].includes(p)?jigTimeText(jigElapsed(a)):(a.theftGrace?'Ⅱ ':'残り ')+Math.ceil(a.left-1e-8)+' 秒',302,20,15,'#fffbe5',89);
 if(a.picture==='plane'){planeBoard(a,h,m,name);g.restore();return}
 if(jigKit(a)){kitBoard(a,h,m,name);g.restore();return}
 // The teal recess keeps the cut lines readable before any tiles are placed.
 block(145,52,180,181,'#874637');block(145,50,180,180,'#ffce82');
 r(152,57,166,166,ink);r(154,59,162,162,'#295665');
 jigGrid(a,n,'#73a19b');
 block(4,239,352,119,'#884947');block(4,236,352,119,'#f8dba3');
 if(a.picture==='treat')r(n===5?6:80,238,n===5?348:274,115,'#cf9369');
 if(n===5){
  block(8,241,64,68,cream);g.drawImage(jigCard(a.picture),11,246,58,58);
 }else{
  r(78,242,2,107,'#bd815a');printLabel(jigPauses(a)?'お手本 ＋':'お手本',42,254,13,ink,64);
  block(8,268,66,66,cream);g.drawImage(jigCard(a.picture),11,271,60,60);
 }
 if(n===5&&jigPauses(a)){
  block(6,240,15,15,ink,cream);
  r(9,246,9,2,cream);r(12,243,2,9,cream);
 }
 const completed=p==='won'||p==='inspect';
 if(completed||p==='ready'&&!a.done.length)g.drawImage(jigCard(a.picture),154,59);
 for(let i=0;i<count;i++){
  const id=a.order[i],home=jigHome(i,a),cell=jigCell(id,a),done=a.done.includes(i);
  if((i===a.stolen&&p!=='ready')||i===h?.slot||(done&&completed))continue;
  if(p==='scatter'){
   const w=smooth(t,0,1.45),air=Math.sin(w*Math.PI);
   const start=done?cell:dist(home,a.origin)<1?{x:108,y:277}:home;
   g.save();g.translate(start.x+(home.x-start.x)*w+(i%2?-1:1)*air*32,start.y+(home.y-start.y)*w-air*(50+i*6));
   g.rotate((i%2?1:-1)*Math.PI*2*w);jigPiece(a,id,0,0,1-(1-trayScale)*w,true);g.restore();
  }else if(done)jigPiece(a,id,cell.x,cell.y);
  else{
   if(jigSelections.get(a)?.slot===i&&jigCanMove(a)){
    const w=n===5?17:n===4?19:23;
    block(home.x-w,home.y-w,w*2,w*2,'#004349',gold);
   }
   jigPiece(a,id,home.x,home.y,trayScale,true);
  }
 }
 jigCat(a,h,m);
 drawJigCargo(a,h,m,name);
 if(h?.kind==='tile'){
  const x=h.pt.x,y=h.pt.y-14;
  const goal=jigCell(a.order[h.slot],a);
  if(jigFits(h.pt,goal,a)){
   g.save();g.translate(goal.x,goal.y);jigPath(a.order[h.slot],n);
   g.strokeStyle=gold;g.lineWidth=5;g.stroke();g.restore();
  }
  jigPiece(a,a.order[h.slot],x,y,jigLoad(a,h.slot).z,true);
 }
 if(h?.kind==='sample'){
  // At full size each feature sits directly over its matching cell. Keep
  // the tray visible so the player can compare loose pieces and positions.
  block(145,50,180,180,gold);
  r(152,57,166,166,ink);
  g.drawImage(jigCard(a.picture),154,59);
  jigGrid(a,n,'rgba(36,30,54,.27)');
 }
 if(p==='won'){
  const verdict={sand:'砂をかけられた',rub:'お気に入り',paw:'念入りに確認',ignore:'興味なし'}[a.verdict];
  block(89,249,252,92,'#fff1c9','#b4784c');
  printLabel('検 品 結 果',163,270,13,'#935136');
  printLabel(verdict,163,297,18,ink,140);
  printLabel('持ち去り '+a.attacks+'回',163,321,13,'#774231');
  g.save();g.translate(289,295);g.rotate(-.13);
  block(-37,-34,74,68,cream,sealRed);
  for(const [x,y] of [[-19,-14],[-7,-22],[7,-22],[19,-14]])oval(x,y,4,5,sealRed,sealRed);
  oval(0,-6,12,8,sealRed,sealRed);
  printLabel('完成',0,17,19,sealRed);g.restore();
 }
 if(p==='ready'||completed||p==='lost'){
  const text=p==='ready'?count+'ピース':p==='lost'?'時間切れ':p==='inspect'?'完成！':'検品済み';
  block(13,209,119,32,p==='lost'?'#963c49':'#236d70',cream);
  printLabel(text,72,225,16,cream,108);
 }
 g.restore();
}
