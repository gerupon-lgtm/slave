// A prediction concerns a real room story. Keep its identity and order across saves.
const quizMoves={
 'dish-ask':'ごはんを催促する','sofa-tease':'ソファで爪をとぐ','curtain-hide':'カーテンに隠れる',
 drift:'走ってすべる','sun-patch':'ひなたで寝る','window-cat':'窓の外の猫に驚く',
 'shoji-poke':'障子に穴をあける',kotatsu:'こたつにもぐる',fusuma:'ふすまを開ける'
};
function quizPool(s){
 const hour=s.clock/3600%24;
 return Object.keys(quizMoves).filter(id=>storyFits(s,id)&&
  (id!=='dish-ask'||s.meal==='empty')&&(id!=='sun-patch'||hour>=6&&hour<18)&&
  (id!=='shoji-poke'||!s.house.paper));
}
function quizWeight(s,id){
 switch(id){
 case 'dish-ask':return 2+foodInterest(s);
 case 'sofa-tease':case 'shoji-poke':return s.house.invitation==='wait'?9:s.nature==='playful'?5:2;
 case 'curtain-hide':case 'window-cat':return s.nature==='sensitive'?6:2;
 case 'sun-patch':case 'kotatsu':return s.sleepy?9:s.nature==='patient'?6:2;
 default:return s.nature==='playful'?7:2;
 }
}
function quizAnswer(s,options,roll){
 const weights=options.map(id=>quizWeight(s,id));
 let ticket=roll*weights.reduce((sum,n)=>sum+n,0);
 return options.find((_,i)=>(ticket-=weights[i])<0)??options[2];
}
// Each topic has a stable set of answers. Only the display order is shuffled.
const quizTopics={
 where:['どこに隠れる？','はどこに隠れるでしょうか？',{carton:'段ボール箱',bag:'紙袋',basket:'洗濯かご'}],
 jump:['どれに飛びつく？','はどれに飛びつくでしょうか？',{ball:'ボール',feather:'羽根じゃらし',mouse:'おもちゃのネズミ'}],
 want:['何を要求している？','のお願いは何でしょうか？',{meal:'ごはんがほしい',door:'扉を開けて',play:'遊んでほしい'}],
 meows:['何回鳴く？','は何回鳴いた？',{one:'１回',two:'２回',three:'３回'}],
 taste:['好きな食べ物は？','の好きな食べ物はどれ？',{dry:'カリカリ',fish:'おさかな',paste:'ペーストおやつ'}],
 yesterday:['昨日、何を壊した？','が昨日、最初に壊したものは？',{plate:'お皿',paper:'障子',sofa:'ソファ'}]
};
function quizLabel(q,id){return q.topic?quizTopics[q.topic][2][id]:quizMoves[id]}
function yesterdayDamage(s){
 if(s.day<2||!Array.isArray(s.log))return '';
 const prefix=(s.day-1)+'日目　';
 for(const row of s.log){
  if(row===prefix+kitchenLines.broken)return 'plate';
  if(row===prefix+roomStories['shoji-poke'][5]||row===prefix+roomStories['shoji-head'][5])return 'paper';
  if(row===prefix+roomStories['sofa-tease'][5]||row===prefix+diaryLines.room.caught)return 'sofa';
 }
 return '';
}
const quizPreferences={
  where:{playful:'bag',sensitive:'carton',patient:'basket'},
  jump:{playful:'feather',sensitive:'mouse',patient:'ball'},
  want:{playful:'play',sensitive:'door',patient:'meal'},
  meows:{playful:'three',sensitive:'one',patient:'two'}
 };
function topicAnswer(s,topic,roll){
 if(topic==='yesterday')return yesterdayDamage(s);
 // The same cat keeps its favourite from day to day.
 if(topic==='taste')return s.hearty?'paste':s.nature==='patient'?'dry':'fish';
 const ids=Object.keys(quizTopics[topic][2]);
 const weights=ids.map(id=>(quizPreferences[topic][s.nature]===id?6:2)+
  (id==='meal'?foodInterest(s):id==='one'&&s.sleepy?6:0));
 let ticket=roll*weights.reduce((sum,n)=>sum+n,0);
 return ids.find((_,i)=>(ticket-=weights[i])<0)??ids[2];
}
function quizEligible(s,topic){
 if(topic==='yesterday')return !s.house.recalled&&!!yesterdayDamage(s);
 if(topic==='want')return s.meal==='empty'&&s.house.door==='shut';
 return true;
}
// Set the three choices on the free side of the owner.
function quizOffset(s){return s.p.y>245?-44:35}
function quizDestination(s){
 const q=s.quiz;
 if(q.topic==='want'){
  const tip=s.life.wand;
  return {meal:{x:83,y:159},door:doorStand(s),play:{x:tip.x+(tip.x>180?-25:25),y:tip.y+4}}[q.answer];
 }
 if(q.topic==='meows'||q.topic==='yesterday')return s.cat;
 const x=quizItemX(q,q.answer);
 if(q.topic==='jump')return {x:x<180?x+66:x-66,y:257+quizOffset(s)};
 return {x:x+(q.topic==='taste'?19:0),y:quizOffset(s)+(q.topic==='taste'?238:253)};
}
function quizItemX(q,id){return 83+94*q.options.indexOf(id)}
function quizCalls(q){return q.topic==='meows'?['one','two','three'].indexOf(q.answer)+1:q.topic==='want'?1:0}
function quizCall(q){
 if(q.phase==='clue'&&q.topic==='meows')return quizCall({...q,phase:'act',show:q.t});
 if(q.phase!=='act'||q.show===undefined)return 0;
 const t=q.show-.4,i=Math.floor(t/.93);
 return i>=0&&i<quizCalls(q)&&t-i*.93<.55?i+1:0;
}
function topicTick(s,dt){
 const q=s.quiz,c=s.cat;
 if(q.show===undefined){
  const target=quizDestination(s);
  if(Math.abs(c.x-target.x)>1)s.life.right=c.x<target.x;
  if(!walk(c,target,125,dt))return false;
  q.show=0;
 }
 q.show+=dt;
 if(q.topic==='jump'){
  const x=quizItemX(q,q.answer),dir=x<180?-1:1;
  const u=clamp((q.show-.52)/.58,0,1);
  c.x=x-dir*(66-49*u);c.y=257+quizOffset(s)-24*u;s.life.right=dir>0;
 }
 return q.show>=({where:3.65,jump:2.65,want:3.25,meows:1+quizCalls(q)*.93,taste:3.45,yesterday:4.45})[q.topic];
}
// IDs are local to one household. The original resident in older saves is cat 1.
// A quiz pins its subject before the player chooses, independently of names and coats.
function residentId(s){return s.catId??1}
function insight(s,id=residentId(s)){return s.catGuides?.[id]?.correct??0}
const insightTitles=[
 [1,'気のせい'],[5,'猫の観察者'],[10,'話が通じる下僕'],[30,'猫心の理解者'],
 [50,'専門家'],[100,'の専属通訳'],[222,'前世は猫'],[999,'猫より猫に詳しい下僕']
];
function insightTitle(name,level){
 const [at,label]=level;
 return (at===50||at===100?name:'')+label;
}
function validGuides(s){
 if(s.catId!==undefined&&(!Number.isSafeInteger(s.catId)||s.catId<1))return false;
 const entries=s.catGuides;
 if(entries===undefined)return true;
 return !!entries&&typeof entries==='object'&&!Array.isArray(entries)&&
  Object.entries(entries).every(([key,v])=>Number.isSafeInteger(+key)&&+key>0&&String(+key)===key&&
   v&&Number.isSafeInteger(v.correct)&&v.correct>=1&&['playful','patient','sensitive'].includes(v.nature)&&
   typeof v.hearty==='boolean');
}
function finishPrediction(s,q){
 q.phase='result';q.t=0;
 if(q.options[q.pick]!==q.answer)return;
 q.catId??=residentId(s);
 const correct=insight(s,q.catId)+1;
 s.catGuides??={};
 s.catGuides[q.catId]={correct,nature:s.nature,hearty:!!s.hearty};
}
function startQuiz(s,forced='',random=Math.random,topic=''){
 if(topic&&(!Object.hasOwn(quizTopics,topic)||!quizEligible(s,topic)))return false;
 ensureNature(s);
 const pool=topic?Object.keys(quizTopics[topic][2]):quizPool(s),options=[];
 if(pool.length<3||forced&&!pool.includes(forced))return false;
 if(forced)options.push(...pool.splice(pool.indexOf(forced),1));
 while(options.length<3)options.push(...pool.splice(Math.floor(random()*pool.length),1));
 for(let i=2;i>0;i--){
  const j=Math.floor(random()*(i+1));
  [options[i],options[j]]=[options[j],options[i]];
 }
 const answer=forced||(topic?topicAnswer(s,topic,random()):quizAnswer(s,options,random()));
 s.quiz={phase:'ask',catId:residentId(s),options,answer,pick:-1,t:0};
 if(topic)s.quiz.topic=topic;
 return true;
}
function offerQuiz(s,random=Math.random){
 if(s.day<2||s.quizInvite||s.guests?.bell||s.playHint)return false;
 if(typeof holidayResting==='function'&&holidayResting(s))return false;
 if(s.quiz||!freeRoom(s)||s.relocation||s.thrill||s.intro||s.action||s.target||s.chore||
    s.life.phase!=='rest'||s.holding||s.cue||s.house.dodge||s.house.flehmen||
    s.diary.stamp||s.diary.discovery||s.greeting<2.5)return false;
 const h=s.house;
 h.quizAt??=s.age+35+random()*35;
 if(s.age<h.quizAt||s.life.time<.25)return false;
 h.quizAt=s.age+120+random()*90;
 s.quizInvite=s.catTime+challengeDuration;
 s.life.pause=Math.max(s.life.pause,s.life.time+challengeDuration);
 return true;
}
// Reading the notebook or phone leaves both the cat and its clock alone.
// Other activities interrupt the invitation without counting as a timeout.
function settleQuizInvite(s){
 if(!s.quizInvite)return;
 if(!freeRoom(s)||s.life.phase!=='rest'||s.target||s.action||s.chore||s.visit||s.guests?.bell||s.quiz||s.thrill||s.relocation){
  delete s.quizInvite;
 }else if(s.catTime>=s.quizInvite){
  delete s.quizInvite;
  note(s,diaryLines.whim.quiz);
 }
}
function joinQuiz(s,random=Math.random){
 if(!s.quizInvite||s.quizInvite<s.catTime||s.scene!=='room'||s.life.phase!=='rest'||s.target||s.action||s.quiz||s.flow||!freeRoom(s))return false;
 delete s.quizInvite;
 const h=s.house;
 const topics=['',...Object.keys(quizTopics)].filter(id=>id!==h.lastQuiz&&quizEligible(s,id));
 const topic=topics.includes('yesterday')?'yesterday':topics[Math.floor(random()*topics.length)];
 if(!startQuiz(s,'',random,topic))return false;
 h.lastQuiz=topic;watchClue(s.quiz);
 if(topic==='yesterday')h.recalled=true;
 return true;
}
function watchClue(q){
 if(q.topic!=='yesterday'){q.phase='clue';q.t=0}
}
function pickQuiz(s,i,random=Math.random){
 const q=s.quiz;
 if(q?.phase!=='ask'||!Number.isInteger(i)||i<0||i>2)return false;
 // Save this draw with the answer. A reload cannot reroll a cuddle.
 if(q.options[i]===q.answer&&random()<.10)q.cuddle=true;
 q.pick=i;q.phase='reveal';q.t=0;return true;
}
function tickQuiz(s,dt){
 const q=s.quiz;
 if(q.phase==='ask')return;
 if(q.phase==='clue'){
  q.t+=dt;
  if(q.t>=(q.topic==='meows'?1+quizCalls(q)*.93:q.topic==='taste'?4.3:3.45)){q.t=0;q.phase='ask'}
  return;
 }
 q.t+=dt;s.catTime+=dt;
 if(q.phase==='reveal'&&q.t>=1.15){
  if(!q.topic)startStory(s,q.answer);
  q.phase='act';q.t=0;
 }else if(q.phase==='act'){
  if(q.topic){
   if(!topicTick(s,dt))return;
   if(q.topic!=='yesterday')restCat(s,3);
  }else storyTick(s,dt);
  if(s.life.phase==='rest')finishPrediction(s,q);
 }else if(q.phase==='result'&&q.t>=2.8){
  if(!q.cuddle){delete s.quiz;return}
  q.phase='affection';q.t=0;
  s.life.right=sideFor(s.p,s.cat);
  roomPhase(s.life,'toNuzzle');
 }else if(q.phase==='affection'){
  tickTap(s,dt);
  if(s.life.phase==='rest')delete s.quiz;
 }
}
function validQuiz(s){
 if(!validGuides(s))return false;
 const at=s.house?.quizAt;
 if(at!==undefined&&(!Number.isFinite(at)||at<0))return false;
 if(s.quizInvite!==undefined&&(!Number.isFinite(s.quizInvite)||s.quizInvite<0))return false;
 const q=s.quiz;if(q===undefined)return true;
 if(q?.phase==='clue'&&(q.cuddle||q.topic==='yesterday'))return false;
 if(q?.catId!==undefined&&q.catId!==residentId(s))return false;
 if(q?.cuddle!==undefined&&(q.cuddle!==true||q.phase==='ask'||q.options?.[q.pick]!==q.answer))return false;
 if(q?.phase==='affection'&&(!q.cuddle||!insight(s)))return false;
 if(q?.topic!==undefined){
  if(typeof q.topic!=='string'||!Object.hasOwn(quizTopics,q.topic)||
     q.topic==='yesterday'&&q.answer!==yesterdayDamage(s)||
     q.show!==undefined&&(!Number.isFinite(q.show)||q.show<0||q.show>5))return false;
 }
 return !!q&&s.scene==='room'&&!!s.house&&!s.flow&&!s.relocation&&!s.thrill&&!s.chore&&
  !s.target&&!s.action&&!s.intro&&['empty','done'].includes(s.meal)&&
  ['clue','ask','reveal','act','result','affection'].includes(q.phase)&&Number.isFinite(q.t)&&q.t>=0&&q.t<30&&
  Array.isArray(q.options)&&q.options.length===3&&new Set(q.options).size===3&&
  q.options.every(id=>typeof id==='string'&&(q.topic?Object.hasOwn(quizTopics[q.topic][2],id):Object.hasOwn(quizMoves,id)&&storyFits(s,id)))&&
  q.options.includes(q.answer)&&Number.isInteger(q.pick)&&(['clue','ask'].includes(q.phase)?q.pick===-1:q.pick>=0&&q.pick<3)&&
  (q.phase==='affection'?['toNuzzle','headRub'].includes(s.life?.phase):
   s.life?.phase===(q.phase==='act'&&!q.topic?q.answer:'rest'));
}
