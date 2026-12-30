// Adapted from our 0.9.1 dojo. Only the arena is shared. The room supplies
// the cat, player, score, actions, menus, audio and persistence.
function drawMatch(s){
 const a=s.match,catName=s.name,room=home,demo=false,scene=a.phase==='ready'?'menu':a.phase==='reviewDive'?'pounce':a.phase;
 const {me:L,cat:R,kind,t:elapsed,miss,early,open:progress}=a;
 const clock=s.catTime,deadline=matchTime(a),normalReturn=1.42,hopTime=matchHop,idleLimit=10,resultDuration=matchResultDuration(a);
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
 g.drawImage(coatSheet(catStyle),n%8*152,(idx*4+(n>>3))*136,152,136,-77,-127,152,136);g.restore()
}
function bubble(t,x,y,c=cream,big=false){
 let w=Math.min(t.length*(big?19:14)+25,Math.min(x,360-x)*2-12);
 x=Math.round(x);y=Math.round(y);
 noticeBox(x-w/2-2,y-16,w+4,32,c,ink,.79);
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
// All positions use the arena's floor coordinates. Time and the catch gate
// share the very same travel fraction, including on a delayed return.
function ballArena(){
 const t=elapsed,b=a.ball,flight=scene==='returnBall',hit=canCatch(a);
 const caught=scene==='caught'||scene==='checkCatch'||scene==='point'&&miss;
 const lost=scene==='fumble'||scene==='point'&&!miss;
 const serving=scene==='serveBall'||scene==='menu',toss=scene==='toss';
 const returning=flight?cap(t/returnTimeBall(a)):b.contact;
 const from=198,to=61,edge=mix(from,to,catchStart),cx=(edge+to)/2;
 const wind=scene==='aim'?cap(t/a.wait):0;
 if(scene==='walkOff'||scene==='retired'){
  leavingStage(scene==='retired'?3:t);drawYarnBall(205,331,1);return;
 }
 const zone=hit?gold:'#96eee0';
 g.save();g.beginPath();g.arc(cx,326,(edge-to)/2,0,Math.PI*2);
 g.fillStyle=hit?'#ffdc695f':'#83efda21';g.fill();
 g.lineWidth=3;g.strokeStyle=zone;g.stroke();g.restore();
 if(serving)printLabel('ここで捕る',cx,249,15,cream,108,2);
 let x=from,y=326;
 if(serving){x=90;y=288+3*Math.sin(clock*4)}
 // A premature reach must not teleport an airborne ball to the cat.
 if(toss||lost&&b.tossAt!==undefined){
  const u=cap((toss?t:b.tossAt+t+(scene==='point'?.44:0))/tossTime),hop=u<.62?u/.62:(u-.62)/.38;
  x=mix(90,from,u);y=326-38*Math.max(0,1-u/.62)-(u<.62?72:26)*4*hop*(1-hop);
 }else if(flight||caught||lost){
  x=mix(from,to,returning);
  if(b.kind==='drive'){
   const u=cap(returning/catchStart);
   y-=Math.round(34*4*u*(1-u));
  }
  if(lost&&b.contact>0){x-=ease((scene==='point'?1:t)/.43)*155;y+=12}
  if(caught){const u=scene==='point'?1:ease(t/.18);x=mix(x,100,u);y=mix(y,296,u)}
 }
 const reach=caught||lost&&scene==='fumble';
 const extend=serving?1:toss?1-ease(t/.19):reach?ease(t/.1):0;
 hand(mix(-102,-32,extend),251,mix(.2,caught?.4:.95,extend));
 const n=toss?18:scene==='aim'?wind<.24?20:wind<.85?24:23:
  flight?retract(t/.34):scene==='claim'?22:Math.floor(clock*3)%8;
 if(scene==='passBall')wash(247,347,t,false);
 else sprite(0,n,247,347,true);
 if(scene==='claim'){x+=18*ease(t/.2);y=330}
 g.fillStyle='#14293f80';g.beginPath();g.ellipse(x,334,12,4,0,0,Math.PI*2);g.fill();
 drawYarnBall(x,y,(x-90)/14);
 if(scene==='aim')bubble('……',245,202);
 if(scene==='claim')bubble('ぎゅっ。',245,202,gold);
 if(scene==='passBall')bubble('ぺろぺろ',245,202);
 if(hit)bubble('いま！',cx,223,gold,true);
 if(caught)for(let i=0;i<5;i++)sparkle(66+17*i,257-12*Math.sin(i*.8),i%2?gold:cream,1);
}
function arena(){
 g.drawImage(room,0,116);
 rect(0,116,360,3,'#45213866');
 if(scene==='leave'){leavingStage(elapsed);return}
 if(scene==='review'||scene==='verdict'||scene==='objection'||scene==='award'){
  const again=scene==='objection',back=scene==='review'?ease(elapsed/.36):1;
  hand(-47,262,progress);
  if(back<1&&!a.ball&&!a.mole)sprite(0,retract(elapsed/.31),mix(kind==='bite'?176:209,247,back),347,true,16*Math.sin(Math.PI*back));
  else if(scene==='verdict'||scene==='award')sprite(0,30,247,347,true);
  else wash(247,347,again||a.ball||a.mole?elapsed:elapsed-.36,false,1,-1,again);
  if(scene==='award')heart(247,216,2);
  return;
 }
 if(a.ball&&scene!=='end'){ballArena();return}
 // Finish the recoil and the grumpy hop before the next exchange.
 const f=scene==='point',t=f&&miss?elapsed*normalReturn/returnTime():elapsed;
 const jump=scene==='hop',ready=scene==='stalk',menu=scene==='menu',end=scene==='end',pounce=scene==='pounce',bite=kind==='bite';
 let z=247,y=347,n=Math.floor(clock*3)%8,j=0,d=progress,u=0,hx=0,hy=249+Math.round(2*Math.sin(clock*4)),touch=false,closed=false;
 if(menu){d=.5-.5*Math.cos(3.4*clock);z=250}
 const sulk=end&&L===3;
 if(end){
  d=0;z=249;n=30;
  if(sulk)hx-=28*ease(t/.45);
  else if(!a.ball){
   if(L===0)n=16+Math.floor(t*2)%3;
   if(L===2&&t<1.48){
    const beat=(t%.74)/.74;
    j=24*Math.sin(Math.PI*beat);n=8+Math.floor(beat*8);
   }
  }
 }
 if(scene==='intro'&&a.polished&&t<fightCue){
  // Walk in, hold the extended paw for two beats and lower it before Fight.
  const beat=t/matchBeat;
  z=247+74*(1-ease(beat/1.65));
  n=beat<1.65?8+Math.floor(beat*4.8):beat<2?21:beat<2.72?25:beat<3?24:
   beat<4.95?22:beat<5.28?23:beat<5.55?24:beat<5.8?25:2;
  if(beat<1.65)j=5*Math.abs(Math.sin(beat*3.8));
  for(const [at,x,y] of [[3,174,300],[3.42,193,286],[4.02,173,312]]){
   const f=(beat-at)/.82;
   if(f>0&&f<1)sparkle(x,y-5*f,at===3?gold:cream,1+Math.round(Math.sin(Math.PI*f)));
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
  const mx=Math.round(z)-31,my=Math.round(y)-Math.round(j)-34;
  hand(hx-6,hy+4,d);
  matchMouth(mx,my,!closed,box,rect);
 }else{
  hand(hx,hy,d);
  if(sulk)drawSulk(z,y,t);
  else sprite(0,n,z,y,true,j);
 }
 let cy=202+Math.round(2*Math.sin(clock*4));
 if(menu){bubble('下僕の手',86,cy,cream);bubble(catName,z,cy,cream)}
 if(scene==='invite')bubble(!demo&&elapsed>=idleLimit-3?'にゃ？':'じーっ…',z,cy);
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
   const hearts=a.ball?6:L===0?0:L===1?3:9;
   for(let i=0;i<hearts;i++)heart(43+Math.round(260*i/(hearts-1)),260-(t*33+i*23)%52,1+i%2,i%2?red:'#e84b62');
  }
 }
}
function resultToast(won,t){
 const y=139+Math.round(10*(1-ease(t/.17))),accent=won?blue:gold;
 g.save();g.globalAlpha=cap((resultDuration-t)/.26);
 noticeBox(43,y,274,60,navy,accent);
 paw(76,y+30,2,accent);paw(284,y+30,2,accent);
 label(won?'YOU WIN!':'YOU LOSE!',180,y+30,28,accent);
 g.restore();
}
function drawSulk(x,y,t,arcade=false){
 const step=cap((t-.96)/.66),turned=t>.96;
 x+=42*ease(step);
 if(step>0&&step<1)sprite(0,8+Math.floor(step*8),x,y,false,5*Math.abs(Math.sin(step*Math.PI*2)));
 else angryCat(x,y,turned,t);
 // The muzzle is 31 pixels from the sprite pivot and mirrors on the turn.
 const speaker=arcade?x+(turned?31:-31):Math.min(285,x);
 bubble(t<.96?'むすっ！':t<2.25?'ぷいっ！':'……ふんっ',speaker,y-(arcade?108:125),cream);
 grump(x+(turned?6:-5),y-10+Math.round(3*Math.sin(9*t)));
}
function angryCat(x,y,turned,t){
 // Keep the paws planted. Pivot the striped tip at the bend in the tail.
 g.save();g.translate(Math.round(x),y);g.scale(turned?-1:1,1);
 g.fillStyle='#173b4e80';g.beginPath();g.ellipse(0,0,44,6,0,0,Math.PI*2);g.fill();
 g.drawImage(coatSheet(catStyle),0,0,105,136,-77,-127,105,136);
 g.drawImage(coatSheet(catStyle),105,71,47,65,28,-56,47,65);
 g.save();g.translate(44,-56);
 const flick=t%1.35;
 g.rotate(flick<.75?.36*Math.sin(flick*Math.PI*4)*Math.sin(flick*Math.PI/.75):0);
 g.drawImage(coatSheet(catStyle),105,0,47,74,-16,-71,47,74);g.restore();
 angryFace(rect);
 g.restore();
}
function grump(x,y){
 const a=Math.round(x-6),b=Math.round(y-78);
 pic(['  #  #  ','  #  #  ','###  ###','        ','###  ###','  #  #  ','  #  #  '],a,b,2,'#f34a4b')
}

 if(a.mole)return drawMole(s,drawSulk);
 g.save();g.translate(0,-52);arena();g.restore();
 r(0,0,360,65,ink);label('下僕の手',73,16,15,cream);label(catName,287,16,15,cream,'center',800,132);
 for(let i=0;i<3;i++)for(let side=0;side<=1;side++){
  const x=side?327-40*i:33+40*i;
  box(x-18,32,36,25,'#493d5a');paw(x,45,2.2,i<(side?R:L)?(side?blue:red):'#756685');
 }
 label('VS',180,21,20,gold);label(a.ball||a.mole?'３点先取':'３本先取',180,45,12,cream);
 if(scene==='pounce'&&!miss)bubble('！',205,200,gold,true);
 if(scene==='review'&&elapsed>.5)printLabel('審議中……',180,138,25,gold,300,3);
 if(scene==='verdict')printLabel(a.ball?'判定　先に床に触れた':'判定　爪の先が触れた',180,138,21,gold,312,3);
 if(scene==='objection')printLabel(elapsed<1.35?'異議あり！':'お手つき！',180,138,27,elapsed<1.35?gold:red,300,3);
 if(a.ball&&scene==='menu')printLabel('バウンドキャッチボール',180,138,22,gold,328,3);
 if(scene==='intro')printLabel(elapsed>=fightCue?'Fight!':'ねこぱんち道場',180,138,27,gold,300,3);
 if(scene==='invite'&&elapsed>=7)printLabel(String(Math.ceil(10-elapsed)),180,98,19,gold,40,2);
}

// Cardboard arcade. The painted centres and pointer hit areas share moleX.
// Move the shoulders with the face. Contact still uses the scoring clock.
// The mouse's ear starts at y=197. Keep the paw (10 px below its
// centre) clear until the shared contact time, then press down to y=227.
const pawHoverY=182,pawTouchY=190,mouseCenterY=227;
function molePress(t){
 if(t<0)return 0;
 const y=pawTouchY+(mouseCenterY-pawTouchY)*smooth(t,0,.1);
 return (y-pawHoverY)/(mouseCenterY-pawHoverY);
}
function moleTake(t){return smooth(t,.045,.225)}
function moleMotion(a,homeX,race,contact,active){
 const b=a.mole,pin=b.result==='pin';
 const target=moleX[b.target],side=target<180?-1:1;
 const rest={headX:homeX,lean:0,amount:0,extra:0};
 if(!active||b.kind==='face')return rest;
 if(moleCarrying(b)){
  // Keep the exact pose at impact. Transfer the mouse to the mouth before lifting.
  const reach=smooth(contact,0,.36),lift=smooth(contact,.39,.82);
  const travel=smooth(contact,.89,2),hold=1-lift;
  const headX=target-side*25*(1-reach)+(440-target)*travel;
  return {headX,side,target,lean:hold,extra:0,press:molePress(contact),amount:1-smooth(contact,.12,.39),
   drop:hold*(34+56*reach)+3*Math.sin(travel*32),grip:smooth(contact,.26,.38),travel};
 }
 const lure=t=>.4*smooth(t,0,.22)*(1-smooth(t,.38,.56));
 if(pin){
  const hold=smooth(contact,0,.15);
  const amount=(1-(1-hold)*(1-lure(b.at??0)))*(1-smooth(contact,1.22,1.5));
  return moleLean(homeX,target+4*hold,side,amount,17*hold*amount,false);
 }
 // Hold the incoming swing while the winning hand removes the mouse.
 // The cat may still swat the empty hole or follow the hand afterwards.
 const deadline=moleStrike(a),limit=moleLimit(a),won=b.result==='first';
 const elapsed=won?(b.at??0)+Math.max(0,contact-.18)*Math.max(1,limit/.27):
  b.result==='tie'?limit+contact:race;
 const slip=b.fumble&&elapsed<deadline+.28;
 const at=slip?deadline:limit,span=b.fumble&&!slip?.24:Math.min(.32,deadline*.68);
 const swipe=smooth(elapsed,at-span,at);
 const back=slip?smooth(elapsed,at+.05,at+.26):smooth(contact,won?.48:.21,.72);
 const bait=b.kind==='pin'?lure(elapsed):0;
 const follow=won&&b.chase?smooth(contact,.3,.55)*(1-smooth(contact,.55,.92)):0;
 const amount=Math.max(bait,swipe*(1-back),follow);
 // Aim into the gap, including both paws during a double miss.
 const aim=target+(slip?(target>180?-65:65):0);
 const motion=moleLean(homeX,aim,side,amount,38*follow,b.double);
 motion.press=slip?smooth(amount,.86,1):molePress(elapsed-at);
 return motion;
}
function moleLean(homeX,target,side,amount,extra,double){
 const lean=smooth(amount,0,.87);
 const aim=target-(double?0:side*25);
 return {headX:homeX+(aim-homeX)*lean,lean,amount,side,target,extra};
}
function moleArm(m,side,double){
 const press=m.press??1;
 const sx=m.headX+side*25,sy=150+(19+20*press)*m.lean+Math.round(.62*m.extra);
 const x=sx+(m.target+(double?side*14:0)-sx)*m.lean;
 const y=150+(pawHoverY-150+(mouseCenterY-pawHoverY)*press)*m.amount+m.extra;
 const bend=side*(14-6*m.amount);
 return {sx,sy,ex:(sx+x)/2+bend,ey:(sy+y)/2-3,x,y};
}
function drawRaceMouse(x,y,z=1){
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(z,z);
 limb(9,4,23,1,3,'#ff929f');limb(23,1,26,-6,3,'#ff929f');
 oval(0,0,18,13,'#86dce7');oval(-9,-3,13,12,'#b4f2f3');
 oval(-5,-14,8,8,'#ffafae');oval(-5,-14,4,4,'#e26473','#e26473');
 oval(-20,0,4,4,'#fc7471');r(-15,-7,5,6,ink);r(-14,-7,2,2,cream);
 for(let i=0;i<3;i++)r(3+i*4,-7+i*2,3,6,'#4183a9');
 g.restore();
}
function drawMole(s,drawSulk){
 const a=s.match,b=a.mole,t=a.t,m=a.phase,clock=s.catTime;
 const sleeping=b.result==='sleep',ready=m==='ready',watch=m==='watchHoles',live=m==='pop',end=m==='end';
 const court=reviewing(a)||m==='award',returning=m==='faceReturn';
 const contact=m==='moleHit'||m==='review'?t:m==='point'?t+.5:court?2.6:0;
 const hide=returning?t:b.kind==='face'&&contact?contact-1.38:-1;
 const rise=live?smooth(t,0,.13):1;
 const down=hide>=0?smooth(hide,0,.26):court?smooth(contact,.38,.86):smooth(contact,1.47,2.04);
 const decoy=b.result==='decoy',early=b.result==='early'||decoy;
 const jumped=catFalseStartScenes.includes(m);
 const active=!sleeping&&!jumped&&!ready&&!watch&&!end&&!early,target=moleX[b.target];
 const carry=moleCarrying(b)&&!end,faceUp=b.kind==='face'&&active;
 const drift=Math.sin(clock*3);
 const taken=b.result==='first';
 const race=live?t:(b.at??moleLimit(a))+contact;
 const mouseY=mouseCenterY+2*drift*(1-smooth(race,moleLimit(a)-.15,moleLimit(a)-.05));
 function text(str,x,y,size,color=cream,width=330){
  g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';
  g.font='bold '+size+'px sans-serif';g.fillText(str,x,y,width);
 }
 function forepaw(x,y,z){
  g.save();g.translate(x,y);g.scale(z,z);
  limb(0,3,0,17,11);oval(0,0,15,13,catStyle.socks);
  for(const dx of [-9,0,9])oval(dx,-8+Math.abs(dx)/3,4,4,'#ff98a0');
  oval(0,4,7,5,'#ee8596');g.restore();
 }
 function gaze(x,y,dir,z){
  g.save();g.translate(x,y);g.scale(z,z);g.rotate(dir*.12);
  face(0,0,false,0);
  for(const dx of [-13,6]){
   oval(dx,0,6,6,catStyle.iris);
   oval(dx+dir*2,2,3,4,ink);r(dx+dir*2-1,0,2,2,cream);
  }
  g.restore();
 }
 r(0,0,360,360,'#185362');
 for(let i=0;i<12;i++)r(i*32,0,15,174,'#21616a');
 for(let x=10;x<360;x+=31){r(x,54,3,8,ink);oval(x+1,64,5,5,x%2?gold:'#ff9781')}
 // Felt scoreboard and stitched ends.
 r(0,0,360,56,ink);r(0,52,360,2,'#b77454');
 text('下僕',54,15,14);text(s.name,306,15,14,cream,102);
 for(const side of [0,1])for(let i=0;i<3;i++){
  const x=side?277+i*29:25+i*29,lit=i<(side?a.cat:a.me);
  const c=lit?(side?gold:'#8be3d1'):'#58506c';
  oval(x,39,7,5,c,c);for(const u of [-6,0,6])oval(x+u,31+Math.abs(u)/3,2,2,c,c);
 }
 text('下僕、そこ！',180,19,18,gold,138);text(sleeping?'猫の特権':'３点先取',180,40,12);

 const focus=active?smooth(race,0,.12):0;
 const turn=watch?smooth(t,0,.24):early?smooth(b.at,0,.24):court?1-smooth(contact,.68,1.35):1;
 const dir=ready||hide>=0?0:(b.reserved-1+(b.target-b.reserved)*focus)*turn;
 const wind=live&&!faceUp?Math.sin(race*39)*Math.sin(Math.PI*Math.min(1,race/moleStrike(a))):0;
 const approach=active&&!faceUp&&!carry?smooth(race,0,.28)*(1-smooth(contact,.78,1.35)):0;
 const homeX=180+dir*(24+44*approach)+4*wind;
 const slap=m==='catEarly'?smooth(t,0,.16)*(1-smooth(t,.86,1.25)):0;
 const motion=jumped?moleLean(homeX,moleX[b.reserved],dir<0?-1:1,slap,0,false):moleMotion(a,homeX,race,contact,active),pin=b.result==='pin';
 const headX=motion.headX;
 // Unwind any duck or paw withdrawal from the instant of the false start.
 const anticipation=watch?1:early?1-smooth(contact,0,.27):0;
 const peekTime=early?b.at:t;
 const duck=faceUp?1-smooth(hide,.29,.56):b.kind==='face'?anticipation*smooth(peekTime,a.wait-.3,a.wait):0;
 const headY=116+drift+duck*96+(carry?motion.drop:34*motion.lean+motion.extra*.38);
 if((!faceUp||hide>=.29)&&!end&&!sleeping){
  oval(headX+7*wind,headY+46,51,39,catStyle.fur);oval(headX,headY+48,31,34,catStyle.bib);
  if(!carry&&!motion.lean)gaze(headX,headY,dir,1.65);
  const tuck=faceUp?duck:court?1-smooth(contact,.64,1.04):active?1:anticipation*smooth(peekTime,a.wait-.26,a.wait);
  if(!motion.lean&&!carry)for(const dx of [-43,43]){
   const licking=m==='objection'?1:m==='review'&&contact>1?-1:0;
   const u=licking===Math.sign(dx)?smooth(t,licking<0?1:0,licking<0?1.3:.3)*(1-smooth(t,1.76,2.2)):0;
   const x=headX+dx*(1-.7*u),y=155+24*tuck-u*(21+3*Math.sin(t*16));
   const liftAway=watch&&b.echo&&Math.sign(dx)===(b.target===0?-1:1)?smooth(t,a.wait-.87,a.wait-.67):0;
   if(u)limb(headX+dx,164,x,y,7);
   paw(x,y+23*liftAway*(1-tuck));
  }
 }
 // Box lid, recessed holes and individual key labels.
 block(2,156,356,202,'#a34f39');block(3,158,354,141,'#df9152');
 r(6,161,348,6,'#ffd78d');r(6,291,348,5,'#b7633d');
 for(let x=17;x<357;x+=22)r(x,305,11,2,'#f9af6a');
 if(motion.lean){
  // Keep the bib behind the reaching paw until the mouse is caught.
  const dip=motion.lean*(.64+.36*(motion.press??1));
  g.save();g.beginPath();g.rect(0,0,360,156+48*dip+motion.extra*.26);g.clip();
  const chest=150+29*dip+motion.extra*.26;
  oval(headX,chest,39,23,catStyle.fur);
  if(!carry||headY<chest)oval(headX,chest,22,21,catStyle.bib);
  if(!carry)gaze(headX,headY,dir,1.65);
  g.restore();
 }
 for(const i of moleSlots){
  const x=moleX[i],reserved=!sleeping&&!ready&&!end&&i===b.reserved;
  oval(x,245,49,31,'#ffcb7c','#ac5936');oval(x,240,47,29,'#703944');
  oval(x,235,44,22,ink,ink);
  if(i===moleHint(a)){
   block(x-15,163,30,28,gold);text('！',x,178,21,ink);
  }
  if(reserved&&!jumped&&!returning&&(!court||contact<.4)){
   block(x-34,169,68,23,gold);text('予約済み',x,181,13,ink);
   for(let j=0;j<5;j++)r(x-9+2*j,193+2*j,18-j*4,2,gold);
  }
  text(['左','中央','右'][i],x,282,13,ink);
  if(early&&b.tap===i)text('×',x,230,29,'#ff8e84');
  if(b.echo&&i===b.target&&(watch||decoy)){
   const left=a.wait-(watch?t:b.at);
   const up=decoy?1-smooth(contact,.24,.54):smooth(.69-left,0,.15)*smooth(left,.02,.16);
   if(up>0){
    g.save();g.beginPath();g.rect(x-48,160,96,96);g.clip();
    forepaw(x+Math.round(4*Math.sin(18*left)),291-71*up,1.36);g.restore();
   }
  }
  if(end||early)continue;
  g.save();g.beginPath();g.rect(x-52,148,104,108);g.clip();
  const y=237+75*(1-rise+down+(carry&&i===b.reserved?smooth(contact,0,.35):0));
  if(ready&&i===1)drawRaceMouse(x,223+3*drift,1.25);
  if(active&&molePaw(b,i)&&(!carry||contact<.35)){
   // A blocking paw withdraws into its own hole before the overhead swipe.
   const tuck=b.double?smooth(race,0,moleStrike(a)*.55):
    b.kind==='block'&&i===b.reserved?smooth(motion.amount,0,.35):0;
   if(tuck<1)forepaw(x,y-9+64*tuck,1.38);
   else if(b.double)text('×２',x,231,15,gold);
  }
  if(active&&i===b.target){
   if(faceUp)gaze(x,y-17+30*down,0,1.45);
   else if(!carry&&!taken)drawRaceMouse(x,y-237+mouseY,1.36);
  }
  g.restore();
 }
 if(sleeping){
  // Step over the rim, land on the holes and curl up in the same pose
  // used by this cat at the scratching bowl. Keep breathing after the win.
  const time=end?t+occupationTime:t,hop=smooth(time,.15,.83);
  const x=180+12*Math.sin(Math.PI*hop),y=185+96*hop-30*Math.sin(Math.PI*hop);
  const scale=1.48+1.72*smooth(time,.63,1.32);
  g.save();
  g.fillStyle='#38173455';g.beginPath();g.ellipse(180,256,74+62*hop,13+9*hop,0,0,Math.PI*2);g.fill();
  g.translate(x,y);g.scale(scale,scale);g.translate(-scratchBowl.x,-scratchBowl.y+4);
  bowlPose({phase:'bowlSleep',right:false,time:Math.max(0,time-.79)}, {kind:'nap'},1/.56);
  g.restore();
  if(time>1.96)text('Z',289,101+4*Math.sin(time*3),19,cream);
  if(time>1.35){
   block(77,61,206,36,ink);
   text(end?s.name+'の勝ち！':'盤面を占拠！',180,79,20,gold,192);
  }
  text(time<.83?'よいしょっ':time<1.86?'ごろん。':'穴をぜんぶふさいで、お昼寝。',180,329,16,gold);
  return;
 }
 if(end){
  if(a.me===3)drawSulk(164,254,t,true);
  else cat(180,245,Math.floor(clock*3)%8,1.16);
  const bannerY=a.me===3?74:96;
  block(52,bannerY,256,44,ink);
  text((a.me===3?'下僕':s.name)+'の勝ち！',180,bannerY+22,22,gold,238);
  text(a.me+'  対  '+a.cat,180,329,19);return;
 }
 if(carry){
  const {grip,travel}=motion;
  gaze(headX,headY,dir*(1-grip)+travel,1.65);
  drawRaceMouse(target+(headX-target)*grip,mouseY*(1-grip)+(headY+21)*grip,1.36-.52*grip);
 }
 if(taken&&contact<.225){
  const y=mouseY+170*moleTake(contact);
  drawRaceMouse(target,y,1.36);
  sleeve(target,y+6,1.45,1.15);
 }
 if(!carry&&!taken&&contact&&b.tap>=0&&contact<1.68){
  const x=moleX[b.tap],y=227+139*(1-smooth(contact,0,.14)+smooth(contact,pin?1.22:.51,pin?1.68:.9));
  sleeve(x,y,1.45,1.15);
 }
 if(motion.amount>0){
  const both=b.double&&!jumped;
  for(const side of both?[-1,1]:[motion.side]){
   const {sx,sy,ex,ey,x,y}=moleArm(motion,side,both);
   if(carry){
    // Fold the paw beside the muzzle instead of pulling it through the face.
    const fold=1-motion.amount;
    g.save();g.globalAlpha*=1-smooth(fold,.52,1);
    const px=x+side*41*fold,py=y+(181-y)*fold;
    limb(sx,sy,ex,ey+19*fold,12);limb(ex,ey+19*fold,px,py,10);
    g.translate(px,py);g.scale(1.45,1.45);paw(0,0);g.restore();
    continue;
   }
   limb(sx,sy,ex,ey,12);limb(ex,ey,x,y,10);
   g.save();g.translate(x,y);g.scale(1.45,1.45);paw(0,0);g.restore();
  }
 }
 if(returning){text('見送り成功！',180,329,17,gold);return}
 if(court){
  const verdict=m==='verdict',appeal=m==='objection',award=m==='award';
  const label=verdict?'先に触れたのは猫':appeal?(t<1.35?'異議あり！':'お手つき！'):
   award?'判定確定　猫 ＋１':'猫による審議'+'・'.repeat(1+Math.floor(t*3)%3);
  if(contact<.86)return;
  block(58,211,244,44,award?'#12695e':ink);
  text(label,180,234,19,appeal&&t>=1.35?'#ff9781':gold,226);
  text(verdict?'異議あり？　あと'+Math.ceil(verdictTime-t)+'秒':appeal?'再審議中……':award?'猫の得点です':'判定待ち',180,329,17,gold);
  return;
 }
 if(jumped){
  if(m==='catEarly'&&t<1.24){
   const x=moleX[b.reserved];
   if(t>.12&&t<.86)for(const d of [-1,1]){
    r(x+d*28-2,222,5,5,gold);r(x+d*34-2,214,5,5,gold);
   }
   text('バシッ！',180,329,22,gold);
  }else{
   const inquiry=m==='catInquiry',clear=m==='catClear';
   const label=inquiry?'猫による審議'+ '・'.repeat(1+Math.floor(t*3)%3):clear?'問題なし':'猫のフライング！';
   block(75,213,210,40,clear?'#12695e':ink);
   text(label,180,234,18,gold,198);
   text(inquiry?'審議中':m==='catEarly'&&b.falseStart==='inquiry'?'お手つき？':'得点なし　仕切り直し',180,329,17,gold);
  }
  return;
 }
 if(live){
  const remaining=1-t/(faceUp?moleLimit(a):moleTapEnd(a));
  r(22,314,316,7,ink);r(23,315,Math.max(0,314*remaining),5,remaining>.3?'#92ffe4':gold);
 }
 if(live&&!faceUp&&t>=moleTapEnd(a))return;
 if(b.burst&&(live||carry)){
  text(live?'本気！':b.result==='tie'?'同時！ 猫 ＋１':'電光石火！ 猫 ＋１',180,live?337:329,18,gold);
  return;
 }
 if(live&&b.fumble&&t>=moleStrike(a)){
  text('空振り！　いま！',180,337,17,gold);return;
 }
 if(watch&&decoyUp(a)){text('前足だ！　待って！',180,329,17,gold);return}
 const result=decoy?'前足！ 猫 ＋２':early?'お手つき！ 猫 ＋１':b.result==='first'?'下僕 ＋１':b.result==='paw'?'猫 ＋２':'猫 ＋１';
 text(ready?'ネズミを先にタップ！':watch?'出る前に押すとお手つき！':live?(faceUp?'見送り！':b.kind==='pin'&&t<.56?'待って！':'いま！'):result,contact&&b.tap===1?88:180,live?337:329,17,gold,contact&&b.tap===1?144:330);
}

// Same ball and markings in the invitation and in the arena.
function drawYarnBall(x,y,angle,scale=1){
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(scale,scale);g.rotate(angle);
 function patch(x,y,w,h,c,b=4){
  r(x+b,y,w-2*b,h,c);r(x,y+b,w,h-2*b,c);r(x+2,y+2,w-4,h-4,c);
 }
 patch(-13,-13,26,26,ink,5);patch(-11,-11,22,22,'#bb3949');
 patch(-11,-11,20,18,'#ff7057');
 r(-8,-6,14,3,'#ffbe72');r(-10,0,20,3,'#ffdf8c');
 r(-5,-9,6,3,'#fff6c3');r(-4,7,9,2,'#922747');g.restore();
}
// A tap follows the visible yarn, including the last tug under the paw.
function rollBallPose(s){
 const {x,y}=s.cat,t=s.life.time,side=s.life.right?1:-1;
 const size=lifeSize(s),progress=smooth(t,.34,rollArrives),start=x+side*(18+18*size);
 const goal=rollGoal(s),walking=t>rollFetch&&dist(s.cat,goal)>1;
 const take=walking?0:smooth(t,rollReach+.34,challengeDuration-.35);
 // Let the ball settle in front of the feet, clear of the cat's face.
 const floor=Math.min(352,goal.y+22);
 const bx=start+(s.p.x-side*rollToe-start)*progress-side*11*size*take;
 const by=y+(floor-y)*progress+(goal.y+6-floor)*take;
 return {x:bx,y:by-10,angle:side*(4*Math.PI*progress-take),walking,goal};
}
function drawRollBall(s){
 const {x,y}=s.cat,t=s.life.time,side=s.life.right?1:-1,size=lifeSize(s);
 const {x:bx,y:ballY,angle,walking,goal}=rollBallPose(s),by=ballY+10;
 shadow(bx,by,12,3);
 const effort=smooth(t,rollReach,rollReach+.34);
 if(t>rollFetch&&!walking){
  reachPose(x,y,t,s.life.right,Math.abs(bx-x),-7,effort,t>challengeDuration-1.24);
 }else{
  shadow(x,y+1,25,4);
  const frame=walking?8+Math.floor(t*13)%4:t<.56?21+Math.floor(6*t):Math.floor(t*3)%8;
  cat(x,y,frame,roomCatScale,walking?goal.x>x:s.life.right);
 }
 // Keep the yarn visible as it rolls under the near paw, even for a kitten.
 // A pale rim and two short glints keep the yarn distinct from the rug.
 if(t>=rollArrives&&t<rollFetch){
  const lift=Math.floor(1.5*Math.sin(t*4)),shine=bx+side*15;
  r(shine-2,ballY-13+lift,5,2,cream);r(shine,ballY-15+lift,1,6,cream);
 }
 drawYarnBall(bx,ballY,angle,1);
 if(!walking&&effort>.8){
  g.save();g.translate(bx-side*5*size,by-11);g.scale(.54*size,.54*size);paw(0,0);g.restore();
 }
 if(t>=rollArrives)bubble(t>rollFetch?'……':'にゃっ',x,y-78);
}
