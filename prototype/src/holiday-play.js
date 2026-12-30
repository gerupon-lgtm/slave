// One small record per home. A visit pauses the trip through the day; it never
// resolves a delivery, accepts a contract or replays a noon scene on reload.
const holidayHobbies=['read','puzzle','plane','tv','photo','sketch','song','stretch','quiet'];
const holidayBooks=[
 ['猫の気持ちがわかる本','お腹を見せてくれたら……','「触っていいとは限りません」',''],
 ['猫が喜ぶ晩ごはん','肉球の印は、どのページ？','全部に押してある。','food'],
 ['小さな部屋の収納術','使わない箱は片づけて……','「使ってます」だそうです。','closet'],
 ['猫と暮らすための資産運用','まずは家賃を計算。','おやつ代の欄に、大きな肉球。','fire'],
 ['猫に好かれる距離感','ときにはひとりの時間を。','あれ、さっきまで隣にいたのに。','tidy']
];
const holidayInvites={puzzle:'パズルを始める',plane:'飛行機を作る',ball:'ラリーに挑戦',karuta:'カルタで遊ぶ',dojo:'道場で勝負'};
// Each turn has a button, a short lead-in and the two possible reactions.
const holidayPastimes={
 sketch:{intro:'そのまま、ちょっとだけ……。',turns:[
  ['耳を描く','まず、右耳から……。','片耳を描いたところで、ごろん。','おっ、今日は動かない。'],
  ['もう片方の耳を描く','今度は左耳……。','また、ごろん。別の紙に描こう。','左耳も描けた。いいモデルさん。'],
  ['もう一枚描く','今度こそ、一枚に……。','寝返りのたびに、絵が増える。','紙を替えても、同じポーズ。']
 ]},
 stretch:{intro:'肩もこったし、ひと伸び。',turns:[
  ['腕を伸ばす','ぐーっと……。','そこに寝たら、これ以上伸ばせないよ。','……先生、見てるだけですか？'],
  ['もうひと伸び','そーっと、もう少し……。','そこまで、おなかを伸ばすの？','先生、そろそろ休憩にしませんか。'],
  ['もう一回伸ばす','いち、にい……。','伸ばす先に、またおなか。','……その目は、あと一回？']
 ]},
 song:{intro:'いいメロディー、思いついた。',turns:[
  ['鼻歌を録音する','ふんふん、ふーん♪','今の「にゃ」、もう一回！','録音を始めたら、急に静かに。'],
  ['もう一度録音する','せーの、ふふん♪','今度は「にゃ」が主役だね。','録音中だけ、聞き役に徹してる。'],
  ['別の曲を録音する','らら、ららら♪','どの曲にも入る「にゃ」。','曲を変えても、じっと聞いてる。']
 ]},
 photo:{intro:'同じ顔の写真が２枚。どっちにしよう。',turns:[
  ['写真を選ぶ','こっちにしよう。','選んだほうに、おしりが……。','写真と同じ顔で、こっちを見てる。'],
  ['２枚を見比べる','こっちの耳のほうが……。','あのう、右の写真が見えません。','本物も並んで、同じ顔が３つ。'],
  ['もう一度選ぶ','やっぱり、こっち。','またそこ？　それがお気に入り？','……やっぱり両方とっておこう。']
 ]}
};
function holidayNextTurn(a){
 return !a.reply?1:a.turn===2?3:2;
}
// The owner may try again. The cat keeps its own idea for this afternoon.
function holidayTry(v,roll=Math.random){
 const a=v.holidayPlay;
 if(!holidayActive(v)||a.phase!=='noon'||a.invite||!Object.hasOwn(holidayPastimes,a.hobby))return false;
 a.turn=holidayNextTurn(a);
 if(!a.reply)a.reply=roll()<.6+.003*traitValue(v,'play')?'join':'watch';
 return true;
}
function holidayToday(v){
 return !!v.work&&workRest(v.work)&&!['off','return'].includes(v.fire?.mode);
}
function holidayMorning(v){
 return v.gameStart&&v.day>1&&v.age<(v.prior==='called'?15:9.5)&&v.meal==='empty'&&v.scene==='room'&&holidayToday(v)&&workClock(v)<465;
}
function holidayAvailable(v){
 return holidayToday(v)&&v.meal==='done'&&workClock(v)<1020&&!v.intro;
}
function holidayActive(v){
 const a=v.holidayPlay;
 return a?.day===v.day&&!!a.phase&&v.scene==='room'&&!v.visit&&!v.flow&&!v.relocation&&!v.quiz;
}
function restoreHolidayPlay(v){
 const a=v.holidayPlay;
 if(a===undefined)return;
 const valid=a&&Number.isInteger(a.day)&&a.day>0&&a.day<=v.day&&holidayHobbies.includes(a.hobby)&&
  ['','noon','evening','tidy','done'].includes(a.phase)&&['page','end'].includes(a.page)&&
  Number.isInteger(a.book)&&holidayBooks[a.book]&&Number.isInteger(a.cm)&&a.cm>=0&&a.cm<5&&
  Number.isInteger(a.tidy)&&a.tidy>=0&&a.tidy<=7&&['','puzzle','plane','ball','karuta','dojo'].includes(a.invite)&&
  [a.noon,a.evening,a.meeting,a.peer,a.mess,a.skipped].every(x=>typeof x==='boolean');
 if(!valid||a.hobby==='quiet'&&a.phase||a.phase==='noon'&&!a.noon||['evening','tidy','done'].includes(a.phase)&&!a.evening)delete v.holidayPlay;
 else if(a.day!==v.day||!holidayToday(v)||!holidayActive(v))a.phase='';
 if(a&&a.standing!==undefined&&(a.hobby!=='tv'||!a.phase||a.standing!==true))delete a.standing;
 if(a?.quietReason!==undefined&&(a.hobby!=='quiet'||!['sleep','hide'].includes(a.quietReason)))delete a.quietReason;
 if(a?.reply!==undefined&&(!a.noon||!Object.hasOwn(holidayPastimes,a.hobby)||!['join','watch'].includes(a.reply)))delete a.reply;
 if(a?.turn!==undefined&&(!a.reply||![1,2,3].includes(a.turn)))delete a.turn;
}
function holidayResting(v){
 return holidayToday(v)&&v.age<(v.house.inviteQuietUntil||0);
}
function holidayOdds(v,p){
 if(!holidayToday(v)||p<=0)return p;
 return Math.min(p*1.25,p+.05,1);
}
function holidayPick(options,roll){return options[Math.floor(roll()*options.length)]}
function holidayChoose(v,roll){
 const prev=v.holidayPlay,choices=holidayHobbies.filter(key=>key!==prev?.hobby&&
  (key!=='photo'||v.diary.album.length||v.diary.reel.length));
 const sleeping=asleep(v.life)||isHidden(v);
 const hobby=sleeping?'quiet':holidayPick(choices,roll);
 const book=holidayPick(holidayBooks.map((_,i)=>i).filter(i=>prev?.hobby!=='read'||prev.book!==i),roll);
 return v.holidayPlay={day:v.day,hobby,book,cm:Math.floor(roll()*5),phase:'',noon:false,evening:false,
  page:'page',invite:'',meeting:false,peer:false,skipped:false,tidy:0,mess:hobby==='read'&&(book===4||roll()<.36)};
}
function holidayEligible(v){
 return holidayAvailable(v)&&freeRoom(v)&&!v.visit&&!v.chore&&!v.quiz&&!v.relocation&&!v.thrill&&
  !debris(v.kitchen)&&!v.action&&!v.quizInvite&&!dojoOffer(v)&&!v.house.flehmen&&!inLap(v)&&!outside(v.life.phase)&&
  !v.house.helping&&!pendingDeliveries(v).length&&!v.life.cartonLeft;
}
function holidayNoonAhead(v){
 return workClock(v)<=720&&!(v.holidayPlay?.day===v.day&&v.holidayPlay.noon);
}
function holidayNext(v,a){
 const now=workClock(v),slots=[];
 const add=(at,type)=>slots.push({at:Math.max(now,at),type});
 const guest=scheduledVisitor(v);
 if(v.guests?.bell)add(now,'door');
 else if(guest>=0)add(guestArrivalAt(v,guest),'door');
 if(hasPackage(v,'bell'))add(now,'parcel');
 else if(v.closet?.items.some(x=>x.ship==='road'&&parcelDay(v,x)<=v.day))add(600,'parcel');
 const q=v.offer?.current;
 if(!a.meeting&&q?.phase==='dates'&&q.hold===v.day)add(660,'meeting');
 if(!a.peer&&companyInvite(v))add(840,'peer');
 if(holidayNoonAhead(v))add(720,'noon');
 add(1020,'evening');
 return slots.sort((a,b)=>a.at-b.at)[0];
}
// Shared with the ordinary five-minute lunch animation. A scheduled meal can
// be consumed only once, including when a caller interrupts the afternoon.
function holidayAdvance(v,roll=Math.random){
 if(!holidayEligible(v))return 'busy';
 const a=v.holidayPlay?.day===v.day?v.holidayPlay:holidayChoose(v,roll);
 const {at,type}=holidayNext(v,a);
 const lunch=mealPlan(v).lunch;
 if(Number.isFinite(lunch)&&lunch<=Math.floor(v.clock/86400)*86400+at*60&&v.clock-lunch<5400){
  workAdvance(v,Math.floor(lunch/60)%1440);
  takeHomeMeal(v,'lunch');
 }
 workAdvance(v,at);
 v.target=null;
 if(type==='door'){
  // Usual visitors wait for a calm frame. A scheduled visit can ring now;
  // the existing countdown begins only once the room accepts input.
  if(!v.guests.bell){
   const i=scheduledVisitor(v);
   if(walksIn(i,roll)&&startGuest(v,i,roll,{self:true}))return 'door';
   v.guests.bell={day:v.day,i,left:waitAtDoor(i),absent:false};
   if(i===9)courierNotices(v);
  }
  return type;
 }
 if(type==='parcel'){advanceOrders(v);return type}
 if(type==='meeting'||type==='peer'){a[type]=true;return type}
 // A quiet afternoon can also be a random choice. Remember only what
 // actually happened at the stop, even if a later visitor wakes the cat.
 const reason=isHidden(v)?'hide':asleep(v.life)?'sleep':'';
 if(reason){
  a.hobby='quiet';a.quietReason??=reason;
 }
 if(type==='evening'&&!a.noon)a.skipped=true;
 a[type]=true;a.phase=type;
 if(a.hobby==='quiet'){
  a.phase='';
  if(type==='noon')return holidayAdvance(v,roll);
  note(v,holidayMemory(a));
  return 'quiet';
 }
 if(typeof tuckAwayStamp==='function')tuckAwayStamp(v.diary);
 if(type==='noon'){
  // The invitation is an option, not a game start. Respect the same
  // experience gate as あそぶ for games that have to be discovered first.
  const games=experiencedGames(v).filter(x=>['dojo','karuta','ball'].includes(x));
  if(['puzzle','plane'].includes(a.hobby))a.invite=a.hobby;
  else if(!holidayResting(v)&&games.length&&['sketch','stretch','song'].includes(a.hobby)&&roll()<holidayOdds(v,.2))
   a.invite=holidayPick(games,roll);
 }
 if(a.hobby==='tv'&&type==='evening'&&typeof holidayTelecast==='function')holidayTelecast(v,holidayFeature(v));
 if(type==='evening')note(v,holidayMemory(a));
 return type;
}
function holidayFeature(v){
 return v.social?.posts.findLast(p=>p.channel===3&&p.status==='public'&&p.views>=1000)||null;
}
function holidayMemory(a){
 if(a.hobby==='quiet'){
  if(a.quietReason==='sleep')return '起こさないようにしてたら、私までうとうと。';
  if(a.quietReason==='hide')return 'かくれんぼの続きかな。お茶を飲んで待った。';
  return 'ふたりでごろごろ。こんな休日もいい。';
 }
 if(a.hobby==='read'&&a.mess)return '猫が本を運んできた。読んでいる間に、ひとり大運動会！';
 if(a.reply==='watch')return ({sketch:'じっとしてくれた。両耳が、同じ紙に描けた。',stretch:'先生は座ったまま。生徒だけ、いい汗をかいた。',
  song:'録音を止めた途端、「にゃ」。',photo:'写真を１枚選ぶうちに、同じ顔の写真が増えた。'})[a.hobby];
 if(a.reply==='join'&&a.hobby==='photo')return 'おしりの下の１枚が、今日のお気に入り。';
 return ({read:'猫のおすすめの本を、ふたりで２行読んだ。',puzzle:'運んできた１枚を、また持っていった。',plane:'飛行機より、部品の入っていた箱が気になる。',
  tv:'猫番組のときだけ、ふたりで正座。',photo:'写真を１枚選ぶうちに、同じ顔の写真が増えた。',sketch:'寝返りのたびに描き直した。右耳と左耳が別の紙。',
  song:'録音のたびに「にゃ」。一緒に歌った。',stretch:'手を伸ばすたびに、その先へ寝転がる。'})[a.hobby];
}
function holidayPutAway(v,from,to){
 const a=v.holidayPlay;
 if(!holidayActive(v)||a.phase!=='tidy'||!Number.isInteger(from)||from<0||from>2||from!==to||a.tidy&(1<<from))return false;
 a.tidy|=1<<from;
 if(a.tidy===7){a.phase='done';note(v,'紙としおりとクッションを元の場所へ。最後にパズルのピースが出てきた。')}
 return true;
}
