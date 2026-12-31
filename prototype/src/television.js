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
 ['下僕ロケット','第１話　町工場の夢が、空へ。',20]
];
let tvSheet,tvPixels;
function tvTile(i){
 if(!tvSheet){
  tvSheet=new Image();
  tvSheet.src='data:image/webp;base64,@TV_SHEET@';
 }
 if(!tvSheet.naturalWidth)return;
 g.drawImage(tvSheet,i%2*308,Math.floor(i/2)*120,308,120,0,0,154,60);
}
// Real viewing time only. The save retains the original 0–4 seed shared with jigsaws.
function tvSchedule(v,a,u){
 const elapsed=u.t+(u.tvOffset||0);
 const slot=Math.floor(elapsed/9),time=elapsed-slot*9;
 const channel=slot%(tvFilms.length+1);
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
 const id=(channel-1+(a.day-1)*5+(a.phase==='evening'?7:0))%tvFilms.length;
 const [title,line,logo]=tvFilms[id],final=id===12&&time>=4;
 return {title,caption:final?'最終話　選ばれたのは、段ボール。':line,
  tile:time<1.6&&logo!==undefined?logo:id===12&&!final?13:id,time};
}
function holidayTV(v,a,t){
 const show=tvSchedule(v,a,holidayView(a));
 g.save();g.textBaseline='alphabetic';
 workCard(193,32,154,show.title,()=>{
  g.imageSmoothingEnabled=false;
  r(0,0,154,60,ink);
  if(show.tile!==undefined){
   tvTile(show.tile);
   return;
  }
  if(show.cm!==undefined&&!show.own)return tvCommercial(show.cm,show.time);
  const noon=a.phase==='noon',own=show.own;
  const featured=!noon&&holidayFeature(v);
  const coat=own?own.coat:featured?v.coatId:(v.coatId??defaultCoat)===defaultCoat?'silver':defaultCoat;
  if(own&&coat==='silver')tvTile(17);
  else if(!own&&noon&&coat===defaultCoat)tvTile(14);
  else if(!own&&!noon&&(coat===defaultCoat||coat==='silver'))tvTile(coat==='silver'?16:15);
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
  const d=u*171;
  const bx=d<48?9+d:d<63?57:57+d-63;
  const by=d<48?9:d<63?9+d-48:24;
  oval(bx,by,6,6,'#c74624');oval(bx-1,by-1,4,4,'#ff7746',null);r(bx-3,by-3,3,2,cream);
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
  tvTile(21);r(0,44,154,16,ink);label('今いる場所を、ひと目で。',77,57);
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
