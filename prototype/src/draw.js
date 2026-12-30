const ink='#251e37', cream='#fff1c9', red='#cd384c', aqua='#2d9890', gold='#ffd86d';
// All floor poses share a world scale. Close-ups have their own camera.
let roomCatScale=.54,roomAge;
const shirt={blue:'#4589d4',shadow:'#2c5097',light:'#83c3ed',stripe:'#fff5d6',skin:'#ffc38a'};
function r(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
function block(x,y,w,h,c,b=ink){
 r(x+2,y,w-4,h,b);r(x,y+2,w,h-4,b);r(x+2,y+2,w-4,h-4,c);
}
function shadow(x,y,w,h){
 g.fillStyle='#612d3544';g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill();
}
function cat(x,y,f,scale,right=false,age=scale===roomCatScale?roomAge:undefined){
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(right?-scale:scale,scale);
 g.drawImage(ageSheet(catStyle,age),f%8*152,(f>>3)*136,152,136,-77,-127,152,136);g.restore();
}
function noticeBox(x,y,w,h,fill,edge,alpha=.74){
 x=Math.round(x);y=Math.round(y);w=Math.round(w);
 g.save();g.globalAlpha*=alpha;
 r(x+2,y+2,w-4,h-4,fill);g.restore();
 r(x+2,y,w-4,2,edge);r(x+2,y+h-2,w-4,2,edge);
 r(x,y+2,2,h-4,edge);r(x+w-2,y+2,2,h-4,edge);
}
// Every view, including recordings, shows the full 360 × 360 canvas.
const fullView={top:0,scale:1};
// The live canvas and diary films may be painted in the same frame.
// Let each canvas report the actual speech bubble to its caption layer.
const canvasBubbles=new WeakMap();
// Social pictures replay the original poses on their own canvases. Never
// suppress speech in the room or diary while a movie is playing in the phone.
const mediaFraming=new WeakMap();
function bubble(text,x,y,tail='bottom'){
 if(mediaFraming.has(g.canvas))return;
 const frame=canvasBubbles.get(g);
 if(frame)frame.text=text;
 g.font='bold 14px sans-serif';g.textAlign='center';g.textBaseline='middle';
 const w=Math.ceil(g.measureText(text).width)+21;
 // For a side tail the caller supplies the tip beside the speaker's face.
 if(tail==='right')x-=w/2+10;
 x=clamp(Math.round(x),w/2+3,357-w/2);const {top,scale}=fullView;y=clamp(y,top+16,top+360*scale-22);
 noticeBox(x-w/2,y-14,w,28,cream,ink,tail==='right' ? .95 : .79);
 if(tail==='right'){
  const end=x+w/2;
  r(end-2,y-5,6,11,ink);r(end+4,y-3,4,7,ink);r(end+8,y-1,2,3,ink);
  r(end-2,y-3,4,7,cream);r(end+2,y-1,4,3,cream);
 }else{
  r(x-4,y+13,9,4,ink);r(x-3,y+12,7,3,cream);r(x-2,y+16,5,3,ink);
 }
 g.fillStyle=ink;g.fillText(text,x,Math.round(y)+1);
}
function heart(x,y){
 ['0110110','1111111','1111111','0111110','0011100','0001000'].forEach((s,j)=>[...s].forEach((a,i)=>{if(+a)r(x+i*3,y+j*3,3,3,'#ff5060')}));
 r(x+4,y+3,4,3,cream)
}
function dish(x,y,s,food,extra=0){
 g.save();g.translate(x,y);g.scale(s,s);shadow(0,8,24,6);
 block(-20,-2,40,14,red);r(-16,2,4,7,'#ff9382');block(-18,-8,36,13,cream);r(-14,-5,28,7,'#9e6659');r(-11,-6,22,4,'#633944');
 const count=Math.ceil(food*13+extra*9);
 for(let i=0;i<Math.min(13,count);i++)r(-12+(i*7)%23,-4-(i*5)%7,4,4,['#e18139','#923f28','#ffc565'][i%3]);
 // Build the mound in staggered rows from the centre out.
 let left=count-13;
 for(let row=0;left>0&&row<6;row++){
  const width=[6,6,5,5,3,2][row];
  for(let j=0;j<width&&left>0;j++,left--){
   const col=Math.floor((width-1)/2)+(j%2?1:-1)*Math.ceil(j/2);
   const px=5*col-Math.floor(width*2.5)+row%2,py=-10-row*3+(col+row)%2;
   block(px,py,6,6,['#ee9145','#c46a31','#ffb755'][(row+col*2)%3],'#713427');
   r(px+1,py+1,3,2,'#ffbd6c');
  }
 }
 g.restore();
}
// people.png contains 80px cells. The soles end at row 76, independent of hair.
// Rows: normal, free arms for interactions, blink. The bag variants share a torso.
const ownerColumn=gender=>gender==='female'?15:gender==='male'?14:25;
function ownerBody(gender,stride,reaching,grit,time){
 const sx=ownerColumn(gender)*80,sy=reaching?80:time%4.1>3.97?160:0;
 g.imageSmoothingEnabled=false;
 // Move only the legs. Keep the sleeve and hand fixed on the torso.
 g.drawImage(peopleSheet,sx,sy,80,65,-40,-76,80,65);
 for(const side of [-1,1]){
  const x=side===1?40:0,dy=side*stride-(grit&&side===1?9:0);
  // Match the toe used by swatStep and by the foreground shoe pass.
  g.drawImage(peopleSheet,sx+x,sy+65,40,5,x-40,-11+Math.min(0,dy),40,5+Math.max(0,dy));
  ownerShoe(side===1?1:-13,-8+dy);
 }
}
// Front and profile use the same fringe, hair clip and palette as people.png.
// Cache at native resolution so rotations move the whole head as one sprite.
const ownerHeads=new Map();
const ownerGender=v=>v.adoption?.gender??v.previewGender??'';
function ownerHead(gender,profile,smile=false){
 const key=ownerColumn(gender)+':'+profile+':'+smile;
 if(ownerHeads.has(key))return ownerHeads.get(key);
 const tile=document.createElement('canvas');tile.width=48;tile.height=36;
 const ctx=tile.getContext('2d');
 const female=gender==='female',male=gender==='male';
 const hair=female?'#75313b':male?'#452437':'#703838';
 const shine=female?'#c5593c':male?'#88423d':'#b65b37';
 const outline='#211b33',skin=shirt.skin,shade='#e99363';
 function pixels(color,...parts){
  ctx.fillStyle=color;
  for(const [x,y,w,h=1] of parts)ctx.fillRect(x,y,w,h);
 }
 function rounded(x,y,w,h,r,color){
  for(let row=0;row<h;row++){
   const cut=Math.max(0,r-Math.min(row,h-1-row));
   pixels(color,[x+cut,y+row,w-2*cut]);
  }
 }
 function patch(x,y,w,h,r,color){
  rounded(x,y,w,h,r,outline);rounded(x+1,y+1,w-2,h-2,r-1,color);
 }
 const x=profile?11:7;
 if(female){
  patch(x-7,8,15,23,5,hair);
  pixels(shine,[x-5,14,2,9],[x-3,23,3,2]);
  pixels(shirt.shadow,[x-1,11,3,6]);
 }
 patch(x,1,34,28,8,hair);
 if(male){
  pixels(outline,[x+4,2,7,3],[x+18,1,6,3],[x+24,0,6,5]);
  pixels(hair,[x+5,3,6,3],[x+18,2,10,4],[x+25,1,4,4]);
 }
 if(profile){
  patch(18,10,26,23,4,skin);
  pixels(outline,[43,20,2,6],[45,22,2,4]);
  pixels(skin,[42,19,1,7],[43,21,1,4],[44,22,1,3],[45,23,1,2]);
  pixels(shade,[42,25,3]);
  pixels(hair,[14,10,13,14],[18,8,25,6],[24,13,7,3],[24,15,4,4],[32,13,3,2]);
  if(!male)pixels(hair,[36,12,5,3],[40,14,3,3],[27,14,3,4]);
  patch(20,19,7,8,3,skin);pixels(skin,[25,21,3,5]);pixels(shade,[22,22,2,3]);
  pixels(outline,[34,19,2,2],[36,20,4,2],[40,19,1,2]);
  pixels('#f49670',[31,23,2,2],[34,23,2,2]);
  pixels('#ba4045',[36,27,5,2],[35,26,2,2]);
 }else{
  patch(10,9,28,24,4,skin);
  for(const side of [9,36]){
   patch(side,20,4,7,1,skin);pixels(skin,[side+1,21,2,5]);
  }
  pixels(hair,[9,9,30,5],[10,13,4,6],[35,13,4,6],[17,13,3,3],[25,12,6,3]);
  if(male)pixels(hair,[22,13,3,4],[31,14,2,2]);
  else pixels(hair,[13,13,5,3],[22,13,2,2],[32,13,4,5]);
  for(const eye of [16,29]){
   if(smile)pixels(outline,[eye-1,21,5,2],[eye,20,3]);
   else pixels(outline,[eye,20,3,5]);
  }
  pixels('#ba4045',[21,27,6,2],[27,26,2,2]);
 }
 pixels(shine,[x+7,7,5,2],[x+12,5,8,2],[x+24,8,3,2]);
 if(female){
  patch(x+2,10,10,5,1,'#24adb0');
  pixels('#fff5d6',[x+4,11,5]);
 }
 ownerHeads.set(key,tile);
 return tile;
}
// Keep the tip at (0,0) through mirroring, leaning and recoil.
function ownerProfile(gender,scale){
 g.imageSmoothingEnabled=false;
 g.drawImage(ownerHead(gender,true),-46*scale,-23*scale,48*scale,36*scale);
}
function ownerShoe(x,y){
 block(x,y,14,9,cream);r(x+2,y+4,10,2,'#d79051');
}
function human(s){
 if(mediaFraming.get(g.canvas)==='crop')return;
 if(s.chore==='vacuum'||s.chore==='mop')return cleaningOwner(s,s.house.head);
 if(typeof ownerMealArt==='function'&&ownerMealArt(s))return;
 if(s.house?.seated)return seatedOwner(s.p.x,s.p.y,s.devoted??(progress(s.diary).level===titles.length),ownerGender(s));
 const {p,look,target,life:l}=s;
 const facing=s.cat.x<p.x?-1:1;
 const rescue=l.phase==='curtain-climb'&&s.house.helping&&l.time>=6.85;
 const reaching=rescue||!!touchNotes[l.phase]||l.phase==='wormTrap';
 const rounding=l.phase==='circle'&&l.time>detour.run;
 const passing=rounding&&(p.x-180)*(l.right?1:-1)<detour.span;
 const dir=rescue?1:l.phase==='wormTrap'||l.phase==='heldPawPunch'?facing:reaching?(l.right?-1:1):passing?(l.right?1:-1):l.phase==='circle'||l.phase==='breakAway'?facing:
  target&&Math.abs(target.x-p.x)>1?Math.sign(target.x-p.x):showClue(s)?-1:look?facing:-facing;
 const stride=target||rounding?Math.round(2.5*Math.sin(s.catTime*19)):0;
 shadow(p.x,p.y,17,5);g.save();g.translate(Math.round(p.x),Math.round(p.y)-Math.abs(stride));g.scale(dir,1);
 ownerBody(ownerGender(s),stride,reaching,l.phase==='grit',typeof ownerBlink==='function'&&ownerBlink(s)?4.02:s.catTime||0);
 if(rescue){
  // Raise the sleeve from the shoulder, then support the descending cat.
  const reach=smooth(l.time,6.85,7.14)-smooth(l.time,7.79,8);
  const hx=6+(s.cat.x-p.x-10)*reach,hy=-16+Math.max(-42,s.cat.y-p.y+14)*reach;
  const ex=6+13*reach,ey=-23+Math.max(-17,(hy+27)*.55)*reach;
  limb(4,-30,ex,ey,5,shirt.blue);
  limb(ex,ey,hx,hy,4,shirt.skin);oval(hx,hy,5,4,shirt.skin);
 }
 g.restore()
}
function studioRoom(rug=0,meal=false){
 g.drawImage(home,0,0,360,144,0,0,360,110);
 // Reflect the intact curtain edge over the cropped leaves.
 g.save();g.beginPath();g.rect(270,19,8,55);g.clip();
 g.translate(368,0);g.scale(-1,1);g.drawImage(home,0,0,360,144,0,0,360,110);g.restore();
 for(let i=0;i<12;i++){
  const y=110+22*i;
  r(0,y,360,22,['#f8b365','#f4a254','#faba6b'][i%3]);r(0,y,360,2,'#d78148');r(0,y+2,360,1,'#ffce7b');
  for(let j=0;j<4;j++){
   const x=(i*47)%114+114*j;
   r(x,y+2,2,20,'#d88748');r(x+6,y+9,18+i%4*6,2,'#e99753');r(x-28,y+14,13,2,'#ffca79')
  }
 }
 if(meal){g.save();g.translate(0,148);g.scale(1,.66);g.translate(0,-148)}
 block(14,122,102,52,'#d43c52');block(18,126,94,44,'#ea5160',gold);
 for(let x of [25,102])r(x,129,3,38,'#ffa766');
 if(meal)g.restore();
 g.drawImage(home,1,144,358,138,77+rug,195,206,87);
}
// A garden beyond the veranda. Keep the sofa, door and care stations at the
// same game coordinates so the existing interactions work in the trial.
function gardenRoom(meal=false,veranda=false){
 r(0,0,360,110,'#905239');
 r(0,6,360,71,'#96d9e0');
 for(const [x,y] of [[97,19],[246,10],[149,28]]){
  r(x,y,27,4,cream);r(x+6,y-4,15,4,cream);
 }
 r(0,57,360,32,'#b2cb6c');
 for(let i=0;i<18;i++){
  const x=i*21,y=36+i*13%19;
  r(x,y,20,65-y,'#559681');r(x+4,y-6,13,7,'#559681');
  r(x+1,y+4,13,4,'#80b880');
 }
 for(let i=0;i<5;i++)block(142+i*9,60+i*5,26,6,'#ddcea2','#8e8769');
 for(const [x,y,w] of [[219,6,10],[203,22,18],[225,31,17]]){
  r(x,y,w,w===10?66:6,'#764438');
 }
 for(const [x,y] of [[186,7],[224,4],[205,21],[242,21],[169,19]]){
  r(x,y,36,16,'#c35438');r(x+6,y-6,24,13,'#ff9643');
  r(x+8,y-5,10,4,gold);r(x+27,y+13,6,6,'#de6334');
 }
 for(const [x,y] of [[186,49],[212,57],[234,40],[195,69]])r(x,y,5,3,'#dc532d');
 for(const x of [0,58,257,315]){
  block(x,0,58,85,'#fff1cf','#854d36');
  for(let i=1;i<4;i++)r(x+14*i,2,2,81,'#bc8151');
  for(let i=1;i<5;i++)r(x+2,16*i,54,2,'#bc8151');
 }
 for(const x of [112,254])block(x,0,8,91,'#be7043','#733c32');
 r(0,0,360,5,'#633439');
 for(let y=82;y<110;y+=9){
  r(0,y,360,8,'#c9814d');r(0,y,360,2,'#e69d5b');
 }
 if(veranda)return;
 g.drawImage(home,0,0,86,144,0,0,86,110);
 r(0,110,360,250,'#e8cf8a');
 for(let y=112;y<360;y+=4)r(0,y,360,1,'#d9bf78');
 for(let y=110;y<360;y+=84){
  r(0,y,360,6,'#497869');
  for(let x=1;x<360;x+=8)r(x,y+2,4,2,'#77a378');
  r(y===194?90:180,y+6,2,78,'#b39960');
 }
 if(meal){g.save();g.translate(0,148);g.scale(1,.66);g.translate(0,-148)}
 block(17,122,98,51,'#a54a39');block(21,126,90,43,'#ed8551',cream);
 if(meal)g.restore();
 block(107,202,158,75,'#3f6574');block(111,206,150,67,'#588698',cream);
 for(const x of [117,250])for(let y=214;y<268;y+=11)r(x,y,5,5,gold);
}
// Visible sky is independent of the movement limits for cats and birds.
// Scanlines follow the inner curtain hem on the original room sprite.
const curtainEdges=[[132,231],[132,231],[131,232],[131,232],[131,232],[130,233],[130,233],[129,234],[129,234],[128,235],[128,235],[128,235],[127,236],[127,236],[127,236],[126,237],[125,238],[125,238],[124,239],[123,240],[123,240],[122,241],[121,242],[121,242],[120,243],[119,244],[119,244],[118,245],[117,246],[117,246],[116,246],[114,248],[113,249],[112,250],[110,252],[110,253],[109,253],[107,255],[106,256],[106,256],[106,256],[106,256],[106,256],[106,256],[106,257],[106,257],[107,256],[107,256],[107,256],[108,255],[108,255],[109,254],[109,254],[110,253],[110,253],[110,253],[111,252],[111,252],[112,251],[112,251],[113,250],[113,250],[113,250]];
function windowGlass(id){
 if(id==='garden')return {left:120,right:254,top:5,sill:82,mid:187};
 if(id==='loft'||id==='house')return {left:61,right:id==='loft'?160:147,top:0,sill:63,mid:id==='loft'?111:104};
 return {left:106,right:257,top:0,sill:63,mid:181};
}
function throughWindow(id,night,draw){
 const glass=windowGlass(id),{left,right,top,sill,mid}=glass;
 g.save();g.beginPath();
 if(id==='garden')g.rect(left,top,right-left,sill-top);
 else if(id==='loft'||id==='house'){
  for(let y=top;y<sill;y++){
   const inset=Math.ceil(y<10?21-.6*y:y<25?15-.6*(y-10):y<40?6-(y-25)/3:1+(y-40)*.27);
   const x=Math.max(left+inset,y>=43?y<60?79:90:left);
   g.rect(x,y,right-inset-x,1);
  }
 }else curtainEdges.forEach(([a,b],y)=>g.rect(a,y,b-a,1));
 g.clip();g.save();draw(glass);g.restore();
 if(id==='garden'){
  r(184,5,6,77,night?'#392c45':'#743c2b');
  r(185,5,4,77,night?'#75516a':'#bc6d3e');
  r(185,5,1,77,night?'#9a7180':'#f3ad63');
  r(188,5,1,77,night?'#58394f':'#9a4a2d');
 }else{
  const base=night?'#504264':'#e4ceaa',light=night?'#685477':'#fff3ca';
  r(mid-4,0,8,63,base);r(mid-4,0,5,63,light);
  r(left,31,right-left,4,light);r(mid+1,31,3,4,base);
 }
 g.restore();
}
function windowSky(id,i,rural=false){
 throughWindow(id,i===3,({left,right,top,sill})=>{
 if(id==='garden'&&i<3){
  if(i===2){g.globalAlpha=.4;r(left,top,right-left,sill-top,'#f68f46')}
  return;
 }
 g.translate(left,top);g.scale((right-left)/151,(sill-top)/63);g.translate(-106,0);
 const sets=[
 ['#75c5ef','#ffebaa','#fff6ce','#81ac5b','#53945a'],
 ['#3aaceb','#bbefff','#fffcde','#7ac653','#349775'],
 ['#b2709b','#ffb259','#ffe8a9','#bb6255','#814663'],
 ['#202045','#464c88','#ffe9a5','#393b65','#242444']
 ];
 let [a,b,c,d,e]=sets[i];
 for(let y=0;y<65;y+=5){
  r(82,y,187,5,a);g.globalAlpha=Math.min(1,Math.floor(y/10)*.19);r(82,y,187,5,b);g.globalAlpha=1
 }
 if(i===3){
  for(let [x,y] of [[139,13],[154,24],[193,7],[202,40],[229,26],[165,40],[134,42],[209,19]]){r(x,y,2,2,c);if(x===139||x===202){r(x-2,y,6,1,c);r(x,y-2,1,6,c)}}
  oval(217,13,8,8,c,c);oval(220,10,7,7,'#29294f','#29294f');
 }else{
  let x=[134,199,220][i],y=[35,11,43][i];oval(x,y,10,10,c,c)
  for(let [cx,cy] of [[122,18],[196,24],[143,37]]){r(cx,cy,32,3,c);r(cx+7,cy-3,17,3,c);r(cx+11,cy-5,7,2,c)}
 }
 if(rural&&id==='house')return countryView(i);
 for(let n=0;n<20;n++){
  let x=96+n*9,y=46+(n*13%9)+Math.round(Math.sin(n*1.7)*4);
  r(x,y,11,63-y,d);r(x+2,y-3,6,4,d);r(x,y+4,11,62-y,e);
 }
 });
}
// Draw under the room light and behind the occupants. A crease breaks the
// existing blanket pattern; fur follows the coat of the resident cat.
function drawHomeTrace(id,v){
 if(!id||id==='wait')return;
 const coat=coatFor(v.coatId),fur=coat.fur;
 if(id==='roll'){
  // The raised edge and tucked corner share the plaid of the bed.
  const folds=[0,3,8,10,9,7,5,4,6,11,14,14,10,5,2,0];
  for(let i=0;i<folds.length;i++){
   const x=39+4*i,h=folds[i],y=331-h;
   const rising=i&&h>folds[i-1];
   r(x,y,4,h+27,rising?'#228e87':'#30bda2');
   r(x,y,4,2,ink);r(x,y+2,4,2,rising?'#228e87':'#9aecd2');
   r(x,y+8,4,3,'#95e5c7');r(x,351-Math.round(h*.6),4,3,'#91dbc2');
   if(i%4===3)r(x,y+3,2,355-y,'#91dbc2');
  }
  for(const [x,y,w] of [[65,318,4],[68,317,5],[72,315,3],[74,312,2]]){
   r(x,y+1,w,1,coat.stripe);r(x,y,w,1,fur);
  }
 }else if(id==='pillow'){
  // Slightly squashed sides and two seams pulled towards the hollow.
  block(14,309,44,23,'#ffdfad','#a66445');
  r(17,311,38,14,'#fff9df');r(20,324,32,4,'#ffedc8');
  r(22,315,28,8,'#e9b982');r(26,314,20,11,'#e9b982');
  r(27,317,19,8,'#f7d6a9');r(31,324,11,2,'#fff7d9');
  for(const x of [18,48]){
   r(x,314,6,2,'#daa27c');r(x,323,6,2,'#e2b283');
  }
  r(34,318,6,1,coat.shade);r(39,317,3,1,fur);
 }else if(id==='hide'){
  // A shirt that was folded flat this morning.
  r(53,339,49,3,'#205265');
  block(55,316,44,24,'#5177b7');block(61,309,32,24,'#698fd6');
  r(64,311,26,14,'#8ab7ef');r(70,311,14,4,'#284574');r(73,315,8,2,'#eaf7ff');
  r(57,319,4,10,'#6897e6');r(93,319,4,10,'#6897e6');
  r(63,323,28,3,'#fff7e2');r(57,326,5,3,'#e8e4eb');r(92,326,5,3,'#e8e4eb');
  r(65,330,24,6,'#4463a4');r(70,332,14,6,ink);r(73,330,8,2,ink);
 }else if(id==='nap'){
  // The little ring of hairs sits on the bare wood beside the laptop.
  const hairs=[[216,312,6,1],[223,312,3,2],[227,314,3,2],[212,315,3,2],
   [210,318,2,4],[210,324,1,5],[212,331,2,4],[215,335,5,2],[221,336,5,1],
   [224,333,3,2],[226,328,2,3],[228,320,1,4],[217,316,3,1],[215,328,2,3],
   [218,332,4,1],[224,316,3,1],[219,329,4,1],[222,328,2,1]];
  for(const [x,y,w,h] of hairs){
   r(x+1,y+1,w,h,coat.stripe);r(x,y,w,h,(x+y)%3?fur:coat.bib);
  }
 }else if(id==='dash'){
  g.save();g.translate(294,134);g.rotate(-.19);
  r(-33,-11,70,28,'#632e3877');
  for(let y=-10;y<13;y+=4)r(-38,y,76,2,'#ffe7ad');
  block(-34,-14,68,28,'#b75146','#673447');
  r(-31,-11,62,2,cream);r(-31,9,62,2,cream);
  for(const x of [-26,24])r(x,-9,2,18,'#ffad65');
  for(const x of [-13,0,13]){
   r(x-2,-4,4,8,'#ffc568');r(x-4,-2,8,4,'#ffc568');
  }
  for(let i=0;i<6;i++)r(21+2*i,-12,2,12-2*i,'#ffbe87');
  g.restore();
 }
}
function windowPeriod(clock){
 const hour=clock/3600%24;
 return hour<6||hour>=18?3:hour<11?0:hour<16?1:2;
}
function roomBase(residence='studio',rug=0,v=s,trace=''){
 const annex=residence==='loft'||residence==='house';
 const tower=!!(v&&displayedGoods(v).tower);
 if(residence==='garden')gardenRoom();
 else {studioRoom(rug);if(annex)homeTrim(residence,tower)}
 const clock=v?.clock,period=windowPeriod(clock);
 if(Number.isFinite(clock)||annex||residence==='garden')windowSky(residence,Number.isFinite(clock)?period:0,v?.budget?.rural);
 // Bed at the bottom left, with a folded blanket.
 block(3,302,114,65,'#9d5036');block(7,306,106,57,'#f4a362');block(10,307,100,49,cream);
 block(16,312,40,22,'#fff7df','#af6951');block(12,331,96,30,'#28ad9c');
 for(let i=22;i<108;i+=15)r(i,334,2,24,'#91dbc2');
 r(14,339,92,3,'#91dbc2');r(14,351,92,3,'#91dbc2');
 // Desk and laptop
 block(205,304,151,60,'#a25235');block(205,301,151,54,'#d97c3d');r(208,304,145,45,'#efa452');
 block(232,294,63,35,'#344158');r(237,298,53,26,'#82d9df');r(237,298,53,5,'#30839d');
 r(240,306,26,15,cream);r(244,309,19,2,'#bb755a');r(244,314,15,2,'#bb755a');r(269,309,15,9,'#529fb7');
 block(228,326,71,19,'#999ba7');
 for(let y of [329,334])for(let x=233;x<293;x+=7)r(x,y,5,3,'#413750');
 r(256,339,16,3,'#dddaca');
 const display=v&&typeof careerDisplay==='function'&&careerDisplay(v,'home');
 const book=display?329:324;
 block(book,313,23,30,red);r(book+3,316,16,6,cream);
 if(display)drawDeskSouvenir(g,display,313,335);
 else{block(306,313,13,17,cream);r(308,316,9,4,'#763e30')}
 drawHomeTrace(trace,v);
 // A low bookcase in the opposite corner
 if(!annex){
 g.save();
 if(tower)g.translate(-104,0);
 block(204,81,72,29,'#b36a37');r(208,85,64,21,'#632f36');
 for(let i=0;i<8;i++)r(209+i*8,87+i%3*3,6,18-i%3*3,[red,cream,aqua,gold][i%4]);
 r(204,80,72,5,residence==='one'||residence==='two'?residences[residence].wall:'#ec9a4b');
 if(residence==='two')for(const x of [226,250])r(x,85,3,21,'#bb764d');
 g.restore();
 }
 if(Number.isFinite(clock)){
  if(period===2)washColor('#f27437',.16);
  if(period===3)washColor('#1d1747',.32);
  if(typeof drawWallClock==='function')drawWallClock(clock);
 }
}
function floorHint(t){
 const x=165,y=242;
 const pulse=t%1.5/1.5;
 g.save();
 g.strokeStyle=gold;g.lineWidth=2;g.globalAlpha=1-pulse;
 g.beginPath();g.arc(x,y,9+23*pulse,0,Math.PI*2);g.stroke();g.restore();
 block(x-5,y-5,10,10,gold);
 // Pixel finger on the rug, never on the object the cat is looking at.
 g.save();g.translate(x+1,y+2+Math.round(Math.abs(Math.sin(t*3))*5));
 block(-3,-2,9,21,cream);block(-3,9,23,16,cream);block(-9,12,10,9,cream);
 r(-5,14,20,5,cream);r(-1,7,5,8,cream);
 r(6,9,2,5,ink);r(12,10,2,5,ink);
 block(0,22,18,8,shirt.blue);g.restore();
}
function littleWand(tip,sign,tilt=0){
 g.save();g.translate(Math.round(tip.x),Math.round(tip.y));g.scale(sign,1);g.rotate(tilt);
 r(0,-2,33,4,ink);r(1,-1,32,2,'#ffa75b');block(22,-5,16,10,gold);
 r(25,-3,2,6,'#d07339');r(30,-3,2,6,'#d07339');
 g.save();g.rotate(-Math.PI/2);g.scale(.49,.49);plume({x:0,y:0,angle:0});g.restore();
 g.restore();
}
function drawFloorWand(s){
 const {tip,sign,tilt}=floorWand(s);
 littleWand(tip,sign,tilt);
}
function sparrow(l,t,view){
 const f=l.phase,elapsed=l.time;
 if(!['notice','window','chatter','watchSky'].includes(f))return;
 const land=f==='notice'?Math.min(1,elapsed/.72):1,leave=f==='watchSky'?Math.min(1,elapsed/.62):0;
 if(leave>=1)return;
 const hop=f==='chatter'?clamp((elapsed-1.75)*2.3,0,1):leave?1:0;
 const x=view.left+18+(land-hop)*(view.right-view.left-38)-leave*60;
 const y=view.sill-10-(1-land)*50-leave*80-14*Math.sin(Math.PI*hop);
 g.save();g.translate(Math.round(x),Math.round(y));
 for(const d of [0,5])r(d-2,5,2,5,'#67303c');
 r(5,-1,12,4,ink);r(7,-3,11,4,ink);r(8,-2,9,2,'#745875');
 oval(1,0,10,8,'#fff0c7');oval(-6,-6,7,7,'#674253');
 r(-16,-5,5,3,'#ff9a2e');r(-9,-8,3,3,cream);
 const flap=land<1||leave>0?Math.round(8*Math.sin(t*23)):0;
 oval(4,-3+flap,7,5,'#9a6146');r(1,-3+flap,7,2,'#efab58');
 g.restore();
}
function hopHeight(t){
 const q=clamp((t-.13)/.52,0,1);
 return 33*4*q*(1-q);
}
function standAtKnee(s){
 const {cat:c,life:l}=s,u=l.time;
 const reach=smooth(u,.04,.41)*(1-smooth(u,1.52,1.98));
 const rise=Math.round(reach*23),x=Math.round(reach*10);
 shadow(c.x,c.y,22,5);
 g.save();g.translate(Math.round(c.x),Math.round(c.y));g.scale(l.right?-roomCatScale:roomCatScale,roomCatScale);
 // The feet stay planted while the pelvis and shoulder blades rise.
 const curl=Math.round(6*Math.sin(u*5));
 limb(16,-17,48,-9,6);limb(48,-9,60,-21+curl,6);limb(60,-21+curl,57,-36+curl,6,catStyle.stripe);
 for(const inset of [0,2]){
  const col=inset?catStyle.fur:ink;
  oval(11,-23,21-inset,22-inset,col,col);
  oval(6-x,-30-rise,20-inset,24-inset,col,col);
  limbLayer(11,-25,4-x,-29-rise,16-inset,col);
 }
 oval(-8-x,-28-rise,7,18,catStyle.bib,catStyle.bib);
 markCat('standing');
 oval(15,-15,14,14,catStyle.fur);paw(9,-3);paw(24,-4);
 const endX=-23-Math.round(23*reach),endY=-4-Math.round(39*reach);
 limb(-9-x,-26-rise,endX+3,endY-5,6,catStyle.shade);paw(endX+2,endY-5);
 bentForeleg(-4-x,-29-rise,-13-x,-17-rise,endX,endY+4);
 paw(endX,endY+4);
 face(-16-x,-51-rise,u>.92&&u<1.18,.12+.22*reach);
 g.restore();
 if(u>.5&&u<1.37)bubble('ちょいっ',c.x,c.y-77);
}
function chatting(m,t){
 return m==='chatter'?t%1.5<.85:t<.84||t>=1.16&&t<1.57||t>=2&&t<2.17;
}
function roomHand(s){
 if(mediaFraming.get(g.canvas)==='crop')return;
 const {life:l,p}=s,t=l.time,bite=l.phase==='roomNip',rub=l.phase==='headRub';
 const reach=smooth(t,0,.27)*(1-smooth(t,bite?.49:1.72,bite?.79:2.1));
 const stroke=rub||bite?0:Math.sin(t*6.4)*5;
 const x=-6+reach*((bite?21:25)+stroke),y=-18-reach*(bite?-3:rub?11:14);
 // Move the visible arm from its resting shoulder. Mirror the sleeve,
 // wrist and fingers together when the cat approaches from the other side.
 g.save();g.translate(Math.round(p.x),Math.round(p.y));g.scale(l.right?-1:1,1);
 limb(-6,-27,x,y,6,shirt.blue);
 g.translate(x,y);g.rotate(1.47*(1-reach)+(bite?.36:.1)*reach);
 r(-3,-4,2,8,shirt.stripe);
 g.scale(.55+.45*reach,1);
 shape([1,-3,7,-4,13,-2,14,0,13,2,9,2,7,4,3,3,1,2],shirt.skin,ink,1.8);
 r(4,-2,5,1,'#ffebbf');r(6,1,4,1,'#ca754f');
 g.restore();
}
// Limit the swat in cat coordinates so distance and growth cannot stretch the leg.
function raisedForeleg(near,lift,punch,groom,targetX,targetY){
 const lerp=(a,b,t)=>a+(b-a)*t;
 const sx=near?-14:-21,sy=-28-4*lift;
 const dx=Math.min(targetX,-31)-sx,dy=clamp(targetY,-16,-7)-sy;
 const reach=Math.sqrt(32**2-dy**2);
 const px=lerp(-25-12*lift,sx+Math.max(dx,-reach),punch);
 const py=lerp(-5-11*lift-8*groom,sy+dy,punch);
 const bend=lift*(1-punch);
 const wristX=px+2+3*bend,wristY=py-3-4*bend;
 const elbowX=lerp(-21-5*lift,(sx+wristX)/2,punch);
 const elbowY=lerp(-19-7*lift,(sy+wristY)/2+3,punch);
 return {sx,sy,elbowX,elbowY,wristX,wristY,px,py};
}
// The facing shoe spans 1..15 pixels from the owner's centre. Step into
// range with the whole body, keeping the paw and shoe in world coordinates.
function swatStep(c,p,sign,z,near,t){
 const strike=smooth(t,.09,.22)-smooth(t,.34,.57);
 const windup=smooth(t,0,.09)-smooth(t,.09,.22);
 const gap=(Math.round(c.x)-Math.round(p.x))*sign;
 const reach=(near?41:47)*z;
 // Aim the far paw at the toe so only its leading edge disappears.
 const contact=near?11:15;
 const x=clamp(gap-clamp(gap,(near?6:contact)+31*z,contact+reach),-22,22);
 const y=clamp(Math.round(p.y)-5+15*z-Math.round(c.y),-19,19);
 return {strike,contact,x:Math.round(c.x)+sign*(3*windup-x*strike),y:Math.round(c.y)+y*strike};
}
// Coordinates are relative to planted feet. Keep the hovering paw clear
// of the chest and its own shadow even at the kitten's scale.
function unfinishedStep(s){
 const {cat:c,life:l,p}=s,t=l.time,m=l.phase.slice('heldPaw'.length),z=roomCatScale;
 const hold=pawStops.includes(m),near=l.round%2===0;
 const release=m==='Watch'?1.33:m==='Punch'?.52:m==='Lick'?1.38:.02;
 const lift=hold?smooth(t,0,pawRaiseTime):1-smooth(t,release,release+.28);
 const sign=l.right?-1:1;
 const step=m==='Punch'?swatStep(c,p,sign,z,near,t):null;
 const punch=step?.strike??0;
 const groom=m==='Lick'?smooth(t,0,.35)-smooth(t,1.23,1.54):0;
 const gaze=m==='Foot'?smooth(t,.67,1.35):m==='Watch'?1:0;
 const x=Math.round(step?.x??c.x),y=Math.round(step?.y??c.y);
 g.save();g.translate(x,y);g.scale(sign*z,z);
 shadow(5,0,37,6);
 const fur=catStyle.fur,shade=catStyle.shade;
 // A still body and a small flick at the tip.
 const tip=5*Math.sin(s.catTime*3.7);
 for(let edge=0;edge<2;edge++)for(let i=0;i<=22;i++){
  const u=i/22,x=31+24*Math.sin(u*2.35)+tip*u**4,y=-32-49*u-5*Math.sin(Math.PI*u);
  const col=edge?tailColour(i):ink;
  oval(x,y,edge?6:8,edge?6:8,col,col);
 }
 const {sx,sy,px,py,elbowX,elbowY,wristX,wristY}=raisedForeleg(
  near,lift,punch,groom,((Math.round(p.x)-x)*sign+(step?.contact??0))/z,(Math.round(p.y)-5-y)/z);
 shadow(px,0,8,2);
 function fore(active,colour){
  if(!active){limb(-13,-27,-14,-7,8,colour);paw(-16,-5);return}
  for(const inset of [0,2]){
   const col=inset?colour:ink;
   limbLayer(sx,sy,elbowX,elbowY,8-inset,col);
   limbLayer(elbowX,elbowY,wristX,wristY,7-inset,col);
   limbLayer(wristX,wristY,px,py,6-inset,col);
  }
  toes();
 }
 function toes(){
  g.save();g.translate(px,py);g.rotate(-.62*lift*(1-punch));paw(0,0);g.restore();
 }
 limb(21,-22,14,-7,8,shade);paw(12,-6);
 fore(!near,shade);
 oval(5,-33,37,19,fur);oval(-5,-24,15,7,catStyle.bib,catStyle.bib);
 markCat('sideJump',-41);
 oval(29,-29,13,16,fur);limb(30,-25,34,-7,8);paw(32,-5);
 oval(-23,-36,10,11,catStyle.bib,catStyle.bib);
 if(!near)fore(false,fur);
 limb(-35,-34,-9,-34,4,red);oval(-23,-31,3,4,gold);
 // Keep the near shoulder over the bell but behind the chin.
 if(near)fore(true,fur);
 shoulderFur(near?sx:-13,near?sy:-27,8,2,-2);
 const look=hold?smooth(t,.15,.5):lift;
 g.save();g.translate(-26-6*groom,-46-3*look+6*groom+3*punch);
 g.rotate(-.08*look-.13*gaze+.22*groom);
 const lids=groom>.6?1:hold&&l.round%3!==1?replyBlink(t-.36):0;
 face(0,0,lids,0,groom*(1+2*Math.sin(t*16)));
 g.restore();
 if(groom>.45)toes();
 g.restore();
 // Only the facing shoe occludes the far paw. Keep the rest of the
 // owner behind the cat, including during the windup and withdrawal.
 if(step&&!near&&!s.house?.seated){
  const stride=s.target?Math.round(2.5*Math.sin(s.catTime*19)):0;
  g.save();g.translate(Math.round(p.x),Math.round(p.y)-Math.abs(stride));g.scale(sign,1);
  ownerShoe(1,-8+stride);g.restore();
 }
 if(punch===1){
  const tip=x+sign*px*z,h=y+py*z;
  for(const d of [-1,1]){
   r(tip+3*d,h-7,2,2,gold);
   r(tip+5*d,h-9,2,2,cream);
  }
 }
}
function drawLivingCat(s){
 const l=s.life,phase=l.phase,c=s.cat,t=s.catTime,u=l.time;
 if(phase==='legWash'||phase==='legLook')return legGroomPose(c,u,phase);
 if(phase.startsWith('heldPaw'))return unfinishedStep(s);
 if(pawPhases.includes(phase)){
  shadow(c.x,c.y,26*lifeSize(s),5);
  cat(c.x,c.y,8+Math.floor(t*(phase==='pawRun'?17:10))%4,roomCatScale,l.right);return;
 }
 if(extraPhases.includes(phase))return momentArt(s);
 if(housePhases.includes(phase))return houseCat(s);
 if(phase==='stand')return standAtKnee(s);
 const moving=touchRoutes[phase]||['seekOwner','approachKnee','flee','window','zoom','dash','carry','fetch','rub','pounce','returnBowl'].includes(phase);
 const d=l.right?1:-1;
 const pace=buildOf(s).pace;
 let frame=moving?8+Math.floor(t*11*pace)%4:Math.floor(t*3)%8;
 let up=moving?Math.sin(t*21*pace)*1.5:0;
 let label='';
 if(phase==='hop'){
  frame=u<.13?20:u<.65?22:u<.77?19:0;
  up=-hopHeight(u);
  if(u>.19&&u<.71)label='ぴょん';
 }
 if(phase==='flee')label='サッ';
 if(phase==='peek'){frame=0;up=-2;label='ん？'}
 if(phase==='notice')label='ピッ';
 let offset=0,angle=.29;
 if(phase==='chatter'||phase==='watchSky'){
  const active=chatting(phase,u);
  frame=active&&Math.floor(u*12)%2===0?16:0;up=frame===16?0:-2;
  if(active)label=phase==='chatter'?'カカカッ':u<1?'カカッ…':u<2?'カッ…':'カ…';
  if(phase==='watchSky')angle-=.27*u/2.65;
 }
 if(phase==='softStroke'||phase==='headRub'){
  const lean=smooth(u,.1,.43)*(1-smooth(u,1.7,2.13));
  frame=lean>.38?5:1;
  if(phase==='headRub'){offset=d*lean*(4-3*Math.cos(u*7));up=-lean*(2+2*Math.sin(u*7))}
  if(u>.42&&u<1.44)label=phase==='headRub'?'すりっ':'……♪';
 }
 if(phase==='roomNip'||phase==='ankle'){
  const snap=smooth(u,.19,.32)*(1-smooth(u,.51,.77));
  offset=d*snap*(phase==='ankle'?13:6);up=-3*Math.sin(snap*Math.PI);
  frame=snap>.7?20:17;
  if(u>.31&&u<.99)label=phase==='ankle'?'ガブッ！':'かぷっ';
 }
 if(phase==='droop'){
  frame=u<.34?17:u<.58?19:20;
  if(u>.6)label='しょぼん…';
 }
 if(phase==='protest'){
  frame=u%1.5<.44?16:0;angle=.3;
  if(u%1.5<.85)label=u<1?'にゃあぁ…！':'にゃーっ！';
 }
 if(phase==='stare'){
  frame=u<.19?17:u>3.45?5:0;up=-2;
  if(phase==='stare'&&u<1)label='ピタッ';
 }
 if(phase==='offer'){
  frame=u%2.2<.85?19:1;
  if(u>1&&u<2.35)label='にゃっ';
 }
 if(phase==='carry')frame=8+Math.floor(t*9)%4;
 if(phase==='pounce'){frame=22;up=-11*Math.sin(clamp(u/.42,0,1)*Math.PI)}
 if(phase==='swat'){frame=23;if(u<.56)label='ていっ'}
 if(phase==='swat'&&u>.3){
  shadow(c.x,c.y,27,5);
  roomPounce(c,l.right,u-.3);
  return;
 }
 if(phase==='zoom'||phase==='dash')label='ダダダッ';
 if(phase==='settle'){frame=30;up=Math.sin(u*5)*2;if(u>.55&&u<1.6)label='すりっ'}
 if(phase==='wash'||phase==='afterPetWash'){
  wash(c.x,c.y,u,l.right,roomCatScale,flehmenTime(s,'groom'));
 }else{
  shadow(c.x,c.y,phase==='hop'?27+up*.32:27,5);
  const lookingBack=phase==='protest'&&u>.87&&u<1.48;
  const tilt=phase==='stare'||phase==='chatter'||phase==='watchSky'||phase==='protest';
  const facing=lookingBack?c.x<165:l.right;
  if(tilt){
   // Lift the muzzle while leaving all four paws on the floor.
   g.save();g.translate(Math.round(c.x),Math.round(c.y+up));g.scale(facing?-roomCatScale:roomCatScale,roomCatScale);
   g.beginPath();g.rect(-14,-115,92,131);g.rect(-80,-25,68,42);g.clip();
   cat(0,0,frame,1);g.restore();
   g.save();g.translate(c.x,c.y+up);g.scale(facing?-roomCatScale:roomCatScale,roomCatScale);
   face(-26,-49,frame===5,angle,frame===16?(phase==='protest'?3:1):0);g.restore();
  }else cat(c.x+offset,c.y+up,frame,roomCatScale,l.right);
  if(phase==='droop'&&u>.48){
   for(let i=0;i<3;i++)r(c.x+d*15+i*4-6,c.y-47+Math.floor(u*8)%4,2,7-i,'#44659d');
  }
  if((phase==='ankle'||phase==='roomNip')&&u>.31&&u<.58){
   const x=c.x+offset+d*15,y=c.y-18;
   for(let i=-1;i<=1;i++)r(x+d*(10-4*Math.abs(i)),y+i*10,4,5,gold);
  }
 }
 if(phase==='carry')littleWand(carriedWand(s),d,.42+Math.sin(t*13)*.1);
 if(label)bubble(label,phase==='chatter'?83:c.x,c.y-73+Math.min(up,0));
}
function trapClose(s){
 return s.life.phase==='wormTrap'&&s.life.time>=trapGrab;
}
// Keep the raised paw in place while the head comes up to meet the caller.
function legCamera(s){
 const l=s.life;
 if(s.scene!=='room'||l.phase!=='legLook'||s.flow||s.chore)return null;
 const z=1+2.65*(smooth(l.time,.85,1.65)-smooth(l.time,4.15,5.2));
 if(z===1)return null;
 const size=360/z;
 return {z,x:clamp(s.cat.x-size/2,0,360-size),y:clamp(s.cat.y-27*lifeSize(s)-size/2,0,360-size)};
}
function legGroomPose(c,t,phase){
 const called=phase==='legLook',end=legGroomEnd(phase);
 const up=smooth(t,0,.65)*(1-smooth(t,end-.68,end));
 const look=called?smooth(t,.69,1.13)-smooth(t,4.3,4.87):0;
 const bend=up*(1-look),lick=Math.max(0,Math.sin(8*t))*bend;
 const fur=catStyle.fur,bib=catStyle.bib;
 g.save();g.translate(Math.round(c.x),Math.round(c.y));g.scale(roomCatScale,roomCatScale);
 shadow(1,0,45,7);
 // The tail passes behind the seat and curls out on the opposite side.
 for(const border of [true,false]){
  for(let i=0;i<=24;i++){
   const u=i/24,tip=smooth(u,.64,1);
   const x=12+62*u-4*tip,y=-22+4*Math.sin(Math.PI*u)-tip*(5+2*Math.sin(t*2));
   const size=7-tip-(border?0:2),colour=border?ink:tailColour(i);
   oval(x,y,size,size,colour,colour);
  }
 }
 // Far hind foot and the foreleg bracing on the floor.
 limb(4,-17,47,-13,8);paw(51,-12);
 limb(18,-41,31,-9,8);paw(33,-6);
 // Rotate the thigh and lower leg about the hip, unfolding the ankle last.
 const thigh=-.18+1.33*up,shin=.53+.84*up,ankle=.2+1.61*up;
 const kx=-23-22*Math.cos(thigh),ky=-16-22*Math.sin(thigh);
 const hx=kx-21*Math.cos(shin),hy=ky-21*Math.sin(shin);
 const x=hx-24*Math.cos(ankle),y=hy-24*Math.sin(ankle);
 // Outline the whole silhouette before filling, tapering from haunch to paw.
 for(const border of [true,false]){
  // Fill the seat and leg together so the hip has no interior outline.
  const colour=border?ink:fur;
  const radius=border?32:30;
  oval(-5,-30,radius,radius,colour,colour);
  oval(-17,-16,radius-13,radius-15,colour,colour);
  function taper(ax,ay,bx,by,base,tip){
   for(let i=0;i<=14;i++){
    const u=i/14,radius=base+(tip-base)*u-(border?0:2);
    oval(ax+(bx-ax)*u,ay+(by-ay)*u,radius,radius,colour,colour);
   }
  }
  taper(-23,-16,kx,ky,16,12);
  taper(kx,ky,hx,hy,12,8);
  taper(hx,hy,x,y,8,7);
 }
 // The fold along the thigh follows the knee.
 const fold=-27+10*up;
 // The inner edge overlaps the back, then fades into the belly at the hip.
 const edgeX=hx+7*Math.sin(shin)+2*Math.cos(shin),edgeY=hy-7*Math.cos(shin)+2*Math.sin(shin);
 const kneeX=kx+11*Math.sin(shin),kneeY=ky-11*Math.cos(shin);
 g.beginPath();
 g.moveTo(edgeX,edgeY);
 g.quadraticCurveTo(kneeX,kneeY,fold+5,-9);
 g.quadraticCurveTo(kneeX+7,kneeY,edgeX,edgeY);
 g.fillStyle=catStyle.shade;g.fill();
 g.beginPath();
 g.moveTo(edgeX,edgeY);
 g.quadraticCurveTo(kneeX-1,kneeY,fold-2,-25);
 g.quadraticCurveTo(kneeX+2,kneeY,edgeX+1,edgeY);
 g.fillStyle=ink;g.fill();
 // Keep the bib on the chest side of the near foreleg, even at full lean.
 const lean=2*bend;
 g.beginPath();
 g.moveTo(1,-50);
 g.lineTo(-3+lean,-33);
 g.lineTo(12,-11);
 g.quadraticCurveTo(25,-23,23,-40);
 g.closePath();g.fillStyle=bib;g.fill();
 // The near shoulder merges into the coat under the chin. The wrist stays planted.
 g.beginPath();
 g.moveTo(-12+lean,-35);
 g.quadraticCurveTo(-13+lean,-29,-9+lean,-23);
 g.lineTo(6,-2);
 g.lineTo(17,-5);
 g.quadraticCurveTo(9,-22,6+lean,-30);
 g.quadraticCurveTo(3+lean,-37,4+lean,-42);
 g.save();
 g.strokeStyle=ink;g.lineWidth=2.5;g.stroke();
 g.lineTo(-7+lean,-49);g.quadraticCurveTo(-16+lean,-46,-12+lean,-35);
 g.fillStyle=fur;g.fill();
 g.clip();
 r(-12+lean,-30,8,3,catStyle.tailBand);
 r(-10+lean,-25,6,2,catStyle.tailBand);
 g.restore();
 paw(13,-2);
 g.save();g.translate(kx,ky);g.rotate(thigh-Math.PI/2);
 r(-11,-4,7,3,catStyle.tailBand);r(-11,2,5,3,catStyle.tailBand);g.restore();
 g.save();g.translate(x,y);g.rotate(ankle-Math.PI/2);
 oval(0,0,9,12,catStyle.socks);
 oval(0,3,4,4,'#ef9396','#a85863');
 for(const i of [-1,0,1])oval(i*5,-6+Math.abs(i)*2,2,2,'#f8a4a7','#a85863');
 g.restore();
 face(11-13*bend,-62+24*bend+4*lick,bend>.4||called&&t>3.87&&t<4.01,-.47*bend,5*lick);
 g.restore();
}
function awardBoxPose(s){
 const {cat:c,age:t}=s;
 g.save();g.translate(c.x,c.y);
 // The shield stands just outside the velvet case, leaving the lining for the cat.
 r(-71,6,31,4,'#562d4655');r(-73,-27,31,35,ink);r(-71,-25,27,31,'#a74736');
 r(-69,-23,23,25,'#782c36');r(-66,-21,17,13,'#ffcb5d');
 for(let i=0;i<4;i++)r(-65+i*2,-8+i*2,15-4*i,2,'#ffcb5d');
 r(-63,-18,11,8,'#146661');r(-60,-10,5,3,'#146661');
 r(-59,-16,3,4,cream);r(-61,-15,7,2,cream);
 r(-72,5,29,2,'#61283d');r(-67,2,19,3,'#ffe195');
 // Raised lid, gold trim, shadow and inner well.
 r(-34,10,74,7,'#562d4670');r(-36,-48,72,52,ink);r(-34,-46,68,48,'#713148');
 r(-32,-44,64,44,'#f5be64');r(-30,-42,60,41,'#a13c54');r(-27,-39,54,36,'#8c3148');
 r(-38,-16,76,27,ink);r(-36,-14,72,24,'#ffcd75');r(-34,-12,68,21,'#551f38');
 shadow(0,1,27*lifeSize(s),5);
 g.save();g.translate(-scratchBowl.x,-scratchBowl.y+4);
 bowlPose({phase:'bowlSleep',time:t,right:true},{kind:'nap',wake:t<1.8},roomCatScale/.56);
 g.restore();
 r(-38,0,76,15,ink);r(-36,2,72,11,'#9f3c52');r(-36,2,72,2,'#ffce76');
 r(-36,10,72,3,'#782a41');r(-6,1,12,8,ink);r(-5,2,10,6,'#ffce76');r(-2,4,4,2,'#9b5028');
 g.restore();
 if(t>.6&&!s.flow){
  if(t<1.9)bubble('すっぽり',c.x,c.y-66);
  else bubble('……そっちか。',s.p.x-19,s.p.y-47,'right');
 }
}
function awardCatPose(s){
 if(s.house.awardBox)return awardBoxPose(s);
 const {cat:c,age:t}=s;
 g.save();g.translate(c.x,c.y);
 r(-47,-25,98,49,'#562d4655');
 r(-49,-28,98,49,ink);r(-48,-27,96,47,cream);
 r(-46,-25,92,43,'#cb842e');r(-44,-23,88,39,'#fffae4');
 for(const dx of [-42,38])for(const dy of [-21,10])r(dx,dy,4,4,'#cb842e');
 for(let i=0;i<3;i++)r(-36,3+i*4,55-i*6,2,'#867360');
 r(30,1,11,11,red);r(32,3,7,7,cream);
 r(34,4,2,6,red);r(33,6,5,2,red);
 shadow(0,1,28*lifeSize(s),5);
 g.translate(-scratchBowl.x,-scratchBowl.y+4);
 bowlPose({phase:'bowlSleep',time:t,right:true},{kind:'nap',wake:t<1.8},roomCatScale/.56);
 g.restore();
 if(t>.6&&!s.flow){
  if(t<1.9)bubble('すとん',c.x,c.y-65);
  else bubble('…それ、賞状だよ',s.p.x-19,s.p.y-47,'right');
 }
}
function drawRoom(s){
 const previous=roomCatScale,previousAge=roomAge;
 roomAge=ageOf(s);
 roomCatScale=.54*lifeSize(s);
 try{
  if(typeof drawHolidayRoom==='function'&&holidayActive(s))return drawHolidayRoom(s);
  const cam=legCamera(s);
  if(cam){
   g.save();g.scale(cam.z,cam.z);g.translate(-cam.x,-cam.y);
   try{paintRoom(s)}finally{g.restore()}
  }else paintRoom(s);
 }finally{roomCatScale=previous;roomAge=previousAge}
}
function drawRoomInterior(s){
 const {meal:m,catTime:t}=s;
 const skid=s.life.phase==='rug-skid'?21*(smooth(s.life.time,.65,1.12)-smooth(s.life.time,2.3,3)):0;
 roomBase(s.residence,skid,s,homeTrace(s));hallway(s.life.phase==='hallClosed'?{door:'shut'}:s.house);parcel(s.house);sofaAndPillow(s);storyRoom(s);drawGoods(s);
 if(typeof drawLivingDevices==='function')drawLivingDevices(s);
 if(typeof drawSeasonUnit==='function')drawSeasonUnit(s);
 if(typeof drawSocialAwards==='function')drawSocialAwards(s);
 if(s.house.tatamiMarks)for(let i=0;i<3;i++){
  r(tatamiAt.x-23+i*2,tatamiAt.y-5+i*3,9,1,'#997740');
  r(tatamiAt.x-24+i*2,tatamiAt.y-4+i*3,7,1,'#fff0a2');
 }
 fixturesArt(s.house);kitchenCorner(s);
 if(s.boxHome?.phase==='placed')boxModel(s,boxSpot.x,boxSpot.y,s.boxHome.wear);
 fanRoom(s);
 for(const [i,p] of (s.kitchen?.prints||[]).entries())flourPrint(p,roomPrintAngle(s.kitchen.prints,i),.41);
 dish(54,148,.91,m==='empty'?0:s.remaining/13,s.house.extraFood);
 const l=s.life;
 sparrow(l,t,roomWindow(s));
 if(wandOnFloor(s)&&l.phase!=='offer')drawFloorWand(s);
}
// Show a first stretch or yawn while the morning light comes in. Even
// immediate feeding leaves a glimpse of the day off. Yesterday's meal
// still controls the first greeting, then the other gesture can follow.
// A cat who came to greet the owner first walks back to the dish. Do not
// replace the approach or hold up a player who starts breakfast immediately.
const holidayWakeStart=v=>v.prior==='called'?8.5:v.prior==='selfReturn'?2.8:v.prior==='stayed'?1.9:.65;
const holidayStretchTime=5.5;
function holidayWakeTime(v){
 // The dawn clock stops at the cut. Join it to the room clock without
 // changing the time available for breakfast or yesterday's greeting.
 const first=v.flow?.kind==='dawn'?v.flow.t-flowLength.dawn:v.age;
 if(first<.62)return first+1.83;
 return (v.age-holidayWakeStart(v))*2.45/holidayStretchTime;
}
function holidayWake(v){
 if(typeof holidayMorning!=='function'||!holidayMorning(v)||
   v.target||v.action||v.flow&&v.flow.kind!=='dawn'||v.visit||v.chore||v.holding||v.quiz||v.quizInvite||
   v.life.phase!=='rest'||v.house.reply||v.house.dodge||v.house.flehmen)return;
 const stretch=(v.day+v.name.length)%2;
 if(v.age<.62&&dist(v.cat,bowl)<=2&&holidayWakeTime(v)>=0)return stretch?'yawn':'stretch';
 if(v.prior==='called'&&(!v.visiting||v.cue>0))return v.visiting&&v.cue>.2&&v.cue<1.8?'stay':'';
 if(dist(v.cat,bowl)>2)return;
 const elapsed=v.age-holidayWakeStart(v);
 if(elapsed<0||elapsed>=holidayStretchTime+2)return;
 if(elapsed<holidayStretchTime)return stretch?'stretch':'yawn';
 return v.prior==='called'?'':'stay';
}
function holidayWakeArt(s,wake){
 const {x,y}=s.cat,right=x<s.p.x;
 const t=holidayWakeTime(s);
 shadow(x,y,28*lifeSize(s),5);
 if(wake==='stretch'){
  roomPounce(s.cat,right,t,true);
 }else{
  const open=smooth(t,.25,.94)-smooth(t,1.45,2.14);
  g.save();g.translate(Math.round(x),Math.round(y));g.scale(right?-roomCatScale:roomCatScale,roomCatScale*(1+.08*open));
  g.drawImage(coatSheet(catStyle),0,0,152,136,-77,-127,152,136);
  slowBlinkFace(smooth(t,.08,.55)-smooth(t,1.75,2.32));silentFace(open);
  g.restore();
 }
 if(t>.36&&t<2.22)bubble(wake==='stretch'?'のび〜っ':'ふぁ〜',x,y-72);
}
function paintRoom(s){
 if(s.relocation)return drawHousing(s);
 // Live play, saved clips and the camera all cut on the same frame.
 if(trapClose(s))return drawTrapClose(s);
 const {cat:c,p,meal:m,catTime:t,prior,age}=s;
 const l=s.life;
 drawRoomInterior(s);
 if(s.scene==='room'&&s.guests&&(s.guests.gone||s.guests.revealed))drawDoorstep(s);
 if(s.quiz?.phase==='clue')return drawClue(s);
 if(s.quiz?.topic&&s.quiz.phase==='act')return quizAction(s);
 if((s.house.awardPaper||s.house.awardBox)&&awardCatHere(s)){awardCatPose(s);human(s);return}
 const arriving=s.adoption&&s.intro&&s.flow?.kind==='dawn';
 if(s.intro&&!arriving)floorHint(t);
 if(arriving){
  human(s);
  // On the walk in, pass in front of the cold heater or fan before turning
  // onto the rug. The final position and the first interactive frame agree.
  const detour=s.day===1&&typeof seasonalAppliance==='function'&&seasonalAppliance(s);
  const x=-29+(c.x+29)*smooth(s.flow.t,2.42,detour?3.72:4.08);
  const y=c.y+(detour?62*(1-smooth(s.flow.t,3.48,4.08)):0);
  shadow(x,y,26*lifeSize(s),5);cat(x,y,s.flow.t<4.08?8+Math.floor(s.flow.t*10)%4:0,roomCatScale,true);
  return;
 }
 if(s.target&&!press?.stick&&!mediaFraming.has(g.canvas)){let a=s.target;r(a.x-5,a.y,12,3,cream);r(a.x,a.y-5,3,12,cream)}
 if(typeof drawSeasonActors==='function'&&drawSeasonActors(s))return;
 if(l.phase==='wormTrap'){human(s);wormPose(s);return}
 if(l.phase==='lapDown'){
  seatedOwner(p.x,p.y,s.devoted??(!!s.diary&&progress(s.diary).level===titles.length),ownerGender(s));
  blanketFeet(s);
  shadow(c.x,c.y,19,4);
  cat(c.x,c.y-lapLift(l.time),l.time<.12?19:l.time<.39?10:20,roomCatScale,l.right);
  return;
 }
 if(l.phase==='bedMole'){
  seatedOwner(p.x,p.y,s.devoted??(!!s.diary&&progress(s.diary).level===titles.length),ownerGender(s));
  momentArt(s);return;
 }
 if(sitting.includes(l.phase))return lapPose(s);
 if(flehmenTime(s,'tray')>=0){human(s);return}
 const delivery=watchingParcel(s);
 if(delivery){
  drawUnboxing(s,delivery);
  return;
 }
 const catInFront=l.phase==='legLook'||l.phase==='legWash'||l.phase==='heldPawPunch'||p.y<c.y||l.phase==='scratch'&&p.y<183||flehmenTime(s,'groom')>=0;
 if(catInFront)human(s);
 if(s.house.dodge){
  const d=s.house.dodge,{frame,lift}=dodgeFrame(d);
  shadow(c.x,c.y,28*lifeSize(s),5);cat(c.x,c.y-lift,frame,roomCatScale,d.right);
  if(!catInFront)human(s);
  return;
 }

 if(l.phase!=='rest'){
  if(s.thrill&&s.thrill.t>=thrillImpact)thrillerPose(s.thrill.t,c.x-17,c.y+7,roomCatScale,true,thrillRest);
  else drawLivingCat(s);
  if(!catInFront)human(s);
  if(touchNotes[l.phase])roomHand(s);
  if(l.phase==='offer')drawFloorWand(s);
  return;
 }
 if(s.house.reply){
  const {kind,left}=s.house.reply;
  const moving=kind==='approach'&&dist(c,p)>48,jump=kind==='startle'?9*Math.sin(Math.PI*left/.72):0;
  shadow(c.x,c.y,28*lifeSize(s),5);
  cat(c.x,c.y-jump,moving?8+Math.floor(t*9)%4:jump?10:0,roomCatScale,p.x>c.x);
  if(!catInFront)human(s);
  bubble({look:'ちらっ',startle:'びくっ',approach:'にゃ？'}[kind],c.x,c.y-74-jump);
  return;
 }
 const hello=s.greeting, opening=m==='empty'&&s.day===1&&!s.holding;
 const glance=opening&&(s.intro||hello<.42||hello>=1.05&&hello<1.76||
  (hello==null||hello>3)&&dist(c,bowl)<3&&age%6.5>4.5);
 const sniff=opening&&!glance&&dist(c,bowl)<3&&age%6.5<2;
 const wake=holidayWake(s);
 if(wake==='stretch'||wake==='yawn'){
  holidayWakeArt(s,wake);
  if(!catInFront)human(s);
  return;
 }
 const pose=morningPose(s);
 const waitLong=m==='watch'&&prior==='early';
 let turn=glance||!!pose||m==='follow'||m==='call'||m==='watch'||m==='pause'||s.holding>0;
 let running=opening&&((hello>.42&&hello<1.05)||(hello>=1.76&&dist(c,bowl)>2))||m==='follow'||m==='return'||m==='solo'||pose==='approach'&&age>.65;
 let eat=m==='eat',pulse=Math.sin(t*10),bite=eat?mouth(s).age:0;
 let frame=sniff?(pulse>.4?19:17):eat?(bite<.13?20:17):running?8+Math.floor(t*9*buildOf(s).pace)%4:turn?0:Math.floor(t*3)%8;
 let lift=0;
 if(pose==='gaze'||pose==='greet'||waitLong){
  // Blink and flick the tail while holding eye contact.
  frame=Math.floor(t*3)%8;
  lift=1.3*Math.sin(t*3);
 }else if(pose==='glance'){
  frame=age<1.05||age>2.49?16:1;
  lift=-3*Math.sin(Math.PI*(age-.85)/1.85);
 }else if(!pose&&s.prior==='selfReturn'&&m==='empty'&&s.holding<=0&&age>=2.7){
  frame=age<3.2?18:age<4.5?20:Math.floor(t*3)%8;
 }
 if(waitLong&&s.wait<.48)frame=20-Math.floor(s.wait*9);
 if(press?.catTap&&press.dragged&&!running&&(m==='empty'||m==='done')){
  frame=5;lift=clamp((press.fur.y-c.y+19)*.12,-2,2);
 }
 shadow(c.x,c.y,28*lifeSize(s),5);cat(c.x,c.y+(eat?2*Math.max(0,1-Math.abs(bite)/.14):running?pulse*2:lift),frame,roomCatScale,running?(m==='follow'||pose==='approach'?p.x>c.x:bowl.x>c.x):turn&&p.x>c.x);
 if(p.y>=c.y)human(s);
 let label={watch:prior==='early'?'じーっ':'ぴたっ',follow:'トトトッ',call:'にゃー！',eat:'カリカリ',pause:'……',solo:'すたすた',return:'トコトコ'}[m];
 if(m==='empty'&&s.cue>0)label='にゃっ';
 if(pose==='gaze'&&age%6.5<4)label='じーっ';
 if(pose==='glance')label='ちらっ';
 if(pose==='approach'&&age>.65)label='トトトッ';
 if(m==='done'&&s.remaining===0&&!l.round&&l.time<1.6)label=s.house.extraFood?'……':'ぺろっ';
 if(s.intro){
  bubble('あなた',p.x,p.y-88);
  if(age%5<2.6)bubble('にゃっ',c.x,c.y-69);
 }else if(glance&&hello>=1.05&&hello<1.76)label='ちらっ';
 else if(glance&&age%6.5>5.2)label='にゃ？';
 const eatingUnderNotice=m==='eat'&&s.diary?.discovery&&!s.diary.stamp;
 if(wake==='stay')bubble(s.prior==='called'?'今日は一緒だよ':'今日はお休みだよ',p.x,p.y-87);
 else if(label&&!s.flow&&!eatingUnderNotice)bubble(label,c.x,c.y-74);
}
function shaft(a){
 const mode=wandMode(),offset=mode!=='classic'&&mode!=='direct';
 const h=offset?wandPoint(a,mode):gripFor(a),p=heldTip(a);
 let x=p.x,y=p.y;
 if(a.phase==='slip'){
  const f=(1-clamp(a.timer/.23,0,1))**2;
  x+=(a.release.x-x)*f;y+=(a.release.y-y)*f;
 }
 // The grip yields against the paws, then springs back under the finger.
 let dx=h.x-x,dy=h.y-y;
 if(offset&&(a.pin||a.phase==='slip')){
  const scale=Math.min(1,127/Math.max(1,Math.hypot(dx,dy)));
  dx*=scale;dy*=scale;
 }else if(a.pin||a.phase==='slip'){
  dx=clamp(dx,-72,72);
  dy=clamp(dy,Math.max(261-y,59),Math.max(261-y,Math.sqrt(wand.length**2-dx*dx)));
  dx=clamp(dx,-Math.sqrt(Math.max(0,125**2-dy*dy)),Math.sqrt(Math.max(0,125**2-dy*dy)));
 }
 return {x,y,h:{x:x+dx,y:y+dy},angle:Math.atan2(-dx,dy),len:Math.hypot(dx,dy)};
}
function wandBase(a,t,b){
 const {h,angle,len}=b;
 if(wandMode()==='classic'){
 r(0,wand.strip,360,108,'#133744ba');
 r(0,wand.strip,360,2,'#badac0');
 for(let x=15;x<355;x+=12)r(x,wand.strip+5,5,2,'#a8d9c47a');
 }
 if(wandMode()!=='direct'&&(a.phase==='wait'||a.phase==='hold'&&a.timer>.6&&a.catches===1&&!a.tugs)){
  const pulse=Math.round(Math.sin(t*4)*4);
  for(const sign of [-1,1]){
   const x=h.x+sign*(41+pulse);
   r(x-10,h.y-1,20,3,cream);
   for(let i=0;i<6;i++)r(x+sign*(10-i),h.y-i,3,2*i+1,cream);
  }
 }
 g.save();g.translate(h.x,h.y);g.rotate(angle);
 const bend=clamp((wand.length-len)*.65,0,17)*(a.x>b.x?1:-1);
 for(let j=0;j<=len;j++){
  const offset=Math.sin(Math.PI*j/len)*bend;
  r(offset-3,-j,7,2,ink);r(offset-1,-j,3,2,'#ffbf63');r(offset-1,-j,1,2,'#fff2ae');
 }
 block(-10,-24,21,48,gold);r(4,-22,5,44,'#cf6e42');
 for(let y=-17;y<20;y+=7)r(-8,y,17,2,'#d87942');
 r(-6,-21,3,41,cream);block(-8,-31,17,10,aqua);
 g.restore();
 if(a.phase==='wait'){
  g.strokeStyle=cream;g.lineWidth=2;g.beginPath();
  g.arc(wandMode()==='direct'?b.x:h.x,wandMode()==='direct'?b.y:h.y,25+2*Math.cos(t*5),0,Math.PI*2);g.stroke();
 }
}
function plume(b){
 g.save();g.translate(b.x,b.y);g.rotate(b.angle);
 for(const i of [-1,1,0]){
  g.save();g.rotate(i*.74);block(-6,i?-25:-32,12,i?25:32,i===1?gold:i?'#ee4d5d':'#ff7361');
  r(-2,i?-20:-27,3,i?17:24,cream);g.restore()
 }
 block(-7,-6,14,14,gold);r(-3,-3,4,4,cream);g.restore();
}
// Pixel-art poses for the tussle and wash. Keep the face and markings of the
// standing frames, articulate the wrists, ankles and tail around the same tip.
// Finish the outline and fill on an integer grid before applying the
// camera transform. Painting fractional rows separately bleeds ink into fur.
const ovalTiles=new Map();
function oval(x,y,w,h,c,b=ink){
 w=Math.round(w);h=Math.round(h);
 const key=[w,h,c,b].join('/');
 let tile=ovalTiles.get(key);
 if(!tile){
  tile=document.createElement('canvas');tile.width=2*w+1;tile.height=2*h+1;
  const ctx=tile.getContext('2d');
  for(let i=-h;i<=h;i++){
   const d=Math.round(w*Math.sqrt(1-(i/(h+.35))**2));
   ctx.fillStyle=b;ctx.fillRect(w-d,h+i,2*d+1,1);
   if(Math.abs(i)<h-1&&d>2&&c!==b){
    ctx.fillStyle=c;ctx.fillRect(w-d+2,h+i,2*d-3,1);
   }
  }
  if(ovalTiles.size>=384)ovalTiles.delete(ovalTiles.keys().next().value);
  ovalTiles.set(key,tile);
 }
 g.drawImage(tile,Math.round(x)-w,Math.round(y)-h);
}
function limb(x,y,u,v,w,c=catStyle.fur){
 limbLayer(x,y,u,v,w,ink);
 limbLayer(x,y,u,v,w-2,c);
}
function limbLayer(x,y,u,v,w,c){
 const count=Math.ceil(Math.hypot(u-x,v-y)/2)+1;
 for(let n=0;n<=count;n++){
  const t=n/count;
  oval(x+(u-x)*t,y+(v-y)*t,w,w,c,c);
 }
}
// Blend the near foreleg into the coat above the bib, leaving the elbow outlined.
function shoulderFur(x,y,w,dx=5,dy=-3){
 limbLayer(x,y,x+dx,y+dy,w,catStyle.fur);
}
function bentForeleg(x,y,ex,ey,wx,wy){
 for(const inset of [0,2]){
  const col=inset?catStyle.fur:ink;
  limbLayer(x,y,ex,ey,7-inset,col);
  limbLayer(ex,ey,wx,wy,6-inset,col);
 }
 shoulderFur(x,y,7);
}
function paw(x,y){
 oval(x,y,8,6,catStyle.socks);
 for(const d of [-3,2])r(x+d,y+1,1,3,catStyle.toes);
}
// Keep the original sniffing pose for a beat. Start opening the mouth
// while the head settles, so the magnifier catches an expression in progress.
function flehmenMotion(t){
 const b=flehmenBeat,withdraw=smooth(t,b.still,b.raised),hold=1-smooth(t,b.relax,b.end);
 return {withdraw,lift:withdraw*hold,jaw:smooth(t,b.part,b.open)*hold,
  zoom:smooth(t,b.zoom,b.enlarged)*hold};
}
function clutch(a,b,t,hand=false){
 const kicking=a.phase==='kick',sign=a.right?-1:1;
 const swing=kicking?Math.sin(a.timer*25):0;
 // Stagger the two strokes by half a beat when holding a wrist.
 const nearDrive=hand&&kicking?kickStroke(a.timer):0;
 const farDrive=hand&&kicking?kickStroke(a.timer-(a.alternateKick ? .11 : 0)):0;
 const impact=hand&&kicking?kickForce(a.timer-.028,a.alternateKick):0;
 const angle=.76+.04*impact;
 function target(d,side){
  const along=37+18*d,across=side*(19-10*smooth(d,.01,.62));
  return [-5+impact+along*Math.cos(angle)-across*Math.sin(angle),
   -10+impact+along*Math.sin(angle)+across*Math.cos(angle)];
 }
 const [farX,farY]=target(farDrive,1);
 const bob=hand?nearDrive+farDrive:kicking?2*swing:Math.sin(t*4);
 const x=b.x,y=b.y;
 shadow(x+sign*46,y+20,58,9);
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(sign,1);
 // Tail trails behind the hip, away from the front paws.
 const lift=Math.round(7*Math.sin(t*(kicking&&!hand?13:4)));
 for(let pass=0;pass<2;pass++)for(let i=22;i>=0;i--){
  const q=i/22,X=67+47*q,Y=1-21*Math.sin(q*2.5)-q*q*(22+lift);
  const c=!pass?ink:tailColour(i);
  oval(X,Y,pass?5:7,pass?5:7,c,c);
 }
 // Far hind leg, flank, white belly and collar.
 const far=25+Math.round(15*swing);
 if(hand){
  const x=farX,y=farY;
  limb(58,3,x+13,y+2,8,catStyle.shade);
  limb(x+13,y+2,x,y,6,catStyle.shade);
 }else{limb(58,3,far,13,8,catStyle.shade);paw(far,13);}
 oval(43,-6+bob,39,24,catStyle.fur);
 oval(42,4+bob,22,11,catStyle.bib,catStyle.bib);
 markCat('kicking',bob);
 limb(19,-13,29,-21,4,red);
 // The far forepaw passes behind the feathers.
 limb(18,-9,-7,-4,6,catStyle.shade);paw(-7,-4);
 g.restore();
 if(hand){
  sleeve(-5+impact,-10+impact,angle,1.07);
  kickingSole(farX,farY,angle,1,farDrive);
 }
 else plume(b);
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(sign,1);
 face(13+bob,-32+bob,hand?nearDrive>.75&&a.timer<.15:kicking&&swing>.72,-.24+.05*bob);
 // One thigh folds as the other leg kicks the shaft.
 const push=hand?nearDrive:kicking?(1+swing)/2:.12;
 const contact=clamp(sign*(b.h.x-b.x)*20/(b.h.y-b.y),2,21);
 const [nearX,nearY]=target(push,-1);
 const foot=Math.round(hand?nearX:38+(contact-38)*push),heel=Math.round(hand?49+10*push:60-18*push);
 const fy=Math.round(hand?nearY:17+3*push),hy=hand?fy-4:10;
 oval(64,0+bob,18,18,catStyle.fur);
 markCat('thigh',bob);
 limb(61,5,heel,hy,9);limb(heel,hy,foot,fy,7);
 if(hand)kickingSole(nearX,nearY,angle,-1,push);else paw(foot,fy);
 bentForeleg(28,-1,14,9,3,6);paw(2,6);
 if(!hand&&kicking&&swing>.45){
  for(let i=0;i<3;i++)r(foot-16-i*2,14+i*5,7,2,cream);
 }
 g.restore();
}
// Paint opaque pixel rows at native resolution, then shrink the complete
// pose once. Scaling individual rows would blend the orange fur with ink.
let groomStyle=null,groomSheet=null,groomFrame=-1,groomLift=0,groomJaw=0,groomOther=false;
function wash(x,y,t,right,scale=1,reaction=-1,other=false){
 // Freeze with the paw still up, then lower it while lifting the muzzle.
 const frame=Math.floor(t*30),{lift,jaw,zoom}=flehmenMotion(reaction);
 if(!groomSheet){
  groomSheet=document.createElement('canvas');
  groomSheet.width=152;groomSheet.height=136;
 }
 if(catStyle!==groomStyle||frame!==groomFrame||lift!==groomLift||jaw!==groomJaw||other!==groomOther){
  const main=g;
  try{
   g=groomSheet.getContext('2d');g.imageSmoothingEnabled=false;
   g.clearRect(0,0,152,136);
   paintGroom(frame/30,lift,jaw,other);groomOther=other;groomStyle=catStyle;groomFrame=frame;groomLift=lift;groomJaw=jaw;
  }finally{g=main}
 }
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(right?-scale:scale,scale);
 shadow(2,0,46,8);g.drawImage(groomSheet,-77,-127);g.restore();
 if(zoom&&scale<1&&!press?.catTap)groomLens(x,y,right,scale,zoom);
}
function groomLens(x,y,right,size,zoom){
 // Centre the magnified pose over the small head, never beside it.
 const radius=Math.round(39*size+(56-39*size)*zoom),{top,scale}=fullView;
 const cx=clamp(x+(right?11:-11)*size,radius+2,358-radius);
 const cy=clamp(y-69*size,top+radius+2,top+360*scale-radius-2);
 g.save();g.translate(Math.round(cx),Math.round(cy));
 g.beginPath();g.arc(0,0,radius,0,Math.PI*2);g.clip();
 r(-radius,-radius,2*radius,2*radius,'#ffe0a4');
 g.scale(right?-1:1,1);
 g.drawImage(groomSheet,27,19,78,78,-radius,-radius,2*radius,2*radius);
 for(const [width,c] of [[8,ink],[5,cream]]){
  g.strokeStyle=c;g.lineWidth=width;g.stroke();
 }
 g.restore();
}
function paintGroom(t,lift=0,jaw=0,other=false){
 const phase=t*8,lick=Math.max(0,Math.round(5*Math.sin(phase)));
 const rub=t%2.2>1.34?Math.round(23*Math.sin((t%2.2-1.34)*Math.PI/.86)):0;
 // Use the same foot position as the standing frames.
 g.save();g.translate(77,123);
 limb(27,-8,51,-8,7);limb(51,-8,58,-14+Math.round(4*Math.sin(t*3)),6,catStyle.stripe);
 oval(1,-32,24,34,catStyle.fur);oval(-13,-34,8,25,catStyle.bib,catStyle.bib);
 oval(19,-18,18,19,catStyle.fur);markCat('groom');
 paw(14,-2);
 if(other){limb(-16,-26,-19,-5,7);paw(-19,-2)}
 face(-14+4*lift,-62+lick*.9-8*lift,!lift,(-.16-rub*.017)*(1-lift)+.09*lift,rub?0:lick,jaw);
 const wrist=rub*(1-lift)-9*lift;
 limb(other?-4:-16,-26,-26,-40-wrist*.45,6);
 paw(-24-wrist*.47,-40-wrist);
 if(!other){limb(-4,-26,-9,-5,7);paw(-9,-2)}
 shoulderFur(-4,-26,other?6:7,2,-3);
 g.restore();
}
// Shrink the finished pose in one pass, keeping the 1px fur rows opaque.
let pounceSheet=null;
function roomPounce(c,right,t,stretch=false){
 if(!pounceSheet){
  pounceSheet=document.createElement('canvas');pounceSheet.width=152;pounceSheet.height=136;
 }
 const main=g;
 try{
  g=pounceSheet.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,152,136);
  pouncePose(77,127,false,t,stretch?2.45:shortWiggle,stretch);
 }finally{g=main}
 g.save();g.translate(Math.round(c.x),Math.round(c.y));
 g.scale(right?-roomCatScale:roomCatScale,roomCatScale);g.drawImage(pounceSheet,-77,-127);g.restore();
}
// Brace the front paws, then transfer weight from one hock to the other.
// Use the same pose for a loose feather in the room and for the close-up.
function pouncePose(x,y,right,t,duration,stretch=false){
 const u=clamp(t/duration,0,1),turns=duration===shortWiggle?1:2;
 const cycle=2*Math.PI*turns*clamp((u-.07)/.78,0,1);
 const reach=stretch?smooth(u,0,.38)-smooth(u,.68,1):0;
 const sway=stretch?0:Math.sin(cycle),shift=Math.round(13*sway);
 const load=smooth(u,0,.14)*(1-smooth(u,.83,.94));
 const hip=23+shift,back=-45-Math.round(6*load+2*Math.abs(sway));
 const low=Math.round(10*smooth(u,0,.16)+3*smooth(u,.84,.93));
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(right?-1:1,1);
 // The tail rises from the spine. Its curl follows the hips a beat later.
 const lag=Math.round(6*Math.sin(cycle-.85)*load);
 const tip=hip-8-lag;
 const tail=[hip+6,back-15,hip+13,back-28,hip+11,back-39,tip+11,back-47,tip,back-49];
 shape(tail,null,ink,14);shape(tail,null,catStyle.fur,10);
 shape(tail.slice(4,8),null,catStyle.tailBand,10);shape(tail.slice(-4),null,catStyle.stripe,10);
 markCat('tailRing',hip,back);
 // The far leg is foreshortened. Keep the loaded paw planted as the other lifts.
 for(const side of [-1,1]){
  const lift=Math.round(6*Math.max(0,-sway*side));
  const ankle=25+side*14,foot=-15-lift-(side<0?6:0);
  const knee=hip+side*12,coat=side<0?catStyle.shade:catStyle.fur;
  limb(knee,back+8,ankle,foot,9,coat);paw(ankle,foot);
 }
 // Overlap the fills inside a continuous outline from the shoulders to the thigh.
 const shoulder=-31+low;
 limb(-16,shoulder,hip,back,21);
 oval(hip,back,25,24,catStyle.fur);
 oval(hip+10,back+10,16,15,catStyle.fur);
 oval(hip,back+2,22,19,catStyle.fur,catStyle.fur);
 const mid=Math.round((hip-16)/2);
 oval(mid,Math.round((back+shoulder)/2),17,17,catStyle.fur,catStyle.fur);
 markCat('pounce',hip,back,shoulder);
 for(const side of [-1,1]){
  const toe=-25+side*14-25*reach;
  limb(-18+side*7,-23+low*.5,toe,-4,7);
  paw(toe,-3+(side<0?-4:0));
 }
 limb(-35,-28+low,-10,-28+low,4,red);oval(-23,-23+low,4,4,gold);
 face(-27-9*reach,-40+low,reach>.3,-.06+.025*sway-.12*reach);
 g.restore();
}
function toyFurniture(){
 for(const edge of [0,307]){
  block(edge,147,53,48,'#995331');block(edge,147,53,9,'#ffbd79');
  block(edge+5,160,43,30,'#ce824b');r(edge+19,166,15,4,ink);
 }
}
// The canvas and the caption share one cue. Let the motion finish before
// showing the owner's reaction, even if the wand is still moving.
function toyCue(s){
 const a=s.toy,t=a.timer;
 if(a.offer)return {sound:'にゃっ！'};
 // The second watch lasts only 0.32 s. Keep the thought through the crouch.
 if(a.catches&&(a.phase==='watch'||a.phase==='wiggle'))return {thought:'下僕「……また狙ってる。」'};
 switch(a.phase){
 case 'watch':return {sound:'ぴくっ'};
 case 'wiggle':return {sound:'ふりふり……'};
 case 'jump':return {sound:'ぴょんっ！'};
 case 'miss':return {sound:'すかっ'};
 case 'sleep':return {sound:'……すぴー'};
 case 'hold':
  if(t<.63)return {sound:'がしっ！'};
  return a.catches===1&&!a.tugs?{}:{sound:'ぎゅうう……'};
 case 'kick':return {sound:'ケリケリッ'};
 case 'slip':return {sound:'すぽっ'};
 case 'walk':
  if(t>=1.25)return {thought:'下僕「もう、おしまい？」'};
  return t>.25?{sound:'すたすた'}:{};
 case 'groom':
  if(flehmenTime(s,'groom')>=0)return {};
  if(t>=2.3)return {thought:'下僕「今、毛づくろい？」'};
  return t>.39?{sound:'ぺろぺろ'}:{};
 default:return {};
 }
}
function drawToy(s){
 const a=s.toy,t=s.catTime,m=a.phase,b=shaft(a),{sound}=toyCue(s);
 // Keep the cabinets behind the paws even during the kick and release.
 const behind=['watch','wait','wiggle'].includes(m)&&hiddenPlume(a);
 if(!behind)toyFurniture();
 wandBase(a,t,b);
 if(behind){plume(b);toyFurniture()}
 if(a.pin){
  clutch(a,b,t);
  if(sound)bubble(sound,b.x+(a.right?-46:46),b.y-85);
  return;
 }
 let {x,y}=a.origin;
 if(m==='groom'){
  const reaction=flehmenTime(s,'groom');
  plume(b);wash(x,y,a.timer,x<180,1,reaction);
  if(sound)bubble(sound,x,y-119);
  return;
 }
 if(m==='walk'){
  plume(b);
  const d=a.timer<.28?0:(a.timer-.28)*111;
  x+=a.right?d:-d;y-=Math.min(45,d*.34);
  shadow(x,y,50,8);cat(x,y+2*Math.sin(t*19),8+Math.floor(t*9)%4,1,a.right);
  if(sound)bubble(sound,x,y-130);
  return;
 }
 const right=m==='jump'||m==='miss'?a.right:aimRight(a);
 let j=0,f=s.sleepy?31:Math.floor(t*3)%8;
 if(m==='watch')f=s.sleepy?(a.timer<.3?5:31):16;
 if(m==='jump'){
  j=clamp(a.timer/flightTime(a),0,1);
  const end=landing(a.target,a.land,right);
  x+=(end.x-x)*j;y+=(end.y-y)*j;
  f=j<.25?10:22+Math.floor(j*3);
 }
 if(m==='miss'||m==='slip')f=17;
 shadow(x,y,57,9);
 if(m==='wiggle')pouncePose(x,y,right,a.timer,wiggleTime(a));
 else cat(x,y-(a.catches+a.misses?36:53)*Math.sin(j*Math.PI),f,1,right);
 if(!behind)plume(b);
 if(m==='jump'){
  // Stay on the takeoff side, clear of the ears at the top of the leap.
  bubble(sound,a.origin.x+(right?-112:112),20);
 }else if(sound)bubble(sound,x,y-(m==='wiggle'?137:121));
}
// Local axes run from fingertip to cuff. Draw beneath the gripping paws.
function sleeve(x,y,angle,scale){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);
 const skin=shirt.skin,dark='#da7853';
 block(32,-9,150,19,shirt.blue);r(36,4,144,4,shirt.shadow);
 block(31,-11,9,23,shirt.blue);r(34,-9,2,19,shirt.stripe);
 block(13,-10,21,21,skin);r(17,5,14,4,dark);
 for(let i=3;i>=0;i--){
  const px=[8,3,0,4][i],py=-10+i*5;
  block(px,py,20-px,8,skin);r(px+3,py+3,3,2,'#ffdbab');
 }
 r(16,-8,10,15,skin);r(19,-11,10,6,skin);
 limb(15,-10,24,-6,4,skin);
 g.restore()
}
// The standing sprite already has a head. Copy only the back, legs and
// paws, filling in the neck behind the moving cheek and collar.
function standingBody(){
 r(-19,-52,25,2,ink);
 r(-19,-50,25,34,catStyle.fur);
 r(-35,-30,19,14,ink);
 r(-33,-29,15,13,catStyle.neck);
 g.drawImage(coatSheet(catStyle),81,0,71,97,4,-127,71,97);
 g.drawImage(coatSheet(catStyle),70,97,82,12,-7,-30,82,12);
 g.drawImage(coatSheet(catStyle),0,109,152,27,-77,-18,152,27);
}
function standingCloseup(dx,dy,closed,angle,jaw=0){
 standingBody();
 face(-27+dx,-44+dy,closed,angle,0,jaw);
}
// The nose on the cat sheet is just left of the middle of the muzzle.
// Animate the head separately so the feet stay planted as the cat sniffs.
function drawGreeting(s){
 const reaction=flehmenTime(s,'finger'),{withdraw,lift,jaw}=flehmenMotion(reaction);
 const t=noseTime(s),shy=s.contact.tone==='cross';
 const reach=smooth(t,.02,.57)-smooth(t,2.75,3.57);
 const walkIn=smooth(t,.35,1.03)-smooth(t,shy?1.68:2.77,shy?2.4:3.53);
 const x=Math.round(204-(shy?13:23)*walkIn);
 const sniff=Math.max(0,Math.sin((t-.56)*Math.PI/.22))*(t>.56&&t<1.44?1:0);
 const lean=shy?0:(smooth(t,1.37,noseAt)-smooth(t,2.04,2.58))*(1-withdraw);
 const tilt=shy?0:smooth(t,2.19,2.47)-smooth(t,2.68,2.98);
 const shut=!shy&&t>=noseAt&&t<2.94;
 shadow(x-10,292,103,13);
 if(walkIn>0&&walkIn<1){
  cat(x,291,8+Math.floor(t*11)%4,1.85);
 }else{
  g.save();g.translate(x,291);g.scale(1.85,1.85);
  // The last pixel of the nudge coincides with the sound and vibration.
  standingCloseup(-3*sniff-(shut?8:7)*lean+5*lift,sniff-4*tilt-9*lift,shut,-.07*lean-.23*tilt+.13*lift,jaw);
  g.restore();
 }
 // Leave a visible gap while sniffing, then meet the edge of the nose.
 const tip=Math.round(-7+22*(1-smooth(t,0,.57))+(90-(shy?0:10)*walkIn+34*lean)*reach);
 g.save();g.translate(tip,Math.round(223+7*(1-lean)+10*(1-reach)));
 block(-150,5,99,54,'#e69868');
 block(-97,-9,91,21,shirt.skin);
 oval(-9,1,10,10,shirt.skin);r(-23,-7,15,17,shirt.skin);
 r(-91,6,37,9,shirt.skin);r(-18,-5,10,3,'#ffdeae');
 for(let i=0;i<3;i++)block(-85,11+15*i,37-i*3,18,'#f8b783');
 block(-156,3,64,62,shirt.blue);r(-153,51,59,12,shirt.shadow);r(-104,5,6,58,shirt.stripe);
 g.restore();
 if(reaction>=0)return;
 if(t>=.58&&t<noseAt)bubble(t<1.06?'すん':'すんすん',116,115);
 if(shy&&t>=noseAt&&t<2.85)bubble('……',164,111);
 if(!shy&&t>=noseAt&&t<2.46){
  bubble('ちょん',128,109);
  const k=(t-noseAt)/.76;
  if(k<.58)for(let i=-1;i<=1;i++)r(103+i*(10+k*17),199-14*k+Math.abs(i)*5,3,6,gold);
 }
 if(shut&&t>2.36)heart(121,125-23*(t-2.36));
}
// The quick bite and the end of a reverse stroke use the same grip.
function bittenHand(catX,withdraw=0,drop=0){
 sleeve(catX-53-withdraw,243+drop,Math.PI-.22,1.84);
}
// Assemble the arched tail on the atlas pixel grid before rotating it.
// Rotating two separate crops exposes a hairline seam across the stripe.
const archedTails=new WeakMap();
function archedTail(sheet){
 if(!archedTails.has(sheet)){
  const tile=document.createElement('canvas');
  tile.width=48;tile.height=55;
  const ctx=tile.getContext('2d');
  ctx.drawImage(sheet,546,136,48,44,0,0,48,44);
  ctx.drawImage(sheet,562,180,32,11,16,44,32,11);
  archedTails.set(sheet,tile);
 }
 return archedTails.get(sheet);
}
function tailPuff(c,b,t,active){
 const {end,rise,fall}=reverseTiming;
 if(b===4)return 1-smooth(t,end-fall,end);
 if(c.puff!=null)return smooth(c.puff,0,1);
 if(b!==3)return 0;
 return active&&t>=0?smooth(t,0,rise):1;
}
function reverseTail(sheet,arched,time,puff){
 const beat=time*16;
 const swing=Math.sin(beat+.19*Math.sin(2*beat));
 const angle=-.15+.05*puff+(.78-.2*puff)*swing;
 // Keep a single striped silhouette and a round joint as the coat fluffs up.
 const rad=Math.round(7+7*puff);
 const x=arched?106+rad:123,y=arched?69-rad:68;
 if(!arched)g.drawImage(sheet,110,68,24,6,110,68,24,6);
 oval(x,y,rad,rad,catStyle.atlasStripe);
 g.save();g.translate(x,y);g.rotate(angle);
 if(puff>0||arched){
  g.scale(.5+.5*puff,.78+.22*puff);
  g.drawImage(archedTail(sheet),-30,-55);
 }else g.drawImage(sheet,104,31,30,37,-19,-37,30,37);
 g.restore();
 const color=arched?catStyle.fur:catStyle.atlasStripe;
 oval(x,y,rad-2,rad-2,color,color);
 if(arched){
  const w=Math.round(16+16*puff);
  const h=Math.round(6+6*puff);
  g.drawImage(sheet,562,195,32,12,106,71-h,w,h);
 }
}
// The meter follows the cat's reaction, including the pauses in album playback.
function drawReverseMeter(c,b,t,active,time){
 if(!b)return;
 const full=b===4,still=reduceMotion();
 const age=active&&t>=0?t:Infinity;
 const fade=full?1-smooth(t,reverseTiming.bite-.34,reverseTiming.bite):
  b===1&&!active&&c.settle!=null?smooth(c.settle,0,.6):1;
 if(!fade)return;
 const enter=b===1?smooth(age,0,.22):1;
 const draining=!active&&c.settle!=null;
 const fill=still?1:draining?smooth(c.settle,0,2):smooth(age,.06,.38);
 const pulse=still?0:Math.sin(time*(full?32:13));
 const shake=full?Math.round(2*pulse):0;
 g.save();
 g.globalAlpha*=fade*enter;
 g.translate(122+shake,Math.round(44+(still?0:6*(1-enter))));
 // Two ears above the mystery symbol, then four inset lights.
 block(0,0,116,24,cream);
 for(const x of [3,17]){
  r(x,-5,6,7,ink);r(x+2,-3,2,5,cream);
 }
 const color=[gold,'#ffa847','#f57438','#ef4155'];
 const mark=full?red:ink;
 const glyph=full?['010','010','010','000','010']:['111','001','011','000','010'];
 glyph.forEach((row,y)=>{
  for(let x=0;x<3;x++)if(row[x]==='1')r(9+x*3,5+y*3,3,3,mark);
 });
 r(26,4,86,16,ink);
 for(let i=0;i<4;i++){
  const x=28+i*21;
  r(x,6,19,12,'#58465b');
  if(i===3&&b===3){
   g.save();g.globalAlpha*=.35+.26*pulse;
   r(x,6,19,12,color[3]);g.restore();
  }
  const w=i<b-1?19:i===b-1?Math.round(19*fill):0;
  if(w){
   r(x,6,w,12,color[i]);
   r(x,6,w,3,cream);
   r(x,16,w,2,'#8f293c');
  }
 }
 g.restore();
}
function drawReverse(s){
 const c=s.touch,{level,t,active}=reversePose(c);
 const b=t<0?level-1:level||0,angry=b===4;
 const {bite,punch,release,end}=reverseTiming;
 const puff=tailPuff(c,b,t,active);
 if(angry&&t>=end-.1){
  shadow(194,292,103,13);cat(204,291,0,1.85);return;
 }
 const lunge=active&&(angry||b===1)?t-(angry?bite:0):-10;
 const biteHeld=lunge>=.13&&lunge<.88;
 const slap=angry&&t>=punch&&t<release;
 const hit=slap?smooth(t,punch,punch+.23)*(1-smooth(t,punch+.48,release)):0;
 const lean=smooth(lunge,0,.16)*(1-smooth(lunge,.88,1.2));
 const x=204-Math.round(9*lean+12*hit),z=1.85;
 shadow(194,292,103,13);
 // Follow one hand continuously from the bite to the impact, then recoil.
 const hand=active&&angry&&t>bite-.58&&t<punch+.91;
 const approach=1-smooth(t,bite-.58,bite+.12);
 const loosen=smooth(t,bite+.88,punch+.13);
 const recoil=smooth(t,punch+.23,punch+.91);
 const withdraw=180*approach+50*loosen+126*recoil;
 const drop=32*approach+3*loosen+53*recoil;
 // Once clear of the muzzle the hand goes behind the striking paw.
 if(hand&&t>=punch)bittenHand(x,withdraw,drop);
 // Keep the coat's original forehead and ear roots. Tilt only the tips
 // outwards, using the same head for every pose so the ears never jump.
 if(b>=2||puff>0){
  const sheet=ageSheet(catStyle);
  g.save();g.translate(x,291);g.scale(z,z);g.translate(-77,-127);
  reverseTail(sheet,b>=3,s.catTime,puff);
  // Draw a single head and a single tail, including during the lunge.
  if(b>=3){
   // Use the arched body below the brow, with the same folded ears.
   // Frame 11 has a lifted foreleg at x=31..54 below the collar.
   // Leave that region out, then draw just one articulated leg behind the chin.
   const px=40-29*hit,py=110-16*hit;
   limb(47,99,px,py,7,catStyle.shade);
   paw(px,py);
   g.drawImage(sheet,456,207,152,31,0,71,152,31);
   g.drawImage(sheet,511,238,97,34,55,102,97,34);
   g.drawImage(sheet,510,180,52,13,54,44,52,13);
   g.drawImage(sheet,510,193,52,14,54,57,52,14);
   // Cover the original tucked ear behind the tilted one.
   r(61,58,18,15,catStyle.fur);r(70,73,8,3,catStyle.fur);
   r(71,69,2,6,ink);r(73,74,2,5,ink);
   g.drawImage(sheet,22,64,53,10,22,61,53,10);
  }else{
   g.drawImage(sheet,0,64,76,72,0,64,76,72);
   g.drawImage(sheet,76,74,76,62,76,74,76,62);
  }
  const root=b>=3?61:64;
  for(let y=root-8;y<root;y++){
   const shift=b>=2?Math.round((root-y)*.8):0;
   const row=y+64-root;
   g.drawImage(sheet,25,row,20,1,25-shift,y,20,1);
   g.drawImage(sheet,55,row,20,1,55+shift,y,20,1);
  }
  g.restore();
  if(b>=2)bristlingFace(x,z,b,angry&&t<bite);
 }else cat(x,291,0,z);
 drawReverseMeter(c,b,t,active,s.catTime);
 if(!active)return;
 // Only the album needs a cue. In play the pointer is the owner's hand.
 if(c.showStrokes&&t<0){
  const pass=smooth(t,-1.42,-.2);
  const y=level===4?129:164;
  g.save();g.globalAlpha=smooth(t,-1.65,-1.35)*(1-smooth(t,-.24,0));
  g.translate(Math.round(259-71*pass),y);
  for(const [offset,color] of [[2,ink],[0,cream]]){
   r(0,-2-offset,22+offset,4+offset*2,color);
   for(let j=0;j<4;j++)r(-3+3*j-offset,-2-2*j-offset,5+2*offset,4+4*j+2*offset,color);
  }
  g.restore();
 }
 if(hand&&t<punch){
  if(biteHeld)r(biteCenter(x,false)-12,223,25,8,catStyle.atlasMuzzle);
  bittenHand(x,withdraw,drop);
 }
 if(biteHeld)biteFace(biteCenter(x,!angry),!angry);
 if(t<0)return;
 if(biteHeld)bubble(angry?'ガブッ！':'かぷっ',116,100);
 else if(slap&&hit>.3)bubble('バシッ！',116,100);
 else if(angry&&t<bite)bubble('ウーーー…',116,100);
 else if(b===2&&t<1.1)bubble('バシッ バシッ',120,104);
 else if(b===3&&t<1.1)bubble('ぼわっ',117,98);
}
// Bend at the elbows and hocks. Keep the shoulders over the paws and
// carry the belly up with the pelvis so the torso keeps its thickness.
function patBody(bow,rise,flick){
 const b=catStyle,x=180-7*bow,y=237+19*bow;
 const foot=(x,y,w=14,h=8.6)=>{
  scratchOval(x,y,w,h,b.socks,ink,3);
  for(const dx of [-6,2])scratchPath([[x+dx,y+1],[x+dx,y+h-1]],null,b.toes,2);
 };
 const far=142-18*bow;
 limb(161,y-9,far+4,268+10*bow,13-2*bow,b.neck);foot(far,272+10*bow);
 limb(226,215-12*rise,216,260,11,b.neck);foot(212,266,10.5,5.2);
 // The shoulder joins the original coat just behind the moving cheek.
 const chest=[[x-27,y-19],[x-4,y-63+19*bow,194,196,208,196],
  [221,199],[224,237-5*rise],[210,248-9*rise,204,256-10*rise],
  [189,265,x+2,y+27,x-17,y+19],[x-35,y+15,x-42,y+6,x-27,y-19]];
 scratchSilhouette(chest,b.fur,()=>{
  scratchPath([[x-44,y-39],[x-22,y-38,x-5,y-21,x-8,y+2],
   [x-8,y+14,x-18,y+17,x-23,y+20],[x-42,y+18]],b.bib,null);
 },[chest[0],chest[1]],3.5);
 scratchPath(chest.slice(3),null,ink,3.5);
 // Pitch the standing sprite's back and hip about the shoulder blade.
 // The back, thigh stripes and tail keep their original pixels and palette.
 const atlas=coatSheet(b),a=-Math.asin(patHipLift*rise/(36*1.85));
 const joint=(px,py)=>[80+(px-80)*Math.cos(a)-(py-86)*Math.sin(a),
  86+(px-80)*Math.sin(a)+(py-86)*Math.cos(a)];
 g.save();g.translate(204,291);g.scale(1.85,1.85);g.translate(-77,-127);
 // Flex the hock between the lifted thigh and the planted rear paw.
 const leg=[joint(84,101),[85+5*rise,111-5*rise,95+3*rise,114-2*rise,96,120],[108,120],
  [110,110,104-4*rise,108-4*rise,...joint(106,101)]];
 scratchPath(leg,b.fur,null);
 scratchPath(leg.slice(0,2),null,ink,2);
 scratchPath(leg.slice(2),null,ink,2);
 g.drawImage(atlas,92,118,19,10,92,118,19,10);
 g.translate(80,86);g.rotate(a);g.translate(-80,-86);
 g.save();g.translate(119,75);g.rotate(flick*.014-.16*rise);g.translate(-119,-75);
 g.drawImage(atlas,104,31,31,46,104,31,31,46);
 g.restore();
 // Keep the flank in one piece when rotated. Hide the two tips of the
 // standing sprite's whiskers, which now move with the cheek.
 g.drawImage(atlas,77,74,58,30,77,74,58,30);
 r(77,87,4,3,b.fur);r(77,92,4,3,b.fur);
 g.restore();
 const fx=182-31*bow;
 // The elbow folds back as the paw reaches forward. Leave the upper
 // shoulder open so that there is no seam across the blade.
 const arm=[[x+14+3*bow,y-10-6*bow],[x+20+11*bow,y+2,x+16+9*bow,276,fx+12,285],
  [fx-10,285],[fx-9,272,x-14,y+12*bow,x-14,y-15-6*bow]];
 scratchPath(arm,b.fur,null);
 scratchPath(arm,null,ink,3);
 foot(fx,288);
}
// The whole face moves with the neck. The tongue emerges under the two
// whisker pads and has a rounded tip even when the lick is nearly over.
function patHead(cx,cy,lift,lick,shut,turn){
 // Use the regular close-up sprite until the head actually tilts or turns.
 if(lift<.14&&turn<.08){
  g.save();g.translate(cx,cy);g.scale(1.85,1.85);
  face(0,0,false,-.17*lift);
  g.restore();return;
 }
 const b=catStyle,ear=lift*17,nose=-6+2*lift+29*turn;
 g.save();g.translate(cx,cy);g.rotate(-.185*lift+.04*lick);g.scale(.96-.035*turn,1);
 const head=[[-43,-14],[-41,-23],[-39-ear,-44+ear*.6,-38-ear,-51+ear*.6,-35-ear,-48+ear*.6],[-20,-33],
  [-9,-37,11,-37,22,-33],[36+ear,-47+ear*.6],[42+ear,-50+ear*.6,41+ear,-40+ear*.6,41,-21],
  [58,8,41,33,0,33],[-39,33,-57,12,-43,-14]];
 scratchSilhouette(head,b.fur,()=>{
  for(const d of [-1,1]){
   g.save();g.scale(d,1);
   scratchPath([[22+2*lift,-33+lift],[36+ear,-45+ear*.6+3*lift],[39-lift,-22-lift]],b.shade,null);
   scratchPath([[25-lift,-32],[36+ear,-40+ear*.6-2*lift],[37+lift,-24+lift]],b.ear,null);
   for(let i=0;i<2;i++)scratchPath([[49,-17+11*i],[30,-12+11*i],[50,-9+11*i]],b.stripe,null);
   g.restore();
  }
  for(const x of [-23,-2,19])scratchPath([[x-6,-37],[x+5,-37],[x+4,-14-6*lift],[x-4,-15-6*lift]],b.stripe,null);
  scratchPath([[nose,-18-10*lift],[nose-14,-3-6*lift,nose-15,12,-49,12-10*lift],[-41,42],[46,42],[48,12-10*lift],
    [nose+20,10-5*lift,nose+13,-7-5*lift,nose,-18-10*lift]],b.muzzle,null);
 },head,3.5);
 const high=5-14*lift-1.5*lick;
 g.translate(nose,high);
 for(const d of [-1,1]){
  g.save();g.scale(d===1?1-.54*turn:-1,1);
  const open=(1-lift)*(1-lift)*6.7+(shut?0:2.6);
  if(open>1){
   scratchOval(18,-2,9.5,open,b.iris,ink,2);
   scratchOval(17-1.5*d,-2,6.8,open,ink);
   if(open>2)scratchOval(17-3*d,-2-open*.44,1.9,1.8,cream);
  }
  if(open<4)scratchPath([[8,-2],[13,-6,23,-4,29,-4]],null,ink,3.2);
  for(let k=0;k<2;k++)scratchPath([[22,10+7*k],[53+k*3,7+11*k]],null,ink,1.8);
  g.restore();
 }
 if(lick>.04){
  const tip=16+13*lick;
  scratchOval(0,16,11,5,ink);
  scratchPath([[-8,15],[-10,tip+3,-6,tip+5,0,tip+5],[7,tip+5,10,tip+1,8,15]],'#ff94a0','#883546',2);
  scratchPath([[0,16],[0,17+5*lick]],null,'#d45f72',1.8);
 }
 scratchPath([[-6,4],[6,4],[0,10]],ink,null);
 scratchPath([[0,8],[0,13]],null,ink,2.3);
 scratchPath([[-12,13],[-7,18,-3,17,0,13],[4,17,9,18,12,13]],null,ink,2.4);
 g.restore();
}
// Match the native pixel grid and 1.85x magnification of cat(204,291,…).
// The hand and speech bubbles stay in screen coordinates.
let patSheet,patDraft;
function patLayer(paint){
 if(!patSheet){
  patDraft=document.createElement('canvas');patDraft.width=152*3;patDraft.height=136*3;
  patSheet=document.createElement('canvas');patSheet.width=152;patSheet.height=136;
 }
 const main=g;
 g=patDraft.getContext('2d');g.save();
 try{
  g.imageSmoothingEnabled=false;g.lineCap='round';g.lineJoin='round';
  g.scale(3,3);g.clearRect(0,0,152,136);
  g.translate(77,127);g.scale(1/1.85,1/1.85);g.translate(-204,-291);
  paint();
 }finally{g.restore();g=main}
 // Sample the centre of each sprite pixel for a clean edge at game size.
 const pixels=patSheet.getContext('2d');pixels.imageSmoothingEnabled=false;
 pixels.clearRect(0,0,152,136);pixels.drawImage(patDraft,0,0,152,136);
 g.save();g.translate(204,291);g.scale(1.85,1.85);
 g.drawImage(patSheet,-77,-127);g.restore();
}
function drawPat(s){
 const c=s.touch,t=c.timer,biting=c.phase==='patBite',still=reduceMotion();
 const again=c.pats>=2&&t>.85&&t<1.65;
 const beat=still?0:Math.sin(Math.min(1,t/.28)*Math.PI);
 const bow=biting?c.biteBow*(1-smooth(t,.14,.4)):patBow(c);
 const rise=bow*Math.min(1,(c.pats===1?.58:.87)+beat*.13+(again?.13:0));
 const lift=biting?c.biteBow*(1-smooth(t,.08,.27)):bow*smooth(c.patTime,.04,.46);
 const wave=biting?0:Math.sin((c.patTime-.18)*(still?6:12));
 const lick=lift*Math.max(0,wave)*(1-smooth(t,1.42,1.8));
 shadow(194,292,103,13);
 if(t>=(biting?1.36:patRestAt)){cat(204,291,0,1.85);return}
 // Pivot both views about the cheeks. The profile is drawn from the
 // nose, 41 units from centre. Match the 46-pixel sprite from ear to chin.
 const turn=biting?smooth(t,.16,.31)-smooth(t,1.20,1.36):0;
 const snap=biting?smooth(t,.25,.42)-smooth(t,.96,1.35):0;
 const hx=154.05-3*bow-2*lift+24*snap,hy=209.6+27*bow-15*lift-3*lick+3*snap;
 const scale=1.025,x=hx+41*scale,y=hy+8*scale;
 patLayer(()=>{
  if(bow>0)patBody(bow,rise,still?0:beat*5-3*lift);
  else{
   g.save();g.translate(204,291);g.scale(1.85,1.85);standingBody();g.restore();
  }
  if(turn>=.08||lift>=.14){
   scratchOval(hx+4-18*snap,hy+27,27,11,red,ink,3);
   scratchOval(hx-3-12*snap,hy+36,6.5,6.5,gold,ink,2);
  }
  if(turn>=.8){
   g.save();g.translate(x,y);g.scale(-scale,scale);
   sofaProfile(false);
   g.restore();
  }else patHead(hx,hy,lift,lick,biting?t<.09:wave>-.42,turn);
 });
 if(biting){
  const grip=t>=.41&&t<.98;
  if(t>.1&&t<1.36){
   const enter=1-smooth(t,.1,.41),pull=smooth(t,.98,1.36);
   sleeve(x-12+170*enter+171*pull,y+13-84*enter-44*pull,-.29,1.66);
   if(grip){
    oval(x-9,y+8,9,3,ink);
    canine(r,x-13,y+8);canine(r,x-5,y+8);
    bubble('ガブッ！',166,112);
   }
  }
 }else{
  if(t<.25){
   for(let j=-1;j<=1;j++){
    const k=10+(still?0:18*t/.25);
    r(232+j*k,190-patHipLift*rise-k+Math.abs(j)*5,4,8,gold);
   }
  }
  if(again)bubble('ぐいっ',177,97);
  else if(c.pats>=2&&t<.77)bubble('ぺろぺろ',113,116);
 }
}
function drawContact(s){
 if(s.touch.phase==='pat'||s.touch.phase==='patBite')return drawPat(s);
 if(s.touch.bristle||s.touch.puff&&s.touch.phase==='idle')return drawReverse(s);
 const a=s.touch,m=a.phase,t=a.timer;
 if(m==='content'){
  const ease=smooth(t,0,.62);
  shadow(194,292,103,13);
  cat(204,291+2*ease,30,1.85);
  if(t<1.9)heart(151,116-17*ease+3*Math.sin(t*5));
  if(t<1.3)bubble('ふぅ…',218,97);
  return;
 }
 if(m==='grab'||m==='handKick'){
  const kick=m==='handKick';
  g.save();g.translate(100,219);g.scale(1.91,1.91);
  clutch({right:false,phase:kick?'kick':'hold',timer:t,alternateKick:a.alternateKick},{x:0,y:0,h:{x:80,y:86}},s.catTime,true);
  g.restore();
  bubble(kick?'ケリケリッ':'がしっ！',188,68);return;
 }
 const idleFrame=Math.floor(s.catTime*3)%8;
 if(m==='refuse'){
  const back=Math.round(12*smooth(a.travel,0,62)*(1-smooth(t,.8,1.38)));
  shadow(194+back,292,103,13);
  cat(204+back,291,idleFrame,1.85);
  if(t<.68)bubble('すっ',133,110);
  return;
 }
 const ask=m==='ask',quick=m==='bite',nibble=m==='nip';
 const lifting=ask?Math.max(0,Math.sin(Math.min(t*3.45,Math.PI*2)*1.5)):0;
 const push=quick?Math.sin(Math.min(1,t/.32)*Math.PI):0;
 const shut=m==='stroke'||m==='calm'||nibble||ask&&lifting>.28||s.finger>0;
 shadow(194,292,103,13);
 const catX=Math.round(204-9*push);
 cat(catX,291-9*lifting,quick?16:shut?30:idleFrame,1.85);
 if(ask){
  sleeve(198,156-12*lifting,Math.PI+.12,1.9);
  if(t<1.4)bubble('ぐいっ',166,90);
 }else if(quick||nibble||m==='free'){
  const gentle=a.mood==='nip';
  const retract=m==='free'?Math.min(1,t/(gentle ? .56:.23)):0;
  const dx=204-catX,mouthX=biteCenter(catX,gentle);
  // Clear the sprite's smile before laying the fingers over the muzzle.
  if(m!=='free')r(mouthX-12,223,25,8,catStyle.atlasMuzzle);
  if(a.mood==='wrestle'){
   sleeve(146-dx+208*retract,231+retract*113,.76,1.86);
  }else bittenHand(catX,205*retract,53*retract);
  if(m!=='free'){
   biteFace(mouthX,gentle);
   bubble(gentle?'かぷっ':'ガブッ！',135,111);
  }
 }else if(isPurring(s)){
  heart(100,125+Math.sin(s.catTime*6)*5);
  bubble('ゴロゴロ',190,115);
 }
}
// The lens belongs to the active pointer only. Its frame never follows the cat.
function drawLens(s){
 if(legCamera(s)||!press?.catTap||s.flow||s.action||popup.open||document.hidden)return;
 if(!press.dragged&&s.catTime-press.since<.10)return;
 const radius=80,size=100,x=360-radius-4,y=radius+4+fullView.top;
 const lift=roomLift(s);
 const sx=clamp(Math.round(s.cat.x-size/2),0,360-size);
 const sy=clamp(Math.round(s.cat.y-27-lift-size/2),0,360-size);
 g.save();
 g.beginPath();g.arc(x,y,radius,0,Math.PI*2);g.clip();
 g.drawImage(stage,sx,sy,size,size,x-radius,y-radius,radius*2,radius*2);
 for(const [r,color,width] of [[radius-2,ink,4],[radius-5,cream,3]]){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.lineWidth=width;g.strokeStyle=color;g.stroke();
 }
 g.restore();
}
function draw(s){
 canvasBubbles.set(g,{owner:s,text:''});
 if(typeof workDraw==='function'&&workDraw(s))return;
 return withCatStyle(s.coatId,()=>drawScene(s))
}
function drawThriller(a,s){
 const t=a.t;
 if(a.kind==='nap'){drawRoom({...s,thrill:a});return}
 if(a.kind==='race'){
  const k=s.kitchen;
  stove(k,true,a);drawDebris(k);drawRace({...k,run:{t:6.4}},a,lifeSize(s),ownerGender(s));
  return;
 }
 g.drawImage(home,0,0,360,360);
 const away=smooth(t-thrillImpact,.04,.44);
 const wand={...toy(),phase:'miss',x:a.tx+(180-a.tx)*away,y:a.ty+(226-a.ty)*away};
 const b=shaft(wand);
 toyFurniture();wandBase(wand,t,b);plume(b);
 const goal={x:a.right?235:125,y:clamp(a.y+20,182,245)};
 const hipX=clamp(a.x+(a.right?-35:35),a.right?70:111,a.right?249:290);
 thrillerPose(t,hipX,a.y,.96,a.right,goal);

}
// The neck and hips move on separate beats. Mirror the entire skeleton,
// including the atlas face. Turn offscreen, then enter from the same edge.
function thrillerPose(seconds,baseX,baseY,size,right,goal,dirt=0){
 const dir=right?1:-1,edge=right?360:0;
 if(seconds>=5.55){
  if(seconds<thrillReturn)return;
  const scale=goal.scale??size,start=edge+dir*78*scale;
  const u=smooth(seconds,thrillReturn,thrillArrival),x=start+(goal.x-start)*u;
  const distance=Math.abs(x-start);
  const frame=u<1?8+Math.floor(distance/(13*scale))%4:0;
  shadow(x,goal.y,50*scale,8*scale);
  dustyCat({dirt},x,goal.y,scale,frame,u===1&&goal.right!==undefined?goal.right:!right);
  return;
 }
 const style=catStyle,cat=coatSheet(style),id=Object.keys(catCoats).find(key=>catCoats[key]===style);
 const {sin,cos,PI:pi}=Math
 const ink='#271c32',fur=style.fur,dark=style.atlasStripe,cream=style.bib,gold='#ffe056'

 const sat=x=>Math.min(1,Math.max(0,x)),ease=x=>sat(x)**2*(3-2*sat(x)),lerp=(a,b,x)=>a+(b-a)*x
 function oval(x,y,w,h,c,b=null,l=2){
  g.beginPath();g.ellipse(x,y,w,h,0,0,2*pi);g.fillStyle=c;g.fill()
  if(b){g.strokeStyle=b;g.lineWidth=l;g.stroke()}
 }
 function stroke(pts,c,w){
  g.beginPath();g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function limb(pts,w,c){stroke(pts,ink,w+3);stroke(pts,c,w)}
 function paw(x,y,angle=0){
  g.save();g.translate(x,y);g.rotate(angle)
  oval(0,0,7,4.6,style.socks,ink,1.7)
  for(const i of [-3,0])stroke([[i,2],[i,3.5]],style.atlasToes,1.2)
  g.restore()
 }
 function face(x,y,a,blink,shock,smug){
  g.save();g.translate(Math.round(x),Math.round(y));g.rotate(a)
  g.beginPath();g.moveTo(-31,-28);g.lineTo(25,-28);g.lineTo(27,7);g.lineTo(18,15);g.lineTo(8,21);g.lineTo(-25,21);g.closePath();g.clip()
  g.drawImage(cat,blink?5*152+20:20,54,58,50,-29,-27,58,50)
  if(smug){
   for(const x of [-12,7]){
    oval(x,3.5,5.2,2.5,x<0?fur:cream)
    stroke([[x-4,4],[x-2,2],[x+2,2],[x+4,4]],ink,2.2)
    oval(x,8,3.4,1.45,'#f4836099')
   }
   stroke([[-6,9],[-4,12],[-2,12],[-1,10],[1,12],[3,12],[5,9]],ink,1.55)
  }
  if(dirt&8)powder(0,-15,.76)
  if(shock>.4&&!blink){
   oval(-3,12,1.8,2.3,ink)
  }
  g.restore()
 }
 function pose(t,keys){
  let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++
  const a=keys[i],b=keys[i+1],u=sat((t-a[0])/(b[0]-a[0]))
  return a.slice(1).map((v,k)=>lerp(v,b[k+1],u))
 }
 function curve(points,width,color){
  g.beginPath();g.moveTo(...points[0]);g.bezierCurveTo(...points[1],...points[2],...points[3])
  g.strokeStyle=color;g.lineWidth=width;g.stroke()
 }
 function render(frame){
  const clock=frame/30,t=(clock-1.08)/1.16
  g.imageSmoothingEnabled=false;g.lineCap='round';g.lineJoin='round'

  // A small reflex at contact, before the first downbeat.
  const reflex=goal.landing===undefined?sin(pi*sat((clock-thrillImpact)/.21)):0;
  const lift=ease((t-.77)/.71),arch=ease((t-1.07)/.85),up=ease((t-2.02)/.68)
  const awake=ease((t-.6)/.16),twitch=sin(sat((t-.69)/.21)*pi)
  const [travel]=pose(t,[[0,0],[1.18,0],[1.62,5],[1.96,9],[2.22,17],[2.43,32],[2.68,61],[2.97,105],[3.3,160],[3.9,249],[4.6,362],[5.12,468]])
  const walk=sat(travel/230),phase=Math.max(0,travel-7)/56,beat=phase*2,step=ease((travel-6)/24),sway=sin(phase*2*pi)*step,hop=step*(1-cos(beat*2*pi))*3
  let [hy,sx,sy,nx,ny]=pose(t,[
  [-1,18,-56,18,-81,32],[.6,18,-56,18,-81,32],[.8,20,-56,19,-81,37],[.94,23,-57,21,-83,32],
  [1.08,39,-59,32,-86,37],[1.24,53,-59,40,-86,41],[1.45,55,-57,44,-85,41],[1.74,56,-54,50,-83,43],
  [1.98,54,-50,55,-81,44],[2.14,50,-47,64,-77,49],[2.28,47,-43,79,-73,59],[2.46,45,-37,94,-67,70],[2.7,51,-31,107,-62,85],[2.99,56,-24,113,-58,91],[3.35,54,-21,112,-56,92],[4.7,55,-22,111,-55,89]])
  let breath=sin((clock+(goal.landing===undefined?0:clamp(goal.landing-2.02,0,.88)))*3.5)*(1-lift)
  let hip=[0,-hy-hop-3*reflex];let sh=[sx+2*sway,-sy-hop+2.4*sway-breath-7*reflex]
  const head=[nx+2*sway+4*reflex,-ny-11*reflex-up*6-hop+2*sway-1.6*breath-twitch*2]

  const land=goal.landing,wait=land===undefined?0:1-smooth(land,2.16,2.34)
  const jolt=land===undefined?0:smooth(land,1.92,2.005)*(1-smooth(land,2.04,2.23))
  const feet=land===undefined?0:smooth(land,1.928,2.012)*(1-smooth(land,2.055,2.203))
  if(wait){
   const settle=7*Math.sin(Math.PI*sat(land/.23))
   hip[1]=lerp(hip[1],-44+settle+breath-39*jolt,wait)
   sh[1]=lerp(sh[1],-43+settle+breath-48*jolt,wait)
   head[1]=lerp(head[1],-59+settle+breath*1.8-56*jolt,wait)
   head[0]+=wait*(3+8*jolt)
  }
  const hipX=lerp(baseX+13*jolt,edge+dir*85*size,walk)
  g.save();g.translate(hipX,lerp(baseY,goal.y,walk));g.scale(right?-size:size,size)
  oval(-22+9*up,0,67-36*up-21*jolt,7-3*jolt,'#15203369')
  let tailLift=ease((t-.8)/.45),tw=sin(clock*3.8)
  let tailPts=[[10,hip[1]],[49,hip[1]+5+tw*3],[32+27*up,-7-12*up],[66-34*tailLift+tw*5+10*up,-9-tailLift*6+3*tw-7*up]]
  tailPts[2][1]-=wait*24+34*jolt;tailPts[3][1]-=wait*(42+8*sin(clock*4)+56*jolt)
  curve(tailPts,16+5*arch,ink);curve(tailPts,13+5*arch,fur)
  if(dark!==fur)for(let i of [.42,.65,.89,.96]){
   let [x,y]=[0,1].map(k=>tailPts.reduce((a,p,j)=>a+[1,3,3,1][j]*p[k]*i**j*(1-i)**(3-j),0))
   oval(x,y,6+2*arch,4+1.4*arch,dark)
  }
  // Use the same five wash zones as dustyCat, anchored to the moving joints.
  if(dirt&16)powder(...tailPts[3],.28)
  function hind(j){
   let u=(phase+(j>0?.5:0))%1
   let stance=u<.5?68*(u-.25):lerp(17,-17,ease((u-.5)*2))
   let raised=u<.5?0:sin(pi*(u-.5)*2)
   let x=lerp(10+j*6,6+j*10+stance*step,lift)
   x-=wait*9;
   let y=-5-step*raised*18-37*feet
   let knee=[lerp(-13,-9+stance*.3*step,lift)+j*10,hip[1]+10-raised*step*5]
   let ankle=[x+9,y-15+5*(1-lift)],col=j<0?style.shade:fur
   limb([knee,ankle,[x,y]],12,col)
   limb([[j*6,hip[1]],knee],24,col)
   paw(x-2,y,-raised*step*.56)
  }
  function fore(j){
   const far=j<0
   let float=ease((t-(far?2.18:1.94))/(far?.38:.35))
   let [px]=pose(t,[[0,far?-96:-76],[.8,far?-96:-76],[1.18,far?-101:-74],[1.76,far?-96:-72],[2.1,far?-91:-63],[2.5,far?-72:-43]])
   px=lerp(px,far?-67:-46,wait);
   const shoulder=[sh[0]+(far?-10:9),sh[1]+4]
   const swing=sin(phase*2*pi-1.1)*step
   const end=[lerp(px,shoulder[0]-(far?24:14)+j*swing*6,float),lerp(-5,shoulder[1]+51+3*j*swing,float)]
   end[1]-=feet*(far?50:43);end[0]+=feet*12;
   const elbow=[lerp(shoulder[0],end[0],.46)+6,lerp(shoulder[1],end[1],.53)-3]
   const wrist=[end[0]+3,end[1]-5],c=far?style.shade:fur
   limb([shoulder,elbow,wrist],13,c)
   if(dark!==fur)for(const q of [.36,.59]){
    const x=lerp(elbow[0],wrist[0],q),y=lerp(elbow[1],wrist[1],q)
    stroke([[x-5,y-2],[x+3,y+1]],dark,3)
   }
   paw(end[0]-2,end[1],float*(-.5+j*.13))
   if(!far&&(dirt&1))powder(end[0]-2,end[1]-3,.42)
  }
  hind(-1);fore(-1)
  // Arched spine. Interpolate the dorsal and ventral outlines separately.
  const H=hip[1],S=sh[1],X=sh[0],ridge=13+arch*16+up*3
  g.save();g.beginPath()
  g.moveTo(20,H+5)
  g.bezierCurveTo(33,H-23-arch*4,X+20,S-ridge-13*arch,X-4,S-ridge)
  g.bezierCurveTo(X-23,S-ridge+3,X-28,S-9,X-25,S+3)
  g.bezierCurveTo(X-15,S+31,X+8,S+13,-13,H+15)
  g.bezierCurveTo(-2,H+23,19,H+22,20,H+5)
  g.fillStyle=fur;g.fill();g.strokeStyle=ink;g.lineWidth=2.5;g.stroke();g.clip()
  curve([[X-27,S+6],[X-2,S+23],[X+6,S+15],[-7,H+18]],id==='tuxedo'?29:18,cream)
  if(dark!==fur)for(let q of [.14,.33,.51,.71,.9]){
   const x=X+(17-X)*q,y=lerp(S-ridge,H-17,q)-sin(pi*q)*11
   g.fillStyle=dark;g.beginPath();g.moveTo(x-6,y-11);g.lineTo(x+7,y-10);g.lineTo(x-6-up*9,y+19);g.closePath();g.fill()
  }
  g.restore()
  const col=fur
  g.save()
  g.translate(3,H+5);g.rotate(-.39*lift)
  oval(0,0,19,14+lift*6,col)
  for(let y of [-8,-1,6])stroke([[7,y],[16,y+2]],dark,3)
  g.restore()
  hind(1)
  oval(2,H+5,17,14,fur)
  for(let y of [-4,2,8])stroke([[8,H+y],[16,H+y+2]],dark,2.5)
  if(dirt&4){
   powder(lerp(X,0,.52),lerp(S,H,.52)-10-8*arch,.67)
   powder(1,H+1,.51)
  }
  fore(1)
  // Neck dips forward from the shoulder instead of extending in line with the spine.
  const neck=[[X+4,S-6],[X-10,S-14-arch*9],[head[0]+11,head[1]-17*arch],head]
  g.save();g.beginPath();g.rect(X-62,S-54,60,54);g.clip();curve(neck,34,ink);g.restore();curve(neck,32,fur)
  if(dark!==fur)for(let j of [0,1]){
   const ax=X-7-j*8,ay=S-14-arch*6+j*2
   stroke([[ax-4,ay-2],[ax-2,ay+5]],dark,3)
  }
  if(dirt&2)powder(X+3,S+7,.49)
  const [hx,hy2]=head
  g.save();g.translate(hx+6,hy2+8);g.rotate(-.32*arch)
  limb([[-17,1],[0,5],[12,1]],4,'#cc2035');oval(-3,7,4,4,gold,ink,1.5)
  g.restore()
  const smug=land>.33&&land<1.92
  const chin=land===undefined?0:smooth(land,.18,.56)*(1-smooth(land,1.92,2.01))
  face(hx,hy2-4*chin,.09*chin-.038-.145*arch+.052*sway+.17*jolt,land===undefined?(clock<.61||clock>.82&&clock<1.04):smug,land===undefined?awake:smooth(land,1.92,1.98),smug)
  if(land>1.932&&land<2.22){
   const a=land-1.932, pop=.78+.32*smooth(a,0,.055)-.1*smooth(a,.055,.125)
   g.save();g.translate(-76,-149-9*smooth(a,0,.09));g.rotate(-.12);g.scale(pop,pop)
   g.globalAlpha*=1-smooth(a,.212,.288)
   g.lineJoin='round';g.lineCap='round'
   function shape(points,fill,border,width){
    g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.closePath()
    if(border){g.strokeStyle=border;g.lineWidth=width;g.stroke()}
    g.fillStyle=fill;g.fill()
   }
   {
    g.translate(-14,-2);g.rotate(-.2)
    for(const [angle,len] of [[-.89,31],[-.14,43],[.65,28]]){
     g.save();g.translate(0,18);g.rotate(angle)
     shape([[-2,-9],[-7,-len-6],[6,-len-4],[2,-9]],'#ffcf38',ink,4)
     stroke([[0,-len-1],[0,-len+7]],'#fff6bc',3);g.restore()
    }
   }
   g.restore()
  }
  g.restore()
 }

 g.save();render(seconds*30);g.restore();
}

function drawScene(s){
 if(s.clip)return drawClaws(s);
 if(s.scene==='boxStory')return drawBoxStory(s);
 if(s.jigsaw){g.imageSmoothingEnabled=false;return drawJigsaw(s.jigsaw,s.name,jigBest(s,s.jigsaw))}
 if(s.visit?.kind==='guest')return drawGuest(s);
 if(s.visit)return drawVisit(s);
 if(s.thrill)return drawThriller(s.thrill,s);
 g.imageSmoothingEnabled=false;
 if(s.scene==='room'){
  if(s.quiz?.topic==='yesterday'&&s.quiz.phase==='act')return quizMemory(s);
  drawRoom(s);
  if(s.quiz)return drawQuiz(s);
  if(s.life.phase==='wormTrap')return;
  if(showClue(s))scuffDetail();
  if(cleanTrayView(s))return scoopView(s,true);
  if(s.chore==='scoop'){scoopView(s);drawTraySniff(s)}
  else if(s.chore==='vacuum'||s.chore==='mop'){floorTool(s.house.head,s.chore==='mop',s.house);vacuumReaction(s)}
  else{drawStamp(s);if(!isHidden(s))drawLens(s)}
 }
 else{
  if(s.scene==='food'){
   g.save();g.translate(87,296);g.scale(3.37,3.55);g.translate(-54,-148);
   if(s.residence==='garden')gardenRoom(true);else studioRoom(0,true);
   g.restore();
  }else{
   g.drawImage(home,0,0,360,360);
   // The close-up uses the unscaled curtain. Undo studioRoom's vertical crop.
   if(s.scene==='pet'&&Number.isFinite(s.clock)){
    g.save();g.scale(1,(144/110)*(360/(home.naturalHeight||home.height||296)));windowSky('studio',windowPeriod(s.clock));g.restore();
   }
  }
  if(s.scent)drawScent(s);
  else if(s.napTouch)drawNapClose(s);
  else if(s.scene==='kitchen')drawKitchen(s);
  else if(s.scene==='match')drawMatch(s);
  else if(s.scene==='hug')drawHug(s);
  else if(s.scene==='sniff')drawSniff(s);
  else if(s.scene==='toy')drawToy(s);
  else if(s.scene==='pet'){
   if(s.finger>0)drawGreeting(s);else drawContact(s);
  }else{
   const full=s.meal==='done'&&s.flow?.kind==='pour'&&s.flow.t>1.64;
   if(s.meal==='empty'||dist(s.cat,bowl)<86){
    shadow(194,292,103,13);
    if(s.flow?.sniffFood||flehmenTime(s,'food')>=0)drawFoodSniff(s);
    else{
     cat(204,291,full?5:Math.floor(s.catTime*3)%8,1.85);
     if(full)bubble('……',197,86);
    }
   }
   if(s.scene==='food')drawMeal(s);
  }
 }
 if(s.flow)drawFlow(s);
 else if(press?.stick&&s.scene==='room'&&!s.chore){
  const {x,y,stick}=press;
  g.save();g.beginPath();g.arc(x,y,28,0,Math.PI*2);g.fillStyle='#17162e55';g.fill();
  g.strokeStyle='#fff4d9cc';g.lineWidth=2;g.stroke();
  oval(x+stick.x,y+stick.y,10,10,cream,teal);g.restore();
 }
}
function drawTraySniff(s){
 const t=flehmenTime(s,'tray');
 if(t<=0)return;
 const start=flehmenStart('tray'),end=flehmenDuration('tray');
 const reach=smooth(t,0,.32)*(1-smooth(t,end-.27,end));
 const {lift,jaw}=flehmenMotion(t-start),sniff=t>.35&&t<start?Math.sin((t-.35)*Math.PI/.325)**2:0;
 // Keep even the raised ears below the right-hand clump.
 g.save();g.translate(269,318+28*(1-reach));g.scale(1.4*reach,1.4*reach);
 shadow(0,0,55,7);
 standingCloseup(-7-4*sniff+12*lift,7+3*sniff-15*lift,sniff>.65,-.19+.3*lift,jaw);
 g.restore();
}
function drawFoodSniff(s){
 const t=s.flow.t,reaction=flehmenTime(s,'food'),{withdraw,lift,jaw}=flehmenMotion(reaction);
 const approach=smooth(t,1.19,1.96)*(1-withdraw);
 const sniff=t>1.74&&t<2.32?Math.sin((t-1.74)*Math.PI/.29)**2:0;
 g.save();g.translate(204-20*approach,291);g.scale(1.85,1.85);
 standingCloseup(-7*approach-3*sniff+4*lift,14*approach+2*sniff-9*lift,sniff>.65,-.24*approach+.11*lift,jaw);
 g.restore();
 if(reaction<0&&t>1.55)bubble('すんすん',154,139);
}
function drawMeal(s){
 const t=s.flow?.kind==='pour'?s.flow.t:0;
 const adding=s.meal!=='empty',fill=clamp((t-.84)/1.08,0,1);
 const extra=adding?Math.min(maxScoops,(s.house.extraFood||0)+fill):0;
 dish(87,296,1.85,adding?s.remaining/13:fill,extra);
 if(!t||t>2.6)return;
 // A scoop comes in from the left. Rotate around its lip, so each
 // pellet leaves the same point as the scoop tips and the bowl fills.
 const reach=smooth(t,.03,.61)-smooth(t,1.93,2.56);
 const tip=smooth(t,.39,.86)-smooth(t,1.7,2.13);
 const x=-17+96*reach,y=191+12*tip;
 g.save();g.translate(x,y);g.rotate(tip*.95);
 block(-119,-5,77,12,'#69c7bd');
 block(-104,-15,31,28,shirt.skin);block(-227,-17,135,33,shirt.blue);r(-102,-15,4,27,shirt.stripe);
 block(-92,-15,25,12,'#ffcb91');r(-84,-5,3,14,'#d98256');
 for(let i=0;i<Math.ceil(10*(1-clamp((t-.63)/1.02,0,1)));i++)
  block(-48+i%5*8,-7-6*Math.floor(i/5),10,10,i%2?'#c37137':'#ffa850','#743728');
 block(-50,0,48,20,'#368d95');block(-45,9,38,14,'#368d95');
 r(-47,3,42,10,'#67cbbd');r(-42,13,32,5,'#45979d');block(-54,-3,56,9,cream);
 g.restore();
 for(let i=0;i<22;i++){
  const a=(t-.62-i*.048)/.246;
  if(a<0||a>1)continue;
  const px=79+(8+((i*17)%37-18))*a,py=203+(76-9*extra)*a*a;
  block(Math.round(px)-4,Math.round(py)-4,9,9,['#e28c43','#ffbe60','#bf6d3c'][i%3],'#713427');
 }
}
function washColor(color,alpha){
 if(alpha<=0)return;
 g.save();g.globalAlpha=alpha;r(0,0,360,360,color);g.restore();
}
function drawFlow(s){
 const {kind:k,t}=s.flow;
 const night='#16162f';
 if(k==='dusk'){
  // A last patch of amber light, then the moon appears through the window.
  washColor('#ff843f',.28*smooth(t,0,.86)*(1-smooth(t,1,2)));
  washColor('#20194a',.72*smooth(t,.48,2.54));
  g.save();g.globalAlpha=smooth(t,.79,1.98);
  throughWindow(s.residence,true,({left,right,top,sill})=>{
  g.translate(left,top);g.scale((right-left)/151,(sill-top)/63);g.translate(-106,0);
  for(let j=0;j<5;j++)r(103,j*12,157,12,['#141735','#21214b','#282b57','#343666','#434070'][j]);
  for(const [x,y] of [[143,8],[170,24],[219,39],[156,35],[212,7]])r(x,y,2,2,cream);
  const my=26-11*smooth(t,.85,2.47);
  const moon=212;
  oval(moon,my,10,10,gold,gold);oval(moon+4,my-3,9,9,'#242650','#242650');
  r(103,60,157,3,'#434070');
  for(let i=0;i<26;i++)r(104+i*6,48+(i*17)%8,6,16,'#292850');
  for(let i=0;i<18;i++)r(104+i*9,53+(i*4)%7,9,12,'#1b203e');
  });
  g.restore();
  washColor(night,smooth(t,owlStart+.02,flowLength.dusk-.1));
 }else if(k==='dawn'){
  const reveal=smooth(t,1.44,4.12);
  washColor('#ffbe74',.36*(1-smooth(t,2.42,4.11)));
  washColor(night,1-reveal);
  g.save();g.globalAlpha=smooth(t,.1,.91)*(1-smooth(t,1.75,2.88));
  const y=154-Math.round(smooth(t,.12,1.56)*13);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4;
   r(178+Math.cos(a)*22,y+Math.sin(a)*22,4,4,gold);
  }
  oval(180,y,14,14,'#ffb360',gold);
  r(143,156,74,6,night);r(148,156,64,3,gold);r(164,164,32,2,'#f68555');
  g.textAlign='center';g.textBaseline='middle';g.font='bold 21px sans-serif';g.fillStyle=cream;
  g.fillText(s.day+'日目の朝',180,198);
  g.restore();
 }else{
  const cut=flowCut[k],end=flowLength[k],start=k==='focus' ? .64:k==='pour'?2.36:0;
  washColor(night,t<cut?smooth(t,start,cut):1-smooth(t,cut,end));
 }
}

function drawDoorPose(v,x,y,t,right=true){
 const z=v ? .54*lifeSize(v) : roomCatScale, fur=catStyle.fur,shade=catStyle.shade, dark=catStyle.stripe, bib=catStyle.bib
 const rise=doorHeight(t),side=right&&rise>.62;
 const jaw=smooth(t,.24,.41)-smooth(t,.61,.82);
 const drop=49*(1-rise);
 const touch=(1-.24*(smooth(t,2,2.24)-smooth(t,2.24,2.46)))*rise;
 const farX=21+(338-x)/z*touch-21*touch,farY=-6+((59-y)/z+6)*touch;
 const nearX=12+29*rise,nearY=-6-73*rise;
 shadow(x-2,y,43*z,8*z)
 g.save();g.translate(x,y);g.scale(z,z);
 function leg(pts,rad,fill){
  for(let [w,c] of [[rad,ink],[rad-2,fill]]){
   for(let i=2;i<pts.length;i+=2)limbLayer(...pts.slice(i-2,i+2),w,c)
  }
 }
 const tail=[-16,-29,-32,-18,-44,-11,-56,-13,-64,-21,-64,-30]
 leg(tail,6,fur)
 if(dark!==fur)for(let i of [4,6,8])limbLayer(tail[i],tail[i+1],tail[i]+(i===8?0:1),tail[i+1]+(i===8?3:1),4,i===8?dark:shade)
 leg([-3,-32,5,-18,5,-6],8,shade);paw(7,-5)
 leg([12,-79+drop,20+10*rise,-17-68*rise,farX,farY],7,shade);paw(farX,farY)
 g.save();g.translate(0,-27);g.scale(1,1-.69*(1-rise));g.translate(0,27);
 shape([-29,-28,-28,-44,-21,-57,-17,-72,-16,-84,-10,-94,14,-89,22,-70,15,-41,10,-26,0,-17,-20,-17],fur,ink,3)
 shape([15,-86,20,-71,13,-42,8,-31,4,-40,7,-60,5,-73],bib,null)
 if(dark!==fur)for(let j=0;j<3;j++)shape([-17-j*2,-70+j*10,-5-j,-68+j*10,-17-j*2,-64+j*10],dark,null)
 g.restore();
 leg([-13,-27,-17,-12,-14,-6],9,fur)
 oval(-12,-32,16,15,fur,fur);paw(-11,-5)
 if(dark!==fur){
 shape([-26,-36,-15,-33,-25,-31],dark,null)
 shape([-26,-26,-15,-24,-21,-21],dark,null)
 }
 // The front-facing sprite already includes the collar above this shoulder.
 if(side)limb(-12,-84+drop,15,-81+drop,4,red)
 leg([5,-71+drop,12+7*rise,-16-47*rise,nearX,nearY],8,fur)
 shoulderFur(5,-71+drop,8,-3,0);paw(nearX,nearY)
 g.save();g.translate(4,-106+drop)
 if(side)sideFace()
 else {g.scale(-1,1);face(0,0,false,.17,0,jaw)}
 g.restore();g.restore()
}
function sideFace(){
 const c=catStyle
 g.save();g.rotate(-.29)
 shape([5,-14,17,-25,17,-9,9,-7],c.shade,ink,2)
 shape([-22,3,-21,-8,-20,-27,-6,-17,3,-17,14,-12,19,-6,21,1,27,6,24,13,17,19,6,21,-9,17,-20,12,-24,8],c.fur,ink,3)
 shape([-18,-22,-9,-14,-17,-8],c.ear,null)
 if(c.stripe!==c.fur){
 shape([-7,-16,-3,-7,-1,-16],c.stripe,null)
 shape([2,-15,6,-8,7,-13],c.stripe,null)
 shape([-21,-5,-8,-2,-21,1],c.stripe,null)
 shape([-21,4,-10,6,-20,9],c.stripe,null)
 }
 if(c.muzzle!==c.fur)shape([-20,7,-15,6,-15,4,-10,4,-10,3,-6,3,-6,2,2,2,2,1,10,1,14,-2,16,-6,17,-4,18,-2,20,1,25,6,23,12,16,18,6,19,-7,15,-19,11],c.muzzle,null)
 oval(9,-2,5,5,c.iris);oval(11,-3,3,4,ink,ink);r(10,-6,3,3,'white')
 r(22,4,5,4,ink);r(21,7,2,3,ink);r(16,10,6,2,ink)
 r(4,8,2,1,ink);r(8,10,2,1,ink)
 shape([4,10,-15,9],null,ink,2);shape([4,13,-10,16],null,ink,2)
 g.restore()
}
