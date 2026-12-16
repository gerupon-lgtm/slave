const padPrint='<svg aria-hidden="true" viewBox="0 0 32 32"><g fill="currentColor"><ellipse cx="6" cy="12" rx="3" ry="4"/><ellipse cx="13" cy="7" rx="3" ry="4"/><ellipse cx="21" cy="7" rx="3" ry="4"/><ellipse cx="27" cy="13" rx="3" ry="4"/><path d="M5 23Q6 20 10 17Q16 9 22 17Q31 26 24 28Q21 29 17 27Q15 27 10 28Q4 28 5 23"/></g></svg>';
function card(){
 const d=s.diary,p=progress(d);
 let marks='';
 for(let i=0;i<10;i++)marks+='<span class="'+(p.points>i?'inked':'')+'">'+(p.points>i?padPrint:i+1)+'</span>';
 const history=d.jobs.map(id=>'<div class="receipt"><span>'+id[0]+'日目　'+chores[id.slice(1)][0]+'</span><b>＋'+chores[id.slice(1)][1]+'</b></div>').join('');
 const role=[['','お世話係'],['father','お父さん'],['mother','お母さん']].map(([id,label])=>'<option value="'+id+'" '+(d.role===id?'selected':'')+'>'+label+'</option>').join('');
 display('card',heading('下僕のスタンプカード')+
  '<section class="paper"><div class="rank">'+padPrint+'<b>'+p.title+'</b><span>'+p.points+' 個</span></div><div class="marks">'+marks+'</div>'+
  '<div class="next">'+(p.left?'次の称号まで、あと '+p.left+' 個':'この試作の最高位に到達！')+'</div></section>'+
  '<h3>猫吸い　あと '+p.available+' 回</h3><p>違うお世話を２つすると１回。「なでる」から顔を寄せられます。食事中はひと休み。</p>'+
  '<p>下僕の幸福度　'+(p.happy?'♥ '.repeat(p.happy):'―')+'</p>'+
  (history?'<h3>'+esc(s.name)+'が押した印</h3>'+history:'')+
  '<details><summary>最初の昇格での呼び名</summary><select aria-label="最初の昇格での呼び名" id="role">'+role+'</select></details>'+
  row(btn('book','手帳'),btn('album','あるある図鑑'))+btn('back','閉じる','mint'));
 const input=$('role');
 if(input)input.onchange=()=>{if(['','father','mother'].includes(input.value)){s.diary.role=input.value;save();card();hud()}};
}
function album(){
 const list=s.diary.album;
 display('album',heading('あるある図鑑')+'<p>'+(list.length?'初めて見た日のしぐさを再生できます。':'まだ、まっさら。')+'</p>'+
 list.map((item,i)=>btn('view-'+i,'<span>▶　'+endings[item.id]+'</span><small>'+item.day+'日目</small>','entry')).reverse().join('')+
 row(btn('book','手帳'),btn('card','スタンプカード'))+btn('back','閉じる','mint'));
}
let viewing=null;
function viewEntry(i){
 const e=s.diary.album[i];if(!e)return;
 display('view',heading(endings[e.id])+'<p>'+e.day+'日目の'+esc(e.name)+'　／　初めての目撃</p>'+
  '<canvas id="film" width="360" height="360" aria-label="記録したしぐさの再生"></canvas>'+
  '<progress id="elapsed" max="'+e.frames.length+'" value="0"></progress>'+
  row(btn('view-'+i,'もう一度'),btn('album','図鑑へ','mint'))+btn('back','遊びに戻る','link'));
 viewing={e,at:0,index:-1,elapsed:0};
}
function playEntry(now){
 const v=viewing;
 if(!v||menu!=='view'||!popup.open)return;
 if(document.hidden){v.at=0;return}
 if(v.at)v.elapsed+=Math.min(150,now-v.at);
 v.at=now;
 const i=Math.min(v.e.frames.length-1,Math.floor(v.elapsed/100));
 if(i===v.index)return;
 v.index=i;
 const f=v.e.frames[i],copy=frameState(f,v.e.day);
 const main=g;
 try{
  g=$('film').getContext('2d');g.imageSmoothingEnabled=false;
  if(f[0]==='room')drawRoom(copy);
  else{
   g.drawImage(home,0,0,360,360);
   if(f[0]==='nose')drawGreeting(copy);else if(f[0]==='hug')drawHug(copy);else drawSniff(copy);
  }
  $('elapsed').value=i+1;
 }finally{g=main}
}
const dailyTrials={
 doorPass:'扉を開けても…',doorThrough:'廊下へ出る',boxNest:'本体は箱',boxIgnore:'箱を素通り',
 smellBliss:'あごを預ける',smellZen:'無の境地',smellEscape:'顔をそむける',silentName:'サイレントニャー',sky:'空中凝視',hugDuck:'抱く前に逃げる',hugSlip:'腕から抜ける',hugRest:'身を預ける'
};
function dailyLab(){
 const ids=Object.keys(dailyTrials),button=i=>btn(ids[i],dailyTrials[ids[i]]);
 return '<h3>扉・通販の箱</h3>'+row(button(0),button(1))+row(button(2),button(3))+
 '<h3>猫吸い</h3>'+row(button(4),button(5))+button(6)+
 '<h3>抱っこ</h3>'+row(button(9),button(10))+button(11)+'<h3>初めての目撃</h3>'+row(button(7),button(8));
}
function dailyTrial(id){
 const v=fresh(s.name);
 v.p={...side};v.life.birdIn=-1;v.life.pause=15;
 if(id.startsWith('hug')){
  beginPet(v,'quiet');beginHug(v,{hugDuck:'duck',hugSlip:'slipOut',hugRest:'cuddle'}[id]);
 }else if(id.startsWith('smell')){
  v.house.door='through';v.house.doorPlan='through';
  complete(v,'food');complete(v,'door');v.diary.stamp=null;
  v.meal='done';v.remaining=0;v.outcome='stayed';v.life.round=1;
  v.diary.ticket=id.slice(5).toLowerCase();
  beginPet(v,'quiet');startSniff(v);
 }else if(id==='silentName')nameCall(v,0);
 else if(id==='sky'){v.life.goal={x:281,y:207};roomPhase(v.life,'zoom')}
 else{
  const door=id.startsWith('door');
  if(door)v.house.doorPlan=id==='doorPass'?'pass':'through';
  else v.house.boxPlan=id==='boxNest'?'nest':'ignore';
  v.cat=door?{...doorAt}:{x:92,y:241};
  roomPhase(v.life,door?'doorWait':'boxWait');
 }
 startTrial(v);
 if(id.startsWith('door'))flash('右上の扉をタップ。',3);
 if(id.startsWith('box'))flash('左の箱をタップ。中身を出したら離れてみよう。',4);
}
function sniffCaption(){
 const d=s.diary,k=d.ticket,a=d.sniff;
 if(!a.tried)return a.t<.7?'そっと手を添えた。':k==='escape'?'……ぷいっ。':k==='zen'?'遠くを見ている。':'あごを手に預けてきた。';
 if(a.t<1.95)return k==='escape'?'あっ……！':'すぅーっ……';
 if(k==='escape')return '下僕「そこまで嫌ですか……」';
 if(k==='zen')return '微動だにしない。下僕は大満足。';
 return '下僕「……おひさまの匂い。」';
}
function sniffPanel(){
 const a=s.diary.sniff;
 return a.tried?row(a.t>=1.95?btn('leave','そっと離れる','mint'):'<button disabled>……</button>'):
 row(btn('leave','手を引く'),a.t>=1.25?btn('lean','顔を寄せる','sun'):'<button disabled>顔を寄せる</button>');
}
function houseCaption(msg){
 const l=s.life,m=l.phase,h=s.house;
 if(s.action==='box'||s.action==='door')return 'てくてく……';
 if(h.box==='unpacked'&&dist(s.p,boxAt)<111&&m==='rest')return 'クッションだ。もう一度、箱をタップ。';
 if((m==='rest'||m==='boxWait')&&h.box==='placed'&&dist(s.p,boxAt)<112)return '空き箱を置いた。……じーっ。';
 return ({toDoor:'とことこ。',doorWait:h.door==='shut'?'カリ、カリ……。':'じーっ。',inHall:'ちょっと、そこまで。',turnAway:'下僕「……通らないの？」',
 toBox:'とことこ。',boxWait:'すん、すん……。',boxJump:'ぴょんっ。',boxOut:'ぴょんっ。',inBox:'下僕「クッションは……？」',pastBox:'すたすた。',silent:'……。'})[m]||msg;
}
function dailyAction(id){
 if(Object.hasOwn(dailyTrials,id))return dailyTrial(id);
 if(id.startsWith('view-'))return viewEntry(Number(id.slice(5)));
 if(id==='album')return album();
 if(id==='card')return card();
 if(id==='nameCall'){
  if(nameCall(s)){flash(s.name+'！',.8);sound(575);save()}
  else flash(s.name+'、今は忙しいかな。');
  return;
 }
 if(id==='door'||id==='box'){
  if(!freeRoom(s))return flash('いまは食事中。');
  if(!inspect(s,id))return flash(id==='door'?'扉は開いている。':'空き箱が置いてある。');
  until=0;save();return;
 }
 if(id==='hug'&&beginHug(s)){stopBuzz();press=null;until=0;touchSound('brush');save()}
 if(id==='sniff'&&startSniff(s)){stopBuzz();press=null;until=0;save()}
 if(id==='lean'&&leanIn(s)){touchSound('sniff');save()}
}
let currentStamp=null,rankBuffer=null;
function stampAudio(){
 const a=s.diary.stamp;
 if(!a||s.scene!=='room'||s.flow){
  if(currentStamp?.voice){try{currentStamp.voice.stop()}catch{}}
  currentStamp=null;return;
 }
 if(currentStamp?.stamp===a)return;
 if(currentStamp?.voice){try{currentStamp.voice.stop()}catch{}}
 currentStamp={stamp:a};
 if(!a.up||!effectsEnabled()||!audio||a.t>=3.4)return;
 try{
  if(!rankBuffer){
   const raw=Uint8Array.from(atob('@RANK@'),c=>c.charCodeAt(0)),pcm=new DataView(raw.buffer);
   const data=new Float32Array(raw.length/2);
   for(let i=0;i<data.length;i++)data[i]=pcm.getInt16(i*2,true)/32768;
   rankBuffer=audio.createBuffer(1,data.length,24000);rankBuffer.copyToChannel(data,0);
  }
  const src=audio.createBufferSource();src.buffer=rankBuffer;currentStamp.voice=src;
  const vol=audio.createGain();vol.gain.value=.54;vol.connect(audio.destination);src.connect(vol);
  shortSounds.add(src);src.onended=()=>shortSounds.delete(src);
  src.start(audio.currentTime+Math.max(.59-a.t,0),Math.max(0,a.t-.59));
 }catch{}
}
function hugCaption(){
 const {t,result}=s.diary.hug;
 if(t<.56)return 'そっと両手を伸ばした。';
 if(result==='duck')return s.name+'は にげだした！';
 if(t<1.64)return 'よいしょ。';
 if(result==='cuddle')return '……ぽすん。腕に重みが伝わってくる。';
 return t<2.12?'……ん？':s.name+'は えきたいになった！';
}
function hugPanel(){
 const {t,result}=s.diary.hug;
 return row(btn('leave',result==='duck'&&t>.56||result==='slipOut'&&t>2.12?'部屋に戻る':t<.8?'手を引く':'そっと下ろす','mint'));
}
function signal(id,style){
 const call=id==='call',long=style==='long',quick=style==='repeat';
 const line=call?(long?'おいで〜。':quick?'おいでおいでおいで！':s.name+'、おいで。'):
  (long?'こ〜ら〜。':quick?'こらこらこら！':'こらっ！');
 if(freeRoom(s)&&!s.action){
  stopActivity(s);s.greeting=20;s.holding=0;s.cue=0;
  const roll=Math.random(),l=s.life;
  if(quick&&roll<(s.nature==='sensitive'?.7:.32)){
   l.goal={x:s.cat.x>180?64:297,y:240};l.right=l.goal.x>s.cat.x;roomPhase(l,'flee');
  }else if(call&&(long||roll>.22))s.holding=long?5.8:4;
  else if(!call&&roll<.27)roomPhase(l,'hop');
  else{l.right=s.p.x>s.cat.x;roomPhase(l,'lookBack')}
 }
 flash(line,long?1.9:1.28);sound((call?440:286)*(quick?1.28:long?.82:1));
}
