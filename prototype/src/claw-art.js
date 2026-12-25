function toeSpot(i){
 const p=clawPaw(i),d=i-(clawStarts[p]+clawStarts[p+1]-1)/2;
 return {x:180+d*51,y:205+Math.round(9*d*d)};
}
function clawTool(x,y,shut){
 g.save();g.translate(x,y);g.rotate(x>180?-.71:.71);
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
 const wave=Math.sin(u*(alert?13:2))*(alert?30:9);
 g.save();
 if(angry){
  const jump=Math.sin(Math.PI*pop);
  g.translate(130,116-30*jump);g.scale(1+.43*pop,1+.43*pop);g.translate(-130,-116);
 }
 const tail=[278,133,302,129,319,116,327,101+wave*.18,329-wave*.12,85+wave*.42,324-wave*.4,73+wave*.63];
 shape(tail,null,ink,20);shape(tail,null,b.fur,16);
 shape(tail.slice(-4),null,b.stripe,16);
 // The flank overlaps the tucked hind leg. Keep the belly above the close-up.
 oval(211,117,97,47,b.fur);
 oval(184,135,59,26,b.bib,b.bib);
 oval(263,121,39,37,b.fur,b.fur);
 for(let i=0;i<3;i++)shape([228+i*15,72+i*3,229+i*15,83+i*4,224+i*15,92+i*4,222+i*15,81+i*4,222+i*15,72+i*3],b.stripe,null);
 shape([263,106,253,106,245,109,239,115,237,123,238,130,241,135,222,139,221,156,251,156,262,153,272,147,279,138],b.fur,null);
 shape([263,106,253,106,245,109,239,115,237,123,238,130,241,135,222,139],null,ink,2);
 shape([222,156,251,156,262,153,272,147,279,138],null,ink,2);
 oval(220,148,15,10,b.socks);
 if(!angry){
  limb(144,128,166,150,13);oval(145,125,15,12,b.fur,b.fur);
  oval(174,153,15,10,b.socks);
 }
 for(const x of angry?[220]:[174,220])for(const dx of [-6,0])r(x+dx,155-(x===220?5:0),2,6,b.toes);
 g.save();g.translate(106+(angry?Math.sin(t*48)*5:0),110+2*Math.sin(u*3)-11*pop);g.scale(2.2,2.2);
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
  g.restore();clawTool(185+235*t,211-340*t+420*t*t,0);
  bubble('シャーッ！',238,63);return;
 }
 g.restore();
 if(m==='done'){bubble('すぅ…',232,64);return}
 // One close view per paw. The pink pads are also the hit targets.
 r(0,168,360,192,midnight);r(0,171,360,189,'#256269');
 for(let x=0;x<360;x+=16)r(x,177,9,2,'#519093');
 for(let y=182;y<360;y+=16)r(0,y,360,1,'#27696e');
 limb(180,372,180,283,62);
 oval(180,279,106,63,b.socks);
 oval(180,291,48,27,b.pad,'#a14c59');
 for(const d of [-1,1])oval(180+d*21,275,23,18,b.pad,b.pad);
 for(let i=clawStarts[a.paw];i<clawStarts[a.paw+1];i++){
  const {x,y}=toeSpot(i),selected=i===a.toe,cut=v.nails.cut.includes(i);
  if(selected&&!cut){
   shape([x-8,y-13,x-6,y-37,x+6,y-54,x+8,y-15],vellum,ink);
   shape([x-7,y-24,x-2,y-34,x+4,y-23],'#ec9592',null);
  }
  oval(x,y,24,26,selected&&!cut?gold:b.socks);
  oval(x,y+2,14,16,cut?teal:b.toePad,cut?ink:'#a14c59');
  if(cut)shape([x-7,y+1,x-2,y+6,x+8,y-5],null,cream,4);
 }
 if(a.toe>=0){
  const {x,y}=toeSpot(a.toe);
  if(m==='pause'){
   if(t<.48){
    r(x+45*t,y-55-26*Math.sin(t*6),6,5,cream);bubble('パチン！',180,143);
   }else bubble('……',201,76);
  }else clawTool(x,y-42,m==='snap'?smooth(t,0,.3):0);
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
  scratchPose(clock%scratchCycle,1,!rage&&t%3>2);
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
