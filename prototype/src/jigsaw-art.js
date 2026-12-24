// A little lakeside postcard, cut out of the same painting as the reference.
const jigCards=new WeakMap();
function jigCard(){
 if(jigCards.has(catStyle))return jigCards.get(catStyle);
 const c=document.createElement('canvas'),main=g;
 c.width=c.height=162;
 try{
  g=c.getContext('2d');g.imageSmoothingEnabled=false;
  r(0,0,162,162,'#66cdea');r(0,39,162,27,'#9ce4eb');r(0,56,162,20,'#ffe2a2');
  oval(129,28,17,17,'#ffdf76','#ffdf76');
  for(const [x,y] of [[-5,22],[37,36],[117,49],[72,10]]){
   r(x,y,35,5,'#fff9db');r(x+8,y-5,20,6,'#fff9db');r(x+14,y-9,9,5,'#fff9db');
  }
  for(const [x,y] of [[53,14],[61,10],[18,41]]){
   r(x,y,2,2,ink);r(x+2,y+2,2,2,ink);r(x+4,y,2,2,ink);
  }
  shape([-4,83,54,49,82,26,100,45,151,83],'#626fa6',null);
  shape([82,26,100,45,151,83,100,79,87,51],'#4b5286',null);
  shape([53,50,82,26,106,50,92,45,95,54,81,44,72,52,73,44],'#fff4da',null);
  shape([0,53,18,57,48,76,75,80,112,71,162,55,162,94,0,94],'#198779',null);
  r(0,85,162,55,'#298cae');r(0,91,162,39,'#4bc2c9');
  for(let i=0;i<23;i++)r(i*37%161,87+i*11%41,5+i%9,2,i%3?'#a8eee0':'#fdf7be');
  shape([106,108,121,84,121,108],'#fff8db',null);
  shape([124,88,134,108,124,108],'#ff7549',null);
  r(122,82,2,30,ink);r(104,110,34,3,'#bf4057');r(109,113,24,3,ink);
  shape([0,98,62,119,75,138,162,114,162,162,0,162],'#439457',null);
  r(0,140,162,22,'#81bd49');
  for(let i=0;i<16;i++){
   const x=i*31%162,y=145+i*17%16;
   r(x-3,y-1,7,3,i%2?'#fff1c9':'#ff7b79');r(x-1,y-3,3,7,'#ffcf55');
  }
  cat(53,145,5,.8,true);
 }finally{g=main}
 jigCards.set(catStyle,c);return c;
}
// Adjacent edges have opposite traversal, but the same signed displacement.
function jigPath(id){
 const col=id%3,row=Math.floor(id/3);
 g.beginPath();g.moveTo(-27,-27);
 function edge(x,y,dx,dy,bulge){
  const point=(s,h)=>[x+dx*s+dy*h*bulge,y+dy*s-dx*h*bulge];
  if(bulge){
   g.lineTo(...point(21,0));
   g.bezierCurveTo(...point(21,3),...point(17,9),...point(27,9));
   g.bezierCurveTo(...point(37,9),...point(33,3),...point(33,0));
  }
  g.lineTo(...point(54,0));
 }
 const k=id%2?1:-1;
 edge(-27,-27,1,0,row?k:0);edge(27,-27,0,1,col<2?-k:0);
 edge(27,27,-1,0,row<2?k:0);edge(-27,27,0,-1,col?-k:0);g.closePath();
}
function jigPiece(id,x,y,scale=1,loose=false){
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(scale,scale);
 if(loose){
  g.save();g.translate(1,3);jigPath(id);g.fillStyle='#572b37';g.fill();g.restore();
 }
 jigPath(id);g.save();g.clip();
 g.drawImage(jigCard(),-27-id%3*54,-27-Math.floor(id/3)*54);g.restore();
 g.strokeStyle=loose?'#39283a':'#2d354d66';g.lineWidth=loose?1.8:.8;g.stroke();g.restore();
}
// Bend the legs below the belly of the bristling pose (frame 11).
// Use the active coat sheet so the original socks and markings move too.
function jigKick(x,y,z,kick){
 const sheet=ageSheet(catStyle),sx=3*152,sy=136;
 g.save();g.translate(x,y);g.scale(-z,z);
 g.drawImage(sheet,sx,sy,152,105,-77,-127,152,105);
 for(const side of [-1,1]){
  const left=side<0?0:76;
  g.save();g.translate(0,-22);
  g.transform(1,0,side*kick*.46,1,0,0);
  g.drawImage(sheet,sx+left,sy+104,76,32,left-77,-1,76,32);
  g.restore();
 }
 g.restore();
}
function jigCat(a,h,m){
 const t=a.t,p=a.phase,busy=h?.kind==='cat'&&h.held>0;
 const away=p==='away'||p==='won'&&a.verdict==='ignore';
 const sleep=p==='sleep',mad=p==='rage'||busy;
 const f=mad?11:p==='won'&&a.verdict==='rub'?5:p==='scatter'&&t<1.2?3:0;
 const size=1.19,x=m.x-36,y=m.y+41+(sleep?2*Math.sin(3*t):0);
 let mouth=m;
 if(busy){
  const {lift,tilt,kick}=jigStruggle(h.held);
  shadow(x+3,y+15*lift,57-10*lift,8);
  g.save();g.translate(x,m.y);g.rotate(tilt);
  jigKick(0,41,size,kick);
  bristlingFaceMirrored(0,41,size);
  g.restore();
  // Keep the stolen piece attached to the mouth through each twist.
  mouth={x:x+36*Math.cos(tilt)-13*Math.sin(tilt),
   y:m.y+36*Math.sin(tilt)+13*Math.cos(tilt)-13};
 }else shadow(x+3,y,57,8);
 // Frames 22/23 already lift one forepaw. Pivot at the hind foot
 // so the paw makes contact with the table during each scrape.
 const scrape=p==='won'&&['sand','paw'].includes(a.verdict)&&t>.4&&t<3.25;
 if(scrape){
  const sand=a.verdict==='sand',beat=(t-.4)*(sand?2.3:1.3);
  const weight=smooth(t,.4,.75)*(1-smooth(t,2.95,3.25));
  const sweep=Math.sin(beat*Math.PI*2);
  const base=x-33;
  g.save();g.translate(base,y);
  g.rotate(weight*(sand ? .3+.055*sweep : .12+.04*sweep));
  cat(33+(sand?-5:5)*sweep*weight,0,sweep>0?22:23,size,true);g.restore();
  if(sand&&sweep<0)for(let i=0;i<3;i++)r(x+45-i*6,y-i*3,5,2,cream);
 }else if(sleep){
  g.save();g.translate(x+7-scratchBowl.x,y-scratchBowl.y);
  bowlPose({phase:'bowlSleep',time:1.3+t,right:true},null,2.05);
  g.restore();
 }else if(!busy)cat(x,y,f,size,!away);
 if(mad&&!busy)bristlingFaceMirrored(x,y,size);
 if((p==='watch'||p==='ready')&&f===0){
  const q=h?.pt||{x:234,y:176};
  const gaze=Math.atan2(q.y-m.y+10,q.x-m.x);
  for(const dx of [-11,11]){
   const u=m.x+dx,w=m.y-9;
   oval(u,w,6,6,catStyle.iris);
   oval(u+2*Math.cos(gaze),w+2*Math.sin(gaze),a.risk>.28?5:3,5,ink);
   r(u,w-3,2,2,cream);
  }
 }
 const cue=busy?'ウー…':mad?'シャーッ！':sleep?'すぅ…':away&&p==='away'?'…':
  p==='carry'?'むぐっ':p==='scatter'?'ガシャーン！':p==='inspect'?'くんくん':
  p==='watch'&&a.risk>.3?'！':p==='won'&&t<3.25?({sand:'カッ カッ',rub:'すりっ',paw:'ちょん',ignore:'ぷいっ'})[a.verdict]:'';
 if(cue)bubble(cue,77,busy?59:72);
 return mouth;
}
function bristlingFaceMirrored(x,y,z){
 g.save();g.translate(2*x,y-291);g.scale(-1,1);bristlingFace(x,z,4,true);g.restore();
}
function drawJigsaw(a){
 const p=a.phase,h=jigHands.get(a),m=jigPose(a),t=a.t;
 g.save();
 r(0,0,360,360,'#da945f');
 for(let i=0;i<10;i++){
  r(0,34+i*36,360,2,'#bf744e');r(0,36+i*36,360,2,'#f3ac6b');
  for(let j=0;j<5;j++)r((i*93+j*43)%354,41+i*36+j*5,12+8*j,2,'#cf8457');
 }
 r(0,0,360,40,ink);r(0,40,360,3,'#844436');
 printLabel('ジグソーパズル',76,20,16,cream,137);
 printLabel(a.done.length+' / 9',201,20,16,cream);
 block(253,5,97,30,a.left<=10?'#bb4052':'#236d70',cream);
 printLabel(['inspect','won'].includes(p)?(jigSeconds-a.left).toFixed(1)+' 秒':'残り '+Math.ceil(a.left)+' 秒',302,20,15,'#fffbe5',89);
 // The teal recess keeps the cut lines readable before any tiles are placed.
 block(145,52,180,181,'#874637');block(145,50,180,180,'#ffce82');
 r(152,57,166,166,ink);r(154,59,162,162,'#295665');
 for(let i=0;i<9;i++){
  const q=jigCell(i);
  g.save();g.translate(q.x,q.y);jigPath(i);g.strokeStyle='#73a19b';g.lineWidth=1.2;g.stroke();g.restore();
 }
 block(4,239,352,119,'#884947');block(4,236,352,119,'#f8dba3');
 r(78,242,2,107,'#bd815a');printLabel('お手本',42,254,13,ink);
 block(8,268,66,66,cream);g.drawImage(jigCard(),11,271,60,60);
 const completed=p==='won'||p==='inspect';
 if(completed)g.drawImage(jigCard(),154,59);
 for(let i=0;i<9;i++){
  const id=a.order[i],home=jigHome(i),cell=jigCell(id),done=a.done.includes(i);
  if((i===a.stolen&&p!=='ready')||i===h?.slot||(done&&completed))continue;
  if(p==='scatter'){
   const w=smooth(t,0,1.45),air=Math.sin(w*Math.PI);
   const start=done?cell:dist(home,a.origin)<1?{x:108,y:277}:home;
   g.save();g.translate(start.x+(home.x-start.x)*w+(i%2?-1:1)*air*32,start.y+(home.y-start.y)*w-air*(50+i*6));
   g.rotate((i%2?1:-1)*Math.PI*2*w);jigPiece(id,0,0,1-.26*w,true);g.restore();
  }else if(done)jigPiece(id,cell.x,cell.y);
  else jigPiece(id,home.x,home.y,.74,true);
 }
 if(p==='lunge'&&t<.42)jigPiece(a.order[a.stolen],a.origin.x,a.origin.y,.82,true);
 const mouth=jigCat(a,h,m);
 if(a.stolen>=0&&p!=='ready'&&!(p==='lunge'&&t<.42)){
  const home=jigHome(a.stolen);
  const w=p==='return'?smooth(t,0,.65):p==='rage'?smooth(t,.58,1.12):0;
  const q=p==='rage'?{x:108,y:277}:home;
  const x=mouth.x+(q.x-mouth.x)*w,y=mouth.y+13+(q.y-mouth.y-13)*w;
  jigPiece(a.order[a.stolen],x,y,.62+.12*w,true);
 }
 if(h?.kind==='tile'){
  const x=h.pt.x,y=h.pt.y-14;
  const goal=jigCell(a.order[h.slot]);
  if(jigFits(h.pt,goal)){
   g.save();g.translate(goal.x,goal.y);jigPath(a.order[h.slot]);
   g.strokeStyle=gold;g.lineWidth=5;g.stroke();g.restore();
  }
  jigPiece(a.order[h.slot],x,y,.94,true);
 }
 if(p==='won'){
  const verdict={sand:'砂をかけられた',rub:'お気に入り',paw:'念入りに確認',ignore:'興味なし'}[a.verdict];
  block(89,249,252,92,'#fff1c9','#b4784c');
  printLabel('検 品 結 果',163,270,13,'#935136');
  printLabel(verdict,163,297,18,ink,140);
  printLabel('持ち去り '+a.attacks+'回',163,321,13,'#774231');
  g.save();g.translate(289,295);g.rotate(-.13);
  block(-37,-34,74,68,cream,sealRed);
  for(const [x,y] of [[-19,-14],[-7,-22],[7,-22],[19,-14]])oval(x,y,4,5,sealRed,sealRed);
  oval(0,-6,12,8,sealRed,sealRed);
  printLabel('完成',0,17,19,sealRed);g.restore();
 }
 if(p==='ready'||completed||p==='lost'){
  const text=p==='ready'?'９ピース':p==='lost'?'時間切れ':p==='inspect'?'完成！':'検品済み';
  block(13,209,119,32,p==='lost'?'#963c49':'#236d70',cream);
  printLabel(text,72,225,16,cream,108);
 }
 g.restore();
}
