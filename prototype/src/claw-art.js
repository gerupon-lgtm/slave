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
function clawPalm(a,b,cutToes){
 const front=a.paw<2,side=a.paw===0?1:-1;
 const first=clawStarts[a.paw],end=clawStarts[a.paw+1];
 // Draw the outline as one continuous paw, from wrist to fingertips.
 for(const edge of [true,false]){
  const inset=edge?0:2,c=edge?ink:b.socks;
  limbLayer(180,366,180,284,60-inset,c);
  oval(180,front?263:273,97-inset,(front?56:64)-inset,c,c);
  for(let i=first;i<end;i++){
   const {x,y}=toeSpot(i);
   limbLayer(x,y,x+(x<180?15:-15),y+(i-first===4?-12:25),25-inset,c);
  }
 }
 const y=front?274:285;
 for(const edge of [true,false]){
  const c=edge?'#a14c59':b.pad,w=edge?0:2;
  oval(180,y-7,25-w,22-w,c,c);
  for(const d of [-1,1])oval(180+23*d,y+6,22-w,18-w,c,c);
  oval(180,y+10,22-w,15-w,c,c);
 }
 // The carpal pad is on the wrist, with no claw or touch target.
 if(front)oval(180-17*side,342,16,12,b.belly,'#ba7d70');
 for(let i=first;i<end;i++){
  const q=toeSpot(i),selected=i===a.toe,cut=cutToes.includes(i);
  g.save();g.translate(q.x,q.y);g.rotate(q.angle);
  if(selected&&!cut){
   shape([-8,-13,-6,-37,6,-54,8,-15],vellum,ink);
   shape([-7,-24,-2,-34,4,-23],'#ec9592',null);
   oval(0,0,21,23,gold);
  }
  oval(0,0,15,18,cut?teal:b.toePad,cut?ink:'#a14c59');
  g.restore();
  if(cut)shape([q.x-7,q.y-1,q.x-2,q.y+5,q.x+8,q.y-7],null,cream,4);
 }
}
function clawTool(x,y,shut,flying=false){
 g.save();g.translate(x,y);
 const handle=flying?-.71:y>260?.29:1.34;
 g.rotate((x>180?1:-1)*handle);
 for(const sign of [-1,1]){
  g.save();g.rotate(sign*(.09+.23*(1-shut)));
  limb(0,-16,0,-54,5,'#82bbcf');
  oval(0,-55,10,15,teal);oval(0,-56,5,9,midnight);
  limb(0,-16,sign*10,1,5,'#d2e3ee');
  limb(sign*10,1,sign*5,4,3,'#effcff');
  g.restore();
 }
 oval(0,-16,5,5,gold);g.restore();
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
 shape([45,60,76,49,94,62,110,74,72,77,46,76],b.bib,null);
 for(let i=0;i<3;i++){
  const x=97+i*10,y=[35,33,33][i];
  shape([x,y,x+5,y,x+6,y+7,x+4,y+12,x+1,y+7],b.stripe,null);
 }
 shape([130,48,124,46,117,46,110,49,105,54,103,60,104,66,107,69],null,ink,1.5);
 for(let i=0;i<2;i++)shape([143,51+i*6,131,54+i*6,144,55+i*6],b.stripe,null);
 // Both forelegs point forward. The far paw peeks out from behind the bib.
 limb(54,62,40,73,8,b.shade);
 oval(38,74,9,6,b.socks);
 if(!angry){
  shape([80,56,86,59,90,64,89,71,83,76,67,79,62,69,73,63],b.fur,null);
  shape([86,59,90,64,89,71,83,76,67,79],null,ink,1.5);
  shape([82,56,83,66,87,61],b.stripe,null);
  oval(64,74,10,7,b.socks);
 }
 for(const x of angry?[38]:[38,64])for(const dx of [-4,0])r(x+dx,75,1,4,b.toes);
 // The tail wraps around the tucked feet. The tip lifts as the cat gets restless.
 const tail=[146,53,149,59,148,64,145,69,138,72,129,74,116,75,105,75+wave*.13,97,74+wave*.32];
 shape(tail,null,ink,14);shape(tail,null,b.fur,11);
 shape(tail.slice(-4),null,b.stripe,11);
 for(const x of [117,130])shape([x-1,71,x,78],null,b.stripe,3);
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
  const f=smooth(t,.18,.51)-smooth(t,.54,.87);
  limb(163,146,88+134*f,179+51*f,17);
  oval(88+134*f,179+51*f,22,17,b.socks);
  if(f>.2)for(let i=0;i<3;i++)shape([180,182+i*10,256,219+i*10],null,cream,3);
  g.restore();clawTool(185+235*t,211-340*t+420*t*t,0,true);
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
 const a=v.clip,t=a.t,m=a.phase,run=m==='dash',rage=m==='shred';
 const result=m==='bill'||m==='fixed';
 const u=run?smooth(t,0,1):1,z=result?2.12:1+1.62*u;
 g.save();g.scale(z,z);g.translate(0,result?-46:-u*30);
 if(rage)g.translate(0,Math.sin(t*52)*.8);
 drawRoomInterior(v);
 if(run){
  cat(240-187*u,244-112*u-40*Math.abs(Math.sin(u*3*Math.PI)),8+Math.floor(18*t)%4,.62,false);
 }else if(rage||m==='sofa'){
  const pace=rage?2.45:1,clock=t*pace;
  const damage=rage?Math.min(18,(v.house.tears||0)+Math.floor(clawDamage(v)*t/3.8)):0;
  if(damage)sofaTears(damage);
  scratchPose(clock%scratchCycle,1,!rage&&clock%scratchCycle>1.25);
  if(rage){
   for(let i=0;i<18;i++){
    const d=(t*1.7+i*.31)%1;
    if(t<i*.065)continue;
    const x=26+i%3*8+d*(i%2?58:-25),y=86-28*Math.sin(d*Math.PI)+d*48;
    if(i<clawDamage(v))oval(x,y,2+i%3,2,cream,'#f7c97e');
    else r(x,y,2,1,gold);
   }
  }
 }else{
  cat(121,150,m==='fixed'?17+Math.floor(7*t)%4:5,.62,false);
 }
 g.restore();
 if(rage)bubble('バリバリバリッ！',198,75);
 else if(m==='fixed')bubble('くんくん',215,95);
 else if(m==='sofa')bubble('バリバリ…',208,75);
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
