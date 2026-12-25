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
 const outer=[[85,55],[elbow+11,60,elbow+11,67,elbow+9,70],
  [elbow+6,75,x+8,y-2,x+6,y]];
 const inner=[[x-6,y],[x-7,y-6,elbow-13,66,67,57]];
 scratchPath([...outer,...inner],b.fur,null);
 scratchPath(outer,null,ink,1.5);scratchPath(inner,null,ink,1.5);
 shape([80,55,elbow+1,64,85,59],b.stripe,null);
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
 // Chest, shoulders and haunches share a silhouette. The chin rests above the paws.
 shape([37,58,49,45,67,40,84,39,97,34,109,32,123,32,134,35,143,41,
  149,50,151,60,148,68,139,74,125,78,52,78,41,74],b.fur,ink,1.5);
 // Keep the bib on the underside, inside the moving shoulder.
 scratchPath([[44,63],[57,54,68,51],[80,65,79,75,67,76],
  [60,77,49,76,44,73]],b.bib,null);
 for(let i=0;i<3;i++){
  const x=97+i*10,y=[35,33,33][i];
  shape([x,y,x+5,y,x+6,y+7,x+4,y+12,x+1,y+7],b.stripe,null);
 }
 shape([130,48,124,46,117,46,110,49,105,54,103,60,104,66,107,69],null,ink,1.5);
 for(let i=0;i<2;i++)shape([143,51+i*6,131,54+i*6,144,55+i*6],b.stripe,null);
 // Both forelegs point forward. The far paw peeks out from behind the bib.
 limb(54,62,40,73,8,b.shade);
 clawLapPaw(38,74,0,.94);
 // The tail wraps around the tucked feet. The tip lifts as the cat gets restless.
 const tail=[146,53,149,59,148,64,145,69,138,72,129,74,116,75,105,75+wave*.13,97,74+wave*.32];
 shape(tail,null,ink,14);shape(tail,null,b.fur,11);
 shape(tail.slice(-4),null,b.stripe,11);
 for(const x of [117,130])shape([x-1,71,x,78],null,b.stripe,3);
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
function clawSofa(v){
 const a=v.clip,t=a.t,m=a.phase;
 if(m==='sofa'||m==='shred')return scratchCloseup(v);
 const run=m==='dash',u=run?smooth(t,0,1):1,z=run?1+1.62*u:2.12;
 g.save();g.scale(z,z);g.translate(0,run?-u*30:-46);
 drawRoomInterior(v);
 if(run)cat(240-187*u,244-112*u-40*Math.abs(Math.sin(u*3*Math.PI)),8+Math.floor(18*t)%4,.62,false);
 else cat(121,150,m==='fixed'?17+Math.floor(7*t)%4:5,.62,false);
 g.restore();
 if(m==='fixed')bubble('くんくん',215,95);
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
