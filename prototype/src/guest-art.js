// The visible clues and hit targets follow the same sill in all six layouts.
function guestSearchSpots(v){
 const w=roomWindow(v);
 return [{x:36,y:44},{x:w.left+24,y:w.sill},{x:72,y:331}];
}
function guestSearchIndex(v,point){
 const distances=guestSearchSpots(v).map(spot=>dist(spot,point));
 const nearest=Math.min(...distances);
 return nearest<56?distances.indexOf(nearest):-1;
}
function guestClue(v,a){
 const wave=Math.sin(a.t*5),{x,y}=guestSearchSpots(v)[a.spot];
 if(a.spot===2){
  // Lift just the folded edge above the moving cat, keeping the woven stripes.
  for(let d=-27;d<=27;d++){
   const rise=Math.round((1-d*d/729)**2*(13+2*wave));
   r(x+d,y-rise,1,rise+2,ink);
   r(x+d,y-rise+2,1,rise+9,'#28ad9c');
   r(x+d,y+7-rise,1,3,'#91dbc2');
   if((x+d-22)%15<2)r(x+d,y-rise+3,1,rise+7,'#91dbc2');
  }
  return;
 }
 g.save();g.beginPath();g.rect(x-24,y-28,48,28);g.clip();
 g.translate(x,y+6+Math.round(wave));g.scale(.66*lifeSize(v),.66*lifeSize(v));
 face(0,0,false,.10*wave);g.restore();
}
function visitorShade(){
 // Frosted panes only. Leave the wooden bars clear.
 g.save();g.beginPath();
 for(const x of [298,320])for(const y of [22,36])g.rect(x,y,18,y===22?10:9);
 g.clip();
 r(298,22,40,24,'#a0d6d4');
 oval(318,32,9,10,'#537785','#537785');
 oval(318,47,17,8,'#547988','#547988');
 r(298,28,40,2,'#dffffd42');r(303,21,3,24,'#e5f6df55');
 g.restore();
}
function guestThreshold(a){
 g.save();g.translate(326,a.i===9?99:96);
 const k=a.i===11?.54:.67;
 g.scale(k,k);shadow(0,13,30,5);guestProp(a,0,0);g.restore();
}
function drawDoorstep(v){
 const b=v.guests;
 if(b.revealed&&v.house.door!=='shut')guestThreshold({i:b.leftAtDoor,phase:'delivery',t:0});
 if(!b.gone)return;
 // Everyone leaves the same trail. A parcel stays invisible behind the door.
 const elapsed=4-b.gone;
 for(let step=0;step<4;step++){
  const t=elapsed-step*.36;
  if(t<0||t>1.1)continue;
  const x=310+step*9,y=109-step*11+(step%2)*6;
  g.save();g.translate(x,y);g.rotate(.55);g.globalAlpha=1-smooth(t,.44,1.1);
  block(-4,-6,9,10,cream);block(-4,4,9,6,gold);
  g.restore();
 }
}
function guestRoom(v,open,ownerX,ownerY){
 drawRoomInterior({...v,house:{...v.house,door:open?'through':'shut'}});
 if(ownerX)human({...v,p:{x:ownerX,y:ownerY},cat:{x:260,y:214},look:true});
}
function guestSearchCat(v,a,progress,fromX,fromY,returning=false){
 const {x,y}=guestSearchSpots(v)[a.spot],bed=a.spot===2;
 if(progress>=.992){guestClue(v,a);return}
 // Run across the floor first. The last part of the hop is behind the
 // sill or backrest. Trace that same path out when the player finds the cat.
 const approach=smooth(progress,0,.82),turn=smooth(progress,.32,.91);
 const hop=smooth(progress,.45,.98);
 const cx=fromX+(x-fromX)*approach;
 const cy=bed?fromY+(y-19-fromY)*turn+81*smooth(progress,.81,1):
  fromY+(120-fromY)*turn+(y-72)*hop-62*Math.sin(Math.PI*hop);
 g.save();
 if(progress>.72){
  g.beginPath();g.rect(0,0,360,y);g.clip();
 }
 cat(cx,cy,8+Math.floor(a.t*10)%4,.54*lifeSize(v),returning,ageOf(v));
 g.restore();
 if(bed&&progress>.7)guestClue(v,a);
}
// The three friends have two appearances each. A move only replaces the neighbor.
function guestColumn(v,i,variant){
 if(i<3)return (guestFemale(v,i)?[22,23,21]:[19,20,24])[i];
 if(i===4&&variant)return 15+variant;
 if(i===5)return 8+homeIds.indexOf(homeId(v));
 return [0,1,null,2,3,4,5,6,7][i-3];
}
function courierMark(i,x,y,small=false){
 const n=small?16:32;
 g.drawImage(peopleSheet,(16+i-9)*80+(small?32:0),80,n,n,x,y,n,n);
}
// The same 152 × 32 mark and lettering on the order button, phone and receipt.
function nyamazonLogo(ctx,x,y){
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.drawImage(peopleSheet,18*80,80,32,32,x,y,32,32);
 ctx.drawImage(peopleSheet,18*80,113,60,11,x+32,y+9,120,22);
 // Mirror two stepped ears above the lettering, clear of the dots on ゾ.
 for(const side of [1,-1]){
  ctx.save();ctx.translate(x+(side===1?58:116),y+1);ctx.scale(side,1);
  ctx.fillStyle='#20294f';
  ctx.fillRect(0,8,6,3);ctx.fillRect(1,5,6,5);ctx.fillRect(2,2,5,8);
  for(let j=0;j<=8;j++)ctx.fillRect(3,j,3+j,1);
  ctx.fillStyle='#ffb03d';
  ctx.fillRect(3,5,5,3);ctx.fillRect(4,3,2,5);
  for(let j=0;j<3;j++)ctx.fillRect(7+j,5+j,1,3-j);
  ctx.restore();
 }
 ctx.restore();
}
// Hold the cat across the torso, with one palm under its chest and one under its hips.
function guestCradle(v,x,y){
 const a=v.visit,lift=a.phase==='happy'?1:smooth(a.t,0,.48);
 return {x:Math.round(x-14+4*lift),y:Math.round(y-2-6*lift),size:lifeSize(v)};
}
function visitorSleeve(col,x,y,side,pose,cradle){
 const cloth=['#fff4de','#ce3656','#414472','#fcf9ea','#a34c9b','#21956c','#304366','#445e96',
  '#299775','#efa148','#e75142','#7467a6','#8e6bdb','#368a79'];
 const color=cloth[col]||['#39bca5','#f35b40','#a285de'][(col-19)%3];
 const skin=[0,5,8,13].includes(col)?'#eea36b':col===1?'#ffcf9e':'#ffc38a';
 // The arm-free row of the atlas has a lower neckline on the six neighbours.
 const sx=x+side*11,sy=y-(col>=8&&col<=13?25:28);
 if(cradle){
  const hx=Math.round(cradle.x+(side<0?-5:8)*cradle.size);
  const hy=Math.round(cradle.y-8*cradle.size);
  const ey=Math.min(y-12,hy+2);
  // The far elbow stays behind the cat. Only its palm comes around the chest.
  if(side<0){
   for(const [radius,c] of [[4,ink],[2,color]]){
    limbLayer(sx,sy,x-10,ey,radius,c);
    limbLayer(x-10,ey,hx,hy,radius,c);
   }
  }
  return ()=>{
   if(side>0){
    // Round the near sleeve in one outline. Tuck the elbow in as the wrist rises.
    const ex=x+13;
    for(const [radius,c] of [[4,ink],[2,color]]){
     limbLayer(sx,sy,ex,ey-4,radius,c);
     limbLayer(ex,ey-4,ex-1,ey-1,radius,c);
     limbLayer(ex-1,ey-1,ex-4,ey,radius,c);
     limbLayer(ex-4,ey,hx,hy,radius,c);
    }
    limbLayer(sx,sy,sx-3,sy,2,color);
   }
   block(hx-4,hy-4,9,8,skin);
   r(hx+2*side-2,hy-5,5,2,ink);
   r(hx+2*side-1,hy-3,3,2,skin);
  };
 }
 const up=pose==='up',reach=pose==='reach'&&side===-1;
 const ex=x+side*(up?20:reach?18:14),ey=sy+(up?1:reach?8:7);
 const hx=x+side*(up||reach?27:15),hy=y-(up?35:reach?14:11);
 for(const [radius,c] of [[4,ink],[2,color]]){
  limbLayer(sx,sy,ex,ey,radius,c);
  limbLayer(ex,ey,hx,hy,radius,c);
 }
 block(hx-4,hy-4,9,8,skin);
}
// Only copy the bag, not the hem and legs behind it. Each strip is
// [left edge, width, height] in the standing pose, from the top down.
const ladyBags=[
 [57,[[42,14,1],[41,16,1],[40,18,7],[41,16,2]]],
 [56,[[43,12,1],[42,14,1],[41,16,1],[40,18,1],[39,20,5],[40,18,1],[41,16,1],[42,14,1],[43,12,1]]],
 [55,[[43,12,2],[42,15,10],[43,13,1],[44,11,1]]],
 [57,[[39,19,1],[38,21,8],[39,19,1]]]
];
function ladyBag(col,variant,x,y){
 const [top,strips]=ladyBags[variant];
 let sy=top,dy=y+1-strips.reduce((sum,strip)=>sum+strip[2],0);
 shadow(x,y,12,3);
 block(x-5,dy-4,10,6,'#ffd04a');
 for(const [left,w,h] of strips){
  g.drawImage(peopleSheet,col*80+left,sy,w,h,x+left-49,dy,w,h);
  sy+=h;dy+=h;
 }
}
function guestSprite(v,x,y,pose){
 const {i,variant,t}=v.visit;
 const col=pose&&i===4?1:guestColumn(v,i,variant);
 const cradle=pose==='hold'&&guestCradle(v,x,y);
 shadow(x,y,17,5);
 // During a hold the near sleeve and both palms pass in front of the cat.
 const arms=pose&&[-1,1].map(d=>visitorSleeve(col,x,y,d,pose,cradle));
 // Same 80px cell and sole baseline as ownerBody, including during entry.
 g.save();g.translate(Math.round(x),Math.round(y));
 const back=i===4&&v.visit.phase==='after';
 if(back)g.scale(-1,1);
 g.drawImage(peopleSheet,col*80,pose?80:t%3.7>3.56?160:0,80,80,-40,-76,80,80);
 if(back){
  // Keep her ribbon and hair silhouette as she turns her back for the lint roller.
  r(-12,-52,10,3,'#39223b');r(-14,-50,28,18,'#39223b');
  r(-10,-32,22,4,'#ce3656');
  for(const h of [-12,-7,4,10])r(h,-46,2,9,'#773753');
 }
 g.restore();
 if(pose&&i===4)ladyBag(guestColumn(v,i,variant),variant,x+34,y);
 if(cradle){
  cat(cradle.x,cradle.y,24,.54*cradle.size,false,ageOf(v));
  // The raised tail passes behind the far cheek.
  g.drawImage(peopleSheet,col*80+32,80,48,48,x-8,y-76,48,48);
  for(const draw of arms)draw();
 }
}
// Keep the wrapping on the left of the same low table when revealing its contents.
function guestBag(x,y,c,open){
 block(x-13,y-45,26,19,c);r(x-9,y-41,18,14,'#fad99a');
 block(x-24,y-33,48,44,c);r(x-20,y-25,40,3,cream);
 if(open){block(x-24,y-35,48,11,'#673448');r(x-19,y-32,38,3,'#392439')}
 else{r(x-3,y-31,6,40,gold);block(x-7,y-29,14,9,cream)}
 r(x-6,y-7,12,8,cream);
 for(const j of [-1,0,1])r(x+j*6-2,y-13+Math.abs(j)*2,4,4,cream);
}
function guestTable(v,a,item){
 const {kind,label,open}=item,k=a.variant;
 const dish=kind==='dish',basket=kind==='basket';
 const y=a.door?265:279;
 g.save();g.translate(180,y);g.scale(.87,.87);
 block(-78,-12,156,37,'#82402e');block(-81,-19,162,36,'#e4a060');
 r(-76,10,152,3,'#b86139');
 if(dish){
  if(!open){
   block(-33,-22,66,28,'#587988');block(-43,-26,86,9,cream);
   block(-37,-33,74,10,'#98ccd0');block(-9,-41,18,10,ink);
  }else{
   block(-49,-15,98,22,cream);r(-43,0,86,3,aqua);
   for(let j=0;j<3;j++){
    const x=-36+j*25;
    if(k===2&&j===0)shape([x,-3,x+13,-27,x+24,-3],'#a58675');
    else{
     block(x,-23,24,22,[gold,'#994832','#eda357','#ffc3a0'][k]);
     r(x+3,-20,18,5,k===1?'#f4a462':cream);
     r(x+4,-10,15,4,['#e3892c','#672f36','#b56234','#de825d'][k]);
    }
   }
  }
  for(let j=-1;j<2;j++)r(j*18,-55+Math.sin(a.t*5+j)*4,3,10,cream);
 }else{
  const color=basket?'#9958aa':kind==='neighbor'?'#329282':'#dc4755';
  guestBag(-43,-6,color,open);
  if(open){
   if(kind==='snack'||basket){
    if(basket){
     if(!a.rare&&k%2===0){block(5,-42,54,25,'#6a96bf');r(8,-37,48,5,cream)}
     block(20,-24,44,30,cream);block(24,-20,36,20,'#9b483b');
     for(let j=0;j<3;j++)r(27+j*10,-16,7,9,j===1?'#92bc53':gold);
    }
    block(-11,-28,29,35,basket?gold:'#ffae5d');block(-13,-32,33,9,cream);
    shape([-7,-12,1,-18,10,-12,1,-6],red,null);r(8,-16,5,9,red);
    if(!basket){
     block(24,-6,39,12,cream);
     for(const j of [0,1,2])block(25+12*j,-15,11,10,'#c77c39');
    }
   }else if(label==='みかん'){
    for(const [x,h] of [[4,-16],[32,-16],[18,-36]]){
     block(x,h,24,21,'#ff912c');r(x+8,h-4,10,6,'#487245');r(x+4,h+5,5,4,cream);
    }
   }else if(label==='焼きたてのパン'){
    for(const x of [4,24,44]){block(x,-29,22,34,'#c47233');r(x+4,-22,14,22,cream)}
   }else if(label==='特売のチラシ'){
    block(1,-32,58,39,cream);printLabel('特売',30,-13,18,red,50);
   }else if(label==='星形の置物'){
    shape([29,-44,36,-27,55,-26,41,-14,46,3,29,-7,12,3,16,-14,3,-26,22,-27],gold);
   }else{
    const pickle=label==='自家製のお漬物',purple=label==='ナス';
    if(pickle)block(0,-12,61,18,cream);
    for(let j=0;j<3;j++){
     const x=6+j*17;
     block(x,pickle?-22:-33,16,pickle?20:37,purple?'#7b5293':pickle?'#c2c961':'#428350');
     r(x+3,pickle?-19:-36,10,6,'#78ae55');
    }
   }
  }
 }
 const text=open?label:dish?'大将の台所':basket?'マダムの手土産':kind==='neighbor'?'ご近所さんから':'手土産の袋';
 const w=Math.max(94,text.length*14+20);
 block(-w/2,18,w,25,ink);printLabel(text,0,31,13,cream,w-10);
 g.restore();
}
function guestRoller(v,x,y){
 const t=v.visit.phase==='after'?v.visit.t:0;
 const approach=smooth(t,0,.52),roll=Math.round(3*Math.sin(Math.max(0,t-.52)*6));
 const ox=Math.round(x-84+26*approach),oy=y-3;
 const hx=ox+21+Math.round(6*approach),hy=oy-14+roll;
 shadow(ox,oy,17,5);
 limb(ox-11,oy-26,ox-13,oy-15,4,shirt.blue);block(ox-17,oy-19,9,9,shirt.skin);
 for(const [w,c] of [[5,ink],[3,shirt.blue]]){
  limbLayer(ox+10,oy-26,ox+16,oy-16,w,c);
  limbLayer(ox+16,oy-16,hx,hy,w,c);
 }
 g.save();g.translate(ox,oy);
 ownerBody(ownerGender(v),Math.round(Math.sin(approach*Math.PI*2)*2),true,false,v.catTime);
 g.restore();
 // The drum reaches the centre of her back, between hair and hem.
 r(hx+3,hy-2,14,5,ink);r(hx+13,hy-7,4,9,ink);r(hx+15,hy-7,8,4,ink);
 r(hx+5,hy,10,1,gold);r(hx+14,hy-5,1,6,cream);r(hx+14,hy-5,7,1,cream);
 block(hx-5,hy-4,10,10,shirt.skin);
 block(hx+21,hy-10,20,10,'#fffdf0');
 r(hx+23,hy-3,16,1,'#cc9789');
}
function guestProp(a,x,y){
 const {i,t,phase:m,variant:k}=a;
 g.save();g.translate(x,y);
 if(i===7){
  const running=m==='after';
  if(k===1&&running)g.translate(-38*smooth(t,0,1.7),0);
  block(-32,-11,64,21,'#627bb6');block(-24,3,14,14,ink);block(11,3,14,14,ink);
  if(k===2){for(let j=-1;j<=1;j++)block(j*17-6,-14,12,9,ink)}
  else if(k===3)packedBox(0,-18);
  else{
   const u=running?Math.sin(t*8)*25:21;
   limb(-10,-10,u,-43,4,gold);limb(u,-43,u-18,-58,4,cream);block(u-25,-65,15,14,red);
  }
 }else if(i===8&&m==='photo'){
  block(-23,-41,46,54,cream);r(-18,-36,36,41,'#92cadd');
  if(a.rare){g.save();g.scale(.35,.35);face(0,-44,false,.1);g.restore()}
  else{block(-10,-31,20,20,'#ffcb90');block(-14,-13,28,15,'#96579b')}
 }else if(i===9){block(-20,-28,40,37,cream);for(let j=0;j<3;j++)r(-14,-20+j*6,25,2,ink);r(6,-3,9,7,red)}
 else if(i===11){
  packedBox(0,0,true);courierMark(i,-26,-8,true);
 }else if(i===10){guestBag(0,0,cream,m==='delivered');courierMark(i,-8,-16,true)}
 g.restore();
}
// Keep the parcel and receipt on the floor. On the way back a real front
// paw lands on the slip and leaves a print as the cat steps off it.
function familyDelivery(v){
 const {t,rare}=v.visit,k=lifeSize(v);
 const across=smooth(t,1.22,2.16),back=smooth(t,2.82,3.35),off=smooth(t,3.45,3.82);
 const sniff=t>.53&&t<1.22||t>2.16&&t<2.82;
 const edge=26+27*k+(sniff?Math.sin(t*17)*2:0);
 const home=rare?236+16*k+20*off:272;
 const cx=(194+edge*(1-2*across))*(1-back)+home*back;
 const cy=202+24*Math.sin(Math.PI*(across-back))+6*back;
 shadow(194,193,30,4);
 block(166,156,56,38,'#f3a55b');r(168,158,52,6,'#ffc674');
 r(168,164,52,2,ink);r(190,158,8,34,'#ffe29c');
 courierMark(9,171,172,true);
 r(201,170,16,11,cream);r(203,172,12,2,ink);r(203,176,8,2,ink);
 shadow(cx,cy,23,4);
 block(219,189,35,27,cream);
 for(let i=0;i<3;i++)r(223,193+i*4,i?7:25,2,'#b2936d');
 if(rare&&t>=3.45)inkPaw(235,203,.34,-.35,false,false);
 const walking=t<3.35||rare&&off>0&&off<1;
 const frame=sniff?17+Math.floor(t*7)%4:walking?8+Math.floor(t*10)%4:0;
 cat(cx,cy,frame,.6*k,across>.8&&back<.9,ageOf(v));
 if(sniff)bubble('くんくん',cx,cy-69);
 if(rare&&t>3.45&&t<4.45)bubble('ぺたり',cx,cy-69);
}
// The delivery snapshot shows the cat on the sealed parcel, before it was opened.
function parcelPhoto(v){
 g.save();g.translate(12,56);
 block(3,4,96,88,'#6b392c66','#6b392c66');block(0,0,96,88,cream);
 r(6,6,84,57,'#95513a');r(6,9,84,38,'#d08146');
 for(const x of [12,68])block(x,10,16,30,'#f1aa58','#ad5e32');
 r(6,47,84,16,'#f6bc76');r(6,47,84,3,'#623135');
 g.save();g.translate(48,50);g.scale(.7,.7);packedBox(0,0,true);courierMark(11,-26,-8,true);g.restore();
 cat(48,34,0,.4*lifeSize(v),false,ageOf(v));
 shape([10,74,14,78,21,70],null,teal,3);
 printLabel('配達完了',56,75,13,ink,62);
 g.restore();
}
function openedParcel(v,x,y){
 const {t,rare}=v.visit,size=lifeSize(v);
 const cross=smooth(t,1.22,2.16),jump=smooth(t,2.9,3.35);
 const sniff=t>.53&&t<1.22||t>2.16&&t<2.9;
 const edge=31+27*size+(sniff?2*Math.sin(17*t):0);
 const cx=x+edge*(1-2*cross)*(1-jump);
 const cy=y+22*(1-jump)+24*Math.sin(Math.PI*cross)-44*Math.sin(Math.PI*jump);
 packedBox(x,y);
 const label=()=>courierMark(11,x-8,y-6,true);
 // A paw can pass behind the front panel only after clearing the rim on the jump.
 const inside=jump>=.5;
 if(!inside){label();shadow(cx,y+22+24*Math.sin(Math.PI*cross),23,4)}
 const frame=jump===1?0:jump?10:sniff?17+Math.floor(t*7)%4:8+Math.floor(t*10)%4;
 cat(cx,cy,frame,.6*size,cross>.8,ageOf(v));
 if(inside){
  block(x-31,y+boxFront,62,28,'#ed9951');label();
 }
 if(sniff)bubble('くんくん',cx,cy-69);
 if(t>=2.16){
  block(x+53,y-12,12,37,'#bf6940');block(x+46,y-32,26,26,aqua);
  for(let j=0;j<3;j++)r(x+51+j*6,y-28,3,16,cream);
  block(x+16,y+29,90,25,ink);printLabel('猫用のブラシ',x+61,y+42,13,cream,82);
 }
 if(rare&&t>=3.35)parcelPhoto(v);
}
function arrivalBell(a){
 const key=a.self&&a.i===2;
 const y=68,x=key?156:103;
 block(x+2,y+3,270-x,36,midnight);
 block(x,y,270-x,36,gold);
 shape([267,y+10,282,y+17,267,y+23],gold,ink,2);
 r(265,y+11,4,11,gold);
 if(!key){
  g.save();g.translate(x+20,y+18);
  if(a.t<1.4)g.rotate(Math.sin(a.t*19)*.32*(1-a.t/1.4));
  r(-2,-12,4,4,ink);r(-6,-9,12,14,ink);r(-8,-6,16,11,ink);
  r(-10,4,20,3,ink);r(-3,8,6,3,ink);r(-5,-5,2,7,cream);
  g.restore();
 }
 printLabel(key?'カチャッ':a.self&&a.i===4?'ピンポン連打！':'ピンポーン！',(x+270)/2+(key?0:15),y+18,19,ink,120);
}
// The three visible greetings all start at the bell pose and end at
// the same spot. The visitor's hands, gift and the next action stay put.
function guestWelcomeCat(v,a,step){
 const {t,greeting}=a;
 let x=260-81*step,y=233+5*step,right=step===0||step===1;
 let frame=step>0&&step<1?8+Math.floor(t*10)%4:0;
 if(greeting==='welcome'){
  const greet=smooth(t,.08,.46),back=smooth(t,.53,1.3);
  x=260+16*greet-97*back;y=233-46*greet+51*back;
  right=back===0||back===1;
  frame=greet>0&&greet<1||back>0&&back<1?8+Math.floor(t*12)%4:0;
 }else if(greeting==='sniff'){
  const back=smooth(t,1,1.34);
  x=260-33*step-48*back;y=233-47*smooth(t,.1,.56)+52*step;
  right=back===0||back===1;
  frame=t>.56&&t<1?17+Math.floor(t*8)%4:t>.1&&back<1?8+Math.floor(t*10)%4:0;
 }else if(greeting==='ignore'){
  const away=smooth(t,.25,.96);
  x=260-81*away;y=233+5*away;
  right=t<.2;
  frame=away>0&&away<1?8+Math.floor(t*10)%4:t>.96?5:0;
 }
 shadow(x,y,23,4);
 cat(x,y,frame,.54*lifeSize(v),right,ageOf(v));
}
// Once the entrance caption gives way to dialogue, keep the reaction in
// the existing band until the first action. No extra timers or saved flags.
function guestBand(v,a,count){
 const hiding=a.phase==='hide',left=hiding?135:10,top=hiding?288:10;
 const name=guestName(v,a.i),turn=count+'回目';
 const initial=!a.entering&&!a.found&&a.miss<0&&(hiding||a.phase===guestIndoor(a));
 const reaction=initial&&{welcome:'お出迎え',sniff:'くんくん',ignore:'ぷいっ',hide:'隠れた！'}[a.greeting];
 // The band stays clear of all three search spots, even with a long nickname.
 const twoLines=!!reaction&&(name.length>5||count>99);
 block(left,top,213,twoLines?54:34,midnight);
 if(twoLines)printLabel(name,left+106,top+16,15,cream,194);
 const title=twoLines?turn:name+'　'+turn,y=top+(twoLines?38:17);
 if(reaction){
  printLabel(title,left+69,y,15,cream,120);
  printLabel(reaction,left+172,y,15,gold,62);
 }else printLabel(title,left+106,y,15,cream,194);
}
function drawGuest(v){
 const a=v.visit,{phase:m,i,t}=a,p=visitPerson(v,a),type=p.type;
 const hiding=m==='hide',holding=['hold','happy'].includes(m),close=m==='near',meet=m==='meet';
 const arriving=m==='arrive',entering=!!a.entering,entry=a.door,after=m==='after',teacher=after&&i===6;
 const u=smooth(t,0,1),step=smooth(t,.34,1.26);
 const roller=i===4&&!entering&&(m==='special'||after),lap=close&&type===4;
 const windowPair=close&&type===2;
 const x=entry?313:windowPair?251-46*u:251+(meet&&type===1?-22*u:meet&&type===5?14*u:close&&type===4?12*u:0);
 const y=entry?137:windowPair?224-64*u:224;
 g.save();g.imageSmoothingEnabled=false;
 const inside=arriving?0:entering?(hiding&&a.spot===1?smooth(t,.77,1.31):step):entry?0:1;
 const ownerX=teacher||roller?0:i===11||i===9?96:entry?136:209-78*inside-(windowPair?35*u:0),ownerY=entry?208:181+31*inside;
 guestRoom(v,!arriving&&(entry||entering&&step<.88),ownerX,ownerY);
 if(arriving){
  if(!a.absent)visitorShade();
  arrivalBell(a);
  shadow(260,233,24,4);cat(260,233,0,.54*lifeSize(v),true,ageOf(v));
  g.restore();return;
 }
 const item=guestItem(v,a);
 // Once the item is on the table or doorstep it is no longer in the visitor's arms.
 const gift=a.gift&&(i<3?after:i<6&&meet),offers=gift&&type!==3&&type!==5;
 const armsUp=lap||(meet&&type===1)||(i===4&&(after||m==='special'));
 const emptyHands=[5,8,11].includes(i)||
  (m==='delivered'&&(i===9||i===10&&a.rare));
 const pose=holding?'hold':armsUp?'up':teacher||offers||meet&&type===0?'reach':emptyHands?'rest':'';
 const spots=guestSearchSpots(v);
 if(entering){
  guestSprite(v,313+(x-313)*step,137+(y-137)*step-3*Math.abs(Math.sin(t*11))*step,'');
  if(hiding)guestSearchCat(v,a,smooth(t,.14,1.19),260,233);
  else guestWelcomeCat(v,a,step);
 }else if(!a.absent&&m!=='name')guestSprite(v,x,y,pose);
 if(hiding&&!entering){
  guestClue(v,a);
  if(a.miss>=0)bubble('…',spots[a.miss].x,spots[a.miss].y-26);
 }else if(i===9&&m==='delivered'&&!a.missed){
  familyDelivery(v);
 }else if(i===11&&m==='delivered'){
  openedParcel(v,218,176);
 }else if(!entering){
  const delivered=m==='delivered',meal=delivered&&i===10&&a.trust&&!a.rare;
  const prop=entry?218:190,py=entry?176:i===7?262:235;
  if(a.absent&&m==='delivery')guestThreshold(a);
  else if(a.missed&&i===9)guestProp(a,240,180);
  else if((m==='delivery'&&i!==9)||delivered||i===7||m==='photo')guestProp(a,prop,py);
  const moving=(['away','near','meet','delivered'].includes(m)||after&&(i===6||i===7))&&t<1;
  const startX=i===7?96:i===6?204:179;
  const meetX=[194,159,186,172,186,163,173,169,174][type];
  const waitingX=a.result==='apart'?meetX:115;
  const cx=m==='photo'&&!a.rare?190:
   close?waitingX+((windowPair?153:lap?x-10:x-17)-waitingX)*u:
   m==='watch'||m==='quiet'?waitingX:m==='away'?205-90*u:
   meet?startX+(meetX-startX)*u:
   delivered?meal?240+30*u:i===9?279:244:
   entry?i===11?276:254:roller?118:teacher?146+58*u:m==='return'?204:after&&i===7?155-59*u:m==='special'&&i===7?155:179;
  const cy=windowPair?246-86*u:meet&&i===7?286-40*u:after&&i===7?246+40*u:entry?delivered?meal?267:210:i===11?198:226:lap?226:246;
  const emerge=a.found&&(m==='special'||meet&&i<3&&!a.gift);
  const pyCat=item&&item.kind!=='parcel'?Math.min(cy,228):cy;
  if(emerge&&u<1)guestSearchCat(v,a,1-u,cx,pyCat,true);
  else if(lap&&!moving){
   // Curl up across the knees, leaving the visitor's expression visible.
   g.save();g.translate(cx-scratchBowl.x,y-9-scratchBowl.y+4);
   bowlPose({phase:'bowlSleep',time:t+.16,right:false},{kind:'nap'},lifeSize(v));
   g.restore();
  }else if(!holding){
   if(!lap)shadow(cx,pyCat,25,5);
   cat(cx,pyCat,moving?8+Math.floor(t*10)%4:meet&&type===1&&t>.6&&t<1.3?23:0,(lap?.54:.6)*lifeSize(v),i!==11&&cx<x&&m!=='away'&&!(meet&&type===1),ageOf(v));
  }
  if(delivered&&!a.missed&&a.rare&&i===10){block(247,180,58,35,'#247667');courierMark(i,268,187,true)}
  if(roller)guestRoller(v,x,y);
  if(m==='photo'&&!a.rare)bubble('あら！',236,102);
  if(meet&&type===2)bubble('にゃあ？',239,96);
  if(meet&&type===1)bubble('しゃーっ！',166,128);
  if(teacher&&p.count>1){block(176,199,16,10,gold);if(p.count>2)limb(182,199,215,185,3,cream)}
  if(teacher)bubble('にゃ〜ん♡',239,95);
  if(after&&i===7)bubble('……メモ。',246,98);
  if(item&&item.kind!=='parcel')guestTable(v,a,item);
  if(gift){
   const hand=offers?x-34:110,top=offers?y-(armsUp?44:30):183;
   block(hand-8,top,16,22,'#ffae5d');r(hand-6,top+4,12,4,cream);
   if(type===0||type===4)block(hand-15,top+15,8,7,gold);
  }
  // Keep the tail above the speaker's whole 80px sprite.
  if(lap)bubble('た、助けて…',x,y-106);
  if(m==='watch')bubble('……',ownerX,ownerY-106);
 }
 if(i>=9){
  block(10,10,245,36,cream);
  if(i===11)nyamazonLogo(g,14,12);
  else{
   courierMark(i,14,12);
   g.drawImage(peopleSheet,(16+i-9)*80,112,72,13,51,15,144,26);
  }
  printLabel(p.count+'回目',224,28,13,ink,48);
 }else guestBand(v,a,p.count);
 g.restore();
}
