// The narrator's card stays clear of the cat. No speech bubble on the cat.
function drawQuiz(s){
 const q=s.quiz;
 if(q.phase==='act'||q.phase==='clue')return;
 if(q.phase==='affection'){
  if(s.life.phase==='headRub'){
   const t=s.life.time;
   g.save();g.globalAlpha=smooth(t,.15,.4)*(1-smooth(t,1.74,2.12));
   heart(s.cat.x-10,s.cat.y-64-t*9);g.restore();
  }
  return;
 }
 const won=q.options[q.pick]===q.answer;
 const title=q.phase==='ask'?s.name+'クイズ':q.phase==='reveal'?'せいかいは！':won?'大正解！':'ざんねん！';
 const y=s.cat.y<152?276:20;
 const accent=q.phase==='result'&&!won?'#96eee0':gold;
 g.save();
 if(q.phase==='ask')r(0,0,360,360,'#20163036');
 block(31,y+4,298,54,ink);block(31,y,298,54,accent);block(35,y+4,290,46,ink);
 for(const x of [55,305]){
  for(const d of [-1,1])r(x+d*7-1,y+14,3,5,cream);
  r(x-1,y+10,3,6,cream);r(x-6,y+22,13,8,accent);r(x-3,y+19,7,3,accent);
 }
 printLabel(title,180,y+27,23,accent,218);
 g.restore();
}

// Replay the logged incident in a separate scene. No simulation, input or ledger writes.
function quizMemory(s){
 const {answer,show=0}=s.quiz;
 if(answer==='plate'){
  const t=.85+show*.76,broken=t>=3.55;
  drawKitchen({clock:8*3600,kitchen:{...newKitchen(),dishes:broken?['broken']:[],
   run:{t,lap:1,laps:1,plate:broken?'broken':t>=1.8?'fall':'shelf'}}});
 }else{
  const paper=answer==='paper',phase=paper?'shoji-poke':'sofa-tease',time=.35+show;
  const size=lifeSize(s),hit=time>=2.35;
  drawRoom({...s,quiz:undefined,residence:paper?'garden':'studio',kitchen:null,
   house:{...furnishings(),paper:paper&&hit?1:0,sofaThreads:!paper&&hit},
   cat:paper?{x:100+25*size,y:72+46*size}:{x:roomStories[phase][2],y:roomStories[phase][3]},p:{x:218,y:208},
   life:{...s.life,phase,time},catTime:time});
 }
 for(const y of [0,334]){
  r(0,y,360,26,ink);
  for(let x=6;x<360;x+=22)r(x,y+9,10,7,'#c5b39b');
 }
 block(93,304,174,30,ink,gold);printLabel('昨日の思い出',180,319,16,cream);
}
function quizContainer(id,x,front){
 const bag=id==='bag',basket=id==='basket',y=bag?191:204;
 const color=bag?'#d35966':basket?'#46aba6':'#de8c4d';
 if(!front){
  shadow(x,247,38,6);
  if(bag)for(const d of [-1,1])shape([x+d*20,y,x+d*15,y-14,x+d*6,y-14,x+d*3,y],null,ink,3);
  block(x-32,y-4,64,52,color);block(x-28,y+1,56,30,'#502e43');
  if(!bag&&!basket)for(const d of [-1,1])shape([x+d*30,y-4,x+d*40,y-13,x+d*40,y+6,x+d*30,y+16],color,ink,2);
  return;
 }
 block(x-32,y+12,64,234-y,color);
 if(basket){
  block(x-34,y+9,68,7,'#84e3d2');
  for(let j=0;j<2;j++)for(let i=-2;i<=2;i++)r(x+i*10-3,224+9*j,6,5,'#215971');
 }else if(bag){heart(x-10,y+24)}
 else{r(x-5,218,10,16,'#ffe4a3');r(x+12,233,12,7,cream)}
}
function quizToy(id,x,y){
 shadow(x,y+5,16,3);
 if(id==='ball'){
  oval(x,y-6,12,12,red);r(x-10,y-9,21,5,gold);r(x-6,y-14,5,4,cream);
 }else if(id==='feather'){
  shape([x+20,y+4,x,y-6],null,ink,5);shape([x+20,y+4,x,y-6],null,gold,3);
  for(const d of [-1,0,1])shape([x,y-5,x-9+d*7,y-13-d*5,x-18+d*6,y-12-d*10,x-8+d*6,y-5],d?'#d94b87':'#84efe2',ink,1);
 }else{
  shape([x+8,y-3,x+17,y-7,x+21,y],null,ink,2);
  oval(x,y-5,13,8,'#aaa4be');oval(x-2,y-13,5,5,'#f199aa');r(x-9,y-8,3,3,ink);r(x-15,y-5,4,3,red);
 }
}
function quizSnack(id,x,remaining){
 dish(x,232,.93,id==='dry'?remaining:0);
 if(id==='dry'||remaining<=0)return;
 g.save();g.translate(x,228);g.scale(remaining,remaining);
 if(id==='fish'){
  shape([5,0,16,-8,16,5],aqua,ink,2);oval(-2,-2,11,7,'#78cfdf');r(-9,-5,3,3,ink);
 }else for(let i=0;i<3;i++)oval(i-1,-2-4*i,12-i*3,4,'#ffb882','#a85242');
 g.restore();
}
// Props follow the order of the three choices. Nothing is added to inventory.
function quizAction(s){
 const q=s.quiz,{topic,answer,show:t}=q,{x,y}=s.cat,z=roomCatScale;
 human(s);
 const offset=quizOffset(s);
 const lineup=['where','jump','taste'].includes(topic);
 const behind=topic==='where'&&t>=.55&&t<3.03;
 if(lineup){
  g.save();g.translate(0,offset);
  block(35,191,290,76,'#235867','#262341');
  block(39,195,282,68,'#33787a','#a3e1be');
 }
 for(const id of q.options){
  const px=quizItemX(q,id);
  if(topic==='where'){quizContainer(id,px,false);if(!behind)quizContainer(id,px,true)}
  if(topic==='jump')quizToy(id,px,227);
  if(topic==='taste')quizSnack(id,px,t&&id===answer?1-smooth(t,.42,2.66):1);
  if(lineup)printLabel(['Ａ','Ｂ','Ｃ'][q.options.indexOf(id)],px,255,12,cream);
 }
 if(lineup)g.restore();
 if(t===undefined){
  shadow(x,y,22,4);cat(x,y,8+Math.floor(s.catTime*13)%4,z,s.life.right);
 }else if(topic==='where'){
  const dive=smooth(t,.27,1.04),out=smooth(t,2.6,3.45);
  const lift=69*Math.sin(Math.PI*(out||dive));
  shadow(x,y,23,4);
  g.save();g.beginPath();if(behind){g.rect(0,0,360,244+offset);g.clip()}
  cat(x,y-lift+(dive-out)*16,dive>out?22:0,z,false);g.restore();
  if(behind){
   g.save();g.translate(0,offset);
   const px=quizItemX(q,answer);
   if(t>1.04&&t<2.6){
    const peek=Math.sin(Math.PI*(t-1.04)/1.56);
    g.save();g.translate(px,(answer==='bag'?216:229)-21*peek);g.scale(z,z);
    face(0,0,false,.1*Math.sin(t*6));g.restore();
   }
   quizContainer(answer,px,true);
   g.restore();
  }
 }else if(topic==='jump'){
  const u=clamp((t-.52)/.58,0,1);
  shadow(x,y,23-8*Math.sin(Math.PI*u),4);
  cat(x,y-54*Math.sin(Math.PI*u),u>0&&u<1?22:t<.52||t>1.12?19:0,z,s.life.right);
  if(t>1.1&&t<1.6)spark(quizItemX(q,answer),199+offset,6);
 }else if(topic==='taste'){
  const bite=t>.38&&t<2.66;
  shadow(x,y,22,4);cat(x,y+(bite?2*Math.sin(t*14):0),bite?(Math.sin(t*14)>0?17:20):0,z,false);
  if(t>2.68)heart(x-8,y-68);
 }else if(topic==='want'&&answer==='door')askDoor(s.cat,t);
 else{
  const call=quizCall(q);
  if(answer==='play'){
   reachPose(x,y,t,s.life.wand.x>x,25,-6,smooth(t,.65,1.1)*(1-smooth(t,2.3,2.85)));
  }else{
   shadow(x,y,23,4);cat(x,y-(call?3:0),call?2:0,z,topic==='meows'&&s.p.x>x);
  }
  if(call)bubble(topic==='meows'?call+'　にゃあ！':'にゃあ！',clamp(x,55,305),Math.max(26,y-66));
 }
}

// Clues are previews, with no writes to the story, position or answer.
function drawClue(v){
 const q=v.quiz,{topic,answer:id,t}=q,z=roomCatScale,offset=quizOffset(v);
 const at=(x,y,right=false,frame=0)=>{shadow(x,y,23,4);cat(x,y,frame,z,right)};
 if(topic==='meows'){
  human(v);
  const call=quizCall(q);
  at(v.cat.x,v.cat.y-(call?3:0),v.p.x>v.cat.x,call?16:0);
  if(call)bubble('にゃあ！',clamp(v.cat.x,52,308),Math.max(25,v.cat.y-68));
  return;
 }
 if(['where','jump','taste'].includes(topic)){
  const target=quizItemX(q,id);
  const k=clamp(Math.floor(t/1.12),0,2),food=topic==='taste';
  const x=food?quizItemX(q,q.options[k])+20:target+(target>=180?-48:48);
  const y=food?238+offset:266+offset;
  quizAction({...v,cat:{x:-180,y:-100},quiz:{...q,show:undefined}});
  const sniff=food&&k===q.options.indexOf(id)&&t%1.12>.27;
  at(x,y,!food&&target>=180,sniff?17:!food&&t>1.55?19:0);
  if(sniff)heart(x-14,y-60);
  return;
 }
 human(v);
 const dest=topic==='want'?quizDestination(v):{x:roomStories[id][2],y:roomStories[id][3]};
 if(id==='window-cat')dest.x=roomWindow(v).left+16;
 const u=smooth(t,.05,1.28);
 const x=v.cat.x+(dest.x-v.cat.x)*u,y=v.cat.y+(dest.y-v.cat.y)*u;
 if(u<1){at(x,y,dest.x>v.cat.x,8+Math.floor(t*10)%4);return}
 if(id==='door'){drawDoorPose(v,x,y,t-.17,t<1.92||t>2.72);return}
 if(id==='play'||id==='sofa-tease'||id==='shoji-poke'){
  reachPose(x,y,t,id==='play'?v.life.wand.x>x:id==='shoji-poke',24,-10,smooth(t,1.3,2.3));return;
 }
 at(x,y,id==='window-cat'||id==='curtain-hide',id==='meal'||id==='dish-ask'?17:id==='drift'||id==='sun-patch'?19:0);
}
function clueReview(q){
 const label=quizLabel(q,q.answer);
 if(q.topic==='where'||q.topic==='jump')return label+'の方に体を向けていたね。';
 if(q.topic==='meows')return '口を開いたのは'+label+'だったね。';
 if(q.topic==='taste')return label+'にだけ鼻を寄せていたね。';
 if(q.topic==='yesterday')return '昨日の日記に、'+label+'のことが残っていたね。';
 return ({meal:'器に鼻を寄せていたね。',door:'扉と下僕を交互に見ていたね。',play:'猫じゃらしに前足を伸ばしていたね。',
  'sofa-tease':'ソファの角に前足を伸ばしていたね。','dish-ask':'器に鼻を寄せていたね。','sun-patch':'ひなたで腰を下ろしていたね。',
  'curtain-hide':'カーテンのそばに近づいたね。','window-cat':'窓の外に目を向けていたね。',drift:'走る前に低く身構えたね。',
  'shoji-poke':'障子に前足を伸ばしていたね。',fusuma:'ふすまの前で立ち止まったね。',kotatsu:'こたつに近づいていたね。'})[q.answer];
}
