// The certificate and the field animation share the same five-column grid.
// Art uses game pixels. Labels and names are laid out separately at runtime.
const sealRed='#ce4352',teal='#036a68',vellum='#fff6d7',bronze='#a75616',midnight='#17162e';
function shape(points,fill,stroke=midnight,w=2){
 g.beginPath();
 for(let i=0;i<points.length;i+=2)g[i?'lineTo':'moveTo'](points[i],points[i+1]);
 if(fill){g.closePath();g.fillStyle=fill;g.fill()}
 if(stroke){g.lineJoin='round';g.lineCap='round';g.lineWidth=w;g.strokeStyle=stroke;g.stroke()}
}
function printLabel(str,x,y,size,color,width=320,border=0){
 g.font='900 '+size+'px system-ui,"Noto Sans CJK JP",sans-serif';
 g.textAlign='center';g.textBaseline='middle';
 if(border){
  g.lineJoin='round';
  g.fillStyle=color;
  const hex=g.fillStyle;
  const light=hex==='white'||/^#[0-9a-f]{6}$/i.test(hex)&&
   .299*parseInt(hex.slice(1,3),16)+.587*parseInt(hex.slice(3,5),16)+.114*parseInt(hex.slice(5,7),16)>147;
  for(const [c,b] of light?[[midnight,2.8]]:[[midnight,2.8],[vellum,1.67]]){
   g.strokeStyle=c;g.lineWidth=border*b;g.strokeText(str,x,y,width);
  }
 }
 g.fillStyle=color;g.fillText(str,x,y,width);
}
function spark(x,y,k,c=gold){
 r(x-k,y-1,2*k+1,3,c);r(x-1,y-k,3,2*k+1,c);r(x-2,y-2,5,5,c);r(x,y,1,1,'#fff');
}
function medal(x,y,size=1){
 g.save();g.translate(x,y);g.scale(size,size);
 shape([-8,6,-7,19,0,15,7,19,8,6],sealRed,'#802e2c');
 shape([-10,-6,-6,-10,6,-10,10,-6,10,6,6,10,-6,10,-10,6],gold,'#9f531f');
 pad(0,0,.48,bronze);g.restore();
}
function pad(x,y,k,c,angle=0){
 g.save();g.translate(x,y);g.scale(k,k);g.rotate(angle);
 for(const [a,b] of [[-13,-4],[-5,-11],[5,-11],[13,-4]])oval(a,b,4,5,c,c);
 shape([-11,10,-10,6,-4,0,4,0,10,6,11,11,8,14,4,14,0,12,-4,14,-8,14,-11,12],c,c,1);
 g.restore();
}
function pawTip(x,y,k){
 g.save();g.translate(x,y);g.scale(k,k);
 shape([-17,1,-15,-6,-10,-10,9,-10,15,-5,17,3,15,8,11,10,-11,10,-16,8],catStyle.socks,midnight,2.6);
 for(const a of [-6,6])shape([a,9,a,4,a+1,2],null,midnight,1.9);
 g.restore();
}
// A tabby peering over the page. Both the expression and the arm move
// independently so the stamp touches the actual next cell.
function clerk(x,y,k,smile=true,tilt=0){
 g.save();g.translate(x,y);g.rotate(tilt);g.scale(k,k);
 const base=catStyle.cardFur;
 shape([-46,-9,-45,-42,-41,-49,-35,-48,-15,-36,15,-36,34,-48,41,-49,45,-44,46,-9,50,0,49,13,43,22,34,28,17,33,-17,33,-35,28,-44,21,-50,11,-50,1],base,midnight,3);
 for(const d of [-1,1]){
  g.save();g.scale(d,1);
  shape([23,-33,37,-43,40,-42,42,-23,35,-28], catStyle.cardEar,null);
  shape([18,-35,29,-31,40,-20],null,midnight,2.5);
  markCat('cardSide',d);
  g.restore();
 }
 markCat('cardCentre');
 shape([-48,6,-39,3,-34,3,-27,-3,-14,-7,-7,-7,0,-5,7,-7,14,-7,27,-3,34,3,39,3,48,6,47,13,42,21,34,26,16,31,-16,31,-34,26,-43,19,-48,12],catStyle.cardMuzzle,null);
 clerkFace(smile);
 shape([-26,30,-11,33,11,33,26,30,24,36,0,41,-24,36],red);
 oval(0,38,7,7,gold,midnight);r(-2,36,4,4,midnight);r(-1,39,2,5,midnight);r(-3,33,4,2,'#fff');
 if(smile){pawTip(-27,34,1);pawTip(27,34,1)}
 g.restore();
}
function cardPaper(x,y,w,h){
 for(const [e,c,dy] of [[0,midnight,6],[2,bronze,4],[3,'#fbb96c',0],[5,vellum,0],[9,'#dda968',0],[10,vellum,0]]){
  const a=x+e,b=y+e+dy,u=w-2*e,v=h-2*e;
  r(a+6,b,u-12,v,c);r(a,b+6,u,v-12,c);r(a+2,b+2,u-4,v-4,c);
 }
 for(let a of [x+11,x+w-12])for(let b of [y+11,y+h-12])spark(a,b,4,'#c88949');
}
function ribbon(x,y,w,h,k){
 r(x-6,y+6,w+12,h-2,'#05353e');r(x,y+3,w,h,midnight);
 block(x,y,w,h,teal,'#063f4c');r(x+4,y+2,w-8,2,'#5cbe99');r(x+6,y+h-4,w-12,1,'#0b4949');
 for(const a of [x+12,x+w-12])spark(a,y+h/2,4);
 if(k)printLabel('下僕認定スタンプカード',x+w/2,y+h/2,k,vellum,w-43);
}
function tile(i,ox,oy,pitch){
 return {x:ox+i%5*pitch,y:oy+Math.floor(i/5)*pitch};
}
function stampGrid(ox,oy,pitch,count,pulse=-1,factor=1,marksOnly=false){
 const radius=Math.round(pitch*.43);
 for(let i=0;i<cardSize;i++){
  const {x,y}=tile(i,ox,oy,pitch);
  const special=i%5===4;
  const paper=special?'#ffe5a1':'#fffbeb',edge=special?'#d99435':'#dab484';
  if(!marksOnly){
   r(x-radius+2,y-radius+3,radius*2-4,radius*2,'#e9cb90');
   for(const [inset,c] of [[0,edge],[1,paper]]){
    const b=radius-inset;
    r(x-b+4,y-b,2*b-8,2*b,c);r(x-b,y-b+4,b*2,b*2-8,c);r(x-b+2,y-b+2,b*2-4,b*2-4,c);
   }
  }
  if(i<count)pad(x,y,pitch/54*(pulse===i?factor:1),special?bronze:sealRed,[-.16,.11,-.22,.19,.02,.18,-.04][i%7]);
  else if(count>=0&&(special||i===count))spark(x,y,Math.round(pitch*.13),special?'#edb25d':'#e8c895');
 }
}
function certificate(ctx,p,catName){
 const original=g;
 try{
  g=ctx;g.save();g.scale(2,2);g.imageSmoothingEnabled=false;
  r(0,0,360,615,'#23213e');
  for(let i=0;i<10;i++)for(let j=0;j<18;j++){
   const x=i*39+6,y=j*36+(i%2)*17;
   r(x,y,3,1,'#424060');r(x+1,y-1,1,3,'#424060');
  }
  for(const [x,y,c] of [[59,78,gold],[104,64,gold],[256,42,'#6bdab9'],[291,24,gold],[316,65,cream],[72,587,gold],[304,587,'#6bdab9']])spark(x,y,6,c);
  cardPaper(14,84,332,472);
  clerk(180,55,1);
  ribbon(13,112,334,39,19);
  block(55,167,62,25,midnight,midnight);printLabel('Lv.'+p.level,86,180,16,gold);
  printLabel(p.title,199,179,22,'#4b3032',143);medal(292,177,1.05);
  for(let x=40;x<322;x+=7){r(x,204,4,1,'#bf9760');r(x,446,4,1,'#bf9760')}
  stampGrid(68,242,56,p.filled);
  printLabel(String(p.filled),63,472,28,teal);printLabel('/ 20',112,473,19,'#4b3032');
  printLabel(p.filled===20?'スタンプ満タン！':p.next?'あと'+p.left+'個で昇格！':'最高位に到達！',233,472,17,sealRed,154);
  block(40,494,280,45,'#f7e3ae','#f7e3ae');
  printLabel(p.next?'次の称号  ▶':'認定済み',100,516,13,'#654231');
  printLabel(p.next||p.title,222,516,19,'#4b3032',159);
  printLabel('スタンプ係　'+catName,180,586,15,cream,200);
 }finally{ctx.restore();g=original}
}
function stampPose(px,py,u){
 // Place the shoulder beside the next square, then lean in with the paw.
 // On the top rows the cat reaches sideways to keep its ears off the ribbon.
 const press=smooth(u,-.27,0)*(1-smooth(u,.08,.36)),lift=1-press;
 const high=py<180,side=py<217;
 const x=px+(high?57:side?52:37)+8*lift;
 const y=high?187+3*lift:Math.max(187,py-47-6*lift);
 const ax=px-x+(high?19:31)*lift,ay=py-y+(high?40:side?13:-12)*lift;
 return {x,y,ax,ay,high,press};
}
function stampClerk(px,py,u){
 const {x,y,ax,ay,high,press}=stampPose(px,py,u);
 g.save();g.translate(x,y);
 oval(0,30,29,18,catStyle.fur);pawTip(20,42,.77);
 const sx=-20,sy=high?13:27;
 g.save();g.translate(sx,sy);g.rotate(Math.atan2(ay-sy,ax-sx));
 const len=Math.hypot(ay-sy,ax-sx);
 shape([-5,-9,0,-12,len-4,-10,len+5,-6,len+5,7,len-4,10,0,12,-5,9],catStyle.fur,midnight,2.5);
 markCat('cardArm',len);
 g.restore();
 clerk(0,0,.78,false,-.03-.08*press);
 pawTip(ax,ay,.84+.2*press);
 g.restore();
}
// Cache the opaque paper separately from the animated paw and stamps.
let fieldPaper;
function makeFieldPaper(){
 const main=g,layer=document.createElement('canvas');
 layer.width=360;layer.height=360;
 try{
  g=layer.getContext('2d');
  cardPaper(9,97,263,246);ribbon(8,111,267,29,0);
  stampGrid(49,167,39,-1);
 }finally{g=main}
 return layer;
}
// Keep a safe placement for the whole award, including queued impressions.
// Placement is visual state only. Recompute after a turn of the device.
const stampPlaces=new WeakMap();
function stampPlace(s,{top,scale},title=false){
 const a=s.diary.stamp,phase=s.life.phase;
 const c=phase==='onLap'||phase==='bellyUp'?s.p:s.cat;
 const lift=phase==='hop'?hopHeight(s.life.time):
  ['sideJump','boxJump','boxOut','lapHop'].includes(phase)?35:0;
 // Protect the bubble above the ears and the landing spot through a jump.
 const y=c.y-lift,edge=top+4,bottom=top+Math.floor(360*scale)-4;
 const clear=b=>b.x+b.w<=c.x-55||b.x>=c.x+55||b.y+b.h<=y-96||b.y>=c.y+12;
 const old=stampPlaces.get(a);
 if(old&&old.top===top&&old.scale===scale&&old.title===title&&clear(old))return old;
 const above=y-96-edge,below=bottom-c.y-12;
 const right=c.x<180;
 // The clerk extends beyond the right edge of the paper. Reserve its full reach.
 const box=(w,h,k,compact=false)=>{
  w=Math.ceil(w*k);h=Math.ceil(h*k);
  return {x:right?356-w:4,y:above>=below?edge:bottom-h,w,h,k,compact,top,scale,title};
 };
 let b;
 if(title){
  b=box(288,54,scale);b.x=Math.round((360-b.w)/2);
 }else{
  // Once the cat walks into the sheet, keep the smaller version until it ends.
  if(!old?.compact&&phase==='rest'){
   for(const k of [scale,.8]){
    b=box(314,254,k);
    if(clear(b))break;
   }
  }
  if(!b||!clear(b))b=box(272,102,Math.min(scale,Math.floor(Math.max(above,below))/102),true);
 }
 stampPlaces.set(a,b);
 return b;
}
function drawStamp(s){
 const d=s.diary,a=d.stamp;
 if(!a||readingResume(s)||!canStamp(s)||press?.catTap||!fullStamp(d))return;
 const t=a.t,{at,u,slot,filled:shown,total,next,finished,rank,left}=stampFrame(d,progress(d));
 const {x,y,k,compact}=stampPlace(s,fullView,finished);
 g.save();g.translate(x,y);g.scale(k,k);
 if(finished){
  if(a.up){
   g.translate(-36,-18);
   g.globalAlpha=smooth(t,at,at+rankFade)*(1-smooth(t,at+rankFade+rankHold,stampDuration(d)));
   noticeBox(36,18,288,54,midnight,'#e5c581');
   medal(68,43,1.12);
   printLabel((rank.level===2?'初昇格！':'Lv.'+rank.level)+'　'+rank.title,196,45,20,gold,215);
  }
  g.restore();return;
 }
 g.globalAlpha=cardOpacity(t,at,a.up);
 const caption=shown<total?'押印中…':shown===20?(a.up?'Lv.'+rank.level+' に昇格！':next&&left>0?'満タン！ あと'+left+'個':'スタンプ満タン！'):
  a.roll&&slot<rank.filled?'繰り越し '+rank.filled+'個':next?'あと'+left+'個で昇格！':'最高位に到達！';
 const ox=49,oy=167,pitch=39;
 const {x:px,y:py}=tile(slot,ox,oy,pitch);
 if(compact){
  // Scale only the grid and the animated clerk. Keep the text legible.
  cardPaper(0,0,272,96);ribbon(159,12,102,24,0);
  printLabel('スタンプカード',210,24,13,vellum,78);
  printLabel(total+' / 20',206,54,18,teal,110);
  printLabel(caption,206,74,13,sealRed,110);
  g.translate(-3,-65);g.scale(.5,.5);
 }else{
  g.translate(0,-96);
  g.drawImage(fieldPaper??=makeFieldPaper(),0,0);
  printLabel('下僕認定スタンプカード',141,126,15,vellum,224);
  printLabel(total+' / 20',68,318,18,teal);
  printLabel(caption,189,318,14,sealRed,138);
 }
 stampGrid(ox,oy,pitch,shown,slot,u<0?1:1+.22*(1-smooth(u,0,.36)),!compact);
 if(u>-.42&&u<.8){
  g.save();g.globalAlpha*=smooth(u,-.42,-.24)*(1-smooth(u,.52,.78));stampClerk(px,py,u);g.restore();
 }
 if(shown===20&&u>=0&&u<.86){
  for(let i=0;i<5;i++){
   const b=i*2.4,v=19+13*smooth(u,0,.45);
   spark(px+Math.cos(b)*v,py+Math.sin(b)*v,Math.round(5*(1-u/.86)),i%2?gold:'#ffb33a');
  }
 }
 g.restore();
}

// Draw in room coordinates, extending beyond the playfield to the actual badge.
// This transparent layer never receives input and stays out of saved photos.
const pawOrigins=new WeakMap();
function pawOrigin(s,{top,scale},n){
 const a=s.diary.stamp,c=inLap(s)?s.p:s.cat;
 const fits=p=>p.y-54>=top&&p.y+38<=top+360*scale;
 const safe=p=>Math.abs(p.x-c.x)>(n>1?104:85)||p.y<c.y-137||p.y>c.y+66;
 const last=pawOrigins.get(a);
 if(last&&fits(last)&&safe(last))return last;
 let best,score=-Infinity;
 for(const y of [246,192,130,90,282])for(const x of [211,161,259,98,295,65]){
  const p={x,y};
  if(!fits(p))continue;
  const value=(safe(p)?500:0)+Math.min(105,dist(p,{x:s.p.x,y:s.p.y-34}))
   +(s.target?Math.min(95,dist(p,s.target)):0)-.45*dist(p,{x:211,y:246});
  if(value>score){score=value;best=p}
 }
 const point=best||{x:c.x<180?275:85,y:top+scale*180};
 pawOrigins.set(a,point);return point;
}
function inkPaw(x,y,k,angle,bonus,worn){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(k,k);
 const ink=bonus?'#ffbd26':'#e3454e';
 for(const [fill,dy,w] of [['#652633',2,5],[vellum,0,3],[ink,0,0]]){
  g.save();g.translate(0,dy);
  for(const [px,py] of [[-13,-5],[-5,-12],[5,-12],[13,-5]]){
   g.beginPath();g.ellipse(px,py,4+w/2,5+w/2,px*.034,0,Math.PI*2);g.fillStyle=fill;g.fill();
  }
  g.beginPath();g.moveTo(0,0);g.bezierCurveTo(6,0,14,10,10,14);
  g.bezierCurveTo(7,17,3,13,0,13);g.bezierCurveTo(-3,13,-7,17,-10,14);
  g.bezierCurveTo(-14,10,-6,0,0,0);g.fillStyle=fill;g.fill();
  if(w){g.strokeStyle=fill;g.lineWidth=w;g.stroke()}
  g.restore();
 }
 if(worn)for(let i=0;i<24;i++)r((i*7)%13-6,5+(i*5)%8,1,1,'#fff6d765');
 g.restore();
}
function pawJourney(s,frame,end,reduced){
 const a=s.diary.stamp,{n,landed}=frame,t=a.t;
 const origin=pawOrigin(s,fullView,n),base=chores[a.kind][1];
 const seed=s.day+stampIndex(s.diary);
 for(let i=0;i<n;i++){
  const u=t-pawBeat(i);
  if(u<-.1||u>=1.03)continue;
  const bonus=i>=base,x=origin.x+(n===1?0:i%2?21:-21),y=origin.y+(i%2?6:0);
  const fly=smooth(u,.48,1.03),k=n===1?1.62:1.18;
  // In portrait, round the left edge of the command labels on the way down.
  const route=v=>({x:end.x<x?Math.max(13,end.x+(x-end.x)*(1-v)**2.6-18*Math.sin(v*Math.PI)):
    x+(end.x-x)*v,y:y+(end.y-y)*v-40*Math.sin(v*Math.PI)});
  const angle=(i%2?.19:-.19)+((seed+i)%4===0?-.16:0);
  g.save();
  if(reduced)g.globalAlpha=smooth(u,-.1,.12)*(1-smooth(u,.55,1.03));
  else if(fly>0){
   for(let j=1;j<=13;j++){
    const v=fly-j*.037;if(v<=0)break;
    const p=route(v);
    g.globalAlpha=(1-j/14)*.85;
    const next=route(v+.037);
    shape([p.x,p.y,next.x,next.y],null,'#ffe976',1);
    if(j%4)r(p.x,p.y+Math.sin(j*5)*4,2,2,j%2?gold:vellum);
    else spark(p.x,p.y,4,vellum);
   }
   g.globalAlpha=1;
  }
  const p=route(reduced?0:fly);
  const pop=reduced?1:smooth(u,-.1,0)+.13*Math.sin(Math.PI*smooth(u,0,.18));
  inkPaw(p.x,p.y,k*pop*(1-.79*smooth(fly,0,.8)),angle*(1-fly),bonus,(seed+i)%4===0);
  if(!i&&u<.48){
   g.globalAlpha*=1-smooth(u,.33,.48);
   printLabel('ぽんっ！',origin.x,origin.y-40,16,'#753039',98,2);
   for(const sign of [-1,1]){
    const dx=sign*(n===1?37:49);
    spark(origin.x+dx,origin.y+sign*17,5,'#ffdf58');
    shape([origin.x+dx*.91,origin.y-sign*10,origin.x+dx*1.14,origin.y-sign*15],null,'#ffdf58',3);
   }
  }
  g.restore();
 }
 if(landed){
  g.globalAlpha=1-smooth(t-pawArrival(landed-1),.21,.38);
  // Keep the gain beside the paw. The badge already carries the exact total.
  if(!reduced&&landed===n){
   const y=end.y-28-5*smooth(t-pawArrival(landed-1),0,.38);
   block(end.x+5,y-9,34,18,ink,'#ffda83');
   printLabel('＋'+n,end.x+22,y,15,gold,34);
  }
  spark(end.x-4,end.y-19,4);
 }
}
function paintPawFlight(s,frame,badge){
 const layer=$('pawFlight'),a=s.diary.stamp;
 const active=frame?.n>0&&frame.landed!==undefined&&!popup.open&&!press?.catTap&&!s.thrill&&!s.quiz;
 const glow=active&&frame.landed&&a.t-pawArrival(frame.landed-1)<.36?'yes':'no';
 if(badge.dataset&&badge.dataset.arrival!==glow)badge.dataset.arrival=glow;
 if(!active||!layer.getContext){layer.hidden=true;return}
 const field=stage.getBoundingClientRect(),dest=badge.getBoundingClientRect();
 if(!field.width||!dest.width){layer.hidden=true;return}
 layer.hidden=false;
 const w=layer.clientWidth,h=layer.clientHeight,ratio=Math.min(2,window.devicePixelRatio||1);
 if(!w||!h)return;
 if(layer.width!==Math.round(w*ratio))layer.width=Math.round(w*ratio);
 if(layer.height!==Math.round(h*ratio))layer.height=Math.round(h*ratio);
 const main=g,k=field.width/360;
 try{
  g=layer.getContext('2d');g.save();g.clearRect(0,0,layer.width,layer.height);
  g.scale(ratio,ratio);g.translate(field.left,field.top);g.scale(k,k);
  const icon=badge.querySelector('svg')?.getBoundingClientRect()||dest;
  const end={x:(icon.left+icon.width*.5-field.left)/k,y:(icon.top+icon.height*.5-field.top)/k};
  pawJourney(s,frame,end,globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
 }finally{g.restore();g=main}
}
