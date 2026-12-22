// A decoded buffer can be a preload. Unlock only once the audio clock reaches
// an actual playback, in a real household. Never share progress with trials.
const songbook=[
 ['opening','下僕の朝は早い','オープニング'],['welcome','きみと目が合った','子猫のお迎え'],
 ['room','ひなたの指定席','部屋と食事'],['toy','とれるもんなら','猫じゃらし'],['pet','あと、ひとなで','なでる・抱っこ'],
 ['search','極秘任務、ソファの裏','捜索'],['dojo','一撃必敗','ねこぱんち道場・旧ボール遊び'],
 ['mole','そこ、押さえてるにゃ！','下僕、そこ！'],['Smooth-Steps','Smooth Steps','猫スリラー'],
 ['thriller','ふたたび、覚醒','猫スリラー・レア曲'],['race-A','深夜二時の号砲','夜中の大運動会 A'],
 ['race-B','廊下はサーキット','夜中の大運動会 B'],['promotion','遠慮が下がる','昇格'],
 ['goods-gift','ようこそ、ご主人様','お迎え特典'],['goods-shop','お財布は下僕持ち','お買いもの'],
 ['win','勝ってしまった…','下僕の勝利'],['lose','負けてこそ下僕','下僕の敗北'],
 ['my-tsurugi','猫とmy剣','猫と下僕とラリーと','ねことマイつるぎ']
];
let listening=null,repeatSong=false,previewSongs=false;
const songKeys=songbook.map(t=>t[0]);
function markHeard(id,source,time){
 if(trial||!songKeys.includes(id)||settings.heard?.includes?.(id))return;
 const wanted=settings,clock=audio;
 let ended=false;
 function heard(){
  if(ended||!clock||clock.state!=='running'||document.hidden||trial||wanted!==settings||!settings.sound)return;
  if(clock.currentTime<time+.03){setTimeout(heard,60);return}
  if(!Array.isArray(settings.heard))settings.heard=[];
  if(!settings.heard.includes(id))settings.heard.push(id);
  try{localStorage.setItem(config,JSON.stringify(settings))}catch{}
 }
 if(source.addEventListener){
  source.addEventListener('ended',()=>{ended=true},{once:true});
  setTimeout(()=>{if(!ended)heard()},Math.max(60,(time+.06-clock.currentTime)*1000));
 }
}
function stopSong(){
 const old=listening;listening=null;
 if(old?.source)try{old.source.stop()}catch{}
}
function creditsScreen(){
 const link=(url,label)=>'<a href="'+url+'" rel="noopener noreferrer" target="_blank">'+label+'</a>';
 display('credits','<section class="credits">'+heading('下僕の日常')+'<small>猫と暮らす日々　／　v@VER@</small>'+
 '<h3>企画・制作</h3><dl>'+[['発案','ぴちょんくん'],['構成・ゲームデザイン','シクミラボ'],['開発','シクミラボ'],['グラフィック','シクミラボ'],['音楽・効果音','シクミラボ']].map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl>'+
 '<p>作成支援ツール<br><strong>NotePort by シクミラボ</strong><br>'+link('https://noteport.sikumilab.com/','https://noteport.sikumilab.com/')+'</p>'+
 '<h3>SPECIAL THANKS</h3><p>すべての猫と、その下僕たち</p>'+btn('songs','サウンドテスト','mint')+
 '<details><summary>使用音源・ライセンス</summary><p>Salamander Grand Piano<br>© Alexander Holm　'+link('https://creativecommons.org/licenses/by/3.0/','CC BY 3.0')+'</p>'+
 '<p>Musyng Kite<br>'+link('https://github.com/gleitz/midi-js-soundfonts','MIDI.js Soundfonts')+'　'+link('https://creativecommons.org/licenses/by-sa/3.0/','CC BY-SA 3.0')+'</p>'+
 '<p>TimGM6mb</p><p>各音色を演奏用に調整し、ミックスしました。</p><p>フクロウの声　'+link('https://freesound.org/people/thegoosington/sounds/454842/','HOOT.wav')+'　thegoosington（CC0）</p></details>'+
 btn('menu','設定に戻る')+'</section>');
}
function canListen(id){return previewSongs||Array.isArray(settings.heard)&&settings.heard.includes(id)}
function songsPage(preview=false){
 previewSongs=testEdition&&preview;
 display('songs','<section class="credits">'+heading('サウンドテスト')+
 '<p>'+(previewSongs?'全曲の確認中です。試聴は記録されません。':'暮らしの中で聴いた曲を、ここでもう一度。')+'</p>'+
 '<div id="tuneStatus" role="status">♪　'+songKeys.filter(canListen).length+' / '+songbook.length+' 曲</div>'+
 row(btn('stopSong','停止'),btn('loopSong','リピート '+(repeatSong?'入':'切')))+
 '<div class="songs">'+songbook.map(([id,name,where,reading],i)=>canListen(id)?btn('listen-'+id,'<small>'+(i+1)+'　'+where+'</small><br>▶　'+name+(reading?' <small>（'+reading+'）</small>':'')):
 '<button disabled>'+(i+1)+'　？？？</button>').join('')+'</div>'+btn('credits',previewSongs?'個別検証に戻る':'クレジットに戻る','mint')+'</section>');
}
async function playSong(id){
 if(!canListen(id)||!songKeys.includes(id))return;
 stopSong();
 const status=$('tuneStatus');
 if(!settings.sound){status.textContent='音をONにすると試聴できます。';return}
 const token=listening={};
 try{
  unlockScore();stopOpening();music.stop(false);
  const buffer=id==='promotion'?promotionSound():await music.voice(id);
  if(menu!=='songs'||listening!==token||document.hidden)return;
  const src=token.source=audio.createBufferSource(),gain=audio.createGain();
  src.buffer=buffer;src.loop=repeatSong;gain.gain.value=.45;src.connect(gain);gain.connect(gameOutput());
  src.onended=()=>{src.disconnect();gain.disconnect();if(listening===token){listening=null;status.textContent='再生終了'}};
  src.start();status.textContent='♪　'+songbook.find(t=>t[0]===id)[1];
 }catch{if(listening===token){listening=null;status.textContent='再生できませんでした。もう一度お試しください。'}}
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
  const b=popup.querySelector('[data-act="loopSong"]');if(b)b.textContent='リピート '+(repeatSong?'入':'切');
 }
 if(id.startsWith('listen-'))playSong(id.slice(7));
 return true;
}
