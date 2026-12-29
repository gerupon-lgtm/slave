// Only this animation clock advances while the cat is in front of the camera.
const lines={
 sales:'店長「交渉役がもうひとり？」',proof:'赤丸が気になるみたい。',
 call:'電話口から「今の声は……？」',flow:'応援に来てくれたの？',
 route:'地図の上でお昼寝は困るよ。',order:'空き箱にすっぽり。仕事はひと休み。',
 memo:'メモはこれから使うよ！',ink:'肉球がもう１色……！',
 meet:'会議にも出るつもり？',cost:'これは猫のおやつ代じゃないよ。',
 load:'その箱、使うんだけど……。',photo:'モデルさんは頼んでないよ。',
 inspect:'流れる箱が気になるの？',demo:'名刺を持って行かないで！',
 pitch:opts.manager?'本社「もう一度映して！」':'お客様「もう一度映して！」'
};
// Count real seconds at the desk, excluding pauses. Never cover a timed cue.
const visitAfterAnswer=new Set(['ink','meet','cost','call','demo','photo']);
// Derive the appointment separately so no random draw alters the puzzle on resume.
const visitAt=5+(opts.seed>>>0)%10001/1000;
function visitDue(){return remote&&!visited&&workTime.active&&!workTime.holding&&workTime.played>=visitAt&&workTime.remaining>2&&(opts.cameo||opts.special)}
function syncVisitInput(){
 for(const el of main.children)el.inert=!!visiting&&!el.matches('header,.visitor')
}
function startVisit(ms=0){
 const id=current.id;
 const hint=opts.helper&&game?.catTip?.();
 const effect=['demo','order','memo'].includes(id)?'demo':
  ['inspect','proof','flow','ink','route','load'].includes(id)?'inspect':
  ['photo','cost','sales'].includes(id)?'photo':'pitch';
 workTime.hold();visited=true;
 main.insertAdjacentHTML('beforeend','<div class="visitor">'+
   '<canvas width="330" height="156"></canvas><div class="message" role="status"><b>'+
   escapeText(catName)+(opts.special?'が飛び入り参加！':'がやってきた')+
   '</b>'+escapeText(hint||lines[id])+'<small>時計は停止中　・　自動で再開します</small></div></div>');
 visiting={ms,last:performance.now(),cat:main.querySelector('.visitor canvas'),effect};
 syncVisitInput();redrawArt?.();workSound.fx('cat');progress()
}
function visitFrame(){
 const t=performance.now();
 visiting.ms+=Math.max(0,t-visiting.last);visiting.last=t;
 catClose(visiting.cat.getContext('2d'),visiting.ms/1000,visiting.effect);
 if(visiting.ms<3800)return;
 main.querySelector('.visitor')?.remove();
 visiting=null;syncVisitInput();redrawArt?.();workTime.resume();progress()
}
const eased=t=>{const a=Math.min(1,Math.max(0,t));return a*a*(3-2*a)};
function catClose(g,t,id){
 const p=eased((t-.36)/.55)*(1-eased((t-2.52)/.55));
 g.clearRect(0,0,330,156);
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
 // Fill the cutaway at all times, including the first and last beats.
 const closeup=id==='photo'||id==='pitch';
 const bottom={photo:212,inspect:234,demo:220,pitch:150}[id];
 if(closeup){
  rect(0,0,330,156,'#ffe0a7');
  for(let x=0;x<330;x+=22)rect(x,0,3,156,'#edb87f');
  rect(0,120,330,36,'#ce7846');rect(0,119,330,4,c);
  cut(18,17,79,86,4,c);rect(21,20,73,80,'#be794c');
  rect(26,25,63,70,'#8cd7ed');rect(26,73,63,22,'#82b3ca');
  rect(29,47,25,5,'#fff8db');rect(53,25,6,70,'#be794c');
  rect(26,55,63,6,'#be794c')
 }else{
  rect(0,0,330,156,'#f6b56e');
  for(let y=26;y<156;y+=46){rect(0,y,330,3,'#c57645');rect(0,y+3,330,2,'#ffda91')}
  cut(33,19,263,167,8,c);cut(36,22,257,164,6,'#3e9194');
  cut(41,27,247,158,5,'#276675');
  g.drawImage(icons[current.id],48,29,54,48)
 }
 g.translate(0,156-bottom);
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
  g.beginPath();g.rect(0,-6,330,156);g.clip();
  const x=Math.round(165+210*(1-p));
  head(x+3,81,2.25);
 }
 g.restore()
}
