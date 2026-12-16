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
  for(const [c,b] of [[midnight,2.8],[vellum,1.67]]){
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
 shape([-17,1,-15,-6,-10,-10,9,-10,15,-5,17,3,15,8,11,10,-11,10,-16,8],sock,midnight,2.6);
 for(const a of [-6,6])shape([a,9,a,4,a+1,2],null,midnight,1.9);
 g.restore();
}
// A tabby peering over the page. Both the expression and the arm move
// independently so the stamp touches the actual next cell.
function clerk(x,y,k,smile=true,tilt=0){
 g.save();g.translate(x,y);g.rotate(tilt);g.scale(k,k);
 const orange='#ff9939',brown='#833a2c';
 shape([-46,-9,-45,-42,-41,-49,-35,-48,-15,-36,15,-36,34,-48,41,-49,45,-44,46,-9,50,0,49,13,43,22,34,28,17,33,-17,33,-35,28,-44,21,-50,11,-50,1],orange,midnight,3);
 for(const d of [-1,1]){
  g.save();g.scale(d,1);
  shape([23,-33,37,-43,40,-42,42,-23,35,-28], '#ff8181',null);
  shape([18,-35,29,-31,40,-20],null,midnight,2.5);
  shape([9,-35,16,-35,11,-19,7,-18,6,-21],brown,null);
  shape([47,-7,36,-7,32,-3,48,-2],brown,null);
  shape([48,4,37,4,38,10,48,10],brown,null);
  g.restore();
 }
 shape([-3,-35,3,-35,3,-20,1,-16,-3,-18],brown,null);
 shape([-48,6,-39,3,-34,3,-27,-3,-14,-7,-7,-7,0,-5,7,-7,14,-7,27,-3,34,3,39,3,48,6,47,13,42,21,34,26,16,31,-16,31,-34,26,-43,19,-48,12],sock,null);
 for(const d of [-1,1]){
  g.save();g.scale(d,1);
  if(smile)shape([9,-1,14,-7,21,-9,27,-8,33,-2],null,midnight,3);
  else{
   shape([12,-12,24,-19],null,midnight,3);
   oval(21,-1,10,12,'white',midnight);oval(17,3,6,8,midnight,midnight);
   r(17,-2,4,4,'white');
  }
  shape([32,9,41,7,51,9],null,midnight,2);shape([31,14,39,15,48,20],null,midnight,2);
  g.restore();
 }
 if(!smile)shape([-6,11,7,11,5,18,1,21,-3,19], '#ed7776');
 shape([-11,7,-8,11,-4,11,0,8,5,11,9,10,11,7],null,midnight,2);
 r(-1,1,2,8,midnight);shape([-4,0,4,0,4,3,0,6,-4,3],'#e96460',null);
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
function stampClerk(px,py,u){
 const reach=smooth(u,-.34,-.04)*(1-smooth(u,.05,.39));
 const bend=6*reach;
 const raised=py<217;
 const x=px+(raised?91:72),y=raised?180+bend:py-73+bend;
 const handY=py-(raised?10:33)*(1-reach);
 g.save();g.translate(x,y);
 oval(0,34,29,18,fur);pawTip(19,46,.7);
 clerk(0,5,.78,false,-.13+.16*reach);
 // Extend from the shoulder to the cell, then withdraw from the fresh print.
 const q=handY-y,ax=px-x+13*(1-reach);
 if(raised){
  shape([-11,35,-26,30,-37,28,ax+11,q-6,ax-4,q+12,-40,46,-19,46],fur,midnight,2.6);
  for(const t of [.28,.54]){
   const x0=-33+(ax+33)*t,y0=36+(q-36)*t;
   shape([x0-4,y0-4,x0,y0+5,x0+3,y0-3],stripe,stripe,1);
  }
 }else{
 shape([-11,35,-27,28,-38,29,ax-12,q-4,ax+11,q+5,-16,45],fur,midnight,2.8);
 for(const [a,b] of [[.29,.43],[.51,.6]]){
  const x0=-30+(ax+30)*a,y0=35+(q-35)*a;
  shape([x0-8,y0-3,x0+1,y0+2,x0-11,y0+1],stripe,stripe,1);
 }
 }
 pawTip(ax,q,1.17+.13*reach);g.restore();
}
// Composite the overlapping paper, trim and empty squares *once*. Otherwise
// translucent fills would stack into an opaque panel. The book stays solid.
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
function drawStamp(s){
 const d=s.diary,a=d.stamp;
 if(!a||a.small||s.flow||press?.catTap)return;
 const t=a.t,{at,u,slot,filled:shown,next,finished,rank}=stampFrame(d,progress(d));
 const {top,scale}=roomInsets();
 g.save();g.translate(Math.round(180*(1-scale)),top);g.scale(scale,scale);
 if(finished){
  if(a.up){
   g.globalAlpha=smooth(t,at,at+rankFade)*(1-smooth(t,at+rankFade+rankHold,stampDuration(d)));
   noticeBox(36,18,288,73,midnight,'#e5c581');
   medal(68,49,1.25);
   printLabel('Lv.'+rank.level+'　'+rank.title,196,43,20,gold,215);
   printLabel('「'+s.name+'、次は何なりと。」',182,73,14,cream,263);
  }
  g.restore();return;
 }
 // One quiet fade. No simultaneous task banner or sliding layers.
 g.globalAlpha=smooth(t,0,.32)*(1-smooth(t,at-.5,at));
 g.save();g.globalAlpha*=.76;
 g.drawImage(fieldPaper??=makeFieldPaper(),0,0);g.restore();
 printLabel('下僕認定スタンプカード',141,126,15,vellum,224);
 const ox=49,oy=167,pitch=39;
 const {x:px,y:py}=tile(slot,ox,oy,pitch);
 stampGrid(ox,oy,pitch,shown,slot,u<0?1:1+.22*(1-smooth(u,0,.36)),true);
 printLabel(shown+' / 20',68,318,18,teal);
 printLabel(shown===20?'スタンプ満タン！':next?'あと'+(20-shown)+'個で昇格！':'最高位に到達！',189,318,14,sealRed,138);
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
