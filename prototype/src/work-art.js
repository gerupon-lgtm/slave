// Character art for the workday, native 360 px room grid.
// img is the game's people.png. Placement and tilt match the original owner.
function drawEmployee(g,img,x,feetY,pose,flip=false){
 const ink='#211b33',white='#fff5d6',skin='#ffc38a',peach='#e99363';
 const coat='#374978',fold='#29335a',light='#5366a0',shine='#7586b8',pants='#343856';
 const desk=pose==='desk',walk=pose==='walk',asleep=pose==='sleep';
 const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 function rounded(x,y,w,h,cut,c){
  r(x,y+cut,w,h-2*cut,c);
  for(let i=1;i<=cut;i++){
   r(x+i,y+cut-i,w-2*i,1,c);
   r(x+i,y+h-cut+i-1,w-2*i,1,c);
  }
 }
 function shape(x,y,w,h,cut,c){
  rounded(x,y,w,h,cut,ink);
  rounded(x+1,y+1,w-2,h-2,cut-1,c);
 }
 function hand(x,y,w=8,h=8){
  shape(x,y,w,h,2,skin);
  r(x+2,y+h-2,w-4,1,peach);
 }
 function leg(cx,sole){
  const dy=sole;
  shape(cx-5,-19,10,17+dy,1,pants);
  r(cx-2,-15,3,9+dy,'#494f74');
  r(cx-4,-8+dy,8,2,fold);
  shape(cx-5,-6+dy,12,7,2,'#4c3451');
  r(cx-3,-5+dy,5,1,'#a57e81');r(cx-4,-2+dy,10,1,'#352339');
 }
 g.save();g.translate(Math.round(x),Math.round(feetY));g.scale(flip?-1:1,1);
 g.imageSmoothingEnabled=false;
 if(asleep)g.translate(0,33);
 else{
  if(!desk){
   leg(walk?-8:-6,walk?-3:0);
   leg(walk?9:7,0);
  }
  // Single-breasted jacket, notched lapels and ivory collar.
  shape(-11,-34,24,19,2,coat);
  r(-10,-19,22,3,fold);
  r(-10,-26,2,7,fold); r(10,-26,2,7,fold);
  r(-8,-32,18,2,light);
  r(-7,-30,16,2,light);r(-5,-28,12,2,light);
  r(-6,-26,14,1,ink);r(-5,-25,12,1,light);r(-4,-24,10,1,light);
  r(-2,-23,6,1,light);r(-1,-22,4,1,light);
  r(-6,-32,14,2,white);
  r(-5,-30,12,2,white);r(-3,-28,8,2,white);r(-1,-26,4,2,white);
  r(0,-24,2,1,white);r(-1,-32,4,1,peach);r(0,-31,2,1,skin);
  r(-3,-30,1,2,'#9ab0cf');r(4,-30,1,2,'#9ab0cf');
  r(-2,-29,1,2,'#9ab0cf');r(3,-29,1,2,'#9ab0cf');
  r(0,-23,1,7,fold);
  r(1,-22,2,2,'#f6c25b');r(1,-18,2,1,'#e29645');
  // Sleeves turn in to rest on the keyboard, or hang to the sides.
  if(desk){
   for(const s of [-1,1]){
    g.save();g.translate(1,0);g.scale(s,1);
    shape(9,-32,8,12,2,coat);r(11,-31,4,2,light);
    shape(4,-26,13,7,2,coat);r(7,-25,7,1,light);
    r(13,-27,3,3,coat);r(6,-25,2,5,white);
    hand(1,-26,7,7);r(4,-21,1,1,peach);
    g.restore();
   }
  }else{
   for(const s of [-1,1]){
    g.save();g.scale(s,1);
    const lift=walk?(s<0?2:0):(s>0&&pose==='bag'?2:0);
    shape(9,-32,8,16-lift,2,coat);
    r(11,-31,4,2,light);r(14,-29,2,7-lift,light);r(10,-24,1,4-lift,fold);
    r(10,-20-lift,6,1,fold);r(10,-19-lift,6,2,white);
    hand(9,-18-lift);
    g.restore();
   }
   if(pose==='bag'){
    // Chestnut leather work bag, with the near hand wrapped over the handle.
    shape(13,-20,11,9,2,'#914232');
    r(15,-17,7,4,ink);r(15,-18,7,1,'#e19b52');
    shape(8,-14,28,15,2,'#9b4933');
    r(9,-10,26,7,'#c47140');r(9,-3,26,2,'#88402e');
    r(10,-13,24,2,'#e39353');r(11,-12,20,1,'#ffd284');
    r(9,-8,26,1,'#582a34');r(11,-6,1,3,'#ffbc70');
    for(const a of [12,29]){r(a,-13,3,12,'#5b2b31');r(a+1,-12,1,9,'#8b3e2b')}
    shape(19,-10,6,6,1,'#ffb846');r(20,-9,3,1,white);r(21,-7,2,2,'#b26031');
    hand(10,-20,8,7);
   }
  }
 }
 // Retain the actual tied hair, hair clip and closed-eye frame. Row 43 has one shirt pixel.
 g.drawImage(img,ownerColumn(ownerGender(s))*80,asleep?172:12,80,32,-40,-64,80,32);
 r(-10,-33,1,1,ink);
 g.restore();
}

// Same souvenir in the room, during a shift and inside a sales assignment.
// Anchor at the centre of its base so the pen and plaque clear the keyboard.
function drawDeskSouvenir(g,kind,x,y){
 const ink='#251e37',ivory='#fffae2',gold='#ffda67',bronze='#d78336';
 const r=(a,b,w,h,c=ink)=>{g.fillStyle=c;g.fillRect(x+a,y+b,w,h)};
 g.save();
 r(-10,-2,22,4,'#903f4166');r(-7,2,16,1,'#903f4144');
 if(kind==='mug'){
  // A glazed company mug with a hollow handle and a paw above the wordmark.
  r(6,-17,6,5);r(6,-9,6,5);r(10,-15,4,9);
  r(6,-15,6,2,'#69c7c5');r(10,-13,2,5,'#69c7c5');r(6,-8,6,2,'#69c7c5');
  r(-12,-20,20,18);r(-10,-22,16,22);
  r(-10,-18,16,14,'#338b96');r(-8,-18,12,16,'#338b96');r(-10,-18,13,14,'#6ac6c9');
  r(-10,-20,16,4,ivory);r(-8,-19,12,2,'#763e30');r(-9,-15,2,9,'#bef1dc');
  for(const [dx,dy] of [[-5,-12],[-2,-14],[1,-12]])r(dx,dy,2,2,ivory);
  r(-3,-10,4,3,ivory);r(-4,-9,6,2,ivory);r(-5,-6,8,1,'#155467');
 }else if(kind==='pen'){
  // Navy enamel pen with a gold clip, tilted into a wooden desk stand.
  for(let i=0;i<10;i++)r(4-i,-31+i*2,7,5);
  for(let i=0;i<10;i++){
   r(6-i,-29+i*2,3,2,i===0||i===5?gold:'#424369');
   if(i>0&&i<5)r(8-i,-29+i*2,1,2,ivory);
  }
  r(-7,-12,9,8);r(-5,-10,5,5,bronze);r(-5,-10,3,5,gold);
  r(-12,-6,24,6);r(-10,-8,20,8);r(-10,-6,20,4,'#8e4f39');r(-10,-6,20,1,'#d98b51');
  r(-5,-5,10,3,gold);r(-4,-5,4,1,ivory);
 }else if(kind==='shield'){
  r(-12,-30,24,26);r(-10,-28,20,22,'#a9393e');r(-10,-28,20,2,'#e16c51');
  r(-8,-26,16,12,gold);r(-6,-14,12,2,gold);r(-4,-12,8,2,gold);r(-2,-10,4,2,gold);
  r(-6,-24,12,8,'#176c62');r(-4,-16,8,2,'#176c62');r(-2,-14,4,2,'#176c62');
  r(-1,-23,2,2,ivory);r(-5,-21,10,2,gold);r(-3,-19,6,2,gold);
  r(-4,-17,3,2,gold);r(1,-17,3,2,gold);r(-4,-26,6,1,ivory);
  r(-13,-6,26,6);r(-11,-4,22,2,'#92504a');r(-5,-4,10,2,gold);
 }
 g.restore();
}

// 360px work-floor scene. The desk is layered in front of the room-size sprite.
function drawOffice(g,mins,working,renderPerson,v=s){
 g.save();g.imageSmoothingEnabled=false;
 const ink='#2a2139', plum='#4a3245', teak='#a6543d',rust='#bd623c',
   oak='#df9155', sand='#f6b96e',blond='#ffdc92', vanilla='#fff4ce',ivory='#fffcec',
   navy='#364361',slate='#596184',steel='#818da4',pale='#c2ced2',
   sea='#217880',aqua='#38aba5',mint='#86dcca',red='#d63e55',sun='#ffbc49',rose='#ff7e68';
 function r(x,y,w,h,c=ink){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
 function frame(x,y,w,h,c,b=ink,n=2){r(x,y,w,h,b);r(x+n,y+n,w-2*n,h-2*n,c)}
 function blob(x,y,w,h,c,n=2){r(x+n,y,w-2*n,h,c);r(x,y+n,w,h-2*n,c)}
 function box(x,y,w,h,c,b=ink,n=2){blob(x,y,w,h,b,n);blob(x+2,y+2,w-4,h-4,c,Math.max(1,n-1))}
 function oval(x,y,w,h,c){for(let i=-h;i<=h;i++){let q=Math.round(w*Math.sqrt(1-i*i/(h*h)));r(x-q,y+i,q*2+1,1,c)}}
 function ray(x,y,w,h,s,c){for(let i=0;i<h;i+=2)r(x+i*s,y+i,w,2,c)}
 function paw(x,y,c){r(x,y+2,2,3,c);r(x+3,y,2,3,c);r(x+6,y,2,3,c);r(x+9,y+2,2,3,c);blob(x+2,y+6,7,4,c,1);r(x+4,y+5,3,2,c)}
 function clock(cx,cy){
  oval(cx+1,cy+3,21,21,'#cd9460');oval(cx,cy,21,21,ink);oval(cx,cy,19,19,teak);
  oval(cx,cy-1,18,18,oak);oval(cx,cy,17,17,ink);oval(cx,cy,16,16,vanilla);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;r(cx-1+14*Math.sin(a),cy-1-14*Math.cos(a),2,2,i%3?teak:ink)}
  function hand(a,len,w,c){for(let i=0;i<=len;i+=.5)r(cx+Math.sin(a)*i-1,cy-Math.cos(a)*i-1,w,w,c)}
  hand(mins*Math.PI/360,9,3,ink);hand(mins*Math.PI/30,12,2,red);r(cx-1,cy-1,3,3)
 }
 // Morning sky over the train line, louvered window and raised wooden sill.
 function windowView(){
  r(80,0,204,102,ink);r(82,0,200,100,teak);r(84,0,196,96,oak);r(87,0,190,95,ink);
  r(89,0,186,93,'#81d6ee');r(89,38,186,55,'#a9e6ec');r(89,54,186,39,'#ffefbd');
  oval(231,48,13,13,'#fffac9');oval(231,48,10,10,'#ffffe4');
  for(let [x,y,w] of [[98,39,34],[154,49,39],[247,37,23],[203,53,27]]){
   r(x,y,w,3,ivory);r(x+4,y-3,w/2|0,4,ivory);r(x+10,y-6,9,3,ivory)
  }
  // Distant roof silhouettes and towers, in three depths.
  for(let i=0;i<19;i++){let h=8+i*17%19;r(89+i*10,81-h,i===18?6:10,h,'#cccdad')}
  function tower(x,y,w,c,d){
   r(x+4,y-4,w-9,4,c);r(x,y,w,89-y,c);r(x+w-6,y,6,89-y,d);r(x,y,w,2,'#ffedb0');
   for(let i=y+5;i<85;i+=7)for(let j=x+3;j<x+w-9;j+=6)r(j,i,4,3,(j+i)%4?d:'#ffefae')
  }
  tower(91,53,19,'#82a4b6','#6283a0');tower(105,62,24,'#c9beac','#9b949f');
  r(142,23,2,17,'#586786');r(140,24,5,2,ivory);tower(129,37,28,'#7899b6','#537499');
  tower(154,63,23,'#9bb9b9','#6d98a6');tower(183,47,20,'#b9b4b6','#8c8ca1');
  tower(198,56,21,'#76a9be','#577998');tower(218,70,24,'#c5bbb0','#97889b');
  tower(243,53,29,'#87a9b8','#637f9c');
  for(let i=0;i<15;i++){let y=77+4*(i%3);blob(89+i*12,y,16,14,'#579178',4);blob(89+i*12,y,12,7,'#90ba6a',3)}
  r(89,89,186,4,'#537c70');
  for(let x of [179]){r(x,18,7,75,teak);r(x+1,18,5,75,blond);r(x+2,18,2,75,vanilla)}
  for(let y of [0,8,16]){r(85,y,194,8,plum);r(86,y,192,6,'#b0896b');r(86,y,192,4,blond);r(86,y,192,1,ivory)}
  for(let x of [98,264])r(x,0,2,22,'#ae7357');
  r(269,22,1,21,plum);r(268,41,3,5,teak);r(268,41,2,3,sun);
  r(76,96,212,10,ink);r(78,98,208,3,blond);r(78,101,208,3,oak)
 }
 function post(x,y,c){r(x+1,y+2,11,12,teak);r(x,y,11,12,c);r(x+2,y+4,7,1,'#816156');r(x+2,y+7,4,1,'#816156');r(x+3,y-1,4,2,ink)}
 function board(){
  r(9,66,62,42,'#ce925f');frame(7,63,62,42,teak);frame(10,66,56,36,'#ce8259',sand,2);
  r(15,71,16,22,ivory);r(18,75,10,2,sky);r(18,80,8,1,steel);r(18,83,11,1,steel);r(18,86,7,1,steel);r(21,70,4,3,red);
  post(36,72,'#ffe360');post(49,81,mint);post(32,86,'#ffb0a0');
  r(295,18,54,67,'#d19c68');frame(293,15,54,67,teak);r(295,17,50,63,vanilla);r(295,17,50,12,red);r(295,19,49,2,rose);
  for(let x of [301,315,329]){frame(x,11,5,10,pale,ink,1)}
  r(306,33,26,3,navy);
  for(let j=0;j<5;j++)for(let i=0;i<7;i++)if((i>1||j>0)&&(i<5||j<4))r(299+6*i,42+j*7,4,4,i===0?red:i===6?'#537fb8':'#94858a');
  frame(315,54,8,8,sun,red,1)
 }
 const sky='#76cfe8';
 // A warm, softly checkered office floor with sunlight.
 r(0,0,360,360,'#ffdfaa');for(let x=4;x<360;x+=26){r(x,0,1,122,'#efbf86');r(x+1,0,2,122,'#ffedbc')}
 r(0,116,360,13,ink);r(0,118,360,5,oak);r(0,123,360,4,teak);
 for(let row=0;row<6;row++)for(let col=0;col<10;col++){
  let x=col*40-11,y=row*40+129;
  r(x,y,40,40,(row+col)%2?'#e6a264':'#edab6a');r(x,y,40,1,'#d69359');r(x,y,1,40,'#d69359');
  r(x+1,y+1,38,1,'#f5b677');
  for(let i=0;i<3;i++){let dx=(row*13+col*11+17*i)%28,dy=(row*11+col*23+7*i)%32;
   r(x+3+dx,y+3+dy,5,1,'#f8bd7d');r(x+2+dx,y+6+dy,3,1,'#d79256')}
 }
 ray(90,129,87,225,-.5,'#fff69f3d');ray(186,129,84,225,-.5,'#fff69f3d');
 windowView();board();clock(42,32);
 function files(x,y,colors){
  for(let [i,c] of colors.entries()){
    let h=i%3?23:26,l=x+i*9;
    frame(l,y-h,10,h,c,ink,1);r(l+2,y-h+3,6,6,vanilla);r(l+4,y-5,2,2,plum)
  }
 }
 // Low storage under the window; sliding doors and open binders.
 function cabinet(x,y,w){
  blob(x+2,y+34,w+5,12,'#693e3a55');r(x+5,y+2,w-10,41,ink);
  frame(x+1,y,w-2,41,steel);frame(x+3,y+5,w-6,33,pale,navy,1);
  r(x+4,y+6,w-8,3,'#a2acba');r(x+4,y+32,w-8,5,'#96a5b1');
  r(x+(w>>1),y+5,2,32,navy);for(let d of [-6,5])r(x+(w>>1)+d,y+16,3,7,slate);
  r(x+5,y+7,1,24,ivory);r(x+(w>>1)+2,y+8,1,24,ivory);frame(x,y,w,7,blond);r(x+2,y+4,w-4,1,oak)
 }
 cabinet(-6,111,80);cabinet(80,111,76);cabinet(156,111,76);cabinet(232,111,56);
 files(6,111,[sea,aqua,red,sun,slate]);files(240,111,[navy,steel,aqua,red]);
 function pot(x,y,s=1){
  g.save();g.translate(x,y);g.scale(s,s);
  r(-2,-45,4,48,plum);r(0,-45,1,47,'#5b8b53');
  for(let [dx,dy,dir] of [[-3,-52,1],[-13,-42,-1],[12,-35,1],[-12,-24,-1],[11,-19,1]]){
   r(Math.min(0,dx),dy+3,Math.abs(dx)+1,3,ink);r(Math.min(0,dx),dy+3,Math.abs(dx),1,sea);
   blob(dx-9,dy-8,19,15,ink,4);blob(dx-7,dy-6,15,11,'#19715c',3);
   blob(dx-7,dy-6,15,7,'#4ea260',3);r(dx-5,dy-6,8,2,'#a1d862');r(dx,dy,6,2,'#164752')
  }
  box(-13,-4,26,27,'#d46c42');frame(-16,-6,32,9,'#ef9454');r(-14,-4,27,2,blond);r(-11,3,18,15,'#f69955');r(-9,3,3,14,blond);r(-11,18,19,2,rust);g.restore()
 }
 oval(325,173,26,6,'#863d3748');pot(324,146,1.18);
 // Stationery
 function penpot(x,y){
  for(let [i,c] of [red,sky,sun].entries()){let top=y-25-[2,6,0][i];frame(x+1+i*5,top,4,21,c,ink,1);r(x+2+i*5,top+2,2,2,ivory)}
  box(x-1,y-16,19,17,sea);r(x+1,y-14,12,10,aqua);r(x+3,y-13,3,8,mint);r(x+1,y-14,15,2,mint)
 }
 function chair(x,y){
  r(x-5,y+27,10,48,ink);r(x-2,y+30,3,43,steel);r(x-25,y+67,50,5,ink);r(x-23,y+68,46,2,slate);
  for(let dx of [-22,17])box(x+dx,y+69,7,7,steel);
  box(x-30,y+10,60,39,sea,ink,5);box(x-29,y-5,58,37,sea,ink,5);
  blob(x-26,y-3,52,27,aqua,4);r(x-22,y-3,43,2,mint);r(x-27,y+1,2,19,mint);
  for(let dx of [-32,22]){r(x+dx+4,y+27,3,15);box(x+dx,y+25,10,7,slate)}
 }
 function desk(x,y,w){
  blob(x-4,y+81,w+11,20,'#793c3a63',4);r(x+2,y+34,w-4,44,ink);r(x+4,y+35,w-8,40,'#6b5060');
  frame(x+5,y+55,10,39,slate);r(x+7,y+57,3,34,pale);r(x+3,y+92,14,3);
  frame(x+w-50,y+52,46,42,steel);for(let dy of [59,75]){frame(x+w-48,y+dy,42,17,pale,slate,1);r(x+w-47,y+dy+1,39,2,ivory);r(x+w-33,y+dy+5,12,4);r(x+w-32,y+dy+5,10,1,steel)}
  frame(x,y,w,58,oak);r(x+2,y+2,w-4,5,blond);r(x+2,y+8,w-4,39,sand);r(x+2,y+45,w-4,6,'#e69a59');r(x+2,y+49,w-4,2,blond);r(x+2,y+51,w-4,2,teak);
  frame(x-1,y+52,w+2,8,teak);r(x+1,y+54,w-2,2,oak);
  for(let a of [2,15,29,37]){r(x+8+a,y+7+a,13,1,blond);r(x+w-48+a,y+8+a,10,1,oak)}
 }
 function monitor(x,y,w,h,on){
  r(x+4,y+h+7,w-8,5,'#a34e4266');frame(x+10,y+h+3,w-20,7,slate);r(x+13,y+h+5,w-26,2,steel);
  frame(x+(w>>1)-6,y+h-5,12,12,steel);
  box(x,y,w,h,navy);r(x+2,y+2,w-4,2,steel);r(x+3,y+5,w-6,h-10,'#454e6b');
  for(let i=0;i<8;i++)r(x+7+3*i,y+h-7,1,3,ink);
  paw(x+(w>>1)-5,y+9,pale);r(x+w-8,y+h-6,4,2,on?'#69ffb4':'#ee9845')
 }
 function keyboard(x,y){
  frame(x,y,41,12,steel,ink,1);
  for(let row=0;row<2;row++)for(let i=0;i<9;i++)r(x+3+4*i,y+2+4*row,3,3,navy);
  r(x+13,y+8,15,2,pale);box(x+45,y,9,12,pale);r(x+49,y+2,1,3,slate)
 }
 // The edge of a neighboring desk and a chair leave a walkable aisle.
 chair(4,160);desk(-100,195,150);monitor(-41,194,59,35,false);penpot(25,236);
 frame(-9,245,42,5,navy,ink,1);r(0,246,31,2,steel);
 chair(176,145);
 if(renderPerson){g.save();renderPerson(176,206);g.restore()}
 desk(101,187,162);
 // Worker's paperwork, mug and framed cat photograph
 frame(111,211,35,21,sky,navy,1);frame(114,207,35,23,vanilla,plum,1);
 r(119,211,19,2,teak);r(119,216,24,1,steel);r(119,219,17,1,steel);r(119,222,17,1,steel);
 r(143,217,3,15,ink);r(144,219,1,10,red);
 penpot(241,206);keyboard(156,186);monitor(186,191,59,35,working);
 const display=v&&typeof careerDisplay==='function'&&careerDisplay(v,'office');
 if(display)drawDeskSouvenir(g,display,166,231);
 else{
  oval(150,228,10,3,'#89463166');box(153,214,10,10,blond);box(141,211,16,18,red);
  r(143,214,11,11,rose);r(143,214,2,11,vanilla);r(142,212,14,4,ivory);r(144,213,10,2,teak);
 }
 frame(110,184,22,22,ivory);r(113,187,16,14,sky);r(113,197,16,4,'#8ecc71');
 r(116,189,3,6,ink);r(123,189,3,6,ink);blob(115,192,12,9,ink);r(117,192,8,7,steel);
 r(118,195,2,2,ink);r(123,195,2,2,ink);r(120,197,3,2,ivory);
 r(244,225,12,8,'#ffe26c');r(246,227,8,1,rust);r(246,230,6,1,rust);
 // A neighboring file cart peeks in at the bottom edge.
 frame(-12,326,92,46,teak);r(0,329,77,26,oak);r(0,332,76,19,sand);files(21,349,[navy,aqua,sea,rose,red]);r(0,350,78,4,blond);r(0,354,78,2);pot(7,331,.68);
 g.restore();
}

// Native 360px office grid, using the same head cells as people.png.
// Front of the handset faces the employee, so the player sees its case.
function drawPhoneUser(g,img,x,feetY){
 drawEmployee(g,img,x,feetY,'desk');
 g.save();
 g.translate(Math.round(x),Math.round(feetY));
 g.imageSmoothingEnabled=false;
 const ink='#211b33', cream='#fff5d6',skin='#ffc38a',sh='#e99363';
 function r(x,y,w,h,c=ink){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function block(x,y,w,h,c=ink){r(x+1,y,w-2,h,c);r(x,y+1,w,h-2,c)}
 // Lower the eyes by two pixels; the user is no longer facing the monitor.
 for(const a of [-4,7]){r(a,-44,3,2,skin);r(a,-42,3,4)}
 // Bent sleeves, white shirt cuffs and both hands curled around the sides.
 r(-10,-27,22,8);r(-12,-25,27,5,'#374978');
 r(-9,-27,5,6,cream);r(11,-27,3,6,cream);
 block(-5,-36,16,17,ink);block(-4,-35,14,15,'#207278');
 r(-3,-34,12,13,'#30bcb5');r(-2,-34,10,1,'#adffde');r(-3,-33,1,10,'#72e7ce');
 block(-3,-34,4,4);r(-2,-33,2,2,'#8799e3');r(-2,-33,1,1,'#fdfbed');
 r(3,-33,1,1,cream);
 // Paw-print case.
 r(0,-28,1,2,cream);r(2,-29,1,2,cream);r(4,-29,1,2,cream);r(6,-28,1,2,cream);
 r(2,-26,3,3,cream);r(1,-25,5,2,cream);
 for(const a of [-9,9]){
  block(a,-29,6,9);block(a+1,-28,4,7,skin);r(a+2,-22,2,1,sh);
  r(a+2,-26,2,1,'#ffda9b');
 }
 g.restore()
}
function drawVisitor(g,img,x,feetY,who){
 g.save();g.translate(Math.round(x),Math.round(feetY));g.imageSmoothingEnabled=false;
 const ink='#211b33',paper='#fff7e5',skin='#ffc38a',dark='#e99363';
 function r(x,y,w,h,c=ink){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function rounded(x,y,w,h,n,c=ink){
  r(x,y+n,w,h-2*n,c);
  for(let i=1;i<=n;i++){r(x+i,y+n-i,w-2*i,1,c);r(x+i,y+h-n-1+i,w-2*i,1,c)}
 }
 function box(x,y,w,h,n,c){rounded(x,y,w,h,n);rounded(x+1,y+1,w-2,h-2,n-1,c)}
 g.fillStyle='#48264051';g.beginPath();g.ellipse(0,0,19,4,0,0,2*Math.PI);g.fill();
 if(who==='shadow'){
  // Generic outline. Hair, clothes and glasses do not give away the identity.
  const shade='#3d3859',lit='#54516b';
  for(const a of [-11,2]){
   box(a,-18,10,15,1,shade);box(a,-6,13,7,2,shade)
  }
  box(-16,-34,33,21,4,shade);
  for(const a of [-16,10]){rounded(a,-27,7,17,2);rounded(a+1,-27,5,16,1,shade)}
  box(-18,-65,36,33,7,shade);
  r(-12,-63,22,2,lit);r(-16,-57,2,18,lit);r(-14,-61,3,4,lit);
 }else if(who==='boss'){
  // Dark suit, red tie, glasses, arms folded. Shoulder faces the main desk.
  g.save();g.scale(-1,1);g.drawImage(img,2*80,0,80,80,-40,-76,80,80);g.restore();
  r(1,-58,6,2,'#9b8596');r(7,-57,3,2,'#77687f');
 }else{
  const junior=who==='junior',fill=junior?'#277674':'#855279',low=junior?'#155160':'#5d405e',high=junior?'#4baba0':'#bc7596';
  for(const a of [-11,2]){
   box(a,-18,10,15,1,'#374365');r(a+2,-14,3,8,'#526189');
   box(a,-6,13,7,2,'#503347');r(a+2,-5,6,1,'#a27466');r(a+1,-2,11,1,'#352339')
  }
  // Open jacket, pressed collar, visitor pass on a lanyard.
  box(-11,-35,23,20,2,fill);r(-10,-19,21,3,low);
  r(-6,-33,14,4,paper);r(-4,-29,10,2,paper);r(-2,-27,6,2,paper);r(0,-25,3,2,paper);
  r(-7,-32,2,4,high);r(7,-32,2,4,high);r(-6,-29,2,2,high);r(6,-29,2,2,high);
  r(-4,-27,2,2,high);r(4,-27,2,2,high);r(1,-23,1,7,low);
  r(0,-32,3,2,skin);r(-2,-29,1,3,'#d8b3a0');r(4,-29,1,3,'#d8b3a0');
  if(junior){
   r(0,-30,3,6,'#2b4375');r(0,-28,3,1,'#7bc9f8');r(0,-25,3,1,'#7bc9f8')
  }else{
   r(-2,-31,7,3,'#942e52');r(0,-31,3,3,'#ffc965');r(1,-28,1,1,paper)
  }
  for(let side of [-1,1]){
   const a=side<0?-16:10;
   box(a,-33,8,16,2,fill);r(a+2,-32,4,2,high);r(a+2,-29,2,7,high);r(a+1,-20,6,2,paper);
   box(a,-18,8,8,2,skin);r(a+2,-12,4,1,dark);
  }
  r(3,-26,7,5);r(4,-25,5,3,paper);r(5,-24,3,1,'#598bb4');
  r(2,-19,2,1,'#ffcf65');
  if(!junior){
   // A slim folder and a hand supporting it.
   box(-15,-27,14,15,1,'#c67e34');r(-14,-26,12,2,paper);r(-14,-24,12,11,'#fac964');r(-13,-23,7,2,'#fff1bc');
   box(-16,-19,8,7,2,skin);r(-14,-14,4,1,dark);
  }
  // The junior's home-visit sprite has a raised arm next to the face.
  // Read only its hair and face, leaving the jacket below unobstructed.
  g.save();g.scale(-1,1);
  if(junior){
   g.drawImage(img,19*80+22,12,34,21,-19,-64,34,21);
   g.drawImage(img,19*80+24,33,32,5,-17,-43,32,5);
   g.drawImage(img,19*80+26,38,30,2,-15,-38,30,2);
   g.drawImage(img,19*80+28,40,21,3,-13,-36,21,3);
  }else g.drawImage(img,21*80,12,80,32,-40,-64,80,32);
  g.restore();
 }
 g.restore()
}

// 360 × 360 home grid. x,y = laptop centre and bottom of desk (259,359).
function drawWFH(g,img,x=259,y=359,pose='type',t=0){
 g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(x)-259,Math.round(y)-359);
 const ink='#211b33',white='#fff5d6',skin='#ffc38a',peach='#e99363',shirt='#4589d4',light='#83c3ed',dark='#2c5097',jeans='#374978';
 const r=(x,y,w,h,c=ink)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 function soft(x,y,w,h,cut,c=ink){
  r(x,y+cut,w,h-2*cut,c);
  for(let i=1;i<=cut;i++){r(x+i,y+cut-i,w-i*2,1,c);r(x+i,y+h-cut+i-1,w-i*2,1,c)}
 }
 function box(x,y,w,h,n,c){soft(x,y,w,h,n);soft(x+1,y+1,w-2,h-2,n-1,c)}
 function hand(x,y){
  box(x-4,y-4,9,9,2,skin);r(x-2,y+3,5,1,peach);r(x-2,y-3,4,1,'#ffdda3');r(x,y+1,1,2,peach)
 }
 function arm(a,b,c){
  const draw=(x,y,x1,y1,w,k)=>{
   let l=Math.max(Math.abs(x1-x),Math.abs(y1-y),1);
   for(let i=0;i<=l;i++)soft(Math.round(x+(x1-x)*i/l)-w,Math.round(y+(y1-y)*i/l)-w,w*2+1,w*2+1,Math.min(2,w),k)
  };
  for(let [w,k] of [[5,ink],[4,shirt]]){
   draw(...a,...b,w,k);draw(...b,...c,w,k)
  }
  r(a[0]-2,a[1]-2,5,2,light);
  r(Math.round((a[0]+b[0])/2)-4,Math.round((a[1]+b[1])/2)-2,9,4,white);
  r(c[0]-3,c[1]-4,7,2,dark);
  hand(...c)
 }
 const lap=pose==='lap'||pose==='pet',type=pose==='type',power=pose==='power';
 const left=lap?258:256,top=lap?229:type?241:236;
 const tick=Math.sin(t*13);
 // Place a narrow upholstered chair between the rug and the litter tray.
 r(232,294,63,7,'#faba6b');
 box(233,242,54,56,6,'#195568');soft(235,244,50,50,5,'#258e94');
 r(239,245,42,2,'#7ed8c3');r(235,250,2,32,'#58b9ac');r(283,250,2,32,'#1c6a77');
 box(231,287,58,14,3,'#216a76');r(234,289,52,4,'#56b7ab');
 for(let j of [230,278]){r(j+4,284,4,15);box(j,279,12,8,2,'#576386');r(j+2,280,8,2,'#9ca6bd')}
 // Seated owner's blue and ivory shirt; adjust torso position for leaning toward PC.
 const sy=top+31;
 box(left-13,sy-1,28,296-sy,2,dark);r(left-11,sy,24,290-sy,shirt);
 r(left-11,sy+4,24,5,white);r(left-11,sy+10,24,1,light);r(left+9,sy+1,2,2,light);
 const hip=type?292:287;
 box(242,hip,35,300-hip,3,jeans);r(243,hip+2,33,2,'#5366a0');
 if(lap)for(let a of [241,263]){box(a,281,16,19,5,jeans);r(a+3,283,9,2,'#5366a0')}
 // Use the game's original 32-pixel tall face, including the closed-eye frame.
 const blink=t%4.3>4.14||(pose==='pet'&&t%3.8<1.75);
 g.drawImage(img,ownerColumn(ownerGender(s))*80,blink?172:12,80,32,left-40,top,80,32);
 r(left-10,top+31,1,1);
 // Same desk and mug/book as the room. Only redraw the laptop footprint.
 r(228,301,71,2,'#251e37');r(228,303,71,1,'#d97c3d');r(228,304,71,42,'#efa452');
 soft(226,341,69,10,2,'#ab613e');
 box(224,297,70,25,2,'#999ba7');r(226,298,66,2,'#c6d0d8');
 for(let j=0;j<3;j++)for(let i=0;i<9;i++){
  const kx=228+i*7,ky=300+j*5;
  r(kx,ky,5,4,'#413750');r(kx,ky,5,1,'#655b74')
 }
 r(251,300,16,4,'#555068');r(229,315,59,1,'#69617b');
 // The upper right key lights up; laptop lid is facing the person.
 r(284,299,7,6);r(285,300,5,4,power?'#f27746':'#9cf2be');r(287,300,1,2,white);
 box(227,316,64,32,2,'#344158');r(229,318,60,2,'#8193ab');
 r(229,320,60,24,'#455476');r(231,320,2,22,'#536484');r(285,323,2,20,'#394967');
 for(let [a,b] of [[253,331],[256,329],[260,329],[263,331]])r(a,b,2,3,'#ccd8db');
 soft(255,334,8,4,1,'#ccd8db');r(258,333,2,2,'#ccd8db');
 r(231,345,57,1,'#556078');r(284,345,3,1,power?'#ff9057':'#9dffc0');
 // Forearms and fingertips, drawn over the keyboard for normal typing.
 if(type){
  arm([246,278],[241,291],[250,303+Math.round(1.3*tick)]);
  arm([268,278],[274,291],[268,303-Math.round(1.3*tick)])
 }else if(lap){
  arm([248,266],[238,277],[236,289]);
  if(pose==='pet')arm([270,266],[277,274],[265+Math.round(Math.sin(t*3.1)*4),276]);
  else arm([270,266],[279,277],[281,289])
 }else{
  arm([246,273],[236,283],[232,290]);
  if(power)arm([268,273],[280,281],[287,291]);
  else arm([268,273],[280,280],[284,283])
 }
 g.restore()
}
// Optional foreground pass after the cat for the 'pet' pose.
function drawWFHHand(g,x=259,y=359,t=0){
 g.save();g.translate(Math.round(x)-259,Math.round(y)-359);
 const px=265+Math.round(Math.sin(t*3.1)*4),py=276;
 const r=(x,y,w,h,c='#211b33')=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 for(let i=0;i<=277-px;i++){
  const a=277-i,b=274+Math.round(2*i/(277-px));
  r(a,b-4,1,9);r(a,b-3,1,7,'#4589d4')
 }
 r(px-3,py-4,7,9);r(px-4,py-3,9,7);r(px-3,py-2,7,5,'#ffc38a');r(px-2,py-3,5,7,'#ffc38a');r(px-2,py+3,5,1,'#e99363');r(px-2,py-3,4,1,'#ffdfa8');
 g.restore()
}

// 80 × 60 video feed with 12 pixels under the caller's shoulders for a separate name strip.
function drawCaller(g,img,who,t=0){
 g.save();g.imageSmoothingEnabled=false;g.beginPath();g.rect(0,0,80,60);g.clip();
 const boss=who==='boss',junior=who==='junior',self=who==='self';
 const ink='#211b33',skin='#ffc38a',paper='#fff5d6',ivory='#fffbe0',teak='#854536';
 function r(x,y,w,h,c=ink){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function box(x,y,w,h,c,edge=ink){r(x,y,w,h,edge);r(x+1,y+1,w-2,h-2,c)}
 function leaf(x,y){
  r(x+3,y-12,2,12,'#3e5042');
  for(let [a,b] of [[-1,-10],[4,-14],[5,-7]]){
   box(x+a,y+b,6,5,'#368158','#354047');r(x+a+1,y+b+1,3,1,'#a9db6b')
  }
  box(x,y,9,7,'#cc6043');box(x-1,y-1,11,3,'#ffb753')
 }
 // Home wallpaper and red curtain, or the slatted office windows.
 r(0,0,80,60,self?'#ffe3ad':'#f8d9a7');
 if(self){
  for(let i=2;i<80;i+=8){r(i,0,1,44,'#edaa78');r(i+1,0,1,44,'#ffefc9')}
  box(54,-2,29,38,'#79cdf1',teak);r(55,14,25,11,'#95dfed');r(55,21,25,12,'#fff0bb');
  r(69,16,11,2,ivory);r(73,14,4,2,ivory);
  for(let x=54;x<80;x+=5){let y=23+x%4;r(x,y,6,32-y,'#74a86a');r(x,y,5,2,'#acd574')}
  r(72,0,2,32,ivory);box(52,32,30,4,'#c67b45',teak);
  for(let i=0;i<33;i++){
   let w=6+Math.floor(Math.abs(21-i)*.55);
   r(51,i,w,1,'#a3274d');r(53,i,w-5,1,'#d03e58');r(54,i,2,1,'#fa7868')
  }
  box(50,20,8,4,'#ec9851',teak);
  // Wooden shelf, a couple of books and the same little house plant.
  box(-3,36,27,16,'#c88246',teak);r(0,37,23,1,'#ffcd7e');
  leaf(4,29);box(15,27,4,9,'#cf4e45',teak);box(19,25,5,11,'#5896be',teak)
 }else{
  const left=boss?19:0,right=boss?81:57;
  box(left,-2,right-left,36,'#98dcf0',teak);
  for(let i=0;i<4;i++){let y=3*i; r(left+1,y,right-left-2,3,'#c38554');r(left+1,y,right-left-2,2,'#ffdc93')}
  r(left+1,20,right-left-2,9,'#fff3bd');
  for(let x=left+1;x<right-2;x+=8){let y=16+x%9; r(x,y,7,30-y,'#84aecc');r(x+4,y+3,2,2,'#ffe59c');r(x+1,y+3,2,2,'#5485a3');r(x+1,y+7,2,2,'#5485a3')}
  r(left+2,12,2,18,ivory);r(right-6,12,2,18,ivory);
  box(left-1,30,right-left+2,4,'#f9ba64',teak);
  let shelf=boss?-3:61;
  box(shelf,4,22,46,'#90523e',teak);r(shelf+1,5,20,2,'#f8b65d');
  for(let y of [10,27]){
   r(shelf+1,y+12,20,3,'#ed9954');
   for(let i=0;i<4;i++){
    let x=shelf+1+i*5;box(x,y+i%2,5,12-i%2,['#286b86','#eb7565','#5eb6a6','#df9942'][(i+y)%4]);r(x+1,y+3,3,3,ivory)
   }
  }
  if(boss)leaf(65,29)
 }
 // Different blinking rhythms. Colours and coordinates correspond to people.png.
 const blink=(t+(boss?.33:junior?1.8:.83))%(boss?4.85:junior?4.13:3.92)<.14;
 const y0=boss?10:12,src=boss?2:junior?19:15,dx=boss?3:junior?3:-3;
 const dy=4-y0+((t+(junior?.4:0))%5.7>4.6?1:0);
 const fill=boss?'#414472':junior?'#277674':'#4589d4',edge=boss?'#282853':junior?'#155160':'#2c5097',shine=boss?'#626398':junior?'#4baba0':'#83c3ed';
 // Shoulder silhouette, collar, and jacket lapels.
 for(let i=0;i<26;i++){
  let w=Math.min(20,11+Math.floor(i*.8));
  r(40-w,34+i,w*2+1,1);r(41-w,34+i,w*2-1,1,fill);
  if(i>4){r(41-w,34+i,2,1,shine);r(38+w,34+i,2,1,edge)}
 }
 if(self){
  for(let y of [39,45,51]){const w=y===39?14:17;r(40-w,y,2*w,3,paper)}
  r(33,35,15,3,edge);r(35,35,11,2,paper);r(38,35,5,1,skin)
 }else{
  for(let i=0;i<12;i++){
   let w=8-Math.floor(i*.6);r(40-w,35+i,w*2+1,1,paper);r(38-w,35+i,2,1,shine);r(41+w,35+i,2,1,edge)
  }
  r(38,35,5,3,skin);r(37,38,7,2);r(38,40,5,6);
  r(38,38,5,2,boss?'#ff765d':'#549ddb');r(39,40,3,6,boss?'#be3348':'#314975');
  r(39,42,3,1,boss?'#e46055':'#7ccff9');
  if(junior){box(47,43,8,6,ivory);r(49,45,4,1,'#4478ae')}
 }
 const slice=(x,y,w,h)=>g.drawImage(img,src*80+x,y,w,h,dx+x,y+dy,w,h);
 if(junior){
  // Trim the raised hand from his home-visit pose.
  slice(22,12,34,21);slice(24,33,32,5);slice(26,38,30,2);slice(28,40,21,3);
 }else{
  slice(0,y0,80,32);
  if(boss){r(dx+32,dy+18,6,2,'#9b8596');r(dx+29,dy+19,3,2,'#77687f')}
  else r(dx+30,dy+43,1,1)
 }
 if(blink){
  for(const x of (boss?[30,43]:junior?[30,40]:[36,47])){
   r(dx+x,dy+(boss?30:32),3,5,boss?'#e6f5f7':skin);
   r(dx+x-1,dy+(boss?33:35),5,1)
  }
 }
 g.restore()
}

// Place the feed and the wall clock on the same game-time canvas.
// A lens change only selects a view into the day's already generated plan.
function workCard(x,y,w,title,body){
 g.save();
 block(x-2,y-21,w+4,85,ink);
 g.fillStyle=cream;g.textAlign='center';g.font='bold 12px sans-serif';
 g.fillText(title,x+w/2,y-7,w-3);
 g.translate(x,y);g.beginPath();g.rect(0,0,w,60);g.clip();body();
 g.restore();
}
function workShowVisitor(d,v){
 if(workLunch(v))return '';
 if(d.watching&&d.risk-d.visits*300>=270)return 'shadow';
 return d.visitor&&workSeconds(v)-d.at<540?d.visitor:'';
}
function drawRemoteDesk(v,time,watching,visiting=false){
 const t=v.catTime;
 drawRoomInterior(v);
 const lap=watching||workCatOnLap(v,time)&&v.life.phase==='rest';
 drawWFH(g,peopleSheet,259,359,watching?'pet':lap?'lap':'type',t);
 if(visiting)return;
 if(lap){
  cat(258,295,Math.sin(t*1.2)>.5?31:0,.52*lifeSize(v),false,ageOf(v));
  if(watching)drawWFHHand(g,259,359,t);
 }else if(typeof drawSeasonActors!=='function'){cat(169,242,Math.floor(t*2)%8,.54*lifeSize(v),true,ageOf(v))}
 else{
  const scale=roomCatScale,age=roomAge;
  roomCatScale=.54*lifeSize(v);roomAge=ageOf(v);
  try{
   if(!drawSeasonActors(v)){
    if(v.life.phase!=='rest')drawLivingCat(v);
    else cat(v.cat.x,v.cat.y,Math.floor(t*2)%8,roomCatScale,v.life.right,roomAge);
   }
  }finally{roomCatScale=scale;roomAge=age}
 }
}
function workDraw(v){
 if(!workDesk(v)||homeRoom(v))return false;
 const w=v.work,d=w.desk,time=workClock(v),t=v.catTime;
 g.save();
 try{
  withCatStyle(v.coatId,()=>{
   if(d.office){
    drawOffice(g,time,w.phase!=='ready',(x,y)=>d.watching?drawPhoneUser(g,peopleSheet,x,y):drawEmployee(g,peopleSheet,x,y,'desk'),v);
    const who=workShowVisitor(d,v);
    if(who)drawVisitor(g,peopleSheet,80,211,who);
    const cam=deskCamera(v),view=cam&&watchLive(v,cam);
    if(d.watching&&view){
     r(0,0,360,360,'#1c193788');
     block(7,52,346,251,ink);r(11,56,338,23,'#145f5d');
     g.fillStyle=cream;g.font='bold 14px sans-serif';g.textAlign='center';
     g.fillText('見守り　'+watchSites[cam.site],180,73);
     g.save();g.translate(11,80);g.scale(338/360,338/360);
     g.beginPath();g.rect(0,0,360,210);g.clip();watchDrawLive(view,t/6.6%1);g.restore();
     g.fillStyle=cream;g.fillText(workLunch(v)?'昼休み　13時まで':d.risk?'上司の足音に注意':'見守り中',180,295);
     if(who)drawVisitor(g,peopleSheet,64,356,who);
    }else{
     const photo=v.diary.photos?.find(x=>x.favorite)||v.diary.photos?.at(-1);
     workCard(226,280,116,view?'● '+watchSites[cam.site]:photo?.favorite?'写真　お気に入り':photo?'写真　'+photo.day+'日目':'うちの子　写真',()=>{
      if(view){
       // The live frame is 360 × 210, including the edges visible in the enlarged view.
       const zoom=60/210;
       g.translate((116-360*zoom)/2,0);g.scale(zoom,zoom);watchDrawLive(view,t/6.6%1);
      }
      else if(photo?.frame){
       const frame=frameState(photo.frame,photo.day);
       Object.assign(frame,{previewAge:photo.stage,previewGender:ownerGender(v),clock:photo.clock,coatId:photo.coat});
       g.scale(.33,.33);g.translate(0,-100);
       withCatStyle(photo.coat,()=>drawMemoryPose(photo.frame,frame));
      }
      else{r(0,0,116,60,'#ffe5b6');r(0,43,116,17,'#de955b');cat(58,54,0,.58,false,ageOf(v))}
     });
    }
   }else{
    drawRemoteDesk(v,time,d.watching);
    if(!workLunch(v))workCard(v.cat.x<155&&v.cat.y<235?241:10,113,101,'Web会議中　上司',()=>{
     g.scale(101/80,1);drawCaller(g,peopleSheet,'boss',t);
    });
   }
  });
 }finally{g.restore()}
 return true;
}
