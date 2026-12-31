// The home loop owns the court, keyboard, audio, and save slot. Shadow DOM
// isolates its portrait controls from the square room and the legacy duel.
let receiveView=null;
function receiveFrame(now){
 const match=s.match;
 if(receiveView&&receiveView.match!==match){receiveView.dispose();receiveView=null}
 if(!match?.receive||popup.open||document.hidden)return false;
 if(!receiveView){
  dismissResume();music.stop(false);stopBuzz();keys.clear();press=null;
  receiveView=createReceiveView(s,match);
 }
 receiveView.paint(now);
 trackSceneSongs(s);
 return true;
}
function createReceiveView(owner,a,{standalone=false}={}){
 const host=document.createElement('div'),home=document.querySelector('main');
 host.id='receiveHost';
 const root=host.attachShadow({mode:'open'});
 root.innerHTML='@RECEIVE_VIEW@';
 const $=id=>root.getElementById(id),cv=root.querySelector('canvas');
 let c=cv.getContext('2d');
 const coat=coatFor(owner.coatId),petName=owner.name;
 $('catName').textContent=$('demoName').textContent=$('awardName').textContent=petName;
 $('start').textContent=petName+'と遊ぶ';
 $('start').classList.toggle('long',Array.from(petName).length>6);
 $('show').hidden=!currentCheck;
 $('trial').hidden=!trial;
 $('home').title='部屋に戻る';
 document.body.append(host);home.inert=true;
const PI=Math.PI, {sin,cos,round,abs,max,min,floor,sqrt,random}=Math;
const mix=(a,b,t)=>a+(b-a)*t,clamp=(v,lo=0,hi=1)=>min(hi,max(lo,v)),ease=v=>(v=clamp(v))*v*(3-2*v);
const ink='#302139', wood='#9b4a34',light='#fff2c7',cream='#fff9e9',orange=coat.fur,dark=coat.stripe,gold='#ffda65';
function r(x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
function oval(x,y,a,b,col){
 a=round(a);b=round(b);if(b<=0)return;
 for(let i=-b;i<=b;i++){let w=round(a*sqrt(1-i*i/(b+.25)**2));r(x-w,y+i,w*2+1,1,col)}
}
function line(x,y,X,Y,col,n=1){let k=max(1,Math.ceil(max(abs(X-x),abs(Y-y))));for(let i=0;i<=k;i++)r(mix(x,X,i/k)-floor(n/2),mix(y,Y,i/k)-floor(n/2),n,n,col)}
function path(points,col,n=1){for(let i=2;i<points.length;i+=2)line(...points.slice(i-2,i+2),col,n)}
function poly(p,col,border,n=1){
 let ys=p.filter((_,i)=>i%2);
 for(let y=Math.ceil(min(...ys));y<max(...ys);y++){
 let xs=[];for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>y)!=(p[j+1]>y))xs.push(round(p[i]+(y-p[i+1])*(p[j]-p[i])/(p[j+1]-p[i+1])));
 xs.sort((a,b)=>a-b);for(let j=0;j<xs.length;j+=2)r(xs[j],y,xs[j+1]-xs[j]+1,1,col)}
 if(border)path(p.concat(p.slice(0,2)),border,n);
}
function box(x,y,w,h,col,b=ink){r(x-2,y-2,w+4,h+4,b);r(x,y,w,h,col)}
function sparkle(x,y,a,col=light){line(x-a,y,x+a,y,col);line(x,y-a-1,x,y+a+1,col);r(x-1,y-1,3,3,col)}
function paw(x,y,k,col){oval(x,y,8*k,5*k,col);for(let [i,j] of [[-9,-6],[-3,-10],[3,-10],[9,-6]])oval(x+i*k,y+j*k,2*k,3*k,col)}
const bg=document.createElement('canvas');bg.width=360;bg.height=470;
function room(){
 c=bg.getContext('2d');
 let seed=923,rand=()=> (seed=seed*16807%2147483647)/2147483647;
 r(0,0,360,470,'#ffe6a9');
 for(let i=0;i<360;i+=15){r(i,0,2,115,'#f6bc7d');r(i+2,0,2,115,'#ffdb94')}
 r(0,102,360,12,'#b25a3e');r(0,102,360,3,'#df7e46');r(0,111,360,3,wood);
 box(69,-6,222,84,wood);box(75,-8,210,80,'#6ac8eb','#ffc97b');
 r(75,39,210,33,'#a0e6f1');
 for(let [x,y] of [[104,17],[218,24],[150,41]]){
 oval(x,y,15,8,light);oval(x+13,y+2,10,6,light);r(x-25,y+3,54,4,light)}
 for(let j=0;j<3;j++)for(let i=70;i<298;i+=5)r(i,53+j*7+sin(i*.067+j)*5-rand()*4,5,9,['#87c8ba','#b7d966','#69b464'][j]);
 r(76,70,210,4,'#ffd78d');r(177,0,6,71,'#fff1b4');r(76,34,210,4,'#fff5c9');
 box(60,78,240,5,'#d77d4f');r(60,78,240,2,'#ffc573');
 for(let s of [1,-1]){
 c.save();if(s<0){c.translate(360,0);c.scale(-1,1)}
 poly([51,-3,115,-3,98,30,80,51,88,86,66,88,45,85,54,51], '#cb3d5b',ink,2);
 poly([76,0,95,0,71,49,66,49], '#ff7879');poly([54,0,65,0,58,46,53,48],'#902845');
 poly([65,53,69,54,66,84,57,85],'#ff716d');poly([78,54,84,84,78,84,74,53],'#942943');
 box(52,49,29,5,'#ffca58');r(53,49,27,2,light);c.restore()}
 // Low shelving with books and a framed paw print
 box(284,69,84,50,'#b45b3a');box(289,75,72,36,'#643339','#77392c');
 for(let j=0;j<8;j++){let h=round(17+rand()*15),x=292+j*9;r(x,110-h,7,h,['#eb5470','#50b2b5','#fbb753','#fff0b7'][j%4]);r(x,114-h,7,2,'#ffd898')}
 box(280,66,83,5,'#df864b');r(280,66,83,2,'#ffca75');
 box(307,34,30,28,wood);box(310,37,24,22,'#ffe3ae','#e69b59');paw(322,51,.72,'#d46449');
 // Sofa, cushions and a potted plant
 box(-8,64,71,49,'#21838d');r(0,65,61,4,'#51ceba');box(-6,93,66,20,'#36b4ac');r(0,102,58,2,'#146278');
 box(49,88,24,27,'#1a858e');r(50,89,22,4,'#57d1bc');box(54,117,10,5,wood);
 poly([6,69,34,64,43,89,14,95],'#dc4056',ink,2);
 for(let j=0;j<2;j++){line(15+j*13,70-j*2,22+j*13,92-j*3,'#ffb85a',2);line(10+j*4,76+j*11,36+j*4,71+j*11,'#ffbf59',2)}
 // Floorboards with slanting seams
 for(let j=0,y=114;y<476;j++){
 let h=14+j*3;r(0,y,360,h,j%2?'#f7ad60':'#ffbd6a');r(0,y,360,2,'#da7e48');r(0,y+2,360,1,'#ffda86');
 for(let i=-2;i<=2;i++){let x=180+(i+.3+(j%2)*.47)*(104+j*14);line(x,y,x+(x-180)*h/(y+92),y+h,'#d87c49',2)}
 for(let i=0;i<12;i++)r(rand()*360,y+4+rand()*(h-6),7+rand()*18,2,rand()>.5?'#ffce80':'#efa054');y+=h}
 for(let i=-2;i<=2;i++){
 let x=327+i*13,y=89-abs(i)*9-(i===0?25:0);
 poly([327,118,x-6,y+8,x,y,x+6,y+6,331,118],'#26936e',ink,2);line(x,y+5,328,111,'#92cc69',2)}
 poly([310,112,345,112,340,141,315,141],'#ce6744',ink,2);box(308,109,39,7,'#f88e50');r(317,119,6,20,'#ffad65');
 // Woven rug
 for(let [a,y,k] of [[112,128,'#ac5744'],[112,124,ink],[109,127,'#106475'],[106,130,'#ffdb87'],[104,132,'#155665'],[101,135,'#49b3a4'],[99,137,'#247e84']]){
 let end=a+111;poly([180-a,y,180+a,y,186+a,y+6,180+end,475,180-end,475,174-a,y+6],k)}
 for(let i=0;i<850;i++){let y=141+rand()*330,x=rand()*360;if(abs(x-180)<90+(y-140)*.31)r(x,y,2+rand()*4,1,rand()>.5?'#29878a':'#217981')}
 for(let s of [-1,1])for(let y=143;y<470;y+=7){let x=180+s*(97+(y-139)*.31);line(x,y,x+s,y+3,'#9ed9b1',2)}
 paw(180,292,3.3,'#2e8a8b');
 for(let x=3;x<360;x+=15)r(x,399,8,2,'#8addbf');
 c=cv.getContext('2d')
}
room();
// Native court pixels, like the paws. Mirror the silhouette but keep
// the coloured rim and catchlight on the same side of both eyes.
const profile=[8,14,17,19,21,23,25,26,27,28,29,30,31,32,32,33,33,34,34,34,35,35,35,35,35,35,35,35,35,35,34,34,34,33,33,32,31,30,29,27,26,24,21,19,17,14,11,7];
const irisWidths=[3,5,6,7,7,8,8,8,8,8,7,7,6,5,3];
function head(x,y,look,focus,blink,tilt,angry,tempted,lid=0,pride=0){
 c.save();c.translate(round(x),round(y));
 const a=round(tilt*3),muzzle=coat.atlasMuzzle,bar=coat.atlasStripe,outline='#271c32';
 const chin=round(3*pride);
 for(let s of [-1,1]){
 c.save();c.scale(s,1);
 if(angry){
 poly([12,-17,25,-23,43,-16,36,-12,30,-4],orange,ink,2);
 poly([22,-18,37,-16,29,-10],'#ffaf9f',dark);
 c.restore();continue
 }

 let top=-37+round(focus*7)+a*s;
 poly([12,-21,24,top,27,top,31,-8],orange,outline,2);
 poly([17,-22,24,top+5,26,-14],coat.ear,bar,2);
 c.restore()}
 for(let j=0;j<profile.length;j++){
  const w=profile[j],y=j-24;
  r(-w,y,2*w,1,outline);
  if(j>1&&j<profile.length-2){
   const z=min(w-2,profile[j-2],profile[j+2]);
   r(-z,y,z*2,1,orange);
  }
 }
 for(let s of [-1,1]){
 c.save();c.scale(s,1);

 r(0,-22,4,11,bar);r(0,-11,3,3,bar);
 poly([12,-19,18,-18,16,-10,11,-10],bar);
 r(29,-10,1,3,bar);r(25,-9,5,2,bar);r(20,-8,11,2,bar);
 r(30,-2,1,3,bar);r(26,-1,5,2,bar);r(20,0,11,2,bar);
 poly([0,-12,5,-6,8,2,15,6,25,8,30,9,28,12,23,16,18,19,11,21,0,21],muzzle);
 c.translate(0,-chin);
 let px=13+round(look*s*3),py=-1+round(focus*2);
 if(angry){
 oval(15,0,7,5,ink);oval(15,0,5,4,coat.iris);oval(14,0,1,4,ink);
 poly([7,-7,23,-7,7,0],orange);line(8,0,22,-6,ink,3);
 path([27,6,33,6,38,2,37,7,33,10],orange,ink);
 }else if(tempted){
 oval(px,py,6,7,ink);r(px-4,py+4,8,2,'#af7228');
 r(px-2*s-1,py-4,4,4,cream);r(px+s*2,py+1,2,2,cream);
 }else if(blink)path([px-5,py,px-2,py+2,px+2,py+2,px+5,py],ink,2);
 else{
 // A level half-lid for a win, a slanted squint for a lost point.
 if(lid||pride){
  c.save();c.beginPath();
  for(let dx=-8;dx<=8;dx++){
   const top=-6+round(pride?5*pride:lid*(3.5-.3*dx));
   c.rect(px+dx,py+top,1,7-top);
  }
  c.clip()
 }

 const glint=3+round(3*lid+4*pride);
 for(let z=0;z<irisWidths.length;z++){
  const w=irisWidths[z],row=py-7+z;
  r(px-w,row,2*w,1,outline);
  if(z===0||z===irisWidths.length-1)continue;
  const rim=z>4&&z<10?3:2;
  r(px+(s===1?w-1-rim:1-w),row,rim,1,coat.iris);
  if(z>=glint&&z<glint+3)r(px+(s===1?-4:1),row,3,1,'#fffdf2');
 }
 if(lid||pride)c.restore();
 if(focus>.45){poly([px-8,py-8,px+8,py-8,px-8,py-2],orange);line(px-7,py-2,px+6,py-6,ink,2)}
 }
 r(17,7,14,1,outline);r(31,6,8,1,outline);
 r(17,11,11,1,outline);r(28,12,10,1,outline);
 if(!angry){r(1,11,1,2,outline);r(2,13,4,1,outline);r(6,11-round(pride),1,2+round(pride),outline)}
 c.restore()}
 if(angry){
 poly([-9,13,-5,10,5,10,9,13,6,19,3,20,-3,20,-6,19],'#cb485c','#783248');
 oval(0,17,5,2,'#ff9090');
 r(-3,15,6,1,'#ffb2a7');
 for(let s of [-1,1]){
 line(s*3,11,s*7,12,'#87384a');
 poly([s*3,12,s*7,13,s*5,17],'#fffdf2');
 }
 }
 c.translate(0,-chin);
 r(-4,7,8,1,outline);r(-3,8,6,1,outline);r(-2,9,4,1,outline);r(-1,10,2,2,outline);
 c.restore()
}
function tube(x,y,X,Y,w,col){
 let n=max(1,Math.ceil(Math.hypot(x-X,y-Y)/2));
 for(let i=0;i<=n;i++)oval(mix(x,X,i/n),mix(y,Y,i/n),w,w,col)
}
function arm(s,u,v,curl,active){
 let ax=21*s,ay=125,ex=ax+s*(6+curl*4),ey=round(136-14*curl),
 wx=u+s*round(curl*7),wy=v-round(curl*9)-3;
 for(let k of [2,0]){
 let col=k?ink:orange;
 tube(ax,ay,ex,ey,9+k,col);tube(ex,ey,wx,wy,8+k,col);
 tube(wx,wy,u,v,7+k,k?ink:'#fff0cd');
 oval(u,v,10+k,8+k,k?ink:cream)
 }
 if(!active||curl<.4)line(ex-3*s,ey,ex+5*s,ey-3,dark,3);
 else line(ex-4*s,ey+3,ex+4*s,ey+3,dark,3);
 oval(u,v+4,8,3,coat.toes);oval(u,v,9,5,cream);
 if(curl>.52){oval(u,v+1,4,3,'#e48477');for(let i=-1;i<2;i++)oval(u+i*5,v-3+abs(i),1,1,'#e48477')}
 else for(let i of [-3,3])r(u+i,v+3,1,4,'#aa7964')
}
// One clock for the two ways the cat can be beaten. The run ends before the sulk.
const walkAt=.72,stepTime=.24,returnTime=walkAt+4*stepTime+.19;
let tailSide=1,footBeat=0,finalCue=null;
const afterScore=()=>stage==='pass'?t-shot.duration:stage==='winner'?t-.52:-1;
function sulk(m,at,spot,dir){
 const h=clamp((at-walkAt)/(4*stepTime));
 const q=h*4,beat=q%1;
 const stride=clamp(q/.36)*clamp((4-q)/.36);
 const lift=sin(PI*beat)**2;
 // Let the cat follow the lost ball with its eyes, hesitate, then look back.
 const start=clamp(spot+dir*13,89,271);
 const x=mix(spot,start,1-(1-clamp(at/.21))**2);
 const pos=mix(x,178,.68*h+.32*(floor(q)+ease(beat))/4);
 m.step=q;m.stride=stride;
 m.way=Math.sign(178-start)||-dir;m.at=at;
 m.look=mix(m.look,dir*.96,ease(at/.16));
 m.look=mix(m.look,m.way*.75,ease((at-.53)/.27));
 m.look*=1-ease((at-1.34)/.3);
 m.bob=round(1.6*sin(PI*clamp((at-.18)/.41))-lift*2);
 m.sway=round(1.7*stride*sin(q*PI));
 m.lift*=1-ease((at-.15)/.18);
 m.curl*=1-ease((at-.15)/.18);
 m.x=mix(m.x,22*m.paw,ease((at-.09)/.22));
 m.y=mix(m.y,148,ease((at-.09)/.22));
 if(at>1.64){
  const settle=ease((at-1.64)/.23);
  m.look=mix(m.look,decided()?player*.65:.3*sin(time*2),settle);
  m.y=mix(148,144+sin(time*3),settle);
  m.curl=.26*settle
 }
 return pos
}
function feet(m,i,back){
 if(!m.stride)return [0,0];
 const phase=PI*m.step;
 const swing=i*(back?-1:1)*sin(phase);
 return [round(-m.way*5*i*(back?-1:1)*cos(phase)*m.stride),
         -round((back?4:7)*max(0,swing)**2*m.stride)]
}
// Three quick floor taps, a sweep behind the body, then two more.
const tailTaps=[.32,.54,.77,1.17,1.43],tailRestAt=1.85;
function tailDrop(at){
 for(const beat of tailTaps){
  const delta=at-beat;
  if(delta>=-.087&&delta<.125)return delta<0?ease((delta+.087)/.087):1-ease(delta/.125)
 }
 return 0
}
function tickMood(dt){
 const at=afterScore();
 // The tail changes side by swinging behind the body, never by mirroring the sprite.
 const facing=stage==='back'||stage==='pass'?t<shot.reaction?oldSide:side:side;
 tailSide+=clamp((at>1.42?1:facing)-tailSide,-dt*5,dt*5);
 if(at<0)return;
 for(let i=0;i<tailTaps.length;i++){
  if(at-dt<tailTaps[i]&&at>=tailTaps[i])fx(146-i*5,63,.072,.039,'triangle')
 }
 if(footBeat<4&&at>=walkAt+(footBeat+1)*stepTime-.02){
  fx(footBeat%2?161:148,78,.08,.037,'triangle');footBeat++
 }
}
function cancelCue(){
 const cue=finalCue;finalCue=null;
 if(cue?.source)fadeMusic(cue,audio.currentTime,.05);
 for(const el of [$('tryWin'),$('tryLoss')])el.setAttribute('aria-pressed','false')
}
async function fanfare(id,button){
 const was=button&&finalCue?.button===button;
 cancelCue();
 if(was||!id||!sound||document.hidden)return;
 unlock();if(!audio)return;
 const token=finalCue={button};
 button?.setAttribute('aria-pressed','true');
 const earliest=music.stop(false,.13)+.02;
 try{
  const buffer=await music.voice(id);
  if(finalCue!==token||!sound||document.hidden)return;
  const source=token.source=audio.createBufferSource(),gain=token.gain=audio.createGain();
  source.buffer=buffer;source.connect(gain);gain.connect(gameOutput());gain.gain.value=.46;
  source.onended=()=>{
   source.disconnect();gain.disconnect();
   if(finalCue===token){finalCue=null;button?.setAttribute('aria-pressed','false')}
  };
  const begin=max(earliest,audio.currentTime+.01);
  source.start(begin);
 }catch{if(finalCue===token)cancelCue()}
}
$('tryWin').onclick=e=>fanfare('win',e.currentTarget);
$('tryLoss').onclick=e=>fanfare('lose',e.currentTarget);
function showMood(){
 if(stage!=='ready')return;
 cancelCue();unlock();preview=true;paused=false;footBeat=0;speed=1;catPoints=points=cards=skill=mouseWins=0;
 $('guide').hidden=$('menu').hidden=true;$('demoPanel').hidden=false;
 $('game').classList.add('live');$('pause').disabled=true;
 t=0;nextMouse=0;oldCat=178;catX=215;side=oldSide=1;
 fromX=-.05;player=goal=fromX-.16;kick=1;stop=.045;bonk=false;
 shot={goalX:275,missed:true,dir:1,slicing:false,bend:0,travel:37,reaction:.26,duration:.50,color:gold};
 streak=[];dots=[];ui();burst(180+151*fromX,393,gold);fx(420,900,.11,.085,'triangle');
 change('pass',shot.duration+returnTime);note('↗ 右コース',.47,gold)
}
$('tryPoint').onclick=()=>{$('rules').close();showMood()};
$('demoEnd').onclick=reset;
function hideCue(){if(document.hidden)cancelCue()}
document.addEventListener('visibilitychange',hideCue);

function cat(x,s,m){
 c.save();c.translate(round(x),0);
 // The tail curls up behind the haunch.
 let pts=[];
 const sway=m.sway||0, bob=m.bob||0;
 const tailAt=m.at??m.resultTail;
 const weight=tailAt===undefined?0:ease((tailAt-.055)/.17)*ease((tailRestAt-tailAt)/.30)*(1-(m.fade||0));
 let tailX=17,tailY=129;
 for(let i=0;i<=19;i++){
 let u=i/19;
 if(m.angry){pts.push([-s*round(23+37*sin(u*1.6)+sin(time*21)*3*u),round(136-66*u*u)]);continue}
 const tx= -tailSide*(20+40*sin(u*2.13)+sin(time*4)*u**4*12);
 const ty=135+5*sin(u*5)-u*u*(38+7*cos(time*4));
 if(!weight){pts.push([round(tx),round(ty)]);continue}
 // Build the tail outwards in equal-length segments. The tip lags the base.
 const drop=tailDrop(tailAt+.049*(1-u));
 const angle=.17-(1-drop)*(.24+1.48*u**1.6);
 if(i){tailX+=3.78*cos(angle);tailY+=3.78*sin(angle)}
 // Once seated, keep the taps on the same side of the body.
 const across=m.at===undefined?-tailSide:s*(2*ease((m.at-.835-.048*u)/.208)-1);
 pts.push([round(mix(tx,tailX*across,weight)),round(mix(ty,tailY,weight))])
 }
 if(weight){
  const [ex,ey]=pts[pts.length-1];
  c.save();c.globalAlpha=.36*weight*clamp((ey-103)/35);oval(ex,150,15,3,'#103f4a');c.restore()
 }
 for(let k of [9,7])pts.forEach(([x,y],i)=>oval(x,y,k+(m.angry?3:0),k+(m.angry?3:0),k===9?ink:i>16||i===13||i===14||i===9?dark:orange));
 oval(0,151,50,9,'#155d69');
 c.translate(sway,bob);

 oval(0,121,34,30,ink);oval(0,121,32,28,orange);
 for(let i of [-1,1]){
 oval(30*i,135,15,15,ink);oval(30*i,135,13,13,coat.shade);
 line(40*i,128,33*i,131,dark,3);
 const [dx,dy]=feet(m,i,true);
 oval(34*i+dx,147+dy-bob,11,6,ink);oval(34*i+dx,147+dy-bob,9,4,cream)}
 oval(0,129,20,19,cream);
 let by=round(sin(time*3)*1.3+5*m.focus-3*m.kick),hx=round(4*m.look+sway*.55),hy=89+by;
 const [ax,ay]=feet(m,-s,false),[px,py]=feet(m,s,false);
 arm(-s,-s*22+ax,148+ay-bob,0,false);
 m.x+=px;m.y+=py-bob;
 if(m.card>0){
 let X=round(m.x),Y=round(m.y-28*m.card);
 box(X-11,Y-8,22,33,'#ffc329');
 r(X-9,Y-6,18,28,'#ffe24c');r(X-9,Y-6,17,2,'#fff8ae');
 paw(X,Y+11,.78,'#db841c');
 if(m.card>.95){sparkle(X-15,Y-7,4);sparkle(X+15,Y+5,3)}
 }
 if(m.lift>.45)arm(s,m.x,m.y,m.curl,true);
 oval(hx,hy+21,26,9,ink);oval(hx,hy+21,24,7,'#d33945');
 oval(hx,hy+31,6,6,ink);oval(hx,hy+31,5,5,'#ed992c');r(hx-4,hy+28,8,4,gold);r(hx-3,hy+28,3,2,'#fff');r(hx-4,hy+31,9,1,dark);r(hx-1,hy+32,3,2,ink);
 // Keep the squint as the cat settles, even if the match ends mid-blink.
 const lost=points>catPoints&&(stage==='end'||decided());
 let lid=lost?1:0;
 if(m.at!==undefined){
  lid=ease((m.at-.14)/.14);
  if(!lost)lid*=1-ease((m.at-.92)/.28)
 }
 const pride=m.pride||0;
 const blink=!lost&&!pride&&time%3.2<.1&&m.focus<.2;
 head(hx,hy-round(3*pride),m.look,m.focus,blink,s*m.lift,m.angry,m.tempted,lid,pride);
 if(m.angry){
 for(let sign of [-1,1]){
 let X=sign*34,Y=hy-30;
 line(X,Y,X+sign*6,Y-10,ink,4);line(X,Y,X+sign*6,Y-10,'#ff674b',2);
 line(X+sign*7,Y+4,X+sign*15,Y-1,ink,4);line(X+sign*7,Y+4,X+sign*15,Y-1,'#ff674b',2)
 }
 }
 if(m.lift<=.45)arm(s,m.x,m.y,m.curl,true);
 c.restore()
}
function offer(u,pos){
 let show=ease(u/.2)*(1-ease((u-.76)/.24));
 if(show<=0)return;
 // A second hand holds the treat to one side of the playing area.
 c.save();c.translate(round(-102+104*show),round(330-20*show+sin(PI*4*u)*4));
 poly([-8,2,36,1,38,32,-8,36],'#478bd6',ink,3);
 r(-4,5,33,6,'#76c2ef');box(25,0,10,33,'#fff4ca');
 poly([36,4,44,-5,57,-9,68,-5,75,9,68,24,50,29,36,27],'#f6a36e',ink,2);
 c.save();c.translate(60,6);c.rotate(.31+.09*sin(u*PI*5));
 box(-10,-70,20,84,'#eb4058');r(-9,-69,4,79,'#ff7976');r(7,-66,3,76,'#ba2e4f');
 r(-10,-67,20,4,gold);r(-10,6,20,4,gold);
 r(-10,-51,20,30,cream);r(-10,-50,20,2,gold);r(-10,-24,20,2,gold);
 poly([-8,-36,-4,-40,1,-40,5,-37,8,-40,8,-32,5,-35,1,-32,-4,-32],'#df5153');
 r(-5,-38,2,2,ink);r(-7,-60,2,6,'#fff7de');c.restore();
 for(let i=0;i<3;i++){oval(65-i*3,2+i*8,10,5,ink);oval(65-i*3,2+i*8,9,4,'#ffca8c')}
 tube(44,5,58,-7,8,ink);tube(44,5,58,-7,6,'#ffcb90');
 r(55,-11,6,5,'#ffe0ac');sparkle(62,-57,4);sparkle(95,-46,3,gold);
 c.restore();
 if(show>.48){
 for(let i of [-1,1]){
 let x=round(pos+48*i),y=round(78-18*u+5*sin(u*9+i));
 c.save();c.translate(x,y);
 poly([-8,-3,-6,-6,-2,-6,0,-4,2,-6,6,-6,8,-3,8,0,0,8,-8,0],'#ff576c',ink,2);
 r(-6,-4,3,2,cream);c.restore()
 }
 }
}
function hand(x,p){
 c.save();c.translate(round(x),-round(p*14));
 let skin='#ffcb94',shade='#d9815b',lo='#a75045';
 oval(0,438,30,10,'#135968');
 // Back of the hand, fingers pointing up the field.
 poly([-14,451,-14,440,-25,423,-25,416,-22,413,-18,413,-13,418,-15,400,-13,397,-9,397,-7,399,-7,394,-5,392,0,392,2,395,2,397,5,394,9,394,11,397,11,403,15,401,19,402,21,406,20,427,15,440,15,451],skin,ink,3);
 poly([-21,415,-18,418,-12,423,-11,429,-20,423],shade);
 poly([17,404,20,406,19,427,14,440,14,445,-13,445,-13,436,8,434,14,426],shade);
 for(let [x,y] of [[-7,399],[2,397],[11,403]]){line(x,y,x,414,lo,2);line(x+2,y+1,x+2,412,'#ffe5ab',2)}
 for(let [x,y] of [[-12,399],[-4,394],[5,396],[14,404]])r(x,y,4,3,'#fff1be');
 path([-13,418,-9,422,-9,428],lo,2);r(-5,421,12,2,'#ffda99');
 poly([-20,444,20,444,24,486,-25,486],'#3678c3',ink,3);
 r(-17,449,8,34,'#69b7ee');r(12,449,7,34,'#275498');box(-19,441,38,9,'#fff3ca');r(9,441,10,9,'#e6c49a');r(-18,458,38,4,'#fff0d0');c.restore()
}
function yarn(x,y,a,spin){
 x=round(x);y=round(y);a=round(a);
 oval(x,y,a+1,a+1,ink);oval(x,y,a,a,'#a52645');oval(x-1,y-2,a-1,a-2,'#fa5349');
 for(let j of [-.53,-.24,.34,.62]){
 let b=sqrt(1-j*j)*.9,ang=spin+(j>0?.88:0),prev;
 for(let i=0;i<=12;i++){
 let u=(i/6-1)*b,v=j+.19*(b*b-u*u);
 let p=[x+a*(u*cos(ang)-v*sin(ang)),y+a*(u*sin(ang)+v*cos(ang))];
 if(prev)line(...prev,...p,j<0?'#ffaf61':'#ffdb84',a>13?2:1);
 prev=p
 }}
 oval(x-a*.38,y-a*.49,a*.23,a*.12,'#fff9d4');r(x-a*.7,y-a*.25,2,2,'#fff');
}
let sound=effectsEnabled();
function unlock(){unlockScore()}
function fx(f,end,d,v=.06,type='sine'){
 if(!sound||!audio||audio.state!=='running')return;
 let t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();
 o.type=type;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+d);
 g.gain.value=v;g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g);g.connect(gameOutput());o.start();o.stop(t+d)
}
function soundIcon(){
 $('sound').textContent=settings.sound?'音 ON':'音 OFF';
 $('sound').setAttribute('aria-pressed',settings.sound);
 $('tryWin').disabled=$('tryLoss').disabled=!sound;
}
soundIcon();
$('sound').onclick=()=>{
 toggleMaster();sound=effectsEnabled();
 if(!sound)cancelCue();
 soundIcon();fx(490,690,.08)
};
const names={soft:'ちょいちょい',power:'溜め剛速球',curve:'変化球',direct:'ダイレクト'},
 colors={power:'#ffb344',soft:'#a9fff0',curve:'#ecacff',direct:'#fff79e',back:'#92ffdd'};
const levels={
 easy:{speed:.78,range:.76,cap:.08,fake:.18,extraFlight:.05,reach:7},
 normal:{speed:1,range:1,cap:.16,fake:.46,extraFlight:.06,reach:5},
 hard:{speed:1.16,range:1,cap:.26,fake:.67,extraFlight:.035,reach:0}
};
// A mouse belongs to a particular pitch, even across misses and reloads.
let points=0,nextMouse=0;
let savedHint='',level=levels.normal,cards=0,preview=false,bonk=false,lastCard=-12,impactX=0,announced=false;
const speedButtons=Array.from($('speeds').children);
function levelChange(index=a.speed){
 a.speed=index;
 level=levels[speedButtons[index].dataset.speed];speed=level.speed;
 speedButtons.forEach((button,i)=>button.setAttribute('aria-pressed',i===index));
 high=owner.diary.receiveBest?.[index]||0;ui()
}
speedButtons.forEach((button,i)=>button.onclick=()=>levelChange(i));
function hissSound(){
 if(!sound||!audio||audio.state!=='running')return;
 let t=audio.currentTime,b=audio.createBuffer(1,round(audio.sampleRate*.51),audio.sampleRate),samples=b.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=random()*2-1;
 let src=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain();
 src.buffer=b;filter.type='bandpass';filter.frequency.value=5200;filter.frequency.exponentialRampToValueAtTime(2200,t+.48);
 g.gain.value=.001;g.gain.linearRampToValueAtTime(.12,t+.05);g.gain.exponentialRampToValueAtTime(.001,t+.51);
 src.connect(filter);filter.connect(g);g.connect(gameOutput());src.start()
}
let stage='ready' ,paused=false,time=1,t=0,dur=1,speed=1,mode='mix',rally=0,record=0,high=0,catPoints=0,count=0,notice=0;
let stop=0,player=0,goal=0,velocity=0,kick=0,punch=0,catchX=.26,fromX=0,catX=178,oldCat=178,side=1,oldSide=1,target=0,type='soft',prior='soft',fake=false,hook=1,prevT=0;
let dots=[],streak=[],sparkTime=0,ball={},heldId=null,keys=new Set();
const decided=()=>!drill&&(points>=receiveGoal||catPoints>=receiveGoal);
function ui(){
 $('points').textContent=catPoints;$('myPoints').textContent=points;
 $('rally').textContent=String(rally).padStart(2,'0');$('best').textContent=String(high).padStart(2,'0');
 $('rule').textContent=drill?'練習中':'３点先取';
 const reach=$('reach');
 reach.hidden=!drill&&(decided()||max(points,catPoints)<receiveGoal-1);
 reach.textContent=drill?'自力 '+skill+' 本':points===catPoints?'両者あと１点':(points>catPoints?'下僕':'猫')+' あと１点';
}
function note(str,sec=.62,col=light){
 $('toast').textContent=str;$('toast').style.color=col;$('toast').hidden=!str;notice=sec
}
function burst(x,y,color,n=12){
 for(let i=0;i<n;i++){
 let a=random()*2*PI,v=55+random()*160;
 dots.push({x,y,vx:cos(a)*v,vy:sin(a)*v,life:.14+random()*.2,color:i%2?color:light})}
}
const treatCap=2, rewardEvery=5;
let treat='ready',stockCount=1;
function treatUI(){
 let available=treat==='ready'&&stockCount>0,queued=treat==='queued',shown=treat==='shown';
 $('treat').disabled=!available||preview||paused||decided()||stage==='end';
 $('treat').classList.toggle('waiting',queued||shown);
 $('stock').textContent='にゃーる ×'+stockCount;
 const left=rewardEvery-rally%rewardEvery;
 $('effect').textContent=queued?'次の１球に予約中':shown?'使用中！':available?'次の１球をゆるく':decided()?'残り０本':'あと'+left+'ラリーで１本';
 $('treat').setAttribute('aria-label','にゃーる 残り'+stockCount+'本　'+$('effect').textContent)
}
function tempt(){
 type='soft';fake=false;treat='shown';
 target=clamp(target*.65,-.53,.53);
 change('hold',.98);fx(620,1050,.15,.065,'triangle');
 note('にゃーるに夢中！',.9,'#ffccb3');
 $('hint').textContent=petName+'の目がキラキラ。\nゆるい球が来るよ！'
}
function useTreat(){
 if(!active()||preview||decided()||!stockCount||treat!=='ready')return;
 unlock();stockCount--;treat='queued';
 if(stage==='hold')tempt();
 else{treatUI();fx(440,640,.09)}
}
$('treat').onclick=useTreat;
function change(s,d=1){stage=s;t=0;dur=d;prevT=0;treatUI()}
// Court coordinates are projected to ±151 at the player and ±75 at the far line.
const brain={
 easy:  {delay:.17,run:200,turn:.14,turnAfter:14},
 normal:{delay:.135,run:216,turn:.125,turnAfter:16},
 hard:  {delay:.082,run:319,turn:.068,turnAfter:25}
};

let drill=false,mouseOn=true,skill=0,mouseWins=0,shot=null,drillHigh=0;
let lastTravel=0,handHistory=[];
const centerRadius=11,fullAngle=25;
function sampleHand(){
 // Sample the last 110 ms in wall time at all three levels.
 handHistory.push({at:time,x:player});
 while(handHistory.length>1&&handHistory[1].at<=time-.11*speed)handHistory.shift();
 const first=handHistory[0];
 return (player-first.x)*151/max((time-first.at)/speed,.08)
}
function resetAim(){
 shot=null;lastTravel=0;handHistory=[];
 $('guide').hidden=true;

 $('aim').textContent='ここで左右に移動';
}
function contact(gap){
 const swipe=sampleHand(),edge=gap*151;
 const corner=clamp((abs(edge)-centerRadius)/(fullAngle-centerRadius));
 // Aligning with the ball and stopping should not count as a flick.
 const recent=handHistory.find(p=>p.at>=time-.055*speed);
 const direction=Math.sign(swipe);
 const follow=(goal-target)*direction*151;
 const crossing=(player-target)*direction*151;
 const slicing=abs(swipe)>=330&&(player-recent.x)*direction*151>=13&&
  (crossing>=4||follow>=10);
 const dir=Math.sign(slicing?swipe:corner?edge:0);
 const force=slicing?.82+.18*clamp((abs(swipe)-330)/280):corner;
 const label=dir===0?'ストレート':(dir>0?'右':'左')+(slicing?'スライス':'コース');
 const color=slicing?'#f2adff':dir?'#ffdc72':'#93ffdc';
 return {dir,force,label,color,slicing}
}
function attack(gap,earned,milestone){
 const hit=contact(gap),ai=brain[speedButtons[a.speed].dataset.speed];
 const straight=fromX*75;
 const goalX=180+mix(straight,hit.dir*95,hit.force);
 const distance=goalX-oldCat;
 const toward=Math.sign(distance)||oldSide;
 const duration=.55-.063*hit.force-(hit.slicing?.032:0)-min(.052,rally*.003);
 const reverse=lastTravel*toward<0;
 const reaction=ai.delay+(reverse?ai.turn:0)+(hit.slicing?.062:0);
 const maxRun=ai.run*(duration-reaction);
 const offset=distance-toward*22;
 // Body contact takes precedence over a failed chase. Only reachable shots can be returned.
 bonk=rareHiss(distance,count-lastCard);
 const missed=!bonk&&abs(offset)>maxRun+7;
 const travel=bonk?0:missed?toward*maxRun:offset;
 impactX=goalX;side=bonk?oldSide:toward;
 catX=oldCat+travel;
 catchX=(bonk?catX+side*22:goalX)-180;catchX/=75;
 shot={...hit,goalX,reverse,missed,travel,reaction,duration,
  bend:hit.slicing?-hit.dir*(47+13*hit.force):0};
 lastTravel=abs(travel)>ai.turnAfter?Math.sign(travel):0;
 streak=[];
 if(missed){footBeat=0;change('pass',duration+returnTime)}
 else {plan();change('back',duration)}
 let tag=hit.dir===0?'↑ ':hit.dir<0?'↖ ':'↗ ';
 note(tag+hit.label,duration+.05,hit.color);
 $('aim').textContent=tag+hit.label;
 $('hint').textContent=earned?'５ラリー達成！\nにゃーる＋１':milestone?'にゃーるは満タン！':drill?'逆側をねらおう！\n手の端で打ち分け':'猫が寄ったら\n反対側がチャンス';
 if(hit.slicing)fx(480,1550,.22,.065,'triangle')
}
function returnPoint(u){
 const z=(1-u)/(1+.54*u),size=10+8*z;
 const x=mix(shot.goalX,180+151*fromX,z)+shot.bend*4*z*(1-z);
 const base=168+243*z;
 const y=base-size-2-(shot.slicing?22:31)*sin(PI*u)-(bonk?22*ease(u):0);
 return {x,y,size,base}
}
function drawReturn(u){
 // Leave a short stitched line behind the yarn, including the start of the curve.
 for(let j=0;j<u*22-1;j++){
  const v=returnPoint(j/22),w=returnPoint((j+.44)/22);
  c.globalAlpha=.45+.42*j/22;
  line(v.x,v.y,w.x,w.y,shot.color,3)
 }
 c.globalAlpha=1
}
function scored(){
 skill++;points++;ui();
 note((shot.slicing?'スライスで一本！':shot.reverse?'逆を突いた！':'抜けた！')+'　下僕に１点',1.05,'#93ffdc');
 burst(shot.goalX,149,gold,22);fx(690,1080,.18,.095,'triangle');fx(910,1440,.33,.07);
 $('hint').textContent=decided()?'勝負あり！':'ラリー続行！';
 $('aim').textContent='★　自力で '+skill+' 本　★'
}
function aimMarks(x){
 // The highlighted portions of the hand show which part will take the ball.
 for(const i of [-1,1]){
  const at=x+i*28;
  path([at-5*i,376,at+5*i,376,at+5*i,385],gold,2);
  line(at-5*i,386,at+5*i,376,gold,2);
  line(at-6,389,at+6,389,gold,2);
 }
 r(x-centerRadius,387,centerRadius*2+1,2,'#a4ffe2');
 if(drill){
  const px=180+target*151;
  const aimDir=target<0?1:-1;
  const onSide=(target-player)*151*aimDir;
  const shade=onSide>=20&&onSide<=36?'#aaffcd':gold;
  const spot=px-aimDir*fullAngle;
  // Small diamond is the suggested centre of the hand, not a second target.
  poly([spot-5,436,spot,431,spot+5,436,spot,441],shade,ink);
  for(const i of [-1,1]){
   const at=px+22*i;
   line(at,370,at,405,'#ffe499',2);
   line(at,370,at-6*i,370,'#ffe499',2);
   line(at,405,at-6*i,405,'#ffe499',2)
  }
 }
}

function start(practice=false){
 cancelCue();preview=false;tailSide=1;
 unlock();if(sound&&audio)for(const id of ['win','lose'])music.voice(id).catch(()=>{});

 drill=practice;skill=mouseWins=footBeat=0;resetAim();heldId=null;

 treat='ready';stockCount=1;mode=drill?'soft':'mix';levelChange();if(drill){speed=1;high=drillHigh;}cards=0;bonk=false;lastCard=-12;
 points=0;nextMouse=drill?0:currentCheck?.id==='ball-mouse'?1:rallyMousePitch();
 mouseOn=nextMouse>0;
 stop=0;rally=record=count=0;catPoints=0;ui();player=goal=velocity=0;kick=punch=0;paused=false;keys.clear();
 $('cover').hidden=$('menu').hidden=true;$('pad').hidden=$('pause').disabled=false;$('game').classList.add('live');
 $('hint').textContent=drill?'ゆるい球で練習！\nミスしても続きます':'手に当てて返そう\n３点先取で勝ち！';
 dots=[];streak=[];serve();checkpoint(true);
}
function plan(first=false){
 if(nextMouse&&count===nextMouse){nextMouse=0;mouseOn=false}
 prior=type;
 if(mode!=='mix')type=mode;
 else if(count<4)type=['soft','direct','power','curve'][count];
 else{
 let pool=['soft','direct','direct','curve','power','power'];
 if(!first&&abs(catX-oldCat)>97)pool=['direct','soft','direct','curve'];
 if(prior==='power'||prior==='curve')pool=pool.filter(q=>q!==prior);
 type=pool[floor(random()*pool.length)]
 }
 fake=mode==='mix'&&count>=4&&(type==='soft'||type==='power')&&random()<level.fake;
 hook=(catchX>.35?1:catchX<-.35?-1:random()<.5?-1:1);
 let dir=abs(player)>.45?(player>0?-1:1):random()<.5?-1:1;
 target=dir*(.28+random()*.66);
 if(type==='curve')target=-hook*(.55+random()*.4);
 if(type==='power'||type==='direct'){
 let maxDist=type==='power'?1.27:1.39;target=clamp(target,player-maxDist,player+maxDist)
 }
 if(count===0&&type==='soft')target=dir*.42;
 target=drill?(count%2?.30:-.30):target*level.range;
 count++
}
function serve(){
 lastTravel=0;catchX=.26;catX=178;side=1;plan(true);change('set',.72);
 if(count>1)$('hint').textContent='手を左右に動かそう';
 note(drill?'打ち分け練習':count===1?'いくよ！':'続けるよ！',.61);
}
function hold(){
 if(treat==='queued')return tempt();
 if(type==='direct')return launch();
 change('hold',({soft:.74,power:.75+.32*random(),curve:.54})[type]+(fake?.35:0));
 fx(240,80,.1)
}
function launch(){
 let pace=1-min(level.cap,rally*.023);
 let sec={soft:.92,power:.465,direct:.61,curve:.84}[type]*pace;
 // Give the player time to line up a return without slowing the wind-up.
 if(type!=='soft')sec+=level.extraFlight;
 if(level===levels.normal)sec+=type==='power'?.035:type==='curve'?.05:0;
 if(type==='direct'&&count===1)sec=.72;
 if(treat==='shown'){
 sec=1.12;treat='ready';
 $('hint').textContent='手を合わせて返そう！'
 }
 const chance=count===nextMouse;
 handHistory=[];sampleHand();$('aim').textContent='ここで左右に移動';
 if(drill){
  sec=1.28;
  $('hint').textContent=target<0?'手の右端に当てよう！\n球より少し左へ':'手の左端に当てよう！\n球より少し右へ';
 }
 change('in',chance?max(.9,sec):sec);punch=1;
 burst(180+catchX*75,155,colors[type],type==='soft'?6:19);
 if(type==='power'){fx(165,38,.26,.17,'triangle');fx(1100,100,.14)}
 else if(type==='curve')fx(730,190,.32,.08,'triangle');
 else fx(type==='soft'?530:810,160,.13,.09);
 if(chance){
  note('ネズミだ！',.7,gold);
  $('hint').textContent='ネズミに夢中！\n返せば下僕に１点';
 }else if(drill)note(target<0?'右をねらう　↗':'↖　左をねらう',.78,gold);
 else note(names[type]+(type==='power'?'！':''),.39,colors[type])
}
// A small reach at the fingertips. Keep the slide and shot angle under player control.
function handReach(edge){
 return Math.sign(edge)*level.reach*ease((abs(edge)-fullAngle)/12)
}
function strike(){
 const gap=target-player,edge=gap*151;
 const contactGap=edge-handReach(edge);
 if(contactGap>37||contactGap< -39){
 catPoints++;
 ui();change('miss',.23);fx(220,56,.32,.12,'triangle');
 $('hint').textContent=decided()?'勝負あり！':'惜しい！';
 note('取り逃し　猫に１点',.94,'#ffda80');
 return
 }
 stop=.046;kick=1;rally++;record=max(record,rally);high=max(high,rally);if(drill)drillHigh=high;else (owner.diary.receiveBest??=[0,0,0])[a.speed]=high;ui();
 burst(180+target*151,393,gold,15);fx(410+rally%10*24,950,.12,.105,'triangle');fx(155,40,.09,.12);
 const milestone=rally%rewardEvery===0,earned=milestone&&stockCount<treatCap;
 if(earned)stockCount++;
 if(milestone)note(rally+' ラリー！'+(earned?'　にゃーる＋１':''),.8,gold);
 fromX=target;oldCat=catX;oldSide=side;
 if(count===nextMouse){
  // The cat leaves the ball's path. No body hit or yellow card on this return.
  bonk=false;footBeat=0;change('winner',.52+returnTime);
  $('hint').textContent=earned?'にゃーるを１本獲得！':'すきあり！';
  return
 }
 attack(gap,earned,milestone);
}
function scoreWinner(){
 mouseWins++;points++;ui();note('一本！　下僕に１点',1.02,'#93ffdc');
 burst(180+Math.sign(fromX)*84,145,gold,22);
 fx(660,990,.17,.09,'triangle');
 $('hint').textContent=decided()?'勝負あり！':'ラリー続行！';
}
function protest(){
 bonk=false;announced=false;lastCard=count;streak=[];note('');
 change('hiss',2.05);fx(200,74,.14,.09);
 burst(impactX,134,'#ffe998',7);
 $('hiss').style.left=clamp(catX/3.6-16,4,63)+'%';
 if(!preview)$('hint').textContent=petName+'に当たった！'
}
function react(){
 if(prevT<.21&&t>=.21){$('hiss').hidden=false;hissSound()}
 if(t>=.66&&!announced){
 announced=true;cards++;catPoints++;ui();$('call').hidden=false;
 fx(720,1020,.19,.075,'triangle');
 if(!preview)$('hint').textContent=decided()?'勝負あり！':'ラリー続行！'
 }
 if(t>=1.5)$('hiss').hidden=true;
 if(t>=1.78)$('call').hidden=true
}
function demo(){
 cancelCue();unlock();preview=true;cards=catPoints=points=0;$('guide').hidden=true;
 shot={goalX:180,duration:.66,reaction:.12,travel:0,bend:0,color:colors.back};
 ui();$('menu').hidden=true;$('preview').hidden=false;
 oldCat=catX=180;oldSide=side=1;player=goal=velocity=0;
 type='soft';fromX=0;impactX=180;catchX=22/75;
 change('back',.66);bonk=true;kick=1;stop=.046;
 burst(180,393,gold);fx(430,920,.13,.085,'triangle')
}
$('show').onclick=()=>{$('rules').close();demo()};
$('help').onclick=()=>{
 if(preview||closing)return;
 freeze();
 $('demos').hidden=stage!=='ready';
 $('rules').showModal()
};
$('rules').onclose=()=>{if(finalCue?.button)cancelCue()};
$('leave').onclick=reset;
// Use real time for the result, independently of the level and the ball clock.
const retryDelayMs=rematchDelaySeconds*1000,fadeMs=260;
let resultSince=null,closing=null,resultTailTime=0,resultPride=0;
function leaveResult(action){
 if(closing)return;
 if(stage!=='end'){action();return}
 const cover=$('cover');
 closing={at:performance.now(),opacity:Number(cover.style.opacity),player,action};
 $('game').inert=true;
}
function retry(){
 if(paused)return resume();
 if(stage!=='end'||$('again').disabled)return;
 leaveResult(()=>start(drill))
}
function paintResult(dt){
 const cover=$('cover'),now=performance.now();
 // Reuse the five taps without advancing play, replaying sounds or saving.
 if(points>catPoints){
  const prev=resultTailTime;
  resultTailTime=(prev+dt)%(tailRestAt+.85);
  if(!closing&&(prev<tailRestAt||resultTailTime<tailRestAt))frame()
 }
 if(closing){
  const fade=ease((now-closing.at)/fadeMs);
  cover.style.opacity=closing.opacity*(1-fade);
  player=mix(closing.player,0,fade);
  frame(fade);
  if(fade<1)return;
  const {action}=closing;
  closing=null;resultSince=null;$('game').inert=false;
  cover.hidden=true;cover.inert=false;action();
 }else if($('again').disabled){
  // Start the clock on the first result frame, after the last court render.
  resultSince??=now;
  const elapsed=now-resultSince;
  if(catPoints>points&&resultPride<1){
   resultPride=ease(elapsed/420);
   frame()
  }
  cover.style.opacity=ease(elapsed/fadeMs);
  if(elapsed>=fadeMs)cover.inert=false;
  if(elapsed>=retryDelayMs){resultSince=null;$('again').disabled=false}
 }
}
function panel(end,restored=false){
 treatUI();heldId=null;keys.clear();goal=player;velocity=0;
 $('cover').hidden=false;$('pause').disabled=true;$('game').classList.remove('live');
 const diff=points-catPoints;
 $('heading').textContent=end?(diff>0?'下僕の勝ち！':diff<0?petName+'の勝ち！':'引き分け！'):'ひと休み';
 $('heading').style.color=end&&diff<0?'#ffa69a':'#ffdd85';
 if(end&&!restored)fanfare(diff>0?'win':diff<0?'lose':null);
 const score=$('resultScore');
 score.replaceChildren();
 if(!drill){
  for(const [tag,value] of [['span','下僕'],['b',points],['span','対'],['b',catPoints],['span',petName]]){
   const el=document.createElement(tag);el.textContent=value;score.append(el)
  }
 }
 $('detail').textContent=drill?'練習　'+rally+' ラリー\n自力で '+skill+' 本':
  '下僕　自力 '+skill+' 本・ネズミ '+mouseWins+' 本\n猫　取り逃させた球 '+(catPoints-cards)+' 本・シャー '+cards+' 回\n'+
  (end?'最長 '+record+' ラリー　ベスト '+high:'現在 '+rally+' ラリー');
 const waitForRetry=end&&!restored;
 resultSince=null;resultTailTime=0;
 resultPride=end&&restored&&catPoints>points?1:0;
 $('cover').style.opacity=waitForRetry?0:1;
 $('cover').inert=waitForRetry;
 $('again').disabled=waitForRetry;
 $('again').textContent=end?'もう一度':'再開';
 const returnToRoom=end&&!standalone;
 $('home').hidden=returnToRoom;
 $('back').textContent=returnToRoom?'部屋に戻る':end?'難易度へ':'切り上げる';
 $('back').onclick=()=>leaveResult(returnToRoom?leaveCourt:reset);
 $('hint').textContent=end?'もう一度、同じ速さで\n勝負できるよ！':'左右に動かして\nボールを打ち返そう';
 note('')
}
function freeze(){
 if(preview||stage==='ready'||stage==='end'||paused)return;
 savedHint=$('hint').textContent;paused=true;music.stop();panel(false);checkpoint(true);
}
function resume(){
 if(!paused)return;
 unlock();paused=false;$('cover').hidden=true;$('pause').disabled=false;$('game').classList.add('live');
 handHistory=[];treatUI();$('hint').textContent=savedHint;last=performance.now()
}
$('again').onclick=retry;
$('start').onclick=()=>start();$('practice').onclick=()=>start(true);$('pause').onclick=freeze;
function reset(){
 cancelCue();$('game').classList.remove('live');$('preview').hidden=$('demoPanel').hidden=true;tailSide=1;footBeat=0;lastTravel=0;
 music.stop(false);preview=false;bonk=false;cards=points=0;treat='ready';stockCount=1;
 $('hiss').hidden=$('call').hidden=true; $('guide').hidden=false;drill=false;
 paused=false;stop=0;change('ready');$('menu').hidden=false;$('cover').hidden=$('pad').hidden=true;
 rally=0;catPoints=0;ui();note('');player=goal=kick=punch=0;levelChange();catX=178;side=1;catchX=.26;streak=[];dots=[];checkpoint(true);
};
const active=()=>stage!=='ready'&&stage!=='end'&&!paused;
function move(e){let b=cv.getBoundingClientRect();goal=clamp(((e.clientX-b.left)/b.width-.5)*360/151,-1,1)}
const game=$('game');
game.addEventListener('pointerdown',e=>{
 if(preview||!active()||heldId!==null||e.target.closest('header,button,select'))return;
 heldId=e.pointerId;game.setPointerCapture(heldId);move(e)
});
game.addEventListener('pointermove',e=>{if(!preview&&active()&&(heldId===e.pointerId||e.pointerType==='mouse'&&heldId===null&&!e.target.closest('header,button')))move(e)});
game.addEventListener('lostpointercapture',e=>{if(e.pointerId===heldId)heldId=null});
game.oncontextmenu=e=>e.preventDefault();
function keyDown(e){
 if(popup.open||$('rules').open||preview||closing)return;
 if(stage==='end'&&$('again').disabled&&e.code==='Space'){e.preventDefault();return}
 const tag=e.composedPath()[0].tagName;
 if(tag==='SELECT'||tag==='BUTTON'&&e.code==='Space'&&!active())return;
 if(e.code==='KeyC'&&!e.repeat)useTreat();
 if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){keys.add(e.code);e.preventDefault()}
 if((e.code==='Space'||e.code==='Escape')&&!e.repeat){e.preventDefault();if(paused)resume();else if(active())freeze();else if(e.code==='Space'){if(stage==='end')retry();else start()}}
}
function keyUp(e){keys.delete(e.code)}
function advance(dt){
 if(stop>0){stop-=dt;return}
 time+=dt;t+=dt;
 if(notice>0&&(notice-=dt)<=0)$('toast').hidden=true;
 if(active()){
 let dir=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
 if(!preview&&dir)goal=clamp(player+dir*dt*4.7,-1,1);
 let delta=clamp(goal-player,-dt*8,dt*8);
 velocity=mix(velocity,delta/dt,1-Math.exp(-dt*18));player+=delta;
 kick=max(0,kick-dt*6);punch=max(0,punch-dt*5.4);
 if(stage==='hold'&&type==='soft'){
 let offset=treat==='shown'?.24:fake?.35:0;
 for(let i of [.327,.698])if(prevT<offset+i&&t>=offset+i)fx(375,245,.08,.05)
 }
 tickMood(dt);
 if(stage==='in')sampleHand();
 if(stage==='pass'&&prevT<shot.duration&&t>=shot.duration)scored();
 if(stage==='hiss')react();
 if(stage==='winner'&&prevT<.52&&t>=.52)scoreWinner();
 prevT=t;
 // Finish the scoring animation before the result and its jingle.
 if(t>=dur&&decided()&&!preview&&stage!=='miss'){
  change('end');music.stop(false);checkpoint(true);panel(true)
 }else if(t>=dur)switch(stage){
 case 'back':if(bonk)protest();else hold();break;
 case 'set':hold();break;
 case 'pass':case 'winner':if(preview){reset();break}serve();break;
 case 'hiss':
 if(preview){reset();break}
 $('hint').textContent='ラリー続行！\n手を左右に動かそう';
 change('set',.58);note('続けるよ！',.46);break;
 case 'hold':launch();break;
 case 'in':strike();break;
 case 'miss':change('wait',.82);break;
 case 'wait':rally=0;ui();serve();break;
 }
 }
 for(let d of dots){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=350*dt;d.life-=dt}
 dots=dots.filter(d=>d.life>0);
 for(let b of streak)b.life-=dt;streak=streak.filter(b=>b.life>0);
}
// The race and the court use the same mouse on separate canvases.
function scurry(x,dir,step){
 const y=193+round(sin(step)*2);
 oval(x,208,21,4,'#165861');
 c.save();c.translate(round(x),y);c.scale(-dir,1);
 c.imageSmoothingEnabled=false;
 for(let i of [-1,1]){
  const foot=i*(10+round(4*cos(step)));
  oval(foot,12,5,3,ink);oval(foot,12,3,1,'#ffafae');
  line(24,4*i,32+round(4*sin(step*i)),4*i,'#96e5d9',2);
 }
 const main=g;
 try{g=c;drawRaceMouse(0,0)}finally{g=main;c.restore()}
}
function frame(fade=0){
 c.drawImage(bg,0,0);
 let u=clamp(t/dur),pos=catX,s=side;
 const passing=stage==='pass',returning=stage==='back'||passing;
 let moveU=0,flyU=0,after=0;
 if(returning){
  flyU=clamp(t/shot.duration);after=max(0,t-shot.duration);
  moveU=clamp((t-shot.reaction)/(shot.duration-shot.reaction));
  // Short reaction, push off, reach and land. The cat cannot cross the court instantly.
  const p=moveU<.12?moveU**2/.24:moveU-.06;
  pos=mix(oldCat,catX,p/.94);
  s=t<shot.reaction?oldSide:side;

 }
 let m={x:s*22,y:148,curl:0,focus:0,lift:0,kick:punch,look:player*.65},x=180+catchX*75,y=156,base=168,size=10,spin=0;
 let flying=['in','miss'].includes(stage);
 if(stage==='ready'||stage==='set'){
 m.y=144+sin(time*3);m.curl=.26;m.look=.3*sin(time*2);
 if(stage==='set'&&type==='direct'){m.lift=sin(u*PI);m.x=s*(22+18*m.lift);m.y-=30*m.lift;m.curl=.7*m.lift;m.look=target}
 }else if(stage==='hold'){
 let h=t-(treat==='shown'?.24:fake?.35:0);
 let lift=0;
 if(h<0&&treat==='shown'){m.y=144;m.curl=.2}
 else if(h<0)lift=sin(PI*t/.35)*.85;
 else if(type==='soft'){
 let q=clamp(h/.74),curl=sin(PI*2*q)**2;
 m.curl=curl;m.x=s*(21+curl*5);m.y=144-14*curl;
 let tip=ease((q-.35)/.14)*(1-ease((q-.49)/.26));
 x+=s*7*tip;y+=6*tip;spin=tip*s;
 m.x+=s*7*tip;m.y+=7*tip;

 m.look=s*.35;
 }else lift=ease((h-.088)/.25)*(1-ease((t-dur+.115)/.115));
 if(lift>0){
 m.lift=lift;m.focus=lift;m.x=s*(22+22*lift);m.y=144-42*lift;m.curl=.84*lift;
 m.look=(type==='curve'?hook:Math.sign(target))*lift;
 m.x-=target*8*lift;
 for(let i=0;i<7;i++){let a=i*PI*2/7+time*5,v=14+((time*35+i*7)%16);
 sparkle(pos+m.x+cos(a)*v,m.y+sin(a)*v,round(lift*2),i%2?gold:cream)}
 }
 }else if(stage==='hiss'){
 let bounce=clamp(t/.54),up=ease((t-.41)/.25)*(1-ease((t-1.6)/.34));
 m.angry=t>=.21&&t<1.7;m.card=up;
 m.focus=m.angry?.66:0;m.look=0;m.curl=up*.86;m.lift=up;
 m.x=s*(22+34*up);m.y=148-49*up;
 pos+=sin(t*89)*max(0,1-t/.39)*4;
 x=mix(impactX,catX+s*22,ease(bounce));y=mix(134,156,bounce)-sin(PI*bounce)*10;
 spin=bounce*4;
 }else if(stage==='back'&&bonk){
 m.look=0;m.curl=.24;m.x=s*(22+7*u);m.y=148-9*u;
 }else if(passing){
 const reach=sin(PI*clamp((moveU-.46+after*1.35)/1.04));
 m.lift=reach;m.curl=.74*reach;m.x=s*(22+reach*15);m.y=148-reach*12;
 m.look=side*(1-ease((after-.48)/.45));
 }else if(stage==='back'){
 m.look=type==='direct'&&u>.48?target:clamp((fromX-catchX)*.6+side*.28,-1,1);
 let lift=type==='direct'?sin(PI*clamp((u-.22)/.78)):0;
 m.lift=lift;m.x=s*(22+lift*15)-target*lift*10;m.y=148-lift*29;m.curl=lift*.55;
 }else if(stage==='in'){
 m.x=s*(22-(type==='curve'?17:5)*sin(punch*PI));m.y=148+punch*8+sin(punch*PI)*6;m.look=target*.9;m.curl=.17*punch
 }
 if(flying){
 let f=stage==='miss'?1+u*.32:u;
 let z=f/(1.54-.54*f),nx;
 if(type==='curve'){
 // Side spin first pulls wide, then breaks back across the rug.
 let bend=ease((f-.39)/.61);
 nx=f<.39?mix(catchX,.83*hook,1-(1-f/.39)**2):mix(.83*hook,target,bend)
 }else nx=mix(catchX,target,z);
 x=180+nx*(75+76*z);
 base=168+243*z;size=10+8*z;
 let height=({soft:34,direct:11,power:5,curve:18})[type];
 let fly=stage==='in'&&type==='soft'?abs(sin(f*PI*1.62))*(1-f*.72):sin(PI*clamp(f));
 y=base-size-2-height*fly;spin=f*8*(type==='curve'?hook*1.9:-1);
 }
 if(returning){
  ({x,y,size,base}=returnPoint(flyU));flying=true;
  spin=flyU*(shot.slicing?16*shot.dir:8);
  if(after>0){
   const beyond=clamp(after/.54);
   x+=side*139*beyond;base-=41*beyond;size-=3*beyond;
   y=base-size-2-12*abs(sin(PI*2*beyond))*(1-beyond);spin+=side*beyond*8;
  }
  if(after<.1)drawReturn(flyU)
 }
 // Follow the mouse across the rug, then hop back for the next serve.
 const winner=stage==='winner';
 const chasing=count===nextMouse&&['in','miss','wait','winner'].includes(stage);
 let mouseX,dir;
 if(chasing){
  dir=target<0?1:-1;
  const elapsed=stage==='in'?(u-1)*.75:stage==='wait'?t+.23:t;
  mouseX=180+dir*218*elapsed/.75;
  const run=ease((elapsed+.22)/.69),back=winner?0:ease((elapsed-.65)/.39);
  pos=mix(mix(catX,180+dir*74,run),178,back);
  m.look=clamp((mouseX-pos)/49,-1,1)*(1-back);
  m.tempted=false;
  if(stage!=='in'||u>.48){
   s=dir;m.x=s*22;m.y=147-10*abs(sin(elapsed*16))*(1-back);m.curl=.28
  }
  if(winner){
   const f=clamp(t/.52),past=clamp((t-.52)/.45);
   x=mix(180+151*fromX,180-dir*84,f)-dir*124*past;
   base=mix(411,158,1-(1-f)**1.4)-33*past;
   size=18-8*f-3*past;
   y=base-size-2-31*sin(PI*f)-10*abs(sin(2*PI*past))*(1-past);
   spin=-t*17;flying=t<.97
  }
 }
 if(stage==='wait'&&!chasing)pos=mix(catX,178,ease(u));
 if(stage==='end'){
  pos=178;
  if(points>catPoints){m.resultTail=resultTailTime;m.fade=fade}
  if(catPoints>points)m.pride=resultPride*(1-fade);
 }
 const mood=afterScore();
 if(mood>=0){
  m.paw=s;
  if(winner){
   m.tempted=false;
   m.y=mix(m.y,148,ease(mood/.25));
   m.look=dir*(1-ease((mood-.12)/.2))
  }
  pos=sulk(m,mood,pos,s)
 }
 if(treat==='shown'){m.look=-.65;m.tempted=true}
 c.save();
 if(returning&&abs(shot.travel)>30){
  const leap=sin(PI*moveU);
  c.translate(0,-round(leap*9));
  if(leap>.3)for(let k of [0,1])line(pos-side*46,144+k*5,pos-side*(55+6*k),146+k*5,'#fff4bf',2);
 }
 cat(pos,s,m);c.restore();
 if(chasing&&mouseX>-32&&mouseX<392)scurry(mouseX,dir,mouseX*.14);
 if(treat==='shown')offer(u,pos);
 if(!['wait','end'].includes(stage)&&(!winner||t<.97)&&(!passing||after<.54)){
 oval(x,base,round(size*1.13),round(size*.32),'#135969');
 if(flying&&time-sparkTime>.013&&stop<=0){
 streak.push({x,y,size,col:returning?shot.color:winner?colors.back:colors[type],life:.165});sparkTime=time
 }
 for(let [i,b] of streak.entries()){
 let f=b.life/.165,N=streak[i+1]||{x,y};c.globalAlpha=.68*f;
 if(flying&&Math.hypot(N.x-b.x,N.y-b.y)<90) {
 let dx=N.x-b.x,dy=N.y-b.y,k=b.size*f/(Math.hypot(dx,dy)||1)*.78;
 poly([b.x-dy*k,b.y+dx*k,N.x-dy*k,N.y+dx*k,N.x+dy*k,N.y-dx*k,b.x+dy*k,b.y-dx*k],b.col)
 }
 oval(b.x,b.y,b.size*f*.78,b.size*f*.78,b.col);c.globalAlpha=1;
 }
 if(stage==='in'&&(type==='power'||type==='curve')){
 let col=colors[type];
 for(let i=0;i<4;i++){
 let a=PI*.5*i+time*12;
 sparkle(x+cos(a)*(size+5),y+sin(a)*(size+5),2,col)
 }
 if(type==='power')for(let i of [-1,1])line(x+i*(size+3),y-6,x+i*(size+2)-target*10,y-size*2.3,light,2)
 }
 yarn(x,y,size,spin);
 }
 ball={x,y,size};
 const reach=stage==='in'?handReach((target-player)*151)*ease((t-dur+.12)/.12):
  kick>0?handReach((fromX-player)*151)*kick:0;
 const handX=180+151*player+reach;
 if(stage==='in')aimMarks(handX);
 hand(handX,sin(kick*PI));
 if(stop>0){
 let xx=180+151*fromX;
 for(let i of [-1,1]){
 line(xx+i*20,384,xx+i*30,378,gold,3);
 line(xx+i*23,392,xx+i*35,391,cream,3)
 }
 }
 for(let d of dots)sparkle(d.x,d.y,round(3*clamp(d.life*4)),d.color);
 $('cursor').style.left=(46.5+player*42)+'%';
}
let last=performance.now();
function paint(now){
 let dt=clamp((now-last)/1000,0,.055);last=now;
 if($('rules').open)return;
 if(stage==='end'){paintResult(dt);return}
 if(!paused&&dt>0){
 if(stage!=='ready'&&!preview){
  tick(owner,dt);
  if(!standalone&&typeof homeShift==='function'&&homeShift(owner)){
   const label=workLunch(owner)?'昼休み':homeLabel(owner).replace('サボり中　','サボり ');
   if($('rule').textContent!==label)$('rule').textContent=label;
  }
 }
 let rem=dt*(stage==='ready'||stage==='hiss'||preview||afterScore()>=0?1:speed);
 while(stage!=='end'&&rem>.000001){let n=min(rem,1/120);advance(n);rem-=n}
 frame()
 }
 if(!preview&&!paused&&stage!=='ready'&&stage!=='end'){
  checkpoint(false);syncMusic()
 }
}

// Save the current flight, with the selected target and feint. Touch IDs,
// streaks and held keys stay on this device. A restored rally starts paused.
function checkpoint(force){
 if(preview||owner.match!==a)return;
 const prev=a.receive;
 if(stage==='ready'){
  a.receive={stage};a.phase='ready'
 }else{
  a.receive={stage,t,dur,mode,rally,record,count,cards,player,fromX,target,catchX,catX,oldCat,
   side,oldSide,type,fake,hook,bonk,lastCard,impactX,announced,stockCount,treat,points,nextMouse,
   catPoints,drill,drillHigh,skill,mouseWins,mouseOn,lastTravel,tailSide,footBeat,
   shot:stage==='back'||stage==='pass'?shot:null};
  if(stage==='end')receiveResult(owner);
  else a.phase='rally';
  trackGames(owner)
 }
 if(force||prev.catPoints!==catPoints||prev.rally!==rally||prev.cards!==cards||prev.points!==points||prev.stockCount!==stockCount)save()
}
function leaveCourt(){
 if(active()&&!preview){freeze();return}
 exitMatch(owner);trackGames(owner);
 dayReadyAt=performance.now()+420;
 save();lastPanel='';hud();syncMusic()
}
$('home').onclick=()=>leaveResult(leaveCourt);
levelChange();
if(a.receive.stage!=='ready'){
 ({stage,t,dur,mode,rally,record,count,cards,player,fromX,target,catchX,catX,oldCat,
  side,oldSide,type,fake,hook,bonk,lastCard,impactX,announced,stockCount,treat}=a.receive);
 const b=a.receive;
 points=b.points??0;nextMouse=b.nextMouse??0;mouseOn=nextMouse>0;
 if(b.catPoints!==undefined){
  ({catPoints,drill,drillHigh,skill,mouseWins,mouseOn,lastTravel,tailSide,footBeat,shot}=b);
 }else{
  // Old results keep their recorded scores. Resume unfinished games at most at match point.
  if(stage!=='end'){
   cards=min(cards,receiveGoal-1);points=min(points,receiveGoal-1)
  }
  catPoints=cards;mouseWins=points;
  if(stage==='back')shot={goalX:bonk?impactX:180+75*catchX,travel:catX-oldCat,
   duration:dur,reaction:0,bend:0,color:colors.back,slicing:false,dir:0};
  if(stage==='winner')dur=.52+returnTime;
 }
 $('guide').hidden=true;
 if(drill){speed=1;high=drillHigh}
 goal=player;prevT=t;
 $('pad').hidden=false;$('menu').hidden=true;
 if(stage==='hiss'){
  $('hiss').style.left=clamp(catX/3.6-16,4,63)+'%';
  $('hiss').hidden=t<.21||t>=1.5;$('call').hidden=!announced||t>=1.78
 }
 if(stage==='end')panel(true,true);
 else{
  paused=true;
  savedHint=decided()?'勝負あり！':stage==='in'&&count===nextMouse?'ネズミに夢中！\n返せば下僕に１点':'手に当てて返そう';
  panel(false)
 }
}
ui();frame();
window.addEventListener('keydown',keyDown);
window.addEventListener('keyup',keyUp);
window.addEventListener('blur',freeze);
return {match:a,paint,freeze,get paused(){return paused},dispose(){
 window.removeEventListener('keydown',keyDown);
 window.removeEventListener('keyup',keyUp);
 window.removeEventListener('blur',freeze);
 document.removeEventListener('visibilitychange',hideCue);cancelCue();
 host.remove();home.inert=false
}};
}
