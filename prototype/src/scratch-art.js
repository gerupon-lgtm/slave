// Share the contact clock between the room, the close-up and the brush sound.
// In the preview the extra time is spent looking back, after the fifth pull.
function scratchClock(phase,t){
 if(phase==='shred')return t*2.45;
 if(phase!=='sofa')return t;
 const u=t%2.4;
 return u<1.4?u:u<2.05?1.4:u-.65;
}
function scratchGlance(t){
 const u=t%scratchCycle;
 return smooth(u,1.26,1.4)-smooth(u,1.5,1.66);
}
function scratchMotion(t,lift,turn,waiting,angry){
 const beat=scratchStroke(t),u=t%scratchCycle;
 const pull=smooth(t%scratchBeat,0,scratchBeat);
 const rest=.5*(smooth(u,1.25,1.39)+smooth(u,1.59,scratchCycle));
 const reach=waiting?.5:beat<0?1-rest:beat%2?1-pull:pull;
 const moving=!waiting&&beat>=0;
 const sway=(2*reach-1)*lift;
 const hip=sway*(angry?3.7:2.45);
 const bob=moving?Math.sin(pull*Math.PI)*lift:0;
 // Model coordinates: the feet meet the rug at y=74. The raised paws
 // straddle the cheeks, with a bent elbow below each white sock.
 const paws=[-1,1].map(side=>{
  const drop=side<0?1-reach:reach;
  return {side,x:side*(12.7+drop*.9)-turn*1.1,
   y:70-(35.7-drop*(angry?7.6:6))*lift,
   scratch:moving&&side===(beat%2?-1:1)?pull:0};
 });
 return {paws,hip,sway,bob,lift,turn,angry,t,shoulder:-turn*2.8+sway*.8,top:38+14*(1-lift)+.8*bob};
}
// Redraw the outer path after clipping. Restoring the Canvas state does
// not restore its current path (the last stripe or whisker).
function scratchSilhouette(points,fill,details,edge=points,width){
 scratchPath(points,fill,null);
 g.save();g.clip();details();g.restore();
 scratchPath(edge,null,ink,width);
}
// Short path commands are line, quadratic and cubic segments respectively.
function scratchPath(points,fill,stroke=ink,width=1.1){
 g.beginPath();g.moveTo(...points[0]);
 for(let i=1;i<points.length;i++){
  const p=points[i];
  if(p.length===2)g.lineTo(...p);
  else if(p.length===4)g.quadraticCurveTo(...p);
  else g.bezierCurveTo(...p);
 }
 if(fill){g.closePath();g.fillStyle=fill;g.fill()}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
function scratchOval(x,y,rx,ry,color,edge=null,width=1){
 g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);
 g.fillStyle=color;g.fill();
 if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke()}
}
function scratchHeel(side,hip){
 const b=catStyle;
 g.save();g.scale(side,1);
 // The heel follows the haunch, the toe tips stay on the floor.
 const ankle=9+hip*side*.55;
 scratchSilhouette([[ankle-4,62],[ankle+4,62],[ankle+5,69,14.5,70,13.7,72.4],
  [13.1,74.6,7,74.5,6.5,72.4],[6,70,ankle-3,68,ankle-4,62]],b.fur,()=>{
  scratchPath([[5,71],[8,72,11,71,12,68],[16,70],[16,75],[5,75]],b.socks,null);
 });
 g.restore();
}
function scratchArm(p,m){
 const b=catStyle,d=p.side,x=p.x*d,root=m.shoulder*d,y=p.y;
 g.save();g.scale(d,1);
 const elbow=root+10,ey=m.top+10;
 scratchSilhouette([[root+6,m.top+4],[elbow+1,ey-2,x-3,y+4,x-3,y],
  [x-3,y-4,x+2.4,y-5,x+3,y-1],[x+3.7,y+1,x+2,y+2,x+2.3,y+4],
  [x+2,ey+2,elbow+2,ey+4,root+6,ey]],b.fur,()=>{
  scratchPath([[x-4,y+3],[x-2,y+1,x+2,y+1,x+4,y+3],[x+5,y-5],[x-4,y-6]],b.socks,null);
  for(const i of [0,1.8])scratchPath([[x+i-.7,y-4],[x+i-.3,y-2.5,x+i-1.3,y-1.4]],null,b.toes,.44);
 });
 g.restore();
}
function scratchBody(m){
 const b=catStyle,h=m.hip,s=m.shoulder,y=m.top;
 // The back joins the haunches without a seam at the waist.
 const back=[[s+7.6,y+3],[s+10,y+5,h+10,49,h+11,53],
  [h+17,60,h+15,71,h,71],[h-15,71,h-17,60,h-11,53],
  [h-10,49,s-10,y+5,s-7.6,y+3]];
 const top=[s-4,y-2,s+4,y-2,s+7.6,y+3];
 scratchSilhouette([...back,top],b.fur,()=>{
  scratchPath([[h-16,57],[h-10,71,h+10,71,h+16,57],[h+16,74],[h-16,74]],b.shade,null);
  markCat('scratch',m);
 },back);
}
// Use the same centreline for the outline and rings as the tip moves.
function tailCurve(steps,start,first,second,end){
 return Array.from({length:steps+1},(_,i)=>{
  const t=i/steps,v=1-t;
  return [0,1].map(k=>v*v*v*start[k]+3*v*v*t*first[k]+3*v*t*t*second[k]+t*t*t*end[k]);
 });
}
function stripedTail(line,width,furWidth,rings,tipAt){
 const b=catStyle,[x,y]=line[0],tip=line[line.length-1];
 g.save();g.lineJoin='round';g.lineCap='butt';
 // Only the tip has a round cap. Run the fill back into the root so
 // a dark seam can't appear when a camera zoom lands between pixels.
 scratchOval(...tip,width/2,width/2,ink);
 scratchPath(line,null,ink,width);
 scratchPath([[x,y-1],...line],null,b.fur,furWidth);
 for(const i of rings)scratchPath(line.slice(i,i+3),null,b.stripe,furWidth+.1);
 scratchPath(line.slice(tipAt),null,b.stripe,furWidth+.1);
 scratchOval(...tip,furWidth/2,furWidth/2,b.stripe);
 g.restore();
}
function scratchTail(m){
 const b=catStyle,x=m.hip,y=62;
 const flick=Math.sin(2*Math.PI*m.t/scratchCycle);
 const end=29+3*flick,tip=76+2*flick-(m.angry?9:0);
 const line=tailCurve(32,[x,y],[x+3,73],[17,tip+6],[end,tip]);
 if(!m.angry){
  g.save();g.translate(0,1.9);scratchPath(line.slice(9),null,'#48112942',8);g.restore();
 }
 stripedTail(line,9,6.9,[3,9,15,21],27);
 scratchPath([[x-3.8,y+1],[x-4.15,y-5.1,x+3.25,y-6.1,x+3.7,y-1],
  [x+2,y-2.1,x-2.1,y-1.5,x-3.8,y+1]],b.stripe,null);
}
// The same side view is used to look back and to inspect the repair.
// The origin is the tip of the nose. During the turn, the far ear
// passes behind the forehead and the visible cheek widens.
function sofaProfile(blink,turn=1){
 const b=catStyle,q=1-turn,cheek=smooth(turn,.19,.97);
 g.save();g.translate(-9*q,-4*q);
 scratchPath([[12,-24],[13,-36,11,-51,15,-50],[25,-46,31,-37,35,-30]],b.fur,ink,3.4);
 scratchPath([[16,-43],[24,-36],[17,-31]],b.ear,null);
 g.restore();
 const head=[[0,0],[1,-4,6,-6,7,-10],[8,-26,19,-38,37,-39],
  [42,-40,47,-39,50,-38],[57,-47,65,-55,68,-52],
  [71,-48,70,-34,72,-26],[77,-20,82,-14,82,-5],
  [84,14,65,25,43,25],[22,26,2,18,0,4],[0,0]];
 if(turn<1){
  // Split the forehead curve to match the two edges of the rear ear.
  head.splice(2,1,[7.5,-18,10.5,-25,15.625,-30.125],[20.75,-35.25,28,-38.5,37,-39]);
  const rear=[[0,0],[0,-13,2,-17,2,-28],[3,-43,1,-65,8.5,-50],
   [12,-50,23,-39,26,-36],[35,-38,45,-38,50,-36],
   [60,-46,68,-61,71,-46],[74,-39,74,-28,74,-17],[74,-17,74,-17,74,-17],
   [82,6,67,24,41,26],[16,28,0,17,0,0],[0,0]];
  head.forEach((p,i)=>p.forEach((x,j)=>p[j]=x*turn+rear[i][j]*q));
 }
 scratchSilhouette(head,b.fur,()=>{
  if(q){g.save();g.globalAlpha*=cheek}
  scratchPath([[53,-34],[65,-48],[67,-27]],b.shade,null);
  scratchPath([[56,-34],[64,-43],[65,-30]],b.ear,null);
  if(q)g.restore();
  for(const j of [-1,0,1]){
   const x=35+16*j,c=x+q*(3-2*j),y=(j<0?-25:-21)*turn-10*q;
   scratchPath([[c-6,-40],[c+5,-40],[c+4*turn+7*j*q,y],[c-2*turn+7*j*q,y]],b.stripe,null);
  }
  for(const y of [-14,-4]){
   const h=y+5*q;
   scratchPath([[84,h-4],[63,h+1],[84,h+2]],b.stripe,null);
  }
  if(turn<.25)scratchPath([[0,-2],[12-48*turn,0],[0,4]],b.stripe,null);
  if(!cheek)return;
  g.save();g.scale(cheek,1);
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
  g.restore();
 },head,3.6);
}
function scratchHead(m,lookBack=false){
 const b=catStyle,turn=m.turn;
 g.save();g.translate(m.shoulder-1.6*turn,m.top-2.8-turn*.6);
 g.rotate(.034*m.sway-.055*turn);
 if(lookBack){
  g.translate(-10.2-3.3*turn,1.5-1.2*turn);g.scale(.27,.27);
  sofaProfile(false,turn);
  g.restore();return;
 }
 // The near ear travels towards the centre as the cheek comes into view.
 const ear=m.angry?2.8:0;
 const near=8.9-4.6*turn,far=-8.9+1.7*turn;
 const nose=-10.2-2.2*turn;
 scratchSilhouette([[nose,1.5],[nose,-2+turn*3,far-.7,-3,far-.6,-6],
  [far-.4,-10-ear*.2,far-1-ear,-16+ear,far+1,-12+ear],
  [far+2,-12+ear,-4,-9,-3.1,-8.3],[-.8,-8.8,near-7,-8.7,near-5.5,-8.2],
  [near-3,-11+ear,near-.7+ear,-15+ear,near+.2+ear,-11+ear],
  [near+1,-9,near+1,-6,9.7-turn,-3.2],[12,3,8,7.9,1,8.6],
  [-6,9,nose,6,nose,1.5]],b.fur,()=>{
  markCat('scratchHead',turn);
  if(turn>.22)scratchCheek((turn-.22)/.78,m.blink,m.gaze);
 });
 g.restore();
}
function scratchCheek(turn,blink,gaze=0){
 const b=catStyle;
 g.save();g.translate(-12.4+(turn-1)*6,0);
 // The white blaze narrows above the bridge of the nose. Keep its tip
 // visible above the muzzle and to the left of the eye.
 scratchPath([[-2,-3],[2,-4,4,-5.6,6.62,-7.55],
  [5.38,-3.2,4.8,-1,7,2.4],[9,3.4,12,4,15,5.8],[12,11],[-2,10]],b.muzzle,null);
 // Foreshorten the eye during the turn, keeping the pupil inside its rim.
 g.save();g.translate(7.8,-.23);g.scale(.4+.6*turn,1);
 if(blink)scratchPath([[-2,.36],[0,1.7,2,.18]],null,ink,.63);
 else{
  scratchPath([[-2.02,.1],[-2.12,-1.84,-.65,-2.7,1.94,-1.74],
   [2.52,.8,1.48,2.15,.04,2.15],[-1.32,2.15,-1.92,1.1,-2.02,.1]],b.iris,ink,.53);
  scratchOval(.55+gaze,-.05,1.37,1.98,ink);
  scratchOval(.98+gaze,-1.08,.46,.49,'#fff');
 }
 g.restore();
 scratchPath([[-.6,.85],[2.2,1.22],[.6,2.6]],ink,null);
 scratchPath([[.6,2.3],[1.25,3.8,2.6,3.26]],null,ink,.47);
 for(const i of [0,1])scratchPath([[4.3,3+1.17*i],[9.6,3.15+1.3*i]],null,ink,.46);
 g.restore();
}
function scratchPose(t,lift,turn,waiting,angry=false){
 const m=scratchMotion(t,lift,turn,waiting,angry);
 g.save();g.lineJoin='round';g.lineCap='round';
 scratchOval(1,73.1,16,2.4,'#48112955');
 for(const d of [-1,1])scratchHeel(d,m.hip);
 for(const p of m.paws){
  if(p.scratch>0){
   const alpha=g.globalAlpha;g.globalAlpha*=Math.min(1,(1-p.scratch)*5);
   for(const dx of [-2,0,2])scratchPath([[p.x+dx,29],[p.x+dx,p.y-2.5]],null,cream,.42);
   g.globalAlpha=alpha;
  }
  scratchArm(p,m);
 }
 scratchHead(m,turn>0);scratchBody(m);scratchTail(m);
 g.restore();
}
// In the room the cat's own position is the point between its hind toes.
function scratchRoom(t,lift=1,turn=t>scratchCycle?scratchGlance(t):0,waiting=false){
 g.save();g.scale(1.34,1.34);g.translate(0,-74);
 scratchPose(t,lift,turn,waiting);
 g.restore();
}
// Anchor the repair animation to the first tear on the right.
const sofaStitch={x:194,y:147};
// At paw height the vertical front panel fills more of the picture than
// in the overhead room. Leave the upper band clear for the game status.
function scratchBackdrop(v,damage){
 const h=v.house;
 r(0,35,360,325,'#ffcc85');
 for(let y=144;y<360;y+=40){
  r(0,y,360,7,'#da8147');r(0,y+6,360,2,'#a95338');
  r(0,y+8,360,3,'#ffe19a');
  r((y-144)%80?290:324,y+21,19,3,'#eda663');
 }
 // Window and curtain, above the right armrest.
 r(266,35,94,101,'#8eb252');r(310,35,50,46,'#e0ed96');
 r(303,79,29,13,'#b2cd6b');r(319,69,18,22,'#b2cd6b');
 r(268,113,92,22,ink);r(268,116,92,15,'#b6663e');r(268,117,92,4,'#fdaa5e');
 shape([286,33,323,33,328,119,289,119],'#d8395b',ink,4);
 r(308,35,7,81,'#ee6584');r(292,35,7,81,'#a2264c');
 // Rug and low book on the floor.
 block(-7,265,375,140,'#e54a57');
 r(0,273,360,3,'#ffb85b');r(10,273,3,130,'#ffb85b');r(347,273,3,130,'#ffb85b');
 block(42,314,91,40,'#8f283e');block(42,314,91,31,'#ae4750');
 r(51,319,78,19,'#fff0bc');r(55,320,69,11,'#bb7460');r(55,320,69,5,'#844244');
 r(49,343,79,5,'#f46153');
 // Sofa and checked cushion.
 for(const x of [12,246]){block(x,217,30,34,'#754137');r(x+5,224,20,13,'#542a2e')}
 block(-9,15,274,131,'#13858d');
 shape([4,29,104,29,116,104,29,108],'#df3d50',ink,4);
 g.save();g.clip();
 for(const x of [9,40,72,104])shape([x,29,x+20,106],null,'#ffad4e',4);
 for(const y of [55,86])shape([5,y,120,y-7],null,'#ffad4e',4);
 g.restore();
 block(207,97,93,133,'#086474');
 block(207,97,93,66,'#13b0ad');r(220,102,68,4,'#6ce4c8');
 block(-9,100,241,132,'#0a6878');
 r(0,106,228,110,'#148e93');r(0,106,228,5,'#57d7bb');
 r(0,111,228,4,'#19abaa');
 if(h.sofaPillow)parcelPillow(62,94,42);
 if(h.scuffs||h.sofaThreads){
  for(const x of [42,48,53])shape([x,134,x-3,153,x-1,159],null,cream,2);
 }
 for(let i=0;i<damage;i++){
  const right=sofaStitch.x+i*11%27;
  const x=i%2?2*151-right:right;
  const y=sofaStitch.y-12+i*13%39;
  shape([x,y,x-3,y+14,x+1,y+24],null,'#712741',3);
  shape([x-2,y,x-5,y+14,x-1,y+24],null,cream,1.5);
  if(i>=6&&i%3===0)oval(x,y+16,6,4,cream,'#cb975e');
 }
}
function scratchCloseup(v){
 const a=v.clip,rage=a.phase==='shred',clock=scratchClock(a.phase,a.t);
 const damage=Math.min(18,(v.house.tears||0)+(rage?Math.floor(clawDamage(v)*a.t/clawDurations.shred):0));
 scratchBackdrop(v,damage);
 g.save();g.translate(151,9);g.scale(4,4);
 scratchPose(clock,1,rage?0:scratchGlance(clock),false,rage);
 g.restore();
 if(rage){
  for(let i=0;i<18;i++){
   const d=(a.t*1.7+i*.31)%1;
   if(a.t<i*.065)continue;
   const sign=i%2?1:-1,x=151+sign*(55+75*d),y=157-67*Math.sin(d*Math.PI)+d*108;
   if(i<clawDamage(v))oval(x,y,5+i%3,5,cream,'#f7c97e');
   else r(x,y,4,2,gold);
  }
 }
 if(scratchStroke(clock)>=0)bubble(rage?'バリバリバリッ！':'バリバリ…',253,60);
}
