const soundedHugs=new WeakSet();
const $=id=>document.getElementById(id),stage=$('stage'),popup=$('popup');
let g=stage.getContext('2d');
const key=(typeof trialStorage==='undefined'?testEdition:trialStorage)?'sikumilab.cat-days.run.1':'sikumilab.cat-days.home.1',config=key+'.options',backup=key+'.previous';
let s=fresh(),trial=null,normal=null,started=false,problem='',blocked=false,settings={keepScreen:true,sound:true,vibe:true,audioDefault:1};
let last=0,savedAt=0,banner='',until=0,press=null,audio=null,menu='',lastPanel='',lastEvent='',keys=new Set();
let cardTrial=false;
let pendingTap=null,tapSeries=null,previousScene='',dayReadyAt=0;
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function btn(id,label,style=''){
 if(!testEdition&&['lab','checks','purpose','retry','replay','flehmenRates','thrillerRates'].includes(id))return '';
 if(['sound','vibe','bgm','effects','keepScreen','hints','captions'].includes(id)&&label.endsWith(' 入'))label='✓ '+label;
 if(id.startsWith('speed-')&&style==='mint')label='✓ '+label;
 if(id.startsWith('bonus-')&&id!=='bonus-later'||['scent-paw','scent-nose','catGuide','estate-own','guest-hold','guest-wait'].includes(id))style='mint';
 if(['back','scent-back','leave','menu','visit-back','guideBack'].includes(id)&&style==='mint')style='';
 return '<button data-act="'+id+'" class="'+style+'">'+label+'</button>';
}
const row=(...items)=>'<div class="row">'+items.join('')+'</div>';
const heading=t=>'<h2>'+t+'</h2>';
function stopShortSounds(){
 stopIntroCalls();
 for(const src of shortSounds)src.stop();
 shortSounds.clear();
}
function stopBuzz(){
 stopEventCue();
 stopRaceMusic();
 stopThriller();
 currentStamp=null;handSource=null;pauseHand(s.match);
 stopShortSounds();
 stopScore();stopCrunch();
 stopPurr(true);
 if(settings.vibe&&(s.scene==='pet'||s.scene==='toy'||s.scene==='match'))navigator.vibrate?.(0);
}
// Presentation time is never saved or charged to a timed event.
let resumeHold=null;
const resumeSeconds=3;
function resumeBoard(){
 if(!trial&&started&&!s.gameStart&&typeof askGameDate==='function')return askGameDate();
 if(clinicAway(s))return clinicMenu();
 close();
 if(!trial)resumeDoorstep(s);
 blend=null;viewOwner=null;lastView='';
 resumeHold={home:s,left:resumeSeconds};
 drawLive(performance.now());hud();
}
function readingResume(v){return !!resumeHold&&resumeHold.home===v}
function dismissResume(){
 // Both the resume text and a quiet afternoon last until the next input.
 const feed=roomFeeds.get(s);
 if(feed)delete feed.afternoon;
 if(!resumeHold)return;
 resumeHold=null;last=0;
}
// Discovery and stamp time follow the game clock. The two real-time
// notices need their remaining display time preserved across nested dialogs.
let pausedToasts=null;
function pauseToasts(){
 if(pausedToasts)return;
 const now=performance.now(),letter=transferNotices.get(s);
 const live=[letter,activeBonus?.home===s?activeBonus:null].filter(t=>t?.until>now);
 if(live.length)pausedToasts={now,live};
}
function resumeToasts(){
 if(!pausedToasts)return;
 const delay=performance.now()-pausedToasts.now;
 for(const t of pausedToasts.live)t.until+=delay;
 pausedToasts=null;
}
function display(k,html,phoneRoute){
 if(k!=='social'&&typeof welcomePost!=='undefined')welcomePost=null;
 if(typeof titleBackdrop==='function')titleBackdrop(k);
 if(typeof dismissLetterBanner==='function')dismissLetterBanner();
 if(!popup.open)pauseToasts();
 pauseRoomNotice();
 if(menu==='book'&&k!=='book')rememberJournal(k);
 if(k!=='restore')pendingRestore=null;
 if(menu==='songs'&&k!=='songs')stopSong();
 dismissResume();
 $('pawFlight').hidden=true;
 stopThriller();
 clearMedia(k);
 viewing=null;
 if(!welcoming(k)||!welcoming(menu))music.stop(!welcoming(menu),k==='estate'?.18:musicRelease);
 if(!popup.open&&k!=='title')stopBuzz();
 const changed=popup.open&&(menu!==k||k==='tutorial');
 if(testEdition&&trial&&currentCheck&&/^(clinic|eco)-/.test(currentCheck.id)&&
    ['clinic','finance','work','offer','privacy','watch','fire','social','fan','nyasa'].includes(k))
  html+=btn('check-result','判定を見る','link');
 menu=k;keys.clear();tapSeries=null;pendingTap=null;releasePointer();popup.innerHTML=html;
 popup.classList?.toggle?.('roomMenu',[
  'mealChoice','earlyNight','holiday','holidayStop','careMenu','playMenu','gestureMenu','gripMenu','clinic',
  'jigCrafts','jigChoose','jigRecords','jigHelp','jigReplace','day','book','catProfile','catGuide','card',
  'menu','coatPicker','coatSaved','coatError','credits','songs'
 ].includes(k));
 if(typeof formatPhone==='function')formatPhone(k,phoneRoute);
 if(typeof holidayLinkButtons==='function')holidayLinkButtons();
 if(k==='title')popup.querySelector?.('button')?.setAttribute('autofocus','');
 if(!popup.open)showDialog();
 else if(changed)for(const child of popup.children||[])revealPage(child);
 popup.scrollTop=0;last=0;
}
function close(){
 if(typeof welcomePost!=='undefined')welcomePost=null;
 if(typeof holidayLink!=='undefined')holidayLink=null;
 if(typeof titleBackdrop==='function')titleBackdrop('');
 resumeToasts();
 if((menu==='book'||journalView)&&typeof pauseGuestArrival==='function')pauseGuestArrival(s);
 if(typeof resetPhone==='function')resetPhone();
 pendingRestore=null;
 if(menu==='songs'){stopSong();previewSongs=false}
 stopThriller();
 journalView=null;
 clearMedia();
 // A dialog can uncover the same panel without changing the camera.
 if(popup.open&&panelOwner===s&&!['resume','suspended','title','tutorial'].includes(menu)){
  panelView='dialog';
 }
 viewing=null;menu='';hideDialog();last=0;lastPanel='';until=0;
 if(s.flow)draw(s);
}
const recentWords=new WeakMap();
function recallWords(){
 const lines=recentWords.get(s);
 if(!lines?.length||popup.open||s.scene!=='room'||s.flow||s.chore||workDesk(s)||dojoOffer(s))return;
 display('recall',heading('さっきのひと言')+lines.map(line=>'<p>'+esc(line).replaceAll('\n','<br>')+'</p>').join('')+btn('back','部屋に戻る','mint'));
}
function flash(msg,duration=1.65){banner=msg;until=performance.now()+1000*duration}
// The room shares one caption. Keep announcements separate from immediate
// button feedback, and count only the frames in which they could be read.
const roomFeeds=new WeakMap();
function roomFeed(){
 let feed=roomFeeds.get(s);
 if(!feed||feed.day!==s.day){
  feed={day:s.day,queue:[],shownAt:null,
   guide:{active:'',food:0,dish:s.day===1?2200:0,door:0,water:8000}};
  roomFeeds.set(s,feed);
 }
 return feed;
}
function pauseRoomNotice(){
 const feed=roomFeeds.get(s);
 if(feed){feed.shownAt=null;feed.guide.active=''}
}
function announceRoom(text,seconds=3,stillRelevant){
 roomFeed().queue.push({text,left:1000*Math.max(3,seconds),stillRelevant});
}
function roomAnnouncement(visible,now){
 const feed=roomFeed(),queue=feed.queue;
 if(queue.length&&feed.shownAt!==null){
  queue[0].left-=Math.min(100,now-feed.shownAt);
  if(queue[0].left<=0)queue.shift();
 }
 feed.shownAt=null;
 // The door can be answered while the previous announcement is still up.
 // Do not replay a chime for a visitor who has already left or come inside.
 const door=s.guests?.bell?.i??(s.guests?.gone?-1:null);
 if(door!==feed.door){feed.door=door;feed.chime=''}
 if(door!==null){
  const chime=doorNotice(s);
  // canStamp pauses during the chime. Use the door's own three-second
  // clock so this line never replays after the promotion or a visit.
  if(chime&&s.diary.stamp&&door>=0){
   if(feed.chime===chime){
    const queued=queue.findIndex(line=>line.text===chime);
    if(queued>=0)queue.splice(queued,1);
   }
   feed.chime=chime;
   return visible?chime:'';
  }
  if(chime&&chime!==feed.chime){
   feed.chime=chime;
   announceRoom(chime,3,()=>feed.door===door);
  }
 }
 while(queue[0]?.stillRelevant&&!queue[0].stillRelevant())queue.shift();
 if(!visible||!queue.length||popup.open||document.hidden)return '';
 if(!popup.classList?.contains('leaving'))feed.shownAt=now;
 return queue[0].text;
}
const shortSounds=new Set();
function playShort(src,at,duration){
 shortSounds.add(src);
 src.onended=()=>shortSounds.delete(src);
 src.start(at);src.stop(at+duration);
}
function sound(pitch=450){
 if(!effectsEnabled())return;
 try{
  audio??=new AudioContext();audio.resume();
  let tone=audio.createOscillator(),volume=audio.createGain(),t=audio.currentTime;
  tone.type='triangle';tone.frequency.value=pitch;tone.frequency.linearRampToValueAtTime(pitch*1.43,t+.095);
  volume.gain.setValueAtTime(.09,t);volume.gain.exponentialRampToValueAtTime(.001,t+.17);
  tone.connect(volume).connect(gameOutput());playShort(tone,t,.18)
 }catch{}
}
// Full-day replays use the calendar, work and invitations, but startTrial
// still isolates their save. Individual event samples keep their own clocks.
function lifeReplay(){return !!trial&&!currentCheck&&!cardTrial&&!!s.gameStart}
function morningPreview(){return typeof morningTrial!=='undefined'&&!!morningTrial}
function gameStorage(){
 return morningPreview()?morningTrial.storage:localStorage;
}
// Measure compact JSON in UTF-16 units, as in localStorage. A new revision
// or a fractional clock on resume must not push a full record over the limit.
const saveLimit=1024*1024;
const resumeNumbers=['revision','saved','clock','deferred','lead'];
// Leave room for the new household records without consuming space from a
// legacy save at its exact limit. Never exempt unrelated or unknown fields.
const householdLimit=256*1024,observationLimit=512*1024;
function fitsSave(v,raw=JSON.stringify(v)){
 if(raw.length<=saveLimit)return true;
 const digits=resumeNumbers.reduce((n,k)=>n+String(v[k]).length,0);
 const media=typeof watchStorageSize==='function'?watchStorageSize(v):watchMediaSize(v);
 if(media>watchLimit||raw.length-digits-media/2>saveLimit+householdLimit+(v.observations?Math.min(observationLimit,JSON.stringify(v.observations).length):0))return false;
 const {finance,work,freeBonus,living,closet,company,watch,notices,reunion,calendar,editSpent,social,nyasa,fan,privacy,offer,fire,clinic,firstMeeting,observations,gameStart,legacyDates,inbox,bulletins,holidayPlay,tvDeck,tvLastRelay,puzzleResume,...base}=v;
 return JSON.stringify(base).length-digits<=saveLimit;
}
// A finite JS number takes at most 25 characters. Only exports carry songs.
function saveFileLimit(){
 return saveLimit+householdLimit+observationLimit+watchLimit/2+25*resumeNumbers.length+JSON.stringify({unlockedSongs:songKeys}).length;
}
const tooLarge='記録が大きすぎて復元できません。今の記録はそのままです。';
// Keep the exact record we loaded or wrote, before any in-memory upgrades.
// Two tabs can each produce revision N+1 with different contents.
let lastRecord=null;
const uncheckedSave='保存内容をまだ確認できていません。';
function readRecord(storage,expected){
 // One retry for a transient read error. Never retry the write itself.
 try{
  const raw=storage.getItem(key);
  if(raw!==null||expected==null)return raw;
 }catch{}
 return storage.getItem(key);
}
function matchesRecord(raw,state){
 if(lastRecord?.owner===s)return lastRecord.raw===raw&&state.revision===lastRecord.revision;
 return raw===null?state.revision===0:state.revision>0&&JSON.parse(raw).revision===state.revision;
}
function stopForConflict(raw){
 blocked=true;problem=raw?'端末の記録が更新されました':'端末の記録が見つかりません';
 return false;
}
function checkRecord(storage,state){
 const raw=readRecord(storage,lastRecord?.owner===s?lastRecord.raw:null);
 if(!matchesRecord(raw,state))return stopForConflict(raw);
 if(lastRecord?.owner===s&&lastRecord.unchecked){
  lastRecord.unchecked=false;
  if(problem===uncheckedSave)problem='';
 }
 return {raw};
}
// setItem is synchronous. After it succeeds, keep the transaction in memory
// even if verification throws. The next write still requires an exact match.
function writeRecord(storage,previous,record,verify=true){
 const {raw}=record;
 storage.setItem(key,raw);
 let unchecked=false;
 if(verify){
  let actual;
  try{actual=readRecord(storage,raw)}catch{unchecked=true}
  if(!unchecked&&actual!==raw){
   if(actual===previous)throw Error('Write was not applied');
   return stopForConflict(actual);
  }
 }
 lastRecord={...record,unchecked};
 problem=unchecked?uncheckedSave:'';
 return true;
}
function interruptedSave(){
 return blocked&&started&&!trial&&!morningPreview();
}
function checkOtherScreen(){
 if(started&&!blocked&&!trial&&!morningPreview()){
  try{checkRecord(gameStorage(),s)}catch{} // Storage errors are handled by save().
 }
 return interruptedSave();
}
function conflictRecord(){
 try{
  const v=JSON.parse(gameStorage().getItem(key));
  if(v&&valid(v))return v;
 }catch{}
 return null;
}
function showSaveConflict(){
 const latest=conflictRecord();
 const label=v=>esc(v.name)+'　'+v.day+'日目 '+workAt(workClock(v));
 display('saveError','<div class="saveConflict">'+heading('この画面の保存を停止しました')+
  (latest?'<p>端末の記録が更新されました。別の画面で遊んでいる場合は、そちらで続けてください。</p>'+
   '<p>この画面　'+label(s)+'<br>端末の保存　'+label(latest)+'</p>':
   '<p>端末の記録を確認できません。画面を閉じる前に、今の記録を書き出してください。</p>')+
  btn('dump','この画面の記録を書き出す','mint')+
  (latest?'<small>読み直すと、この画面の未保存分は失われます。</small>'+btn('reloadLatest','端末の記録を読み直す'):'')+
  btn('menu','設定と保存へ','link')+'</div>');
}
function save(verify=false,state=s){
 if(trial||!started||blocked)return;
 try{
  // Retrying an unchanged manual suspension needs only a read. Never
  // acknowledge a new draft, or any further play, as the previous write.
  if(verify&&state===s&&lastRecord?.owner===s&&lastRecord.unchecked&&lastRecord.raw===JSON.stringify(s)){
   return !!checkRecord(gameStorage(),state);
  }
  state.saved=Math.max(state.saved,Date.now());
  const next={...state,revision:state.revision+1};
  if(!valid(next)){problem='保存できません';return}
  const raw=JSON.stringify(next);
  if(!fitsSave(next,raw)){problem='記録が保存容量の上限を超えました';return}
  const storage=gameStorage(),prior=checkRecord(storage,state);
  if(!prior||!writeRecord(storage,prior.raw,{owner:s,revision:next.revision,raw},verify))return;
  state.revision=next.revision;return true;
 }catch{problem='端末保存不可・設定で書き出し'}
}
function suspendGame(){
 if(trial||fromTitle||!started||popup.open&&!['menu','saveError','clinic'].includes(menu))return;
 if(recording){flash('録画を停止してから中断できます。');return}
 // Settle held controls before taking the same snapshot used for a cold launch.
 keys.clear();pendingTap=null;releasePointer();pauseHand(s.match);
 if(!save(true)||lastRecord?.unchecked){
  if(interruptedSave())return showSaveConflict();
  return display('saveError',heading('中断できませんでした')+
   '<p>'+esc(problem)+'</p><p>まだ画面を閉じずに、今の記録を書き出してください。</p>'+
   (blocked?'':btn('suspend','もう一度保存する','mint'))+
   btn('dump','今の記録を書き出す','sun')+btn('back','遊びに戻る'));
 }
 const [place]=playContext();
 if(morningPreview()){
  display('suspended',heading('試遊を中断しました')+
   '<p>このタブで再開できます。閉じたり読み込み直したりすると試遊の記録は消えます。</p>'+
   btn('continue','試遊を再開する','mint')+btn('lab-finish','試遊を終了'));
  screenLight.sync();return;
 }
 display('suspended','<h2 class="saveComplete">保存して中断しました</h2>'+
  '<div class="resumeNote"><b>'+esc(s.name)+'と暮らす、'+s.day+'日目</b>'+esc(place)+'</div>'+
  '<p>このまま閉じて大丈夫です。</p><p>次も同じアプリかブラウザーで開いて、タイトルの「つづきから」を選んでください。</p>'+
  btn('continue','遊びを再開する','mint')+btn('savedTitle','タイトルへ戻る'));
 screenLight.sync();
}
function dump(){
 const raw=JSON.stringify({...s,unlockedSongs:songKeys.filter(id=>settings.heard?.includes?.(id))});
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
 link.download='cat-days-'+Date.now()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
 // Keep emergency exports available even if this device can no longer save.
 if(raw.length>saveLimit&&!fitsSave(s))errorPage('記録は書き出せますが、この版で復元できる容量を超えています。ファイルは保管してください。');
}
let pendingRestore=null;
function preview(raw){
 pendingRestore=null;
 try{
  if(!raw)throw Error();
  if(raw.length>saveFileLimit())return errorPage(tooLarge);
  const v=JSON.parse(raw);if(!valid(v))throw Error();
  const songs=Array.isArray(v.unlockedSongs)?songKeys.filter(id=>v.unlockedSongs.includes(id)):[];
  delete v.unlockedSongs;
  if(!fitsSave(v))return errorPage(tooLarge);
  const source=readRecord(gameStorage(),lastRecord?.raw);
  // An unreadable record at launch may be rescued with a good file.
  // A record created in another tab since an empty launch needs a reload.
  if(started?blocked||!matchesRecord(source,s):!blocked&&source!==null)
   return errorPage('別画面で更新されています。再読み込みしてからお試しください。');
  pendingRestore={next:v,source,songs};
  const info=x=>'<b>'+esc(x.name)+'</b>（'+coatFor(x.coatId).label+'）　'+x.day+'日目<br>'+
    '手持ち '+esc(coinsOnHand(x))+' コイン　観察日記 '+(x.observations?.pages?.length??0)+'日分'+
    '<br><small>'+(x.gameStart?'ゲーム内 '+gameLabel(gameDate(x))+'　':'')+'保存 '+new Date(x.saved).toLocaleString('ja-JP')+'</small>';
  display('restore',heading('この家に戻りますか？')+'<h3>今の記録</h3><p>'+(started?info(s):'開始前または読み込み不可')+'</p><h3>読み込む記録</h3><p>'+info(v)+'</p><p>今の保存データを退避してから切り替えます。</p>'+btn('replace','復元する','sun')+btn('menu','やめる'))
 }catch{errorPage('記録の内容や形式を確認できませんでした。今の記録はそのままです。')}
}
function replace(){
 if(menu!=='restore'||!pendingRestore)return;
 const {next,source,songs}=pendingRestore;
 pendingRestore=null;
 try{
  next.revision=Math.max(s.revision,next.revision)+1;
  resume(next,Date.now());
  if(!valid(next))throw Error();
  const raw=JSON.stringify(next);
  if(!fitsSave(next,raw))return errorPage(tooLarge);
  const storage=gameStorage();
  if(readRecord(storage,source)!==source)throw Error();
  const previous=storage.getItem(backup);
  try{
   if(source){
    storage.setItem(backup,source);
    if(storage.getItem(backup)!==source)throw Error();
   }
   if(readRecord(storage,source)!==source)throw Error();
   // Once the main write succeeds, the pre-restore backup must survive
   // even when verification is unavailable or a different tab intervenes.
   if(!writeRecord(storage,source,{owner:next,revision:next.revision,raw})){
    return started?showSaveConflict():errorPage('端末の記録が更新されました。読み直してください。');
   }
  }catch(err){
   // A failed write must also leave the previous backup available for retry.
   if(source&&storage.getItem(backup)===source){
    if(previous===null)storage.removeItem(backup);
    else storage.setItem(backup,previous);
   }
   throw err;
  }
 }catch{return errorPage('保存先の空き、または別画面の更新を確認してください。復元は中止しました。')}
 s=next;fromTitle=false;blocked=false;started=true;
 unlockSongs(...songs);restoreSongs(s);resumeBoard()
}
function errorPage(msg){display('error',heading('記録の確認')+'<p>'+msg+'</p>'+btn('menu','設定へ'))}
let fromTitle=false;
let draftName='';
function updateSoundSwitch(){
 const b=$('masterAudio');
 b.textContent=settings.sound?'音 ON':'音 OFF';
 b.setAttribute('aria-checked',String(settings.sound));
}
function toggleMaster(){
 settings.sound=!settings.sound;
 try{gameStorage().setItem(config,JSON.stringify(settings))}catch{}
 updateSoundSwitch();
 if(!settings.sound){
  stopGoodsCue();stopEventCue();stopOpening();currentStamp=null;music.stop();stopScore();stopCrunch();
  stopShortSounds();
 }else unlockScore();
 if(!popup.open){
  stopPurr(true);
  if(isPurring(s))startPurr();
  syncMusic();
  if(s.flow)syncScore(s.flow);
 }
}
function soundAction(){return settings.sound?'音を消す':'音を出す'}
function sceneSoundButton(){
 return btn('sceneAudio',soundAction(),'link');
}
function mealChoice(){
 display('mealChoice',heading('今日のごはんはどうする？')+
  btn('goFeed','ごはんを用意する','mint')+
  btn('skipMeal','今日は食事を見送る')+btn('back','部屋に戻る','link'));
}
function earlyNight(){
 const now=workClock(s),w=eveningInfo(s);
 const work=w.duty?'<p>給与 '+(w.salary?'あり':'なし')+'　勤務実績 '+(w.credit?'＋1日':'加算なし')+'</p>'+(s.work?.phase==='ready'?'<small>定時まで自動勤務。依頼があれば自動対応（−１点）です。</small>':''):'';
 display('earlyNight',heading('もう寝ますか？')+
  '<p>'+(now<720?'まだ朝の ':'いまは ')+workAt(now)+' です。<br>ここから翌朝まで進みます。</p>'+work+
  btn('back','もう少し過ごす','sun')+btn('sleepEarly','今日を終える'));
}
function reflection(){
 const today=s.day+'日目';
 const entries=s.log.filter(line=>line.startsWith(today+'　')).map(line=>line.slice(today.length+1));
 const count=entries.length;
 const afternoon=s.holidayPlay;
 const moment=entries.findLast(text=>text.length<=32&&['whim','play','rest','window','touch','gesture'].includes(topicFor(text)));
 const prompt=afternoon?.day===s.day&&afternoon.evening?holidayMemory(afternoon):
  moment||(entries.includes(records[s.outcome])?records[s.outcome]:'今日、心に残ったしぐさは？');
 const meal=s.meal==='empty'?'今日は食事を見送って、':'';
 display('day','<section class="nightReview">'+heading(today+'　今日のまとめ')+photoChooser()+
  '<div class="nightSummary"><div class="thread"><h3>'+esc(s.name)+'との一日</h3><p>'+esc(prompt)+'</p></div>'+
  (offerLastChance(s)?'<p class="nightWarning">最終候補日。寝ると案件は見送りです。</p>':'')+
  overnightSummary()+'</div><div class="nightFooter">'+btn('book','今日の手帳を見る（'+count+'件）')+
  '<p>'+meal+(s.day+1)+'日目の朝へ。</p>'+
  row(btn('back','部屋に戻る'),btn('next','おやすみなさい','sun'))+
  row(sceneSoundButton())+'</div></section>');
}
function canChooseCoat(){return started&&!trial&&!blocked}
function coatPicker(id=s.coatId??defaultCoat){
 const current=s.coatId??defaultCoat;
 const choices=Object.keys(catCoats).map(k=>btn('coat-'+k,(k===id?'✓ ':'')+coatFor(k).label,'mint'));
 display('coatPicker',heading(esc(s.name)+'の毛柄を変更')+
  '<canvas id="coatSample" width="300" height="134" aria-label="'+coatFor(id).label+'の見本"></canvas>'+
  '<p>現在は'+coatFor(current).label+'　／　選択中は'+coatFor(id).label+'</p>'+
  row(...choices.slice(0,2))+row(...choices.slice(2))+
  '<small>名前・性格・成長・日記はそのままです。図鑑は当時の毛柄で再生します。</small>'+
  (id===current?'<button disabled>現在の毛柄です</button>':btn('applyCoat-'+id,'この毛柄で保存','sun'))+
  btn('prefs-display','変更せずに戻る'));
 const canvas=popup.querySelector?.('#coatSample');
 if(!canvas)return;
 const previous=g;
 try{
  g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
  r(0,0,300,134,'#ffdf9e');r(0,97,300,37,'#e69a58');
  withCatStyle(id,()=>{shadow(150,124,54,7);cat(150,122,0,.95,false,ageOf(s))});
 }finally{g=previous}
}
function saveCoat(id){
 const before={coatId:s.coatId,adoption:s.adoption,saved:s.saved};
 s.coatId=id;
 // Preserve the original encounter and history across appearance changes.
 if(s.adoption)s.adoption={...s.adoption,chosenCoat:id};
 if(!save(true)){
  Object.assign(s,before);
  return display('coatError',heading('毛柄を保存できませんでした')+'<p>'+esc(problem)+'</p>'+btn('menu','設定に戻る'));
 }
 draw(s);hud();
 display('coatSaved',heading('毛柄を保存しました')+'<p>'+esc(s.name)+'の毛柄を'+coatFor(id).label+'に変更しました。</p>'+
  btn('back',fromTitle?'タイトルに戻る':'遊びに戻る','mint')+btn('menu','設定に戻る'));
}
const trialNotice='お試しを終了すると元の状態に戻ります。お試し中の進行は保存されません。';
let prefSection='';
function settingsPage(section=''){
 const focus=menu==='menu'&&popup.open&&prefSection===section?popup.querySelector?.('button:focus')?.dataset.act:'';
 prefSection=section;
 const pair=(a,b)=>'<div class="prefPair">'+a+b+'</div>';
 const soundChoice=(id,label,on)=>btn(id,label+' '+(on?'入':'切'),on?'mint':'');
 const link=(id,label)=>btn('prefs-'+id,label,'prefLink');
 let title,items;
 if(section==='audio'){
  title='音と振動';
  items=pair(soundChoice('sound','音全体',settings.sound),soundChoice('vibe','振動',settings.vibe))+
   pair(soundChoice('bgm','BGM',settings.bgm!==false),soundChoice('effects','効果音・喉の音',settings.effects!==false))+
   '<small>振動は対応端末のみ。喉を鳴らすときは23Hzでゴロゴロ。</small>'+
   btn('raceTiming','大運動会　号砲から曲まで　'+raceLabels[raceTiming()]+'　⇄')+
   btn('catStep','猫スリラーの曲　'+(settings.thrillMusic==='step'?'Smooth Steps 固定':settings.thrillMusic==='classic'?'従来曲 固定':'おまかせ')+'　⇄')+
   '<small>おまかせは Smooth Steps 90％、従来曲 10％。図鑑では初めて聞いた曲が流れます。</small>';
 }else if(section==='display'){
  title='表示と操作';
  items='<p>床をタップして移動。PCでは方向キーも使えます。猫を１回タップすると反応し、２回続けるとなでられます。</p>'+
   pair(soundChoice('hints','ひと言の案内',settings.hints!==false),soundChoice('captions','捜索の擬音',settings.captions!==false))+
   soundChoice('keepScreen','画面を消灯しない',settings.keepScreen)+
   '<small id="screenStatus" role="status">'+screenLight.status()+'</small>'+
   (canChooseCoat()?btn('coatPicker','今の猫の毛柄を変更','prefLink'):'');
 }else if(section==='data'){
  title='セーブデータ';
  items='<p>'+esc(problem||'このブラウザに自動保存します。別の端末へ移る前に書き出してください。')+'</p>'+
   (started?btn('dump','書き出す','mint'):'')+btn('load','読み込む')+btn('backup','退避分を確認')+
   (blocked?btn('reload','再読み込み'):'');
 }else{
  title='設定と保存';
  const data=link('data',!fromTitle?'セーブデータ':'セーブデータの復元');
  const play=trial?pair(btn('retry','もう一度試す'),btn('exit','試遊を終了','mint')):
   started&&!fromTitle?(morningPreview()?pair(btn('suspend','試遊を中断'),btn('lab-finish','試遊を終了','mint')):
    btn('suspend','保存して中断','mint')+btn('saveTitle','保存してタイトルへ戻る')):'';
  // Regular homes have housing on the phone. Older games without a phone
  // and isolated previews must retain the original entrance.
  const housing=(trial||!s.gameStart)&&!s.quiz&&!s.relocation&&(!fromTitle||trial)&&s.scene==='room'&&!s.intro;
  items=play+(trial||morningPreview()?'<small>試遊中の進行は保存されません。</small>':'')+
   (fromTitle&&!trial?data:'')+link('audio','音と振動')+link('display','表示と操作')+
   (!fromTitle&&!trial&&!morningPreview()?data:'')+
   (housing?btn('estate-menu','住まいと家計','prefLink'):'')+
   (!fromTitle||trial?btn('help','遊び方','prefLink'):'')+
   btn('credits','クレジット・サウンドテスト','prefLink');
 }
 display('menu','<section class="prefs">'+heading(title)+'<div class="prefItems">'+items+'</div>'+
  btn('back',section?'設定に戻る':fromTitle&&!trial?'閉じる':'遊びに戻る','link')+'</section>');
 if(focus)popup.querySelector?.('[data-act="'+focus+'"]')?.focus({preventScroll:true});
}
function rateSettings(key,reset=false){
 if(!testEdition)return;
 const thriller=key==='thriller';
 const labels=thriller?{nap:'昼寝中のタップ',toy:'じゃらしの強い接触',race:'運動会の着地'}:{food:'満腹のときのごはん',finger:'差し出した指',groom:'毛づくろい',tray:'汚れたトイレ'};
 const kinds=Object.keys(labels);
 const controls=kinds.map(kind=>{
  const id='rate-'+kind,rate=responseRate(settings[key]?.[kind],(thriller?thrillDefaults:flehmenDefaults)[kind]);
  return '<div><label for="'+id+'">'+labels[kind]+'</label><b id="'+id+'-value">'+rate+'％</b>'+
   '<input type="range" id="'+id+'" min="0" max="100" step="1" value="'+rate+'" aria-valuetext="'+rate+'％"></div>';
 }).join('');
 display(key+'Rates','<section class="labOptions">'+heading(thriller?'猫スリラーの出現率':'フレーメン反応の出現率')+
  '<p>試遊のみ　0％でオフ、100％で毎回</p>'+
  '<div class="labRates">'+controls+'</div>'+
  '<small>'+(thriller?'1〜99％は各条件で１日１回抽選。どれかが出たらその日はお休みです。':'1〜99％は一度出ると、次の60秒間はどの場面でもお休みです。')+
  '反応を直接試すイベントでは必ず出ます。</small>'+
  '<small id="rateStatus" role="status">変更はこの端末に自動保存します。</small>'+
  row(btn(key+'Reset','初期値に戻す'),btn('back','検証条件に戻る','mint'))+'</section>');
 function storeRates(message){
  try{gameStorage().setItem(config,JSON.stringify(settings));$('rateStatus').textContent=message}
  catch{$('rateStatus').textContent='保存できないため、このタブでのみ有効です。'}
 }
 for(const kind of kinds){
  const input=$('rate-'+kind);
  input.oninput=()=>{
   const rate=Number(input.value);
   settings[key]={...settings[key],[kind]:rate};
   $('rate-'+kind+'-value').textContent=rate+'％';
   input.setAttribute('aria-valuetext',rate+'％');
   storeRates('変更を保存しました。');
  };
 }
 if(reset)storeRates('出現率を初期値に戻しました。');
}
function switchTrial(){
 if(typeof releaseSales==='function')releaseSales();
 stopGoodsCue();
 keys.clear();releasePointer();pendingTap=tapSeries=signalDown=signalLast=riseIntent=null;
 lastCare=roomCue=lastEvent='';music.stop(false);stopBuzz();
}
function endTrial(){
 if(!trial)return;
 switchTrial();s=normal;trial=normal=null;setCheck(null);cardTrial=false;
 draw(s);
 if(!started||fromTitle)return title();
 close();
}
function startTrial(state,showCard=false,check=null){
 if(!testEdition)return;
 if(check||showCard)guidedTrials.add(state);
 // Use the player's appearance without adding a new adoption to a trial.
 state.previewGender=ownerGender(normal??s);
 if(check&&!check.id.startsWith('mole-'))skipMoleOffers.add(state);
 if(showCard||['promotion','rollover','water','quiet-stamp'].includes(check?.id))standardTrials.add(state);
 if(!check&&!state.adoption&&menu!=='compare'&&state.previewAge===undefined){
  state.coatId=menu==='checkInfo'?previewId():normal?.coatId??s.coatId??defaultCoat;
 }
 if(check?.id.startsWith('flehmen-'))flehmenTrials.set(state,check.id.slice(8));
 if(check?.id.startsWith('kitchen-')&&state.kitchen?.run){
  const result=check.id.slice(8);
  if(Object.hasOwn(raceLines,result)){
   raceTrials.set(state.kitchen.run,result);thrillRaces.add(state.kitchen.run);
  }
 }
 if(check?.id==='thriller-race')thrillRaces.add(state.kitchen.run);
 if(check?.id.startsWith('vacuum-'))toolTrials.set(state,{kind:check.id.slice(7),time:0});
 if(check?.id.startsWith('avoid-'))toolTrials.set(state,{kind:check.id.slice(6),time:0});
 if(check?.id==='nose')flehmenTrials.set(state,'');
 cardTrial=showCard;
 if(!trial){if(!fromTitle)save();normal=s}
 switchTrial();trial=JSON.stringify(state);s=state;setCheck(check);close();
 if(!s.flow)draw(s);
 const spec=deliveryChecks[check?.id];
 if(spec&&check.id!=='goods-carton'){
  pendingChecks.set(s,{spec,left:1.6});
  flash(spec[0]+'　まもなく届きます。',1.6);
 }
 if(check&&isPurring(s))startPurr();
 if(check&&s.match)prepareMatchVoice();
 if(showCard)card();
 else if(check?.id==='diary')book();
 else if(check?.id.startsWith('clinic-'))clinicMenu();
 else if(check?.id.startsWith('job-'))openSalesCheck(check.id);
 else if(check?.id.startsWith('eco-'))openEconomyCheck(check.id);
}
function canSkipMeal(){
 return (!fromTitle||!!trial)&&!s.intro&&s.meal==='empty'&&dayContext();
}
function dayContext(){
 return !s.quiz&&!s.relocation&&s.scene==='room'&&!s.chore&&!inLap(s)&&!outside(s.life.phase)&&!s.flow&&!s.thrill;
}
function dayEnabled(){
 if(homeShift(s))return false;
 return performance.now()>=dayReadyAt&&(s.meal==='done'?dayContext():canSkipMeal());
}
function afterPet(s){
 s.holding=0;s.life.right=s.cat.x<180;roomPhase(s.life,'afterPetWash');
 note(s,diaryLines.touch.wash);
}
function leaveScene(){
 if(s.clip||s.scene==='boxStory')return;
 if(s.jigsaw?.picture==='carton'&&['inspect','won'].includes(s.jigsaw.phase)){
  delete s.jigsaw;press=null;until=0;boxFinish(s);return;
 }
 if(s.jigsaw){
  jigPark(s);
  if(s.jigsaw.picture==='tower')towerFinish(s);
  delete s.jigsaw;dayReadyAt=performance.now()+420;
 }
 if(s.scent){scentAction("scent-back");return}
 cancelFlehmen(s);
 if(s.scene==='hug')finishHug(s);
 if(s.scene==='sniff'&&!finishSniff(s))return;
 if(['toy','pet','sniff','hug'].includes(s.scene)){
  dayReadyAt=performance.now()+420;
  if(!trial)s.house.inviteQuietUntil=s.age+18;
 }
 if(s.napTouch)exitNap(s,s.napTouch.pet==='leave'||s.napTouch.pet==='bite');
 if(s.scene==='pet'&&s.touch.phase==='content')afterPet(s);
 stopBuzz();s.touch=newTouch();
 s.scene='room';s.pet=0;s.finger=0;s.target=null;s.action='';s.toy=toy();press=null;until=0
}
function activate(id,style=''){
 if(recording&&(id==='camera'||id==='recordFilm'))return finishClip();
 if(typeof salesPlaying!=='undefined'&&salesPlaying)return;
 if(menu==='social'&&typeof flushDraftLine==='function'&&!flushDraftLine())return;
 if(menu==='social'&&typeof welcomePost!=='undefined'&&welcomePost&&['welcome-return','back','phoneClose'].includes(id)){
  previewMoment=s.house.moments?.find(m=>socialPhotoKey(m)===welcomePost.ref);
  return reflection();
 }
 if((id==='back'||id==='phoneClose')&&typeof holidayReturn==='function'&&holidayReturn())return;
 if(menu==='gameDate'&&id!=='dump')return dateAction(id);
 if(id.startsWith('holiday-')&&typeof holidayAction==='function')return holidayAction(id.slice(8));
 if(typeof inboxAction==='function'&&/^(inbox|nycat|bulletin)(-|$)/.test(id))return inboxAction(id);
 if(id.startsWith('phone')&&typeof phoneAction==='function')return phoneAction(id);
 if(testEdition&&trial&&currentCheck)checkControl(id);
 if(!testEdition&&['lab','checks','purpose','retry','replay','flehmenRates','thrillerRates','tryHome','compareHome'].includes(id))return;
 if(id==='lab-finish'&&morningPreview())return labMorning();
 if((id==='credits'||menu==='songs'||menu==='credits')&&creditAction(id))return;
 if(menu==='day'&&(id.startsWith('shot-')||id==='pasteShot'))return changeMoment(id);
 if(id==='join-quiz'&&!popup.open){
  if(joinQuiz(s)){unlockScore();save();hud()}
  return;
 }
 if(!popup.open&&s.quiz&&['ask','clue'].includes(s.quiz.phase)){
  if(id==='quiz-pass'){stopEventCue();delete s.quiz;save();hud();return}
  if(id==='quiz-again'&&s.quiz.phase==='ask'){stopEventCue();watchClue(s.quiz);save();hud();return}
 }
 if(!popup.open)dismissResume();
 if(menu==='resume'&&id==='back')id='continue';
 if((id==='continue'||menu==='suspended'&&id==='back')&&checkOtherScreen())return showSaveConflict();
 if(id==='back'&&(!fromTitle||trial)&&clinicAway(s)&&menu!=='suspended')return clinicMenu();
 if(id==='suspend')return suspendGame();
 if(id==='camera'&&!popup.open&&typeof workDesk==='function'&&workDesk(s)&&!homeRoom(s))return workAction('work-camera');
 if(menu==='suspended'){
  if(id==='savedTitle')title();
  else if(id==='continue'||id==='back'){unlockScore();resume(s,Date.now());resumeBoard()}
  else return;
  screenLight.sync();
  return;
 }
 if(menu==='tutorial'){
  if(id==='lesson-prev'&&lesson>0)return tutorial(lesson-1);
  if(id==='lesson-next'&&lesson+1<firstSteps.length)return tutorial(lesson+1);
  if(id==='lesson-end'||id==='back')close();
  return;
 }
 if(id==='lesson'&&menu==='help')return tutorial();
 if(id.startsWith('appeal-')&&menu==='card'){
  if(appealGrade(s,id.slice(7))){save();card(cardPage);hud()}
  return;
 }
 pendingTap=null;
 if(menu==='menu'&&id==='back'&&prefSection)return settingsPage();
 if(['prefs-data','prefs-audio','prefs-display'].includes(id)&&['menu','coatPicker','coatSaved','coatError'].includes(menu)){
  if(id==='prefs-data'&&(trial||morningPreview()))return;
  return settingsPage(id.slice(6));
 }
 if(id==='coatPicker'&&menu==='menu'&&canChooseCoat())return coatPicker();
 if(menu==='coatPicker'&&canChooseCoat()){
  if(id.startsWith('coat-')&&knownCoat(id.slice(5)))return coatPicker(id.slice(5));
  if(id.startsWith('applyCoat-')&&knownCoat(id.slice(10)))return saveCoat(id.slice(10));
 }
 if(id==='gripMenu')return gripMenu();
 if(menu==='gripMenu'&&id.startsWith('grip-'))return chooseGrip(id.slice(5));
 if((!fromTitle||trial)&&fireMovePending(s)&&['fire-schedule','fire-cancel-transfer'].includes(id))return fireAction(id);
 if((!fromTitle||trial)&&!s.relocation&&!s.quiz&&!s.flow&&!s.thrill){
  if(id==='cash-book'&&!trial&&!s.notices?.list.some(x=>x.key==='fire')&&fireEmployed(s)){
   setNotice(s,'fire',true);save();
  }
  if(id.startsWith('cash-'))return financeAction(id);
  if(id.startsWith('work-'))return workAction(id);
  if(id.startsWith('watch-'))return watchAction(id);
  if(id.startsWith('social-'))return socialAction(id);
  if(id.startsWith('offer-'))return offerAction(id);
  if(id.startsWith('fan-'))return fanAction(id);
  if(id.startsWith('privacy-'))return privacyAction(id);
  if(id.startsWith('nyasa-'))return nyasaAction(id);
  if(id.startsWith('fire-')&&typeof fireAction==='function')return fireAction(id);
  if(id.startsWith('notice-'))return noticeAction(id);
  if(id==='office-welcome')return welcomeColleague();
  if(id.startsWith('office-'))return companyAction(id);
  if(id.startsWith('clinic-'))return clinicAction(id);
  if(id.startsWith('living-'))return livingAction(id);
 }
 if(id.startsWith('goods-')||id.startsWith('bonus-'))return goodsAction(id);
 if(checkAction(id))return;
 if(testEdition&&labAction(id))return;
 if(id.startsWith('clip-'))return clawControl(id.slice(5));
 if(id.startsWith('guest-'))return guestControl(id.slice(6));
 if(id.startsWith('visit-'))return visitControl(id.slice(6));
 if(s.visit&&!popup.open&&!['menu','help','book','card','camera','masterAudio'].includes(id))return;
 if(id.startsWith('quiz-')){
  if(!popup.open&&pickQuiz(s,Number(id.slice(5)))){stopEventCue();unlockScore();sound(630);save();hud()}
  return;
 }
 if(s.quiz){
  if(id.startsWith('estate-')||['day','skipMeal','next'].includes(id))return;
  if(!popup.open&&!['menu','help','book','card','camera','masterAudio'].includes(id))return;
 }
 if(id.startsWith('estate-')&&(!fromTitle||trial)&&!s.flow&&!s.thrill)return estateAction(id);
 if(s.relocation&&['food','pet','desk','toy','nameCall','day','skipMeal','door','box','call','hey','finger','turn','seat','water','kitchen','tray','next'].includes(id))return;
 if(!popup.open&&id==='story-action'){storyAction(s);until=0;save();hud();return}
 if(!popup.open&&outside(s.life.phase)&&['food','pet','toy','finger','hey','call','box','seat','water','tray','desk','kitchen','nameCall','day'].includes(id))return;
 if(id.startsWith('journal-'))return journalAction(id);
 if(testEdition&&menu==='lab-options'&&id==='jigTimes')return jigTimeSettings();
 if(testEdition&&menu==='jigTimes'){
  if(id==='back')return labOptions();
  if(id==='jig-apply'||id==='jig-reset')return jigSetTimes(id==='jig-reset');
 }
 for(const key of ['flehmen','thriller']){
  if(id===key+'Rates')return rateSettings(key);
  if(menu!==key+'Rates')continue;
  if(id==='back')return labOptions();
  if(id===key+'Reset'){delete settings[key];return rateSettings(key,true)}
 }
 if((s.flow||s.thrill)&&!popup.open&&id!=='masterAudio'&&!(id==='camera'&&recording))return;
 if(!popup.open&&id==='food'&&s.action==='food')return;
 if(id==='masterAudio'||id==='sound'||id==='sceneAudio'){
  toggleMaster();
  if(id==='masterAudio')return;
  if(settings.sound)sound(523);
  if(id==='sound')return settingsPage(prefSection);
  const button=popup.querySelector?.('[data-act=sceneAudio]');
  if(button)button.textContent=soundAction();
  return;
 }
 unlockScore();
 if(menu==='naming'){
  draftName=($('catname').value||'').trim();playerGender=$('playerGender').value||'';
  if(id==='back')id='meet';
 }
 if(id==='meet'||id.startsWith('choose-')){
  if(!fromTitle||(blocked&&!trialMeeting)||trial)return;
  if(id==='meet'){if(!started&&!trialMeeting)unlockSongs('welcome');return meetKittens()}
  if(menu==='meet'&&Object.hasOwn(kittens,id.slice(7)))nameKitten(id.slice(7));
  return;
 }
 if(!popup.open&&s.intro&&['hey','call','finger','toy','turn','skip','food','pet','desk','visit-menu','phone'].includes(id))enterRoom(s);
 if(!popup.open&&s.scene==='room'&&!s.chore&&!inLap(s)&&!s.relocation&&!outside(s.life.phase)&&s.life.phase!=='wormTrap'){
  if(id==='gestureMenu')return gestureMenu();
  if(id==='playMenu')return playMenu();
 }
 if(menu==='gestureMenu'&&['call','finger','turn','hey','slow-wink'].includes(id))close();
 if(id==='slow-wink')return slowWink();
 if(menu==='careMenu'&&id==='desk')close();
 if(jigAction(id))return;
 if(menu==='playMenu'){
  if(id==='toy'){close();enterRoom(s)}
  else if(id.startsWith('play-')){
   const key=id.slice(5);
   if(key==='karuta')return openKaruta();
   if(!mealInProgress(s)&&replayChoices().includes(key)){close();replayGame(key)}
   return;
  }
 }
 if(id==='scent'||id.startsWith('scent-'))return scentAction(id);
 if(s.scent&&['finger','sniff','hug','dojo','ballGame','moleGame'].includes(id))return;
 if(mediaAction(id))return;
 if(kitchenAction(id))return;
 if(matchAction(id))return;
 if(momentAction(id))return;
 if(id==='stampFood'||id==='stampBox')return stampTrial(id);
 if(id.startsWith('sheet-')||['album','card','nameCall','door','box','sniff','lean','hug'].includes(id)||id.startsWith('view-')||Object.hasOwn(dailyTrials,id))return dailyAction(id);
 if(id==='boop'||id==='sated'){
  const state=fresh(s.name);
  state.p={x:211,y:232};state.cat={x:168,y:238};
  beginPet(state,'sated');
  if(id==='boop'){offerFinger(state);flehmenTrials.set(state,'')}
  return startTrial(state);
 }
 if(petCases.includes(id)||id==='quiet'||id==='cross'){
  const state=fresh(s.name);state.p={...side};beginPet(state,id);return startTrial(state);
 }
 if(outcomes.includes(id)){const state=fresh(s.name,id);beginFlow(state,'dawn');return startTrial(state)}
 if(id==='raceTiming'){
  settings.raceTiming=(raceTiming()+1)%3;
  try{gameStorage().setItem(config,JSON.stringify(settings))}catch{}
  return settingsPage(prefSection);
 }
 if(id==='catStep'){
  settings.thrillMusic=settings.thrillMusic==='step'?'classic':settings.thrillMusic==='classic'?'auto':'step';
  delete settings.catStep;
  try{gameStorage().setItem(config,JSON.stringify(settings))}catch{}
  return settingsPage(prefSection);
 }
 if(['bgm','effects','hints'].includes(id)){
  settings[id]=settings[id]===false;
  if(id==='bgm'&&!settings.bgm)stopOpening();
  if(!effectsEnabled())stopGoodsCue();
  try{gameStorage().setItem(config,JSON.stringify(settings))}catch{}
  return settingsPage(prefSection)
 }
 if(id==='keepScreen'){
  settings.keepScreen=!settings.keepScreen;
  try{gameStorage().setItem(config,JSON.stringify(settings))}catch{}
  screenLight.sync();
  return settingsPage(prefSection);
 }
 if(id==='vibe'){
  settings[id]=!settings[id];try{gameStorage().setItem(config,JSON.stringify(settings))}catch{}
  if(settings.vibe)navigator.vibrate?.(30);return settingsPage(prefSection)
 }
 switch(id){
 case 'begin':{
  if(menu!=='naming'||!fromTitle||(blocked&&!trialMeeting)||trial)return;
  if(!draftName||draftName.length>8){
   $('nameError').textContent='名前を１〜８文字で入力してください。';$('catname').focus?.();return;
  }
  const home=adoptKitten(draftName,choiceId,playerGender,meetingSex(choiceId));
  const gift=$('welcomeGift')?.value;
  // A trial has no date field. Give only its new home a calendar.
  const start=trialMeeting||started?financeDate():$('startDate')?.value??financeDate();
  if(!chooseStart(home,start)){
   $('nameError').textContent='お迎え日をカレンダーで選んでください。';return;
  }
  const received=gift&&installGoods(home,gift,'welcome');
  home.lessonFlags=0;
  if(received&&gift==='small')towerStart(home,true);
  else beginFlow(home,'dawn');
  if(started||trialMeeting){
   trialMeeting=false;startTrial(home);
   return;
  }
  home.firstMeeting={...litters[settings.litterIndex]};
  s=home;fromTitle=false;started=true;
  if(typeof observeDay==='function')observeDay(s,Date.now());
  if(save(!!received)&&received)unlockSongs('goods-gift');
  close();
  return;
 }
 case 'deferKitchen':
  if(s.scene!=='kitchen'||!popup.open)return;
  if(!trial){fromTitle=false;resume(s,Date.now())}
  leaveKitchen(s);resumeBoard();save();break;
 case 'continue':if(!trial){fromTitle=false;resume(s,Date.now())}resumeBoard();break;
 case 'profileBack':
 case 'back':
  if(menu==='guideSpec')return hideGuideSpec();
  if(['catProfile','catGuide','nyBook'].includes(menu))return book();
  if(menu==='book'&&journalView?.fromDay)return reflection();
  if(menu==='compare')return lab();
  if(menu==='view'){viewing=null;return close()}
  if(!trial&&(!started||fromTitle))return title();
  if(['book','card','album','error','restore'].includes(menu))return close();
  close();break;
 case 'book':
  book();
  if(journalView.index.used.length&&settings.hints!==false&&!(lessons()&(skipHints|readBookHint))){
   $('journalList').insertAdjacentHTML?.('afterbegin','<p class="firstNote">日付を開くと今日の出来事が読めます。最初に見たしぐさは「あるある図鑑」へ。</p>');
   learn(readBookHint);save();
  }
  return;
 case 'catGuide':return catGuide();
 case 'guideSpec':return showGuideSpec();
 case 'guideSpecBack':return hideGuideSpec();
 case 'catProfile':return catProfile();
 case 'skip':learn(skipHints);break;
 case 'replay':{
  const state=firstMorning(s.name);
  chooseStart(state,s.gameStart||financeDate());
  beginFlow(state,'dawn');return startTrial(state)
 }
 case 'help':return help();
 case 'saveTitle':
  if(menu!=='menu'||trial||fromTitle||!started)return;
  if(save())return title();
  if(interruptedSave())return showSaveConflict();
  return display('saveError',heading('タイトルに戻れませんでした')+
   '<p>'+esc(problem)+'</p><p>今の暮らしは画面に残っています。閉じる前に記録を書き出してください。</p>'+
   btn('dump','今の記録を書き出す','sun')+btn('back','遊びに戻る'));
 case 'menu':return settingsPage();
 case 'compareHome':if(menu==='lab')return compareHome();return;
 case 'homeLogo':if(menu==='compare')toggleSampleLogo();return;
 case 'tryHome':if(menu==='compare')return startTrial(sampleHome);return;
 case 'dump':return dump();
 case 'load':$('file').click();return;
 case 'backup':try{preview(gameStorage().getItem(backup))}catch{errorPage('退避した記録を読めません。')}return;
 case 'reloadLatest':
  if(menu!=='saveError'||!interruptedSave())return;
  if(!conflictRecord())return showSaveConflict();
  location.reload();return;
 case 'reload':if(interruptedSave())return showSaveConflict();location.reload();return;
 case 'replace':return replace();
 case 'try':return startTrial(fresh(s.name,'',$('range').value,$('gaze').value));
 case 'roomTouch':case 'protest':case 'ankle':{
  const state=fresh(s.name);state.p={x:211,y:232};state.cat={x:168,y:238};
  state.meal='done';state.remaining=0;state.outcome='stayed';
  state.life.pause=12;
  if(id!=='roomTouch'){
   state.birdEnding=id;state.life.previous='notice';state.life.round=1;
   state.life.birdIn=laterBird();roomPhase(state.life,'notice');
  }
  return startTrial(state);
 }
 case 'searchMusic':{const state=fresh(s.name);state.searchMusic=true;return startTrial(state)}
 case 'awake':case 'sleepy':{
  const state=fresh(s.name,'','near','either',id==='sleepy');state.scene='toy';return startTrial(state)}
 case 'retry':return startTrial(JSON.parse(trial),cardTrial,currentCheck);
 case 'exit':return endTrial();
 case 'day':
  if(!popup.open&&dayEnabled()&&typeof holidayMenu==='function'&&holidayAvailable(s))return holidayMenu();
  if(!popup.open&&dayEnabled())return s.meal==='empty'?mealChoice():reflection();
  return;
 case 'goFeed':
  if(!popup.open||menu!=='mealChoice'||!canSkipMeal())return;
  close();return activate('food');
 case 'skipMeal':
  if(popup.open&&menu==='mealChoice'&&canSkipMeal())reflection();
  return;
 case 'sniffHelp':
  if(!popup.open&&s.scene==='pet')display('sniffHelp',heading('猫吸いを増やすには？')+
   '<p>ごはん、水替え、扉を開けるなど、違う種類のお世話を２つすると、猫吸いが１回増えます。スタンプの個数は関係ありません。</p>'+sniffGuide(progress(s.diary))+
   '<p>食事の前後に「なでる」から試せます。顔を寄せると１回使います。「匂いをかぐ」は０回でも遊べます。</p>'+btn('back','なでる画面に戻る','mint'));
  return;
 case 'acceptRank':
 case 'declineRank':
 case 'sleepEarly':
 case 'next':
  if(!popup.open||menu!==(id==='next'?'day':id==='sleepEarly'?'earlyNight':'rankOffer')||s.flow||s.quiz||s.relocation||s.scene!=='room'||!['done','empty'].includes(s.meal))return;
  if(id==='next'&&s.gameStart&&workClock(s)<1020)return earlyNight();
  if(privacyDue(s))return privacyMenu();
  if(!trial&&calendarTick(s,Date.now())&&!save(true))return errorPage(problem);
  if(typeof fireNeedsHelp==='function'&&fireNeedsHelp(s)){
   if(nyShouldHold(s)&&!financeCommit(nyHold))return;
   return fireRentMenu();
  }
  {
   const w=eveningInfo(s);
   if(w.promotion&&menu!=='rankOffer'){
    display('rankOffer',heading('上司から昇進の打診')+'<p>「明日から'+w.promotion+'、お願いできるかな」</p>'+
     '<p>日給 '+w.base+' → '+gradePay(w,w.gradeIndex+1)+'コイン</p>'+
     btn('acceptRank','お引き受けします','sun')+btn('declineRank','今の役職を続けます')+
     '<small>辞退しても勤務実績と有休はそのまま。「勤務記録」でいつでも希望を変えられます。</small>'+btn('back','部屋に戻る','link'));
    return;
   }
   if(id==='declineRank'&&!financeCommit(v=>setPromotionChoice(v,true)))return;
  }
  beginFlow(s,'dusk');close();break;
 case 'food':
  if(s.scene!=='room')return;
  // Walking back when called must not interrupt the original meal.
  move(s,side.x,side.y,style==='dish'||s.meal==='empty'||canTopUp()?'food':'');
  break;
 case 'desk':move(s,desk.x,desk.y);break;
 case 'turn':s.look=!s.look;flash(s.look?'目を向けた。':'そっと 目をそらした。',.8);break;
 case 'toy':takeWand(s);s.afterToy=0;s.target=null;s.action='';s.scene='toy';s.toy=toy();break;
 case 'serve':if(s.scene==='food')beginFlow(s,'pour');break;
 case 'leave':if(s.scene==='room')return;if(s.scene==='food')beginFlow(s,'back');else leaveScene();break;
 case 'pet':if(s.scene==='room'&&isHidden(s)){flash('ソファの下で、もぞもぞ。',2);break}if(mealInProgress(s))flash('ちょっと、なでてもいい？',1.1);if(enterNap(s)){until=0;press=null;break}move(s,s.cat.x+(s.cat.x<180?43:-43),s.cat.y+6,'pet');break;
 case 'finger':
  if(s.scene==='pet'&&petLocked(s.touch))return;
  if(s.finger>0){cancelFlehmen(s);s.finger=0;stopShortSounds();break}
  if(s.scene!=='pet'&&dist(s.cat,s.p)>83)return flash('指が届かない。もう少し猫に近づこう。');
  stopActivity(s);s.target=null;s.action='';press=null;until=0;stopPurr(true);
  offerFinger(s);break;
 case 'call':case 'hey':signal(id,style);break;
 }
 save()
}
const icons={
 tower:'<path fill="#edaa61" d="M4 4h3v12H4zM14 10h3v6h-3z"/><path fill="#ffe3a1" d="M1 1h10v4H1zM9 8h10v4H9zM1 16h18v3H1z"/><path stroke="#ff877f" d="M10 5v4"/><circle cx="10" cy="9" r="2" fill="#ff877f"/>',
 plane:'<path fill="#fff1ce" d="M8 3Q10 -2 12 3V7L19 11V14L12 12L11 16L14 18V20L10 19L6 20V18L9 16L8 12L1 14V11L8 7Z"/><path fill="#ef5351" d="M8 4h4v3H8z"/>',
 carton:'<path fill="#f4bc76" d="M2 9 10 2l8 7v9H2z"/><path fill="#723d36" d="M7 18v-5a3 3 0 0 1 6 0v5"/><path d="M1 10 10 2l9 8" fill="none" stroke="#ef7657" stroke-width="3"/>',
 jigsaw:'<path fill="#ffce5b" d="M2 5h5a3 3 0 1 1 6 0h5v5a3 3 0 1 0 0 5v4H2v-5a3 3 0 1 0 0-5z"/>',
 dojo:'<path fill="#ff9f8c" d="M2 5h3v5H2zM6 2h3v5H6zM11 2h3v5h-3zM15 5h3v5h-3zM7 9h6v2h2v2h2v4h-2v1H5v-1H3v-4h2v-2h2z"/>',
 ball:'<circle cx="10" cy="10" r="8" fill="#ff874a" stroke="#fff4ce" stroke-width="2"/><path d="M3 9l6-6m-5 12L15 4m-4 13 6-6" stroke="#ffd160" stroke-width="2"/>',
 karuta:'<path fill="#fff0c6" stroke="#bd4841" stroke-width="2" d="M3 1h14v18H3z"/><path class="detail" fill="#e48435" d="M6 7l3 2h2l3-2v7H6z"/><path class="detail" fill="#bd4841" d="M5 3h4v3H5z"/>',
 mole:'<path fill="none" stroke="#ff988b" stroke-width="1.6" d="M14 13h3V9h2V6"/><path fill="#d2d2ed" d="M0 12h2v-2h2V8h1V4h5v4h3v2h2v5h-2v1H4v-2H0z"/><path class="detail" fill="#ff988b" d="M0 12h2v2H0zM6 5h3v3H6z"/><path class="detail" d="M4 11h2v2H4z"/>',
 food:'<path fill="#fff1c9" d="M2 8h16v5H2z"/><path fill="#ec8265" d="M3 11h14l2 5H1z"/><path fill="#ffc85d" d="M4 6h4v2H4zM9 4h3v4H9zM13 6h3v2h-3z"/>',
 toy:'<path stroke="#ffe3b1" stroke-width="2" d="M2 18L16 4"/><path fill="#ff7b76" d="M7 11V5h3V3h3V1h6v6h-2v3h-3v2z"/><path fill="#ffda83" d="M6 10h4v4H6z"/>',
 pet:'<path fill="#ffdab0" d="M5 4h2v6h1V2h2v8h1V3h2v7h1V5h2v9h-2v3h-1v2H7v-2H5v-2H3v-3H1V9h2v2h2z"/>'
};
function roomIcon(id){
 return '<svg aria-hidden="true" viewBox="0 0 20 20">'+icons[id]+'</svg>';
}
function care(id,text,icon=id){
 return btn(id,roomIcon(icon)+text,'mint')
}
function canTopUp(){
 return s.meal==='done'||s.meal!=='empty'&&!s.target&&dist(s.p,bowl)<73;
}
function offerVacuum(){
 // The tray and the care menu already accept a tap from the first landing.
 return !!s.house.sand.length&&ownerRoom(s)&&(!workDesk(s)||homeRoom(s))&&!s.chore&&!s.intro&&!inLap(s)&&!outside(s.life.phase);
}
// A player who goes straight to petting can skip the earlier prompts.
const learnedWalk=1,learnedTouch=2,skipHints=4,readBookHint=8,learnedStroke=16;
function lessons(){return s.lessonFlags??(s.intro?0:31)}
function learn(bit){
 if(bit&learnedStroke)bit|=learnedTouch;
 if(bit&learnedTouch)bit|=learnedWalk;
 s.lessonFlags=lessons()|bit;
}
function walkTo(x,y){
 if(!s.quiz&&s.scene==='room'&&!s.relocation&&!s.visit&&!s.flow&&!s.chore&&!inLap(s)){
  if(dist(s.p,{x:clamp(x,26,335),y:clamp(y,132,298)})>1)learn(learnedWalk);
  move(s,x,y);
 }
}
function walkHint(){
 if(s.day!==1||settings.hints===false||s.meal!=='empty')return '';
 const done=lessons();
 return done&(skipHints|learnedStroke)?'':done&learnedTouch?'猫を２回続けてタップすると、なでられます。':
  done&learnedWalk?'猫を１回タップして、反応を見よう。':'床をタップすると、青い服の下僕が歩きます。';
}
// Observe interruptions, never reserve time in the cat's schedule. The budget
// belongs to the room for this game day, and only visible frames spend it.
function openingCue(now,available){
 const guide=roomFeed().guide,prev=guide.active;
 if(prev)guide[prev]-=clamp(now-guide.at,0,100);
 guide.active='';
 if(!s.gameStart||trial||fromTitle||settings.hints===false||lessons()&skipHints)return '';
 const phase=s.life.phase,early=workClock(s)<9*60;
 const atDoor=doorPhases.includes(phase);
 if(early&&s.meal==='empty'&&!guide.interrupted&&
    (atDoor||s.visit||s.guests?.bell||dojoOffer(s)||s.quizInvite||s.quiz||inLap(s))){
  guide.interrupted=true;guide.dish=0;
  guide.food=1900;
 }
 // Only the first actual excursion (or change of mind) needs a closing tip.
 if(!guide.triedDoor&&['inHall','turnAway','hallAgain'].includes(phase)){
  guide.triedDoor=true;
  if(s.diary.jobs.find(job=>jobKind(job)==='door')===s.day+'door')guide.door=3100;
 }
 if(s.house.door==='shut')guide.door=0;
 // A cat may ask repeatedly. Show one brief cue per empty bowl.
 const refill=asksForSeconds(s);
 if(!refill)guide.refill=undefined;
 if(!available||popup.open||document.hidden||s.action||s.target||s.quizInvite||s.clip||
    s.guests?.bell||hasPackage(s,'bell')||
    canWarn(s)||clawOffer())return '';
 if(refill&&(phase==='rest'||phase==='dish-ask')&&
    (guide.refill===undefined||prev==='refill'&&guide.refill>0)){
  guide.refill??=1600;
  guide.active='refill';
 }else if(phase!=='rest')return '';
 else if(early&&s.meal==='empty'&&guide.food>0)guide.active='food';
 else if(guide.door>0&&['pass','through'].includes(s.house.door)&&!hasPackage(s,'out')&&!visibleDiscovery)guide.active='door';
 else if(early&&s.meal==='empty'&&guide.dish>0&&(lessons()&learnedWalk))guide.active='dish';
 else if(early&&s.day===1&&(s.meal==='eat'||s.meal==='done')){
  if(!s.house.water&&guide.water>0)guide.active='water';
 }
 guide.at=now;
 return guide.active;
}
function showOpeningCue(cue){
 const field=$('playfield');
 if(field?.dataset&&(field.dataset.cue||'')!==cue)field.dataset.cue=cue;
}
function restingCaption(){
 const {x,y}=s.cat;
 if(dist(s.cat,bowl)<19&&s.meal==='empty')return 'お腹がすいているのかな？';
 if(dist(s.cat,s.p)<55)return '足もとで、ひと休み。';
 if(x>=101&&x<258&&y>=176&&y<252&&s.residence!=='garden')return 'ラグの上で、ひと休み。';
 if(x>278&&y<145)return '扉のそばで、ひと休み。';
 if(x>110&&x<230&&y<145)return '窓辺で、ひと休み。';
 return 'のんびり、ひと休み。';
}
function replayChoices(){return typeof experiencedGames==='function'?experiencedGames(s):[]}
function playMenu(){
 const list=replayChoices();
 const eating=mealInProgress(s);
 const option=id=>{
  if(!list.includes(id))return '<button disabled class="playShadow" aria-label="猫に誘われて遊ぶと選べます">'+roomIcon(id)+'<span aria-hidden="true">？</span></button>';
  const label=id==='karuta'?'<span class="karutaTitle"><small>'+playTitles[id]+'</small>'+esc(karutaTitle(s))+'</span>':playTitles[id];
  return eating?'<button disabled>'+roomIcon(id)+label+'</button>':care('play-'+id,label,id);
 };
 display('playMenu',heading('何して遊ぶ？')+'<div class="playOptions choices" role="group" aria-label="遊びの一覧">'+
  care('toy','猫じゃらし')+(eating?'<button disabled>'+roomIcon('jigsaw')+'つくる</button>':care('jig-crafts','つくる','jigsaw'))+
  gameIds.map(option).join('')+'</div>'+
  (eating||list.length<gameIds.length?'<p class="playHint">'+
   (eating?'食事を休んで、猫じゃらしだけ。':'')+
   (list.length<gameIds.length?(eating?'<br>':'')+'「？」は誘われて遊ぶと選べます。':'')+'</p>':'')+
  row(eating?btn('jig-records','制作記録'):'',btn('back','部屋に戻る')));
}
function gestureMenu(){
 display('gestureMenu',heading('しぐさ')+row(btn('call','おいで','mint'),btn('finger','指をさしだす','mint'))+
  row(btn('turn',s.look?'目をそらす':'猫を見る','mint'),btn('hey','こら！','mint'))+
  (progress(s.diary).level>=2?btn('slow-wink','ゆっくりまばたき','mint'):'')+btn('back','部屋に戻る'));
}
function dayActionLabel(){
 if(homeShift(s))return workLunch(s)?'午後の業務へ':'在宅勤務中';
 if(typeof holidayAvailable==='function'&&holidayAvailable(s))return '時間を進める';
 const label='今日のまとめ';
 if(!mealInProgress(s))return label;
 return label+'<small>'+(s.meal==='eat'?'食事中':'ごはんの途中')+'</small>';
}
function roomActions(){
 if(s.relocation)return relocationPanel();
 if(cleanTrayView(s))return row('<button disabled>お掃除完了</button>');
 if(s.chore)return row(gripButton(),btn('putAway',s.chore==='scoop'?'あとで続ける':s.chore==='mop'?'床拭きをやめる':'掃除機をしまう'));
 if(inLap(s))return row(btn('standUp','立ち上がる','mint'));
 if(!s.guests?.bell&&!outside(s.life.phase)&&hasPackage(s,'bell'))return row(btn('goods-receive','受け取る','sun'),btn('goods-outside','置き配を頼む'));
 const locked=outside(s.life.phase)||s.life.phase==='wormTrap';
 const action=(id,label,style='mint',disabled=false)=>disabled||locked?'<button data-act="'+id+'" disabled>'+label+'</button>':btn(id,label,style);
 const eating=s.meal==='eat'&&canTopUp();
 const meal=s.meal==='empty'?'ごはん':s.meal==='done'?'おかわり':eating?'食事中':canTopUp()?'器を見る':'器のそばへ';
 const desk=wallet(s).offer&&wallet(s).heldOffer!==wallet(s).offer?'mint transferPending':'mint';
 return '<div class="row choices">'+
  action('food',roomIcon('food')+meal,s.meal==='empty'&&!canWarn(s)?'sun':'mint',s.action==='food'||eating)+
  action('pet',roomIcon('pet')+(isHidden(s)?'探す':'なでる'))+
  action('playMenu',roomIcon('toy')+'あそぶ',s.playHint?'mint discovered':'mint')+'</div>'+
  row(action('visit-menu','お世話',desk),action('gestureMenu','しぐさ'),
   homeShift(s)?action('work-lunch',dayActionLabel(),'sun',!workLunch(s)||!!homeBusy(s)):
    action('day',dayActionLabel(),'mint',!dayEnabled()))+
  (hasPackage(s,'out')&&!locked?row(btn('goods-door','ドアをあける　置き配')):'')+livingScratcherButton(s)+(clawOffer()?row(clawBlocked(s)?'<button disabled>'+clawEntry()+'</button>':btn('clip-open',clawEntry(),'sun')):'');
}
function flowCaption({kind,t,extra}){
 if(extra&&kind==='focus'&&asksForSeconds(s))return '下僕「おかわり？」';
 if(extra&&kind==='focus')return s.meal==='done'?'もう一杯、いっとく？':'まだ残ってるけど……。';
 if(extra&&kind==='pour'){
  if(t<.72)return 'もう少しだけ。';
  if(t<2)return 'カラカラ、コロコロ。';
  if(s.flow?.sniffFood)return 'すん、すん……';
  if(asksForSeconds(s)||t>=flowCut.pour&&s.meal==='return'&&!s.house.extraFood)return 'はい、お待たせ。';
  if(s.meal==='done')return '……おなかいっぱいだそうです。\n足した分は、器に残しておこう。';
  return '下僕「ちょっと多かったかな……」\n残りは器に置いておこう。';
 }
 if(kind==='dusk')return t<2.55?'おやすみなさい。':t<owlStart?'':t<owlStart+owlLength?'ホッ、ホッ、ホッ、ホーゥ……':'';
 if(kind==='dawn'&&birthday(s)&&t>=1.3)return s.name+'が'+buildOf(s).label+'になりました。';
 if(kind==='dawn')return t<.38?'':t<2.7?'チュン、チュン……':'おはよう、'+s.name+'。';
 if(kind==='focus')return t<1.38?'ごはんにしようか。':'……。';
 if(kind==='pour')return t<.72?'器に、かりかり。':t<2?'カラカラ、コロコロ。':'はい、どうぞ。';
 return '……。';
}
function flehmenCaption({kind,t}){
 if(t<flehmenStart(kind))return 'すん、すん……';
 if(kind==='groom'&&t<flehmenBeat.enlarged)return 'ぴたっ。';
 return '……。';
}
function greetingCaption(s){
 const t=noseTime(s);
 if(s.touch.flehmen&&t>noseAt)return '……。';
 if(t<.58)return 'そっと指をさしだした。';
 if(t<noseAt)return 'すん、すん……';
 if(s.contact.tone==='cross')return '……少し、身を引いた。';
 if(t<2.44)return 'ちょん。';
 return s.name+'が、目を細めた。';
}
let sayPulse;
// Hold the highlight long enough to notice while watching the cat. An inset
// line stays within the three-line caption and never shifts the controls.
const captionLight={
 backgroundColor:'#ffce6761',color:'#fffef2',
 boxShadow:'inset 0 2px #ffcf70, inset 0 -2px #ffcf70'
};
const captionFrames=[captionLight,{...captionLight,offset:.2,easing:'ease-out'},
 {backgroundColor:'transparent',color:'#ffdd96',boxShadow:'inset 0 2px transparent, inset 0 -2px transparent'}];
// Protect the newly exposed controls, including automatic exits. Do not
// restart the timer for caption, score, timer or ordinary button updates.
const panelGuardMs=300;
let panelOwner=null,panelView='',panelReadyAt=0;
function controlView(v,challenge){
 if(v.visit)return 'visit-'+v.visit.phase;
 if(v.quiz)return 'quiz';
 if(challenge)return 'challenge';
 if(v.relocation)return 'move-'+v.relocation.stage+(v.relocation.stage==='lure'&&v.relocation.other?'-other':'');
 if(v.match){
  if(['ready','end','retired'].includes(v.match.phase))return 'match-'+v.match.phase;
  return 'timed';
 }
 if(v.scene==='kitchen'){
  const k=v.kitchen;
  if(k.run)return 'timed';
  return 'kitchen-'+(k.wiping?'wipe':k.mode);
 }
 if(v.scene==='room'){
  if(v.flow||v.thrill)return 'transition';
  if(v.chore)return 'tool-'+v.chore;
  if(outside(v.life.phase))return 'hall';
  if(v.life.phase==='wormTrap')return 'trap';
  if(inLap(v))return 'lap';
  if(v.intro)return 'intro';
 }
 if(v.napTouch)return 'nap';
 return cameraView(v);
}
function guardPanel(owner,view,now){
 if(panelOwner!==owner||view==='timed')panelReadyAt=0;
 else if(panelView!==view)panelReadyAt=now+panelGuardMs;
 panelOwner=owner;panelView=view;
 return now<panelReadyAt;
}
// Place labels in the visible part of the 360px stage (cropped in landscape).
// A valid previous position wins, even when another one is slightly nearer.
function labelSpot(view,blocks,w,h,anchor,old){
 const right=view.x+view.w-w,bottom=view.y+view.h-h;
 if(right<view.x||bottom<view.y)return;
 const free=({x,y})=>x>=view.x&&x<=right&&y>=view.y&&y<=bottom&&
  blocks.every(b=>x+w+5<=b.x||b.x+b.w+5<=x||y+h+5<=b.y||b.y+b.h+5<=y);
 if(old&&old.w===w&&old.h===h&&free(old))return old;
 const left=clamp(anchor.x-w/2,view.x,right),top=clamp(anchor.y-h/2,view.y,bottom);
 let best,score=Infinity;
 const xs=[left,view.x,right],ys=[top,view.y,bottom];
 for(const b of blocks){xs.push(b.x-w-6,b.x+b.w+6);ys.push(b.y-h-6,b.y+b.h+6)}
 for(const x of xs)for(const y of ys){
  const d=(x-left)**2+(y-top)**2;
  if(d>=score||!free({x,y}))continue;
  best={x,y,w,h};score=d;
 }
 return best;
}
const toolLabels=['bellTool','warnTool','doorTool','storyTool','cleanTool'];
let lastRibbon=null;
function overlayObstacles(toy){
 const blocks=[];
 const avoid=(x,y,w,h)=>blocks.push({x,y,w,h});
 if(toy){
  const a=s.toy,b=shaft(a);
  let {x,y}=a.origin;
  if(a.phase==='walk'){
   const d=Math.max(0,a.timer-.28)*111;
   x+=a.right?d:-d;y-=Math.min(45,d*.34);
  }else if(a.pin){x=b.x+(a.right?-44:44);y=b.y+28}
  else if(a.phase==='jump'){
   const j=clamp(a.timer/flightTime(a),0,1),end=landing(a.target,a.land,a.right);
   x+=(end.x-x)*j;y+=(end.y-y)*j-(a.catches+a.misses?36:53)*Math.sin(j*Math.PI);
  }
  avoid(x-85,y-143,170,157);
  avoid(Math.min(b.h.x,b.x)-27,Math.min(b.h.y,b.y)-29,Math.abs(b.h.x-b.x)+54,Math.abs(b.h.y-b.y)+58);
  return blocks;
 }
 const c=roomCatCenter(),k=lifeSize(s);
 avoid(c.x-53*k,c.y-65*k,106*k,99*k);
 avoid(s.p.x-30,s.p.y-83,60,96);
 avoid(26,125,53,44);avoid(145,116,39,36);
 avoid(278,0,82,110);
 if(wandOnFloor(s)){
  const {tip,dx,dy}=floorWand(s);
  avoid(Math.min(tip.x,tip.x+dx)-15,tip.y-14,Math.abs(dx)+30,dy+28);
 }
 return blocks;
}
function floatingLabels(room,toy,ribbon){
 const field=$('playfield'),tools=$('roomTools'),band=$('ribbon');
 tools.hidden=!room;
 if(!room&&!toy||!tools.querySelector){
  band.hidden=true;lastRibbon=null;return false;
 }
 const box=stage.getBoundingClientRect(),outer=field.getBoundingClientRect(),scale=box.width/360;
 if(!scale){band.hidden=true;return false}
 const dx=box.left-outer.left,dy=box.top-outer.top;
 const view={x:Math.max(0,-dx)/scale+5,y:Math.max(0,-dy)/scale+5,
  w:Math.min(outer.width,box.width)/scale-10,h:Math.min(outer.height,box.height)/scale-10};
 const blocks=overlayObstacles(toy);
 const bodyCount=2,fixturesEnd=blocks.length;
 for(const name of ['transferToast','bonusToast','albumToast']){
  const el=$(name);
  if(el.hidden)continue;
  const r=el.getBoundingClientRect();
  if(r.height)blocks.push({x:(r.left-box.left)/scale,y:(r.top-box.top)/scale,w:r.width/scale,h:r.height/scale});
 }
 const place=(el,spot)=>{
  if(!spot){el.hidden=true;return}
  el.hidden=false;
  el.style.left=(dx+spot.x*scale)+'px';el.style.top=(dy+spot.y*scale)+'px';
  blocks.push(spot);
 };
 if(room){
  const story=storyControl(s),door=doorControl(s);
  const offers=[
   [typeof doorPrompt==='function'&&doorPrompt(s),307,134],
   [canWarn(s)&&'こら！',s.cat.x,s.cat.y+39],
   [door,317,143],
   [story!==door&&story,86,98],
   [offerVacuum()&&'掃除機',306,194]
  ];
  for(const [i,id] of toolLabels.entries()){
   const el=$(id),[label,x,y]=offers[i];
   if(!label){el.hidden=true;el.spot=null;continue}
   const words=el.querySelector('span');
   const text=id==='bellTool'?(label.split('\n')[1]||'ピンポーン！')+'\n玄関へ':label;
   if(id==='bellTool')el.classList.toggle('ringing',!!doorNotice(s));
   if(words.textContent!==text)words.textContent=text;
   el.hidden=false;
   const w=el.offsetWidth/scale,h=el.offsetHeight/scale;
   // Keep the chime over the door, even when someone walks past it.
   if(id==='bellTool'){
    el.spot={x:view.x+view.w-w-2,y:view.y+12,w,h};
    place(el,el.spot);continue;
   }
   // On a very narrow landscape screen the tool can approach a fixture
   // more closely. Always keep both characters and other buttons clear.
   const approach=blocks.slice(0,bodyCount).concat(blocks.slice(fixturesEnd));
   el.spot=labelSpot(view,blocks,w,h,{x,y},el.spot)||labelSpot(view,approach,w,h,{x,y},el.spot);
   place(el,el.spot);
  }
 }
 if(!ribbon){band.hidden=true;lastRibbon=null;return false}
 const same=lastRibbon?.owner===s&&lastRibbon.text===ribbon;
 if(!same){
  band.textContent=ribbon;band.hidden=false;
  const cat=blocks[0];
  lastRibbon={owner:s,text:ribbon,spot:labelSpot(view,blocks,band.offsetWidth/scale,band.offsetHeight/scale,
   {x:cat.x+cat.w/2,y:cat.y-20})};
 }else if(lastRibbon.spot){
  const p=lastRibbon.spot;
  if(labelSpot(view,blocks,band.offsetWidth/scale,band.offsetHeight/scale,p,p)!==p)lastRibbon.spot=null;
 }
 place(band,lastRibbon.spot);
 return !band.hidden;
}
let lastLight=-Infinity,lastLightText='';
function highlightCaption(el,text){
 // Counts, repeated sounds and short rapid changes share a single cue.
 const key=text.replace(/[0-9０-９]+/g,'#'),now=performance.now();
 if(key===lastLightText||now-lastLight<1600)return;
 lastLight=now;lastLightText=key;
 sayPulse?.cancel();sayPulse=null;
 if(!reduceMotion())sayPulse=el.animate?.(el===$('say')?captionFrames:[
  {borderColor:'#ffdb7b',boxShadow:'0 0 7px #ffdf91'}, {borderColor:'#ffdb7b99',boxShadow:'none'}
 ],{duration:680});
}
function fitCaption(say){
 // Prefer natural clause boundaries on small displays. Very long instructions
 // stay scrollable in the same two lines, including with larger system fonts.
 say.classList?.remove('dense');
 if(say.scrollHeight>say.clientHeight)say.classList?.add('dense');
}
function stampCaption(kind,count){
 const [,base,line]=chores[kind];
 return line.replace(/！$/,'。')+(count>base?' 気まぐれで':'　')+'肉球 ＋'+count;
}
// A direct response (e.g. end of shift) owns the comment area. Hold the
// small receipt, not the room clock. A full card has its own canvas.
function stampCaptionBusy(now){
 return now<until&&!cleanTrayView(s)&&!(s.diary.stamp&&fullStamp(s.diary));
}
// Keep the reason beside the committed total after the paw has landed.
// Use the existing room feed so this never blocks play or survives a new day.
function stampReceipt(frame,now){
 const feed=roomFeed(),stamp=s.diary.stamp;
 if(frame&&(frame.landed===undefined||!frame.n))delete feed.receipt;
 else if(frame&&feed.receipt?.stamp!==stamp){
  const kind=stamp.kind;
  const name=({karuta:'カルタ',ball:'ラリー',mole:'ネズミ争奪戦',playday:'専属遊び係'})[kind]||chores[kind][0];
  feed.receipt={stamp,text:name+' ＋'+frame.n,until:now+4800};
 }
 return now<feed.receipt?.until?feed.receipt.text:'';
}
function updateStampBadge(shown,zero=false,receipt=''){
 const badge=$('badge');
 const label=zero?'今回はスタンプ 0個':shown.title+' '+shown.filled+'/'+cardSize;
 if(badge.dataset?.rankLabel!==label){
  badge.innerHTML=padPrint+label;
  if(badge.dataset)badge.dataset.zero=zero?'yes':'no';
  if(badge.dataset)badge.dataset.rankLabel=label;
 }
 if(badge.dataset&&(badge.dataset.receipt||'')!==receipt){
  if(receipt)badge.dataset.receipt=receipt;
  else delete badge.dataset.receipt;
 }
 const reading=(zero?label+'　':'')+'スタンプカード　'+shown.title+'　'+cardSize+'個中'+shown.filled+'個'+(receipt?'　'+receipt:'');
 if(badge.getAttribute?.('aria-label')!==reading)badge.setAttribute('aria-label',reading);
 return badge;
}
function hud(){
 if(s.match?.receive)return;
 const room=s.scene==='room',empty=s.meal==='empty',end=s.meal==='done',a=s.toy;
 const bubbleFrame=canvasBubbles.get(g);
 const spoken=bubbleFrame?.owner===s?bubbleFrame.text:'';
 const rank=progress(s.diary);
 const pending=room&&s.diary.stamp&&(!workDesk(s)||homeRoom(s))&&menu!=='card'&&!(typeof holidayActive==='function'&&holidayActive(s))?stampFrame(s.diary,rank):null;
 const noticeTime=performance.now();
 const frame=pending&&canStamp(s)&&!readingResume(s)&&!stampCaptionBusy(noticeTime)?pending:null;
 // Follow the 20/20 animation only while it is the latest sheet. A queued
 // award already appears on the card and in close-ups. Never roll it back
 // to the subtotal on the old certificate when the room reappears.
 const latestSheet=pending&&pending.landed===undefined&&!pending.promoted&&!pending.finished&&stampIndex(s.diary)===s.diary.jobs.length-1;
 const shown=latestSheet?{title:pending.title,filled:pending.total}:rank;
 const zero=frame?.n===0;
 const receipt=room&&!s.flow&&(!workDesk(s)||homeRoom(s))&&!popup.open?stampReceipt(frame,noticeTime):'';
 const badge=updateStampBadge(shown,zero,receipt);
 badge.disabled=!!s.flow;
 paintPawFlight(s,frame,badge);
 if(!transferToast(noticeTime))bonusToast(noticeTime);
 else $('bonusToast').hidden=true;
 $('name').disabled=!!s.quiz||!room||!!s.flow||!!s.relocation;
 $('name').textContent=(trial?'検証・':'')+s.name;
 const time=s.flow?.kind==='dusk'?'その日の夜':
  s.day+'日目 '+(s.scene==='kitchen'&&s.kitchen.night&&!trial?'深夜':[Math.floor(s.clock/3600)%24,Math.floor(s.clock/60)%60].map(n=>String(n).padStart(2,'0')).join(':'));
 if((!s.gameStart||trial||typeof updateHomeClock!=='function')&&$('time').textContent!==time)$('time').title=$('time').textContent=time;
 $('suspend').hidden=!!trial||!started;
 $('status').textContent=currentCheck&&holdingStampResult()?'結果を表示中\nタップで再開':
  trial?(s.searchMusic&&s.scene==='room'?'BGM試聴中':'お試し中')+'\n終了で元に戻ります':problem||(s.scene==='kitchen'?'台所':dwelling(s).name);
 if(typeof updateHomeClock==='function')updateHomeClock(time);
 syncCareWalk();
 if(typeof holidayHud==='function'&&holidayActive(s)){showOpeningCue('');pauseRoomNotice();return holidayHud()}
 if(typeof workHud==='function'&&workHud()){showOpeningCue('');pauseRoomNotice();return}
 let msg=empty?restingCaption():end?'器が空っぽになった。':({watch:'顔を上げた。',follow:'こっちへ歩いてくる。',call:'足元で鳴いている。',return:'器に向かっている。',solo:'ひとりで戻っていく。',pause:'器の前で、じっとしている。\n距離や視線を変えてみよう。',eat:'カリカリ、カリカリ。'})[s.meal];
 if(room&&['toy','pet','hug','sniff'].includes(previousScene))dayReadyAt=performance.now()+420;
 previousScene=s.scene;
 if(room){
  if(s.intro&&s.lessonFlags===undefined)learn(0);
  if(s.intro)msg=s.name+'が、こっちを見ている。';
  else if(s.house.reply)msg={approach:'こっちに来るかな？',look:'ふと、顔を上げた。',startle:'びっくりしたみたい。'}[s.house.reply.kind];
  else if(s.target)msg='てくてく……';
  else if(empty&&typeof holidayWake==='function'&&holidayWake(s))msg='今日はふたりで、のんびり。';
  else if(empty&&s.day>=2&&s.age<6)msg=s.day+'日目の朝。今日はどんな様子かな？';
  else if(empty&&s.day===1&&s.greeting<2.5)msg='あれ、どこへ行くのかな？';
  else if(empty)msg=restingCaption();
  else if(s.meal==='eat'&&s.hearty&&s.remaining<=7)msg='夢中でぱくぱく。いい食べっぷり！';
  else if(s.meal==='eat'&&s.remaining>7)msg=s.house.water||settings.hints===false||s.day===1&&s.gameStart&&!trial?'カリカリ……。':'カリカリ……。\n水色の器をタップして水替え。';
  else if(end&&s.house.extraFood&&!s.life.round)msg='……足した分、そっくり残ってる。';
  else if(end)msg=homeShift(s)||s.life.round?restingCaption():typeof holidayAvailable==='function'&&holidayAvailable(s)?'今日はお休み。のんびりしよう。':'「今日のまとめ」で写真を選んで、おやすみなさい。';
 }
 if(room&&s.life.phase!=='rest'){
  const l=s.life;
  msg=pawPhases.includes(l.phase)?(l.phase==='heldPawPunch'&&l.time>.2?'ぺしっ。':
   l.phase==='heldPawLick'?'ぺろ、ぺろ。':l.phase==='pawRun'?'トトトッ。':
   l.phase.startsWith('heldPaw')?'……。':'とことこ。'):({hop:'ぴょんっ。',approachKnee:'トトトッ。',stand:'ちょい、ちょい。',flee:'サッ……。',lookBack:'……。',peek:'ん？',notice:'……！',window:'タタタッ',chatter:spoken,watchSky:spoken,droop:'……行っちゃった。',seekOwner:'とぼ、とぼ……',
   protest:l.time<1.35?'にゃああぁ……！':'下僕「えっ、私に言われても……」',ankle:l.time<.32?'……':'下僕「なんで私！？」',
   toStroke:'とことこ。',toNuzzle:'とことこ。',toNip:'とことこ。',softStroke:'そっと、なでなで。',headRub:'ぐいっ、すりすり。',roomNip:l.time<.32?'……':'かぷっ！',
   fetch:'とことこ。',carry:'……んにゃ。',offer:'ころん。',swat:'ていっ。',pounce:'たっ！',
   zoom:'ダダダッ！',dash:'ダダダダッ！',stare:'……。',rub:'とことこ。',settle:'すりっ。',legWash:'ぺろ、ぺろ。',legLook:l.time<4.55?'……。':'ぺろ、ぺろ。',wash:'ぺろ、ぺろ。',afterPetWash:'ぺろ、ぺろ。',returnBowl:'とことこ。'})[l.phase];
 }
 if(room)msg=deliveryCaption(s,momentCaption(houseCaption(msg)));
 if(s.scene==='kitchen')msg=kitchenHint(s.kitchen);
 if(s.scene==='hug')msg=hugCaption();
 if(s.match)msg=matchCaption(s.match);
 if(s.scene==='sniff')msg=sniffCaption();
 if(room&&s.afterToy>0&&!s.target&&s.life.phase==='rest')msg='下僕「？？？」';
 const cue=s.scene==='toy'?toyCue(s):null;
 if(cue){
  msg=cue.thought||cue.sound||'';
  if(a.phase==='wait')msg=wandMode()==='direct'?'羽をドラッグしてみよう。':wandMode()==='classic'?'下の黄色い持ち手をドラッグしてみよう。':'黄色い持ち手をドラッグしてみよう。';
  if(a.phase==='hold'&&a.catches===1&&!a.tugs)msg=wandMode()==='direct'?'羽を引っ張ってみよう。':'持ち手を引っ張ってみよう。';
 }
 if(s.scene==='food')msg=empty?'器をタップして、ご飯を出せます。':
  s.house.extraFood===maxScoops?'もう山盛り。まだ足すの？':
  asksForSeconds(s)?'また、おなかがすいたみたい。':
  end&&!s.house.extraFood?'器は空っぽ。もう一杯？':'まだ入ってる。もう少し足す？';
 if(s.scene==='pet')msg=s.finger>0?greetingCaption(s):({
  content:s.name+'は満足したようだ。',
  stroke:isPurring(s)?'ゴロゴロゴロ……':'目を細めた。',refuse:'すっ……。',ask:'ぐいっ。',calm:'……ふぅ。',nip:'かぷっ。',bite:'ガブッ！',
  grab:'がしっ！',handKick:'ケリケリケリッ！',free:s.touch.mood==='nip'?'……。':'下僕「'+biteThought(rank.level)+'」'
 })[s.touch.phase]||(settings.hints===false||(lessons()&(skipHints|learnedStroke))?s.name+'のそばに、そっと手を伸ばした。':'頭や背中を指でそっと なでてみよう。');
 if(currentCheck?.id==='waist'&&s.scene==='pet'&&s.touch.phase==='idle'&&!s.finger&&!s.touch.bristle)
  msg='しっぽの付け根の少し手前を、指でトントン。';
 if(s.scene==='pet'&&s.touch.phase==='pat')
  msg=s.touch.timer>1.8?'下僕「……止めると舌も止まる。」':s.touch.pats===1?'お尻がすこし上がった。':'下僕「……何をなめてるの？」';
 if(s.scene==='pet'&&s.touch.phase==='patBite')
  msg=s.touch.timer<.41?'ぴたっ。':s.touch.timer<.98?'':'下僕「……最後の１回、いらなかったか。」';
 if(currentCheck?.id==='sakanade'&&s.scene==='pet'&&s.touch.phase==='idle'&&!s.touch.bristle&&!s.finger)
  msg='背中をそっとなでてみよう。';
 if(s.scene==='pet'&&s.touch.bristle&&!s.finger){
  const {level,t,active}=reversePose(s.touch);
  const thoughts=['','下僕「……あれ？」','耳が伏せた。','下僕「しっぽが２倍になった。」','下僕「申し訳ございません。」'];
  if(t<0)msg=level===1?'しっぽから頭へ、すーっ。':thoughts[level-1];
  else msg=active&&t<(level===4?reverseTiming.release:1.1)?'':thoughts[level];
 }
 if(s.scene==='pet'&&s.napTouch){
  const a=s.napTouch;
  msg=!a.active?'寝ている頭や背中を、そっとなでよう。':
   a.pet==='bite'?'かぷっ！':a.pet==='leave'?'……。':a.pet==='belly'?'ころん。おなかが見えた。':
   a.t>1.3?'すぅ……すぅ……。':a.pet==='peek'?'ちらっ……。':isPurring(s)?'ゴロゴロゴロ……':'すぅ……すぅ……。';
 }
 if(room&&tapSeries?.state===s&&s.catTime>=tapSeries.hint&&s.catTime<tapSeries.hint+2.6)
  msg='……ダブルタップしてみる？';
 if(gripMode()==='direct'&&(s.chore||s.scene==='kitchen'&&s.kitchen.mode!=='room'&&!s.kitchen.wiping&&!s.kitchen.fan)){
  const mode=s.chore||s.kitchen.mode;
  const direct={vacuum:'砂を直接なぞって吸おう。',mop:'足跡を直接なぞって拭こう。',scoop:s.house.bits?'固まりをタップしてすくおう。':'砂を左右になぞろう。',sweep:'粉と足跡を直接なぞろう。',wipe:'白い前足を直接なぞろう。',dry:'水滴を直接なぞろう。'};
  if(direct[mode])msg=[direct[mode],...msg.split('\n').slice(1)].join('\n');
 }
 if(s.scent)msg=scentCaption(s.scent);
 if(room&&s.guests?.paper===s.day&&s.meal==='empty'&&s.age<4)msg='ご近所さんが障子紙を届けてくれた！';
 if(room&&s.guests?.specialMeal===s.day&&s.meal==='return')msg='じーっ……。昨日の大将の料理は特別です。';
 if(s.visit)msg=visitCaption(s.visit);
 const taskLabel=s.visit?msg:s.quiz?s.name+'クイズ　'+quizCaption(s):s.chore||cleanTrayView(s)||s.scene==='kitchen'?msg:'';
 const stamp=s.diary.stamp;
 const announce=stamp?.up&&frame?.finished;
 const actionLine=frame&&!zero&&!spoken&&!cleanTrayView(s)&&s.life.phase!=='rest'&&msg?.split('\n')[0];
 updateAlbumToast();
 if(announce){
  msg=frame.rank.level===2?'「しぐさ」に「ゆっくりまばたき」が増えた。':'「'+s.name+'、次は何なりと。」';
  if(frame.rank.filled)msg+='\n次のカードに '+frame.rank.filled+' 個、繰り越した。';
 }
 else if(frame){
  const grade=s.diary.grades?.[s.diary.jobs[stampIndex(s.diary)]];
  msg=frame.n?stampCaption(stamp.kind,frame.n):
   '「'+chores[stamp.kind][0]+'」完了。\n'+skippedStampLine(s.name)+(frame.rank.zeros===10?'\n特別称号「無償の愛」':grade?.appeal==='open'?'\nカードから異議あり！':'');
  if(stamp.roll&&frame.filled<cardSize&&frame.slot<frame.rank.filled)
   msg+='\n満タン！　残り '+frame.rank.filled+' 個は次のカードへ。';
  if(frame.n&&frame.rank.points===frame.n&&s.gameStart&&(!trial||s.adoption&&!currentCheck)&&settings.hints!==false)
   msg+='\n20個たまると初昇格。「ゆっくりまばたき」が使えるよ。';
 }
 // A full card or another queued award must not hide the immediate receipt.
 if(cleanTrayView(s)&&(!frame||stamp.kind!=='tray')){
  const count=s.diary.grades?.[s.day+'tray']?.value;
  msg=count?stampCaption('tray',count):'砂をきれいにならした。';
 }
 // Keep the award and the current action within the three reserved lines.
 if(actionLine&&actionLine.length<=20&&msg.length<=40&&!msg.includes('\n'))msg+='\n'+actionLine;
 const reaction=s.house?.flehmen;
 const challenge=dojoOffer(s);
 // Keep the cue outside the changing controls so a HUD refresh cannot replay it.
 const duelCue=$('duelCue'),duel=challenge&&challenge!=='karuta';
 if(duel&&duelCue.hidden)$('duelTitle').textContent=s.name+'からの挑戦！';
 duelCue.hidden=!duel;
 const roaming=room&&!s.flow&&!s.chore&&!s.thrill&&!challenge&&!s.quiz&&!s.relocation&&!s.visit&&!inLap(s)&&!cleanTrayView(s)&&s.life.phase!=='wormTrap';
 const quiet=roaming&&!reaction&&!frame&&noticeTime>=until&&!readingResume(s);
 const detail=quiet&&!s.playHint&&typeof roomNotice==='function'&&roomNotice(s);
 const afternoon=quiet&&!s.clip&&!s.quizInvite&&!s.guests?.bell&&!hasPackage(s,'bell')&&roomFeed().afternoon;
 const notice=roomAnnouncement(quiet&&!s.clip&&!afternoon,noticeTime)||afternoon;
 const playTip=quiet&&s.playHint?'次からは「あそぶ」→「'+(s.playHint===playTitles.karuta?karutaTitle(s):s.playHint)+'」へ。':'';
 const firstCue=openingCue(noticeTime,quiet&&!notice&&!playTip&&!detail&&!s.house.reply&&!press&&!pendingTap);
 showOpeningCue(firstCue);
 const instruction=firstCue==='door'?'開けたままでも大丈夫。閉めるときは扉をタップ。':
  firstCue==='water'?'水色の器をタップすると、水を替えられます。':
  (!firstCue||firstCue==='dish')&&quiet&&!s.quizInvite&&!notice&&!playTip&&!detail&&!s.target&&!s.house.reply&&!press?.catTap&&!pendingTap&&
  s.life.phase==='rest'&&(empty||end)&&!s.afterToy&&!s.house.dodge&&!s.life.napReply&&walkHint();
 $('skipGuide').hidden=!instruction||firstCue==='door';
 $('boxLater').hidden=$('boxOrder').hidden=!(s.scene==='boxStory'&&s.boxHome.phase==='phone')||(!started&&!trial);
 if(s.jigsaw)msg=jigCaption(s.jigsaw);
 const seasonLine=roaming&&!frame&&!s.quizInvite&&!s.guests?.bell&&seasonCaption(s);
 const message=s.clip?clawCaption():s.scene==='boxStory'?boxCaption(s.boxHome):readingResume(s)?resumeCaption(msg):s.quiz?quizCaption(s):challenge?challengeText(challenge):s.relocation?relocationCaption(s):s.thrill?.kind==='race'&&s.thrill.t<thrillImpact?raceLines[raceOutcome(s.kitchen)]:s.thrill&&s.thrill.t>=thrillImpact?'……':reaction?flehmenCaption(reaction):
  s.flow?flowCaption(s.flow):cleanTrayView(s)?msg:noticeTime<until?banner:notice||playTip||seasonLine||detail||instruction||msg;
 const mode=s.flow?.kind||(s.thrill?.t>=thrillImpact?s.thrill.kind:'');
 const night=mode==='dusk'||mode==='dawn';
 const light=night?(mode==='dusk'?1-smooth(s.flow.t,.1,2.4):smooth(s.flow.t,2.6,4.2)):1;
 const controls=controlView(s,challenge);
 if(!popup.open&&!mode&&panelOwner===s&&controls!==panelView&&
    !['timed','dialog','transition'].includes(panelView)&&controls!=='timed')revealPage($('panel'));
 const guarding=guardPanel(s,controls,performance.now());
 $('panel').inert=!!mode||cleanTrayView(s)||guarding;$('topControls').inert=!!mode;
 $('panel').style.opacity=mode?String(.46*light):'1';
 $('topControls').style.opacity=String(light);
 $('camera').disabled=!!mode&&!recording;
 $('stage').style.cursor=mode||s.quiz?'default':'pointer';
 const say=$('say');
 const roomRibbon=quiet&&!seasonLine&&s.life.phase!=='legLook'&&!spoken&&
  !instruction&&!notice&&!playTip&&message&&!s.quizInvite&&(detail?message.length<=46:message.length<=23)&&!/[「」\n]|押|タップ|選|ドラッグ|引っ張|試して|してみ|見よう|見てみ|できます|しよう|歩こう|持ち手|替え|なぞ|引いて|へ。/.test(message)?message:'';
 $('roomTools').inert=guarding||!!mode;
 // A cat sound owns the frame. Keep instructions, scores and time-limited
 // notices in the lower panel, and let thoughts appear between sounds.
 const ribbonText=!spoken&&cue&&message===cue.thought?message:roomRibbon;
 const floating=floatingLabels(roaming,s.scene==='toy',ribbonText);
 const narration=quiet&&!s.intro&&!s.quizInvite&&!notice&&!playTip&&!detail&&!instruction||
  ['pet','hug','sniff'].includes(s.scene)&&!mode&&!reaction&&performance.now()>=until;
 const inBubble=!!spoken&&(cue?.sound===message||narration&&message===msg&&
  !/タップ|ドラッグ|なでよう|なでてみよう|引っ張|押して|もう一度|少し離れ|\n/.test(msg));
 // Preserve the descriptive status for screen readers. Eating instructions
 // stay visible below the canvas even when the crunch is already drawn.
 const caption=spoken==='カリカリ'?message.replace(/^カリカリ……。\n/,''):message;
 // Only attach the quiz button to its own prompt, never to a higher priority notice.
 if(typeof showQuizInvite==='function')showQuizInvite(!!s.quizInvite&&!!detail&&message===detail&&!popup.open);
 say.classList?.toggle('besideCat',floating||inBubble);
 if(say.textContent!==caption){
  if(caption&&s.scene==='room'&&!popup.open&&!s.flow&&!s.chore&&!instruction&&!workDesk(s)&&!challenge){
   const words=recentWords.get(s)||[];
   if(words.at(-1)!==caption)recentWords.set(s,[...words.filter(x=>x.replace(/\s/g,'')!==caption.replace(/\s/g,'')).slice(-2),caption]);
  }
  if(jigDigit(s.jigsaw)&&caption===msg&&say.appendChild){
   say.textContent=caption.slice(0,-1);
   const digit=document.createElement('strong');
   digit.style.cssText='font-size:2em;line-height:1;color:#8de4cb;font-variant-numeric:tabular-nums';
   digit.textContent=caption.slice(-1);say.appendChild(digit);
  }else say.textContent=caption;
  // Wait for the actual caption, including when another notice took priority.
  const hug=s.diary.hug;
  if(s.scene==='hug'&&hug&&!soundedHugs.has(hug)){
   const cue=hug.result==='duck'&&message===escapeLine(s.name)?'escapeA':
    hug.result==='slipOut'&&message===liquidLine(s.name)?'toroC':null;
   if(cue){soundedHugs.add(hug);touchSound(cue,0)}
  }
  if(!caption||inBubble){sayPulse?.cancel();sayPulse=null}
  else if(!mode&&!popup.open)highlightCaption(floating?$('ribbon'):say,caption);
  say.scrollTop=0;
  fitCaption(say);
 }
 const sniff=s.diary.sniff;
 const canHug=s.scene==='pet'&&!s.finger&&!petLocked(s.touch)&&(empty||end);
 const canSniff=canHug&&rank.available>0;
 const sniffHelp=btn('sniffHelp','猫吸い０回\n増やし方','sniff link');
 let panelKey=[room&&isHidden(s),room&&dayActionLabel(),room&&homeShift(s)&&!!homeBusy(s),room&&hasPackage(s,'bell'),room&&hasPackage(s,'out'),room&&livingLureReady(s),s.clip?.phase,s.clip?.paw,clawOffer(),clawCount(s),s.boxHome?.phase,s.jigsaw?.phase,!!s.playHint,room&&replayChoices().length,s.action==='food',atDoor(s),!!s.visit?.entering,!!s.visit?.leaving,s.visit?.kind,s.visit?.phase,room&&canVisit(s),canWarn(s),s.quiz?.phase,challenge,s.relocation?.other,readyForBoxes(s.relocation),s.relocation?.stage,s.relocation?.treats,s.relocation?.blanket,wallet(s).offer,room&&storyControl(s),room&&doorControl(s),outside(s.life.phase),offerVacuum(),!!s.scent,!!s.scent?.part&&s.scent.t<scentEnd,s.life.phase==='wormTrap',!s.match&&gripMode(),s.napTouch?.pet,!!sniff&&sniffDone(sniff),room&&canTopUp(),s.meal==='eat',s.scene==='kitchen'?kitchenPanelKey(s.kitchen):'',s.match?.speed,(s.match?.ball||s.match?.mole)&&s.match.phase,s.match&&((reviewing(s.match)||['end','leave','ready'].includes(s.match.phase))?s.match.phase:'play'),s.match&&matchLocked(s.match),cleanTrayView(s)?'tray-finished':s.chore,inLap(s),s.diary.hug?.t>.8,canHug,canSniff,s.diary.hug?.t>.56,s.diary.hug?.t>=.8,s.diary.hug?.t>2.12,s.diary.hug?.t>=1.5,s.diary.hug?.t>=3.97,!!sniff?.tried,sniff?.t>=1.25,sniff?.t>=1.95,s.scene,s.day,dayEnabled(),empty,end,s.look,petLocked(s.touch),s.touch.phase==='content',!!s.finger,!!trial,!!s.intro].join();
 if(taskLabel&&stage.getAttribute?.('aria-label')!==taskLabel)stage.setAttribute('aria-label',taskLabel);
 if(lastPanel===panelKey){if(s.match)updateHandPad(s.match);return}
 lastPanel=panelKey;
 $('panel').setAttribute('data-scene',s.scene);
 const mealNote=mealInProgress(s)&&!challenge&&!s.scent&&['pet','toy'].includes(s.scene)?
  '<div class="mealNote">食事はひと休み。部屋に戻ると再開します。'+(s.scene==='pet'?'<br>抱っこ・猫吸い・ミニゲームは食後に。':'')+'</div>':'';
 $('panel').innerHTML=(s.clip?clawPanel():s.scene==='boxStory'?boxPanel(s.boxHome):s.jigsaw?jigPanel(s.jigsaw):s.visit?visitPanel(s.visit):s.quiz?quizPanel(s):challenge?challengePanel(challenge):room?roomActions():
 s.scene==='kitchen'?kitchenPanel(s.kitchen):s.match?matchPanel(s.match):s.scene==='hug'?hugPanel():
 s.scent?scentPanel(s.scent):s.scene==='sniff'?sniffPanel():
 s.napTouch?row(btn('leave','そっと離れる','mint'),['bite','leave'].includes(s.napTouch.pet)?'':canSniff?btn('sniff','猫吸い　あと '+rank.available+' 回','sniff'):sniffHelp):
 s.scene==='food'?row(btn('leave','戻る'),btn('serve',empty?'器に出す':'器に足す',empty?'sun':'mint')):
 s.scene==='toy'?row(gripButton(),btn('leave','遊びを終える')):
 s.touch.phase==='content'?row(btn('leave','そっと手を引く','mint')):
 row(btn('leave','部屋に戻る'),petLocked(s.touch)?'':btn('finger',s.finger?'指を引く':'指をさしだす','mint'),!s.finger&&!petLocked(s.touch)?btn('scent','匂いをかぐ','mint'):'')+(canHug?row(btn('hug','抱っこ','mint'),canSniff?btn('sniff','猫吸い\nあと '+rank.available+' 回','sniff mint'):sniffHelp):''))+mealNote;
 if(s.scene==='boxStory'&&s.boxHome.phase==='ask')paintNyamazon($('panel'));
 if(s.match)updateHandPad(s.match);
 if(!taskLabel)stage.setAttribute('aria-label',inLap(s)?'膝の上で寝ている。床をタップして立ち上がる':s.intro?'青い服があなたです。床をタップして移動':{clipping:'爪切り。肉球を押して、もう一度押すと切ります',boxStory:'段ボールハウス',match:s.match?.mole?moleHelp:s.match?.ball?ballHelp:'ねこぱんち道場。長押しで手を開き、離すと引っ込める',hug:'両手で抱き上げる',sniff:'猫の表情を見て、顔を寄せるか手を引く',room:'家の中。右上に玄関。左上に器、右下に机とトイレ、左下にベッド、上に水、下中央に台所。床を押して移動。猫は１回で遊ぶ、２回でなでる',food:empty?'器をタップしてご飯を出す':'器をタップしてご飯を足す',pet:s.scent?'肉球か鼻先をタップして匂いをかぐ':'猫をなでる',toy:'画面下の黄色い持ち手をドラッグして、棒の先の羽を動かす。捕まっても引っ張れる'}[s.scene]);
}

function quizCaption(s){
 const q=s.quiz;
 if(q.phase==='clue')return q.topic==='meows'&&quizCall(q)?quizCall(q)+'回目　にゃあ！':s.name+'のしぐさをよく見てね。';
 if(q.phase==='result')return clueReview(q);
 if(q.phase==='ask')return s.name+(q.topic?quizTopics[q.topic][1]:'はこのあと、何をするでしょうか？');
 if(q.phase==='reveal')return 'せいかいは……！';
 if(q.phase==='affection')return s.life.phase==='toNuzzle'?s.name+'がこちらにやってきた。':
  q.answer==='sofa-tease'?'下僕「……許す。」':'下僕「……分かってたよ。」';
 if(q.topic){
  if(q.phase==='act')return q.topic==='yesterday'?'昨日の様子を思い出してみよう。':
   q.topic==='meows'?(quizCall(q)?quizCall(q)+'回目　にゃあ！':'耳をすませて……'):s.name+'の動きに注目……';
  const answer=quizLabel(q,q.answer);
  return {where:answer+'にかくれんぼ。',jump:answer+'に飛びついた！',want:'お願いは「'+answer+'」でした。',meows:answer+'鳴きました！',taste:answer+'がお気に入り。',yesterday:'昨日は'+answer+'が犠牲に……。'}[q.topic];
 }
 if(q.phase==='act')return s.life.time>teaseAt(s)&&q.answer==='sofa-tease'?'バリバリバリッ！':s.name+'の動きに注目……';
 if(q.answer==='sofa-tease')return q.options[q.pick]===q.answer?'下僕「分かってたんだけどなぁ……」':'下僕「あっ、ソファが……！」';
 return roomStories[q.answer][5];
}
function quizPanel(s){
 const q=s.quiz,chosen=q.options[q.pick];
 const skip=btn('quiz-pass','今はいい');
 if(q.phase==='clue')return skip;
 if(q.phase==='ask')return '<div class="quizChoices">'+q.options.map((id,i)=>
  btn('quiz-'+i,'<b>'+['Ａ','Ｂ','Ｃ'][i]+'</b><span>'+quizLabel(q,id)+'</span>')).join('')+'</div>'+row(q.topic==='yesterday'?'':btn('quiz-again','もう一度見る'),skip);
 const result=q.phase==='result';
 if(q.phase==='affection')return '<div class="quizResult"><strong>'+esc(s.name)+'の甘えタイム</strong><span>当ててくれて、うれしかったのかな。</span></div>';
 if(result&&chosen===q.answer&&q.catId&&insight(s)){
  const n=insight(s),rank=insightTitles.find(([at])=>at===n);
  const entry=guideEntries(s).find(([at])=>at===n);
  const news=rank?'新称号　'+esc(insightTitle(s.name,rank)):entry?'取扱説明書に「'+entry[1]+'」を追加':'手帳で取扱説明書を見る';
  return '<div class="quizResult quizWin"><span>正解！　'+quizLabel(q,q.answer)+'</span>'+
   '<strong>愛猫理解度 ＋1</strong><small>'+news+'</small></div>';
 }
 return '<div class="quizResult"><span>下僕の予想　'+quizLabel(q,chosen)+'</span><strong>'+
  (result?(chosen===q.answer?'正解！　':'残念！　')+quizLabel(q,q.answer):'見届けよう！')+'</strong></div>';
}
