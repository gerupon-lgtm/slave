const padPrint='<svg aria-hidden="true" viewBox="0 0 32 32"><g fill="currentColor"><ellipse cx="6" cy="12" rx="3" ry="4"/><ellipse cx="13" cy="7" rx="3" ry="4"/><ellipse cx="21" cy="7" rx="3" ry="4"/><ellipse cx="27" cy="13" rx="3" ry="4"/><path d="M5 23Q6 20 10 17Q16 9 22 17Q31 26 24 28Q21 29 17 27Q15 27 10 28Q4 28 5 23"/></g></svg>';
let cardPage=0;
function sniffGuide(p){
 const next=p.sniffNeeded===2?'違う種類のお世話をあと２つ':p.sniffOther?'「'+chores[p.sniffOther][0]+'」以外をあと１つ':'対象のお世話をあと１つ';
 const kinds=Object.keys(chores).filter(id=>!Object.hasOwn(extras,id)).map(id=>chores[id][0]);
 return '<p>次の１回まで、'+next+'。</p><p>対象は'+kinds.join('・')+'。同じお世話は１日１回まで。日をまたいでも、肉球が０個でも数えます。</p>';
}
function skippedStampLine(name){
 return name+'はスタンプを押す気分じゃないみたい。';
}
// Keep the room shortcut tied to the regular meal button. A visit, work event
// or scene that hides/locks that button must also block food from the card.
function cardFoodReady(){
 return s.scene==='room'&&s.meal==='empty'&&!s.flow&&!s.quiz&&!s.visit&&!s.thrill&&
  !!$('panel').querySelector?.('[data-act="food"]:not(:disabled)');
}
const careArrow='<span class="careArrow" aria-hidden="true"></span>';
function careJob(d,i,day=s.day){
 const id=d.jobs[i],kind=jobKind(id),grade=d.grades?.[id],value=faceValue(d,i);
 const label=({food:'ごはんを出した',water:'水を替えた',toy:'猫じゃらしで遊んだ',tray:'トイレを掃除した',door:'扉を開けた',box:'空き箱を置いた'})[kind]||chores[kind][0];
 const appeal=grade?.appeal==='open'&&!d.jobs.includes(day+'mercy')?btn('appeal-'+id,'異議あり！','careAppeal'):'';
 const outcome=grade?.appeal==='yes'?'再審査で1個':grade?.appeal==='no'?'再審査は却下':'今は押す気分じゃないみたい。';
 const bonus=grade?.value-chores[kind][1];
 return {id,label,value,appeal,outcome,extra:bonus>0?'気まぐれ＋'+bonus:''};
}
function careLine(text,value,button=''){
 return '<div class="careRow"><span>'+text+'</span>'+button+'<strong>'+padPrint+(value?'＋'+value:'0個')+'</strong></div>';
}
// Reconstruct the last earned title from credited jobs. A missed animation
// or an interrupted save must not require a second promotion or a read flag.
function carePromotion(d,p){
 if(p.level<=p.base)return '';
 let points=0;
 for(let i=0;i<d.jobs.length;i++){
  points+=faceValue(d,i);
  if(rankAt(p.base,Math.floor(points/cardSize),d.priorCards).level===p.level){
   const day=jobDay(d.jobs[i])+'日目　';
   return day+(p.level===2?'初昇格！ ゆっくりまばたき解禁':p.title+'に昇格！');
  }
 }
 return '';
}
function careFront(d,p,day=s.day){
 const today=[];
 for(let i=d.jobs.length-1;i>=0&&jobDay(d.jobs[i])===day;i--)today.push(careJob(d,i,day));
 let top;
 if(!today.length){
  top='<div class="emptyState">まだお世話の記録はありません'+
   (cardFoodReady()?btn('sheet-food','ごはんの用意へ'+careArrow,'foodLink'):'')+'</div>';
 }else if(today.length===1&&!today[0].value){
  const {id,appeal,outcome}=today[0];
  top='<div class="skip">'+careLine(chores[jobKind(id)][0]+'　完了',0)+'<div class="appeal">'+outcome+appeal+'</div></div>';
 }else{
  top='<div class="logged">'+today.slice(0,2).map(({label,value,appeal})=>careLine(label+(value?'':' 完了'),value,appeal)).join('')+'</div>';
 }
 const promotion=carePromotion(d,p);
 return '<div class="frontInner">'+top+
  '<div class="ownerRow"><span>'+p.title+'</span><div>スタンプ　<strong>'+p.filled+'</strong> / '+cardSize+'</div></div>'+
  (promotion?'<div class="carePromotion">'+promotion+'</div>':'')+
  '<canvas width="480" height="388" id="careStamps" aria-hidden="true"></canvas>'+
  (today.length>2?btn('sheet-today','今日のお世話をすべて見る（'+today.length+'件）'+careArrow,'careMore'):
   '<div class="stampCat">スタンプ係　'+esc(s.name)+'</div>')+'</div>';
}
function careGames(d){
 const entries=[];
 function wins(title,cat,player,extra=''){
  if(cat||player)entries.push([title,esc(s.name)+' '+(cat||0)+'勝　下僕 '+(player||0)+'勝'+extra]);
 }
 wins('ねこぱんち道場',d.catWins,d.myWins,'　猫の満足度 '+(d.catWins||0));
 wins('猫あるあるカルタ',d.karutaCatWins,d.karutaWins);
 wins('下僕、そこ！',d.moleCatWins,d.moleWins);
 wins('バウンドキャッチボール',d.ballCatWins,d.ballWins);
 if(d.receiveBest)entries.push(['猫と下僕とラリーと　最長ラリー',['やさしい','ふつう','むずかしい'].map((label,i)=>label+' '+d.receiveBest[i]+'回').join('　')]);
 return entries;
}
function careDetails(d,p,current){
 const group=(heading,value,note,id)=>{
  const content='<span><b>'+heading+'</b><strong>'+value+'</strong></span><span>'+note+'</span>';
  return id?btn(id,content+careArrow,'infoGroup'):'<div class="infoGroup">'+content+'</div>';
 };
 const next=p.level===1?'あと'+p.left+'個で「ゆっくりまばたき」解禁':
  p.next?'あと'+p.left+'個で昇格します。':'最高位に到達しました。';
 const sniff=p.available?'「なでる」から顔を寄せられます。':p.sniffNeeded===2?'違う種類のお世話を2つすると1回。':p.sniffOther?'「'+chores[p.sniffOther][0]+'」以外をあと1つ。':'対象のお世話をあと1つ。';
 const played=careGames(d).length;
 return '<div class="infoInner">'+
  group(p.next?'次の称号':'現在の称号',p.next||p.title,next+(current?' 過去のカードへ':''),current?'sheet-'+current:'')+
  group('猫吸い','あと'+p.available+'回',sniff,'sheet-sniff')+
  group('下僕の幸福度',p.happy,played?'遊びの記録を見る':'猫吸いの成功や道場での勝利で増えます。',played?'sheet-games':'')+
  '<div class="careLinks">'+btn('sheet-history',esc(s.name)+'の査定記録'+careArrow)+btn('sheet-role','昇格後の呼び名'+careArrow)+'</div></div>';
}
function careLedger(d,p,view,page){
 const today=view==='today',games=view==='games';
 const scores=games?careGames(d):null;
 let total=0,n=games?scores.length:d.jobs.length;
 if(today){
  n=0;
  for(let i=d.jobs.length-1;i>=0&&jobDay(d.jobs[i])===s.day;i--){n++;total+=faceValue(d,i)}
 }
 const pages=Math.max(1,Math.ceil(n/4));
 page=clamp(page,0,pages-1);
 const rows=Array.from({length:Math.min(4,n-page*4)},(_,k)=>{
  const offset=page*4+k,i=games?scores[offset]:d.jobs.length-1-offset;
  if(games)return '<div class="careRecord"><b>'+i[0]+'</b><span>'+i[1]+'</span></div>';
  const {id,label,value,appeal,outcome,extra}=careJob(d,i);
  const note=[today?'':jobDay(id)+'日目',value?extra:'完了　'+(appeal||outcome)].filter(Boolean).join('　');
  return '<div class="careRecord">'+careLine(label,value)+(note?'<span>'+note+'</span>':'')+'</div>';
 }).join('');
 let foot='';
 if(today)foot='今日のスタンプ　'+total+'個';
 if(!today&&!games)foot=(p.zeros>=10?'「無償の愛」　':'')+'0個の査定　合計 '+p.zeros+'回';
 const turn=(index,label)=>index<0||index>=pages?'<span></span>':btn('sheet-'+view+'-'+index,label);
 const nav=pages>1?'<div class="carePages">'+turn(page-1,'前へ')+'<span>'+(page+1)+' / '+pages+'</span>'+turn(page+1,'次へ')+'</div>':'';
 return '<div class="recordList">'+(rows||'<div class="careRecord">まだ記録はありません</div>')+
  '<div class="sumLine">'+foot+'</div>'+nav+'</div>';
}
function careRole(d){
 const opts=[['','お世話係'],['father','お父さん'],['mother','お母さん']].map(([id,label])=>'<option value="'+id+'" '+(d.role===id?'selected':'')+'>'+label+'</option>').join('');
 return '<div class="careNote"><label for="role">最初の昇格での呼び名</label><select id="role">'+opts+'</select><p>変更すると、カードの称号にも反映されます。</p></div>';
}
function paintCareCard(p){
 const original=g;
 try{
  g=$('carePaper').getContext('2d');g.save();g.scale(2,2);
  for(const [x,y,c] of [[77,68,gold],[111,48,gold],[252,38,'#6bdab9'],[287,62,gold],[318,77,cream]])spark(x,y,5,c);
  cardPaper(14,81,332,473);clerk(180,54,.98);ribbon(12,111,336,40,0);g.restore();
  if(p){
   g=$('careStamps').getContext('2d');g.save();g.scale(2,2);
   stampGrid(24,24,48,p.filled);g.restore();
  }
 }finally{g=original}
}
// Only remember the visible page for a reappraisal. All counts come from the
// diary, including zero-value work and jobs that cross a sheet boundary.
let careView='front',carePage=0,careFromAlbum=false;
function card(page,view,index=0){
 const d=s.diary,p=progress(d),current=Math.floor(p.points/cardSize);
 updateStampBadge(p);
 if(!view){
  if(menu==='card'&&Number.isInteger(page)){view=careView;index=carePage}
  else view=Number.isInteger(page)?'archive':'front';
 }
 if(menu!=='card'&&menu!=='photo')careFromAlbum=menu==='album';
 careView=view;carePage=index;
 cardPage=view==='archive'?clamp(page,0,current):current;
 const lv=rankAt(p.base,cardPage,d.priorCards).level,past=cardPage<current;
 const sheetInfo={...p,level:lv,title:rankName(d,lv),next:rankName(d,lv+1),filled:past?cardSize:p.filled,left:past?0:p.left};
 const info='下僕認定スタンプカード　Lv.'+lv+' '+sheetInfo.title+'　'+sheetInfo.filled+' / 20　'+(past?'満タン':p.next?'あと '+p.left+' 個で '+p.next+' に昇格':'最高位');
 const titles={front:'今日のお世話',info:'スタンプカードの詳細',role:'昇格後の呼び名',history:esc(s.name)+'の査定記録',today:'今日のお世話',games:'遊びの記録',sniff:'猫吸い　あと'+p.available+'回'};
 const journal=typeof journalView!=='undefined'&&(menu==='book'||journalView?.bookmark?.owner===s);
 const exit=careFromAlbum?btn('album','図鑑に戻る','mint'):journal?btn('book','手帳に戻る','mint'):
  btn('back',s.scene==='room'&&!workDesk(s)?'部屋に戻る':'閉じる','cardExit');
 const back=btn('sheet-info','詳細に戻る','mint');
 let body,actions;
 if(view==='front'){
  body=careFront(d,p);actions=btn('sheet-info','詳しく見る'+careArrow)+exit;
 }else if(view==='info'){
  body=careDetails(d,p,current);actions=btn('shootCard','カードを撮影')+btn('card','今日のお世話に戻る','mint');
 }else if(view==='archive'){
  body='<div class="carePages">'+(cardPage?btn('sheet-'+(cardPage-1),'前のカード'):'<span></span>')+
   '<span>'+(cardPage+1)+' / '+(current+1)+' 枚</span>'+(past?btn('sheet-'+(cardPage+1),'次のカード'):'<span></span>')+'</div>';
  actions=btn('shootCard','カードを撮影')+back;
 }else{
  if(view==='role')body=careRole(d);
  else if(view==='sniff')body='<div class="careNote"><p>違うお世話を2つすると1回。</p>'+sniffGuide(p)+'<p>食事の前後に「なでる」から顔を寄せられます。</p></div>';
  else body=careLedger(d,p,view,index);
  actions=(view==='today'?btn('card','カードに戻る'):back)+exit;
 }
 const date=s.gameStart?gameDate(s).slice(5).replace('-','/')+'　':'';
 const cert='<canvas id="certificate" width="720" height="1230" role="img" aria-label="'+info+'"'+(view==='archive'?'':' hidden')+'>'+info+'</canvas>';
 const art='<canvas id="carePaper" width="720" height="1136" aria-hidden="true"></canvas>';
 const stage=view==='archive'?'<div class="archiveSheet">'+cert+body+'</div>':
  '<div class="cardStage">'+art+'<div class="bannerText" role="heading" aria-level="2">'+titles[view]+'</div>'+body+'</div>'+cert;
 display('card','<section id="ownerCard"><div class="cardHead"><div>'+date+s.day+'日目</div><span class="holdTag"><i></i>一時停止中</span></div>'+
  stage+'<div class="cardActions">'+actions+'</div></section>');
 withCatStyle(s.coatId,()=>{
  certificate($('certificate').getContext('2d'),sheetInfo,s.name);
  if(view!=='archive')paintCareCard(view==='front'?p:null);
 });
 if(view==='role'){
  const input=$('role');
  input.onchange=()=>{if(['','father','mother'].includes(input.value)){s.diary.role=input.value;save();card(undefined,'role');hud()}};
 }
}
function cardAction(id){
 if(menu!=='card')return;
 const [,view,index]=id.split('-');
 if(view==='food'){
  if(cardFoodReady()){close();activate('food')}
 }else if(/^\d+$/.test(view))card(Number(view),'archive');
 else if(['info','today','history','role','sniff','games'].includes(view))card(undefined,view,Number(index)||0);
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
 // The work desk hides this element. The next room frame owns it again.
 if(next&&el.hidden)el.hidden=false;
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
 (typeof studyLevel==='function'&&studyLevel(s,4)?'<details><summary>猫の観察ノート</summary><p>'+[
 'ゆっくり目を細めるのは安心のしるしかも。','香箱の中では前足を胸の下に折りたたむ。','おなかを見せても、触ってほしいとは限らない。','しっぽの先だけの返事もある。','窓の鳥に小さく鳴くことがある。'
 ].slice(0,studyLevel(s,4)).join('<br>')+(licensed(s,5)?'<br>食欲やトイレの回数は、ふだんとの違いを観察しよう。':'')+'</p></details>':'')+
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
 if(recording?.replay&&v.elapsed>=v.e.frames.length*100)finishClip(true,'再生が終わったため、録画を終了しました。');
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
 if(v.e.clock!==undefined)copy.clock=v.e.clock;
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
  else drawMemoryPose(f,copy,v.e,i);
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
 row(btn('leave','手を引く'),a.t>=1.25?btn('lean','顔を寄せる'):'<button disabled>そっと近づいています</button>');
}
function houseCaption(msg){
 const l=s.life,m=l.phase,h=s.house;
 if(m==='slowBlink'||m==='blinkMeow')return l.time<.7?s.name+'？':l.time<1.7?'ゆっくり、ぱちり。':'うん、うん。聞いてくれてるみたい。';
 if(s.action==='box'||s.action==='door')return 'てくてく……';
 if(h.box==='unpacked'&&dist(s.p,boxAt)<111&&m==='rest')return (h.sofaPillow?'替えカバーだ。':'クッションだ。')+'もう一度、箱をタップ。';
 if((m==='rest'||m==='boxWait')&&h.box==='placed'&&dist(s.p,boxAt)<112)return floorPillow(h)?'クッションを箱の横へ。少し離れてみよう。':'空き箱を置いた。少し離れてみよう。';
 return ({toDoor:'とことこ。',doorWait:h.door==='shut'?(s.life.time<doorReach.start?'にゃあ〜。':s.life.time<doorReach.down?'取っ手に前足を伸ばしている。':s.life.time<doorReach.glance?'……開けて？':'こちらを、ちらっ。'):'じーっ。',inHall:'ちょっと、そこまで。',turnAway:'下僕「……通らないの？」',
 toBox:'とことこ。',boxWait:'すん、すん……。',boxJump:'ぴょんっ。',boxOut:'ぴょんっ。',inBox:h.sofaPillow||h.goodsBox?'下僕「やっぱり箱か……」':'下僕「クッションは……？」',pastBox:'すたすた。',silent:'……。'})[m]||msg;
}
function dailyAction(id){
 if(Object.hasOwn(dailyTrials,id))return dailyTrial(id);
 if(id.startsWith('view-'))return viewEntry(Number(id.slice(5)));
 if(id==='album')return album();
 if(id==='card')return card();
 if(id.startsWith('sheet-'))return cardAction(id);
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
function stampAudio(previousTime){
 const a=s.diary.stamp;
 if(!a||!canStamp(s)||press?.catTap){
  if(currentStamp?.voice){try{currentStamp.voice.stop()}catch{}}
  currentStamp=null;return;
 }
 if(currentStamp?.stamp===a)return;
 if(currentStamp?.voice){try{currentStamp.voice.stop()}catch{}}
 currentStamp=null;
 if(!a.up)return;
 const beat=rankBeat(s.diary);
 // Start on the medal frame. A future audio reservation could run ahead
 // of the game clock during a slow frame or a suspended meal.
 if(a.t<beat)return;
 currentStamp={stamp:a};
 if(!effectsEnabled()||!audio||a.t>=beat+2.85)return;
 try{
  promotionSound();
  const src=audio.createBufferSource();src.buffer=rankBuffer;currentStamp.voice=src;
  const vol=audio.createGain();vol.gain.value=.54;vol.connect(gameOutput());src.connect(vol);
  shortSounds.add(src);src.onended=()=>shortSounds.delete(src);
  const time=audio.currentTime;
  // The first tick can cross the cue before audio starts. Seek only on resume.
  const offset=previousTime<=beat?0:a.t-beat;
  src.start(time,offset);
  currentStamp.endsAt=time+rankBuffer.duration-offset;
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

function drawMemoryPose(f,copy,entry={},i=0){
  if(f[0]==='delivery')drawGuest(copy);
  else if(f[0]==='flehmen')draw(copy);
  else if(f[0]==='room'){
   drawRoom(copy);
   if(entry.id==='clue'&&i===entry.frames.length-1&&copy.house.scuffs)scuffDetail();
   if(entry.id==='around'){
    const line=detourLine(entry.name,copy.life);
    if(line)printLabel(line,180,327,16,midnight,330,2);
   }
  }
  else if(f[0]==='kitchen')drawKitchen(copy);
  else{
   drawCloseRoom(copy);
   if(f[0]==='reverse')drawContact(copy);else if(f[0]==='scent')drawScent(copy);else if(copy.diary?.sniff?.nap)drawNapClose(copy);else if(f[0]==='nose')drawGreeting(copy);else if(f[0]==='hug')drawHug(copy);else drawSniff(copy);
  }
}
