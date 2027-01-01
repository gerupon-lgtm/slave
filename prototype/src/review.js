function drawWallClock(clock){
 const h=Math.floor(clock/3600)%12,m=Math.floor(clock/60)%60;

 const cx=40,cy=21,dark='#281c34';
 function circle(rad,y,c){
 for(let j=-rad;j<=rad;j++){let d=Math.round(Math.sqrt(rad*rad-j*j));r(cx-d,y+j,2*d+1,1,c)}
 }
 circle(18,cy+2,'#cd824a');circle(18,cy,dark);circle(16,cy,'#984434');circle(14,cy,dark);circle(13,cy,'#fff0bd')
 for(let i=0;i<12;i++){let a=i*Math.PI/6;r(cx-1+11*Math.sin(a),cy-1-11*Math.cos(a),2,2,i%3? '#975944':dark)}
 function hand(a,len,thick,c){for(let i=0;i<=len;i+=.5)r(cx+Math.sin(a)*i-1,cy-Math.cos(a)*i-1,thick,thick,c)}
 hand((h+m/60)*Math.PI/6,7,3,dark);hand(m*Math.PI/30,10,2,'#b53b35')
 r(cx-1,cy-1,3,3,dark)
}
const clockViewState=new WeakMap();
function clockMark(value){
 const min=Math.floor(value/60);
 return (Math.floor(min/60)%24+'').padStart(2,'0')+':'+(min%60+'').padStart(2,'0');
}
function clockActivity(v){
 if(v.visit)return v.visit.kind==='guest'?'来客':({vine:'またたび',snack:'おやつ',quilt:'布団'})[v.visit.kind]||'お世話';
 if(v.flow||v.thrill||v.relocation||v.quiz)return '';
 if(v.scene==='room'){
  if(mealInProgress(v))return 'ごはん';
  if(v.chore)return 'お掃除';
  return '';
 }
 return ({toy:'猫じゃらし',match:'勝負',kitchen:'台所',hug:'抱っこ',pet:'なでなで',sniff:'猫吸い'})[v.scene]||'';
}
function trackClock(v){
 const n=v.clock;
 let st=clockViewState.get(v);
 if(!st||st.day!==v.day||n<st.prev){
  st={day:v.day,prev:n};clockViewState.set(v,st);
 }
 const activity=clockActivity(v);
 const room=v.scene==='room'&&!activity&&!v.flow&&!v.intro&&!v.thrill&&!v.visit&&!v.relocation&&!v.quiz;
 const end=(label,start)=>{
  st.until=n+105;st.summary=label+'　'+clockMark(start)+' → '+clockMark(n)
 };
 if(activity!==st.event){
  if(st.event&&Math.floor(st.start/60)!==Math.floor(n/60))end(st.event,st.start);
  st.event=activity;st.start=n
 }
 if(trial||!room||v.target||v.action||inLap(v)||v.house.seated||v.house.dodge||
    v.house.flehmen||v.guests?.bell||v.holding||v.quizInvite||dojoOffer(v)){
  st.meal=null;return;
 }
 const plan=mealPlan(v),slot=['lunch','supper'].find(k=>Number.isFinite(plan[k])&&n>=plan[k]&&n-plan[k]<5400);
 // Let the homecoming and delivery captions play before the owner
 // starts eating. Keep the original meal on the schedule meanwhile.
 if(slot&&v.work?.phase==='done'&&(roomFeeds.get(v)?.queue.length||performance.now()<until))return;
 if(!st.meal&&slot&&!press&&v.life.phase==='rest'&&!v.diary.stamp&&!v.diary.discovery){
  // After greeting the cat, walk in before eating. A player movement
  // supersedes this as usual and does not consume the scheduled meal.
  if(v.work?.desk?.office&&v.p.y===doorAt.y&&v.p.x>=doorAt.x-48){
   v.target={x:211,y:186};return;
  }
  st.until=0;st.meal=takeHomeMeal(v,slot);
 }
 if(st.meal&&n-st.meal.start>=300){
  st.meal=null;
  if(v.life.phase==='rest'){st.summary='ごちそうさま。';st.until=n+2*wallRate}
 }
 st.prev=n;
}
function ownerMealArt(v){
 const m=clockViewState.get(v)?.meal;
 if(!m||v.flow||v.target||v.action||v.scene!=='room')return false;
 clockMeal(v,m);return true;
}
function clockMeal(v,m){
 const t=(v.clock-m.start)/wallRate, lift=Math.pow(Math.sin(t*1.33),4);
 const x=Math.round(v.p.x),y=Math.round(v.p.y),dy=Math.round(10*lift);
 g.save();g.translate(x,y);
 shadow(0,0,18,5);
 ownerBody(ownerGender(v),0,true,false,t);
 for(const d of [-1,1]){
  limb(11*d,-34,16*d,-21,5,shirt.blue);
  limb(16*d,-21,9*d,-22-dy,5,shirt.blue)
 }
 const h=-24-dy;
 if(m.food==='ホットケーキ'){
  oval(0,h+3,13,5,cream);for(let i=0;i<3;i++)oval(0,h+1-i*3,10,4,'#eaa554','#914227');r(-2,h-8,5,3,gold);
 }else if(m.food!=='おにぎり'){
  block(-11,h-4,22,10,'#a44833');r(-9,h-3,18,5,cream);r(-9,h-3,7,4,'#409263');r(-2,h-3,10,4,'#ff9555');
 }else{
 shape([-10,h+6,-10,h,-3,h-7,3,h-7,10,h,10,h+6],cream,ink,2);
 r(-3,h,6,7,'#253442');r(-6,h-2,2,1,'#ca9449');r(3,h-4,2,1,'#ca9449');
 }
 for(const d of [-1,1])oval(10*d,h+3,4,5,shirt.skin);
 g.restore()
}

function replayGame(id){
 if(!experiencedGames(s).includes(id)||!freeRoom(s)||s.relocation||s.quiz||s.chore||inLap(s))return;
 const create={mole:newMole,ball:newReceive,dojo:()=>dojoEntry(s)}[id];
 if(!create)return;
 stopActivity(s);stopBuzz();keys.clear();press=null;s.target=null;s.action='';s.touch=newTouch();
 s.scene='match';s.match=create();
 prepareMatchVoice();save();hud();
}
const winkState=new WeakMap();
function slowWink(){
 if(progress(s.diary).level<2||!freeRoom(s)||s.target||s.chore||s.life.phase!=='rest'||!s.look||s.house.seated){
  flash('目が合ったときに、もう一度。');return;
 }
 const blink=Math.random()<.7;
 s.life.pause=s.life.time+4;
 winkState.set(s,{start:s.catTime,blink});
 flash('ゆっくり目を閉じてみた。',1);
}
function ownerBlink(v){
 const wink=winkState.get(v);
 return wink&&v.catTime-wink.start>.2&&v.catTime-wink.start<.96;
}
function updateWink(v){
 const wink=winkState.get(v);
 if(!wink)return;
 const t=v.catTime-wink.start;
 if(t>1.2||v.life.phase!=='rest'||v.target||v.scene!=='room'||v.visit||v.quiz||v.flow){winkState.delete(v);return}
 if(t>=1){
  winkState.delete(v);v.life.right=v.cat.x<v.p.x;
  if(wink.blink)roomPhase(v.life,'slowBlink');
  flash(v.name+(wink.blink?'も、ゆっくり目を閉じた。':'は、じっとこちらを見ている。'),2.7);
 }
}
function roomNotice(v){
 if(v.action||v.target||v.intro)return '';
 if(v.quizInvite)return v.name+'のしぐさ、わかるかな？';
 if(walkHint()&&v.day===1&&!v.house.pace?.asking)return '';
 const h=v.house,st=clockViewState.get(v);
 if(v.day>1&&!h.remembered&&!v.quiz&&!v.flow&&v.scene==='room'){
  const pose=morningPose(v);
  const line=pose==='greet'?'ごはんの前に、'+v.name+'が足もとまで迎えに来た。':
   pose==='gaze'&&v.age>1?(v.day<=3?'昨日そばにいたら、今日は'+v.name+'が器の前で待っている。':['今朝も、器の横がひとり分あいている。','',v.name+'が器のそばで、こちらをちらり。'][v.day%3]):
   pose==='glance'?'昨日ひとりで戻った'+v.name+'が、ちらっとこちらを見た。':
   v.prior==='early'&&v.meal==='watch'&&v.wait>3?v.name+'が昨日より少し長く待ってくれている。':'';
  if(line&&st){h.remembered=true;announceRoom(line)}
 }
 if(st?.meal)return v.clock-st.meal.start<2*wallRate?st.meal.name+'は'+st.meal.food+'。':'';
 if(st?.until>v.clock)return st.summary;
 if(h.pace?.asking&&v.holding>0)return v.name+'が足もとを離れない。器は空っぽだ。';
 return '';
}
function showQuizInvite(show){
 const invite=$('reviewInvite');
 if(invite&&invite.hidden===show){
  invite.hidden=!show;invite.innerHTML=show?btn('join-quiz','挑戦する','mint'):'';
 }
}
function reviewFrame(){
 settleQuizInvite(s);
 updateWink(s);trackClock(s);collectMoment(s);
}

// Keep one pose per photo, not a bitmap or the first-discovery replay.
function collectMoment(v){
 if(v.flow||v.visit||v.chore||v.quiz||v.thrill||v.relocation||v.house.flehmen||!['room','hug'].includes(v.scene))return;
 const hug=v.diary.hug,l=v.life;
 const kind=hug?.result||(v.meal==='eat'&&v.remaining<11?'eat':l.phase);
 if(!Object.hasOwn(photoLabels,kind)||hug&&hug.t<1.9||!hug&&kind!=='eat'&&l.time<.85)return;
 const list=(v.house.moments??=[]);
 if(list.length>=3||list.some(m=>m.kind===kind))return;
 socialKeepPhotos(v);
 list.push({kind,day:v.day,house:wallet(v).count,trust:v.contact?.trust??0,cat:residentId(v),clock:Math.floor(v.clock),coat:v.coatId??defaultCoat,stage:ageOf(v)||'adult',frame:pose(v)});
}
function photoImage(m){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=360;
 if(!canvas.toDataURL)return '';
 const old=g,copy=frameState(m.frame,m.day);
 Object.assign(copy,{previewAge:m.stage,previewGender:ownerGender(s),clock:m.clock,coatId:m.coat});
 try{
  g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
  withCatStyle(m.coat,()=>drawMemoryPose(m.frame,copy));
  return '<img src="'+canvas.toDataURL()+'" alt="'+photoLabels[m.kind]+'">';
 }finally{g=old}
}
function pasted(day){return s.diary.photos?.find(p=>p.day===day)}
function photoCard(m){
 return '<figure class="dayShot">'+photoImage(m)+'<figcaption>'+clockMark(m.clock)+'　'+photoLabels[m.kind]+'</figcaption></figure>';
}
let previewMoment=null;
// Refer to the album's original instead of duplicating its raster in the
// room, the pasted pose collection or a social draft. Same game day only.
// Last new discovery of the day. Reuse the recorded pose, never evict a room photo.
const discoveryShots=new WeakMap();
function reviewMoments(){
 const poses=[...(s.house.moments||[])];
 const e=s.diary.album.findLast(x=>x.day===s.day&&x.clock!==undefined&&!x.thrill);
 if(e){
  if(!discoveryShots.has(e)){
   const frames=e.frames;
   const frame=frames.findLast(f=>f[0]==='sniff'&&f[2]&&f[1]<=155)||frames.at(-1);
   discoveryShots.set(e,{kind:'discovery',day:e.day,clock:e.clock,coat:e.coatId??defaultCoat,
    stage:e.stage||'adult',cat:e.cat,house:e.house,trust:e.trust,frame});
  }
  poses.push(discoveryShots.get(e));
 }
 if(s.observations&&typeof albumPages==='function'){
  const shot=albumPages(s).flatMap(p=>p.shots).findLast(x=>x.day===s.day&&x.holiday===true&&x.image);
  if(shot)poses.unshift(shot);
 }
 return poses;
}
// Offer the selected memory once the player has chosen to end arrival day.
// A saved draft can be resumed here, but is never silently replaced.
function arrivalPhoto(){
 if(s.day!==1||!s.gameStart||trial||settings.hints===false||!s.house.moments?.includes(previewMoment)||
    !ownerRoom(s)||s.intro||s.relocation||s.quiz||s.thrill||s.social?.posts.length)return null;
 const ref=socialPhotoKey(previewMoment);
 const draft=s.social?.drafts.find(d=>d.channel===0&&d.refs[0]===ref);
 if(!draft&&(s.social?.drafts.length||workInfo(s).remaining<socialMedia[0].minutes))return null;
 return {ref,id:draft?.id};
}
function photoChooser(){
 const list=reviewMoments();
 if(!list?.length)return '';
 const attached=pasted(s.day);
 if(!list.includes(previewMoment))previewMoment=list[0].holiday?list[0]:list.find(p=>p.kind===attached?.kind)||list[0];
 const manual=previewMoment.holiday===true;
 const share=!manual&&arrivalPhoto();
 const selected=!manual&&attached?.kind===previewMoment.kind,multiple=list.length>1;
 const picture=manual?'<img src="'+esc(previewMoment.image)+'" alt="休日に撮った一枚">':photoImage(previewMoment);
 const caption='撮影 '+clockMark(manual?previewMoment.at:previewMoment.clock)+'　'+(manual?'休日の一枚':photoLabels[previewMoment.kind]);
 const index=multiple?'　'+(list.indexOf(previewMoment)+1)+' / '+list.length:'';
 const status=selected?'手帳に貼りました':attached?'手帳の写真　'+clockMark(attached.clock):'';
 return '<div class="nightPhoto"><h3>今日の一枚'+index+'<small>'+status+'</small></h3>'+
  '<div class="nightFrame">'+(multiple?'<button data-act="shot-prev" aria-label="前の写真">‹</button>':'')+
  '<div aria-live="polite">'+picture+'<span>'+caption+'</span></div>'+
  (multiple?'<button data-act="shot-next" aria-label="次の写真">›</button>':'')+'</div>'+
  (manual?'<small class="nightSaved">写真アルバムに保存済み</small>':
   share?'<div class="welcomeShare">'+btn('pasteShot',selected?'手帳から外す':attached?'貼り替える':'手帳に貼る','mint')+
    btn('shot-welcome',share.id?'下書きの続き':'SNSでお迎え報告')+'</div>':
   btn('pasteShot',selected?'手帳から外す':attached?'この一枚に貼り替える':'この一枚を手帳に貼る','mint'))+'</div>';
}
function changeMoment(id){
 if(id==='shot-welcome'){
  const share=arrivalPhoto();
  if(!share)return;
  if(!share.id&&!socialCommit(v=>{
   share.id=socialCreate(v,0,share.ref,true);
   return !!share.id&&socialText(v,share.id,v.name+'をお迎えしました。');
  }))return;
  welcomePost=share;
  return socialEditor(share.id);
 }
 if(id==='pasteShot'&&reviewMoments().includes(previewMoment)&&!previewMoment.holiday){
  socialKeepPhotos(s);
  const before=s.diary.photos,old=pasted(s.day),length=s.log.length;
  const list=(before||[]).filter(m=>m.day!==s.day);
  if(old?.kind!==previewMoment.kind)list.push({...previewMoment});
  s.diary.photos=list;
  if(old?.kind!==previewMoment.kind&&!s.log.some(l=>l.startsWith(s.day+'日目　')))note(s,'今日の一枚を手帳に貼った。');
  if(!trial&&!save(true)){
   s.log.length=length;s.diary.photos=before;errorPage(problem||'写真を保存できませんでした。');return;
  }
 }else{
  const list=reviewMoments();
  if(!list?.length)return;
  const offset=id==='shot-next'?1:-1;
  previewMoment=list[(list.indexOf(previewMoment)+offset+list.length)%list.length];
 }
 reflection();
}
const clues={
 chatter:'窓の外に、小さなお客さん。',nest:'荷物を開けたら、少し離れて。',idleNap:'爪とぎの上で、うとうと。',
 early:'食卓を離れても、すぐに戻ったら。',called:'ごはん中、背中に視線を感じたら。',stayed:'食べ終えるまで、隣で。',selfReturn:'呼びに来たあと、じっと待ってみる。',alone:'少し離れた方が落ち着く子も。',
 through:'扉の向こうが気になる日。',pass:'開けたのに、あれ？',ignore:'箱の隣も、居心地がいい。',silent:'名前を呼んだら口もとに注目。',pawPause:'歩き始めの一歩に注目。',stare:'ふと、視線が止まった先に。',ankle:'小鳥が飛んでいったあと、足もとに注意。',protest:'窓辺から戻る足音に耳を澄まして。',
 lap:'腰を下ろして、のんびり待とう。',belly:'ひざの上で、すっかり安心。',tail:'かくれんぼ。少しだけ見えてる？',nose:'そっと指を近づけて。',wash:'たっぷりなでた、そのあと。',idleClaws:'丸い爪とぎに立ち寄ったら。',bowlNap:'トイレのあと、丸い場所へ。',bowlClaws:'トイレのあとの寄り道。',flehmen:'気になる匂いをかいだあと。',caught:'ソファの角で怪しい動き。',clue:'ソファに残った跡を調べよう。',checkpoint:'通り道で待っているかも。',grit:'お掃除の前に足もとを見て。',dashOut:'きれいになったトイレのあと。',sideJump:'横を通り過ぎようとすると。',chase:'足音が追いかけてきたら。',again:'追いかけっこのそのあと。',around:'逃げられても反対側へ。',thriller:'お昼寝の途中で不意に。',whiteCat:'台所で粉の袋にご用心。',whiteAgain:'お風呂のあとは台所に注意。'};
function fieldHints(list){
 const known=new Set(list.map(e=>e.id)),h=s.house;
 const ready=id=>!known.has(id)&&
  (!['through','pass'].includes(id)||!['through','pass'].includes(h.door))&&
  (!['bowlNap','bowlClaws','dashOut','grit'].includes(id)||!h.tray||h.sand.length)&&
  (id!=='again'||h.encore||experiencedGames(s).includes('dojo'))&&(!['ignore','nest'].includes(id)||!['ignore','nest'].includes(h.box))&&
  (!['stayed','alone','called','early','selfReturn'].includes(id)||s.meal==='empty'&&
  (id==='alone'?s.range!=='near':id==='stayed'?s.range!=='far':s.range==='near'));
 const ids=[...Object.keys(clues),...Object.keys(endings).filter(id=>!Object.hasOwn(clues,id))].filter(ready).slice(0,3);
 const hint=id=>clues[id]||(id.startsWith('scent-')?'匂いをかいだあと、鼻先と肉球に注目。':id.startsWith('nap')?'寝息の聞こえる距離まで、そっと。':hugs.includes(id)||id==='bellyHug'?'腕の中で、どんなしぐさをするかな。':id.startsWith('worm')?'寝転がったおなかに注目。':'そっと顔を近づけたら。');
 return ids.length?'<h3>まだ見ぬしぐさ</h3>'+ids.map(id=>'<div class="guideHint"><img alt="未発見" src="'+guideShadows[id==='nest'||id==='ignore'?'box':/Nap|^nap|lap|belly/.test(id)?'nap':'bird']+'"><span>？？？<br>'+hint(id)+'</span></div>').join(''):'';
}
