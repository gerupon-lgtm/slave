// Decorations are drawn over the player's current home. No furniture,
// package, cleaning debris or camera feed is created by these scenes.
// The mouth moves with each atlas cel. Anchor the *top* of the prop to
// the lower lip, accounting for the enlarged muzzle in the younger coats.
const holidayLipY=[-35,-34,-33,-34,-29,-32,-35,-38]; // Idle 0–3, walking 8–11
function holidayObject(kind,x,y,frame){
 const growthOffset=roomAge==='kitten'?2:roomAge==='young'?1:0;
 const dx=(frame%4===0?-29.5:-30.5)-growthOffset*.25;
 const dy=holidayLipY[frame%4+(frame>=8?4:0)]+growthOffset;
 g.save();g.translate(Math.round(x)+Math.round(dx*roomCatScale),Math.round(y)+Math.round(dy*roomCatScale));
 if(kind==='puzzle'){
  const orange='#ffb84b';
  r(-2,0,4,4,ink);r(-5,3,10,7,ink);r(5,5,2,4,ink);
  r(-5,10,4,1,ink);r(1,10,4,1,ink);
  r(-1,1,2,4,orange);r(-4,4,8,6,orange);r(3,6,3,2,orange);
  r(-3,5,3,2,cream);r(-2,8,4,2,ink);
 }
 if(kind==='plane'){
  for(let i=0;i<5;i++){
   r(-2-i*3,i,3,i<2?5:6,ink);
   r(-2-i*3+(i===4?1:0),1+i,i===0||i===4?2:3,i<2?3:4,cream);
  }
  r(-12,5,2,4,red);r(-9,4,1,3,aqua);
 }
 if(kind==='ball'){oval(0,5,5,5,'#ff8c42');r(-2,3,2,2,cream);r(-2,6,5,1,gold)}
 if(kind==='dojo'||kind==='karuta'){
  r(-4,0,8,11,ink);r(-3,1,6,9,cream);r(-2,2,4,3,red);r(-2,7,3,1,ink);
 }
 if(kind==='read'){
  // The cat holds the top right corner. The spine hangs slightly lower.
  r(-11,1,7,9,ink);r(-4,0,7,9,ink);
  r(-10,2,6,7,'#c54947');r(-4,1,6,7,'#c54947');
  r(-8,3,4,2,cream);r(-4,2,4,2,cream);
  r(-9,7,5,1,cream);r(-4,6,6,1,cream);r(-2,6,2,4,aqua);
 }
 g.restore();
}
function holidayReading(x,y,page){
 g.save();g.translate(x,y);
 // Bend the seated owner's resting arms in towards the book.
 for(const side of [-1,1]){
  limb(27*side,-21,22*side,-20,7,shirt.blue);
  limbLayer(28*side,-28,27*side,-21,5,shirt.blue);
  r(side===1?21:-24,-25,3,10,shirt.stripe);
 }
 block(-16,-31,32,19,'#b9473d');
 for(const offset of [-14,1]){
  r(offset,-30,13,14,cream);
  r(offset+2,-28,9,2,offset<0?aqua:red);
  for(let j=0;j<3;j++)r(offset+2,-24+j*3,j===2?6:9,1,'#9a664c');
 }
 r(-1,-30,2,15,ink);r(page?7:-9,-31,2,9,aqua);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  shape([20,-24,21,-17,18,-15,14,-15,13,-17,13,-21,16,-21,17,-24],shirt.skin,ink,1.6);
  r(15,-20,3,1,'#ffe5b8');r(14,-18,3,1,'#cb7652');
  g.restore();
 }
 g.restore();
}
function holidayBook(x,y,page){
 block(x-27,y-8,55,30,'#b9473d');
 for(const offset of [-24,0]){
  block(x+offset,y-10,26,26,cream);
  r(x+offset+4,y-6,17,4,offset?aqua:red);
  for(let j=0;j<3;j++)r(x+offset+4,y+1+j*4,17-(j===2?5:0),1,'#9a664c');
 }
 r(x+(page?7:-13),y-9,4,15,'#e78443');
}
function holidayAd(a,t){return a.hobby==='tv'&&t>=3&&t<5.8}
function holidayClip(v,a){
 // A sponsored clip must have aired before it can be shown again.
 const own=v.offer?.history.findLast(q=>q.kind==='cm'&&q.reason==='released'&&q.ended<=v.day&&q.catId===residentId(v));
 if(own&&a.cm===0)return ['お昼寝クッション','よく見ると、うちの子だ。',own];
 return holidayClips[a.cm];
}
function holidayTV(v,a,t){
 const ad=holidayAd(a,t),[name,,own]=holidayClip(v,a),noon=a.phase==='noon';
 const title=ad?'CM　'+name:noon?'テレビ　となりの猫の一日':'テレビ　ニャーチューブ御殿';
 const u=(t-3)/2.8;
 g.save();g.textBaseline='alphabetic';
 workCard(193,32,154,title,()=>{
  r(0,0,154,60,'#8ddad1');r(0,36,154,26,'#e3a15d');
  if(ad&&!own){
   r(0,0,154,60,'#263650');
   if(a.cm===0){
    for(let i=0;i<8;i++)block(i*20,20+i*4,22,9,aqua);
    oval(Math.round(165*u),12+u*32-6*Math.abs(Math.sin(u*18)),7,7,gold);
   }else if(a.cm===1){
    shape([0,12,47,12,82,48,117,12,144,12],null,'#fff582',4);
    for(const [x,y] of [[47,12],[82,48],[117,12]])oval(x,y,6,5,'#67dbed');
    oval(143,12,8,9,gold);r(133,16,21,4,gold);
   }else if(a.cm===2){
    r(0,37,86,11,aqua);r(77,25,10,19,aqua);
    for(let k=0;k<8;k++)oval(83+Math.sin(k)*u*36,26-u*(14+k)+5*Math.sin(t*10+k),3,4,'#72e4ff');
   }else if(a.cm===3){
    for(let i=0;i<5;i++)r(0,15+i*6,154,1,'#70869a');
    for(let i=0;i<6*u;i++){const x=20+i*22,y=38-(i%3)*6;oval(x,y,6,4,gold);r(x+4,y-18,2,18,gold)}
   }else{
    r(0,0,154,60,'#ef9766');oval(80,12+u*36,15,15,gold);r(0,37,154,26,'#3c6276');
    for(let i=0;i<4;i++)r(69+i*3,39+i*5,28-i*6,2,gold);
   }
  }else{
   block(34,30,88,28,own?'#eb8291':noon?'#ffc861':'#df8c47');
   if(!noon&&!own){r(38,21,81,23,'#824443');r(36,43,84,13,'#e79c50')}
   const featured=holidayFeature(v);
   if(own)withCatStyle(own.coat,()=>cat(77,47,20,.44,true,own.stage));
   else if(noon||!featured)withCatStyle((v.coatId??defaultCoat)===defaultCoat?'silver':defaultCoat,()=>cat(80,45,Math.floor(t*1.8)%4,.43,true));
   else cat(80,45,Math.floor(t*1.8)%4,.43,true,ageOf(v));
   if(!noon&&!own)heart(120,4);
  }
 });
 g.restore();
}
function holidayTidyItem(i,x,y){
 if(i===0){
  block(x-14,y-17,30,35,cream);r(x-9,y-12,13,5,'#f2954c');
  for(let j=0;j<4;j++)r(x-9,y-3+j*4,19,2,'#7e6676');
 }else if(i===1){
  block(x-8,y-18,16,36,'#d33b53');r(x-4,y-12,8,6,cream);r(x-2,y+15,4,8,gold);
 }else{
  block(x-20,y-13,41,29,'#db6e87');r(x-15,y-9,31,18,'#ffaaa5');heart(x-10,y-9);
 }
}
function holidayTidy(a,u){
 const labels=['紙のトレー','本','ソファ'];
 g.save();
 for(const [i,[x,y]] of holidayHomes.entries()){
  const set=a.tidy&(1<<i),active=u.pick===i;
  block(x-47,y-48,94,96,active?gold:set?'#468f78':'#423951');
  block(x-42,y-43,84,64,'#fff3d3');
  if(i===0){block(x-31,y-9,62,20,'#7ba5be');r(x-26,y-4,52,6,'#3f507a')}
  else if(i===1)holidayBook(x,y-16,true);
  else{block(x-31,y-26,62,35,'#69bfb4');block(x-35,y-11,70,23,'#27858b')}
  if(set)holidayTidyItem(i,x,y-13);
  g.font='bold 13px sans-serif';g.fillStyle=active?ink:cream;g.textAlign='center';g.textBaseline='middle';
  g.fillText(set?'✓ '+labels[i]:labels[i],x,y+33,83);
 }
 for(const [i,[x,y]] of holidaySpots.entries()){
  if(a.tidy&(1<<i))continue;
  if(i===u.pick&&u.point)continue;
  oval(x,y,31,29,u.pick===i?gold:'#fff1dccc');holidayTidyItem(i,x,y);
 }
 if(u.pick>=0&&u.point)holidayTidyItem(u.pick,u.point.x,u.point.y-8);
 g.restore();
}
function holidayCatX(a,t){
 return a.phase==='done'?208:a.hobby==='read'&&a.mess&&a.phase==='evening'?175+92*Math.sin(t*3.8):
  296-94*smooth(t,0,1.36);
}
// Both pages live in the scene. Picking a print never changes the album.
function holidayPages(v,a,elapsed){
 const photo=a.hobby==='photo',both=a.reply==='watch';
 for(let i=0;i<2;i++){
  const sx=108+i*42;
  block(sx-19,241,39,46,cream);
  if(photo){
   r(sx-15,245,31,29,'#e5b886');cat(sx,272,0,.224,false,ageOf(v));
   if(i&&elapsed>=0)shape([sx+4,279,sx+7,282,sx+13,276],null,'#106454',2);
  }else{
   r(sx-14,278,21,2,'#cba97a');r(sx-14,282,13,1,'#cba97a');
   if(elapsed>=0){
    const rightPage=both?0:1;
    for(const side of [-1,1]){
     if(side<0?i!==0:i!==rightPage||elapsed<.7)continue;
     g.save();g.translate(sx,0);g.scale(side,1);
     shape([0,258,5,258,12,250,12,263,14,266,12,272,5,275,0,275],null,'#635467',1.6);
     shape([3,266,6,268,9,266],null,'#635467',1.6);r(0,270,2,2,'#cd786d');
     g.restore();
    }
    if(!i&&elapsed<.7){
     const px=sx-12+12*smooth(elapsed,0,.7);
     shape([px,257,px+10,241],null,ink,5);shape([px+2,254,px+10,241],null,gold,3);
    }
   }
  }
 }
}
function holidayStretch(v,elapsed){
 // Draw the resting owner without the right sleeve, then the raised arm.
 g.save();g.beginPath();g.rect(80,150,96,95);g.rect(147,184,24,36);g.clip('evenodd');
 seatedOwner(128,231,false,ownerGender(v));g.restore();
 oval(150,218,12,14,'#374978');block(142,227,17,9,shirt.stripe);r(144,231,13,2,'#e6954c');
 const reach=smooth(elapsed,0,.45);
 const x=156+26*reach,y=208-13*reach;
 limb(149,190,x,y,7,shirt.blue);
 oval(x,y,6,6,shirt.skin);
}
function drawHolidayRoom(v){
 const a=v.holidayPlay,u=holidayView(a),t=u.t;
 const noon=a.phase==='noon',tv=a.hobby==='tv';
 // On resume, show the settled pose. Only the tap starts the short animation.
 const played=a.reply||!noon&&Object.hasOwn(holidayPastimes,a.hobby);
 const elapsed=!played?-1:u.triedAt===undefined?6:t-u.triedAt;
 const joining=elapsed>=0&&a.reply!=='watch';
 const sit=joining&&a.hobby==='photo'?smooth(elapsed,.2,.95):0;
 const walk=t<1.36&&elapsed<0||sit>0&&sit<1;
 const running=a.hobby==='read'&&a.mess&&a.phase==='evening';
 const x=holidayCatX(a,elapsed>=0?2:t)-52*sit,y=running?259-9*Math.abs(Math.sin(t*9)):240+29*sit;
 g.save();
 drawRoomInterior(v);
 if(a.phase==='tidy'){
  r(0,0,360,360,'#17152666');holidayTidy(a,u);g.restore();return;
 }
 if(tv){
  block(148,249,29,12,ink);r(151,252,5,5,red);r(160,252,12,5,cream);
  if(a.standing){
   const goal=u.destination;
   if(goal){r(goal.x-5,goal.y,12,3,cream);r(goal.x,goal.y-5,3,12,cream)}
   human({...v,catTime:t,cat:{x,y},target:goal,look:true,life:{phase:'rest'}});
  }else seatedOwner(tvSeat.x,tvSeat.y,false,ownerGender(v));
  holidayTV(v,a,t);
 }
 if(running)for(const [i,[ix,iy]] of holidaySpots.entries())holidayTidyItem(i,ix,iy-28);
 if(a.hobby==='stretch'&&elapsed>=0)holidayStretch(v,elapsed);
 else if(!tv)seatedOwner(128,231,false,ownerGender(v));
 if(a.hobby==='read'&&(!walk||!noon))holidayReading(128,231,a.page==='end');
 if(a.hobby==='puzzle'){
  block(89,245,79,39,cream);
  for(let i=0;i<8;i++)r(93+i%4*18,249+Math.floor(i/4)*15,17,14,[aqua,gold,'#65acdf'][i%3]);
  r(111,249,17,14,cream);
 }
 if(a.hobby==='plane'){
  block(73,248,96,33,'#dd9553');r(78,251,85,25,'#9b573c');
  r(82,259,70,8,cream);r(145,250,9,13,cream);
 }
 if(['photo','sketch'].includes(a.hobby))holidayPages(v,a,elapsed);
 if(a.hobby==='song'){
  const recording=elapsed>=0&&elapsed<2.1;
  block(102,237,51,25,'#acb2cc');r(106,241,26,15,'#56456c');oval(143,248,5,5,recording?red:ink);
  if(played)for(let i=0;i<7;i++){
   const h=recording?3+Math.round(2*Math.sin(t*14+i)):1;
   r(109+i*3,249-h,2,h*2,aqua);
  }
  for(let i=0;i<3;i++){const mx=78+i*21,my=142+Math.sin(t*3+i)*7;oval(mx,my,5,4,cream);r(mx+3,my-14,2,14,ink)}
 }
 if(joining&&elapsed>.35&&['stretch','sketch'].includes(a.hobby)){
  g.save();g.translate(x,y);g.scale(lifeSize(v),lifeSize(v));
  wormPose({cat:{x:0,y:0},life:{phase:'wormRoll',time:Math.min(elapsed+.65,2.95),right:false}});
  g.restore();
 }else if(tv&&!walk&&noon||sit===1||elapsed>=0&&a.reply==='watch'){
  g.save();g.translate(x,y);g.scale(roomCatScale,roomCatScale);
  seatedReader(t,1,t%4.5>4.25);g.restore();
 }else{
  const frame=running||walk?8+Math.floor(t*11)%4:Math.floor(t*1.8)%4;
  shadow(x,y,25*lifeSize(v),5);
  cat(x,y,frame,roomCatScale,running&&Math.cos(t*3.8)>0);
  if(a.phase==='done'||noon&&a.invite)holidayObject(a.phase==='done'?'puzzle':a.invite,x,y,frame);
  else if(noon&&walk&&a.hobby==='read')holidayObject('read',x,y,frame);
 }
 if(a.hobby==='song'&&!a.invite&&played){
  if(noon&&joining&&elapsed>.55&&elapsed<2.1||!noon&&a.reply==='watch'&&t<2.1)bubble('にゃ♪',x,151);
 }else if(!running&&!a.standing&&t>1.35&&t<4.5&&elapsed<0)bubble(noon?(a.invite?'やる？':tv?'じーっ':'んにゃ'):'……。',x,151);
 g.restore();
}
