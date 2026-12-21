const guestSpots=[{x:55,y:83},{x:171,y:84},{x:53,y:312}];
function guestSprite(i,x,y,pose,t,home,turn=0){
 const local=homeIds.indexOf(home);
 const coat=['#53b9ae','#de6754','#9471bc','#f5efdc','#a94268',['#53a26c','#d2af78','#dd7043','#776297','#604d85','#508769'][local],'#40577b','#fbf9e6','#914486','#2d9776','#288580','#405472'][i];
 const hair=['#512e39','#b95937','#57394b','#3b2c35','#512748',local===3?'#cdc9c8':'#62463c','#312838','#c2c0cc','#843d4a','#362c42','#613532','#543642'][i];
 const skin='#ffbf87',w=i===3?24:i===8?22:18;
 shadow(x,y,24,6);g.save();g.translate(Math.round(x),Math.round(y));
 if(i===10){block(13,-72,37,49,'#247667');r(17,-60,29,4,cream);r(24,-47,14,3,gold)}
 for(const d of [-1,1]){
  block(d*9-6,-30,13,30,i===7?cream:'#47405f');
  block(d*9-10,-9,17,10,i===5&&local===0?gold:'#623746');
 }
 if([2,4,8].includes(i))block(-19,-96,43,53,hair);
 block(-w,-62,w*2,42,coat);
 if([4,8].includes(i))shape([-14,-46,14,-46,24,-17,-24,-17],coat);
 r(-w+2,-32,2*w-4,4,i===3?ink:i===9?cream:gold);
 shape([-10,-61,7,-61,-3,-47],cream);
 if(i===6||i===7)r(-6,-53,5,23,i===6?red:aqua);
 if(i===4)block(8,-38,22,21,[gold,cream,aqua,red][turn]);
 block(-23,-91,42,34,skin);
 block(-23,-101,44,20,hair);r(7,-88,12,18,hair);
 for(let j=0;j<3;j++)r(-20+j*8,-84,6,4-j,hair);
 if(i===7)for(let j=0;j<6;j++)shape([-26+j*8,-96,-29+j*8,-111+j%2*6,-15+j*8,-99],hair);
 if(i>=9||i===5&&local===5){
  block(-25,-106,47,22,i===9?cream:i===10?ink:coat);
  block(-34,-91,54,8,i===9?aqua:i===10?gold:coat);
 }
 if(i===8){block(-25,-104,47,14,hair);block(7,-96,11,11,gold);block(-17,-59,24,7,cream)}
 if(i===4)block(10,-84,10,10,red);
 for(const u of [-16,-2]){
  if(i===6||i===7)block(u-6,-80,14,13,'#dff8f7');
  r(u-2,-76,4,t%3.7<.14?2:6,ink);
 }
 r(-14,-66,9,3,red);
 if(i===3)r(-17,-69,15,3,hair);
 const up=pose==='up',hold=pose==='hold';
 for(const d of [-1,1]){
  if(hold&&d===1)continue;
  const dx=up?32*d:hold?-36:d*(w+3),dy=up?-76:hold?-37:-27;
  limb(d*(w-4),-50,dx,dy,7,coat);block(dx-6,dy-5,12,12,skin);
 }
 g.restore();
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
  packedBox(0,0,m!=='delivered');
  if(m==='delivered'){
   block(53,-12,12,37,'#bf6940');block(46,-32,26,26,aqua);
   for(let j=0;j<3;j++)r(51+j*6,-28,3,16,cream);
   block(16,29,90,25,ink);printLabel('猫用のブラシ',61,42,13,cream,82);
  }
 }else if(i===10)guestBag(0,0,cream,m==='delivered');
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
  g.save();g.translate(ox,oy);g.scale(1.24,1.24);g.translate(-ox,-oy);
  human({...v,p:{x:ox,y:oy},cat:{x:255,y:220},target:null});g.restore();
 }
 if(!a.absent&&m!=='name')guestSprite(i,x,y,holding?'hold':(close&&type===4||meet&&type===1||i===4&&after)?'up':'',t,home,a.variant);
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
  const cx=m==='photo'&&!a.rare?190:holding?x-34:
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
  if(delivered&&a.rare&&i===9)limb(cx+12,cy-15,211,151,4);
  if(delivered&&a.rare&&i===10)block(155,144,58,35,'#247667');
  if(box&&a.rare){noticeBox(135,61,144,127,cream,ink,.04);printLabel('配達完了',207,75,14,ink,115)}
  if(box)block(177,141,62,28,'#ed9951');
  if(after&&i===4){
   const rollY=168+wave*18;
   limb(228,186,223,rollY,5,'#ffbf87');block(209,rollY-7,29,15,cream);
  }
  if(holding){limb(x+11,y-46,x-25,pyCat-3,7,'#ffbf87');block(x-34,pyCat-10,15,13,'#ffbf87')}
  if(m==='photo'&&!a.rare)bubble('あら！',236,102);
  if(meet&&type===2)bubble('にゃあ？',239,96);
  if(meet&&type===1)bubble('しゃーっ！',117,187);
  if(teacher&&p.count>1){block(176,199,16,10,gold);if(p.count>2)limb(182,199,215,185,3,cream)}
  if(meet&&type===0||teacher)limb(x-18,y-33,x-38,y-14,6,'#ffbf87');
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
 block(10,10,213,34,midnight);printLabel(guestName(v,i)+'　'+p.count+'回目',116,27,15,cream,194);
 g.restore();
}
