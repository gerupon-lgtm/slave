function hallway(h){
 const open=h.door!=='shut';
 r(278,0,82,110,'#ffd891');
 for(let x=283;x<360;x+=12)r(x,0,2,110,'#efad62');
 block(281,5,73,105,'#9b4c35');
 r(285,8,65,3,'#ffbb68');r(287,13,61,93,'#3a3047');
 if(open){
  r(290,15,56,60,'#61506a');r(291,18,13,56,'#776077');
  r(291,74,55,4,'#35283e');
  for(let i=0;i<3;i++)r(291,80+i*9,54,7,['#9a645d','#b37158','#d88956'][i]);
  block(289,13,18,94,'#a4533d');r(293,17,4,85,'#c07450');
  block(299,58,7,9,gold);
 }else{
  block(287,12,62,95,'#cf7443');
  block(293,18,50,32,'#9c503a');r(297,21,42,25,'#ffdb8e');r(298,22,40,23,'#80c7ca');
  r(300,23,12,19,'#bee6da');r(316,20,4,27,'#874636');r(296,32,43,4,'#874636');
  block(294,68,48,31,'#ae533b','#883936');r(297,71,42,24,'#d47c43');
  block(333,54,11,10,gold);r(335,56,4,3,cream);
 }
 r(282,107,72,4,ink);r(284,107,68,2,'#e9a464');
}
function parcelPillow(x,y,width=25){
 oval(x,y+2,width,9,'#288b8b');
 oval(x,y,width,9,'#65cebd');
 r(x-width+4,y+2,2*width-8,2,cream);
 for(const d of [-1,1])r(x+d*(width-6)-1,y-3,3,3,'#288b8b');
}
function sofaAndPillow(v){
 const h=v.house;
 if(!h)return;
 if(h.scuffs)scuffMarks();
 if(h.tears)sofaTears(h.tears);
 if(h.sofaThreads)for(let i=0;i<3;i++)r(62+i*7,69+i%2*2,2,13,cream);
 if(h.sofaPillow)parcelPillow(pillowSeat.x,pillowSeat.y,30);
 else if(floorPillow(h)){
  const u=h.pillowAt===undefined?1:smooth(v.catTime-h.pillowAt,0,.55);
  parcelPillow(boxAt.x,boxAt.y-29-28*u-10*Math.sin(Math.PI*u),20+5*u);
 }
}
function parcel(h,front=false){
 if(h.box==='none')return;
 const x=boxAt.x,y=boxAt.y,k=h.box;
 if(!front){
  shadow(x,y+7,33,6);
  block(x-27,y-32,54,39,'#a55337');
  if(k==='sealed'){
   block(x-28,y-35,56,17,'#ffc679');
   r(x-5,y-33,10,13,'#e28e4a');
   r(x+9,y-31,11,8,cream);
  }else{
   block(x-34,y-34,10,20,'#ffc77a');block(x+24,y-34,10,20,'#ffc77a');
   block(x-27,y-43,54,12,'#f3ac5d');
   r(x-24,y-31,48,15,'#653238');
   if(k==='unpacked'){
    if(h.sofaPillow){block(x-15,y-35,30,14,'#65cebd');r(x-13,y-29,26,2,cream)}
    else{parcelPillow(x,y-29,20);heart(x-10,y-40)}
   }
  }
 }
 block(x-28,y-19,56,28,'#e09751');
 r(x-25,y-16,50,3,'#ffc781');r(x-25,y+2,50,4,'#bf653d');
 if(k==='sealed')r(x-5,y-17,10,13,'#f8bc71');
 else {r(x-23,y-17,46,5,'#f9bb6b');r(x-23,y-12,46,2,'#ad5e39')}
 r(x+9,y-8,13,9,cream);
 for(const i of [11,14,16,19])r(x+i,y-6,1,5,'#703945');
}
function houseCat(s){
 const l=s.life,m=l.phase,t=l.time,c=s.cat,h=s.house;
 if(m==='doorWait'&&h.door==='shut')return askDoor(c,t,s);
 if(m==='slowBlink'||m==='blinkMeow'){
  // Let both blinks read clearly even at kitten scale. A slow dip of the
  // head follows the lids without moving the paws or changing the reply.
  const closed=replyBlink(t,true);
  shadow(c.x,c.y,25,5);
  g.save();g.translate(Math.round(c.x),Math.round(c.y));
  g.scale(l.right?-roomCatScale:roomCatScale,roomCatScale*(1-.065*closed));
  cat(0,0,0,1);
  slowBlinkFace(closed);
  // The closed lid in the atlas is one pixel wide. Keep its curve when
  // the kitten is drawn at less than half of the atlas resolution.
  if(closed>.9)for(const x of [-40,-21])shape([x-4,-44,x-2,-42,x+2,-42,x+4,-44],null,ink,3);
  g.restore();return;
 }
 if(m==='silent'){
  const jaw=smooth(t,.33,.68)-smooth(t,1.17,1.46);
  shadow(c.x,c.y,25,5);
  g.save();g.translate(Math.round(c.x),Math.round(c.y));g.scale(l.right?-roomCatScale:roomCatScale,roomCatScale);
  cat(0,0,0,1);
  silentFace(jaw);
  g.restore();
  if(t>.45&&t<1.7)bubble('……',c.x,c.y-66);
  return;
 }
 const moving=['toDoor','toBox','turnAway','pastBox','inHall'].includes(m);
 const jumping=m==='boxJump'||m==='boxOut';
 let up=jumping?-31*Math.sin(Math.PI*clamp(t/.495,0,1)):0;
 let frame=moving?8+Math.floor(s.catTime*11)%4:jumping?22:m==='inBox'&&t>1?5:0;
 if(m==='inBox')up=-8+Math.sin(t*3);
 if(m==='boxWait'&&t<1.1)frame=17+Math.floor(t*5)%4;
 if(m==='hallClosed'){
  if(t>.45){
   bubble('にゃあ〜！',267,48);
   g.save();g.translate(319+6*Math.sin(t*4),108);g.scale(.61,.61);paw(0,0);g.restore();
  }
  return;
 }
 if(m==='hallAgain'){
  cat(c.x,c.y,t<3.1?0:8+Math.floor(t*12)%4,roomCatScale-.17*(1-smooth(t,3.1,3.55)),false);
  if(t<2.8)bubble('……',263,57);
  return;
 }
 if(m==='inHall'){
  const size=roomCatScale-.17*smooth(t,.03,.52)+.17*smooth(t-hallReturn,.03,.48);
  cat(c.x,c.y,t<.59||t>hallReturn?frame:0,size,t<.59);
  if(t>.65&&t<1.4)bubble('…',274,51);
  return;
 }
 shadow(c.x,c.y,24,4);
 cat(c.x,c.y+up,frame,roomCatScale,l.right);
 if(m==='inBox'||m==='boxJump'&&t>.39||m==='boxOut'&&t<.13){
  parcel(h,true);
  if(m==='inBox'){g.save();g.translate(c.x-8,c.y-19);g.scale(roomCatScale,roomCatScale);paw(-9,0);paw(12,0);g.restore()}
 }
 if(m==='doorWait'&&t>.4)bubble('……',c.x-51,c.y-59);
 if(m==='boxWait'&&t>.36)bubble(t<1.3?'くんくん':'じーっ',c.x,c.y-62);
 if(m==='inBox'&&t<1.45)bubble('すぽっ',c.x+10,c.y-68);
 if(m==='turnAway'||m==='pastBox')bubble('すたすた',c.x,c.y-64);
}
function drawSniff(s){
 const {sniff:a,ticket:k}=s.diary,t=a.t;
 const lean=a.tried?smooth(t,.03,.84)-smooth(t,1.76,2.85):0;
 const retreat=k==='escape',blank=k==='zen';
 const away=retreat?(a.tried?1:smooth(t,.52,1.17)):0;
 const takeoff=retreat&&a.tried?smooth(t,.41,1.15):0;
 const lift=!retreat&&!blank?(a.tried?1:smooth(t,.25,1.1)):0;
 const x=193+away*18+takeoff*300;
 const y=282-45*Math.sin(takeoff*Math.PI);
 const size=1.86+lean*.22;
 shadow(x,284,95,13);
 if(takeoff>0)cat(x,y,takeoff<.8?22:10,size,true);
 else if(retreat&&away>.65)cat(x,y,0,size,true);
 else{
  g.save();g.translate(x,y);g.scale(size,size);
  standingCloseup(-4*lift,-4*lift,lift>.8,.26*lift);
  g.restore();
 }
 // The player's hand comes in under the chin. The blue cuff matches the room.
 sleeve(109+lean*18,245-lift*20+away*36+takeoff*102,2.74,1.57);
 if(a.tried){
  if(retreat&&t>.4)bubble('ひらりっ',260,120);
  if(!retreat&&lean>.2){
   for(let j=0;j<3;j++){
    const f=(t*1.72+j/3)%1;
    r(192-j*16+f*30,192-f*44,3,7,cream);
   }
   bubble('すぅーっ',213,116);
  }
  if(!retreat&&t>1.1)heart(254,141-15*Math.min(2,t-1.1));
 }else if(t>1.1)bubble(retreat?'ぷいっ':blank?'……':'すりっ',165,119);
}
// A mirrored thumb and palm rotate around the cuff.
function cradleHand(x,y,side,tilt){
 g.save();g.translate(x,y);g.scale(side*1.6,1.6);g.scale(-.7625,.7625);g.rotate(tilt);
  shape([-3,-12,8,-14,15,-23,20,-23,21,-20,19,-14,34,-19,39,-17,39,-13,44,-13,46,-10,44,-6,46,-2,42,2,41,6,35,10,23,14,12,14,-3,11],shirt.skin,ink,2.6)
  shape([1,7,15,10,30,9,38,6,32,10,23,13,13,13,1,10],'#ed935e',null)
  for(let j of [0,1,2])shape([24,-7+6*j,37,-11+6*j,41,-12+6*j],null,'#c86b4b',1.5)
 g.restore();
}
// Keep the descending hips, chest and chin on separate clocks.
function slipPose(t){
 const hip=smooth(t,2.12,3),chest=smooth(t,2.55,3.6),head=smooth(t,3.1,3.96);
 const spread=smooth(t,3.33,4.06),run=smooth(t,4.09,4.95);
 const lift=smooth(t,.78,1.63);
 return {hip,chest,head,spread,run,px:228-41*hip+32*chest+21*spread,
  hx:115+9*hip-23*chest-32*spread,
  hy:263-71*lift+5*hip+135*chest+27*spread+24*head};
}
function drawHug(s){
 const {t,result}=s.diary.hug,gender=ownerGender(s),c=catStyle;
 const belly=result==='belly',no=result==='resist',slip=result==='slipOut',duck=result==='duck';
 const reach=smooth(t,.03,.75)*(duck?.51:1),liquid=slipPose(slip?t:0);
 const roll=belly?smooth(t,1.45,2.95):0,shake=no?smooth(t,1.35,1.89)*(1-smooth(t,2.42,3.02)):0
 const lower=no?smooth(t,2.48,3.19):0,leave=no?smooth(t,3.19,3.97):duck?smooth(t,.56,1.41):0
 const lift=duck?0:smooth(t,.78,1.63)*(1-lower),settle=belly?smooth(t,2.15,2.89):result==='cuddle'?smooth(t,1.56,2.15):0
 const {hip:slide,chest:drop,head:land,spread,run:out}=liquid;
 const release=slip?smooth(t,2.12,2.88):0;
 const tilt=shake*Math.sin(t*17),unhand=slip?smooth(t,3.04,3.79):leave
 const emotion=Math.max(shake,slide,leave)
 const track=slip?115*(.94*slide+.06*drop):0
 const lean=(1-lift)*(36+8*reach),sway=1.5*settle*Math.sin(t*4)
 const yo=Math.round(lean+sway+10*drop),y=287-66*lift+5*settle+sway,py=y+(no||belly?9:0)*lift
 g.save();g.imageSmoothingEnabled=false;
 g.translate(0,-track);g.drawImage(home,-112,-22,584,584);
 if(slip){
   for(const d of [-1,1]){block(180+(d<0?-75:2),364,73,152,'#393c62');r(180+(d<0?-70:7),374,60,122,'#474772')}
 }

 const S=shirt
 const neck=140+yo
 g.save();g.translate(180,neck)
 shape([-80,238,-81,56,-76,31,-63,17,-26,8,26,8,63,17,76,31,81,56,80,238],S.blue,ink,5)
 for(let sign of [-1,1]){
  r(sign<0?-77:64,42,13,193,S.shadow)
  shape([sign*66,26,sign*48,20,sign*29,17],null,S.light,7)
 }
 for(let h of [48,110,172])r(-77,h,154,20,S.stripe)
 oval(0,10,38,23,S.shadow)
 oval(0,7,34,21,S.stripe)
 oval(0,2,25,20,S.skin)
 g.restore()
 if(no||duck){
  block(-20,320,400,100,"#366e79");r(0,325,360,2,"#76b8ae");if(duck||lower>.68)shadow(184-385*leave,342,Math.round(duck?96:96*lower),9)
 }
 const hands=[]
 for(const sign of [-1,1]){
  const sx=180+sign*71,sy=neck+44
  const wx=184+12*shake+sign*(62+17*(1-reach)+28*release+17*unhand+7*roll-5*shake),wy=(sign<0?y:py)+31+6*(1-reach)+10*roll+18*release-16*unhand-15*leave+(sign<0?-6:15)*shake
  const ex=180+sign*(105+6*(1-lift)+12*unhand),ey=neck+126+24*(1-reach)+5*lift
  const path=[sx,sy,ex,ey,wx,wy]
  shape(path,null,ink,54);shape(path,null,S.blue,46)
  shape([sx+sign*13,sy+2,ex+sign*13,ey-3],null,S.light,7)
  shape([sx-sign*13,sy+6,ex-sign*13,ey-5],null,S.shadow,8)
  shape([ex,ey,wx,wy],null,ink,51)
  shape([ex,ey,wx,wy],null,S.blue,43)
  shape([ex-6*sign,ey+14,wx,wy+14],null,S.shadow,8)
  const ang=Math.atan2(wy-ey,sign*(ex-wx))
  g.save();g.translate(wx,wy);g.scale(-sign,1);g.rotate(ang);block(-10,-26,18,52,S.blue);r(-5,-24,6,48,S.stripe);g.restore()
  hands.push([wx,wy,sign])
 }
 g.save();g.translate(185,yo+78);g.rotate(.028+.053*settle-.07*emotion);g.scale(4.25,4.25);g.drawImage(ownerHead(gender,false,settle>.5),-24,-16)
 if(settle<=.5)for(const x of [-8,5]){
   r(x-1,3,5,7,S.skin);r(x-1,5,3,4,ink)
 }
 else for(const x of [-10,6]){r(x,8,2,1,'#f39270');r(x+3,8,1,1,'#f39270')}
 if(emotion>.34){
   r(-4,9,10,5,S.skin);r(-1,10,4,2,ink);r(0,10,2,1,'#b94c44')
   for(let x of [-9,4])r(x,1,4,1,ink)
 }
 g.restore()
 if(slip){
  block(-20,358,400,151,'#366e79');r(0,364,360,3,'#76b8ae')
  for(let x=0;x<360;x+=22)r(x,372,13,3,cream)
  if(slide>.7)shadow(179-out*385,439,Math.round(58*slide+54*drop),Math.round(6*slide+5*drop))
 }
 function palms(){
  for(const [wx,wy,sign] of hands)cradleHand(wx,wy,sign,-.30*release+.14*roll);
 }
 // Keep the bib under the chin, on the inside of the near foreleg.
 // Only rolling onto the back brings it round to meet the exposed belly.
 function bib(sx,sy,turn=0){
  const size=1-7*spread/33;
  g.save();g.translate(sx,sy);g.scale(size,size);
  scratchPath([[-29,-10],[-20,-16,-11+24*turn,-11-20*turn,-10+26*turn,-2-14*turn],
   [-8+28*turn,13,3+10*turn,21,4,30-15*turn],[-14,32-16*turn,-29,20,-31,3],[-31,-5,-29,-10]],c.bib,null);
  g.restore();
 }
 if(slide>.56||leave>.02)palms()
 g.save();g.translate(-385*(out+leave),0)
 const run=out+leave,step=Math.sin(36*run)*Math.min(1,run*10)
 if(slip){
 const sy=y+13*slide+135*drop+27*spread+step*4,sx=148+9*slide-23*drop-17*spread
 const hy=py+114*slide+26*drop+25*spread-step*3,hx=liquid.px
 const hx2=liquid.hx,hy2=liquid.hy+step*4
 const f=lift*(1-land)
 const path=[hx+13,hy,hx+35,hy-8+10*f-26*slide,hx+52,hy-29+53*f-60*slide+35*land,
  hx+70,hy-58+111*f-96*slide+101*land,hx+85,hy-62+117*f-114*slide+116*land,
  hx+102,hy-58+103*f+4*Math.sin(t*4)-116*slide+125*land]
 shape(path,null,ink,23);shape(path,null,c.fur,17)
 for(const i of [2,4,6])shape([path[i],path[i+1],(path[i]+path[i+2])*.5,(path[i+1]+path[i+3])*.5],null,c.tailBand,16)
 shape(path.slice(-4),null,c.stripe,16)
 function leg(front,near){
  let x=front?sx:hx,v=front?sy:hy
  const mix=(l,r,w)=>l+(r-l)*w
  let u=x+(front?-1:1)*(near?6:-25)+(front?-10:4)*lift
  let h=v+(near?51:40)+(front?26:16)*lift
  let j=x+(near?0:(front?14:-14)),a=(x+u)*.5,b=v+32
  if(slide){
   let sink=front?drop:slide
   u=mix(u,x+(front?near?-16:-43:near?11:-21)+(front?-15:12)*spread,sink)
   h=Math.min(h+(front?0:17)*slide,near?429:419)
   a=(x+u)*.5;b=(v+h)*.5
  }
  if(run){let dir=(near?1:-1)*(front?1:-1);u+=step*dir*17;h-=Math.max(0,step*dir)*12}
  const line=[j,v+1,a,b,u,h-6]
  const w=front?27:31
  shape(line,null,ink,w);shape(line,null,near?c.fur:c.shade,w-6)
  oval(u-2,h,14,10,c.socks);for(let n of [-6,1])r(u-2+n,h+2,2,6,c.toes)
 }
 leg(false,false);leg(true,false);
 const spine=[]
 function section(u){
  const m=Math.sin(Math.PI*u)
  return [sx+(hx-sx)*u+10*(slide-drop)*Math.sin(2*Math.PI*u),sy+(hy-sy)*u+m*(-4+5*lift-5*spread),33-5*m-6*(slide-drop)*m-7*spread]
 }
 for(let j=0;j<=28;j++)spine.push(section(j/28))
 for(const edge of [true,false]){
  g.fillStyle=edge?ink:c.fur
  for(const [a,b,w] of spine){g.beginPath();g.arc(a,b,w+(edge?3:0),0,Math.PI*2);g.fill()}
 }
 for(let i=0;i<4;i++){
  const [a,b,w]=section(.31+i*.185),l=(1-.73*(slide-drop))
  if(l>.1)shape([a-6*l,b-w,a+6*l,b-w,a+3*l,b-w+9*l,a,b-w+16*l,a-4*l,b-w+9*l],c.stripe,null)
 }
 bib(sx,sy)
 if(slide<=.56&&leave<=.02){g.save();g.translate(385*run,0);palms();g.restore()}
 leg(false,true);leg(true,true)
 scratchOval(sx,sy+1,15,15,c.fur)
 scratchOval(hx,hy+1,17,17,c.fur)
 g.save();g.translate(hx2+18+10*spread,hy2+33-7*spread);g.rotate(-.23*roll-.65*spread)
 oval(0,0,24,6,red);oval(-6,7,7,7,gold);r(-8,6,5,2,ink);g.restore()
 g.save();g.translate(hx2,hy2);g.scale(1.85,1.85);face(0,0,settle>.45||slide>.56&&out<.04,-.09*lift+.1*land);g.restore()
 }else{
 const sin=Math.sin,cos=Math.cos,pi=Math.PI
 const mix=(l,r,w)=>l+(r-l)*w
 const chest=belly?smooth(t,1.46,2.83):0,hip=belly?smooth(t,1.68,3.03):0
 const shoulderAngle=2.12*chest,hipAngle=2.02*hip
 const sx=148+20*shake+3*tilt-2*chest,sy=y-15*shake+9*chest+step*4
 const hx=228+13*shake+8*hip,hy=py+12*shake+5*hip-step*3
 const hx2=sx-33-3*shake-17*chest-8*sin(pi*chest)+5*tilt,hy2=sy-24-5*lift+29*chest-16*shake+2*tilt
 const aHead=-.09*lift-.77*chest+.14*shake+.16*tilt
 const taillift=lift-1.08*shake
 const path=[hx+13,hy,hx+35,hy-8+10*taillift-5*hip,hx+52,hy-29+53*taillift-12*hip,
  hx+70,hy-58+111*taillift-20*hip,hx+85,hy-62+117*taillift-29*hip,
  hx+100,hy-58+103*taillift+4*sin(t*4)-34*hip]
 shape(path,null,ink,23);shape(path,null,c.fur,17)
 for(const i of [2,4,6])shape([path[i],path[i+1],(path[i]+path[i+2])*.5,(path[i+1]+path[i+3])*.5],null,c.tailBand,16)
 shape(path.slice(-4),null,c.stripe,16)
 function foot(x,y,ang,pad,near){
  g.save();g.translate(x,y);g.rotate(ang)
  const rY=Math.round(10+4*pad)
  oval(0,0,14,rY,near?c.socks:c.bib)
  if(pad<1){g.globalAlpha=1-pad;for(let n of [-6,1])r(n,2,2,6,c.toes);g.globalAlpha=1}
  if(pad>0){g.globalAlpha=pad;oval(0,2,5,4,c.pad,c.pad);for(let d of [-6,0,6])oval(d,-5-(d===0?2:0),2,2,c.toePad,c.toePad)}
  g.restore()
 }
 function limbData(front,near){
  const x=front?sx:hx,v=front?sy:hy
  const a=front?shoulderAngle:hipAngle,u=front?chest:hip
  const nearSign=near?1:-1
  const side=front?-1:1
  const raise=sin(a),turn=sin(pi*u)
  let baseX=x+(near?0:(front?14:-14)),baseY=v+1
  let px=x+side*(near?6:-25)+side*(front?10:4)*lift-2
  let py=v+(near?51:40)+(front?26:16)*lift
  let ex=(px+x)/2,ey=v+32,kx,ky
  let angle=0,pad=0
  if(belly){
   const centerY=(h,z)=>v+h*cos(a)-nearSign*z*sin(a)
   baseY=centerY(1,18)
   baseX+=side*3*raise
   const len=py-v
   py=centerY(len-(front?16:8)*u,near?21:24)
   px=mix(px,x+(front?near?11:32:near?18:-6),u)+side*(near?13:4)*turn
   ex=mix(ex,x+(front?near?6:11:near?13:-1),u)+side*9*turn
   ey=centerY(32,near?18:17);if(!near)ey-=11*turn
   if(front&&near){px+=20*turn;ex+=17*turn}
   if(front&&!near){px+=12*turn;ex+=13*turn}
   if(!front){kx=baseX-7+4*turn;ky=centerY(16,17)}
   pad=smooth(a,.52,1.55)
   angle=side*(near?.28:-.28)*raise
  }else if(no||duck){
   const push=duck?0:!front?shake:near?smooth(t,1.31,1.77)*(1-smooth(t,2.51,3.03)):smooth(t,1.47,1.88)*(1-smooth(t,2.37,2.87))
   if(front){
    const brace=near?94:113
    px=mix(px,brace+7*lower,push)-(near?12:0)*sin(pi*push)
    py=mix(py,(near?258:223)+43*lower,push)
    ex=mix(ex,x-16+tilt*2,push);ey=mix(ey,v+(near?29:4),push)
    angle=.58*push
   }else{
    px=mix(px,x+(near?-19:-41)+4*tilt,push)
    py=mix(py,v+(near?60:45)+4*tilt,push)
    kx=baseX-9*push;ky=v+19
    ex=mix(ex,x+(near?1:-21),push);ey=mix(ey,v+40,push)
    angle=.22*push
   }
   if(run){const dir=(near?1:-1)*(front?1:-1);px+=step*dir*17;py-=Math.max(0,step*dir)*12}
  }
  const line=[baseX,baseY]
  if(kx!==undefined)line.push(kx,ky)
  line.push(ex,ey,px,py-5*cos(a))
  const width=front?26:30
  function paint(){
   shape(line,null,ink,width);shape(line,null,near?c.fur:c.shade,width-6)
   if(near)scratchOval(baseX,baseY,width/2+1.5,width/2+1.5,c.fur)
   foot(px,py,angle,pad,near)
  }
  return {paint,px,py,line,front,near,a,angle,pad}
 }
 const legs=[limbData(false,false),limbData(true,false),limbData(false,true),limbData(true,true)]
 const body=(u)=>[mix(sx,hx,u),mix(sy,hy,u)+sin(pi*u)*(-4+5*lift+6*roll),33-4*sin(pi*u)]
 for(const l of legs)if(!l.near)l.paint()
 for(const edge of [true,false]){
  g.fillStyle=edge?ink:c.fur
  for(let j=0;j<=32;j++){
   let [x,y,r]=body(j/32);g.beginPath();g.arc(x,y,r+(edge?3:0),0,2*pi);g.fill()
  }
 }
 for(let i=0;i<4;i++){
  const u=.29+i*.187,[x,y,r]=body(u),a=mix(shoulderAngle,hipAngle,u)
  const z=Math.max(0,1-a/1.08)
  if(z>0)shape([x-6,y-r,x+6,y-r,x+3,y-r+9*z,x-1,y-r+16*z,x-5,y-r+9*z],c.stripe,null)
 }
 // The light belly sweeps from the lower silhouette towards the upper edge.
 const top=[],bottom=[]
 for(let i=0;i<=42;i++){
  const u=i/42,[bx,by,w]=body(u),a=mix(shoulderAngle,hipAngle,u)
  const breadth=(.89+.17*cos(pi*u))*Math.sqrt(1-(2*u-1)**2)
  let x=bx-7+9*u
  top.push(x,by+(w-1)*cos(Math.min(pi,a+breadth)))
  bottom.unshift(x,by+(w-1)*cos(Math.max(0,a-breadth)))
 }
 shape([...top,...bottom],c.bib,null)
 bib(sx,sy,chest)
 if(hip>.33){g.save();g.globalAlpha=smooth(hip,.33,.6);const [x,y,w]=body(.63);oval(x,y+cos(hipAngle)*w,7,4,c.belly,c.belly);r(x-2,y+cos(hipAngle)*w-1,4,2,c.navel);g.restore()}
 if(leave<=.02){g.save();g.translate(385*run,0);palms();g.restore()}
 if(no&&shake>.15){
  const l=legs[1],end=l.line.slice(-2),[tx,ty]=end;
  const p=[mix(tx,l.line[2],smooth(shake,.2,.82)),mix(ty,l.line[3],smooth(shake,.2,.82)),tx,ty]
  shape(p,null,ink,25);shape(p,null,c.shade,19)
  foot(l.px,l.py,l.angle,0,false)
 }
 for(const l of legs)if(l.near)l.paint()
 g.save();g.translate(hx2+22+10*chest,hy2+32-18*chest);g.rotate(-.9*chest)
 oval(0,0,24,6,red);oval(-6,7,7,7,gold);r(-8,6,5,2,ink);g.restore()
 g.save();g.translate(hx2,hy2);g.scale(1.85,1.85);face(0,0,settle>.45,aHead);g.restore()
 if(belly)for(const l of legs){
  if(l.near||l.a<.23)continue
  const [bx,by,ex,ey,tx,ty]=l.line.slice(-6),amount=smooth(l.a,.23,.78)
  const joinX=mix(tx,ex,amount),joinY=mix(ty,ey,amount)
  const p=[joinX,joinY,tx,ty]
  if(amount>0){
   shape(p,null,ink,l.front?26:30);shape(p,null,c.fur,l.front?20:24)
   if(amount>.12){
    const w=Math.round((l.front?10:12)*smooth(amount,.12,.92))
    if(w>0){const startX=l.front?sx+17:hx-11,startY=l.front?sy+9:hy+9;shape([startX,startY,joinX,joinY],null,c.fur,2*w)}
   }
  }
  foot(l.px,l.py,l.angle,l.pad,l.near)
 }
 if(belly)for(const l of legs)if(l.near&&l.a>.33)foot(l.px,l.py,l.angle,l.pad,true)
 }
 if(shake>.5)for(let sign of [-1,1]){const ax=63+12*shake,ay=y-68+sign*10;shape([ax,ay,ax-8,ay+sign*5],null,ink,6);shape([ax,ay,ax-8,ay+sign*5],null,cream,3)}
 g.restore()
 if(settle>.6){g.save();g.translate(271,104-7*settle);g.scale(1.5,1.5);heart(0,0);g.restore()}
 g.restore()
}
// The origin is the tip of the player's nose. Mirror only the profile.
function scentProfile(x,y,side,flinch,gender){
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(side,1);g.rotate(-.13*flinch);
 block(-110,18,52,52,shirt.skin);
 // Step the collar and shoulder in the same four-pixel grid as the face.
 const shoulder=[-168,230,-168,88,-164,88,-164,76,-156,76,-156,68,
  -148,68,-148,60,-132,60,-132,56,-116,56,-116,48,-56,48,-56,56,
  -48,56,-48,64,-40,64,-40,76,-36,76,-36,230];
 shape(shoulder,shirt.blue,ink,4);
 r(-116,50,60,8,shirt.shadow);r(-108,58,44,4,shirt.light);
 r(-52,76,10,154,shirt.shadow);r(-44,80,6,150,shirt.shadow);
 r(-166,90,114,16,shirt.stripe);r(-166,110,114,4,shirt.light);
 r(-52,90,14,16,shirt.light);
 ownerProfile(gender,4);
 g.restore();
}
// The elbow stays by the ribs. The forearm lifts toward the viewer,
// then the toes open above the wrist. The nose follows, never drives the elbow.
function clawPose(px,py,side,lift){
 const u=px-side*16*lift,v=py-36*lift;
 const angle=-side*.36*lift;
 return {u,v,angle,elbowX:px+side*(12-19*lift),elbowY:247+3*lift,
  wristX:u-18*Math.sin(angle),wristY:v+(7+11*lift)*Math.cos(angle)};
}
// The swat has its own wind-up, contact and recovery, independent of the face.
function scentArm(px,py,inward,k,t,nose,react,roll){
 if(k==='claw')return clawPose(px,py,inward,roll);
 const swat=k==='slap',tuck=k==='tuck'?react:0,push=k==='push'?react:0;
 const wind=swat?smooth(t,.66,.94)-smooth(t,.94,scentHit):0;
 const strike=swat?smooth(t,.94,scentHit)-smooth(t,1.12,1.38):0;
 const lift=swat?smooth(t,.73,nose?1.07:.96)-smooth(t,1.17,1.56):0;
 const u=px+inward*(22*tuck-34*push+12*wind+(nose?0:-22)*strike);
 const v=py+27*tuck-9*push-(nose?87:26)*lift+(nose?0:22)*strike;
 const angle=inward*(.52*tuck-.53*push+.28*wind+(nose?-.12:-.85)*strike);
 return {u,v,angle,wristX:u-14*Math.sin(angle),wristY:v+(14-12*tuck)*Math.cos(angle),
  elbowX:px+inward*(12+9*tuck-12*push-9*lift-8*strike),elbowY:247+14*tuck-(nose?29:2)*lift};
}
function scentPaw(tuck,turn){
 const c=catStyle;
 oval(0,0,8,9,c.socks);
 // Roll the pads out of view when the paw folds. Keep a clear white cuff.
 g.save();g.translate(0,-1);g.scale(1,1-.94*tuck-.25*turn);
 if(tuck<.86){
  oval(0,2,2,2,c.pad,c.pad);
  for(const d of [-3,0,3])r(d-1,d?-3:-4,2,2,c.toePad);
 }
 g.restore();
}
// Keep the ears, forehead and collar on the same frame. The closed-eye
// atlas cell shifts the silhouette by a pixel, so borrow only its eyes.
function scentHead(closed){
 face(0,0,false,0);
 if(!closed)return;
 g.save();g.beginPath();
 g.rect(-19,-5,13,11);g.rect(0,-5,13,11);g.clip();
 face(0,0,true,0);
 g.restore();
}
function drawScent(s){
 const {part,result:k,t}=s.scent,c=catStyle;
 const right=part==='right',side=right?-1:1,nose=part==='nose',swat=k==='slap';
 const lean=smooth(t,.05,.85)-smooth(t,1.74,2.57);
 const react=smooth(t,k==='chomp'?.9:.96,scentHit)-smooth(t,swat?1.21:1.52,1.91);
 const hit=['claw','chomp','slap'].includes(k);
 const recoil=hit?smooth(t,scentHit,1.26)-smooth(t,1.48,2.2):0;
 const shove=k==='push'?react*34:swat?recoil*55:0;
 const near=(right?273:159)-side*(swat?20:k==='claw'?0:8);
 const claw=k==='claw';
 const flinch=claw?smooth(t,scentHit,1.28):recoil;
 const hook=k==='claw'?smooth(t,.64,1.04)-smooth(t,1.58,2.02):0;
 g.save();g.translate(scentX-(right?72*lean:0),scentY);
 g.scale(scentScale,scentScale);
 const x=(nose?216-(k==='chomp'?0:swat?33:13):near)-side*(245*(1-lean)/scentScale+shove+12*flinch+(claw?30:0));
 const y=(nose?145:claw?170:239)+22*(1-lean)+5*flinch+2*Math.sin(17*t)*lean;
 const turn=k==='turn'?smooth(t,.84,1.16)-smooth(t,1.52,2.02):0,bite=k==='chomp'?react:0;
 const snuffle=k==='sniffBack'?(smooth(t,.76,1.08)-smooth(t,1.49,1.91))*(1+.12*Math.sin(t*17)):0;
 shadow(222,307,108,13);
 shape([272,273,314,288,333,275,335,253],null,ink,30);
 shape([272,273,314,288,333,275,335,253],null,c.fur,23);
 shape([333,275,335,253],null,c.stripe,22);
 oval(220,235,82,72,c.fur);
 oval(218,230,59,66,c.bib,c.bib);
 for(const d of [-1,1])oval(220+d*56,291,31,17,c.socks);
 // Paint the upper legs behind the chin and the forearms in front.
 const arms=[];
 for(const [key,[px,py]] of Object.entries(scentModel)){
  if(key==='nose')continue;
  const active=key===(right?'right':'left'),inward=key==='left'?1:-1;
  const tuck=active&&k==='tuck'?react:0;
  const roll=active?hook:0;
  const {u,v,angle,wristX,wristY,elbowX,elbowY}=scentArm(px,py,inward,active?k:'',t,nose,react,roll);
  const shoulder=px+inward*20;
  const path=[shoulder,183,px+inward*10,211,elbowX,elbowY];
  shape(path,null,ink,42);shape(path,null,c.fur,36);
  arms.push({u,v,angle,tuck,roll,elbowX,elbowY,wristX,wristY});
 }
 const hx=226+26*turn-14*bite-12*snuffle,hy=125-11*bite+3*snuffle+2*Math.sin(s.catTime*3);
 g.save();g.translate(hx,hy);g.scale(3.26,3.26);
 g.rotate(.16*turn-.1*bite);
 scentHead(bite>.6||k==='pads'&&lean>.8);
 if(bite>.1){
  const h=Math.round(2+3*bite);
  oval(-3,9+h,7,h,ink);
  if(h>=4)r(-6,10+h,7,2,'#ae4450');
  if(bite>.45)for(const d of [-1,1])canine(r,-3+4*d,11,true,d);
 }
 g.restore();
 if(part&&lean>0){
  // Keep the human full size, anchored at the nose in the cat's coordinates.
  g.save();g.translate(x,y);g.scale(1/scentScale,1/scentScale);
  scentProfile(0,0,side,recoil,ownerGender(s));g.restore();
 }
 for(const {u,v,angle,tuck,roll,elbowX,elbowY,wristX,wristY} of arms){
  // The forearm passes in front of the chin as the cat lifts the paw.
  const forearm=[elbowX,elbowY,wristX,wristY];
  shape(forearm,null,ink,39);shape(forearm,null,c.fur,33);
  {
   g.save();g.translate(u,v);g.rotate(angle);
   const size=3.55-.48*roll-.82*tuck;
   g.scale(size,size);
   scentPaw(tuck,Math.abs(angle));
   const extend=react*(1-smooth(t,1.39,1.57));
   if(roll&&extend>0){
    for(const d of [-1,0,1]){
     const root=4*d,tip=root-.85*d,base=d?-6:-7;
     const end=base-(d?4:5.8)*extend;
     shape([root-1.25,base,root-.7,end+1,tip,end,root+1.25,base],cream,ink,.65);
    }
   }
   g.restore();
  }
 }
 if(bite>.65)shape([x-9,y-7,x-2,y-6,x-6,y+1],cream,ink,2);
 if(hit&&t>=scentHit&&t<1.45){
  for(const d of [-1,1])shape([x-30*side,y+d*29,x-39*side,y+d*40,x-31*side,y+d*39,x-37*side,y+d*51],null,gold,5);
 }
 g.restore();
 if(part&&t>.52&&t<1.73)bubble(t<scentHit?'すん…':scentResponses[k][0],96,40);
 if(t>1.58&&t<2.54)heart(right?319:71,101-30*(t-1.58));
}

// The feet stay still while the shoulders rise and the distant paw reaches the knob.
function askDoor(c,t,v){
 if(t>=doorReach.glance){
  shadow(c.x,c.y,24*lifeSize(v),5);
  cat(c.x,c.y,Math.floor((t-doorReach.glance)*4)%8,.54*lifeSize(v),false,ageOf(v));
  return;
 }
 drawDoorPose(v,c.x,c.y,t,t>1.58&&t<2.95);
 if(t>.24&&t<1.19)bubble('にゃあ〜',c.x-64,Math.max(28,c.y-67));
}
