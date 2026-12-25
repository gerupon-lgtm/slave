// Saved toe indices stay fixed. Viewed from the pads, the two dewclaws mirror each other.
function toeSpot(i){
 const paw=clawPaw(i),j=i-clawStarts[paw];
 if(j===4){
  const side=paw===0?1:-1;
  return {x:180+side*76,y:304,angle:side*1.12};
 }
 const d=j-1.5;
 return {x:180+52*d,y:Math.abs(d)>1?233:204,angle:d*.16};
}
function clawTip(q,length){
 return {x:q.x+Math.round(length*Math.sin(q.angle)),y:q.y-Math.round(length*Math.cos(q.angle))};
}
// The enlarged paw is one continuous contour. Mirror only the wrist and
// dewclaw, keeping the saved toe indices in screen order.
function clawPalm(a,b,cutToes){
 const front=a.paw<2,side=a.paw===0?1:-1;
 const first=clawStarts[a.paw],end=clawStarts[a.paw+1];
 const rim='#a14c59';
 function finish(fill,edge,width=1.8){
  g.fillStyle=fill;g.fill();
  if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke()}
 }
 function pad(x,y,w,h,fill,edge){
  g.beginPath();g.ellipse(x,y,w,h,0,0,2*Math.PI);finish(fill,edge);
 }
 g.save();g.lineCap='round';g.lineJoin='round';
 g.save();g.translate(180,0);g.scale(side,1);
 g.beginPath();g.moveTo(-55,366);
 g.bezierCurveTo(-54,312,-103,310,-104,243);
 g.bezierCurveTo(-105,211,-84,197,-61,211);
 g.bezierCurveTo(-57,213,-55,212,-54,207);
 g.bezierCurveTo(-49,174,-20,166,-4,191);
 g.quadraticCurveTo(0,197,4,191);
 g.bezierCurveTo(20,166,49,174,54,207);
 g.bezierCurveTo(55,212,57,213,61,211);
 g.bezierCurveTo(84,197,105,211,104,243);
 if(front){
  g.bezierCurveTo(104,264,95,274,97,287);
  g.bezierCurveTo(102,307,95,323,76,326);
  g.bezierCurveTo(60,329,56,346,55,366);
 }else g.bezierCurveTo(103,310,54,312,55,366);
 finish(b.socks,ink,2.6);
 // The carpal pad has no claw or touch target.
 if(front)pad(-17,342,15,11,b.belly,'#ba7d70');
 g.restore();
 g.save();g.translate(180,front?273:283);
 g.beginPath();g.moveTo(0,-28);
 g.bezierCurveTo(13,-28,17,-15,30,-11);
 g.bezierCurveTo(56,-2,47,29,24,23);
 g.bezierCurveTo(12,20,10,26,0,26);
 g.bezierCurveTo(-10,26,-12,20,-24,23);
 g.bezierCurveTo(-47,29,-56,-2,-30,-11);
 g.bezierCurveTo(-17,-15,-13,-28,0,-28);
 finish(b.pad,rim);
 g.restore();
 for(let i=first;i<end;i++){
  const q=toeSpot(i),selected=i===a.toe,cut=cutToes.includes(i);
  g.save();g.translate(q.x,q.y);g.rotate(q.angle);
  if(selected&&!cut){
   g.beginPath();g.moveTo(-7,-16);g.quadraticCurveTo(-10,-43,6,-54);
   g.quadraticCurveTo(3,-36,9,-16);g.closePath();finish(vellum,ink,2);
   pad(0,0,20,23,gold,'#c68439');
  }
  pad(0,0,15,18,cut?teal:b.toePad,cut?ink:rim);
  if(!cut)pad(-5,-9,3,4,'#ffffff65');
  g.restore();
  if(cut)shape([q.x-7,q.y-1,q.x-2,q.y+5,q.x+8,q.y-7],null,cream,4);
 }
 g.restore();
}
function clawTool(x,y,shut,angle,scale=1){
 g.save();g.translate(x,y);g.scale(scale,scale);
 g.rotate(angle??((x>180?1:-1)*(y>260?.29:1.34)));
 for(const sign of [-1,1]){
  g.save();g.rotate(sign*(.09+.23*(1-shut)));
  const arm=[0,-54,0,-16,sign*10,1,sign*5,4];
  shape(arm,null,ink,10);shape(arm,null,'#b9d7e6',6);
  g.beginPath();g.ellipse(0,-55,10,15,0,0,2*Math.PI);
  g.fillStyle=midnight;g.fill();
  g.strokeStyle=ink;g.lineWidth=7;g.stroke();
  g.strokeStyle=teal;g.lineWidth=4;g.stroke();
  g.restore();
 }
 g.beginPath();g.arc(0,-16,5,0,2*Math.PI);
 g.fillStyle=gold;g.fill();g.strokeStyle=ink;g.lineWidth=2;g.stroke();
 g.restore();
}
// Anchor both ears to the same brow. Only the tips and eyelids move.
function clawFace(blink,fold,angle){
 const b=catStyle;
 g.save();g.rotate(angle);
 for(const d of [-1,1]){
  g.save();g.translate(-2,0);g.scale(d,1);
  const x=18+7*fold,y=-26+10*fold;
  shape([7,-17,x-2,y,x+1,y,22,-10,17,-8],b.fur,ink,1.8);
  shape([13,-16,x-1,y+3,20,-12],b.ear,b.shade,1);
  g.restore();
 }
 g.beginPath();g.moveTo(-29,-9);g.lineTo(-22,-12);g.lineTo(-16,-16);
 g.lineTo(-10,-17);g.lineTo(-9,-20);g.lineTo(9,-20);
 g.lineTo(10,-17);g.lineTo(15,-16);g.lineTo(20,-11);g.lineTo(26,-8);
 g.lineTo(26,23);g.lineTo(-30,23);g.closePath();g.clip();
 face(0,0,false,0);
 if(blink>0){g.translate(27,44);slowBlinkFace(blink)}
 g.restore();
}
// Keep the elbow tucked by the ribs. In this view the paw comes towards
// the viewer and appears larger as it sweeps across the lap.
const clawContact=.34;
function clawSwatPose(t){
 const stroke=smooth(t,.22,.44),fold=smooth(t,.52,.86);
 const lift=smooth(t,0,.18)-stroke;
 const reach=stroke-fold,arc=4*stroke*(1-stroke);
 return {x:66-3*lift+23*reach,y:74-lift+8*reach+8*arc,
  elbow:79+4*reach,angle:.16*lift-.28*reach,size:1+.13*reach+.15*arc};
}
// Three rounded toes, with the white fur curving up over the wrist.
function clawLapPaw(x,y,angle,size){
 const b=catStyle;
 g.save();g.lineCap='round';g.lineJoin='round';
 g.translate(x,y);g.rotate(angle);g.scale(size,size);
 const toes=[[-7,-4],[-10,-3,-10.5,4,-6,5.5],[-5,6,-4,6,-3,5.6],
  [-1.5,7.3,2.4,7.2,3.5,5.5],[9,6.2,11,-.3,7,-4]];
 scratchPath([...toes,[4,-8,-4,-8,-7,-4]],b.socks,null);
 scratchPath(toes,null,ink,1.6);
 for(const d of [-1,1])scratchPath([[d*3.2,5.2],[d*2.7,3.5,d*3.3,1.8]],null,b.toes,.88);
 g.restore();
}
function clawForeleg(t){
 const b=catStyle,{x,y,elbow,angle,size}=clawSwatPose(t);
 g.save();g.lineJoin='round';g.lineCap='round';
 // The two contours stay open against the back and under the white paw.
 const outer=[[88,51],[elbow+13,55,elbow+12,66,elbow+9,70],
  [elbow+6,75,x+8,y-2,x+6,y]];
 const inner=[[x-6,y],[x-7,y-6,elbow-10,68,71,62]];
 scratchPath([...outer,...inner,[69,54]],b.fur,null);
 scratchPath(outer,null,ink,1.5);scratchPath(inner,null,ink,1.5);
 shape([82,54,elbow+3,62,87,56],b.stripe,null);
 const trail=(t-clawContact+.04)/.12;
 if(trail>0&&trail<1){
  const len=13*Math.sin(Math.PI*trail);
  g.save();g.globalAlpha*=Math.min(1,len/6);
  for(const d of [-1,2.5])scratchPath([[x-14-len,y+d-len*.24],[x-14-len/2,y+d,x-14,y+d]],null,cream,1);
  g.restore();
 }
 clawLapPaw(x,y,angle,size);
 g.restore();
}
function deflectedClippers(t){
 // Wait for the paw to make contact before sending the clippers off the lap.
 const dt=Math.max(0,t-clawContact);
 if(dt>.38)return;
 clawTool(246+605*dt,227+106*dt+820*dt*dt,0,-.91+5.4*dt,.86);
}
// The tail comes from behind the rump, turns down and wraps over the
// folded hock. Its root stays fixed while the tip flicks.
function clawTailRoot(){
 g.save();g.lineCap='butt';
 const root=[[132,43],[140,43,144,47,144,53],[144,56]];
 scratchPath(root,null,ink,12.5);
 scratchPath(root,null,catStyle.fur,9.5);
 g.restore();
}
function clawLapTail(wave){
 const line=tailCurve(40,[144,55],[144,74],[124,81],[102,74+wave*.32]);
 stripedTail(line,12.5,9.5,[19,27],35);
}
function clawLap(v){
 const a=v.clip,t=a.t,m=a.phase,b=catStyle;
 const tense=a.limit-(clawCount(v)-a.start);
 // Some early twitches are false alarms. A quiet face is no guarantee.
 const cue=(a.limit+a.toe*3+clawCount(v)*5)%7;
 const alert=cue===2||tense<=3&&cue!==1;
 const angry=m==='rage',pop=angry?smooth(t,0,.34):0;
 const twitch=alert?Math.max(0,Math.sin(v.catTime*6)):0;
 const u=v.catTime;
 r(0,0,360,360,'#484577');
 for(let i=0;i<10;i++)r(i*40,0,2,360,'#514e80');
 for(const x of [57,303])oval(x,290,122,236,'#416092','#283454');
 // Tail and folded back legs on the owner's knees.
 const wave=Math.sin(u*(alert?13:2))*(alert?18:5)-(alert?14:0);
 g.save();
 if(angry){
  const jump=Math.sin(Math.PI*pop);
  g.translate(130,97-9*jump);g.scale(1+.32*pop,1+.32*pop);g.translate(-130,-97);
 }
 g.save();g.scale(2,2);
 shadow(94,78,65,5);
 clawTailRoot();
 // The planted right foreleg lies behind the breast. Only its wrist
 // and toes project to the left, well below the collar and bell.
 scratchPath([[63,61],[66,76,56,80,47,79],[39,79,31,78,29,74],
  [28,70,31,68,36,68],[41,68,46,67,49,64],[54,59,63,61]],b.shade,ink,1.5);
 clawLapPaw(35,75,.08,.92);
 // Round the chest over the tucked elbow, keeping the bib on the underside.
 scratchPath([[42,53],[49,45],[67,40],[84,39],[97,34],[109,32],[123,32],
  [132,34,137,39,138,50],[140,62,133,74,118,78],[65,78],
  [52,78,43,73,42,61],[42,53]],b.fur,ink,1.5);
 scratchPath([[44,58],[56,55,67,56],[78,66,75,75,67,76],
  [54,77,45,72,44,58]],b.bib,null);
 for(let i=0;i<3;i++){
  const x=97+i*10,y=[35,33,33][i];
  shape([x,y,x+5,y,x+6,y+7,x+4,y+12,x+1,y+7],b.stripe,null);
 }
 scratchPath([[130,48],[118,42,101,51,104,65],[105,68,108,71]],null,ink,1.5);
 for(let i=0;i<2;i++)shape([137,48+i*6,128,52+i*6,137.5,53+i*6],b.stripe,null);
 clawLapTail(wave);
 clawForeleg(angry?t:0);
 g.restore();
 g.save();g.translate(119+(angry?Math.sin(t*48)*5:0),94+Math.sin(u*3)-5*pop);g.scale(2,2);
 const blink=angry||m==='pause'?0:alert?1-smooth(twitch,.12,.56):1;
 clawFace(blink,angry?1:twitch*.6,-.08+pop*.15);
 if(angry){
  shape([-21,-6,-10,-1],null,ink,2);shape([1,-1,13,-6],null,ink,2);
  oval(-3,12,6,5,'#99223c');
  for(const x of [-7,-1])shape([x,9,x+3,9,x+1,13],cream,null);
 }
 g.restore();
 if(angry){
  g.restore();deflectedClippers(t);
  bubble('シャーッ！',238,63);return;
 }
 g.restore();
 if(m==='done'){bubble('すぅ…',232,64);return}
 // One close view per paw.
 r(0,168,360,192,midnight);r(0,171,360,189,'#256269');
 for(let x=0;x<360;x+=16)r(x,177,9,2,'#519093');
 for(let y=182;y<360;y+=16)r(0,y,360,1,'#27696e');
 clawPalm(a,b,v.nails.cut);
 if(a.toe>=0){
  const {x,y}=clawTip(toeSpot(a.toe),42);
  if(m==='pause'){
   if(t<.48){
    r(x+45*t,y-13-26*Math.sin(t*6),6,5,cream);bubble('パチン！',180,143);
   }else bubble('……',201,76);
  }else clawTool(x,y,m==='snap'?smooth(t,0,.3):0);
 }
}
function sofaTears(points){
 for(let i=0;i<points;i++){
  const x=18+i*19%58,y=70+i*11%15;
  r(x,y,2,7+i%6,'#772240');r(x-1,y,1,6+i%6,cream);
  if(i>=6&&i%2===0)oval(x,y+6,4,3,cream,'#cb975e');
 }
}
// The first tear, the new thread, the nose and the working paw share
// one spot on the upholstery. The bill leaves 204 px above the receipt.
const mendViewY=32;
function mendPose(t,pat){
 const sniff=smooth(t,.06,.48)-smooth(t,1.17,1.53);
 const puff=c=>1-smooth(Math.abs(t-c),0,.18);
 const breath=puff(.62)+puff(1.03);
 const lift=pat?smooth(t,1.42,1.73)-smooth(t,2.37,2.69):0;
 const tap=pat?smooth(t,1.73,1.93)-smooth(t,2.17,2.37):0;
 const x=sofaStitch.x,y=sofaStitch.y-mendViewY;
 const wristX=257-24*lift,wristY=212-43*lift;
 return {sniff,breath,lift,tap,
  noseX:x+31-24*sniff-5*breath+5*lift,
  noseY:y-6+5*sniff+2*breath-2*lift,
  pawX:wristX+(x+9-wristX)*tap,pawY:wristY+(y+9-wristY)*tap};
}
function mendThread(t){
 const {x,y}=sofaStitch;
 g.save();g.translate(x,y);
 scratchPath([[1,-13],[-3,1,0,13]],null,'#096372',3);
 for(let i=-10;i<=10;i+=5)scratchPath([[-5,i+1],[4,i-1]],null,'#9bf0cd',2);
 if(t<.45){
  const k=Math.sin(Math.PI*t/.45);
  for(const [a,b,l] of [[-15,-12,10],[9,8,6]]){
   r(a-k*l,b-1,2*k*l,3,cream);r(a-1,b-k*l,3,2*k*l,cream);
  }
 }
 g.restore();
}
// Bend the elbow away from the chest. The sock turns with the wrist,
// so the same paw on the floor is the one that touches the seam.
function mendForeleg(m,sx){
 const b=catStyle,{pawX:x,pawY:y,lift,tap}=m;
 const dx=x-sx,dy=y-147,d=Math.hypot(dx,dy);
 const bend=Math.sqrt(Math.max(0,35*35-d*d/4))/d;
 const ex=sx+dx/2+dy*bend,ey=147+dy/2-dx*bend;
 const arm=[[sx,147],[(sx+ex)/2,(147+ey)/2],[ex,ey,(ex+x)/2,(ey+y)/2],[x,y]];
 scratchPath(arm,null,ink,26);scratchPath(arm,null,b.fur,20);
 scratchOval(sx,144,11,13,b.fur);
 g.save();g.translate(x,y);g.rotate(.98*lift+.86*tap);
 scratchSilhouette([[-11,-4],[-10,-14,10,-14,11,-4],[14,3,10,10,4,10],
  [-1,12,-11,11,-13,7],[-17,3,-15,-2,-11,-4]],b.socks,()=>{
  for(const i of [-8,-2])scratchPath([[i,11],[i-1,8,i,5]],null,b.toes,1.5);
 });
 g.restore();
}
// Full profile for the repaired sofa, anchored to the same nose as the
// sniff. The forehead stripe stops at the tip of the tabby's white blaze.
function mendProfile(blink){
 const b=catStyle;
 scratchPath([[12,-24],[13,-36,11,-51,15,-50],[25,-46,31,-37,35,-30]],b.fur,ink,3.4);
 scratchPath([[16,-43],[24,-36],[17,-31]],b.ear,null);
 const head=[[0,0],[1,-4,6,-6,7,-10],[8,-26,19,-38,37,-39],
  [42,-40,47,-39,50,-38],[57,-47,65,-55,68,-52],
  [71,-48,70,-34,72,-26],[77,-20,82,-14,82,-5],
  [84,14,65,25,43,25],[22,26,2,18,0,4],[0,0]];
 scratchSilhouette(head,b.fur,()=>{
  scratchPath([[53,-34],[65,-48],[67,-27]],b.shade,null);
  scratchPath([[56,-34],[64,-43],[65,-30]],b.ear,null);
  for(const x of [19,35,51]){
   const y=x===19?-25:-21;
   scratchPath([[x-6,-40],[x+5,-40],[x+4,y],[x-2,y]],b.stripe,null);
  }
  for(const y of [-14,-4])scratchPath([[84,y-4],[63,y+1],[84,y+2]],b.stripe,null);
  // Widen from the forehead to the inner eye, then out under the whiskers.
  scratchPath([[-4,-4],[18,-26],[22,-18],[18,-12,17,-5,26,0],
   [36,5,54,2,76,7],[70,29],[-4,29]],b.muzzle,null);
  if(blink)scratchPath([[20,-8],[26,-2,34,-8]],null,ink,2.3);
  else{
   scratchOval(27,-8,7.6,8.1,b.iris,ink,2);
   scratchOval(25,-8,5.3,7,ink);
   scratchOval(23.5,-11.5,1.85,1.85,'#fff');
  }
  scratchPath([[-1,-2],[9,-2],[4,4]],ink,null);
  scratchPath([[4,3],[6,9,13,5]],null,ink,1.8);
  for(const y of [5,10])scratchPath([[24,y],[47,y+(y===5?-1:2)]],null,ink,1.8);
 },head,3.6);
}
// Sit beside the damage. Only the shoulders follow the two small
// sniffs; the far foot and the haunch stay planted throughout.
function mendCat(t,m,fixed){
 const b=catStyle,{sniff,breath,lift}=m;
 const shift=-12*sniff+3*lift,sx=264+shift;
 scratchOval(278,221,72,10,'#48112955');
 const far=[[sx-15,143],[231,170,239,209]];
 scratchPath(far,null,ink,24);scratchPath(far,null,b.shade,18);
 scratchOval(235,211,15,10,b.socks,ink,3);
 for(const x of [227,233])scratchPath([[x,218],[x,213]],null,b.toes,1.5);
 // Draw the back and the outside of the haunch as one curve. The tail
 // curls in front of the hind toes, starting inside the rump.
 scratchSilhouette([[sx-20,118],[sx+25,94,303,125,322,150],
  [339,171,347,196,326,209],[294,228,266,220,268,210],
  [242+shift,201,232+shift,176,sx-20,118]],b.fur,()=>{
  scratchPath([[sx-24,127],[sx+4,150,248,177,288,220],[212,212],[205,126]],b.bib,null);
  for(let i=0;i<3;i++){
   const x=292+i*12,y=125+i*11;
   scratchPath([[x-4,y-12],[x+11,y-4],[x-11,y+13]],b.stripe,null);
  }
  for(const j of [0,10])scratchPath([[340,171+j],[309,178+j],[341,179+j]],b.stripe,null);
 });
 scratchPath([[313,154],[286,145,275,177,291,197],[276,198,270,203,268,210]],null,ink,3);
 const tail=tailCurve(36,[328,187],[363,220],[307,226],[284+6*Math.sin(4*t),217-3*Math.cos(4*t)]);
 stripedTail(tail,25,19,[7,15,23],29);
 mendForeleg(m,sx);
 // Rotate around the bridge of the nose, not the middle of the face.
 g.save();g.translate(m.noseX,m.noseY);g.rotate(-.17+.19*sniff-.02*lift);
 if(fixed)mendProfile(breath>.55);
 else{
  g.scale(3.8,3.8);g.translate(14,-1.6);
  scratchHead({shoulder:0,top:3.4,turn:1,sway:0,gaze:-1});
 }
 g.restore();
}
function mendCloseup(v){
 const a=v.clip,fixed=a.phase==='fixed',t=a.t;
 const m=mendPose(fixed?t:0,a.pat);
 g.save();g.translate(0,-mendViewY);
 scratchBackdrop(v,v.house.tears||0);
 if(fixed)mendThread(t);
 g.restore();
 g.save();g.lineCap='round';g.lineJoin='round';
 mendCat(t,m,fixed);
 if(fixed&&t>.4&&t<1.3)bubble('くんくん',sofaStitch.x-5,sofaStitch.y-mendViewY-29,'right');
 if(m.tap>.85){
  for(const dy of [-1,1])scratchPath([[m.pawX-21,m.pawY+dy*6],[m.pawX-30,m.pawY+dy*9]],null,cream,3);
  bubble('ちょいっ',sofaStitch.x-16,sofaStitch.y-mendViewY-26,'right');
 }
 g.restore();
}
function clawSofa(v){
 const a=v.clip;
 if(a.phase==='sofa'||a.phase==='shred')return scratchCloseup(v);
 if(a.phase!=='dash')return mendCloseup(v);
 const u=smooth(a.t,0,1),z=1+1.62*u;
 g.save();g.scale(z,z);g.translate(0,-u*30);
 drawRoomInterior(v);
 cat(240-187*u,244-112*u-40*Math.abs(Math.sin(u*3*Math.PI)),8+Math.floor(18*a.t)%4,.62,false);
 g.restore();
}
function drawClaws(v){
 const a=v.clip,p=a.phase,n=clawCount(v);
 g.save();g.imageSmoothingEnabled=false;
 if(['sofa','dash','shred','bill','fixed'].includes(p))clawSofa(v);else clawLap(v);
 block(0,0,360,35,midnight);
 printLabel(p==='sofa'?'ソファで爪とぎ':'爪切り　'+n+' / 18',93,17,16,cream);
 printLabel(['ready','press','snap','pause'].includes(p)?clawNames[a.paw]:'所持　'+wallet(v).coins+' コイン',266,17,15,gold);
 if(['bill','fixed','done'].includes(p)){
  g.save();g.translate(0,190);block(12,49,336,101,vellum);
  const title=p==='fixed'?'修繕完了':p==='done'?'18本、切れた！':!a.damage?
   (a.start===n?'ソファの修繕':'追加被害ゼロ！'):a.damage>12?'中綿が出てる…':a.damage>6?'生地が破れた…':'糸がほつれた…';
  printLabel(title,180,75,21,ink);
  printLabel(p==='fixed'?'支払い　'+a.paid+' コイン':p==='done'?'今日はここまで。':
   '修繕費　'+clawCost(v)+' コイン'+(v.house.tears>a.damage?'（以前の傷を含む）':''),180,109,16,teal);
  if(p==='bill')printLabel('今回の傷　＋'+a.damage+'　／　残りの爪　'+(18-n)+'本',180,132,12,bronze);
  g.restore();
 }
 g.restore();
}
