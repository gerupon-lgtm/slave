// Each still occupies 308x120 pixels. The last tile is a doubled 154x60 map.
const tvFilms=[
 ['TOP NYAN','飛行歴８年。掃除機はまだ怖い。',18],
 ['VINYANT','砂漠を三日歩いた。ここなら掘れる。',19],
 ['ニャベンジャーズ ゴロゴロデイ','地球の危機まで、あと５分寝かせて。'],
 ['ミッション・インポッシブルニャ','床に触れずに、おやつを奪え。'],
 ['ニャタニック','あのとき、潮風はまぐろの匂いがした。'],
 ['ジュラシック・ニャーク','その車、ちょいちょいするには大きすぎた。'],
 ['猫の名は。','「君の名前は？」「うちでは、タマ」'],
 ['千と千尋の猫隠し','湯屋でいちばん人気の部屋は、空き箱でした。'],
 ['半沢ニャオ樹','「なでられたら、なで返す。倍返しだ」'],
 ['孤独のニャルメ','ごちそうを前に、いつものカリカリを頼む。'],
 ['逃げるは恥だが猫がいる','契約結婚の条件は、掃除機を止めること。'],
 ['科捜研の猫','「この足跡……」鑑定結果は本人と一致。'],
 ['下僕ロケット','第１話　町工場の夢が、空へ。',20],
 ['バック・トゥ・ザ・ニャーニャー','はかせ「戻るのは、ごはんの５分前でいいかね？」'],
 ['必殺仕事猫','今宵の仕事は、ねずみ退治。'],
 ['ねこ黄門','この肉球が目に入らぬか。'],
 ['私は猫になりたい','あの子のいる家に、帰りたい。'],
 ['ねずみ小僧 猫吉','盗んだかつお節は、貧しい猫たちに。\n……配る前に、ひと口だけ。']
];
let tvSheet,tvPixels,tvSpecial,tvThief,tvRelay;
function tvTile(i){
 if(!tvSheet){
  tvRelay=new Image();tvRelay.src='data:image/webp;base64,@EKIDEN@';
  tvThief=new Image();tvThief.src='data:image/png;base64,@NEKOKICHI@';
  tvSpecial=new Image();tvSpecial.src='data:image/webp;base64,@TV_SPECIAL@';
  tvSheet=new Image();
  tvSheet.src='data:image/webp;base64,@TV_SHEET@';
 }
 if(!tvSheet.naturalWidth)return;
 g.drawImage(tvSheet,i%2*308,Math.floor(i/2)*120,308,120,0,0,154,60);
}
// Save the household's draw pile, not the elapsed time or the TV overlay.
const tvCycle=tvFilms.length+2;
function tvShuffle(last,random=Math.random){
 const order=tvFilms.map((_,i)=>i);
 for(let i=order.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1));
  [order[i],order[j]]=[order[j],order[i]];
 }
 if(order[0]===last){
  const j=1+Math.floor(random()*(order.length-1));
  [order[0],order[j]]=[order[j],order[0]];
 }
 return {order,next:0};
}
function tvFilmAt(v,a,u,slot){
 // Caption, cat and screen query the same slot many times per frame.
 if(u.tvNow?.slot===slot&&u.tvNow.phase===a.phase)return u.tvNow.id;
 const d=v.tvDeck,n=tvFilms.length;
 const valid=d&&Array.isArray(d.order)&&d.order.length===n&&new Set(d.order).size===n&&
  d.order.every(i=>Number.isInteger(i)&&i>=0&&i<n)&&Number.isInteger(d.next)&&d.next>=0&&d.next<=n;
 if(!valid||d.next===n)v.tvDeck=tvShuffle(valid?d.order[n-1]:null);
 const id=v.tvDeck.order[v.tvDeck.next++];
 u.tvNow={slot,phase:a.phase,id};
 return id;
}
// Keep the opening, first and last films, and all ad breaks intact.
function tvRelaySlot(v,a,u,slot){
 const round=Math.floor(slot/tvCycle);
 if(u.tvPlan?.round!==round||u.tvPlan.phase!==a.phase){
  const slots=[3,5,7,9,11,13,15,17].filter(n=>n!==v.tvLastRelay);
  const position=slots[Math.floor(Math.random()*slots.length)];
  u.tvPlan={round,phase:a.phase,position};
  v.tvLastRelay=position;
 }
 return u.tvPlan.position;
}
function tvSchedule(v,a,u){
 const elapsed=u.t+(u.tvOffset||0);
 const slot=Math.floor(elapsed/9),time=elapsed-slot*9;
 const channel=slot%tvCycle;
 const seed=a.cm+a.day-1+(a.phase==='evening'?1:0);
 if(channel%2===0){
  const start=channel?6.2:3;
  if(time>=start&&time<start+2.8){
   const n=slot/2;
   const cm=(seed+n)%holidayClips.length;
   const own=slot===0&&a.cm===0&&v.offer?.history.findLast(q=>q.kind==='cm'&&q.reason==='released'&&q.ended<=v.day&&q.catId===residentId(v));
   const [name,caption]=own?['お昼寝クッション','よく見ると、うちの子だ。']:holidayClips[cm];
   return {title:'CM　'+name,caption,cm,own,time:time-start};
  }
 }
 if(!channel)return {title:a.phase==='noon'?'テレビ　となりの猫の一日':'テレビ　ニャーチューブ御殿',time};
 if(channel===tvRelaySlot(v,a,u,slot))return {title:'ニューイヤー駅伝',sport:true,time,
  caption:time<4?'中継所に、先頭の茶トラが入ってきました！':'たすきを、渡すか……じゃれるか……！'};
 const id=tvFilmAt(v,a,u,slot);
 const [title,line,logo]=tvFilms[id],final=id===12&&time>=4;
 return {title,caption:final?'最終話　選ばれたのは、段ボール。':line,
  tile:id>=13?id+8:time<1.6&&logo!==undefined?logo:id===12&&!final?13:id,time};
}
function holidayTV(v,a,t){
 const show=tvSchedule(v,a,holidayView(a));
 g.save();g.textBaseline='alphabetic';
 workCard(193,32,154,show.title,()=>{
  g.imageSmoothingEnabled=false;
  r(0,0,154,60,ink);
  if(show.sport)return tvEkiden(show.time);
  if(show.tile!==undefined){
   tvMotion(show.tile,show.time-(show.tile<18&&[0,1,13].includes(show.tile)?1.6:0));
   return;
  }
  if(show.cm!==undefined&&!show.own)return tvCommercial(show.cm,show.time);
  const noon=a.phase==='noon',own=show.own;
  const featured=!noon&&holidayFeature(v);
  const coat=own?own.coat:featured?v.coatId:(v.coatId??defaultCoat)===defaultCoat?'silver':defaultCoat;
  if(own&&coat==='silver')tvMotion(17,show.time);
  else if(!own&&noon&&coat===defaultCoat)tvMotion(14,show.time);
  else if(!own&&!noon&&(coat===defaultCoat||coat==='silver'))tvMotion(coat==='silver'?16:15,show.time);
  else{
   // Preserve the actual performer's markings when the illustrated cast doesn't match.
   r(0,0,154,40,'#96dcd4');r(0,39,154,22,'#e3a15d');
   for(let x=5;x<154;x+=16)r(x,0,3,39,'#abe4d8');
   block(28,32,98,25,own?'#eb8291':noon?'#ffc861':'#df8c47');
   withCatStyle(coat,()=>cat(77,48,own?20:Math.floor(t*1.8)%4,.5,true,own?own.stage:featured?ageOf(v):undefined));
   if(!noon&&!own)r(30,45,94,10,'#dda260');
  }
  if(own||!noon)heart(132,6+Math.round(Math.sin(t*3)*2));
 });
 g.restore();
}
// Render ads on their own pixel grid even on high-density screens.
function tvCommercial(cm,t){
 const main=g;
 if(!tvPixels){
  tvPixels=document.createElement('canvas');tvPixels.width=154;tvPixels.height=60;
 }
 try{
  g=tvPixels.getContext('2d');g.imageSmoothingEnabled=false;
  g.save();
  try{tvSpot(cm,t/2.8)}finally{g.restore()}
 }finally{g=main}
 g.drawImage(tvPixels,0,0);
}
function tvSpot(cm,u){
 const night='#192442',sun='#ffe086',ice='#83eff9',sea='#2a93da';
 const line=(points,color,width=1)=>shape(points,null,color,width);
 const label=(txt,x,y,color=cream)=>{
  g.font='bold 12px sans-serif';g.textAlign='center';g.fillStyle=color;g.fillText(txt,x,y,150);
 };
 r(0,0,154,60,night);
 if(cm===0){
  // Flat maze, with an open corridor to the right edge.
  for(let i=0;i<10;i++)for(let j=0;j<4;j++)r(i*16,j*15,16,15,(i+j)%2?'#24433d':'#1c3631');
  for(const [x,y,w,h] of [[0,0,154,3],[0,57,154,3],[0,0,3,60],[16,15,34,3],[16,15,3,30],[32,29,3,30],[48,1,3,16],[32,29,49,3],[48,44,18,3],[64,15,47,3],[80,30,3,16],[96,31,3,28],[96,31,33,3],[110,0,3,17],[125,15,3,18],[112,45,32,3]]){
   r(x,y,w,h,'#889997');r(x,y,w>3?w:1,h>3?h:1,'#e7e6cb');
  }
  const d=u*69;
  const bx=d<15?57:57+d-15;
  const by=d<15?9+d:24;
  oval(bx,by,5,5,'#c74624');oval(bx-1,by-1,4,4,'#ff7746',null);r(bx-3,by-3,3,2,cream);
  for(let i=0;i<9;i++)r(132+i%3*3,48+Math.floor(i/3)*3,3,3,i%2?cream:'#b57b38');
 }else if(cm===1){
  for(let i=0;i<38;i++)r(i*41%154,i*i*7%60,1,1,cream);
  const path=[10,32,43,10,74,46,110,16,138,31];
  line(path,'#5a5f93',2);
  for(let i=0;i<4;i++){
   const [x,y,X,Y]=path.slice(i*2,i*2+4),f=Math.min(1,Math.max(0,u*6-i));
   if(f)line([x,y,x+(X-x)*f,y+(Y-y)*f],sun,2);
   if(i)shape([x,y-8,x+8,y+6,x-7,y+6],'#548bdb',ice,1);
  }
  oval(10,32,5,5,sun);oval(138,28,7,9,sun);r(129,33,19,3,gold);
  if(u>.68)for(const x of [125,149])r(x,23,2,7,cream);
 }else if(cm===2){
  r(0,0,154,60,'#99d8f6');r(0,47,154,13,'#c09263');
  for(const x of [4,57,99]){r(x,8,25,5,cream);r(x+6,5,12,4,cream)}
  for(const x of [14,66,118]){
   block(x,16,22,28,'#e0faff',sea);
   const h=Math.round(x===14?22-u*12:3+Math.min(1,u*2)*12);
   r(x+2,42-h,18,h,sea);r(x+4,20,2,18,cream);
   line([x+11,43,x+11,52,25,52],'#365279',5);
   line([x+11,43,x+11,52,25,52],ice,2);
   if(x>14)for(let i=0;i<15;i++){
    const f=(u*2+i/15)%1;
    r(x+10+Math.sin(i*13)*f*16,26-84*f*(1-f),3,3,sea);
   }
  }
 }else if(cm===3){
  r(0,0,154,12,'#223448');label('♪  NotePort',77,11,'#7cf6da');
  r(0,13,154,30,'#f5fffa');
  for(let j=0;j<5;j++)r(0,21+4*j,154,1,'#9cadb8');
  for(let i=0;i<9;i++){
   const x=8+17*i,y=35-(i*6%16);
   oval(x,y,4,3,night,null);r(x+3,y-12,2,12,night);
  }
  for(let i=0;i<14;i++){
   r(i*11,44,10,16,Math.floor(u*14)===i?ice:cream);
   if(![2,6].includes(i%7))r(i*11+8,44,5,10,night);
  }
  r(153*u,13,2,30,'#23bda2');
 }else if(cm===4){
  tvTile(21);oval(83,12,2+4*u,2+4*u,'#ffffff55','#ffffff');r(0,44,154,16,ink);label('今いる場所を、ひと目で。',77,57);
 }else{
  r(0,0,154,60,'#eff8ff');
  for(let i=0;i<154;i+=8)r(i,0,1,60,'#cde3ed');
  for(let j=0;j<60;j+=8)r(0,j,154,1,'#cde3ed');
  const path=[86,8,120,8,120,20,144,20,144,44,120,44,120,52,86,52,86,8];
  shape(path,'#bcdcf1','#9cbadb',1);
  for(let i=0;i<8&&i<=u*12;i++){
   line(path.slice(i*2,i*2+4),'#1759a1',2);r(path[i*2]-2,path[i*2+1]-2,4,4,night);
  }
  block(4,12,74,34,'#21599c');label('距離と方向で',41,25);label('図面を描く',41,40);
  label('5.00',103,24,night);
 }
}

// Keep the broadcast clock independent of the room. Coordinates are native TV pixels.
// Additional films occupy their own strip. Keep the existing logos and
// coat-specific shots at their original indices.
function tvPremiere(i,time){
 if(!tvSpecial)tvTile(0);
 if(!tvSpecial.naturalWidth)return;
 const t=Math.floor(time*18)/18;
 g.save();g.scale(.5,.5);
 const shot=(row,zoom=1)=>{
  const w=Math.round(308*zoom),h=Math.round(120*zoom);
  g.drawImage(tvSpecial,0,row*120,308,120,Math.round((308-w)/2),120-h,w,h);
 };
 if(i===21){
  shot(0);
  // The actual visitor, including his blinking frame.
  g.save();g.translate(48,120);g.scale(1.48,1.48);
  guestSprite({visit:{i:7,t:t+2}},0,0);g.restore();
  for(let k=0;k<10;k++){
   const f=(t*1.4+k*.31)%1;
   r(146-54*f,70+k*5,2+f*7,2,k%2?'#ffe77f':'#fff8dd');
  }
 }else if(i===22&&t>=2.75){
  tvMouseHunt(t-2.75);
 }else if(i===24){
  shot(4);
  for(let k=0;k<17;k++){
   const a=Math.sin(t*2+k*7);
   if(a>0)r(192+(k*47)%108,75+(k*13)%39,2+4*a,1,'#fffce7');
  }
 }else{
  const seal=i===23,zoom=1+(seal?.095:.047)*(1-Math.cos(Math.min(1,t/2.4)*Math.PI))/2;
  shot(i-21,zoom);
  const x=Math.round(154+((seal?109:139)-154)*zoom);
  const y=Math.round(120+((seal?36:19)-120)*zoom);
  const size=Math.max(0,Math.round(10*Math.cos(t*4)));
  if(size){r(x-size,y,size*2,2,'#fff6b2');r(x,y-size,2,size*2,'#fff');}
 }
 g.restore();
}
function tvMotion(i,time){
 if(i===25)return tvNekokichi(time);
 if(i>=21)return tvPremiere(i,time);
 if(i>=18&&i<=20){
  // Fade title cards in place without a moving glint.
  const f=Math.min(1,Math.max(0,time/(i===19?1.2:.7)));
  r(0,0,154,60,'#000');
  g.save();g.globalAlpha*=f*f*(3-2*f);tvTile(i);g.restore();
  return;
 }
 tvTile(i);
 if(!tvSheet.naturalWidth)return;
 g.save();g.scale(.5,.5);
 const t=Math.floor(time*18)/18, wave=Math.sin(t*3),white='#fff7de',dark='#32152e';
 const dot=(x,y,w,h,c)=>oval(x,y,w,h,c,c);
 const star=(x,y,size,c=white)=>{
  const n=Math.round(size);
  if(n>0){r(x-n,y,n*2+1,2,c);r(x,y-n,2,n*2+1,c)}
 };
 const segment=(x,y,X,Y,w,c)=>{
  g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke();
 };
 g.lineCap='round';
 function layer(path,x=0,y=0){
  g.save();g.translate(Math.round(x),Math.round(y));g.clip(new Path2D(path));
  g.drawImage(tvSheet,i%2*308,(i>>1)*120,308,120,0,0,308,120);g.restore();
 }
 function steam(x,y){
  g.save();
  for(let k=0;k<7;k++){
   const p=(t*.53+k/7)%1;
   g.globalAlpha=.63*(1-p);
   dot(x+Math.sin(p*7+t)*6,y-36*p,2+6*p,4,white);
  }
  g.restore();
 }
 function path(d,fill,edge,width=2){
  const outline=new Path2D(d);
  if(fill){g.fillStyle=fill;g.fill(outline)}
  if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke(outline)}
 }
 const blink=Math.abs(t%3-1.25)<.105;
 if(i===1){
  // Dune, distant ridge and tracks behind the moving traveller.
  const ease=n=>{const f=Math.max(0,Math.min(1,n));return f*f*(3-2*f)};
  const walk=Math.min(1,t/1.25),x=Math.round(64*walk)-47,step=t*4*Math.PI;
  const lean=ease((t-1.25)/.48),zoom=1+.43*ease((t-1.15)/.65);
  g.translate(154,94);g.scale(zoom,zoom);g.translate(-154,-94);
  tvTileLarge(i);
  // One scrape every ten frames. Each paw takes a full twenty frames to
  // return, reaching forward while the opposite paw drags through the sand.
  const beats=Math.max(0,(Math.round(t*18)-31)/10),phase=beats%1;
  const press=ease((phase-.23)/.19),pull=ease((phase-.42)/.51);
  const bob=lean*(1+3*(press-pull))-(1-walk)*3*Math.abs(Math.sin(step));
  // Reuse the unoccupied dunes on the left and keep the original foreground ridge.
  g.save();g.clip(new Path2D('M0 34H151L186 54L204 64L224 70L251 82L149 120H0Z'));
  g.drawImage(tvSheet,308,30,78,65,0,34,114,65);
  g.save();g.translate(228,0);g.scale(-1,1);
  g.drawImage(tvSheet,308,30,78,65,0,34,114,65);g.restore();
  g.drawImage(tvSheet,308+195,61,23,24,225,61,23,24);
  g.clip(new Path2D('M0 99L148 90L262 79V120H0Z'));
  const sand=g.createLinearGradient(120,87,124,119);
  sand.addColorStop(0,'#ffe987');sand.addColorStop(1,'#ef9943');
  r(0,78,260,42,sand);
  for(let k=0;k<310;k++)r((k*71)%249,81+(k*k*17+k*7)%39,2+k%6,1,k%2?'#ffdc7655':'#b9533330');
  g.restore();
  for(let k=0;k<5+walk*4;k++)dot(k*14+3,115-1.6*k+2*(k%2),4,2,'#ae5440');
  g.translate(x,0);
  dot(135,100,26,3,'#a15039');
  const scoops=Math.floor(beats)+pull;
  const pit=Math.min(1,scoops/3);
  if(pit){
   dot(171,102,24*pit,7*pit,'#fce090');
   dot(171,100,23*pit,6*pit,'#ac4c2c');
   dot(171,99,18*pit,4*pit,'#682c28');
  }
  const pile=Math.min(1,Math.max(0,beats-1)/3);
  if(pile){
   dot(63,102,26*pile,5*pile,'#b14d2e');
   shape([63-26*pile,101,63-9*pile,101-11*pile,63,101-16*pile,63+24*pile,101],'#e67d2e',null);
   shape([63-26*pile,101,63-9*pile,101-11*pile,63,101-16*pile,63+9*pile,101-10*pile,63,101-11*pile],'#ffdc75',null);
  }
  // A spray continues past the end of the paw stroke, behind the traveller.
  for(let k=0;k<23;k++){
   const age=beats-.64-k*.007;
   if(age<0)continue;
   const f=(age%1)/.66;
   if(f>1)continue;
   const sx=(Math.floor(age)%2?169:164)-(85+k%9*4)*f, sy=100-(22+k*17%28)*4*f*(1-f)-pile*f*10;
   const size=1+k%2;
   dot(sx,sy,size+1,size,'#bf5828');dot(sx,sy-1,size,size,'#ffdf71');
  }
  function leg(ax,ay,bx,by,c){
   segment(ax,ay,bx,by,10,dark);segment(ax,ay,bx,by,6,c);
   dot(bx+2,by,6,4,dark);dot(bx+2,by-1,4,2,white);
  }
  const stride=walk<1?Math.sin(step):0;
  for(const side of [-1,1])leg(127+side*5,82+bob,126+side*(6+stride*8),97-Math.max(0,side*stride*5),'#d67739');
  function foreleg(far){
   const cycle=(beats+(far?1:0))%2;
   const reach=ease(cycle/.32),down=ease((cycle-.25)/.19);
   const rake=ease((cycle-.42)/.51),recover=ease((cycle-1)/.63);
   const rest=far?148-7*stride:159+8*stride;
   const target=(far?160:151)+24*reach-31*rake+7*recover;
   const ground=far?97:103;
   const height=ground-11-2*reach+13*down-2*rake-9*recover+(far?6*(1-down+recover):0);
   const pawX=rest+(target-rest)*lean;
   const foot=97-Math.max(0,(far?-1:1)*stride*5);
   const pawY=foot+(height-foot)*lean;
   const shoulder=79+bob+lean*(far?3:6),ax=far?154:149;
   const elbowX=(ax+pawX)/2-lean*4,elbowY=(shoulder+pawY)/2+lean*3;
   for(const [width,fur] of [[10,dark],[6,far?'#ae502c':'#f59649']]){
    segment(ax,shoulder,elbowX,elbowY,width,fur);
    segment(elbowX,elbowY,pawX,pawY,width,fur);
   }
   dot(pawX+2,pawY,6,4,dark);dot(pawX+2,pawY-1,4,2,far?'#f8c699':white);
   if(down>rake&&pawY>ground-2&&beats>0){
    for(let k=0;k<6;k++)dot(pawX+6-k*2,pawY+3-k%2,2,1,'#ffd673');
   }
  }
  foreleg(true);
  g.save();g.translate(126,84);g.rotate(lean*(.27+.08*(press-pull)));g.translate(-126,-84);
  layer('M81 65L97 66L116 60L127 61L130 42L139 47L150 36L160 47L167 51L171 63L169 72L155 78L151 87L139 93L119 89L117 78L103 76L89 71Z',0,bob);
  g.restore();
  foreleg(false);
 }else if(i===13){
  const rise=Math.round(t*t*22);
  // Continue sky across the launch corridor before painting the moving rocket.
  const sky=g.createLinearGradient(0,0,0,80);
  ['#053faa','#0a4dd4','#1359db','#3f63e1','#9879db'].forEach((color,j)=>sky.addColorStop(j/4,color));
  g.fillStyle=sky;g.fillRect(151,0,49,80);
  const base=61-rise;
  // The flame travels with the nozzle and clears the top edge with it.
  for(const dx of [-14,0,14]){
   const x=174+dx,y=base+38+wave*4;
   shape([x-7,base-3,x+7,base-3,x+dx*.32,y],'#ff9634',null);
   shape([x-4,base-3,x+4,base-3,x+dx*.2,y-7],white,null);
  }
  layer('M153 64L154 44L162 36L162 19L173 1L185 18L186 36L195 47L195 64Z',0,-rise);
  for(let k=0;k<36;k++){
   const f=(t*.9+k/36)%1;
   dot(174+(k%2?1:-1)*f*68,98-12*Math.sin(f*3)+k%7*4,7+f*12,8+f*11,['#ffcb98','#fff7e5','#ffe4bb'][k%3]);
  }
 }else if(i===0){
  g.save();g.translate(154,60);g.rotate(.041*wave);g.scale(1.12,1.12);g.translate(-154,-60);tvTileLarge(i);
  g.restore();
 }else if(i===2){
  // Individual muzzle patches stop below the nose and above the paws.
  for(const [x,y,w] of [[108,84,4],[167,81,5],[226,89,4]]){
   const opening=Math.max(0,-wave);
   if(opening<.18)continue;
   const h=Math.round((x===167?4:1)+opening*2);
   dot(x,y,w,h,dark);dot(x,y+h-2,w-2,1,'#ed8495');
  }
  for(let k=0;k<6;k++)star(16+k*53,32+k%3*8,3*Math.sin(t*3+k));
 }else if(i===3){
  // Pulse the laser emitters in place.
  for(const x of [21,286])dot(x,44,3+2*wave,3+2*wave,'#ffdbcd');
 }else if(i===4){
  for(let k=0;k<16;k++)r(214+(k*43+t*23)%94,86+k*11%34,5+k%11,2,white);
  for(const y of [44,50])segment(179,y,209,y-3+wave*4,1,white);
 }else if(i===5){
  for(let k=0;k<54;k++){
   const y=(k*17+t*121)%120,x=(k*53+308-y*.3)%308;
   segment(x,y,x-2,y+7,1,'#a1cced');
  }
  if(blink){
   path('M136 28L169 38L163 49L149 51L138 44Z','#835e65');
   path('M182 35L212 13L211 34L201 42L189 41Z','#87646a');
   path('M138 34Q149 43 164 42M187 37Q199 36 209 24',null,'#292034',2);
  }
  const swipe=t%2;
  if(swipe<.48){
   g.save();g.globalAlpha*=1-swipe/.48;
   for(const [x,y] of [[214,70],[237,76],[259,81]])
    segment(x,y,x-80*swipe,y+56*swipe,2,white);
   g.restore();
  }
 }else if(i===6){
  for(let k=0;k<17;k++)dot((k*67+t*24)%308,(k*43+t*23)%120,2,1+k%3,'#ffb9d5');
  star(138,27,4+3*wave);
 }else if(i===7){
  steam(52,92);steam(244,86);
  if(blink){
   path('M120 70Q121 57 136 56L145 61V72Z','#fff2e9');
   path('M158 61L167 56Q181 57 182 71H158Z','#fff2e9');
   path('M125 65Q134 71 141 65M162 65Q170 71 178 65',null,dark);
  }
 }else if(i===8){
  // Rebuild the desk and both cuffs. Leave space below the raised paw.
  const zoom=1+.055*(1-Math.cos(Math.min(t,3)*2));
  g.save();g.translate(154,112);g.scale(zoom,zoom);g.translate(-154,-112);
  tvTileLarge(i);
  const hit=Math.max(0,Math.sin(t*5)),lift=Math.round(hit*11);
  g.drawImage(tvSheet,139,587,20,13,81,107,61,13);
  path('M89 88L127 84L136 97V106H88Z','#251b2b');
  path('M94 77Q88 90 90 101L127 101L129 86Z','#403351');
  path('M201 84L221 71L231 77L230 91L207 97L203 95Z','#302641');
  path('M204 84Q212 81 218 74Q231 82 224 91Q215 98 204 84Z','#fff1e8',dark);
  path('M216 93L215 90M222 91L220 88',null,'#bd8280',1);
  g.save();g.translate(0,-lift);
  path('M90 93Q109 81 128 93L129 104H89Z','#f7d5d0',dark);
  path('M90 109Q91 94 108 94Q126 94 128 109Q129 117 110 117Q90 117 90 109Z','#fff2ea',dark);
  path('M102 116L103 110M115 116L114 110',null,'#ad7477',1.5);
  g.restore();
  if(!lift)for(const side of [-1,1])segment(110+side*23,110,110+side*31,102,3,'#fff29e');
  g.restore();
 }else if(i===9){
  // The illustration already has a paw under the chin and one on the table.
  // Let the camera linger on the decision, then settle on the plain bowl.
  const pan=Math.min(1,Math.max(0,(t-3.2)/1.8));
  const focus=37+49*pan*pan*(3-2*pan);
  const zoom=1+.079*(1-Math.cos(Math.PI*Math.min(t/5,1)));
  g.save();g.translate(154,focus);g.scale(zoom,zoom);g.translate(-154,-focus);
  tvTileLarge(i);
  steam(29,75);steam(244,65);
  g.restore();
 }else if(i===10){
  // The chase stays inside the TV. Keep streaks behind the running cat.
  const stride=Math.sin(t*12);
  for(let j=0;j<4;j++)r(205+(j*83+660-t*70)%76,14+j*18,23,2,'#fff1ba');
  // Ground shadow and alternately tucked hind feet.
  g.save();
  g.clip(new Path2D('M104 105L137 88L153 76L165 88L167 100L138 109L109 110Z'));
  g.drawImage(tvSheet,112,704,42,7,104,75,64,36);g.restore();
  dot(135,105,30,3,'#d28757');
  for(const side of [-1,1]){
   const x=137+side*(16+stride*7),y=100-Math.max(0,side*stride*9);
   segment(137+side*9,85,x,y-3,18,dark);
   segment(137+side*9,85,x,y-3,14,side<0?'#c8753f':'#f3923c');
   dot(x,y,9,6,dark);dot(x,y,7,4,side<0?'#e3b2af':'#fff2ed');
   r(x-3,y+2,1,2,'#ab7975');r(x+2,y+2,1,2,'#ab7975');
  }
  layer('M54 60L137 55L154 78L150 88L143 93L131 92L122 87L95 103L72 105Z');
  r(205,81,55,5,dark);r(206+t*66%41,82,13,3,'#5df9ff');
 }else if(i===11){
  const x=149+wave*43;
  g.save();g.globalAlpha=.38;dot(x,109,16,8,'#81ffff');g.restore();

 }else if(i===12||i===17){
  const x=i===12?151:127,y=i===12?46:39;
  for(let k=0;k<3;k++){
   const f=(t*.55+k/3)%1;
   g.fillStyle=white;g.font='bold '+Math.round(9+8*f)+'px sans-serif';g.fillText('z',x+f*19,y-f*32);
  }
 }else if(i===14){
  for(let k=0;k<6;k++)star(229+k*12,100-(19*k)%94,3*Math.sin(t*4+k));
 }else if(i===15||i===16){
  for(let k=0;k<3;k++)star(73+k*14,35+10*k,4*Math.sin(t*5+k));
 }
 g.restore();
}
function tvTileLarge(i){
 g.drawImage(tvSheet,i%2*308,(i>>1)*120,308,120,0,0,308,120);
}

// Cut from the needle glint to an ordinary night's work on the roof.
function tvMouseHunt(t){
 const night='#17132c',fur='#bbb1cb',pink='#f58a9b',white='#fff3dc';
 g.drawImage(tvSpecial,0,121,112,51,0,-4,308,113);
 for(let y=74;y<135;y+=23){
  r(0,y,308,23,night);
  for(let i=-1;i<10;i++){
   const x=i*39+(y-74)*.35;
   r(x,y,37,19,'#393b68');r(x,y,37,3,'#8792ba');
   r(x+4,y+4,26,12,'#292a52');r(x+29,y,6,20,'#555e91');
   r(x+29,y,3,18,'#9399b9');r(x+4,y+13,25,2,'#464879');
   r(x+8,y+7,18,1,'#393958');r(x+30,y+1,5,3,'#bbc2dc');
  }
 }
 const run=smooth(t,0,1.25),rush=smooth(t,1.7,2.45);
 const x=Math.round(-28+143*run+52*rush);
 const y=80-Math.round((run===1&&rush===0?0:4)*Math.abs(Math.sin(t*13)));
 const down=smooth(t,2.13,2.49);
 oval(x,94,27,5,night);
 // The tail stays outside the paw.
 g.beginPath();g.moveTo(x-12,y);
 g.bezierCurveTo(x-34,y-7,x-38,103,x-61,77+9*Math.sin(10*t));
 g.lineCap='round';g.lineWidth=6;g.strokeStyle=night;g.stroke();
 g.lineWidth=3;g.strokeStyle=pink;g.stroke();
 if(down<1){
  for(const d of [-1,1])oval(x+d*10+3*Math.sin(t*15),y+11,6,3,pink);
  oval(x-4,y,20,14,fur);oval(x+11,y-3,13,11,fur);
  oval(x+5,y-14,8,8,fur);oval(x+5,y-14,4,4,pink,pink);
  oval(x-8,y-6,10,3,'#e4d5de','#e4d5de');oval(x+15,y-6,3,3,night);r(x+15,y-7,1,1,white);oval(x+24,y-2,3,3,pink);
 }
 const X=Math.round(247-78*down),Y=Math.round(-40+112*down);
 if(Y>-30){
  limb(262,-40,X,Y,31,'#33263f');
  limbLayer(245,-40,X-10,Y-9,10,'#493550');
  oval(X,Y,37,25,'#dfbcb1');
  oval(X,Y-3,34,20,white,white);
  for(const d of [-1,0,1])oval(X+20*d,Y+10,12,11,white,white);
  for(const d of [-1,1])r(X+11*d,Y+12,2,10,'#9e726d');
  if(t<2.73)for(const d of [-1,1]){
   limbLayer(X+42*d,Y-3,X+54*d,Y-10,2,'#ffde72');
   limbLayer(X+43*d,Y+8,X+61*d,Y+8,2,'#ffde72');
  }
 }
}

// A silent monochrome title. Keep the brush lettering and face still.
function tvNekokichi(time){
 if(!tvThief)tvTile(0);
 if(!tvThief.naturalWidth)return;
 const t=Math.floor(time*18)/18;
 g.save();g.scale(.5,.5);
 g.drawImage(tvThief,0,0);
 // Wisps cross the moon, clear of both the lettering and the ears.
 g.save();g.beginPath();g.rect(85,0,90,50);g.clip();
 for(const [y,x,w] of [[19,158,33],[23,176,26],[11,201,17]]){
  const left=Math.round(x-t*12);
  r(left,y,w,2,'#30303080');r(left+6,y-2,w-11,2,'#38383877');
  r(left+10,y-3,6,1,'#44444455');
 }
 g.restore();
 // The bell rocks on its ring, briefly giving the thief away.
 const beat=(t+1.1)%3.6;
 if(beat<1.6){
  const turn=.56*Math.sin(beat*13)*Math.pow(1-beat/1.6,2);
  g.fillStyle='#101010';g.beginPath();g.arc(216,96,7.4,0,Math.PI*2);g.fill();
  g.save();g.translate(216,87);g.rotate(turn);
  g.beginPath();g.arc(0,9,7.25,0,Math.PI*2);g.clip();
  g.drawImage(tvThief,208,88,16,16,-8,1,16,16);g.restore();
  if(beat<.56){
   const n=Math.round(Math.sin(beat*5.6)*5);
   r(224-n,90,n*2+1,1,'#fff');r(224,90-n,1,n*2+1,'#fff');
  }
 }
 g.restore();
}

// The race clock belongs to the broadcast, independent of the room clock.
function tvEkiden(time){
 if(!tvRelay)tvTile(0);
 if(!tvRelay.naturalWidth)return;
 const t=Math.floor(time*18)/18;
 g.save();g.scale(.5,.5);
 g.drawImage(tvRelay,0,0);
 // Both cats keep hold after the exchange. Their weight shifts together.
 const pull=smooth(t,3.4,4.4)*Math.sin((t-3.4)*4);
 const close=smooth(t,0,3.4),step=Math.floor(t*10)%4;
 function runner(coat,x,right,walking){
  x=Math.round(x);
  const i=walking?step:0;
  shadow(x,105,36,5);
  withCatStyle(coat,()=>cat(x,105,8+i,.8,right));
  // Mouth position varies slightly across the four gait frames.
  return [x+(right?1:-1)*[23,22,22,24][i],105-[21,24,27,30][i]];
 }
 const left=runner('monaka',27+85*close+2*pull,true,t<3.25);
 const right=runner('silver',214-18*smooth(t,2,3.4)+2*pull,false,t>=2&&t<3.25);
 const catchUp=smooth(t,2.6,3.4);
 const x=left[0]+38+(right[0]-left[0]-38)*catchUp;
 const y=left[1]+(12+3*Math.sin(t*9))*(1-catchUp);
 g.beginPath();g.moveTo(...left);
 g.quadraticCurveTo((left[0]+x)/2,109-11*Math.abs(pull),x,y);
 for(const [width,color] of [[8,'#73301c'],[5,'#ffbd22'],[2,'#fff08a']]){
  g.lineWidth=width;g.strokeStyle=color;g.stroke();
 }
 r(4,4,73,19,'#112342');r(4,4,4,19,'#ef4239');
 g.textBaseline='middle';g.textAlign='center';g.fillStyle='#fff';
 g.font='bold 15px monospace';
 g.fillText('1:42:'+Math.floor(31+t),43,14);
 r(4,23,47,19,'#feecab');g.fillStyle='#151d34';g.font='bold 14px sans-serif';
 g.fillText('３区',27,33);
 g.restore();
}
