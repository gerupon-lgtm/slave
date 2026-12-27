// The reverse angle is a memory, keyed to the coat, room and owner at the
// time of the encounter. The only bitmaps we need are the game's own sprites.
function diaryPortrait(a){
 const fur=coatFor(a.coat),accent=residences[a.room].wall;
 const hour=Math.floor(a.at/3600)%24,dark=hour>=19||hour<6,dusk=hour>=16||hour<8;
 const toy=a.kind==='toy',lap=a.kind==='lap',box=a.kind==='box',high=a.kind==='tower',low=a.kind==='phone';
 const tile=(x,y,w,h,c)=>{r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,c)};
 const stroke=(x,y,u,v,n,c)=>{
  const len=Math.max(Math.abs(x-u),Math.abs(y-v),1);
  for(let i=0;i<=len;i++)r(x+(u-x)*i/len-n/2,y+(v-y)*i/len-n/2,n,n,c);
 };
 const stripe=(x,y,u,v,n,c)=>{stroke(x,y,u,v,n+2,ink);stroke(x,y,u,v,n,c)};
 const light=dark?'#dda076':'#ffdda5';
 // Retain the floor, wall joint, window sill and furniture even in close-up.
 r(0,0,180,112,light);
 for(let x=0;x<180;x+=8)r(x,0,1,72,'#eb955b55');
 tile(114,6,56,51,dark?'#393869':dusk?'#f99d68':'#82d6ef');
 if(dark){r(144,13,7,8,cream);r(147,12,7,7,'#393869')}
 else{r(120,19,16,4,cream);r(123,16,8,4,cream);r(146,10,10,10,gold)}
 for(let x=116;x<168;x+=7)r(x,49-(x%6),7,6+x%6,dark?'#292644':'#6bb26e');
 for(const x of [115,141,166])r(x,7,3,49,cream);
 r(115,31,54,3,cream);tile(111,54,63,5,'#9c4842');
 for(const x of [110,162]){
  tile(x,2,12,53,accent);r(x+3,3,2,51,'#ffebb16b');tile(x,30,13,5,'#ffbc57');
 }
 r(0,66,180,8,'#833d34');r(0,68,180,3,'#c46742');
 r(0,74,180,38,'#efa862');
 for(let y=75;y<112;y+=10){r(0,y,180,1,'#b86b46');for(let x=y%3*23;x<180;x+=60)r(x,y,1,10,'#c67b4d')}
 tile(4,25,37,57,'#aa4d36');
 for(let y=28;y<81;y+=17){
  r(7,y,31,13,'#693141');
  for(let x=9;x<33;x+=5)r(x,y+x%5,4,13-x%5,['#eeb35c','#328b8b','#fdf4d5','#cb6478'][Math.floor(x/5)%4]);
 }
 tile(12,15,13,10,'#b65737');r(10,9,11,6,'#348663');r(17,5,4,10,'#46a574');r(20,10,7,5,'#6cba6e');
 tile(32,89,120,36,'#205e75');r(36,92,112,1,'#62b3b1');
 if(a.kind==='away'){
  tile(61,6,42,73,'#a0583e');tile(64,9,36,69,'#dc824b');tile(69,14,26,22,'#79c4c5');
  tile(90,45,6,6,gold);
 }else{
  const x=toy?116:90,scale=lap?2.05:high?.94:toy?1.46:1.78,y=high?32:lap?1:toy?11:low?25:7;
  const base=Math.round(y+scale*30);
  const shoulder=base+7;
  const arm=(side,elbowX,elbowY,hx,hy)=>{
   stripe(x+side*16,shoulder,elbowX,elbowY,12,shirt.shadow);
   stripe(elbowX,elbowY,hx,hy,12,shirt.blue);
   stroke(elbowX,elbowY-3,hx,hy-3,3,shirt.light);
   oval(hx,hy,7,7,shirt.skin);
   r(hx-3,hy-5,6,2,'#ffe4b7');
  };
  if(!lap&&!low){
   tile(x-24,83,48,13,'#2e345f');
   for(const u of [x-28,x+1])tile(u,88,27,12,'#4c5793');
  }
  tile(x-20,base-6,40,Math.max(32,94-base),shirt.blue);
  r(x-19,base+1,38,10,shirt.light);r(x-19,base+12,38,4,cream);
  if(toy)arm(-1,87,75,66,58);
  else arm(-1,x-29,83,x-17,lap?87:91);
  arm(1,x+29,83,x+17,lap?88:91);
  g.drawImage(ownerHead(a.gender,false,a.kind!=='phone'),Math.round(x-24*scale),y,Math.round(48*scale),Math.round(36*scale));
  if(toy){
   stripe(74,66,34,24,2,'#f2a441');
   oval(65,58,7,7,shirt.skin);r(61,54,5,2,'#ffdda0');r(65,59,5,1,'#e89468');
   stroke(34,24,20,45,1,ink);
   stripe(20,44,33,55,5,'#fecc3b');
   stripe(20,44,18,60,5,'#ef6452');
   stripe(20,44,8,52,4,cream);tile(16,41,7,7,gold);
  }else if(a.kind==='phone'){
   tile(68,66,44,23,'#396574');tile(72,69,10,10,'#87cacc');r(75,72,4,4,ink);
   for(const x of [64,108])tile(x,72,8,13,shirt.skin);
  }else if(a.kind==='meal')dish(89,96,1.1,1);
 }
 if(box){
  tile(-2,-3,184,12,'#d78846');tile(-3,80,186,33,'#ec9942');r(3,82,174,5,'#ffda82');
 }else if(lap){
  for(const u of [31,93])tile(u,88,57,31,'#495582');
 }else if(high){
  tile(-1,80,182,33,'#e6a75e');r(0,82,180,4,cream);
 }
 function paw(x,y,dx){
  limbLayer(x+dx,115,x,y+2,9,ink);limbLayer(x+dx,115,x,y+2,7,fur.fur);
  r(x+dx/2-4,(114+y)/2,10,3,fur.stripe);
  oval(x,y,10,10,fur.socks);
  for(const n of [-3,3])r(x+n,y-8,1,5,fur.toes);
 }
 paw(toy?32:55,toy?69:96,toy?18:5);paw(127,100,-5);
}
function diaryPicture(fact,shot){
 const canvas=document.createElement('canvas');
 const media=shot?.watch?watchClip(s,shot.watch):null;
 if(shot?.watch&&!media)return '';
 if(shot?.image)return shot.image;
 canvas.width=shot?360:180;canvas.height=!shot?112:media?.mode==='live'?210:360;
 const old=g;
 try{
  g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
  if(!shot)diaryPortrait(fact);
  else if(media)withCatStyle(media.coat,()=>media.mode==='live'?watchDrawLive(media,.28):watchDrawHome(media,1));
  else{
   const v=frameState(shot.frame,shot.day);
   Object.assign(v,{previewGender:shot.gender,previewAge:shot.stage,clock:shot.at,coatId:shot.coat});
   withCatStyle(shot.coat,()=>shot.frame[0]==='hug'?drawHug(v):drawRoom(v));
  }
  return canvas.toDataURL('image/png');
 }catch{return ''}
 finally{g=old}
}
