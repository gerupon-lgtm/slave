// Only this animation clock advances while the cat is in front of the camera.
const lines={
 sales:'店長「交渉役がもうひとり？」',proof:'校正刷りに肉球の印が……！',
 call:'電話口から「今の声は……？」',flow:'応援に来てくれたの？',
 route:'地図の上でお昼寝は困るよ。',order:'気になるのは空き箱のほう？',
 memo:'注文を忘れちゃうよ。',ink:'肉球がもう１色……！',
 meet:'会議にも出るつもり？',cost:'これは猫のおやつ代じゃないよ。',
 load:'その箱、使うんだけど……。',photo:'モデルさんは頼んでないよ。',
 inspect:'流れる箱が気になるの？',demo:'名刺を持って行かないで！',
 pitch:'お客様「もう一度映して！」'
};
function startVisit(ms=0){
 const id=current.id;
 const effect=['demo','order','memo'].includes(id)?'demo':
  ['inspect','proof','flow','ink','route','load'].includes(id)?'inspect':
  ['photo','cost','sales'].includes(id)?'photo':'pitch';
 workTime.hold();visited=true;
 main.insertAdjacentHTML('beforeend','<div class="visitor">'+btn('pause','中断')+
   '<canvas width="330" height="272"></canvas><div class="message" role="status"><b>'+
   escapeText(catName)+(opts.special?'が飛び入り参加！':'がやってきた')+
   '</b>'+lines[id]+'<small>時計は停止中　・　自動で再開します</small></div></div>');
 visiting={ms,last:performance.now(),cat:main.querySelector('.visitor canvas'),effect};
 redrawArt?.();workSound.fx('cat');progress()
}
function visitFrame(){
 const t=performance.now();
 visiting.ms+=Math.max(0,t-visiting.last);visiting.last=t;
 catClose(visiting.cat.getContext('2d'),visiting.ms/1000,visiting.effect);
 if(visiting.ms<3800)return;
 main.querySelector('.visitor')?.remove();
 visiting=null;redrawArt?.();lockUntil=t+140;workTime.resume();progress()
}
const eased=t=>{const a=Math.min(1,Math.max(0,t));return a*a*(3-2*a)};
function catClose(g,t,id){
 const p=eased((t-.36)/.55)*(1-eased((t-2.52)/.55));
 g.clearRect(0,0,330,272);if(!p)return;
 const c='#2b203a',fur=coat.fur||'#98a9bf',band=coat.stripe||'#48546a',white=coat.socks||'#fff6df',paw=coat.pad||'#ed979b';
 const rect=(x,y,w,h,k=c)=>{g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),w,h)};
 const cut=(x,y,w,h,n,k)=>{rect(x+n,y,w-2*n,h,k);rect(x,y+n,w,h-2*n,k);for(let j=1;j<n;j++)rect(x+n-j,y+j,w-2*(n-j),h-2*j,k)};
 function foot(x,y,angle,pad){
  g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle);
  // A striped foreleg and an articulated white paw, pads towards the glass.
  cut(-17,22,34,164,4,c);rect(-14,24,28,156,fur);
  for(let j=0;j<4;j++){rect(-14,45+24*j,17,7,band);rect(2,55+24*j,12,6,band)}
  cut(-22,0,44,40,8,c);cut(-19,3,38,34,7,white);
  for(let k=-1;k<=1;k++){
   cut(12*k-8,Math.abs(k)*4-6,16,18,5,c);cut(12*k-6,Math.abs(k)*4-3,12,18,4,white);
   if(pad)cut(12*k-4,Math.abs(k)*4+1,8,9,2,paw)
  }
  if(pad){cut(-11,18,22,12,4,paw);cut(-6,13,12,12,3,paw)}
  g.restore()
 }
 function head(x,y,scale){
  g.save();g.translate(Math.round(x),Math.round(y));g.scale(scale,scale);
  g.rotate(Math.sin(t*4)*.065);cut(-21,12,42,52,8,c);cut(-19,14,38,55,7,fur);cut(-12,17,24,40,6,white);
  rect(-18,18,36,6,c);rect(-16,18,32,4,'#b93356');cut(-6,21,12,12,3,c);cut(-4,22,8,9,2,'#ffdb52');rect(-3,26,6,1);
  const blink=(t>1.53&&t<1.7)||(t>2.64&&t<2.8);
  g.beginPath();g.moveTo(-31,-28);g.lineTo(25,-28);g.lineTo(27,7);g.lineTo(18,15);g.lineTo(8,21);g.lineTo(-25,21);g.closePath();g.clip();
  g.drawImage(atlas,blink?5*152+20:20,54,58,50,-29,-27,58,50);g.restore()
 }
 g.save();g.imageSmoothingEnabled=false;
 if(id==='photo'){
  g.beginPath();g.rect(0,36,330,176);g.clip();
  head(221+8*Math.sin(t*3),292-p*165,2.25);
  if(t>1.1&&t<2.48){for(let [x,y] of [[136,92],[291,55]]){rect(x-6,y,15,3,'#ffda58');rect(x,y-6,3,15,'#fffbb8')}}
 }else if(id==='inspect'){
  g.beginPath();g.rect(0,80,330,154);g.clip();
  const waves=Math.max(0,Math.sin((t-.94)*6));
  foot(155+Math.sin(t*3)*38,252-p*(103+waves*20),-.36+.15*Math.cos(4*t),true)
 }else if(id==='demo'){
  g.beginPath();g.rect(0,40,330,180);g.clip();
  const lift=eased((t-1.1)/.95),swipe=lift*68;
  if(t<2.75){
   g.save();g.translate(172+swipe*.72,222-68*p+swipe);g.rotate(.18-.45*lift);
   rect(-59,-31,118,62);rect(-56,-28,112,56,white);
   cut(-47,-12,23,23,5,'#d6604e');rect(-41,-6,11,11,'#ffdc87');
   rect(-15,-12,58,5);rect(-15,0,46,3,band);rect(-15,9,36,3,band);g.restore()
  }
  foot(178+swipe*.72,250-p*112+swipe,-.24,false)
 }else{
  g.beginPath();g.rect(4,44,322,106);g.clip();
  rect(4,44,322,106,'#35284977');
  const x=Math.round(165+210*(1-p));
  cut(x-85,44,170,114,4,c);rect(x-81,48,162,106,'#ffdf9e');
  for(let n=0;n<11;n++)rect(x-79+15*n,49,3,108,'#edb37d');
  head(x+3,98,1.7);
 }
 g.restore()
}
