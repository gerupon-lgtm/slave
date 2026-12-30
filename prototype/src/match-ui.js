const speeds=['ゆっくり','ふつう','すばやい'];
const handEffects=new Map();
let handSource=null;
function handEffect(id,delay=0){
 if(!effectsEnabled()||!audio||popup.open||document.hidden)return;
 try{
  if(!handEffects.has(id)){
   const pcm=effectSamples(id),fx=audio.createBuffer(1,pcm.length,24000);
   fx.copyToChannel(pcm,0);handEffects.set(id,fx);
  }
  const src=audio.createBufferSource();src.buffer=handEffects.get(id);
  src.connect(gameOutput());playShort(src,audio.currentTime+delay,src.buffer.duration);
 }catch{}
}
// Approved take B. Schedule both clips from one Web Audio downbeat, so the
// gap is independent of frame rate, download order and the animation clock.
let introSources=null;
function stopIntroCalls(){
 if(!introSources)return;
 for(const src of introSources)src.stop();
 introSources=null;
}
function scheduleIntroCalls(origin,voice,output){
 if(introSources)return;
 const group=introSources=new Set();
 // File start offsets from the B audition at 44.1 kHz, including the
 // 45 ms musical pickup. Ready is 2.5 beats in and Fight is 6 beats in.
 for(const [id,offset] of [['ready',44389],['fight',103754]]){
  const at=origin+offset/44100;
  if(audio.currentTime>at)continue;
  voice(id).then(buffer=>{
   // A late cue must never follow a restart, mute or the next word.
   if(!buffer||group!==introSources||document.hidden||audio.currentTime>at+.04)return;
   const src=audio.createBufferSource(),gain=audio.createGain();
   src.buffer=buffer;gain.gain.value=.46;
   src.connect(gain);gain.connect(output);
   group.add(src);
   src.onended=()=>{group.delete(src);src.disconnect();gain.disconnect()};
   src.start(at);
  }).catch(()=>{}); // A missing file does not block the other cue or the match.
 }
}
async function speakMatch(a,id){
 if(!effectsEnabled()||!audio?.decodeAudioData)return;
 try{
  const buffer=await music.voice(id);
  if(a!==s.match||popup.open||document.hidden||!effectsEnabled()||
   a.phase!=='end'||a.t>.44)return;
  const src=audio.createBufferSource(),gain=audio.createGain();
  gain.gain.value=.46;src.connect(gain);gain.connect(gameOutput());src.buffer=buffer;
  playShort(src,audio.currentTime,buffer.duration);
 }catch{}
}
function matchCues(phase){
 const a=s.match;if(!a)return;
 if(a.phase==='intro'&&!introSources&&effectsEnabled()&&audio?.decodeAudioData){
  // Wait for the BGM clock unless only effects are enabled or loading timed out.
  const origin=settings.bgm!==false&&music.track==='dojo'?music.origin:null;
  if(origin!==null||settings.bgm===false||a.load>=1.2){
   scheduleIntroCalls(origin??audio.currentTime-a.t-.045,id=>music.voice(id),gameOutput());
  }
 }
 if(phase==='intro'&&a.phase!=='intro')stopIntroCalls();
 if(phase===a.phase)return;
 if(a.mole&&a.phase==='pop')sound(710);
 if(a.phase==='occupy')handEffect('swish');
 if(a.phase==='catEarly')handEffect('slap');
 if(a.phase==='catInquiry')handEffect('swish');
 if(a.phase==='catClear')sound(880);
 if(a.phase==='moleHit')handEffect(a.mole.result==='early'?'early':a.miss?'safe':'slap');
 if(a.phase==='warn')sound(710);
 if(a.phase==='review')handEffect('swish');
 if(a.phase==='award')handEffect('caught');
 if(a.ball&&a.phase==='returnBall')handEffect('slap');
 if(a.ball&&a.phase==='toss')handEffect('swish');
 if(a.ball&&a.phase==='point')handEffect(a.miss?'safe':'early');
 if(!a.mole&&!a.ball&&a.phase==='point'){
  if(a.early)handEffect('early');
  else if(a.miss){handEffect('swish');handEffect('safe',.135)}
  else{
   handEffect(a.kind==='bite'?'bite':'slap');
   if(a.kind==='double')handEffect('second',.27);
   handEffect('caught',a.kind==='double'?.46:.19);
   if(settings.vibe)navigator.vibrate?.(a.kind==='double'?[22,245,19]:25);
  }
 }
 if(a.phase==='end')speakMatch(a,a.me===3?'win':'lose');
 save();
}
function handDown(source){
 if(!s.match||popup.open||handSource!==null)return;
 if(s.match.ball){ballInput();return}
 if(holdHand(s.match)){handSource=source;updateHandPad(s.match);unlockScore();save()}
}
function handUp(source,cancel=false){
 if(source!==handSource)return;
 handSource=null;
 if(!s.match)return;
 if(cancel)pauseHand(s.match);else pullHand(s.match);
 updateHandPad(s.match);
 save();
}
function prepareMatchVoice(){
 if(effectsEnabled()&&audio?.decodeAudioData)for(const id of ['ready','fight','win','lose'])music.voice(id).catch(()=>{});
}
function startHand(){
 const a=s.match;
 if(!a||matchLocked(a)||!['ready','end','retired'].includes(a.phase))return;
 stopBuzz();music.stop(false);lastCare='';
 prepareMatchVoice();
 if(a.mole){s.match=newMole(a.speed);nextMole(s.match,'',Math.random,s.nature);save();return}
 if(a.ball){s.match=newBall(a.speed);matchPhase(s.match,'serveBall');save();return}
 s.match=newMatch(a.speed,a.plan==='review'?'':a.plan);
 if(a.phase==='ready'&&a.polished){s.match.polished=true;delete s.life.lastClaws}
 matchPhase(s.match,'intro');save();
}
function challengeText(kind){
 if(kind==='rollBall'){
  if(s.life.time<rollArrives)return 'ボールがこっちに、ころころ。';
  return s.life.time>rollFetch?'あっ、もう取りに来た！':'足もとにボール。遊ぶ？';
 }
 return {karuta:'ソファの下から絵札が１枚。カルタで遊ぶ？',moveMole:'荷解き中の箱から前足が！　勝負する？',boxMole:'箱の穴から、ちょいっ。指で勝負する？',sofaMole:'ソファの下にネズミ！　先に取れる？',
  bedMole:'布団がもぞもぞ。下僕のつま先を狙ってる！',wandMole:'勝負する？　持ち手を動かすと遊びを続けます。',
  gateDuel:'足首に、ちょいっ。ここを通りたければ勝負！',againDuel:'横っ跳びで戻ってきた。もう一戦？',
  chaseDuel:'追いついた！　今度は手を狙ってる。',kickDuel:'ケリケリの次は、ねこぱんち？'}[kind];
}
function challengePanel(kind){
 if(kind==='karuta')return row(btn('acceptDuel','カルタで遊ぶ','sun'),btn('passDuel','見送る'))+
  '<small class="duelNote">そのまま待つと見送り</small>';
 const pass=kind==='gateDuel'?'通り過ぎる':kind==='kickDuel'?'なでる画面へ':'見送る';
 return '<div class="versus"><span>下僕</span><b>VS</b><span>'+esc(s.name)+'</span></div>'+
  row(btn('acceptDuel','勝負を受ける','sun'),btn('passDuel',pass))+
  '<small class="duelNote">'+(kind==='rollBall'?'猫と下僕とラリーと':moleOffers.includes(kind)?'下僕、そこ！':'ねこぱんち道場')+'　・　そのまま待つと見送り</small>';
}
function matchAction(id){
 if(id==='passDuel'||id==='acceptDuel'){
  if(!popup.open&&dojoOffer(s)){
   if(id==='passDuel')passDuel(s);
   else if(dojoOffer(s)==='karuta'){openKaruta();return true}
   else if(enterMatch(s)){stopBuzz();keys.clear();press=null}
   until=0;save();
  }
  return true;
 }
 if(['trialMatch','trialBored'].includes(id)){
  const v=fresh(s.name);beginPet(v,'quiet');enterMatch(v,id==='trialBored'?'bored':'finish');startTrial(v);return true;
 }
 if(/^hole-[012]$/.test(id)){moleInput(Number(id.at(-1)));return true}
 if(id==='ballGame'||id==='moleGame'){
  if(s.scene==='pet'&&!dojoOffer(s)&&enterMatch(s)){
   stopBuzz();press=null;until=0;s.match=id==='moleGame'?newMole():newReceive();save();
  }
  return true;
 }
 if(id==='dojo'){
  if(enterMatch(s)){stopBuzz();press=null;until=0;save()}return true;
 }
 if(!s.match||popup.open)return false;
 if(id==='objectPoint'||id==='acceptPoint'){
  if(s.match.phase==='verdict'){
   if(id==='objectPoint')matchPhase(s.match,'objection');
   else {judgeHand(s);matchCues('verdict');return true}
   save();
  }
  return true;
 }
 if(id==='ballInput'){ballInput();return true}
 if(id==='beginMatch'){startHand();return true}
 if(id.startsWith('speed-')&&s.match.phase==='ready'){
  const n=Number(id.slice(-1));if(speeds[n])s.match.speed=n;save();return true;
 }
 if(id==='leave'){
  if(!matchLocked(s.match)){stopBuzz();exitMatch(s);dayReadyAt=performance.now()+420;save()}
  return true;
 }
 return id==='handHold';
}
function matchPanel(a){
 if(reviewing(a)){
  const options=a.phase==='verdict'?btn('acceptPoint','見送る')+btn('objectPoint','異議あり！','sun'):
   '<button disabled>'+(a.phase==='objection'?'再審議中……':'判定待ち')+'</button>';
  return '<div class="row reviewOptions">'+options+'</div>'+row(btn('menu','ひとやすみ'));
 }
 if(a.phase==='ready')return row(...speeds.map((v,i)=>btn('speed-'+i,v,i===a.speed?'mint':'')))+
  row(btn('leave','もどる'),btn('beginMatch',esc(s.name)+'と遊ぶ','sun'));
 if(a.phase==='retired')return row(btn('leave','部屋へ'),btn('beginMatch','もう一回','sun'));
 if(a.phase==='end')return matchLocked(a)?'<div class="welcome">勝負あり！　結果を確認中…</div>':
  row(btn('leave','部屋へ'),btn('beginMatch','もう一回','sun'));
 if(a.phase==='leave')return '<div class="welcome">……すたすた。</div>';
 if(a.mole){
  const live=a.phase==='pop';
  return '<div class="row molePads">'+['左','中央','右'].map((name,i)=>
   '<button id="molePad'+i+'" data-act="hole-'+i+'" '+(live?'class="mint"':a.phase==='watchHoles'?'':'disabled')+'>'+name+'</button>').join('')+'</div>'+
   row(matchLocked(a)?'<button disabled>判定中…終了不可</button>':btn('leave','切り上げる'),btn('menu','ひとやすみ'));
 }
 if(a.ball)return '<button id="ballPad" data-act="ballInput" class="holdPad"></button>'+
  row(matchLocked(a)?'<button disabled>判定中…終了不可</button>':btn('leave','切り上げる'),btn('menu','ひとやすみ'));
 return '<button id="handPad" data-act="handHold" class="holdPad" disabled></button>'+
  row(matchLocked(a)?'<button disabled>判定中…終了不可</button>':btn('leave','切り上げる'),btn('menu','ひとやすみ'));
}
// Keep pointer capture across the countdown and the start of the next hand.
function updateHandPad(a){
 if(a.mole){
  if(a.speed===0&&a.phase==='pop'){
   const hint=moleHint(a);
   for(const i of moleSlots){
    const pad=$('molePad'+i);if(!pad)continue;
    const label=['左','中央','右'][i]+(hint===i?'！':'');
    if(pad.textContent!==label){pad.textContent=label;pad.className=hint===i?'sun':'mint'}
   }
  }
  return;
 }
 if(a.ball){updateBallPad(a);return}
 const pad=$('handPad');if(!pad)return;
 const disabled=!a.held&&!handAvailable(a);
 let label;
 if(reviewing(a))label='判定待ち';
 else if(matchLocked(a))label='勝負あり！';
 else if(disabled)label='準備中…';
 else if(nextHandPending(a)){
  label=(a.held?'次のパー　受付済み':'次のパーを押しておく')+
   '\n次の一本まで '+nextHandSeconds(a)+' 秒　'+(a.held?'離すと取消':'長押しで待機');
 }else if(a.phase==='intro'&&a.t<fightCue)label=a.held?'長押し受付済み\nそのまま長押し':'準備中…\n長押しで待機';
 else if(a.phase==='intro'&&a.held)label='パー　受付済み\nそのまま長押し';
 else label=a.held?'パー　手を開く\n離すと手を引く':'グー　手を閉じる\n押し続けて手を出す';
 const style='holdPad '+(a.held?'mint':'sun');
 if(pad.disabled!==disabled)pad.disabled=disabled;
 if(pad.className!==style)pad.className=style;
 if(pad.textContent!==label)pad.textContent=label;
}
function matchCaption(a){
 if(a.receive)return receiveHelp;
 if(a.mole){
  if(a.phase==='verdict')return '先に触ったのは猫だそうです。\nあと'+Math.ceil(verdictTime-a.t)+'秒で見送り';
  if(a.phase==='review')return '審議中……　前足を確認しています。';
  if(a.phase==='award')return '判定確定　'+s.name+'に１点！';
  if(!reviewing(a))return moleCaption(a);
 }
 if(a.ball&&!reviewing(a)&&a.phase!=='award')return ballCaption(a);
 if(a.ball&&a.phase==='verdict')return '捕る前に床に触れたそうです。\n'+s.name+'に１点！　あと'+Math.ceil(verdictTime-a.t)+'秒で見送り';
 if(a.ball&&a.phase==='award')return '判定確定　'+s.name+'に１点！';
 if(a.phase==='reviewDive')return 'かわした！';
 if(a.phase==='review')return a.t<.55?(a.ball?'キャッチ！':'かわした！'):'審議中……\n'+s.name+'は前足をなめている。';
 if(a.phase==='verdict')return '爪の先が触れていたそうです。\n'+s.name+'に１本！　あと'+Math.ceil(verdictTime-a.t)+'秒で見送り';
 if(a.phase==='objection')return a.t<.8?'下僕は異議を申し立てた。':s.name+'は反対の前足をなめ始めた。';
 if(a.phase==='award')return '判定確定　'+s.name+'に１本！';
 if(a.phase==='ready')return 'ねこぱんち道場　３本先取\n準備中から長押し。「！」で離してかわそう。';
 if(a.phase==='end')return a.cat===3?s.name+'の勝ち！\n'+['まだ、じっと手を見ている。','満足そうに目を細めた。','ぴょん、ぴょん！　うれしそう。'][a.me]:'下僕の勝ち！　……そっぽを向かれた。';
 if(a.phase==='leave')return s.name+'は あきた。　勝敗なし';
 if(a.phase==='point')return a.early?'グーが早かった！':a.miss?'かわした！　……むすっ。':a.kind==='double'?'ぺしぺしっ！　これでも１本。':a.kind==='bite'?'かぷっ！':'ぺしっ！';
 if(a.phase==='intro'&&a.polished&&a.t<fightCue)return 'バリバリボウルで爪とぎ完了。準備は万全です。';
 return ({intro:a.t<fightCue?'いざ、勝負。':'Fight!',invite:'長押しで手を出そう。',stalk:'じーっ。',warn:'じり、じり……',fake:'ぴくっ。',pounce:a.miss?'スカッ！':'！',hop:'ぴょんっ！'})[a.phase];
}
function isHandPad(e){return e.target.closest?.('[data-act]')?.dataset.act==='handHold'}
document.addEventListener('pointerdown',e=>{
 if(!s.match||e.isPrimary===false)return;
 const id=e.target.dataset?.act;
 if(id?.startsWith('hole-')&&!e.target.disabled){
  e.preventDefault();moleInput(Number(id.at(-1)));return;
 }
 if(e.target.id==='ballPad'){
  e.preventDefault();ballInput();return;
 }
 if(!isHandPad(e))return;
 // The pad may be rebuilt when a hybrid device switches input type.
 // Keep capture on the panel, which survives both that change and Fight.
 $('panel').setPointerCapture?.(e.pointerId);handDown(e.pointerId);
});
document.addEventListener('pointerup',e=>handUp(e.pointerId));
document.addEventListener('pointercancel',e=>handUp(e.pointerId,true));
document.addEventListener('lostpointercapture',e=>handUp(e.pointerId,true));
document.addEventListener('contextmenu',e=>{if(isHandPad(e))e.preventDefault()});

const ballHelp='投げたら、返球が左の輪に入った瞬間にタップ。前足だけ動いたら待とう。画面・ボタン・スペースキーで遊べます。';
function ballInput(){
 const a=s.match;
 if(!a?.ball||popup.open)return;
 const before=a.phase;
 if(before==='serveBall')throwBall(a);
 else reachBall(a);
 if(a.phase!==before){unlockScore();matchCues(before);hud()}
}
function updateBallPad(a){
 const pad=$('ballPad');if(!pad)return;
 const serve=a.phase==='serveBall',now=canCatch(a);
 const disabled=!serve&&!canReachBall(a);
 const label=serve?'ボールを投げる':now?'いま！　キャッチ！':disabled?matchFinal(a)?'勝負あり！':a.phase==='walkOff'?'お見送り中…':a.phase==='point'||a.phase==='award'?'次の球を準備中…':'判定中…':'手を出す\n輪に入ったらタップ';
 const style='holdPad '+(now?'mint':serve?'sun':'');
 if(pad.disabled!==disabled)pad.disabled=disabled;
 if(pad.className!==style)pad.className=style;
 if(pad.textContent!==label)pad.textContent=label;
}
function ballCaption(a){
 switch(a.phase){
 case 'ready':return 'バウンドキャッチボール　３点先取\n返球が左の輪に入ったらタップ！';
 case 'serveBall':return 'ボールを投げよう。\n前足だけのフェイントに注意！';
 case 'toss':return 'ぽーん。';
 case 'aim':return s.name+'はボールを狙っている。';
 case 'returnBall':return canCatch(a)?'いま！':a.ball.kind==='drive'?'速い！':'ころころ……';
 case 'caught':case 'checkCatch':return 'キャッチ！';
 case 'fumble':return a.early?'お手つき！　まだ早い。':'あっ、取り逃した！';
 case 'point':return a.miss?'ナイスキャッチ！　下僕に１点。':(a.early?'お手つき！':'取り逃した！')+'　'+s.name+'に１点。';
 case 'claim':return 'ぎゅっ。ボールは猫のもの。\n手を出さずに待とう。';
 case 'passBall':return '返すと見せかけて、毛づくろい。\n手を出さずに待とう。';
 case 'walkOff':return s.name+'はボールを置いて行ってしまった。';
 case 'retired':return a.cat>a.me?'リードしたまま帰った。'+s.name+'の勝ち！':'猫が飽きて、勝負はおあずけ。';
 case 'end':return a.cat===3?s.name+'の勝ち！　お見事。':'下僕の勝ち！　……大人げない。';
 }
}

const moleX=[67,180,293];
const moleHelp='３点先取。「ゆっくり」は押せる穴とボタンに黄色の「！」が出ます。猫の前足が届く前に先取り。２連取すると両手で狙ってきます。「ふつう」以上では１試合に最大１回、猫が本気で素早く狙います。先に押せば下僕の１点。猫が見つめる印の穴は予約済み。ネズミが出たら穴か下のボタンをタップ。予告中に押すとフライングで猫に１点。猫が先に飛び出したら、審議が入っても双方０点で仕切り直し。PCは左から１・２・３。先着１点、同時は猫の１点。前足を叩くと猫に２点、空振りは猫に１点。前足が引いた同じ穴からネズミが出ることも。ごくまれに、台で寝てしまったら猫の勝ち！　猫の顔は見送り、手を狙われたら前足が引くまで待ちます。';
function moleInput(i){
 const a=s.match;
 if(popup.open||!a?.mole)return;
 const before=a.phase;
 hitMole(a,i);
 if(a.phase!==before){unlockScore();matchCues(before);hud()}
}
function moleCaption(a){
 const b=a.mole;
 if(a.phase==='ready')return '下僕、そこ！　３点先取\n'+(a.speed===0?'黄色の「！」が出たらネズミをタップ。':'ネズミをタップ。前足を叩くと猫に２点。');
 if(b.result==='sleep')return a.phase==='end'?'猫の特権！　盤面を占拠した'+s.name+'の勝ち！':
  a.t<1?'あっ、台の上に……':'穴が全部ふさがって、勝負続行不能！';
 if(a.phase==='end')return (a.me===3?'下僕':s.name)+'の勝ち！';
 if(a.phase==='catEarly'){
  if(a.t<.85)return s.name+'、フライング！';
  if(b.falseStart==='inquiry')return '下僕「お手つきだよね？」';
  return a.t<2?'下僕「……今のは？」':s.name+'「……」';
 }
 if(a.phase==='faceReturn')return 'ひょこっ。うまく見送った！';
 if(a.phase==='catInquiry')return '猫による審議……';
 if(a.phase==='catClear')return a.t<1?'判定「問題なし」':'下僕「ですよね。」';
 if(b.result==='decoy')return 'それは前足！　猫に２点。';
 if(a.phase==='watchHoles'&&decoyUp(a))return '前足だ！　ネズミが出るまで待とう。';
 if(a.phase==='watchHoles')return 'まだ待って！　'+['左','中央','右'][b.reserved]+'は猫が予約中。';
 if(a.phase==='pop'){
  if(b.echo)return '同じ穴からネズミ！　いま！';
  if(b.burst)return '本気のひと振り！　先にタップ！';
  if(b.fumble&&a.t>=moleStrike(a))return '猫が空振り！　今がチャンス！';
  if(b.double)return '両手で来る！　ネズミをタップ！';
  if(b.kind==='face')return '猫の顔！　手を出さずに待とう。';
  if(b.kind==='pin'&&a.t<.56)return '手を狙っている！　待って……';
  return b.kind==='block'?'両前足でふさいだ！　ネズミはどこ？':'ネズミをタップ！';
 }
 if(b.result==='early')return 'フライング！　お手つきで猫に１点。';
 if(b.burst&&b.result==='carry')return 'あっという間に、くわえてすたすた。猫に１点！';
 if(b.burst&&b.result==='first')return '本気の猫より速い！　下僕に１点！';
 if(b.result==='first'&&b.chase)return '下僕が先！　今度は手を狙ってる。';
 return {first:'下僕が先！　１点獲得。',tie:'同時！　猫に１点。',empty:'空振り！　猫に１点。',paw:'前足にタッチ！　猫に２点。',late:'猫が先！　猫に１点。',carry:'ネズミをくわえて、すたすた。猫に１点。',face:'それは猫の顔！　猫に１点。',pin:'手を押さえられた！　猫に１点。'}[b.result];
}
