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
 if(a.phase==='warn')sound(710);
 if(a.phase==='review')handEffect('swish');
 if(a.phase==='award')handEffect('caught');
 if(a.phase==='point'){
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
 if(!a||matchLocked(a)||!['ready','end'].includes(a.phase))return;
 stopBuzz();music.stop(false);lastCare='';
 prepareMatchVoice();
 s.match=newMatch(a.speed,a.plan==='review'?'':a.plan);matchPhase(s.match,'intro');save();
}
function challengeText(kind){
 return {gateDuel:'足首に、ちょいっ。ここを通りたければ勝負！',againDuel:'横っ跳びで戻ってきた。もう一戦？',
  chaseDuel:'追いついた！　今度は手を狙ってる。',kickDuel:'ケリケリの次は、ねこぱんち？'}[kind];
}
function challengePanel(kind){
 const pass=kind==='gateDuel'?'通り過ぎる':kind==='kickDuel'?'なでる画面へ':'見送る';
 return '<div class="versus"><span>下僕</span><b>VS</b><span>'+esc(s.name)+'</span></div>'+
  row(btn('acceptDuel','勝負を受ける','sun'),btn('passDuel',pass))+
  '<small class="duelNote">ねこぱんち道場　・　そのまま待つと見送り</small>';
}
function matchAction(id){
 if(id==='passDuel'||id==='acceptDuel'){
  if(!popup.open&&dojoOffer(s)){
   if(id==='passDuel')passDuel(s);
   else if(enterMatch(s)){stopBuzz();keys.clear();press=null}
   until=0;save();
  }
  return true;
 }
 if(['trialMatch','trialBored'].includes(id)){
  const v=fresh(s.name);beginPet(v,'quiet');enterMatch(v,id==='trialBored'?'bored':'finish');startTrial(v);return true;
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
 if(a.phase==='end')return matchLocked(a)?'<div class="welcome">勝負あり！</div>':
  row(btn('leave','部屋へ'),btn('beginMatch','もう一回','sun'));
 if(a.phase==='leave')return '<div class="welcome">……すたすた。</div>';
 return '<button id="handPad" data-act="handHold" class="holdPad" disabled></button>'+
  row(matchLocked(a)?'<button disabled>切り上げる</button>':btn('leave','切り上げる'),btn('menu','ひとやすみ'));
}
// Keep pointer capture across the countdown and the start of the next hand.
function updateHandPad(a){
 const pad=$('handPad');if(!pad)return;
 const disabled=!a.held&&!handAvailable(a);
 let label;
 if(reviewing(a))label='判定待ち';
 else if(matchLocked(a))label='勝負あり！';
 else if(disabled)label='準備中…';
 else if(nextHandPending(a)){
  label=(a.held?'次のパー　受付済み':'次のパーを押しておく')+
   '\n次の一本まで '+nextHandSeconds(a)+' 秒　'+(a.held?'離すと取消':'長押しで待機');
 }else if(a.phase==='intro'&&a.held)label='パー　受付済み\nそのまま長押し';
 else label=a.held?'パー　手を開く\n離すと手を引く':'グー　手を閉じる\n押し続けて手を出す';
 const style='holdPad '+(a.held?'mint':'sun');
 if(pad.disabled!==disabled)pad.disabled=disabled;
 if(pad.className!==style)pad.className=style;
 if(pad.textContent!==label)pad.textContent=label;
}
function matchCaption(a){
 if(a.phase==='reviewDive')return 'かわした！';
 if(a.phase==='review')return a.t<.55?'かわした！':'審議中……\n'+s.name+'は前足をなめている。';
 if(a.phase==='verdict')return '爪の先が触れていたそうです。\n'+s.name+'に１本！　あと'+Math.ceil(verdictTime-a.t)+'秒で見送り';
 if(a.phase==='objection')return a.t<.8?'下僕は異議を申し立てた。':s.name+'は反対の前足をなめ始めた。';
 if(a.phase==='award')return '判定確定　'+s.name+'に１本！';
 if(a.phase==='ready')return 'ねこぱんち道場　３本先取\n手を開いて待つ。「！」で離すと、かわせる。';
 if(a.phase==='end')return a.cat===3?s.name+'の勝ち！\n満足度 ＋１　下僕の幸福度 ＋１':'下僕の勝ち！　……そっぽを向かれた。';
 if(a.phase==='leave')return s.name+'は あきた。　勝敗なし';
 if(a.phase==='point')return a.early?'グーが早かった！':a.miss?'かわした！　……むすっ。':a.kind==='double'?'ぺしぺしっ！　これでも１本。':a.kind==='bite'?'かぷっ！':'ぺしっ！';
 return ({intro:a.t<fightCue?'いざ、勝負。':'Fight!',invite:'長押しで手を出そう。',stalk:'じーっ。',warn:'じり、じり……',fake:'ぴくっ。',pounce:a.miss?'スカッ！':'！',hop:'ぴょんっ！'})[a.phase];
}
function isHandPad(e){return e.target.closest?.('[data-act]')?.dataset.act==='handHold'}
document.addEventListener('pointerdown',e=>{
 if(!s.match||!isHandPad(e)||e.isPrimary===false)return;
 e.target.setPointerCapture?.(e.pointerId);handDown(e.pointerId);
});
document.addEventListener('pointerup',e=>handUp(e.pointerId));
document.addEventListener('pointercancel',e=>handUp(e.pointerId,true));
document.addEventListener('contextmenu',e=>{if(isHandPad(e))e.preventDefault()});
