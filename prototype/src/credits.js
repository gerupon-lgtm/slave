// Category order also determines display numbers. Saves refer only to song IDs.
const songGroups=[
 ['お迎え',[
  ['opening','下僕の朝は早い','オープニング'],
  ['welcome','きみと目が合った','子猫のお迎え'],
  ['goods-gift','ようこそ、ご主人様','お迎え特典']
 ]],
 ['いつもの暮らし',[
  ['room','ひなたの指定席','部屋と食事'],
  ['toy','とれるもんなら','猫じゃらし'],
  ['pet','あと、ひとなで','なでる・抱っこ'],
  ['search','極秘任務、ソファの裏','捜索'],
  ['goods-shop','お財布は下僕持ち','お買いもの'],
  ['guest','いらっしゃいニャ','来客'],
  ['claws','爪切り危機一発','爪切り']
 ]],
 ['猫スリラーと夜の大運動会',[
  ['Smooth-Steps','Smooth Steps','猫スリラー'],
  ['thriller','ふたたび、覚醒','猫スリラー・レア曲'],
  ['race-A','深夜二時の号砲','夜中の大運動会 A'],
  ['race-B','廊下はサーキット','夜中の大運動会 B']
 ]],
 ['ミニゲーム',[
  ['dojo','一撃必敗','ねこぱんち道場'],
  ['mole','そこ、押さえてるにゃ！','下僕、そこ！'],
  ['my-tsurugi','猫のMy剣','猫と下僕とラリーと','ねこのマイつるぎ'],
  ['otetsuki','お手つき御免','猫あるあるカルタ']
 ]],
 ['組み立て',[
  ['assembly','説明書は猫の下','組み立て・パズル'],
  ['complete','検品お願いします！','完成'],
  ['failure','ネジがひとつ足りない','失敗'],
  ['rampage','あっ、ぜんぶ！','大暴れ']
 ]],
 ['うちの子クイズ',[
  ['quiz-start','さて、問題です！','出題'],
  ['quiz-clock','チクタク、チクタク','考え中'],
  ['quiz-correct','ピンポーン！','正解'],
  ['quiz-incorrect','ブッ、ブー','不正解']
 ]],
 ['勝敗と昇格',[
  ['win','勝ってしまった…','下僕の勝利'],
  ['lose','負けてこそ下僕','下僕の敗北'],
  ['promotion','遠慮が下がる','昇格']
 ]]
];
const songbook=songGroups.flatMap(([,tracks])=>tracks);
let listening=null,repeatSong=false,previewSongs=false;
const songKeys=songbook.map(t=>t[0]);
// Keep the existing key so previously unlocked songs survive the change
// from playback to events. Auditions and trials never count as play.
function unlockSongs(...ids){
 if(trial)return;
 const songs=Array.isArray(settings.heard)?settings.heard:[];
 let changed=false;
 for(const id of ids){
  if(!id||songs.includes(id)||!songKeys.includes(id))continue;
  songs.push(id);changed=true;
 }
 if(!changed)return;
 settings.heard=songs;
 try{localStorage.setItem(config,JSON.stringify(settings))}catch{}
}
function trackSceneSongs(v){
 if(trial||!started)return;
 const a=v.match;
 if(a){
  if(a.phase==='ready')return;
  const result=a.receive?a.phase==='result':a.phase==='end';
  const margin=a.receive?a.receive.points-(a.receive.catPoints??a.receive.cards):a.me-a.cat;
  unlockSongs(matchSong(a),result&&margin?(margin>0?'win':'lose'):null);
  return;
 }
 if(v.diary?.stamp?.up)unlockSongs('promotion');
 const event=eventTrack(v);
 if(event===null)return;
 if(event){
  // Opening and clock belong to the same question, even with an instant answer.
  if(event==='quiz-clock')unlockSongs('quiz-start',event);
  else unlockSongs(event);
  return;
 }
 const race=v.scene==='kitchen'&&v.kitchen?.run;
 if(race?.track)unlockSongs('race-'+race.track);
 if(v.thrill)unlockSongs(thrillSong(v.thrill));
 else if(!race&&!v.flow)unlockSongs(careSong(v));
}
// Only infer past events for which the accepted save still has evidence.
// Never infer a random variant from today's settings or a different race.
function restoreSongs(v){
 const d=v.diary,earned=new Set(['welcome']);
 if(v.claimedBonuses?.includes('welcome'))earned.add('goods-gift');
 if(v.played)earned.add('toy');
 if(v.guests?.people.some((p,i)=>i<9&&p.history.length)||
    v.guests?.past.some(h=>h.person.history.length))earned.add('guest');
 if(v.nails?.cut.length||v.nails?.angry)earned.add('claws');
 if(Object.keys(v.buildTimes||{}).length)earned.add('assembly').add('complete');
 if(v.jigsaw&&!['ready','countdown'].includes(v.jigsaw.phase))earned.add('assembly');
 // A clue can be skipped before the question, so lastQuiz alone proves nothing.
 if(v.quiz&&v.quiz.phase!=='clue')earned.add('quiz-start').add('quiz-clock');
 if(Object.keys(v.catGuides||{}).length)earned.add('quiz-start').add('quiz-clock').add('quiz-correct');
 if(d){
  const jobs=new Set(d.jobs.map(jobKind));
  if(progress(d).level>1)earned.add('promotion');
  if(jobs.has('toy'))earned.add('toy');
  if(jobs.has('pet')||jobs.has('hold')||d.attempts.length)earned.add('pet');
  for(const game of experiencedGames(v))if(game!=='ball')earned.add(game==='karuta'?'otetsuki':game);
  if(d.receiveBest?.some(n=>n>0))earned.add('my-tsurugi');
  if(d.karutaWins||d.myWins||d.moleWins||d.ballWins)earned.add('win');
  if(d.karutaCatWins||d.catWins||d.moleCatWins||d.ballCatWins)earned.add('lose');
  for(const e of d.album){
   if(e.thrill?.track)earned.add(thrillSong(e.thrill));
   if(['tail','caught','clue'].includes(e.id))earned.add('search');
  }
 }
 const {play,care,room}=diaryLines;
 const clipped=[care.trim,care.allClipped,room.fury,room.survived];
 const assembling=[play.jigTheft,play.towerTheft,play.planeTheft,play.cartonTheft,play.planePaper,play.cartonIn];
 const built=[play.jigsaw,play.cartonBuilt,play.towerBuilt,play.planeBuilt];
 const scattered=[play.jigRage,play.cartonRage,play.towerRage,play.planeRage,play.cartonChase];
 for(const row of v.log){
  const line=row.replace(/^\d+日目　/,'');
  if(clipped.includes(line))earned.add('claws');
  if(assembling.includes(line))earned.add('assembly');
  if(built.includes(line))earned.add('assembly').add('complete');
  if(scattered.includes(line))earned.add('assembly').add('rampage');
  if(/^\d+コインで/.test(line))earned.add('goods-shop');
  const score=/^猫と下僕とラリーと　下僕 (\d+) 対 (\d+) /.exec(line);
  if(score){
   earned.add('my-tsurugi');
   if(+score[1]!==+score[2])earned.add(+score[1]>+score[2]?'win':'lose');
  }
 }
 unlockSongs(...earned);
 trackSceneSongs(v);
}
function clearSong(){
 listening?.stopButton.classList.remove('sun');
 listening=null;
}
function stopSong(){
 const source=listening?.source;
 clearSong();
 if(source)try{source.stop()}catch{}
}
function creditsScreen(){
 const link=(url,label)=>'<a href="'+url+'" rel="noopener noreferrer" target="_blank">'+label+'</a>';
 display('credits','<section class="credits staff">'+heading('下僕の日常')+'<small>猫と暮らす日々　／　v@VER@</small>'+
 '<h3>企画・制作</h3><dl>'+
 '<dt>発案</dt><dd>ぴちょんくん</dd>'+
 '<dt>構成<br>ゲームデザイン<br>開発<br>グラフィック<br>音楽・効果音</dt><dd>シクミラボ</dd>'+
 '<dt>猫監修<br>モデル</dt><dd><strong class="modelCredit">'+padPrint+'もなか</strong></dd></dl>'+
 '<p>音楽作成支援ツール<br><strong>NotePort by シクミラボ</strong><br>'+link('https://noteport.sikumilab.com/','https://noteport.sikumilab.com/')+'</p>'+
 '<h3>SPECIAL THANKS</h3><p>すべての猫と、その下僕たち</p>'+btn('songs','サウンドテスト','mint')+
 '<details><summary>使用音源・ライセンス</summary><p>猫あるあるカルタの読み札<br>VOICEVOX:九州そら</p><p>Salamander Grand Piano<br>© Alexander Holm　'+link('https://creativecommons.org/licenses/by/3.0/','CC BY 3.0')+'</p>'+
 '<p>Musyng Kite<br>'+link('https://github.com/gleitz/midi-js-soundfonts','MIDI.js Soundfonts')+'　'+link('https://creativecommons.org/licenses/by-sa/3.0/','CC BY-SA 3.0')+'</p>'+
 '<p>TimGM6mb</p><p>各音色を演奏用に調整し、ミックスしました。</p><p>フクロウの声　'+link('https://freesound.org/people/thegoosington/sounds/454842/','HOOT.wav')+'　thegoosington（CC0）</p></details>'+
 btn('menu','設定に戻る')+'</section>');
}
function canListen(id){return previewSongs||Array.isArray(settings.heard)&&settings.heard.includes(id)}
function updateRepeatButton(){
 const button=popup.querySelector('[data-act="loopSong"]');
 button.setAttribute('aria-pressed',String(repeatSong));
 button.classList.toggle('mint',repeatSong);
 button.textContent=repeatSong?'✓ リピート ON':'リピート OFF';
}
function songsPage(preview=false){
 previewSongs=testEdition&&preview;
 let number=0;
 const groups=songGroups.map(([title,tracks])=>{
  const count=tracks.filter(([id])=>canListen(id)).length;
  const buttons=tracks.map(([id,name,where,reading])=>{
   number++;
   if(!canListen(id))return '<button disabled>'+number+'　？？？</button>';
   return btn('listen-'+id,'<small>'+number+'　'+where+'</small><br>▶　'+name+
    (reading?' <small>（'+reading+'）</small>':''));
  }).join('');
  return '<details><summary><span>'+title+'</span><small>'+count+' / '+tracks.length+'</small></summary>'+buttons+'</details>';
 }).join('');
 display('songs','<section class="credits soundTest">'+heading('サウンドテスト')+
 '<p>'+(previewSongs?'全曲の確認中です。試聴は記録されません。':'その場面を体験すると、音を消していても曲が増えます。')+'</p>'+
 '<div id="tuneStatus" role="status">♪　'+songKeys.filter(canListen).length+' / '+songbook.length+' 曲</div>'+
 row(btn('stopSong','停止'),'<button data-act="loopSong" aria-label="リピート"></button>')+
 '<div class="songs">'+groups+'</div>'+btn('credits',previewSongs?'個別検証に戻る':'クレジットに戻る','mint')+'</section>');
 updateRepeatButton();
 // Keep a category opened near the bottom from expanding entirely out of sight.
 for(const group of popup.querySelectorAll?.('.songs details')||[]){
  group.ontoggle=()=>{
   if(!group.open)return;
   const list=group.parentElement;
   const top=group.getBoundingClientRect().top-list.getBoundingClientRect().top;
   if(top+group.offsetHeight>list.clientHeight)list.scrollTop+=top;
  };
 }
}
// Exclude both cyclic pads even if repeat is switched off during playback.
// Keep the original buffer intact for the game and its seamless loops.
function auditionBuffer(buffer,region){
 if(!region?.offset)return buffer;
 const first=Math.round(region.offset*buffer.sampleRate);
 const frames=Math.round(region.period*buffer.sampleRate);
 const clip=audio.createBuffer(buffer.numberOfChannels,frames,buffer.sampleRate);
 for(let i=0;i<buffer.numberOfChannels;i++){
  clip.copyToChannel(buffer.getChannelData(i).subarray(first,first+frames),i);
 }
 return clip;
}
async function playSong(id){
 if(!canListen(id)||!songKeys.includes(id))return;
 stopSong();
 const status=$('tuneStatus');
 if(!settings.sound){status.textContent='音をONにすると試聴できます。';return}
 const token=listening={stopButton:popup.querySelector('[data-act="stopSong"]')};
 try{
  unlockScore();stopOpening();music.stop(false);
  const buffer=id==='promotion'?promotionSound():await music.voice(id);
  if(menu!=='songs'||listening!==token||document.hidden)return;
  const src=token.source=audio.createBufferSource(),gain=audio.createGain();
  const region=music.loopRegion(id);
  src.buffer=auditionBuffer(buffer,region);
  if(region)src.loopEnd=region.period;
  src.loop=repeatSong;gain.gain.value=eventTrackLevel(id)??.45;src.connect(gain);gain.connect(gameOutput());
  src.onended=()=>{
   src.disconnect();gain.disconnect();
   if(listening!==token)return;
   clearSong();status.textContent='再生終了';
  };
  src.start(audio.currentTime+.08);
  token.stopButton.classList.add('sun');
  status.textContent='♪　'+songbook.find(t=>t[0]===id)[1];
 }catch{if(listening===token){clearSong();status.textContent='再生できませんでした。もう一度お試しください。'}}
}
function creditAction(id){
 if(id==='credits'||menu==='songs'&&id==='back'){
  stopSong();
  if(menu==='songs'&&previewSongs){previewSongs=false;lab()}else creditsScreen();
  return true;
 }
 if(id==='songs'&&menu==='credits'){songsPage();return true}
 if(menu==='credits'&&id==='back'){settingsPage();return true}
 if(menu!=='songs')return false;
 if(id==='stopSong'){stopSong();$('tuneStatus').textContent='停止中'}
 if(id==='loopSong'){
  repeatSong=!repeatSong;if(listening?.source)listening.source.loop=repeatSong;
  updateRepeatButton();
 }
 if(id.startsWith('listen-'))playSong(id.slice(7));
 return true;
}
