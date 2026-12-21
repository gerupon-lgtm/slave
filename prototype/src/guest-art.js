const guestSpots=[{x:55,y:83},{x:171,y:84},{x:53,y:312}];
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
function visitorSleeve(col,x,y,side,dx,dy){
 const cloth=['#fff4de','#ce3656','#414472','#fcf9ea','#a34c9b','#21956c','#304366','#445e96',
  '#299775','#efa148','#e75142','#7467a6','#8e6bdb','#368a79'];
 const color=cloth[col]||['#39bca5','#f35b40','#a285de'][(col-19)%3];
 const skin=[0,5,8,13].includes(col)?'#eea36b':col===1?'#ffcf9e':'#ffc38a';
 const sx=x+side*12,sy=y-36;
 limb(sx,sy,dx,dy,6,color);block(dx-5,dy-4,10,10,skin);
}
function guestSprite(v,x,y,pose){
 const {i,variant,t}=v.visit;
 let col=guestColumn(v,i,variant);
 if(pose&&i===4)col=1;
 shadow(x,y,21,5);
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(1.25,1.25);
 g.drawImage(peopleSheet,col*80,pose?80:t%3.7>3.56?160:0,80,80,-40,-76,80,80);
 g.restore();
 if(!pose)return;
 if(i===4){
  // Put down the same bag while opening both arms.
  const bx=x+36,by=y-13;
  block(bx+6,by-5,11,7,gold);
  g.drawImage(peopleSheet,guestColumn(v,i,variant)*80+38,57,22,12,bx,by,26,15);
 }
 if(pose==='hold'){
  visitorSleeve(col,x,y,-1,x-41,y-27);
  return; // Near arm goes in front of the cat.
 }
 for(const d of [-1,1]){
  const up=pose==='up',reach=pose==='reach'&&d===-1;
  visitorSleeve(col,x,y,d,x+d*(up?35:reach?38:19),y-(up?52:reach?16:17));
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
 const y=a.door?265:294;
 g.save();g.translate(180,y);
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
function guestProp(a,x,y){
 const {i,t,phase:m,variant:k}=a;
 g.save();g.translate(x,y);
 if(i===4){
  g.translate(0,10*Math.sin(t*7));r(0,-36,5,38,ink);block(-18,-7,39,19,cream);r(-12,5,22,2,'#cc9789');
 }else if(i===7){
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
  packedBox(0,0,m!=='delivered');if(m==='delivery')courierMark(i,-26,-8,true);
  if(m==='delivered'){
   block(53,-12,12,37,'#bf6940');block(46,-32,26,26,aqua);
   for(let j=0;j<3;j++)r(51+j*6,-28,3,16,cream);
   block(16,29,90,25,ink);printLabel('猫用のブラシ',61,42,13,cream,82);
  }
 }else if(i===10){guestBag(0,0,cream,m==='delivered');courierMark(i,-8,-16,true)}
 g.restore();
}
function drawGuest(v){
 const a=v.visit,{phase:m,i,t}=a,p=v.guests.people[i],type=p.type,home=homeId(v);
 const hiding=m==='hide',holding=['hold','happy'].includes(m),close=m==='near',meet=m==='meet';
 const entry=a.door||m==='arrive',after=m==='after',teacher=after&&i===6;
 const u=smooth(t,0,1),wave=Math.sin(t*5);
 const x=entry?298:close&&type===2?206:249+(meet&&type===1?-38*u:meet&&type===5?29*u:close&&type===4?22*u:0);
 const y=entry?142:close&&type===2?155:221;
 g.save();g.imageSmoothingEnabled=false;
 roomBase(home);hallway({door:entry?'through':'shut'});sofaAndPillow(v);
 const item=guestItem(v,a);
 if(!teacher){
  const ox=entry?118:77,oy=entry?192:244;
  g.save();g.translate(ox,oy);g.scale(1.25,1.25);g.translate(-ox,-oy);
  human({...v,p:{x:ox,y:oy},cat:{x:255,y:220},look:true,target:null});g.restore();
 }
 // Once the item is on the table or doorstep it is no longer in the visitor's arms.
 const armsUp=(close&&type===4)||(meet&&type===1)||(i===4&&(after||m==='special'));
 const emptyHands=([5,8,11].includes(i)&&m!=='arrive')||
  (m==='delivered'&&(i===9||i===10&&a.rare));
 const pose=holding?'hold':armsUp?'up':teacher||meet&&type===0?'reach':emptyHands?'rest':'';
 if(!a.absent&&m!=='name')guestSprite(v,x,y,pose);
 if(hiding){
  const q=guestSpots[a.spot];
  g.save();g.beginPath();g.rect(q.x-30,q.y-41,60,34);g.clip();
  g.translate(q.x,q.y-14+wave*3);g.scale(.48,.48);face(0,0,false,.06);g.restore();
  if(a.spot===1)block(142,66,58,17,'#aa5b39');
  if(a.spot===0)block(26,62,58,20,'#137978');
  if(a.spot===2)block(21,302,67,18,cream);
  if(a.miss>=0)bubble('…',guestSpots[a.miss].x,guestSpots[a.miss].y-26);
 }else{
  const delivered=m==='delivered',box=delivered&&i===11,meal=delivered&&i===10&&a.trust&&!a.rare;
  const prop=entry?208:190,py=entry?151:i===7?262:235;
  if(m==='delivery'||delivered||i===4&&m==='special'||i===7&&m!=='arrive'||m==='photo')guestProp(a,prop,py);
  const jump=holding?smooth(t,0,.48):0;
  const moving=(['away','near','meet','delivered'].includes(m)||after&&(i===6||i===7))&&t<1;
  const startX=i===7?96:i===6?204:140;
  const meetX=[194,119,186,167,186,121,173,161,169][type];
  const waitingX=a.result==='apart'?meetX:115;
  const cx=m==='photo'&&!a.rare?190:holding?x-41:
   close?waitingX+((type===2?148:x-17)-waitingX)*u:
   m==='watch'||m==='quiet'?waitingX:m==='away'?205-90*u:
   meet?startX+(meetX-startX)*u:
   delivered?meal?194+87*u:box?208:i===9&&!a.rare?245:183:
   entry?a.trust?210:145:teacher?140+64*u:m==='return'?204:after&&i===7?155-59*u:m==='special'&&i===7?155:140;
  const cy=close&&type===2?246-88*u:meet&&i===7?286-40*u:after&&i===7?246+40*u:holding?232-(m==='happy'?45:45*jump):entry?delivered?meal?277:box?151:177:209:close&&type===4?226-37*u:246;
  const emerge=a.found&&(m==='special'||meet&&i<3&&!a.gift);
  const origin=guestSpots[a.spot],px=emerge?origin.x+(cx-origin.x)*u:cx;
  const floorY=item&&item.kind!=='parcel'?Math.min(cy,231):cy;
  const pyCat=emerge?origin.y+(floorY-origin.y)*u:floorY;
  if(!holding&&!box&&!(close&&type===4))shadow(px,pyCat,25,5);
  cat(px,pyCat,moving||emerge&&u<1?8+Math.floor(t*10)%4:close&&type===4?30:holding?19:meet&&type===1&&t>.6&&t<1.3?23:0,.6*lifeSize(v),cx<x&&!['away'].includes(m)&&!(meet&&type===1),ageOf(v));
  if(delivered&&i===9){block(83,149,40,29,'#f4b765');r(99,150,7,9,cream);courierMark(9,88,158,true)}
  if(delivered&&a.rare&&i===9)limb(cx+12,cy-15,211,151,4);
  if(delivered&&a.rare&&i===10){block(155,144,58,35,'#247667');courierMark(i,176,151,true)}
  if(box&&a.rare){noticeBox(135,61,144,127,cream,ink,.04);printLabel('配達完了',207,75,14,ink,115)}
  if(box){block(177,141,62,28,'#ed9951');courierMark(11,200,147,true)}
  if(after&&i===4){
   const rollY=y-26+wave*10;
   r(x+19,rollY,3,24,ink);block(x+7,rollY-5,24,12,cream);
  }
  if(holding)visitorSleeve(i===4?1:guestColumn(v,i,a.variant),x,y,1,x-23,Math.min(y-10,pyCat-4));
  if(m==='photo'&&!a.rare)bubble('あら！',236,102);
  if(meet&&type===2)bubble('にゃあ？',239,96);
  if(meet&&type===1)bubble('しゃーっ！',117,187);
  if(teacher&&p.count>1){block(176,199,16,10,gold);if(p.count>2)limb(182,199,215,185,3,cream)}
  if(teacher)bubble('にゃ〜ん♡',239,95);
  if(after&&i===7)bubble('……メモ。',246,98);
  if(item&&item.kind!=='parcel')guestTable(v,a,item);
  if(a.gift&&i>=3&&i<6&&meet||i<3&&a.gift&&after){
   const hand=type===3||type===5?103:x-25;
   block(hand-8,y-37,16,22,'#ffae5d');r(hand-6,y-33,12,4,cream);
   if(type===0||type===4)block(hand-15,y-22,8,7,gold);
  }
  if(m==='arrive')bubble(a.absent?'ピロン♪':'ピンポーン',150,96);
  if(close&&type===4)bubble('た、助けて…',263,94);
  if(m==='watch')bubble('……',143,180);
 }
 if(i>=9){
  block(10,10,245,36,cream);courierMark(i,14,12);
  g.drawImage(peopleSheet,(16+i-9)*80,112,72,13,51,15,144,26);
  printLabel(p.count+'回目',224,28,13,ink,48);
 }else{
  block(10,10,213,34,midnight);printLabel(guestName(v,i)+'　'+p.count+'回目',116,27,15,cream,194);
 }
 g.restore();
}
