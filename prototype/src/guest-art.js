const guestSpots=[{x:55,y:83},{x:167,y:154},{x:53,y:312}];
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
function guestProp(a,x,y){
 const {i,t,phase:m,variant:k}=a;
 g.save();g.translate(x,y);
 if(i===3){
  block(-35,-7,70,18,cream);
  for(let j=-1;j<=1;j++)block(j*18-9,-15,18,14,[gold,'#985130','#ed9951','#fb9772'][k]);
  for(let j=0;j<3;j++)r(-21+j*18,-30+Math.sin(t*5+j)*5,3,10,cream);
 }else if(i===4){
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
 }else if(i===8&&m==='after'&&(a.rare||k%2)){
  block(-23,-41,46,54,cream);r(-18,-36,36,41,'#92cadd');
  if(a.rare){g.save();g.scale(.35,.35);face(0,-44,false,.1);g.restore()}
  else{block(-10,-31,20,20,'#ffcb90');block(-14,-13,28,15,'#96579b')}
 }else if(i===9){block(-20,-28,40,37,cream);for(let j=0;j<3;j++)r(-14,-20+j*6,25,2,ink);r(6,-3,9,7,red)}
 else if(i===11)packedBox(0,0,m!=='delivered');
 else{
  block(-14,-36,28,20,ink);r(-10,-32,20,14,'#f9c274');
  block(-24,-25,48,36,i===10?cream:'#f57258');r(-3,-23,6,32,gold);r(-22,-12,44,5,gold);
 }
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
 if(hiding)packedBox(167,154);
 if(!teacher){
  const ox=entry?118:77,oy=entry?192:244;
  g.save();g.translate(ox,oy);g.scale(1.24,1.24);g.translate(-ox,-oy);
  human({...v,p:{x:ox,y:oy},cat:{x:255,y:220},target:null});g.restore();
 }
 if(!a.absent&&m!=='name')guestSprite(i,x,y,holding?'hold':(close&&type===4||meet&&type===1||i===4&&after)?'up':'',t,home,a.variant);
 if(hiding){
  const q=guestSpots[a.spot];
  g.save();g.beginPath();g.rect(q.x-30,q.y-41,60,34);g.clip();
  g.translate(q.x,q.y-7+wave*3);g.scale(.55,.55);face(0,0,false,.06);g.restore();
  if(a.miss>=0)bubble('…',guestSpots[a.miss].x,guestSpots[a.miss].y-26);
 }else{
  const delivered=m==='delivered',box=delivered&&i===11,meal=delivered&&i===10&&a.trust&&!a.rare;
  const prop=entry?208:190,py=entry?151:235;
  if(['special','after','delivery','delivered'].includes(m)&&!(i===4&&after))guestProp(a,prop,py);
  const jump=holding?smooth(t,0,.48):0;
  const moving=['away','near','meet','delivered','after'].includes(m)&&t<1;
  const cx=after&&i===8&&a.variant%2&&!a.rare?190:close&&type===2?148:holding?x-34:close?138+(x-155)*u:m==='away'?205-135*u:meet?147+([47,-69,39,20,39,-50][type]||18)*u:
   delivered?meal?194+87*u:box?208:i===9&&!a.rare?245:183:
   entry?a.trust?210:145:teacher?204:after&&i===7?161-65*u:m==='special'&&i===7?155:140;
  const cy=close&&type===2?158:after&&i===7?246+40*u:holding?232-(m==='happy'?45:45*jump):entry?delivered?meal?277:box?151:177:209:close&&type===4?226-37*u:246;
  if(!holding&&!box&&!(close&&type===4))shadow(cx,cy,25,5);
  cat(cx,cy,moving?8+Math.floor(t*10)%4:close&&type===4?30:holding?19:meet&&type===1&&t>.6&&t<1.3?23:0,.6*lifeSize(v),cx<x&&!['away'].includes(m)&&!(meet&&type===1),ageOf(v));
  if(delivered&&a.rare&&i===9)limb(cx+12,cy-15,211,151,4);
  if(delivered&&a.rare&&i===10)block(155,144,58,35,'#247667');
  if(box&&a.rare){noticeBox(135,61,144,127,cream,ink,.04);printLabel('配達完了',207,75,14,ink,115)}
  if(box&&!a.rare)block(177,141,62,28,'#ed9951');
  if(after&&i===4){
   const rollY=168+wave*18;
   limb(228,186,223,rollY,5,'#ffbf87');block(209,rollY-7,29,15,cream);
  }
  if(holding){limb(x+11,y-46,x-25,cy-3,7,'#ffbf87');block(x-34,cy-10,15,13,'#ffbf87')}
  if(after&&i===8&&a.variant%2&&!a.rare)bubble('あら！',236,102);
  if(meet&&type===2)bubble('にゃあ？',239,96);
  if(meet&&type===1)bubble('しゃーっ！',117,187);
  if(teacher&&p.count>1){block(176,199,16,10,gold);if(p.count>2)limb(182,199,215,185,3,cream)}
  if(meet&&type===0||teacher)limb(x-18,y-33,x-38,y-14,6,'#ffbf87');
  if(teacher)bubble('にゃ〜ん♡',239,95);
  if(after&&i===7)bubble('……メモ。',246,98);
  if(m==='arrive')bubble(a.absent?'ピロン♪':'ピンポーン',150,96);
  if(close&&type===4)bubble('た、助けて…',263,94);
  if(m==='watch')bubble('……',143,180);
 }
 block(10,10,213,34,midnight);printLabel(guestName(v,i)+'　'+p.count+'回目',116,27,15,cream,194);
 g.restore();
}
