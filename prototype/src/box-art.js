// A small version of the assembled model, with the same personalised nameplate.
function boxModel(v,x,y,wear=0,flat=0,inside=false,blink=false){
 g.save();g.translate(x,y);
 shadow(0,0,30,4);
 g.scale(.34,.34);
 const roof=wear>=3?17:0;
 g.save();g.scale(1,1-.89*flat);
 const part=id=>{
  const q=cartonKit[id];
  cartonPart(id,q.x-239,q.y-223,1,false,v.name);
 };
 part(1);
 if(inside){
  g.save();g.beginPath();g.rect(-72,-112,144,100);g.clip();
  cat(-24,-11,blink?5:0,.99,true);g.restore();
 }
 part(2);part(0);
 if(wear>=2)for(const d of [-1,1]){
  shape([d*44,-40,d*56,-48,d*46,-49,d*54,-60,d*41,-55],'#754135','#713222',2);
  shape([d*57,-45,d*65,-51,d*58,-56],null,'#fff0ae',3);
 }
 g.restore();
 g.save();g.translate(0,39*flat+roof*(1-flat));g.rotate((wear>=3 ? .11:0)+flat*.01);
 g.scale(1,.98-.48*flat);part(3);part(4);g.restore();
 g.restore();
}
function boxPhone(v,ordered){
 r(0,0,360,360,'#be754a');
 for(let i=0;i<9;i++){
  r(0,i*44,360,3,'#924b37');r(0,i*44+3,360,2,'#edac71');
  r(13+i%3*9,i*44+24,26,2,'#a86042');
 }
 // Paw reaching for the phone from the right edge.
 g.save();g.translate(376,108+8*Math.sin(v.catTime*2));
 limb(14,-16,-50,24,15);paw(-52,24);g.restore();
 block(55,11,257,346,'#713f38','#713f38');
 block(50,4,260,348,'#444261');
 block(58,12,244,332,'#fff5d9');
 r(60,14,240,57,'#16495b');r(156,18,48,5,ink);
 shape([143,31,146,17,157,28],cream,null);
 shape([203,28,214,17,217,31],cream,null);
 printLabel('ニャマゾン',180,43,22,cream);
 shape([133,57,157,63,192,64,225,57],null,gold,3);
 shape([215,54,229,54,225,64],gold,null);
 if(ordered){
  oval(180,118,29,29,teal,teal);
  shape([165,117,177,130,196,105],null,'#fff9d9',6);
  printLabel('注文完了',180,175,24,ink);
  printLabel('明日の朝にお届け',180,208,18,teal);
  block(80,229,200,73,'#f8dfa7','#b47a44');
  g.save();g.translate(118,291);g.scale(.9,.9);boxModel(v,0,0);g.restore();
  printLabel('段ボールハウス',210,255,14,ink);
  printLabel('１点　０コイン',210,277,13,'#8b4826');
 }else{
  printLabel('段ボールハウス',180,88,19,ink);
  g.save();g.translate(180,171);g.scale(1.17,1.17);boxModel(v,0,0);g.restore();
  printLabel('表札つき　１点',180,184,14,'#71432b');
  printLabel('０コイン　明日お届け',180,212,17,teal);
  block(84,238,192,44,'#ad5127');
  block(84,234,192,44,gold);
  printLabel('注文する',180,256,21,ink);
  block(84,286,192,40,'#fff9e9','#986d50');
  printLabel('今は買わない',180,306,16,ink);
 }
 r(150,334,60,4,ink);
}
function boxOwner(v,x,y,reach=0){
 shadow(x,y,17,4);
 g.save();g.translate(x,y);
 ownerBody(ownerGender(v),0,reach>0,false,v.catTime);
 if(reach>0)for(const d of [-1,1]){
  const hx=d*(14+5*reach),hy=-14+15*reach;
  limb(11*d,-29,16*d,-20,5,shirt.blue);
  limb(16*d,-20,hx,hy,4,shirt.skin);oval(hx,hy,4,4,shirt.skin);
 }
 g.restore();
}
function boxOpening(v,t){
 const a=unboxTime,u=smooth(t,.15,a.arrive);
 const peek=smooth(t,a.peek,a.peek+.62);
 // Stop before the lift. The player takes out the pieces at the workbench.
 const scene={...v,p:{x:101+50*u,y:218-34*u},cat:{x:231-24*u-36*peek,y:219-14*u-10*peek},
  life:{...v.life,right:false}};
 drawUnboxing(scene,{id:'small',watch:t,elapsed:parcelClock(t)});
 if(t<1.55)bubble('ピンポーン',155,105);
 else if(t<3.55)bubble('じーっ',210,139);
 else if(t>4.9)bubble('くんくん',212,137);
}
function boxSleep(v,t){
 const u=smooth(t,1.45,2.6),settle=smooth(t,2.64,3.7);
 boxModel(v,246,219);
 drawGoodsCarton(v,unpack.ready);
 const x=211-48*u,y=223-30*u-50*4*u*(1-u)+5*settle+settle*Math.sin(t*3);
 g.save();
 if(u>.78){g.beginPath();g.rect(0,0,360,186);g.clip()}
 cat(x,y,u===0?0:u<1?10:settle>.4?5:0,.49,t<.94);g.restore();
 if(u>.78){
  block(122,186,58,22,'#e79e53');r(146,188,10,18,'#ffdf9a');r(128,192,11,8,cream);
 }
 if(t>3.75)bubble('すぅ…',163,136);
}
function boxWreck(v,t){
 const jump=smooth(t,.7,1.55),crash=smooth(t,1.52,1.84);
 const fold=smooth(t,4.1,5.2),lift=smooth(t,5.21,5.85),leave=smooth(t,5.92,7.15);
 const x=246-87*leave,y=219-28*lift;
 const ownerX=137+109*smooth(t,2.9,4.1)-87*leave;
 const reach=smooth(t,3.7,4.1)*(1-.98*lift);
 boxOwner(v,ownerX,218-12*lift,reach);
 if(fold<1){
  g.save();g.translate(x,y);g.scale(1-.27*fold,1-.75*fold);
  boxModel(v,0,0,3,crash);g.restore();
 }else if(leave<1){
  g.save();g.globalAlpha=1-smooth(leave,.65,1);
  block(x-23,y-5,46,10,'#e29756');r(x-18,y-1,34,2,'#85432d');g.restore();
 }
 const off=smooth(t,2.23,2.97),back=smooth(t,6.5,7.75);
 const cx=177+69*jump-54*off+54*back,cy=222-55*4*jump*(1-jump)-13*jump-26*4*off*(1-off)+13*off;
 const wiggle=t<.7?2*Math.sin(t*32):0;
 shadow(cx,222,20,4);
 g.save();g.translate(cx+wiggle,cy);g.rotate(-.12*smooth(t,7.8,8.4));
 cat(0,0,jump>0&&jump<1||off>0&&off<1?10:t>7.8?19:0,roomCatScale,t<2.2||t>2.95&&t<7.6);
 g.restore();
 if(t>1.53&&t<2.85){
  for(let i=0;i<7;i++){
   const u=smooth(t,1.53,2.85);
   r(246+Math.cos(i*2)*u*41,208-39*Math.sin(Math.PI*u)+i*2,4,3,cream);
  }
  bubble('バリッ！',234,133);
 }else if(t>7.75)bubble('……',235,151);
}
function boxVisit(v,b){
 const t=b.t,wear=b.wear,u=smooth(t,.2,1.34),out=smooth(t,4.25,5.18);
 const jump=u-out,roof=wear===2,bite=wear===1;
 const asleep=!wear&&t>1.6&&t<4.1;
 const inside=!wear&&jump>.84;
 const damage=wear+(t>=1.35?1:0);
 boxModel(v,246,219,damage,0,inside,asleep);
 if(!inside){
  const x=159+(roof?86:bite?58:76)*jump+(bite?2*Math.sin(17*t)*jump:0);
  const y=223-(roof?49:5)*jump-(bite?0:34)*4*jump*(1-jump);
  cat(x,y,roof&&jump>0&&jump<1?10:bite?17+Math.floor(t*8)%4:0,roomCatScale,!out);
 }
 if(t>1.48&&t<4)bubble(['すぅ…','ガジガジ','ミシッ'][wear],218,roof?102:143);
}
function drawBoxStory(v){
 const b=v.boxHome,t=b.t,p=b.phase;
 g.save();g.imageSmoothingEnabled=false;
 if(p==='phone'||p==='receipt'){boxPhone(v,p==='receipt');g.restore();return}
 const scale=roomCatScale,age=roomAge;
 roomAge=ageOf(v);roomCatScale=.54*lifeSize(v);
 try{
  const opening=p==='delivery',zoom=opening?1.94:1.98;
  g.translate(180,180);g.scale(zoom,zoom);g.translate(opening?-169:-209,opening?-158:-176);
  drawRoomInterior(v);
  if(opening)boxOpening(v,t);
  else if(p==='nap')boxSleep(v,t);
  else if(p==='visit')boxVisit(v,b);
  else if(p==='ruin'||p==='ask')boxWreck(v,p==='ask'?9:t);
  else{
   const u=smooth(t,.1,1.45);
   boxOwner(v,207-41*u,217);
   boxModel(v,220+26*u,192+27*u,0,0,true,false);
   if(t>1.7)bubble('ここ、すき',231,135);
  }
 }finally{roomCatScale=scale;roomAge=age;g.restore()}
}
