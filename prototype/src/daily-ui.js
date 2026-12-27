const padPrint='<svg aria-hidden="true" viewBox="0 0 32 32"><g fill="currentColor"><ellipse cx="6" cy="12" rx="3" ry="4"/><ellipse cx="13" cy="7" rx="3" ry="4"/><ellipse cx="21" cy="7" rx="3" ry="4"/><ellipse cx="27" cy="13" rx="3" ry="4"/><path d="M5 23Q6 20 10 17Q16 9 22 17Q31 26 24 28Q21 29 17 27Q15 27 10 28Q4 28 5 23"/></g></svg>';
function journalNav(selected){
 const tab=(id,label)=>'<button data-act="'+id+'"'+(id===selected?' aria-current="page" disabled':'')+'>'+label+'</button>';
 return '<nav class="row journal">'+tab('book','日記')+tab('card','スタンプ')+tab('album','図鑑')+'</nav>';
}
let cardPage=0;
function sniffGuide(p){
 const next=p.sniffNeeded===2?'違う種類のお世話をあと２つ':p.sniffOther?'「'+chores[p.sniffOther][0]+'」以外をあと１つ':'対象のお世話をあと１つ';
 const kinds=Object.keys(chores).filter(id=>!Object.hasOwn(extras,id)).map(id=>chores[id][0]);
 return '<p>次の１回まで、'+next+'。</p><p>対象は'+kinds.join('・')+'。同じお世話は１日１回まで。日をまたいでも、肉球が０個でも数えます。</p>';
}
function skippedStampLine(name){
 return name+'はスタンプを押す気分じゃないみたい。';
}
function todayStamps(d,day){
 const stamped=[],zero=[];
 d.jobs.forEach((job,i)=>{
  if(jobDay(job)===day)(faceValue(d,i)?stamped:zero).push(chores[jobKind(job)][0]);
 });
 return '<h3>今日のお世話</h3><p>押印済み　'+(stamped.join('・')||'まだありません')+
  (zero.length?'<br>評価済み（０個）　'+zero.join('・'):'')+'</p>';
}
function card(page){
 const d=s.diary,p=progress(d);
 const current=Math.floor(p.points/cardSize);
 page=Number.isInteger(page)?clamp(page,0,current):current;
 cardPage=page;
 const lv=rankAt(p.base,page,d.priorCards).level,past=page<current;
 const sheetInfo={...p,level:lv,title:rankName(d,lv),next:rankName(d,lv+1),filled:past?cardSize:p.filled,left:past?0:p.left};
 let history='',at=0;
 for(let i=0;i<d.jobs.length;i++){
  const id=d.jobs[i],end=at+faceValue(d,i);
  const count=Math.min(end,(page+1)*cardSize)-Math.max(at,page*cardSize);
  const grade=d.grades?.[id];
  if(at===end&&Math.floor(at/cardSize)===page){
   const answer=grade?.appeal;
   history='<div class="receipt"><span>'+jobDay(id)+'日目　'+chores[jobKind(id)][0]+'　完了<br>'+esc(skippedStampLine(s.name))+
    (answer==='open'&&!d.jobs.includes(s.day+'mercy')?btn('appeal-'+id,'異議あり！'):answer==='yes'?'（再審査で１個）':answer==='no'?'（却下）':'')+'</span><b>０</b></div>'+history;
  }
  if(count>0)history='<div class="receipt"><span>'+jobDay(id)+'日目　'+chores[jobKind(id)][0]+(grade?.value>chores[jobKind(id)][1]?'（気まぐれ＋'+(grade.value-chores[jobKind(id)][1])+'）':'')+'</span><b>＋'+count+'</b></div>'+history;
  at=end;
 }
 const role=[['','お世話係'],['father','お父さん'],['mother','お母さん']].map(([id,label])=>'<option value="'+id+'" '+(d.role===id?'selected':'')+'>'+label+'</option>').join('');
 const info='下僕認定スタンプカード　Lv.'+lv+' '+sheetInfo.title+'　'+sheetInfo.filled+' / 20　'+(past?'満タン':p.next?'あと '+p.left+' 個で '+p.next+' に昇格':'最高位');
 display('card',btn('back','← もどる','cardBack')+
  '<canvas id="certificate" width="720" height="1230" role="img" aria-label="'+info+'">'+info+'</canvas>'+
  journalNav('card')+btn('shootCard','カードを撮影','link')+
  (current?'<div class="row pages">'+(page?btn('sheet-'+(page-1),'◀ 前のカード'):'')+'<span>'+(page+1)+' / '+(current+1)+' 枚</span>'+(past?btn('sheet-'+(page+1),'次のカード ▶'):'')+'</div>':'')+
  '<section class="records">'+
  (!past&&p.next?'<p>次の昇格まであと '+p.left+' 個　満タン '+p.cards+' / '+p.need+' 枚</p>':'')+
  (p.zeros?'<p>'+(p.zeros>=10?'特別称号「無償の愛」　':'')+'０個査定　累計 '+p.zeros+' 回</p>':'')+
  todayStamps(d,s.day)+'<h3>猫吸い　あと '+p.available+' 回</h3><p>違うお世話を２つすると１回。「なでる」から顔を寄せられます。食事中はひと休み。</p>'+sniffGuide(p)+
  '<p>下僕の幸福度　'+(p.happy?'♥ '+p.happy:'―')+'</p><small>猫吸いの成功や、道場で愛猫が勝つと増えます。猫の満足度は道場で愛猫が勝った回数です。</small>'+
  (d.karutaCatWins||d.karutaWins?'<h3>猫あるあるカルタ</h3><p>'+esc(s.name)+'　'+(d.karutaCatWins||0)+'勝　／　下僕　'+(d.karutaWins||0)+'勝</p>':'')+
  (d.moleCatWins||d.moleWins?'<h3>下僕、そこ！</h3><p>'+esc(s.name)+'　'+(d.moleCatWins||0)+'勝　／　下僕　'+(d.moleWins||0)+'勝</p>':'')+
  (d.receiveBest?'<h3>猫と下僕とラリーと　最長ラリー</h3><p>'+['やさしい','ふつう','むずかしい'].map((label,i)=>label+'　'+d.receiveBest[i]+' 回').join('<br>')+'</p>':'')+
  (d.ballCatWins||d.ballWins?'<h3>バウンドキャッチボール</h3><p>'+esc(s.name)+'　'+(d.ballCatWins||0)+'勝　／　下僕　'+(d.ballWins||0)+'勝</p>':'')+
  (d.catWins||d.myWins?'<h3>ねこぱんち道場</h3><p>'+esc(s.name)+'　'+(d.catWins||0)+'勝　／　下僕　'+(d.myWins||0)+'勝<br>猫の満足度　'+(d.catWins||0)+'</p>':'')+
  (history?'<h3>'+esc(s.name)+'の査定記録</h3>'+history:'')+
  '<details><summary>最初の昇格での呼び名</summary><select aria-label="最初の昇格での呼び名" id="role">'+role+'</select></details>'+
  btn('back','閉じる','mint')+'</section>');
 withCatStyle(s.coatId,()=>certificate($('certificate').getContext('2d'),sheetInfo,s.name));
 const input=$('role');
 if(input)input.onchange=()=>{if(['','father','mother'].includes(input.value)){const y=popup.scrollTop;s.diary.role=input.value;save();card(page);popup.scrollTop=y;hud()}};
}
// A small cloth-bound field guide, shared by the notice and the album.
const albumIcon='<svg class="albumIcon" viewBox="0 0 24 24" aria-hidden="true" shape-rendering="crispEdges">'+
 '<path fill="#100e24" d="M4 1h16v1h2v20H4v-1H2V3h2z"/>'+
 '<path fill="#b8623d" d="M3 4h17v17H4v-1H3z"/><path fill="#ffebbc" d="M5 17h15v3H5v-1H4v-1h1z"/>'+
 '<path fill="#e36b62" d="M14 18h4v6l-2-2-2 2z"/>'+
 '<path fill="#1c957e" d="M4 2h16v14H4v1H3V3h1z"/><path fill="#65dabe" d="M4 2h16v1H5v12H4z"/>'+
 '<path fill="#07555a" d="M6 3h1v13H6zM7 15h13v1H7z"/>'+
 '<path fill="#ffda79" d="M9 7h2v2H9zM12 5h2v3h-2zM15 6h2v2h-2zM17 8h2v2h-2zM11 11h1v-1h1V9h2v1h1v1h1v2h-2v-1h-2v1h-2z"/>'+
 '<path fill="#fff2c4" d="M21 0h1v2h2v1h-2v2h-1V3h-2V2h2z"/></svg>';
function albumProgress(n,label,title){
 return '<div class="collection">'+albumIcon+'<div class="collectionText"><div class="collectionLine"><span>'+label+'</span>'+
  '<span class="collected">'+n+' <small>/ '+albumSize+'</small></span></div>'+
  '<strong>'+esc(title)+'</strong><div class="albumTrack" aria-hidden="true"><i style="width:'+100*n/albumSize+'%"></i></div></div></div>';
}
let visibleDiscovery=null;
function updateAlbumToast(){
 const d=s.diary,a=d.discovery;
 const next=!readingResume(s)&&a&&a.t<discoverySeconds-noticeGap&&canAnnounce(s)&&!press?.catTap?a:null;
 const el=$('albumToast');
 if(next!==visibleDiscovery){
  visibleDiscovery=next;
  if(!next){el.innerHTML='';return}
  // Keep the sofa visible even when the room is cropped in landscape.
  el.dataset.sofa=['tail','caught','clue','sideJump'].includes(next.id)?'yes':'no';
  const count=d.album.findIndex(e=>e.id===next.id)+1;
  el.innerHTML=albumProgress(count,count===albumSize?'あるある図鑑　完成！':'あるある図鑑に登録！',endings[next.id]);
 }
 if(next){
  const cls=next.t>=discoverySeconds-noticeGap-.45?'leaving':'';
  if(el.className!==cls)el.className=cls;
 }
}
function album(){
 const list=s.diary.album;
 const count=list.length;
 display('album','<section class="notebook albumBook"><div class="bookTitle">'+heading('あるある図鑑')+
  btn('back','閉じる')+'</div><div id="albumList" tabindex="0" aria-label="集めたしぐさ">'+
  albumProgress(count,'集めたあるある',count===albumSize?'全種類、集めました！':count?'あと '+(albumSize-count)+' 種類':'まだ、まっさら。')+
  (count?'<p>初めて見た日のしぐさを再生できます。</p>':'<p>初めて見たしぐさや結末が、ここに増えていきます。</p>')+
 fieldHints(list)+list.map((item,i)=>btn('view-'+i,'<span>▶　'+endings[item.id]+'</span><small>'+item.day+'日目</small>','entry')).reverse().join('')+
 '</div><nav class="row albumNav" aria-label="手帳の移動">'+btn('book','日記','mint')+
 btn('card','スタンプカード')+btn('catGuide','取扱説明書','sun')+'</nav></section>');
}
let viewing=null;
function viewEntry(i){
 let e=s.diary.album[i];if(!e)return;
 // Older clips end before the new pose. Rebuild only the frozen part
 // from the saved scene, leaving the original recording untouched.
 if(e.id==='flehmen'){
  const last=e.frames.at(-1);
  if(last[0]==='flehmen'){
   const start=flehmenStart(last[1])*100;
   if(last[2]<start+flehmenBeat.open*100){
    const frames=e.frames.filter(f=>f[0]!=='flehmen'||f[2]<start);
    for(let t=0;t<=flehmenBeat.capture*100;t+=10){
     const frame=last.slice();frame[2]=start+t;frames.push(frame);
    }
    e={...e,frames};
   }
  }
 }
 // Earlier recordings end mid-slip. Extend the local replay only.
 if(e.id==='slipOut'&&e.frames.at(-1)[0]==='hug'){
  const frames=e.frames.slice();
  for(let n=frames.at(-1)[1]+10;n<500;n+=10)frames.push(['hug',n,'slipOut']);
  if(frames.at(-1)[1]<500)frames.push(['hug',500,'slipOut']);
  e={...e,frames};
 }
 if(e.id==='wormRoll'&&e.frames.at(-1)[9]<wormEnd*100){
  // v0.30.0 captured a stationary roll. Animate a copy at the original spot.
  const start=e.frames.find(f=>f[0]==='room'&&f[8]==='wormRoll');
  if(start){
   const frames=Array.from({length:Math.round(wormEnd*10)+1},(_,i)=>{
    const frame=start.slice();
    frame[1]=start[1]-start[9]+i*10;frame[9]=i*10;
    frame[2]=clamp(start[2]+(start[10]?1:-1)*wormTravel(i/10),43,317);
    return frame;
   });
   e={...e,frames};
  }
 }
 // Re-time v0.86.0 recordings locally without rewriting the saved album.
 if(e.id==='sakanade')e={...e,frames:Array(Math.ceil(reverseDuration*10)).fill(e.frames[0])};
 if(e.thrill)e={...e,frames:Array(Math.ceil((thrillEnd(e.thrill.kind)-thrillStart(e.thrill.kind))*10)).fill(e.frames[0])};
 display('view',heading(endings[e.id])+'<p>'+e.day+'日目の'+esc(e.name)+'　／　初めての目撃</p>'+
  (e.id==='pawPause'?'<p>何かをしようとしていた気がする。<br>本人も覚えていないかもしれない。</p>':'')+
  '<canvas id="film" width="360" height="360" aria-label="記録したしぐさの再生"></canvas>'+
  '<progress id="elapsed" max="'+e.frames.length+'" value="0"></progress>'+
  row(btn('shootFilm','この一枚を撮影'),(canFilm(stage)?'<button id="filmRecord" data-act="recordFilm">初回を動画に（無音）</button>':''))+
  row(btn('view-'+i,'もう一度'),btn('album','図鑑へ','mint'))+btn('back','遊びに戻る','link'));
 viewing={e,i,at:0,index:-1,elapsed:0};
}
function playEntry(now){
 const v=viewing;
 if(!v||menu!=='view'||!popup.open)return;
 if(document.hidden){v.at=0;stopThriller();return}
 if(v.at)v.elapsed+=Math.min(150,now-v.at);
 v.at=now;
 const i=Math.min(v.e.frames.length-1,Math.floor(v.elapsed/100));
 if(recording?.replay&&v.elapsed>=v.e.frames.length*100)finishClip();
 if(v.e.thrill){
  v.t=thrillStart(v.e.thrill.kind)+v.elapsed/1000;
  syncThriller(v);
  if(v.rendered&&v.t>=thrillEnd(v.e.thrill.kind))return;
  v.rendered=v.t>=thrillEnd(v.e.thrill.kind);
 }else if(i===v.index&&(!['slipOut','sakanade'].includes(v.e.id)||v.elapsed>=v.e.frames.length*100))return;
 v.index=i;
 const f=v.e.frames[i],copy=frameState(f,v.e.day);
 if(v.e.id==='sakanade'){
  copy.catTime=Math.min(reverseDuration,v.elapsed/1000);
  copy.touch={phase:'reverse',showStrokes:true,bristle:1,timer:copy.catTime};
 }
 if(v.e.id==='slipOut'&&copy.diary?.hug)copy.diary.hug.t=Math.min(5,copy.diary.hug.t+v.elapsed%100/1000);
 copy.coatId=v.e.coatId??defaultCoat;
 copy.previewGender=ownerGender(s);
 // Before stages were recorded, adopted cats stayed kittens indefinitely.
 copy.previewAge=v.e.stage??(s.adoption?'kitten':'adult');
 withCatStyle(copy.coatId,()=>paintAlbumFrame(v,f,copy,i));
}
function paintAlbumFrame(v,f,copy,i){
 const main=g;
 try{
  g=$('film').getContext('2d');g.imageSmoothingEnabled=false;
  if(v.e.thrill)drawThriller({...v.e.thrill,t:v.t},copy);
  else if(f[0]==='delivery')drawGuest(copy);
  else if(f[0]==='flehmen')draw(copy);
  else if(f[0]==='room'){
   drawRoom(copy);
   if(v.e.id==='clue'&&i===v.e.frames.length-1&&copy.house.scuffs)scuffDetail();
   if(v.e.id==='around'){
    const line=detourLine(v.e.name,copy.life);
    if(line)printLabel(line,180,327,16,midnight,330,2);
   }
  }
  else if(f[0]==='kitchen')drawKitchen(copy);
  else{
   g.drawImage(home,0,0,360,360);
   if(f[0]==='reverse')drawContact(copy);else if(f[0]==='scent')drawScent(copy);else if(copy.diary?.sniff?.nap)drawNapClose(copy);else if(f[0]==='nose')drawGreeting(copy);else if(f[0]==='hug')drawHug(copy);else drawSniff(copy);
  }
  $('elapsed').value=i+1;
 }finally{g=main}
}
const dailyTrials={
 doorPass:'扉を開けても…',doorThrough:'廊下へ出る',boxNest:'本体は箱',boxIgnore:'箱を素通り',
 smellBliss:'あごを預ける',smellZen:'無の境地',smellEscape:'顔をそむける',silentName:'サイレントニャー',sky:'空中凝視',hugDuck:'抱く前に逃げる',hugSlip:'腕から抜ける',hugRest:'身を預ける',hugBelly:'腕の中で腹見せ',hugResist:'いやいや'
};
function seedPrints(v,points){
 standardTrials.add(v);
 // Exercise real food and parcel actions. No field in the normal save
 // can turn on a trial bonus. Each simulated day uses unique events.

 for(let i=0;i<points;i++)v.diary.jobs.push((Math.floor(i/4)+1)+['food','door','water','toy'][i%4]);
 v.day=jobDay(v.diary.jobs.at(-1))+1;v.diary.mornings=v.day-1;
 v.clock+=86400*(v.day-1);v.p={...side};v.life.birdIn=-1;v.life.pause=45;
}
function stampTrial(id){
 const v=fresh(s.name);seedPrints(v,119);
 if(id==='stampBox')v.house.box='unpacked';
 startTrial(v,true);
}
function dailyLab(){
 const ids=Object.keys(dailyTrials),button=i=>btn(ids[i],dailyTrials[ids[i]]);
 return '<h3>下僕認定スタンプカード</h3>'+btn('jump-stamp-zero','スタンプ0個（猫の気分）','mint')+row(btn('stampFood','あと１個・ごはん'),btn('stampBox','２個押して繰越し'))+extraLab()+'<h3>扉・通販の箱</h3>'+row(button(0),button(1))+row(button(2),button(3))+
 '<h3>猫吸い</h3>'+row(button(4),button(5))+button(6)+
 '<h3>抱っこ</h3>'+row(button(9),button(10))+button(11)+'<h3>初めての目撃</h3>'+row(button(7),button(8));
}
function dailyState(id){
 const v=fresh(s.name);
 v.p={...side};v.life.birdIn=-1;v.life.pause=15;
 if(id.startsWith('hug')){
  beginPet(v,'quiet');beginHug(v,{hugDuck:'duck',hugSlip:'slipOut',hugRest:'cuddle',hugBelly:'belly',hugResist:'resist'}[id]);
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
  else{v.house.box='sealed';v.house.boxPlan=id==='boxNest'?'nest':'ignore'}
  v.cat=door?doorStand(v):{x:92,y:241};
  roomPhase(v.life,door?'doorWait':'boxWait');
 }
 return v;
}
function dailyTrial(id){
 startTrial(dailyState(id));
 if(id.startsWith('door'))flash('右上の扉をタップ。',3);
 if(id.startsWith('box'))flash('左の箱をタップ。中身を出したら離れてみよう。',4);
}
function sniffCaption(){
 const d=s.diary,k=d.ticket,a=d.sniff;
 if(a.nap){
  if(!a.tried)return 'すぅ……すぅ……。';
  if(a.t<1)return 'そーっと……';
  return {tail:a.t<tailHits[0]?'すぅーっ……':'下僕「……しっぽだけ怒ってる。」',still:'すぅ……すぅ……。',ear:'ぴくっ、ぴくっ。',push:'むぎゅっ。',swat:'ぺしっ！'}[a.nap];
 }
 if(!a.tried)return a.t<.7?'そっと手を添えた。':k==='escape'?'……ぷいっ。':k==='zen'?'遠くを見ている。':'あごを手に預けてきた。';
 if(a.t<1.95)return k==='escape'?'あっ……！':'すぅーっ……';
 if(k==='escape')return '下僕「そこまで嫌ですか……」';
 if(k==='zen')return '微動だにしない。下僕は大満足。';
 return '下僕「……おひさまの匂い。」';
}
function sniffPanel(){
 const a=s.diary.sniff;
 return a.tried?row(sniffDone(a)?btn('leave','そっと離れる','mint'):'<button disabled>反応を待っています</button>'):
 row(btn('leave','手を引く'),a.t>=1.25?btn('lean','顔を寄せる','sun'):'<button disabled>そっと近づいています</button>');
}
function houseCaption(msg){
 const l=s.life,m=l.phase,h=s.house;
 if(m==='slowBlink'||m==='blinkMeow')return l.time<.7?s.name+'？':l.time<1.7?'ゆっくり、ぱちり。':'うん、うん。聞いてくれてるみたい。';
 if(s.action==='box'||s.action==='door')return 'てくてく……';
 if(h.box==='unpacked'&&dist(s.p,boxAt)<111&&m==='rest')return (h.sofaPillow?'替えカバーだ。':'クッションだ。')+'もう一度、箱をタップ。';
 if((m==='rest'||m==='boxWait')&&h.box==='placed'&&dist(s.p,boxAt)<112)return floorPillow(h)?'クッションを箱の横へ。少し離れてみよう。':'空き箱を置いた。少し離れてみよう。';
 return ({toDoor:'とことこ。',doorWait:h.door==='shut'?(s.life.time<doorReach.start?'にゃあ〜。':s.life.time<doorReach.down?'取っ手に前足を伸ばしている。':'……開けて？'):'じーっ。',inHall:'ちょっと、そこまで。',turnAway:'下僕「……通らないの？」',
 toBox:'とことこ。',boxWait:'すん、すん……。',boxJump:'ぴょんっ。',boxOut:'ぴょんっ。',inBox:h.sofaPillow||h.goodsBox?'下僕「やっぱり箱か……」':'下僕「クッションは……？」',pastBox:'すたすた。',silent:'……。'})[m]||msg;
}
function dailyAction(id){
 if(Object.hasOwn(dailyTrials,id))return dailyTrial(id);
 if(id.startsWith('view-'))return viewEntry(Number(id.slice(5)));
 if(id==='album')return album();
 if(id==='card')return card();
 if(id.startsWith('sheet-'))return card(Number(id.slice(6)));
 if(id==='nameCall'){
  if(nameCall(s)){flash(s.name+'！',.8);sound(575);save()}
  else flash(s.name+'、今は忙しいかな。');
  return;
 }
 if(id==='door'||id==='box'){
  if(id==='box'&&s.house.box==='none')return;
  if(id==='door'&&!s.guests?.bell&&!outside(s.life.phase)&&hasPackage(s,'out'))return goodsAction('goods-door');
  if(!inspect(s,id))return flash(id==='door'?'扉は開いている。':'空き箱が置いてある。');
  until=0;save();return;
 }
 if(id==='hug'&&beginHug(s)){stopBuzz();press=null;until=0;touchSound('brush');save()}
 if(id==='sniff'&&startSniff(s)){stopBuzz();press=null;until=0;save()}
 if(id==='lean'&&leanIn(s)){touchSound('sniff');save()}
}
let currentStamp=null,rankBuffer=null;
function promotionSound(){
  if(!rankBuffer){
   const raw=Uint8Array.from(atob('@RANK@'),c=>c.charCodeAt(0)),pcm=new DataView(raw.buffer);
   const data=new Float32Array(raw.length/2);
   for(let i=0;i<data.length;i++)data[i]=pcm.getInt16(i*2,true)/32768;
   rankBuffer=audio.createBuffer(1,data.length,24000);rankBuffer.copyToChannel(data,0);
  }
 return rankBuffer;
}
function stampAudio(){
 const a=s.diary.stamp;
 if(!a||!canStamp(s)||press?.catTap){
  if(currentStamp?.voice){try{currentStamp.voice.stop()}catch{}}
  currentStamp=null;return;
 }
 if(currentStamp?.stamp===a)return;
 if(currentStamp?.voice){try{currentStamp.voice.stop()}catch{}}
 currentStamp={stamp:a};
 const beat=rankBeat(s.diary);
 if(!a.up||!effectsEnabled()||!audio||a.t>=beat+2.85)return;
 try{
  promotionSound();
  const src=audio.createBufferSource();src.buffer=rankBuffer;currentStamp.voice=src;
  const vol=audio.createGain();vol.gain.value=.54;vol.connect(gameOutput());src.connect(vol);
  shortSounds.add(src);src.onended=()=>shortSounds.delete(src);
  const time=audio.currentTime+Math.max(beat-a.t,0);
  src.start(time,Math.max(0,a.t-beat));
 }catch{}
}
const liquidLine=name=>name+'は えきたいになった！';
function hugCaption(){
 const {t,result}=s.diary.hug;
 if(t<.56)return 'そっと両手を伸ばした。';
 if(result==='belly')return t<1?'そっと抱き上げた。':'腕の中で、おなかまで見せてくれた。';
 if(result==='resist')return t<1.5?'そっと抱き上げた。':t<3.2?'両手で胸を押された。そっと下ろそう。':'足もとから、すたすた。';
 if(result==='duck')return escapeLine(s.name);
 if(t<1.64)return 'よいしょ。';
 if(result==='cuddle')return '……ぽすん。腕に重みが伝わってくる。';
 return t<2.12?'……ん？':liquidLine(s.name);
}
function hugPanel(){
 const {t,result}=s.diary.hug;
 if(result==='duck'&&t>.8)return row(btn('leave','見送る'),btn('round','回り込む','mint'));
 if(result==='resist'&&t>=1.5&&t<3.97)return '<p>そっと下ろしている。</p>';
 return row(btn('leave',result==='resist'&&t>=3.97||result==='duck'&&t>.56||result==='slipOut'&&t>2.12?'部屋に戻る':t<.8?'手を引く':'そっと下ろす','mint'));
}
function signal(id,style){
 const call=id==='call',long=style==='long',quick=style==='repeat';
 const line=call?(long?'おいで〜。':quick?'おいでおいでおいで！':s.name+'、おいで。'):
  (long?'こ〜ら〜。':quick?'こらこらこら！':'こらっ！');
 if(!call&&canWarn(s)&&(s.life.phase==='scratch'||s.life.phase==='sofa-tease'&&s.life.time>=teaseAt(s))){
  // A warning can end the strokes, but cannot undo damage already inflicted.
  if(s.life.phase==='scratch'&&s.life.time<.88){
   note(s,diaryLines.room.stopped);witness(s,'caught');
  }
  if(s.life.phase==='sofa-tease')s.house.invitation='watch';
  s.life.right=s.p.x>s.cat.x;roomPhase(s.life,'lookBack');
  flash(line,1);sound(286);return;
 }
 if(!call&&stopTease(s,'wait')){flash(line,1);sound(286);return}
 if(mealInProgress(s))mealReply(s,quick?'repeat':id);
 else if(!call&&s.life.phase==='tatamiScratch'&&freeRoom(s)&&!s.action){
  roomPhase(s.life,'tatamiLook');
 }else if(freeRoom(s)&&!s.action){
  stopActivity(s);s.greeting=20;s.holding=0;s.cue=0;
  const roll=Math.random(),l=s.life,interest=callInterest(s);
  if(quick&&roll<(s.nature==='sensitive'?.7:.32)-interest){
   l.goal={x:s.cat.x>180?64:297,y:240};l.right=l.goal.x>s.cat.x;roomPhase(l,'flee');
  }else if(call&&roll>(long?.04:.22)-interest)s.holding=long?5.8:4;
  else if(!call&&roll<.27-interest)roomPhase(l,'hop');
  else{l.right=s.p.x>s.cat.x;roomPhase(l,'lookBack')}
 }
 flash(line,long?1.9:1.28);sound((call?440:286)*(quick?1.28:long?.82:1));
}
function scentCaption(a){
 if(!a.part)return '肉球か鼻先をタップ。猫吸いは減りません。';
 if(a.t<.58)return '下僕「ちょっとだけ……」';
 if(a.t<scentHit)return 'すん、すん……';
 const [sound,reply]=scentResponses[a.result];
 return a.t<1.54?sound:reply;
}
function scentPanel(a){
 if(a.part&&a.t<scentEnd)return row('<button disabled>すんすん…</button>');
 return row(btn('scent-back','戻る','mint'),btn('scent-paw','肉球'),btn('scent-nose','鼻先'));
}
function scentAction(id){
 if(id==='scent'){
  if(startScent(s)){stopBuzz();press=null;until=0;save()}
 }else if(s.scent){
  if(s.scent.part&&s.scent.t<scentEnd)return;
  if(id==='scent-back')delete s.scent;
  else tryScent(s,id==='scent-paw'?'left':'nose');
  until=0;save();
 }
}
