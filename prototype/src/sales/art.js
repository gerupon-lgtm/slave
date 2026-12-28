function paintIcon(kind){
 const can=document.createElement('canvas');can.width=36;can.height=32;
 const g=can.getContext('2d'),D='#352441',iv='#fff4d3',S='#eab552',O='#a86634',R='#bd3740',G='#157875',T='#80d8cb',B='#42679e',P='#e26b4b';
 const r=(x,y,w,h,c=D)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const b=(x,y,w,h,c)=>{r(x,y,w,h);r(x+1,y+1,w-2,h-2,c)};
 const a=(x,y,w,h,n,c)=>{r(x+n,y,w-2*n,h,c);for(let j=1;j<=n;j++)r(x+n-j,y+j,w-2*n+2*j,h-2*j,c)};
 const dot=(x,y,c)=>{r(x,y-2,1,5,c);r(x-2,y,5,1,c)};
 a(3,26,31,4,2,'#bc855a');
 if(kind==='call'){
  a(5,16,26,12,2,D);a(6,17,24,9,2,R);b(9,11,18,12,'#f67456');r(8,20,20,5,R);r(8,22,19,1,'#fc8765');
  a(12,11,12,12,3,D);a(13,12,10,10,3,iv);a(16,15,4,4,1,'#cf5151');
  for(const [x,y] of [[15,14],[17,13],[20,14],[21,17],[14,17],[18,20]])r(x,y,1,1,O);
  a(4,4,28,7,3,D);r(5,9,26,3,D);a(5,5,26,5,2,R);r(9,5,17,2,'#ff9570');r(11,10,14,2,D);
  b(3,9,9,6,R);b(24,9,9,6,R);r(5,10,5,1,'#ffa568');r(25,10,6,1,'#ffa568');
  dot(2,5,S);dot(33,4,S)
 }else if(kind==='flow'){
  b(8,2,20,11,iv);r(10,5,12,1,B);r(10,7,15,1,B);a(3,9,30,15,2,D);a(4,10,28,13,2,'#4390af');r(5,11,26,6,T);r(25,13,4,2,G);r(6,13,4,2,iv);b(6,17,24,5,B);b(9,19,18,11,iv);r(12,22,12,2,P);r(12,26,9,1,G);
  dot(32,6,S)
 }else if(kind==='route'){
  b(1,6,20,17,iv);b(20,11,11,12,G);b(27,16,7,8,T);b(22,12,7,6,'#a4e0f3');
  r(2,18,18,4,S);r(2,7,18,2,'#fdc873');r(20,19,13,4,G);r(30,20,3,2,iv);r(4,22,29,3,D);
  for(let x of [5,23]){a(x,20,9,9,2,D);a(x+2,22,5,5,1,'#9fb0c3');r(x+3,23,2,2,iv)}
  r(7,12,7,3,P);r(11,11,2,5,P);r(13,12,2,3,P);r(15,13,1,1,P)
 }else if(kind==='order'){
  b(5,11,26,17,'#db8f46');r(7,15,22,10,'#ffc569');b(5,7,26,7,S);b(3,5,30,7,'#ffdb88');
  b(14,5,8,11,iv);r(16,6,4,9,'#e7b051');r(8,20,5,3,O);r(8,24,8,1,O);
  b(20,18,8,7,iv);r(22,20,4,1,R);r(22,22,3,1,R);r(6,6,6,1,iv);dot(30,4,T)
 }else if(kind==='memo'){
  b(5,4,22,25,B);b(7,2,22,25,iv);r(8,3,20,6,'#e65c55');
  for(let i=0;i<4;i++){r(10+5*i,1,2,5);r(10+5*i,2,1,3,'#cbb5bd');r(10,12+3*i,i===3?7:13,1,'#6498af')}
  for(let i=0;i<15;i++){const x=30-Math.floor(i*.65);r(x,10+i,5,1);r(x+1,10+i,3,1,S)}
  b(29,9,6,4,P);r(20,25,5,1);r(20,26,3,1,iv);r(19,27,2,2);dot(32,5,G)
 }
 if(kind==='ink'){
  // Registration targets and a slightly off-register pair of ink drops.
  b(4,3,26,26,'#f9e5b2');r(5,4,23,22,'#fff7e1');
  for(const [x,y] of [[7,6],[26,23]])dot(x,y,B);
  for(const [x,y,c,l] of [[14,7,'#119dbb','#74eff6'],[21,9,'#e54c79','#ff9aae']]){
   for(let i=0;i<8;i++){let h=Math.floor(i*.73);r(x-h-1,y+i,2*h+3,2);r(x-h,y+i+1,2*h+1,1,c)}
   a(x-7,y+7,15,10,3,D);a(x-6,y+7,13,9,3,c);r(x-1,y+3,3,5,c);r(x-4,y+8,2,4,l);r(x-3,y+7,2,2,iv)
  }
  a(15,16,5,7,1,'#593b85');dot(31,7,S)
 }else if(kind==='meet'){
  b(3,5,30,23,B);b(3,4,30,22,iv);b(3,4,30,7,'#e3505d');r(5,5,26,2,'#ff907b');
  for(let x=8;x<=28;x+=10){b(x-1,1,3,7,G);r(x,2,1,3,'#8bd0e4')}
  for(let j=0;j<3;j++)for(let i=0;i<5;i++)r(6+5*i,12+4*j,3,3,i===1&&j===1?R:'#d9b589');
  a(19,14,16,16,4,D);a(20,15,14,14,4,G);a(21,16,12,12,4,T);
  r(26,17,2,6);r(27,21,4,2);r(21,21,1,2,iv);dot(2,11,S)
 }else if(kind==='cost'){
  b(4,2,22,27,B);b(4,2,22,26,'#89c9d5');b(6,4,18,7,'#ddf5d2');
  r(17,6,2,3,G);r(20,6,2,3,G);r(8,12,15,1,'#4495a7')
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)b(6+5*i,13+4*j,4,4,i===3?P:iv)
  a(20,15,15,15,4,D);a(21,16,13,13,4,O);a(21,16,13,11,3,S);a(22,17,11,9,2,'#ffe476');
  r(25,19,5,2,O);r(24,20,2,4,O);r(25,23,5,2,O);r(22,20,1,4,iv);dot(31,9,S);dot(17,26,iv)
 }else if(kind==='load'){
  r(1,24,34,4);r(2,25,32,2,'#9e624b');r(4,28,4,2);r(28,28,4,2)
  for(const [x,y,c,d] of [[3,13,'#e9a657','#fff1af'],[18,13,'#189180',T],[10,2,'#d77540','#ffda95']]){
   b(x,y,15,12,c);r(x+1,y+1,13,2,d);b(x+6,y,4,6,'#ffecc3');r(x+3,y+7,5,3,iv);r(x+4,y+8,3,1,O);r(x+12,y+5,1,5,d)
  }dot(30,6,S);dot(5,10,G)
 } if(kind==='photo'){
  b(5,4,7,5,R);b(11,2,12,9,B);b(21,4,9,6,G);
  a(1,6,34,22,3,D);a(2,7,32,19,2,'#e5b870');r(3,8,30,5,'#ffe6a5');r(3,13,30,10,'#427993');r(4,14,3,8,'#5da7c2');
  b(25,9,6,4,iv);r(4,9,4,2,R);
  for(let [n,c] of [[10,D],[9,'#f7f0dc'],[7,D],[6,B],[4,'#163352']])a(17-n,17-n,n*2+1,n*2+1,Math.ceil(n*.5),c);
  r(14,13,4,3,'#a6e4ee');r(13,15,2,3,T);r(20,19,2,2,iv);dot(31,4,S);dot(3,24,T)
 }else if(kind==='inspect'){
  b(1,22,34,7,B);r(2,23,32,2,'#b8c3d0');for(let i=4;i<34;i+=6)b(i,24,4,4,iv)
  b(3,6,22,17,O);r(4,8,20,12,'#fbbe6c');b(2,4,24,6,'#ffc164');b(10,4,6,9,iv);b(6,15,7,5,iv);
  for(let i=0;i<9;i++){r(25+i,18+i,5,3);r(26+i,19+i,3,1,P)}
  a(15,4,17,17,5,D);a(16,5,15,15,5,G);a(17,6,13,13,4,'#c4ffed');
  r(19,10,4,2,iv);r(21,13,2,2,G);r(23,14,2,2,G);r(25,12,2,2,G);r(27,10,1,2,G);dot(32,5,S)
 }else if(kind==='demo'){
  b(7,4,21,18,D);r(8,5,19,15,iv);r(10,7,15,2,B);r(10,11,9,1,R);
  a(1,10,34,15,3,D);a(2,11,32,13,2,G);r(3,12,30,6,T);r(6,13,24,1,iv);b(6,16,24,4,D);r(4,19,1,2,S);r(31,15,1,2,R);
  b(8,18,20,12,'#b1dadd');b(9,19,18,10,iv);r(11,21,5,6,'#5879ac');r(18,22,6,1,P);r(18,24,5,1,O);
  dot(30,6,P);dot(3,6,S)
 }else if(kind==='pitch'){
  r(17,4,2,26);r(12,28,12,2);b(4,4,28,20,iv);b(2,2,32,4,'#699fbd');b(3,23,30,3,B);
  r(7,8,12,2,B);r(8,15,4,6,P);r(14,12,4,9,S);r(20,9,4,12,G);
  for(let i=0;i<16;i++)r(19+i,13+i,2,3);
  a(17,11,5,5,1,R);r(20,12,2,1,iv);dot(31,8,T)
 }
 return can
}
const icons=Object.fromEntries('call flow route order memo ink meet cost load photo inspect demo pitch'.split(' ').map(id=>[id,paintIcon(id)]));
icons.proof=icons.memo;
icons.sales=icons.flow;
const icon=(id,css='')=>'<img class="pixel '+css+'" alt="" src="'+icons[id].toDataURL()+'">';
function drawFrame(canvas,scene,time,mood){
 const g=canvas.getContext('2d'),desk=scene==='desk',memo=scene==='memo';
 const ink='#251f38',tea='#a9593d',ivory='#fff8dd',sun='#ffc452',rose='#bf4353',oak='#f9b86b';
 const rect=(x,y,w,h,c=ink)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const box=(x,y,w,h,c,edge=ink,n=2)=>{rect(x,y,w,h,edge);rect(x+n,y+n,w-2*n,h-2*n,c)};
 const cut=(x,y,w,h,c,n=2)=>{rect(x+n,y,w-2*n,h,c);rect(x,y+n,w,h-2*n,c)};
 const cross=(x,y,size,col)=>{rect(x-size,y-1,size*2+1,3,col);rect(x-1,y-size,3,size*2+1,col);rect(x-2,y-2,5,5,col)};
 const font=(x,y,c,str,size=12)=>{g.fillStyle=c;g.font='bold '+size+'px monospace';g.textAlign='center';g.fillText(str,x,y)};
 canvas.width=360;canvas.height=Math.round(360*canvas.parentElement.clientHeight/canvas.parentElement.clientWidth);g.imageSmoothingEnabled=false;
 if(remote){
  const h=canvas.height,scale=Math.min(1.32,(h-8)/118),deskY=h-Math.ceil(52*scale);
  g.drawImage(roomPic,0,0,360,112,0,0,360,112);
  for(let y=112;y<h;y+=60){
   g.drawImage(roomPic,0,112,360,60,0,y,360,60);
   if(y>112)g.drawImage(roomPic,189,112,171,60,0,y,190,60);
  }
  // Wall clock in the room, synchronized to the work clock.
  g.beginPath();g.arc(40,21,10,0,Math.PI*2);g.fillStyle='#ffedbc';g.fill();
  function hand(a,n,w){for(let l=0;l<=n;l+=.35)rect(Math.round(39+Math.sin(a)*l),Math.round(20-Math.cos(a)*l),w,w)}
  hand(time*Math.PI/360,7,3);hand(time*Math.PI/30,11,2);
  rect(39,20,2,2,rose);
  const Y=deskY;
  box(15,Y,331,84,oak);rect(17,Y+2,327,4,'#ffd58a');rect(18,Y+44,323,3,'#cf7847');rect(16,h-4,327,4,tea);
  for(let k=0;k<10;k++)rect(22+(k*97)%266,Y+9+(k*18)%32,21,1,'#e69751')
  // The cat keeps the left side of the desk warm.
  cut(28,Y+4,102,38,ink,5);cut(30,Y+6,98,34,'#367c81',4);cut(32,Y+8,94,29,'#65bbb4',4);
  cut(42,Y+23,75,9,'#317377',4);
  if(!visiting)g.drawImage(atlas,3*152,136,152,136,29,Y-48,96,86);

  g.save();g.translate(183,Y);g.scale(scale,scale);g.translate(-259,-301);drawWFH(g,people,259,359,'type',.7);g.restore();
  box(258,Y+10,33,29,'#934d4b');box(261,Y+8,30,29,ivory,tea,1);rect(265,Y+12,20,3,rose);
  for(let j=0;j<3;j++)rect(265,Y+19+j*4,j===2?13:20,1,'#ab7052');

  mug(307,Y+19,'#d55f44');
  if(mood==='arrive'){
    g.save();g.translate(-139,0);
    cut(220,Y-79,66,47,ink);cut(222,Y-77,62,43,ivory);rect(224,Y-34,10,5);rect(226,Y-35,6,4,ivory);
    mail(252,Y-56);g.restore();
  }
  if(!desk&&['sales','proof'].includes(current.id)){
   // The speaker is in a video call, never sitting beside the cat.
   const boss=scene==='report',kind=boss?'boss':opts.manager?'junior':'customer';
   const scale=Math.min(1,Math.max(.65,(Y-5)/84));
   g.save();g.translate(351-86*scale,5);g.scale(scale,scale);
   cut(0,0,86,83,ink,4);rect(6,7,5,5,'#85e49e');
   font(47,14,ivory,'通話中',12);
   g.translate(3,20);
   if(kind==='customer'){
    g.beginPath();g.rect(0,0,80,60);g.clip();
    rect(0,0,80,60,'#f6d9a7');rect(0,10,80,20,'#ffc682');rect(0,49,80,11,'#a45b43');
    g.translate(40,93);g.scale(1.35,1.35);drawVisitor(g,people,0,0,'customer')
   }else drawCaller(g,people,kind,1);
   g.restore()
  }
  if(!desk){
   g.drawImage(icons[current.id],235,Math.max(76,Y-17),54,48);
   if(mood==='win'){cross(213,Y-74,5,ivory);cross(147,Y-82,5,sun)}
   if(mood==='bad')rect(213,Y-77,3,9,'#73d6fc')
  }
  return
 }
 g.save();if(desk)g.translate(0,Math.min(0,canvas.height-239));
 drawOffice(g,time,true,desk?(x,y)=>drawEmployee(g,people,x,y,'desk'):null);g.restore();
 function mail(x,y){
  g.save();g.translate(x,y);cut(-22,-15,44,30,ink);cut(-20,-13,40,26,'#ffdc74',1);
  for(let i=0;i<9;i++){rect(-19+2*i,-12+i*1,3,2,'#a95a3e');rect(17-2*i,-12+i*1,3,2,'#a95a3e');rect(-19+2*i,10-i,3,1,'#d39247');rect(17-2*i,10-i,3,1,'#d39247')}
  cut(-5,-6,10,10,rose);rect(-2,-4,4,4,'#ff9481');g.restore()
 }
 if(desk){
  g.translate(0,Math.max(-86,Math.min(0,canvas.height-239)));
  if(mood==='arrive'){
   cut(200,98,88,50,'#2e233c');cut(202,100,84,46,ivory);rect(219,147,10,4);rect(221,150,6,4);rect(220,146,8,2,ivory);
   mail(240,123);font(274,132,rose,'!',25);cross(295,98,5,ivory);cross(192,128,4,ivory);
  }else if(mood!=='working')drawVisitor(g,people,93,199,'boss');
  return;
 }
 // Two seats in the meeting corner. The city and the clock use the office's own palette.
 const sz=Math.min(1,canvas.height/169+.035);
 g.translate(Math.round(180*(1-sz)),Math.round(canvas.height-194*sz));
 g.scale(sz,sz);
 const report=scene==='report', other=report?'boss':opts.manager?'junior':'customer';
 for(const x of [88,270]){
  cut(x-42,99,84,66,ink,5);cut(x-39,102,78,60,'#237184',4);
  cut(x-36,104,72,50,'#45b6aa');rect(x-31,105,62,3,'#8addc5')
 }
 g.save();g.translate(89,195);g.scale(2,2);drawVisitor(g,people,0,0,other);g.restore();
 g.save();g.translate(271,196);g.scale(-2,2);drawEmployee(g,people,0,0,'desk');g.restore();
 if(mood==='bad'||mood==='no'){
  rect(258,118,17,7,'#ffc38a');rect(262,120,9,2,'#823342');
  rect(302,86,6,13,ink);rect(300,92,10,8,ink);rect(302,94,6,4,'#75dff7');rect(304,90,2,6,ivory)
 }else if(mood==='win'||mood==='accept'){
  for(let x of [255,277]){rect(x-5,106,11,10,'#ffc38a');rect(x-4,109,9,3,ink);rect(x-5,111,3,3,ink);rect(x+2,111,3,3,ink)}
  rect(249,116,7,3,'#ed8b74');rect(277,116,7,3,'#ed8b74')
 }
 // Table, tea cups, two proofs of the bakery handbill.
 rect(-46,142,452,62);rect(-46,145,452,55,'#c07547');rect(-46,146,452,44,'#f2ac60');rect(-46,146,452,4,'#ffda8c');rect(-46,188,452,4,'#ffca76');rect(-46,194,452,2,'#884638');
 for(let j=0;j<14;j++){let a=(j*67)%330;rect(a,154+(j*17)%32,22,2,j%2?'#e89753':'#ffbf70')}
 function mug(x,y,c){
  cut(x-2,y+17,29,6,'#b36d42');box(x+15,y+5,11,11,oak);cut(x,y,19,20,ink);rect(x+2,y+2,15,16,c);rect(x+2,y+2,15,5,ivory);rect(x+4,y+4,11,2,tea);rect(x+4,y+9,2,6,ivory)
 }
 mug(28,148,'#e86253');mug(300,147,'#4f85b9');
 box(227,149,49,31,'#5683b2',ink,1);box(231,147,40,30,ivory,tea,1);rect(235,151,18,3,tea);
 for(let i=0;i<4;i++)rect(235,157+4*i,i===3?20:31,1,'#8f8394');
 box(268,152,4,28,'#366e9c',ink,1);rect(269,174,2,4,sun);
 if(!memo){
  rect(77,152,36,27,'#a55740');box(80,149,35,28,ivory,ink,1);rect(82,151,31,5,rose);rect(86,159,23,3,tea);rect(86,164,12,2,oak);rect(86,170,18,1,tea)
 }

 // A different work sample sits on the desk for each activity.
 const symbol=icons[current.id];
 cut(136,162,90,12,'#aa583d',4);cut(138,160,86,11,'#da8049',3);
 g.drawImage(symbol,126,74,108,96)
 if(mood==='win'||mood==='accept'){for(let [x,y] of [[29,68],[144,51],[231,35],[327,97]]){cross(x,y,7,ink);cross(x,y,5,'#fff07d')}}
 if(mood==='bad'||mood==='no'){for(let [x,y] of [[318,73],[328,66],[338,80]]){rect(x,y,3,14,'#463867');rect(x+1,y,1,11,'#678cbc')}}
 if(mood==='idea'){
  cut(125,31,28,28,ink,5);cut(127,33,24,24,'#ffe068',5);rect(134,55,11,8,ink);rect(135,57,9,2,ivory);rect(132,38,5,6,ivory);
  rect(137,20,4,8,ink);rect(115,41,6,4,ink);rect(157,41,7,4,ink)
 }
}
