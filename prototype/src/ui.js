const $=id=>document.getElementById(id),stage=$('stage'),g=stage.getContext('2d'),popup=$('popup');
const key='sikumilab.cat-days.run.1',config=key+'.options',backup=key+'.previous';
let s=fresh(),trial=null,normal=null,started=false,problem='',blocked=false,settings={sound:false,vibe:true};
let last=0,savedAt=0,banner='',until=0,press=null,lastPet=0,audio=null,menu='',lastPanel='',lastEvent='',keys=new Set();
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(id,label,style='')=>'<button data-act="'+id+'" class="'+style+'">'+label+'</button>';
const row=(...items)=>'<div class="row">'+items.join('')+'</div>';
const heading=t=>'<h2>'+t+'</h2>';
function display(k,html){
 menu=k;keys.clear();press=null;popup.innerHTML=html;
 if(!popup.open)popup.showModal();
 popup.scrollTop=0;last=0;
}
function close(){
 menu='';popup.close();last=0;lastPanel='';until=0;
}
function flash(msg,duration=1.65){banner=msg;until=performance.now()+1000*duration}
function sound(pitch=450){
 if(!settings.sound)return;
 try{
  audio??=new AudioContext();audio.resume();
  let tone=audio.createOscillator(),volume=audio.createGain(),t=audio.currentTime;
  tone.type='triangle';tone.frequency.value=pitch;tone.frequency.linearRampToValueAtTime(pitch*1.43,t+.095);
  volume.gain.setValueAtTime(.09,t);volume.gain.exponentialRampToValueAtTime(.001,t+.17);
  tone.connect(volume).connect(audio.destination);tone.start(t);tone.stop(t+.18)
 }catch{}
}
function save(){
 if(trial||!started||blocked)return;
 s.saved=Math.max(s.saved,Date.now());
 try{
  const current=localStorage.getItem(key);
  if((current?JSON.parse(current).revision:0)!==s.revision){
   blocked=true;problem='別画面で更新済み・保存停止';return;
  }
  const next={...s,revision:s.revision+1};
  if(!valid(next)){problem='保存できません';return}
  localStorage.setItem(key,JSON.stringify(next));s.revision=next.revision;problem='';
 }catch{problem='端末保存不可・設定で書き出し'}
}
function dump(){
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));
 link.download='cat-days-'+Date.now()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}
let candidate=null,source=null;
function preview(raw){
 try{
  if(!raw||raw.length>65536)throw Error();
  const v=JSON.parse(raw);if(!valid(v))throw Error();
  source=localStorage.getItem(key);candidate=v;
  const info=x=>esc(x.name)+'　'+x.day+'日目　'+new Date(x.saved).toLocaleString('ja-JP');
  display('restore',heading('この家に戻りますか？')+'<h3>今の記録</h3><p>'+(started?info(s):'開始前または読み込み不可')+'</p><h3>読み込む記録</h3><p>'+info(v)+'</p><p>今の保存データを退避してから切り替えます。</p>'+btn('replace','復元する','sun')+btn('menu','やめる'))
 }catch{errorPage('記録の内容や形式を確認できませんでした。今の記録はそのままです。')}
}
function replace(){
 try{
  if(localStorage.getItem(key)!==source||!valid(candidate))throw Error();
  if(source)localStorage.setItem(backup,source);
  const next={...candidate,revision:Math.max(s.revision,candidate.revision)+1};
  resume(next,Date.now());localStorage.setItem(key,JSON.stringify(next));
  s=next;fromTitle=false;problem='';blocked=false;started=true;candidate=null;close()
 }catch{errorPage('保存先の空き、または別画面の更新を確認してください。復元は中止しました。')}
}
function errorPage(msg){display('error',heading('記録の確認')+'<p>'+msg+'</p>'+btn('menu','設定へ'))}
let fromTitle=false;
function title(){
 fromTitle=true;
 const frame=document.createElement('canvas');frame.width=152;frame.height=136;
 frame.getContext('2d').drawImage(sheet,0,0,152,136,0,0,152,136);
 display('title','<div class="center"><small>シクミラボ　／　最初の２日間</small><img src="'+frame.toDataURL()+'" alt="">'+heading('下僕の日常')+
 (started?'<p>'+esc(s.name)+'と暮らす、'+s.day+'日目。</p>'+btn('continue','つづきから','sun'):
 blocked?'<p>記録を読み取れません。元のデータは残しています。</p>':
 '<p>床をタップして歩こう。<br>器は左上、仕事机は右下。</p><label>この子の名前<input id="catname" maxlength="8" value="もなか"></label>'+btn('begin','一緒に暮らす','sun'))+
 row(btn('lab','個別に検証'),btn('menu','設定・復元'))+'<small>検証版 v@VER@　／　端末内に保存</small></div>')
}
function settingsPage(){
 display('menu',heading('設定と保存')+'<p>床をタップ、または押したまま動かして移動。PCは方向キーでも歩けます。猫に触れると接写になります。</p>'+
 row(btn('sound','効果音 '+(settings.sound?'入':'切')),btn('vibe','振動 '+(settings.vibe?'入':'切')))+
 '<p><small>擬音は常時表示します。振動は対応端末のみ。</small></p>'+
 (trial?'<p>個別検証中。通しの記録を保護しています。</p>':
 '<h3>このブラウザの記録</h3><p>'+esc(problem||'自動保存。別の端末へ移る場合は書き出してください。')+'</p>'+
 (started?btn('dump','書き出す'):'')+row(btn('load','読み込む'),btn('backup','退避分を確認'))+
 (blocked?btn('reload','再読み込み'):'') )+btn('back','戻る','mint'))
}
function book(){
 let lines='';
 for(let d=1;d<=s.day;d++){
  const list=s.log.filter(x=>x.startsWith(d+'日目　'));
  lines+='<h3>'+d+'日目</h3>'+(list.map(x=>'<p class="line">'+esc(x.slice(4))+'</p>').join('')||'<p>まだ、まっさら。</p>');
 }
 display('book',heading(esc(s.name)+'の手帳')+lines+btn('back','閉じる','mint')+
 (s.day===2?btn('lab','別の１日を試す'):''))
}
function lab(){
 const pick=(id,opts)=>'<select aria-label="'+(id==='range'?'距離':'視線')+'" id="'+id+'">'+Object.entries(opts).map(([k,t])=>'<option value="'+k+'">'+t+'</option>').join('')+'</select>';
 display('lab',heading('個別検証')+'<small>通しの記録は変わりません。終了すると試した内容は消えます。</small>'+
 (trial?row(btn('retry','同じ条件で再試行','sun'),btn('exit','検証を終了','mint')):'')+
 '<h3>１日目から　距離と視線</h3>'+row(pick('range',{near:'近くにいて',either:'どちらでも',far:'離れて'}),pick('gaze',{either:'どちらでも',look:'見ていて',avert:'見ないで'}))+btn('try','この条件で始める','mint')+
 '<h3>２日目から　昨日の食事</h3>'+row(btn('early','先に戻った'),btn('called','呼ばれて戻った'))+row(btn('stayed','そばにいた'),btn('selfReturn','猫だけ戻った'))+
 '<h3>猫じゃらし</h3>'+row(btn('awake','遊びたい'),btn('sleepy','眠たい'))+btn('back','戻る'))
}
function startTrial(state){
 if(!trial){if(!fromTitle)save();normal=s}
 trial=JSON.stringify(state);s=state;lastEvent='';close()
}
function nextDay(){
 if(s.scene!=='room'||!['empty','done'].includes(s.meal))return flash('食事の途中。ひと段落してから。');
 display('day',heading('ひと晩、過ごす？')+'<p>'+(s.meal==='empty'?'今日はまだ器が空っぽ。食事の記録を残さずに、':'')+'２日目の朝に進みます。</p>'+btn('next','おやすみなさい','sun')+btn('back','もう少し起きている'))
}
function leaveScene(){s.scene='room';s.pet=0;s.finger=0;s.target=null;s.action='';s.toy=toy();press=null}
function activate(id){
 if(outcomes.includes(id))return startTrial(fresh(s.name,id));
 if(['sound','vibe'].includes(id)){
  settings[id]=!settings[id];try{localStorage.setItem(config,JSON.stringify(settings))}catch{}
  if(id==='sound')sound();else if(settings.vibe)navigator.vibrate?.(30);return settingsPage()
 }
 switch(id){
 case 'begin':{
  let n=$('catname').value.trim();if(!n){$('catname').focus();return}
  s=fresh(n);fromTitle=false;started=true;close();break}
 case 'continue':fromTitle=false;if(!trial)resume(s,Date.now());close();break;
 case 'back':if(!started&&!trial||!trial&&fromTitle)return title();close();break;
 case 'book':return book();
 case 'menu':return settingsPage();
 case 'lab':return lab();
 case 'dump':return dump();
 case 'load':$('file').click();return;
 case 'backup':try{preview(localStorage.getItem(backup))}catch{errorPage('退避した記録を読めません。')}return;
 case 'reload':location.reload();return;
 case 'replace':return replace();
 case 'try':return startTrial(fresh(s.name,'',$('range').value,$('gaze').value));
 case 'awake':case 'sleepy':{
  const state=fresh(s.name,'','near','either',id==='sleepy');state.scene='toy';return startTrial(state)}
 case 'retry':return startTrial(JSON.parse(trial));
 case 'exit':s=normal;trial=normal=null;lastEvent='';if(!started||fromTitle)return title();return close();
 case 'day':return nextDay();
 case 'next':tomorrow(s);close();break;
 case 'food':move(s,side.x,side.y,s.meal==='empty'?'food':'');break;
 case 'desk':move(s,desk.x,desk.y);break;
 case 'turn':s.look=!s.look;flash(s.look?'目を向けた。':'そっと 目をそらした。',.8);break;
 case 'toy':s.target=null;s.action='';s.scene='toy';s.toy=toy();break;
 case 'resetToy':s.toy=toy();break;
 case 'serve':if(serve(s))sound(520);break;
 case 'leave':leaveScene();break;
 case 'pet':move(s,s.cat.x+(s.cat.x<180?43:-43),s.cat.y+6,'pet');break;
 case 'finger':
  if(dist(s.cat,s.p)>83)return flash('ちょっと、指が届かない。');
  s.target=null;s.action='';s.scene='pet';s.pet=1.7;s.finger=1.6;flash('すんすん…… ちょん。');note(s,'鼻が、指先にちょんと触れた。');
  if(settings.vibe)navigator.vibrate?.(18);break;
 case 'call':if(['empty','done'].includes(s.meal))s.holding=4;
  flash(s.name+'、おいで。');sound(440);break;
 case 'hey':flash('こら！　……。');sound(286);break;
 }
 save()
}
function hud(){
 const room=s.scene==='room',empty=s.meal==='empty',end=s.meal==='done',a=s.toy;
 $('name').textContent=(trial?'検証・':'')+s.name;
 $('time').textContent=s.day+'日目　'+[Math.floor(s.clock/3600)%24,Math.floor(s.clock/60)%60].map(n=>String(n).padStart(2,'0')).join(' : ');
 $('status').textContent=trial?'検証中・保存なし':problem||'ワンルーム';
 let msg=empty?'床をタップで移動。猫に触れると接写。':end?'器が空っぽになった。':({watch:'顔を上げた。',follow:'こっちへ歩いてくる。',call:'足元で鳴いている。',return:'器に向かっている。',solo:'ひとりで戻っていく。',pause:'器の前で、じっとしている。',eat:'カリカリ、カリカリ。'})[s.meal];
 if(s.scene==='toy')msg={wait:'羽を指で動かしてみよう。',watch:'耳が、ぴくっ。',wiggle:'おしり、ふりふり……',jump:'ぴょんっ！',end:{catch:'つかまえた！',miss:'すかっ。',pass:'今日は眠いらしい。'}[a.result]}[a.phase];
 if(s.scene==='food')msg='器にご飯を出そう。';
 if(s.scene==='pet')msg=s.pet>0?'ゴロゴロゴロ……':'指でそっと なでてみよう。';
 const message=performance.now()<until?banner:msg;
 if($('say').textContent!==message)$('say').textContent=message;
 let panelKey=[s.scene,s.day,empty,end,s.look,a.phase==='end',!!trial].join();
 if(lastPanel===panelKey)return;lastPanel=panelKey;
 $('panel').innerHTML=room?
 row(btn('food',empty?'ごはん':'器のそばへ','sun'),btn('desk','机へ'),btn('turn',s.look?'目をそらす':'猫を見る'))+
 row(btn('toy','猫じゃらし','mint'),btn('pet','なでる','mint'),s.day===1?btn('day','翌日へ'):btn('book','振り返る'))+
 row(btn('hey','こら！'),btn('call','おいで'),btn('finger','指をさしだす')):
 s.scene==='food'?row(btn('leave','戻る'),btn('serve','器に出す','sun')):
 s.scene==='toy'?row(btn('leave','片づける'),a.phase==='end'?btn('resetToy','もう一度','sun'):''):
 row(btn('leave','部屋に戻る'),btn('finger','指をさしだす','mint'));
 stage.setAttribute('aria-label',{room:'家の中。左上に器、右下に机。床を押して移動',food:'器をタップしてご飯を出す',pet:'猫をなでる',toy:'羽をドラッグして誘う'}[s.scene]);
}
