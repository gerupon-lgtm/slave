// Adapted from our 0.9.1 dojo. Only the arena is shared. The room supplies
// the cat, player, score, actions, menus, audio and persistence.
function drawMatch(s){
 const a=s.match,catName=s.name,room=home,demo=false,scene=a.phase==='ready'?'menu':a.phase;
 const {me:L,cat:R,kind,t:elapsed,miss,early,open:progress}=a;
 const clock=s.catTime,deadline=matchTime(a),normalReturn=1.42,hopTime=.58,idleLimit=10,resultDuration=3.45;
 const returnTime=()=>matchCool(a),showingResult=()=>matchLocked(a);
 const cap=x=>clamp(x,0,1),mix=(a,b,u)=>a+(b-a)*cap(u),ease=x=>1-(1-cap(x))**2;
 const blue='#78e6d7',navy='#302847',red='#ff8878';
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function box(x,y,w,h,c,b=4){rect(x+b,y,w-2*b,h,c);rect(x,y+b,w,h-2*b,c);rect(x+2,y+2,w-4,h-4,c)}
function label(v,x,y,size,color=cream,align='center',weight=800,maxWidth=336){
 g.fillStyle=color;g.font=weight+' '+size+'px "Noto Sans CJK JP","Hiragino Sans","Yu Gothic",sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillText(v,x,y,maxWidth)
}
function pic(rows,x,y,p,c){
 rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!==' '&&r[i]!=='.')rect(x+i*p,y+j*p,p,p,c)})
}
const toe=['..##.##..','..##.##..','##.....##','##.###.##','..#####..','.#######.','.#######.','..##.##..'];
const bend=['     ####      ','   ##    ##    ','  #        #   ',' #          #  ',' #          #  ','#         #  # ','#          # # ','            ## ','         ##### '];
function paw(x,y,p,c){pic(toe,x-4.5*p,y-4*p,p,c)}
function sprite(idx,n,x,y,left,j=0){
 x=Math.round(x);y=Math.round(y);
 g.save();g.fillStyle='#173b4e80';g.beginPath();g.ellipse(x,y,44-j*.28,6,0,0,Math.PI*2);g.fill();
 g.translate(x,y-Math.round(j));g.scale(left?1:-1,1);
 g.drawImage(sheet,n%8*152,(idx*4+(n>>3))*136,152,136,-77,-127,152,136);g.restore()
}
function bubble(t,x,y,c=cream,big=false){
 let w=Math.min(t.length*(big?19:14)+25,Math.min(x,360-x)*2-12);
 x=Math.round(x);y=Math.round(y);
 box(x-w/2-2,y-16,w+4,32,ink);box(x-w/2,y-14,w,28,c);
 rect(x-4,y+14,8,4,ink);rect(x-2,y+18,4,3,ink);
 rect(x-3,y+12,6,4,c);label(t,x,y-1,big?18:14,ink,'center',800,w-14)
}
function sparkle(x,y,col,p=2){pic(['  #  ','  #  ','#####','  #  ','  #  '],Math.round(x)-2*p,Math.round(y)-2*p,p,col)}

function heart(x,y,k=2,c=red){pic([' ##  ## ','########','########',' ###### ','  ####  ','   ##   '],Math.round(x)-4*k,Math.round(y)-3*k,k,c)}
function arcPaw(t){return t<.17?21:t<.37?25:t<.56?24:t<.76?23:22}
function retract(t){return t<.31?22:t<.53?23:t<.76?24:25}
function hand(x,y,p){
 const f=Math.round(cap(p)*8);g.save();
 g.fillStyle='#14394d62';g.beginPath();g.ellipse(Math.round(x+84),351,65,6,0,0,Math.PI*2);g.fill();
 g.drawImage(hands,f%3*180,Math.floor(f/3)*128,180,128,Math.round(x),Math.round(y),180,128);g.restore()
}
function mouth(x,y,open){
 x=Math.round(x);y=Math.round(y);
 if(open){
  box(x-8,y-2,17,12,ink,3);box(x-5,y+3,11,5,'#e77476',2);rect(x-5,y-1,2,4,cream);rect(x+4,y-1,2,4,cream)
 }else{
  rect(x-8,y,16,3,ink);rect(x-5,y+3,10,2,ink);rect(x-4,y+3,8,1,'#ff9a8c')
 }
}
function leavingStage(t){
 // A blink, a turn and a walk out to the right. The player's hand withdraws.
 const stride=Math.max(0,t-.38);
 const travel=151*(stride-.12*(1-Math.exp(-stride/.12)));
 const step=travel/58;
 const x=247+travel;
 const frame=stride>0?8+Math.floor(step*8)%8:30;
 hand(-47-150*ease(cap((t-.35)/.92)),262,0);
 if(x<441)sprite(0,frame,x,347-Math.min(13,Math.round(travel*.065)),t<.31,2*Math.abs(Math.sin(2*Math.PI*step)));
 if(t<.74)bubble('ぷいっ',247,202,cream);
}
function arena(){
 g.drawImage(room,0,116);
 rect(0,116,360,3,'#45213866');
 if(scene==='leave'){leavingStage(elapsed);return}
 // Finish the recoil and the grumpy hop before the next exchange.
 const f=scene==='point',t=f&&miss?elapsed*normalReturn/returnTime():elapsed;
 const jump=scene==='hop',ready=scene==='stalk',menu=scene==='menu',end=scene==='end',pounce=scene==='pounce',bite=kind==='bite';
 let z=247,y=347,n=Math.floor(clock*3)%8,j=0,d=progress,u=0,hx=0,hy=249+Math.round(2*Math.sin(clock*4)),touch=false,closed=false;
 if(menu){d=.5-.5*Math.cos(3.4*clock);z=250}
 const sulk=end&&L===3,turned=sulk&&t>.96;
 if(end){
  d=0;z=249;n=30;
  if(sulk){
   const step=cap((t-.96)/.66);
   z+=42*ease(step);
   n=step>0&&step<1?8+Math.floor(step*8):0;
   j=step>0&&step<1?5*Math.abs(Math.sin(step*Math.PI*2)):0;
   hx-=28*ease(t/.45);
  }
 }
 if(ready){z=247-8*ease(t/.4);n=t<.23?2:16+Math.round(1.5+1.5*Math.sin(14*t))}
 if(scene==='warn'){z=239;n=20+Math.round(.5+.5*Math.sin(30*t))}
 if(scene==='fake'){u=cap(t/.39);z=239+21*Math.sin(Math.PI*u);j=7*Math.sin(Math.PI*u);n=8+Math.round(7*u)}
 if(jump){u=cap(t/hopTime);j=35*Math.sin(Math.PI*u);z=239+50*Math.sin(Math.PI*u)+8*u;n=8+Math.round(7*u)}
 if(pounce||f&&!early){
  u=pounce?.12+.88*cap(t/deadline):1;
  let back=f?ease((t-.65)/.56):0;
  z=mix(mix(239,bite?176:209,u),247,back);
  if(pounce)j=23*Math.sin(Math.PI*u);
  if(bite){
   n=pounce?19:30;
   if(f&&t>.64)n=2;
   touch=!miss&&f&&t<.60;
   closed=f&&t<.52;
   hy=mix(249,271,u*(1-back));
   if(f&&!miss&&t<.54){let twitch=2*Math.sin(24*t);z+=twitch;hx+=twitch}
  }else{
   n=pounce?arcPaw(u):retract(t/.31);
   if(f&&kind==='double'&&t>.13&&t<.56)n=t<.28?arcPaw((t-.13)/.15):retract((t-.28)/.28);
   if(f&&t>(kind==='double'?.55:.31))n=miss?20:30;
   if(f&&!miss)hx=-7*Math.sin(Math.PI*cap(t/.20))-(kind==='double'?6*Math.sin(Math.PI*cap((t-.28)/.19)):0)
  }
  if(f&&t>.65){if(miss){j=24*Math.sin(Math.PI*back);n=8+Math.round(7*back)}else n=30}
 }
 hx-=47*(1-d);hy+=13*(1-d);
 if(touch){
  sprite(0,n,z,y,true,j);
  const mx=z-30,my=y-j-35;
  mouth(mx,my,!closed);hand(hx,hy,d);
  if(closed){
   box(Math.round(mx-1),Math.round(my-4),9,7,'#fff5d6',2); rect(Math.round(mx-6),Math.round(my-3),10,2,ink);
   rect(Math.round(mx-4),Math.round(my-1),2,3,'#ffffff');rect(Math.round(mx-5),Math.round(my+4),8,2,ink)
  }
 }else{
  hand(hx,hy,d);
  if(sulk&&n===0)angryCat(z,y,turned,t);
  else sprite(0,n,z,y,!turned,j);
 }
 let cy=202+Math.round(2*Math.sin(clock*4));
 if(menu){bubble('下僕の手',86,cy,cream);bubble(catName,z,cy,cream)}
 if(scene==='invite')bubble(!demo&&elapsed>=idleLimit-3?'…まだ？':'じーっ…',z,cy);
 if(ready)bubble('……',z,cy);
 if(jump)bubble('ぴょんっ',254,178,blue);
 if(scene==='warn')bubble('……',z-13,cy,cream);
 if(scene==='fake')bubble('ぴくっ',z,cy,cream);
 if(f&&early)bubble('にやり',z,cy,gold);
 if(f&&!early){
  const msg=miss?(t<.48?'スカッ':'むすっ'):bite?'かぷっ':kind==='double'&&t>.24?'ぺしぺしっ':'ぺしっ';
  bubble(msg,201,199,miss?blue:gold,true);
  if(!miss){
   let v=kind==='double'&&t>.27?t-.27:t;
   if(v<.32&&!bite)for(let i=0;i<5;i++){let m=i*6.28/5,r=16+72*v;sparkle(155+r*Math.cos(m),311+r*Math.sin(m),i%2?gold:cream,v>.21?1:2)}
   if(t>.32)heart(93,265-(t-.5)*28,2)
  }else if(t>.72)grump(z,y-j)
 }
 if(end){
  if(!demo&&showingResult())resultToast(L===3,t);
  if(R===3){
   if(demo||!showingResult())bubble(catName+'の勝ち！',180,188,gold,true);
   for(let i=0;i<6;i++)heart(43+52*i,268-(t*33+i*23)%52,1+i%2,i%2?red:'#e84b62')
  }else{
   bubble(t<.96?'むすっ！':t<2.25?'ぷいっ！':'……ふんっ',Math.min(285,z),222,cream);
   grump(z+(turned?6:-5),y-10+Math.round(3*Math.sin(9*t)));
  }
 }
}
function resultToast(won,t){
 const y=139+Math.round(10*(1-ease(t/.17))),accent=won?blue:gold;
 g.save();g.globalAlpha=cap((resultDuration-t)/.26);
 box(43,y+4,274,60,'#211c3488',8);box(43,y,274,60,ink,8);
 box(46,y+3,268,54,accent,6);box(48,y+5,264,50,navy,5);
 paw(76,y+30,2,accent);paw(284,y+30,2,accent);
 label(won?'YOU WIN!':'YOU LOSE!',180,y+30,28,accent);
 g.restore();
}
function angryCat(x,y,turned,t){
 // Keep the paws planted. Pivot the striped tip at the bend in the tail.
 g.save();g.translate(Math.round(x),y);g.scale(turned?-1:1,1);
 g.fillStyle='#173b4e80';g.beginPath();g.ellipse(0,0,44,6,0,0,Math.PI*2);g.fill();
 g.drawImage(sheet,0,0,105,136,-77,-127,105,136);
 g.drawImage(sheet,105,71,47,65,28,-56,47,65);
 g.save();g.translate(44,-56);
 const flick=t%1.35;
 g.rotate(flick<.75?.36*Math.sin(flick*Math.PI*4)*Math.sin(flick*Math.PI/.75):0);
 g.drawImage(sheet,105,0,47,74,-16,-71,47,74);g.restore();
 // Lower the eyelids toward the nose and turn down the corners of the mouth.
 for(const dir of [-1,1]){
  const eye=-31+dir*11;
  for(let k=-6;k<7;k++){
   const edge=-42-Math.round(k*.45);
   rect(eye+dir*k,-49,1,edge+49,'#ef9037');
   rect(eye+dir*k,edge,1,2,ink);
  }
 }
 rect(-40,-36,18,6,'#fff5d6');rect(-35,-36,8,2,ink);
 rect(-38,-34,4,2,ink);rect(-28,-34,4,2,ink);
 g.restore();
}
function grump(x,y){
 const a=Math.round(x-6),b=Math.round(y-78);
 pic(['  #  #  ','  #  #  ','###  ###','        ','###  ###','  #  #  ','  #  #  '],a,b,2,'#f34a4b')
}

 g.save();g.translate(0,-52);arena();g.restore();
 r(0,0,360,65,ink);label('下僕の手',73,16,15,cream);label(catName,287,16,15,cream,'center',800,132);
 for(let i=0;i<3;i++)for(let side=0;side<=1;side++){
  const x=side?327-40*i:33+40*i;
  box(x-18,32,36,25,'#493d5a');paw(x,45,2.2,i<(side?R:L)?(side?blue:red):'#756685');
 }
 label('VS',180,21,20,gold);label('３本先取',180,45,12,cream);
 if(scene==='pounce'&&!miss)bubble('！',205,200,gold,true);
 if(scene==='intro')printLabel(elapsed>=6*matchBeat?'Fight!':'ねこぱんち道場',180,138,27,gold,300,3);
 if(scene==='point'&&!matchFinal(a)){
  box(56,333,248,16,ink);rect(60,337,Math.round(240*cap(elapsed/matchCool(a))),8,blue);
 }
 if(scene==='invite'&&elapsed>=7)printLabel(String(Math.ceil(10-elapsed)),180,98,19,gold,40,2);
}
