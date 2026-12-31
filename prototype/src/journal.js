// A read-only index over the existing save. Unknown observations must remain
// readable, including older wording and records imported without a date.
const topics={
 personal:'下僕のひとこと',whim:'気まぐれ',
 kitchen:'台所・お風呂',
 food:'ごはん・水',touch:'ふれあい',play:'遊び',rest:'ひざ・休憩',care:'トイレ・掃除',
 room:'部屋・箱',window:'窓辺',guests:'来客・配達',gesture:'しぐさ',dojo:'道場',clinic:'通院',company:'仕事・家計',media:'SNS・猫の仕事',other:'その他'
};
const topicByText=new Map();
for(const [key,lines] of Object.entries({...diaryLines,kitchen:kitchenLines})){
 for(const text of Object.values(lines))topicByText.set(text,key);
}
for(const [id,story] of Object.entries(roomStories))topicByText.set(story[5],['night-glass','rain-drop','window-cat','sun-patch','veranda'].includes(id)?'window':'room');
for(const line of [...Object.values(moveLines),...homeIds.map(arrivalLine)])topicByText.set(line,'room');
for(const id of Object.keys(carrierTools))for(const won of [true,false])topicByText.set(invitationLine(id,won),'room');
for(const job of Object.values(offerTypes))for(const result of Object.values(offerResults))topicByText.set(job.name+'　'+result,'media');
for(const [gift,,line] of Object.values(fanGifts))topicByText.set(gift+'　'+line,'media');
function topicFor(text){
 if(text.startsWith('下僕のひとこと　'))return 'personal';
 if(/^\d+コインで/.test(text)&&text.endsWith('を置いた。'))return 'room';
 if(text.startsWith('季節　')||text.startsWith('休日　'))return 'room';
 if(text.startsWith('通院　'))return 'clinic';
 if(/^(営業部　|仕事　|給与　|業績評価 |昨日は本社への報告|営業所の立て直し|月収　|辞令　|復職　|退職　|今朝は管理会社|朝寝坊３日目。|家で過ごす朝が30日。)/.test(text)||text.endsWith('と朝のひなたを分け合うのも、今日で10日目。'))return 'company';
 if(/^(見守りで初めて見た姿　|ただいま。)/.test(text))return 'room';
 if(/^(事務所経由で、|管理会社から|問い合わせが収まった。|家族と荷物は新居へ。|「発売に間に合わないため、|掲載された雑誌が届いた。|テレビの向こうにも、)/.test(text))return 'media';
 if(text.startsWith('来客　')||text.startsWith('引っ越し前日、ご近所さん'))return 'guests';
 if(text.endsWith(diaryLines.dojo.win)||text.endsWith(diaryLines.dojo.bored))return 'dojo';
 return topicByText.get(text)||'other';
}
function indexJournal(v){
 const days=new Map([[v.day,[]]]),kinds=new Map();
 if(v.day>1)days.set(v.day-1,[]);
 // Old reports are readable immediately, even before the first new morning.
 const older=(v.company?.reports||[]).map(item=>personalLine(v,item)).filter(Boolean);
 for(const raw of older.length?v.log.concat(older):v.log){
  const m=/^([1-9]\d*)日目　/.exec(raw);
  const day=m&&Number(m[1])<=v.day?Number(m[1]):0;
  const text=day?raw.slice(m[0].length):raw;
  if(!days.has(day))days.set(day,[]);
  days.get(day).push({day,text,kind:topicFor(text)});
 }
 // Milestones and pasted photos can be the only record for that game day.
 // Index them without writing synthetic notes into the player's save.
 for(const [day,,bits] of v.nyasa?.marks||[]){
  if(day>v.day)continue;
  if(!days.has(day))days.set(day,[]);
  const rows=days.get(day);
  const mark=rows.find(item=>item.nyasa);
  if(mark)mark.nyasa|=bits;
  else rows.unshift({day,kind:'company',nyasa:bits});
 }
 for(const photo of v.diary?.photos||[]){
  const day=photo.day;
  if(day<=v.day&&!days.get(day)?.length)days.set(day,[{day,kind:'other',text:'今日の一枚を手帳に貼った。'}]);
 }
 // Keep the original order within each day, even for a collection imported
 // out of order. A type view reads from the newest day back.
 const ordered=[...days.keys()].sort((a,b)=>b-a);
 for(const day of ordered)for(const item of days.get(day)){
  if(!kinds.has(item.kind))kinds.set(item.kind,[]);
  kinds.get(item.kind).push(item);
 }
 return {days,kinds,ordered,used:Object.keys(topics).filter(k=>kinds.has(k))};
}
function dayLabel(day){
 return day?day+'日目'+(day===s.day?'　今日':day===s.day-1?'　昨日':''):'日付不明';
}
function journalGroups(index,byKind,filter){
 const keys=byKind?index.used:index.ordered;
 const groups=[];
 for(const key of keys){
  let rows=(byKind?index.kinds:index.days).get(key);
  if(filter)rows=rows.filter(item=>byKind?String(item.day)===filter:item.kind===filter);
  if(filter&&!rows.length)continue;
  groups.push({label:byKind?topics[key]:dayLabel(key),rows});
 }
 return groups;
}
const journalBatch=16;
let journalView=null;
// Keep the actual expanded entries, including any older batches the reader
// requested. Never restore the previous game's DOM or a transaction form.
const journalPages=['nyBook','catProfile','catGuide','observation','album','card','goodsStore','work'];
function rememberJournal(destination){
 if(!journalView||!journalPages.includes(destination))return;
 const page=popup.querySelector?.('.notebook');
 if(!page)return;
 const focus=page.contains(document.activeElement)?document.activeElement:null;
 journalView.bookmark={page,owner:s,scroll:$('journalList').scrollTop,focus};
}
function restoreJournal(){
 const bookmark=journalView?.bookmark;
 if(!bookmark||bookmark.owner!==s||!journalPages.includes(menu))return false;
 const {page,scroll,focus}=bookmark;
 delete journalView.bookmark;
 // Reading a photo diary or an office message may have changed unread badges.
 if(menu==='observation'){
  const entry=page.querySelector('.diaryEntrance');
  if(entry)entry.outerHTML=diaryEntrance(s);
 }
 if(menu==='work'){
  const office=page.querySelector('[data-act="office-menu"]');
  if(office)office.outerHTML=companyLinks(s);
 }
 display('book','');
 popup.append(page);
 $('journalList').scrollTop=scroll;
 if(focus?.isConnected)focus.focus({preventScroll:true});
 revealPage(page);
 return true;
}
// Keep short phrases together. A longer phrase still wraps within the
// available width, without inserting line breaks into the saved text.
function journalSentence(text){
 return text.split(/(?<=[、。])(?=.)/u).map(part=>'<span class="phrase">'+esc(part)+'</span>').join('');
}
function journalRows(i,start=0){
 const {byKind,groups}=journalView,rows=groups[i].rows;
 let stop=Math.min(start+journalBatch,rows.length);
 // Keep a day's observations together across batches when they fit.
 if(byKind&&stop<rows.length&&rows[stop].day!==rows[start].day){
  while(rows[stop-1].day===rows[stop].day)stop--;
 }
 let html='';
 for(let n=start;n<stop;n++){
  const {day,kind,text,nyasa}=rows[n];
  if(byKind&&(n===0||rows[n-1].day!==day))html+='<h3>'+dayLabel(day)+'</h3>';
  if(nyasa){
   const labels=nyMarkLabels.filter((label,i)=>nyasa&(1<<i));
   html+=btn('journal-mark-'+day,'NYASA　'+labels[0]+(labels.length>1?' ほか'+(labels.length-1)+'件':'')+'　›','journalMark');
   continue;
  }
  const body=kind==='personal'?text.replace(/^下僕のひとこと　/,''):kind==='clinic'?text.replace(/^通院　/,''):text;
  html+='<p>'+(byKind?'':'<small>'+topics[kind]+'</small>')+'<span>'+journalSentence(body)+'</span></p>';
 }
 if(stop<rows.length)html+=btn('journal-more-'+i+'-'+stop,'続きを読む（残り'+(rows.length-stop)+'件）','journalMore');
 return html;
}
function deskPhotoLabel(m){
 return m.favorite?'★ 会社の机から外す':'☆ 会社の机に飾る';
}
function journalPhoto(day){
 const m=pasted(day);
 return m?photoCard(m)+(trial?'':btn('journal-desk-'+day,deskPhotoLabel(m),'link')):'';
}
function journalList(start=0){
 const {byKind,filter,groups,index}=journalView;
 if(!groups.length||!journalView.index.used.length)return '<p class="blankPage">まだ、まっさら。<br>ごはんや水替えをすると、ここに残ります。</p>';
 const stop=Math.min(start+journalBatch,groups.length);
 const first=byKind&&groups.length>1?-1:groups.findIndex(group=>group.rows.length);
 let html='';
 for(let i=start;i<stop;i++){
  const {label,rows}=groups[i];
  // Missing dates are a gap in the index, never an invented diary entry.
  if(!byKind&&!filter&&i>0&&index.ordered[i]>0){
   const from=index.ordered[i]+1,to=index.ordered[i-1]-1;
   if(from<=to)html+='<div class="blankDay">'+from+(to>from?'〜'+to:'')+'日目<small>記録なし</small></div>';
  }
  const hasMark=!byKind&&rows.some(r=>r.nyasa);
  const counter='<small>'+(hasMark?'<span class="nyTag">NYASA</span>':'')+rows.length+'件</small>';
  if(!rows.length){
   html+='<div class="blankDay">'+label+counter+'</div>';
   continue;
  }
  html+='<details name="journal"'+(i===first?' open':'')+'><summary>'+label+counter+'</summary>'+
   (!byKind?journalPhoto(rows[0].day):'')+
   '<div class="journalRows">'+journalRows(i)+'</div></details>';
 }
 if(stop<groups.length)html+=btn('journal-days-'+stop,'もっと前の日を見る（残り'+(groups.length-stop)+'日）','journalMore');
 return html;
}
function carrierNotes(v){
 const rows=Object.entries(v.carrierRecords||{}).map(([id,result])=>
  '<div class="carrierRecord"><b>'+carrierTools[id]+'</b><span>'+result.tries+'回中 '+result.entered+'回 入った</span></div>');
 return rows.length?'<details name="journal"><summary>キャリーに入ったときの記録</summary>'+rows.join('')+'</details>':'';
}
function book(byKind=false,filter=''){
 if(restoreJournal())return;
 const previous=menu==='book'||journalPages.includes(menu)?journalView:null;
 if(previous&&menu!=='book'){
  byKind=previous.byKind;filter=previous.filter;
 }
 const index=previous?.index??indexJournal(s);
 const groups=journalGroups(index,byKind,filter);
 const fromDay=menu==='day'||previous?.fromDay;
 journalView={index,groups,byKind,fromDay,filter};
 const mode=(id,title,on)=>'<button data-act="'+id+'" aria-pressed="'+on+'">'+title+'</button>';
 const choices=byKind?index.ordered.filter(d=>index.days.get(d).length):index.used;
 const options=choices.map(k=>'<option value="'+k+'"'+(String(k)===filter?' selected':'')+'>'+
  (byKind?dayLabel(k):topics[k])+'</option>').join('');
 const filterLabel=byKind?'日':'種類';
 const tools=!index.used.length?'':'<div class="journalTools">'+mode('journal-daily','日別',!byKind)+mode('journal-topics','種類別',byKind)+
  '<select aria-label="'+filterLabel+'で絞り込む" id="journalFilter"'+(choices.length?'':' disabled')+'>'+
  '<option value="">すべての'+filterLabel+'</option>'+options+'</select></div>';
 const total=groups.reduce((n,g)=>n+g.rows.length,0);
 const stage=growth[s.previewAge??s.adoption?.stage]?.label;
 const sex=catSexLabel(s.adoption?.catSex);
 const links=((!filter||!byKind&&filter==='company')&&(s.nyasa?.broker||s.nyasa?.marks?.length)?btn('journal-nyasa','NYASAの思い出'):'')+
  (filter?'':companyLinks(s)+(s.closet?btn('goods-history','グッズの思い出'):''));
 const html='<section class="notebook"><div class="bookTitle">'+heading(esc(s.name)+'の手帳')+
  (s.adoption?btn('catProfile','個体情報','mint'):'')+
  btn('back','閉じる')+'</div>'+(typeof diaryEntrance==='function'&&!trial?diaryEntrance(s):'')+tools+
  '<div class="bookCount" role="status">'+(stage?stage+'　':'')+(sex?sex+'　':'')+'日記　'+(filter?'該当 ':'全 ')+total+' 件</div>'+
  '<div id="journalList" tabindex="0" aria-label="日記の記録">'+(links?'<nav class="journalLinks">'+links+'</nav>':'')+
  (!filter?(typeof socialStampMark==='function'?socialStampMark(s):'')+carrierNotes(s):'')+journalList()+'</div>'+
  row(btn('album','あるある図鑑','mint'),btn('card','スタンプカード'),btn('catGuide','取扱説明書','sun'))+'</section>';
 const restore=menu==='catProfile'?'catProfile':menu==='book'?(byKind?'journal-topics':'journal-daily'):'';
 display('book',html);
 if($('journalFilter'))$('journalFilter').onchange=e=>{book(byKind,e.target.value);$('journalFilter').focus?.({preventScroll:true})};
 if(restore)popup.querySelector?.('[data-act="'+restore+'"]')?.focus({preventScroll:true});
}
function catProfile(){
 const a=s.adoption;
 if(!a||menu!=='book')return;
 const facts=[
  ['性別',catSexLabel(a.catSex)||'記録なし'],['毛柄',coatFor(s.coatId).label],
  ['成長段階',growth[a.stage].label],['お迎え','1日目の朝'],
  ['出会った場所',kittens[a.id].place],['爪切り',clawCount(s)+' / 18本']
 ];
 display('catProfile','<section class="notebook catProfile"><div class="bookTitle">'+heading('個体情報')+
  btn('profileBack','手帳へ')+'</div><div class="guideScroll" tabindex="0">'+
  '<div class="catBadge"><canvas id="profileCat" width="152" height="136" aria-hidden="true"></canvas>'+
  '<div><b>'+esc(s.name)+'</b>一緒に暮らして<br>'+s.day+'日目</div></div><dl>'+
  facts.map(([key,value])=>'<div><dt>'+key+'</dt><dd>'+esc(value)+'</dd></div>').join('')+
  '</dl></div></section>');
 popup.querySelector?.('[data-act="profileBack"]')?.focus({preventScroll:true});
 drawProfileCat(popup.querySelector?.('#profileCat'),s.coatId,a.stage);
}
function drawProfileCat(canvas,coatId,stage){
 if(!canvas)return;
 const previous=g;
 try{
  g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
  r(0,0,152,136,'#ffdf9e');r(0,97,152,39,'#e69a58');
  shadow(76,121,55,7);
  withCatStyle(coatId,()=>cat(76,120,0,.95,true,stage));
 }finally{g=previous}
}
function journalAction(id){
 if(id.startsWith('journal-memory-')&&typeof diaryAction==='function')return diaryAction(id.slice(15));
 if(id==='journal-return'&&menu==='nyBook')return book();
 if(menu!=='book'||!journalView)return;
 if((id==='journal-nyasa'||id.startsWith('journal-mark-'))&&s.nyasa){
  return nyDiary(true,Number(id.split('-')[2])||0);
 }
 if(id.startsWith('journal-desk-')){
  const day=Number(id.slice(13)),m=pasted(day);
  if(!m||trial)return;
  const pin=!m.favorite;
  if(financeCommit(v=>{
   for(const shot of v.diary.photos){
    if(pin&&shot.day===day)shot.favorite=true;
    else delete shot.favorite;
   }
  })){
   for(const button of popup.querySelectorAll('[data-act^="journal-desk-"]')){
    button.textContent=deskPhotoLabel(pasted(Number(button.dataset.act.slice(13))));
   }
  }
  return;
 }
 if(id==='journal-daily'||id==='journal-topics'){
  const byKind=id==='journal-topics';
  if(byKind!==journalView.byKind)book(byKind);
  return;
 }
 const b=popup.querySelector?.('[data-act="'+id+'"]');
 if(!b)return;
 const [,type,i,start]=id.split('-');
 const html=type==='days'?journalList(+i):journalRows(+i,+start);
 b.insertAdjacentHTML('afterend',html);
 const next=b.nextElementSibling;
 b.remove();
 const summary=next.querySelector('summary');
 if(!summary)next.tabIndex=-1;
 (summary||next).focus({preventScroll:true});
}

// Keep these hints in sync with the actual choice weights and favourite food.
function guideEntries(v){
 const profile=v.catGuides?.[residentId(v)];
 const nature=profile?.nature||v.nature||'patient';
 const favourite=topic=>quizTopics[topic][2][quizPreferences[topic][nature]];
 return [
  [1,'性格',{playful:'好奇心旺盛。動くものが気になる。',patient:'おっとり。ゆっくり付き合って。',sensitive:'慎重派。そっと近づいて。'}[nature]],
  [3,'好物',quizTopics.taste[2][topicAnswer(profile||v,'taste',0)]],
  [5,'好きなおもちゃ',favourite('jump')],
  [8,'隠れ場所',favourite('where')+'がお気に入り。'],
  [12,'鳴き方',favourite('meows')+'鳴くことが多い。眠いときは短め。'],
  [15,'苦手なこと',{sensitive:'長いなでなで。短めに切り上げよう。',patient:'キャリーに誘うとき、指にはつられにくい。',playful:'じっと待つだけではキャリーに入りにくい。'}[nature]],
  [20,'甘えたいとき','自分から近づいて、手のひらにおでこをすりすり。クイズに正解したあとも、たまに。']
 ];
}
function catGuide(){
 const n=insight(s),entries=guideEntries(s);
 const title=insightTitles.filter(([at])=>n>=at).pop();
 const next=insightTitles.find(([at])=>n<at);
 const unlocked=entries.filter(([at])=>n>=at).length;
 const ranks=insightTitles.map(level=>{
  const [at]=level;
  return '<li><span>'+at+'回</span>'+(n>=at?esc(insightTitle(s.name,level)):'？？？')+'</li>';
 }).join('');
 const facts=entries.map(([at,key,value])=>'<div><dt>'+key+'</dt><dd>'+
  (n>=at?esc(value):'<small>？？？　あと'+(at-n)+'問</small>')+'</dd></div>').join('');
 display('catGuide','<section class="notebook catGuide"><div class="bookTitle">'+heading('うちの子取扱説明書')+
  btn('book','手帳へ')+'</div><div class="guideScroll" tabindex="0">'+
  '<div class="guideScore"><b>'+esc(s.name)+'</b><span>愛猫理解度 <strong>'+n+'</strong></span>'+
  (title?'<div>'+esc(insightTitle(s.name,title))+'</div>':'')+
  '<progress value="'+n+'" max="'+(next?.[0]||n)+'" aria-label="次の称号までの正解数"></progress>'+
  '<small>'+(next?(title?'次':'最初')+'の称号まであと'+(next[0]-n)+'問':'すべての称号を獲得！')+'</small></div>'+
  btn('guideSpec',esc(s.name)+'の仕様図を見る','specLink')+
  '<small class="specHint">左右に回して、気になる部位をタップ。'+
   (s.adoption?'<br>お迎え当時の姿も見られます。':'')+'</small>'+
  '<p>クイズに正解するたびに理解度が１上がります。お世話スタンプとは別の記録です。</p>'+
  (trial?'<p class="guideTrial">イベント確認中の記録は本編に残りません。</p>':'')+
  '<h3>分かったこと　'+unlocked+' / '+entries.length+'</h3><dl>'+facts+'</dl>'+
  '<small>※ 本書の内容は、'+esc(s.name)+'の気分により予告なく変更される場合があります。</small>'+
  '<h3>これまでの称号</h3><ol>'+ranks+'</ol></div></section>');
}
