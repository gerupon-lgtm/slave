// The title and meeting are previews. Only the final confirmation creates a home.
let trialMeeting=false,trialLitter=null;
let choiceId='',playerGender='',editedName=false,welcomeAt=0,welcomeFrame=-1;
// Keep the rendered title (including the current canvas frame) under its
// settings, without leaving a second set of active controls or IDs.
function titleBackdrop(next){
 if(!popup.ownerDocument)return;
 if(!next||next==='title'||!fromTitle||trial){
  $('titleBehind')?.remove();
 }else if(menu==='title'&&next==='menu'){
  const panel=popup.querySelector('.welcome');
  if(!panel)return;
  const layer=document.createElement('div');
  layer.id='titleBehind';layer.inert=true;layer.setAttribute('aria-hidden','true');
  for(const el of panel.querySelectorAll('[data-act],[id]')){
   el.removeAttribute('data-act');el.removeAttribute('id');
  }
  layer.append(panel);document.body.append(layer);
 }
}
function welcomeScreen(id,content){
 display(id,'<section class="welcome">'+content+'</section>');
 welcomeAt=performance.now();welcomeFrame=-1;
 drawWelcome(welcomeAt);
 popup.querySelector?.('button')?.focus({preventScroll:true});
}
function drawTitleRoom(v,time,occupied){
   roomBase(v.residence);sofaAndPillow(v);drawGoods(v);dish(54,148,.91,0);
   // A folded blanket waits for the new arrival.
   block(115,206,134,47,'#b04346');block(118,203,128,41,'#f8876d');
   for(let x=127;x<238;x+=13)r(x,233,6,3,cream);
   if(occupied)withCatStyle(v.coatId,()=>{
    shadow(180,226,51*lifeSize(v),8);cat(180,225,Math.floor(time*3)%8,lifeSize(v),false,ageOf(v));
   });
}
const titleMark='<h2 class="homeLogo">下僕<span>の</span>日常<small>猫 と 暮 ら す 日 々</small></h2>';
// Use the same destination on the title, after an interruption and in the guide.
function playContext(){
 if(typeof holidayActive==='function'&&holidayActive(s)){
  const a=s.holidayPlay;
  if(a.phase==='tidy')return ['休日のお片づけ','持ち上げたものを、光る場所へ。'];
  if(a.phase==='done')return ['休日のお片づけ','最後に出てきたのは、パズルのピース。'];
  return ['休日の'+holidayNames[a.hobby],a.phase==='noon'?'お昼の続きから。':'もう夕方。猫は何をしているかな？'];
 }
 if(s.jigsaw)return [jigTitle(s.jigsaw),jigCaption(s.jigsaw)||'作業の続きから再開します。'];
 if(s.clinic&&clinicAway(s))return ['動物病院','診察の続きから再開します。'];
 if(s.visit?.kind==='guest')return [s.visit.phase==='arrive'?'玄関':guestName(s,s.visit.i),guestCaption(s,s.visit)];
 if(s.visit)return [careVisits[s.visit.kind].title,visitCaption(s.visit)];
 if(s.quiz)return [s.name+'クイズ',quizCaption(s)];
 if(dojoOffer(s))return ['勝負の誘い',challengeText(dojoOffer(s))];
 const j=s.relocation;
 if(j)return [j.reason==='tour'?'散策':'引っ越し',relocationCaption(s)];
 if(s.thrill)return ['猫スリラー','猫のダンスを見届けよう。'];
 if(s.flow?.kind==='dawn')return ['部屋','もうすぐ朝。今日も一緒に過ごそう。'];
 if(s.flow?.kind==='dusk')return ['部屋','おやすみなさい。次の朝を迎えます。'];
 if(s.flow)return ['ごはん',flowCaption(s.flow)];
 if(s.scene==='kitchen')return ['台所',kitchenSummary(s.kitchen)];
 if(s.match?.receive)return ['猫と下僕とラリーと',receiveHelp];
 if(s.match)return [s.match.mole?'下僕、そこ！':s.match.ball?'バウンドキャッチボール':'ねこぱんち道場',matchCaption(s.match)];
 if(s.scent)return ['匂いをかぐ画面',scentCaption(s.scent)];
 if(s.scene==='toy')return ['猫じゃらし',s.toy.phase==='hold'?'捕まえた！　横に引いてみよう。':'羽を動かして猫の反応を見よう。'];
 if(s.scene==='food')return ['ごはん',s.meal==='empty'?'「器に出す」でごはんを用意しよう。':'器を見て、ごはんを足すか決めよう。'];
 if(s.scene==='pet')return ['なでる画面','頭や背中をやさしくなぞってみよう。'];
 if(s.scene==='hug')return ['抱っこ',hugCaption()];
 if(s.scene==='sniff')return ['猫吸い',sniffCaption()];
 if(s.chore==='scoop')return ['トイレ掃除',s.house.bits?'砂の固まりをタップしてすくおう。':'砂を左右にならそう。'];
 if(s.chore==='vacuum')return ['掃除','掃除機で床の砂を吸い取ろう。'];
 if(s.chore==='mop')return ['掃除','モップで白い足跡を拭こう。'];
 if(inLap(s))return ['部屋','膝の上でひと休み。床をタップすると立てます。'];
 const story=storyCaption(s);
 if(story)return ['部屋',story];
 if(busyKitchen(s.kitchen))return ['部屋','台所の続きは、赤いお鍋をタップ。'];
 if(typeof holidayAvailable==='function'&&holidayAvailable(s))return ['部屋','休日は「時間を進める」から、夕方までのんびり。'];
 if(s.meal==='done')return ['部屋','食事はおしまい。「'+dayActionLabel()+'」で一日を振り返れます。'];
 return ['部屋',s.meal==='empty'?(walkHint()||restingCaption()):'ごはんの時間。そばにいてほしいかな？'];
}
function resumeCaption(current){
 const [place,hint]=playContext();
 const phase=s.life.phase;
 let where=place,detail=hint;
 if(s.house.flehmen){where='匂いをかいでいるところ';detail=flehmenCaption(s.house.flehmen)}
 else if(s.scene==='room'&&!s.flow&&!s.quiz&&!s.thrill&&!s.relocation&&!s.chore&&!dojoOffer(s)){
  const story=roomStories[phase];
  const nap=roomDaylight(s.clock/3600%24)?'お昼寝中':'ひと眠り中';
  const action={floorRun:'フローリングを疾走中',floorSlide:'スライディング中',
   tatamiScratch:'畳で爪とぎ中',doorWait:'扉の前でお願い中',toDoor:'扉へ移動中',
   toTray:'トイレへ移動中',digging:'砂かけ中',relief:'トイレの途中',
   boxWait:'空き箱を調査中',inBox:'箱の中でひと休み',bowlSleep:nap,
   fetch:'猫じゃらしを取りに行くところ',carry:'猫じゃらしを運んでいるところ',
   wash:'毛づくろい中',scratch:'ソファで爪とぎ中'}[phase];
  where=phase==='pillow-nap'?'クッションで'+nap:story?.[0]||action||(mealInProgress(s)?'ごはんの途中':place);
  if(phase!=='rest'||mealInProgress(s)||s.target)detail=current||hint;
  if(story&&detail===where)detail=story[1];
 }
 return 'つづきから　'+where+(detail?'\n'+detail:'');
}
function resumePanel(){
 const [place,hint]=playContext();
 const when=[Math.floor(s.clock/3600)%24,Math.floor(s.clock/60)%60].map(n=>String(n).padStart(2,'0')).join(':');
 const defer=s.scene==='kitchen'&&!s.thrill&&!s.kitchen.wiping&&busyKitchen(s.kitchen);
 return '<div class="resumeNote"><b>'+when+'　'+esc(place)+'</b>'+esc(hint||'')+'</div>'+
  btn('continue','つづきから','sun')+(defer?btn('deferKitchen','あとで続ける・部屋へ'):'');
}
function title(){
 trialMeeting=false;trialLitter=null;
 fromTitle=true;choiceId=draftName=playerGender='';editedName=false;
 const status=started?'<p><b>'+esc(s.name)+'</b>と暮らす、'+s.day+'日目。</p><small>'+dwelling(s).name+'</small>'+resumePanel():
  blocked?'<p>記録を読み取れません。元のデータは残しています。</p>':
  '<p>あなたは、この子の下僕です。</p>'+btn('meet','子猫に会いにいく','sun');
 welcomeScreen('title','<div class="homeView"><canvas id="welcomeArt" width="360" height="276" aria-hidden="true"></canvas>'+
  titleMark+'<div class="demoHint" hidden><span>お手本</span><b></b></div></div>'+
  '<div class="welcomeBody">'+status+
  '<div class="row titleActions">'+btn('menu','設定・復元')+'<a href="guide.html">はじめてガイド</a></div>'+
  '<div class="row">'+sceneSoundButton()+'</div>'+
  '<div class="titleFoot"><small>シクミラボ <bdi>v@VER@</bdi></small>'+(testEdition?btn('lab','検証メニュー　›','link'):'')+'</div></div>');
}
// Keep the first meeting in this edition's preferences until a home exists.
// The adopted cat carries its own sex across exports, imports and coat changes.
function meetingSex(id){
 if(trialMeeting){trialLitter??=litters[settings.litterIndex]??litters[drawLitterIndex()];return trialLitter[id]}
 if(!Number.isInteger(settings.litterIndex)||!litters[settings.litterIndex]){
  settings.litterIndex=drawLitterIndex();
  try{gameStorage().setItem(config,JSON.stringify(settings))}catch{}
 }
 return litters[settings.litterIndex][id];
}
function meetKittens(){
 const buttons=Object.entries(kittens).map(([id,k])=>
  btn('choose-'+id,(choiceId===id?'✓ ':'')+coatFor(k.coat).label+
   '<span class="kittenSex">'+catSexLabel(meetingSex(id))+'</span><small>'+k.place+'</small>','mint'));
 welcomeScreen('meet','<h2>どの子を迎えよう？</h2>'+
  '<div class="litter"><canvas id="welcomeArt" width="360" height="196" aria-hidden="true"></canvas>'+
  '<div class="row">'+buttons.join('')+'</div></div>'+
  '<div class="welcomeBody"><p>靴ひもにじゃれる子、毛糸を追う子。<br>棚の下からも、こちらを見てる。</p>'+
  btn('back',trialMeeting?'最初から試すに戻る':'タイトルに戻る','link')+'</div>');
 const art=popup.querySelector?.('#welcomeArt');
 if(art)art.onclick=e=>{
  const bounds=art.getBoundingClientRect();
  const index=Math.floor(3*(e.clientX-bounds.left)/bounds.width);
  popup.querySelectorAll('.litter button')[index]?.click();
 };
}
function nameKitten(id){
 choiceId=id;
 const k=kittens[id];
 welcomeScreen('naming','<h2>なんて呼ぼう？</h2>'+
  '<canvas id="welcomeArt" width="360" height="144" aria-hidden="true"></canvas>'+
  '<div class="welcomeBody"><p>'+k.place+'の'+coatFor(k.coat).label+'　<b>'+catSexLabel(meetingSex(id))+'</b></p>'+
  '<label>名前<input id="catname" maxlength="8" autocomplete="off" value="'+esc(editedName?draftName:k.suggestion[meetingSex(id)])+'"></label>'+
  '<label>下僕の性別<select id="playerGender">'+[['','決めずに進む'],['male','男性'],['female','女性']].map(([v,label])=>
   '<option value="'+v+'"'+(v===playerGender?' selected':'')+'>'+label+'</option>').join('')+'</select></label>'+
  (started||trialMeeting?'':'<label class="startDate">お迎え記念日<input id="startDate" type="date" required min="1900-01-01" max="9900-12-31" value="'+financeDate()+'"></label>')+
  welcomeGift()+'<div id="nameError" role="alert"></div>'+(started||trialMeeting?'<small>試遊中の変更は保存されません。</small>':'')+btn('begin',started||trialMeeting?'お迎えを試す':'この子を迎える','sun')+btn('meet','子猫を選び直す','link')+'</div>');
 $('catname').oninput=()=>{editedName=true};
 $('playerGender').onchange=e=>{playerGender=e.target.value;welcomeFrame=-1};
}
function drawWelcome(now){
 const canvas=popup.querySelector?.('#welcomeArt');
 if(!canvas)return;
 const time=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?1.6:Math.max(0,now-welcomeAt)/1000;
 const frame=Math.floor(time*12);
 if(frame===welcomeFrame)return;
 welcomeFrame=frame;
 const previous=g;
 try{
  g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
  if(menu==='tutorial')drawLesson(time);
  else if(menu==='compare'){
   const v=sampleHome;
   if(sampleLogo)drawTitleRoom(v,time,true);
   else withCatStyle(v.coatId,()=>drawRoom({...v,catTime:time}));
  }else if(menu==='title'){
   drawTitlePreview(canvas,time);
  }else if(menu==='meet')drawLitter(time);
  else if(menu==='naming'){
   r(0,0,360,144,'#ffda95');r(0,109,360,35,'#e69a58');
   g.save();g.translate(84,124);g.scale(1.72,1.72);
   human({p:{x:0,y:0},life:{phase:'rest'},look:true,cat:{x:221},adoption:{gender:playerGender}});
   g.restore();shadow(224,126,45,7);
   withCatStyle(kittens[choiceId].coat,()=>cat(224,126,Math.floor(time*3)%8,.82));
  }
 }finally{g=previous}
}
function drawLitter(t){
 r(0,0,360,196,'#ffdf9e');
 for(let i=0;i<360;i+=20)r(i,0,3,77,'#f7c989');
 block(-3,65,366,13,'#b96543');
 for(let i=0;i<6;i++){
  r(0,78+i*22,360,22,i%2?'#f6ab66':'#ffbf77');
  r(0,78+i*22,360,2,'#d7804b');
  for(let j=0;j<4;j++)r(j*100+35*(i%3),80+i*22,2,20,'#d7804b');
 }
 // Books above a dark cubby.
 block(244,48,114,111,'#ab5c3f');block(250,62,102,90,'#563445');
 for(let i=0;i<7;i++)block(251+14*i,12+4*(i%3),14,40-4*(i%3),[aqua,red,cream,gold][i%4]);
 block(240,47,123,13,'#ee9554');
 const step=Math.floor(t*3)%8,wave=Math.sin(t*3);
 const kitten=(id,x,y,f,right=false)=>withCatStyle(kittens[id].coat,()=>{
  shadow(x,y,37,6);cat(x,y,f,.77,right);
 });
 // The nearest kitten trots up, then bats the loose lace.
 const u=smooth(t,0,1.25);
 kitten('lace',77-19*u,104+49*u,u<1?8+Math.floor(t*10)%4:wave>.5?19:step);
 block(-6,155,40,35,'#4267a6');block(-7,179,44,11,cream);
 for(let i=0;i<3;i++)r(4+i*7,158,3,10,cream);
 shape([24,161,39,169,52,159+wave*6,68,166],null,ink,5);
 shape([24,161,39,169,52,159+wave*6,68,166],null,cream,2);
 const ball=181+26*Math.sin(t*1.9);
 kitten('yarn',179+10*wave,129,Math.abs(wave)>.8?17:step,ball>179);
 shape([138,167,155,172,ball,157],null,red,3);
 oval(ball,152,15,15,red);shape([ball-11,148,ball,153,ball+10,145],null,'#ffac94',3);
 kitten('shelf',302-7*Math.sin(t*1.4),144,step);
 block(242,147,118,13,'#dc854b');
}

// Only the trial copy carries the requested age. Never age the saved cat.
let sampleHome,sampleLogo;
function compareHome(){
 const current=normal??s;
 const v=sampleHome=fresh(current.name);
 sampleLogo=false;
 v.residence='studio';
 v.coatId=current.coatId??defaultCoat;
 if(current.adoption){
  const {id,gender,catSex}=current.adoption;
  v.adoption={id,gender,catSex,stage:'kitten'};
 }
 v.previewAge=current.adoption?.stage??'adult';
 v.cat={x:228,y:238};v.p={x:162,y:224};v.life.pause=8;
 welcomeScreen('compare','<h2>成長と住まいを見比べる</h2>'+
  '<div class="roomSample"><canvas id="welcomeArt" width="360" height="360" aria-hidden="true"></canvas>'+
  '<div id="sampleMark" hidden>'+titleMark+'</div></div>'+
  '<div class="welcomeBody">'+btn('homeLogo','タイトルで見る','link')+
  '<label>毛柄<select id="sampleCoat">'+Object.entries(catCoats).map(([id,c])=>'<option value="'+id+'"'+(id===v.coatId?' selected':'')+'>'+c.label+'</option>').join('')+'</select></label>'+
  '<label>住まい<select id="housePick">'+homeIds.map(id=>'<option value="'+id+'">'+residences[id].name+'</option>').join('')+'</select></label>'+
  '<label>成長段階<select id="agePick">'+
  Object.entries(growth).map(([id,a])=>'<option value="'+id+'"'+(id===v.previewAge?' selected':'')+'>'+a.label+'</option>').join('')+
  '</select></label><small>試遊中の変更は保存されません。</small>'+
  btn('tryHome','この部屋で遊ぶ','sun')+btn('back','検証メニューへ','link')+'</div>');
 $('sampleCoat').onchange=e=>{v.coatId=e.target.value;welcomeFrame=-1};
 $('housePick').onchange=e=>{v.residence=e.target.value;welcomeFrame=-1};
 $('agePick').onchange=e=>{v.previewAge=e.target.value;welcomeFrame=-1};
}

function toggleSampleLogo(){
 sampleLogo=!sampleLogo;
 $('sampleMark').hidden=!sampleLogo;
 $('welcomeArt').height=sampleLogo?276:360;
 popup.querySelector('[data-act="homeLogo"]').textContent=sampleLogo?'部屋に戻す':'タイトルで見る';
 welcomeFrame=-1;
 drawWelcome(performance.now());
}

// The guide uses a separate canvas. No simulated taps or changes to the saved room.
const firstSteps=[
 ['床をタップして歩こう','青い服の人があなたです。床をタップして猫のそばへ。猫は自由に動きます。','猫を１回タップして、どんな反応をするか見てみましょう。'],
 ['ごはんを出そう','「ごはん」を押して、器が大きく映ったら「器に出す」をタップ。','食べるのをやめたら、少し離れたり「しぐさ」の「猫を見る」「目をそらす」を試したりしてみましょう。'],
 ['そっと、なでてみよう','猫を２回続けてタップするか「なでる」を押して、頭や背中をゆっくりなぞります。','食事中になでたり猫じゃらしで遊んだりすると、ごはんはひと休み。部屋に戻ると再開します。'],
 ['ねこぱんち道場','初回は猫の誘いに「勝負を受ける」。遊んだあとは「あそぶ」から。速さを選んで「○○と遊ぶ」を押します。','「準備中…」から長押しできます。「Fight!」まで押し続けて手を開き、「！」が出たら離します。'],
 ['猫と下僕とラリーと','足もとにボールが転がってきたら遊びのお誘い。遊んだあとは「あそぶ」→「猫と下僕とラリーと」。',receiveHelp],
 ['今日のことを手帳に','「手帳」で今日の出来事を確認。今日を振り返って「おやすみなさい」で次の朝へ。食事前はごはんを出すか見送るか選べます。','続きはまた今度、というときは右下の「中断」で保存できます。']
];
let lesson=0;
function tutorial(page=0){
 lesson=page;
 const destination=s.flow?.kind==='dawn'?'朝を迎える':playContext()[0]+'に戻る';
 const [title,body,hint]=firstSteps[page],last=page===firstSteps.length-1;
 welcomeScreen('tutorial','<div class="lesson"><canvas id="welcomeArt" width="360" height="144" aria-hidden="true"></canvas>'+
  '<div class="welcomeBody"><small>'+esc(s.name)+'との暮らし　'+(page+1)+' / '+firstSteps.length+'</small>'+
  '<h2 tabindex="-1">'+title+'</h2><p>'+esc(body.replace('○○',()=>s.name))+'</p><p class="tip">'+esc(trial&&last?trialNotice:hint)+'</p>'+
  '<div class="row">'+(page?btn('lesson-prev','前へ'):'')+btn(last?'lesson-end':'lesson-next',last?destination:'次へ','sun')+'</div>'+
  (last?'<small>「遊び方」からいつでも読めます</small>':btn('lesson-end','スキップして'+destination,'link'))+'</div></div>');
 popup.querySelector?.('h2')?.focus({preventScroll:true});
}
function drawLesson(t){
 const f=Math.floor(t*3)%8;
 r(0,0,360,144,'#ffdf9e');
 for(let x=0;x<360;x+=24)r(x,0,3,72,'#f7c989');
 block(-3,68,366,12,'#b96543');
 for(let i=0;i<3;i++){
  r(0,80+22*i,360,22,i%2?'#f6ab66':'#ffbf77');
  r(0,80+22*i,360,2,'#d7804b');
  for(let x=30+60*(i%2);x<360;x+=120)r(x,82+22*i,2,20,'#d7804b');
 }
 const x=[267,226,190,245,282,239][lesson],size=[.56,.77,.98,.83,.71,.76][lesson];
 shadow(x,126,55*size,7);
 const beat=t%2.4;
 const swipe=lesson===3&&beat>.96&&beat<1.52;
 withCatStyle(s.coatId,()=>cat(x,125,swipe?Math.min(25,21+Math.floor((beat-.96)*9)):f,size));
 if(lesson===0){
  const dx=Math.min(75,(t%4)*32);
  g.save();g.translate(65+dx,120);g.scale(1.38,1.38);
  human({p:{x:0,y:0},life:{phase:'rest'},look:true,cat:{x:221},adoption:s.adoption,catTime:t,target:dx<75?{x:75}:null});
  g.restore();
  block(160,116,26,10,gold);
  const y=86+Math.round(4*Math.sin(4*t));
  r(170,y,6,17,ink);for(let i=0;i<4;i++)r(163+2*i,y+13+2*i,20-4*i,3,ink);
 }else if(lesson===1)dish(119,108,1.55,1);
 else if(lesson===2){
  const y=26+Math.round(4*Math.sin(t*3));
  for(const [a,b,w,h] of [[0,0,8,9],[12,0,8,9],[3,6,14,6],[6,12,8,4],[8,16,4,3]])r(101+a,y+b,w,h,red);
 }else if(lesson===3){
  const pose=Math.round(8*smooth(beat,.1,.45)*(1-smooth(beat,1,1.18)));
  g.drawImage(hands,pose%3*180,Math.floor(pose/3)*128,180,128,31,34,153,109);
  if(swipe){block(169,18,22,32,gold);r(178,23,4,13,ink);r(178,40,4,4,ink)}
 }else if(lesson===4){
  const u=Math.min(1,beat/2),x=68+176*(1-Math.abs(2*u-1));
  const hit=beat>=1.9;
  g.save();g.lineWidth=5;g.strokeStyle=hit?'#08776d':ink;
  g.beginPath();g.arc(68,102,23,0,Math.PI*2);g.stroke();g.restore();
  const y=102-34*Math.abs(Math.sin(2*Math.PI*u));
  shadow(x,126,12,3);oval(x,y,11,11,ink);oval(x,y,9,9,red);oval(x-3,y-3,3,3,cream);
  if(hit){block(57,32,22,32,gold);r(66,37,4,13,ink);r(66,54,4,4,ink)}
 }else{
  block(75,44,84,74,aqua);block(81,49,72,63,cream);
  for(let y=58;y<104;y+=11){r(74,y,12,5,ink);r(96,y,43,3,'#ce9469')}
  r(130,93,10,27,red);
 }
}

// Paint only the title illustration. No game ticks, simulated inputs or save writes.
function demoFinger(x,y,age){
 g.save();g.translate(Math.round(x),Math.round(y));
 if(age<.55){
  g.strokeStyle=cream;g.lineWidth=3;g.beginPath();g.arc(0,0,9+age*31,0,Math.PI*2);g.stroke();
 }
 // A small outlined pixel glove. Its fingertip marks the contact point.
 const shape=['  ##      ',' #..#     ',' #..#     ',' #..###   ',' #..#..## ',' #.....#.#','##.......#','#........#',' #.......#','  #.....# ','  ####### ','  #+++++# ','  ####### '];
 shape.forEach((row,j)=>[...row].forEach((p,i)=>{
  if(p!==' ')r(i*3-9,j*3,3,3,p==='#'?ink:p==='+'?gold:cream);
 }));
 g.restore();
}
const demoShots=[
 {duration:7},
 {duration:5,hint:'床をトン。そばに行こう',paint:demoWalk},
 {duration:7,hint:'器をトン。ごはんの時間',paint:demoMeal},
 {duration:4,hint:'猫をトントン。なでよう',paint:demoDoubleTap},
 {duration:5,hint:'頭から背中へ、そっと',paint:demoStroke},
 {duration:6,hint:'猫じゃらしで遊ぼう',paint:demoWand}
];
const demoCycle=demoShots.reduce((total,shot)=>total+shot.duration,0);
function demoFrame(time){
 let t=time%demoCycle,index=0;
 while(t>=demoShots[index].duration)t-=demoShots[index++].duration;
 const shot=demoShots[index],round=Math.floor(time/demoCycle);
 const hint=index===2&&t>=2.45?'大きな器をもう一度トン':shot.hint;
 // The double tap flows directly into the close-up.
 const alpha=Math.min(index===4||time<.4?1:smooth(t,0,.38),
  index===3?1:1-smooth(t,shot.duration-.38,shot.duration));
 return {shot,t,hint,alpha,round};
}
function drawTitlePreview(canvas,time){
 const {shot,t,hint,alpha,round}=demoFrame(time);
 const label=popup.querySelector('.demoHint'),logo=popup.querySelector('.homeLogo');
 canvas.parentElement.style.opacity=alpha;
 logo.hidden=!!hint;label.hidden=!hint;
 if(!hint){drawTitleRoom(s,t,started);return}
 if(label.lastElementChild.textContent!==hint)label.lastElementChild.textContent=hint;
 const age=started?ageOf(s)||'adult':'kitten';
 withCatStyle(s.coatId,()=>shot.paint(t,round,age,growth[age].size));
}
function demoWalk(t,round,age,size){
 roomBase(s.residence);dish(54,148,.91,0);
 const u=smooth(t,1.3,3.35),reply=t>3.45;
 shadow(250,212,36*size,6);
 cat(250,212,reply&&round%3===1?30:Math.floor(3*t)%8,.73*size,false,age);
 human({p:{x:68+117*u,y:187+26*u},life:{phase:'rest'},cat:{x:250},look:true,
  adoption:s.adoption,catTime:t,target:u>0&&u<1?{x:185}:null});
 if(t>.5&&t<1.95)demoFinger(185,213+16*(1-smooth(t,.5,1.15)),Math.max(0,t-1.15));
 if(reply&&round%3===0)bubble('にゃっ',248,112);
}
function demoMeal(t,round,age,size){
 const zoom=smooth(t,1.35,2.45),scale=1+.68*zoom;
 const fill=Math.max(0,t-3.22),walkIn=smooth(t,3.75,5.35);
 const x=245-105*zoom-(86-39*size)*walkIn,y=211-58*zoom;
 g.save();g.translate(54+32*zoom,148+64*zoom);g.scale(scale,scale);g.translate(-54,-148);
 roomBase(s.residence);
 shadow(x,y,32*size,5);
 const moving=zoom>0&&zoom<1||walkIn>0&&walkIn<1;
 const bite=walkIn===1&&(round%3!==2||t>6.05);
 cat(x,y,bite?(t%.46<.16?20:17):moving?8+Math.floor(t*10)%4:Math.floor(3*t)%8,.83*size,false,age);
 // Use the actual spoon, food and bowl, anchored to the room's dish.
 g.translate(54,148);g.scale(.91/1.85,.91/1.85);g.translate(-87,-296);
 drawMeal({meal:'empty',flow:{kind:'pour',t:fill}});
 g.restore();
 if(t>.42&&t<1.33)demoFinger(54,148+14*(1-smooth(t,.42,.93)),Math.max(0,t-.93));
 if(t>2.58&&t<3.6)demoFinger(86,210+16*(1-smooth(t,2.58,3.18)),Math.max(0,t-3.18));
}
function demoDoubleTap(t,round,age,size){
 const zoom=smooth(t,1.95,3.45),scale=1+zoom;
 g.save();g.translate(224-39*zoom,207+23*zoom);g.scale(scale,scale);g.translate(-224,-207);
 roomBase(s.residence);dish(54,148,.91,0);
 shadow(224,207,44*size,5);cat(224,207,Math.floor(t*3)%8,.745*size,false,age);
 g.restore();
 if(t>.65&&t<1.95){
  const first=t-1.25,second=first-.25;
  const lift=first<0?18*(1-smooth(t,.65,1.25)):second<0?13*Math.sin(Math.PI*first/.25):0;
  demoFinger(215,207-24*size-lift,Math.max(0,second>=0?second:first));
 }
}
function demoStroke(t,round,age,size){
 const z=1.49*size,caught=round%4===1&&t>3.06;
 g.save();g.translate(185,230);g.scale(2,2);g.translate(-224,-207);roomBase(s.residence);g.restore();
 if(caught){
  g.save();g.translate(185,220);g.scale(size,size);g.translate(-180,-202);
  drawKickCat(t-3.06+grabTime,round%8===5,false,false);
  g.restore();return;
 }
 shadow(185,230,88*size,10);
 cat(185,230,t>.85?30:Math.floor(t*3)%8,z,false,age);
 if(t>.55&&t<4.25){
  const u=(1-Math.cos(Math.max(0,t-.85)*Math.PI*3/3.4))/2;
  // Follow the forehead and shoulders in sprite coordinates, including kittens.
  demoFinger(185+z*(-30+48*u),230-z*(55-19*smooth(u,.1,.7)),Math.max(0,t-.85));
 }
 if(t>2&&round%3!==2&&round%4!==1)heart(72,104-8*Math.sin(t*3));
}
function demoWand(t,round,age,size){
 roomBase(s.residence);
 const ignore=round%3===2,jump=ignore?0:smooth(t,2.68,3.23);
 const shake=36*Math.sin(5*Math.max(0,t-.8))*(1-smooth(t,2.2,2.8))+(ignore?27*Math.sin(4*t)*smooth(t,2.8,3.4):0);
 const a={...tipFor(132+shake,288),phase:t<.8?'wait':'watch',right:false,timer:t-3.23};
 const b=shaft(a),direct=wandMode()==='direct',grip=direct?b:b.h;
 // Keep the chosen grip and its contact point visible in the shorter title canvas.
 g.save();g.translate(0,wandMode()==='top'?-14:-54);
 wandBase(a,t,b);
 if(jump===1){
  // Keep the caption in screen coordinates above the paws.
  g.save();g.translate(b.x,b.y);g.scale(size,size);
  clutch(a,{x:0,y:0,angle:b.angle,h:{x:b.h.x-b.x,y:b.h.y-b.y}},t);
  g.restore();
  if(a.timer<.85)bubble('がしっ！',b.x+68,b.y-86*size+32);
 }else{
  const x=254+(b.x+44*size-254)*jump,y=215+(b.y+14-215)*jump;
  const frame=ignore&&t>2.2?31:jump?22+Math.floor(jump*3):t>.8?16:Math.floor(t*3)%8;
  shadow(x,y,52*size,8);cat(x,y-43*Math.sin(jump*Math.PI),frame,size,false,age);
  plume(b);
  if(ignore&&t>3.3)bubble('……',244,145);
 }
 if(t>.38&&t<4.25)demoFinger(grip.x,grip.y,Math.max(0,t-.8));
 g.restore();
}
