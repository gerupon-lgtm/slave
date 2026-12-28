const offerBtn=(id,label,style='')=>btn('offer-'+id,label,style);
function offerLinks(v){
 if(!v.offer&&!v.social?.channels.some(c=>c.certified))return '';
 return offerBtn('menu',v.offer?.current?'猫への依頼 ・ 続きを見る':'猫への依頼','mint');
}
function offerPage(title,body,top=false){
 display('offer','<section class="estate offer">'+heading(title)+body+
  (top?'':offerBtn('menu','依頼の一覧へ','link'))+socialButton('menu','SNSへ','link')+btn('back','部屋に戻る','link')+'</section>',top?offerMenu:null);
}
const offerCanvas=id=>'<canvas class="offerScene" id="'+id+'" width="320" height="174" aria-label="案件の場面"></canvas>';
// The trial prop lives only in the sample scene. Neither a collapsed model
// nor a new bed changes the ordinary house, damage counters or stock.
function offerPaint(q,id,end=true,play=false,offset=0){
 const canvas=$(id);
 if(!canvas)return;
 const start=performance.now(),commercial=q.kind==='cm';
 const paint=now=>{
  if(!popup.open||$(id)!==canvas)return;
  const sec=Math.min(commercial?15:6,(now-start)/1000+offset*(commercial?15:6));
  const before=g;
  try{
   g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
   r(0,0,320,174,'#ffdcaa');r(0,110,320,64,'#cb7758');
   r(0,101,320,10,'#944436');
   for(let y=115;y<174;y+=17)r(0,y,320,2,'#df8c62');
   block(18,10,85,71,'#fff4c8');block(26,18,69,55,'#6cc9c1');
   r(56,18,6,55,cream);r(26,42,69,5,cream);
   if(q.spot==='mat'){oval(195,140,115,22,'#fff0c1');oval(195,138,109,19,'#619798')}
   let result=end?q.outcome:'',x=192,y=138,frame=0;
   const house=q.kind.startsWith('house');
   if(house){
    if(play&&result==='broken'&&sec<4)result=sec<2?'window':'wall';
    if(result==='broken'){
     block(106,126,179,19,'#c58648');r(111,130,168,5,'#ebb65b');
     r(124,125,24,4,cream);r(229,125,24,4,cream);frame=31;y=129;
    }else{
     const flat=result==='wall';
     block(135,flat?85:58,124,flat?53:80,'#d29458');
     for(let j=0;j<6;j++)block(123+j*11,(flat?74:47)-5*j,148-j*22,11,'#ad6436');
     block(152,flat?101:83,35,flat?35:53,'#623e3e');
     oval(222,flat?106:92,18,16,'#51333b');r(141,124,8,6,gold);
     if(result==='window'){x=246;y=140;frame=17}
     if(flat){x=138;frame=8;block(100,131,123,12,'#e0ad6c')}
    }
   }else{
    oval(185,134,77,17,'#3b3854');oval(185,127,73,17,'#559994');
    oval(185,122,63,13,'#ffdeb0');
    y=124;frame=31;
    if(result==='box'){block(29,113,83,40,'#d08955');x=73;y=137}
    if(result==='edge'){x=108;y=144}
    if(result==='tail'){x=play?Math.round(355-sec*25):99;y=151;frame=8+Math.floor(sec*8)%4}
    if(result==='jump'){
     const progress=play?Math.min(1,sec/4):1;
     x=69+Math.round(112*progress);y=145-21*progress-54*Math.sin(progress*Math.PI);frame=progress<1?10:17;
    }
   }
   if(result==='away'){x=61;y=143;frame=0}
   if(result&&result!=='left')withCatStyle(q.coat,()=>cat(x,Math.round(y),frame,1,result==='away',q.stage));
   if(result==='box')block(27,131,89,25,'#ebac69');
   if(commercial){r(9,159,302,5,ink);r(11,160,Math.floor(298*sec/15),3,gold)}
  }finally{g=before}
  if(play&&sec<(commercial?15:6))requestAnimationFrame(paint);
 };
 paint(start);
}
function offerMenu(){
 const a=s.offer,q=a?.current;
 const past=a?.history??[],history=past.slice().reverse().map(h=>
  offerBtn('history-'+h.id,'<b>'+offerTypes[h.kind].name+'</b><small>'+h.ended+'日目 ・ '+offerEndings[h.reason]+'</small>')).join('');
 offerPage('猫への依頼',
  (q?'<h3>'+offerTypes[q.kind].name+'</h3><p>'+esc(q.catName)+'に届いた１件です。続きを開いても、契約や支払いはありません。</p>'+
   offerBtn('current','内容と予定を見る','sun'):'<p>今、返事を待っている依頼はありません。</p>')+
  '<p>引き受けるかは自由です。保留中の依頼はそのまま残ります。</p>'+
  offerBtn('toggle',a?.accepting===false?'新しい依頼を受け付ける':'新しい依頼の受付を休む')+
  (history?'<h3>仕事の手帳</h3>'+history:''),true);
}
function offerWorkWarning(){
 offerPage('今日が最後の候補日です','<p>このまま勤務すると、今回は見送りになります。契約や違約金はありません。</p>'+
  offerBtn('current','日程相談に戻る','mint')+offerBtn('start','見送って勤務を始める'));
}
function offerScheduleView(q){
 const w=workInfo(s),product=offerProduct(q),cm=q.kind==='cm',meeting=cm?20:10;
 const accept=(label,style)=>w.remaining<meeting?
  '<small>今日の相談にはあと'+(meeting-w.remaining)+'分必要です。</small>':offerBtn('accept',label,style);
 const regular=product?'<p>連絡はメッセージだけ。受け取りや設置は、あとからでも大丈夫です。</p>'+offerBtn('accept','試用品を受け取る','mint'):
  '<p>相談は'+meeting+'分。定時後・休日・有休に変更できます。'+(cm?'':'写真と文章だけでの取材も可能です。')+'</p>'+
   (w.duty&&w.phase!=='done'?btn('work-menu','勤務予定と有休を確認する'):
    accept('受けて、'+(w.duty?'定時後':'今日')+'に相談する','mint'));
 const dates=q.dates.map((day,i)=>{
  const today=day===s.day,delta=day-s.day,held=q.hold===day;
  const planned=delta<0?'':workPlan(s,day);
  const short=typeof workShortDate==='function'?workShortDate(s,day)+'　':'';
  const leaveNeeded=planned==='出社'||planned==='在宅';
  const choose=today?(w.duty||w.reason==='emergency'?'<small>今日は立ち会えません</small>':accept('打ち合わせに参加　'+meeting+'分','sun')):
   !held?offerBtn('reserve-'+day,'この日を仮押さえ'):leaveNeeded?
   (w.leave?btn('work-plan-'+day,'この日の有休を申請','sun'):'<small>有休がありません。別の候補日へ。</small>'):
   '<small>当日ここから参加できます。</small>';
  return '<div class="offerPaper"><b>'+short+day+'日目　11時</b>'+
   (delta<0?'<small>過ぎた候補です</small>':'<p>'+planned+(held?'　仮押さえ中':'')+'</p>'+choose)+'</div>';
 }).join('');
 const limited='<h3>打ち合わせ　'+meeting+'分</h3>'+
  (q.phase==='new'?'<p>日程の相談を始めた翌日と、その次の日の11時が候補です。</p>'+offerBtn('dates','候補日を確認する','mint'):
   dates+(w.retired?'':'<small>有休 '+w.leave+'日 ・ 次の付与まで '+w.untilLeave+'勤務日。仮押さえだけでは消費しません。</small>')+
   offerBtn('missed','日程が合わないと伝える'));
 return (q.limited?limited:regular)+offerBtn('menu','あとで')+offerBtn('decline','今回は見送る','link');
}
function offerWorkView(q){
 const w=workInfo(s),minutes=workInfo(s).remaining;
 function choose(n,id,label){
  return minutes<n?'<small>'+label+'にはあと'+(n-minutes)+'分必要です。明日また続きを。</small>':offerBtn(id,label+'　'+n+'分','mint');
 }
 if(offerBusy(s))return '<p>勤務が終わったら、続きをしましょう。</p>'+btn('work-menu','勤務予定へ');
 const where=row(offerBtn('window','窓のそば'),offerBtn('mat','ラグの上'));
 if(offerProduct(q)){
  if(!q.spot)return minutes>=10?'<p>試用品を受け取りました。どこに置きますか？　設置10分</p>'+where:'<p>設置には10分必要です。</p>';
  const observe=!['sleep','edge','away','box','broken'].includes(q.outcome);
  return offerCanvas('offerTrial')+'<p>'+esc(offerResults[q.outcome]||'箱を開けました。猫はどうするかな？')+'</p>'+
   (observe?offerBtn('watch','少し見守る　０分'):'')+(q.outcome?choose(20,'report','この様子を報告　＋２コイン'):'');
 }
 if(q.kind==='magazine'){
  const shots=socialSources(s,0).filter(x=>x.cat===q.catId);
  return '<p>写真を１枚選び、当時のことを文章で回答します。50分、＋４コイン。来客の立ち会いはありません。</p>'+
   (minutes<50?'<p>今日は時間が足りません。続きは明日でも大丈夫。</p>':
    shots.map(x=>offerBtn('interview-'+x.ref,x.day+'日目　'+esc(x.label))).join('')+socialCaptureLink());
 }
 if(q.time===20)return minutes>=40?'<p>監督との相談が終わりました。撮影場所を決めて準備します。40分</p>'+where:'<p>準備にはあと'+(40-minutes)+'分必要です。続きは明日にしましょう。</p>';
 const max=Math.min(180-q.time,w.remaining);
 return offerCanvas('offerTrial')+'<p>'+esc(offerResults[q.outcome]||'クッションを置きました。猫のペースに合わせて撮影します。')+'</p>'+
  (max>=10?row(...[10,30,60,120].filter(n=>n<=max).map(n=>offerBtn('film-'+n,n+'分撮影'))):
   q.time<180?'<p>撮影の続きは明日でも大丈夫です。</p>':'')+
  (q.tries?offerBtn('finish','監督と確認して撮影終了　＋８コイン','mint'):'')+
  '<small>撮影と素材選びは最大120分。使える映像がなくても、撮影を試して確認すれば協力分を受け取れます。</small>';
}
function offerSample(q){
 if(offerProduct(q))return offerCanvas('offerTrial')+'<p>'+esc(offerResults[q.outcome])+'</p>'+
  (q.kind==='house1'&&q.outcome==='broken'?'<p>メーカー「第２号の開発に入ります」</p>':'');
 if(q.kind==='magazine'){
  const nick=q.approved?q.nickname:s.social.channels[q.channel].nickname;
  const name=q.approved?q.signature:socialName(s);
  return '<div class="offerIssue"><small>ねこと暮らす　／　誌面の見本</small><h3>'+esc(q.catName)+'のある日</h3>'+
   '<p>'+q.observed+'日目　「'+esc(q.photo)+'」</p><p>撮影　'+esc(name)+(nick?'（常連のみなさんには「下僕さん」）':'')+'</p></div>';
 }
 return offerCanvas('offerTrial')+'<p>'+esc(offerResults[q.outcome])+'</p>'+
  (q.outcome==='left'?'<small>今回は放送に使える映像がありません。</small>':'<small>15秒のCM見本</small>');
}
function offerReview(q){
 if(offerProduct(q)){
  if(q.pr)return offerBtn('draft','PRの下書きを開く','mint')+'<small>報告だけで終える場合は、先にPRの下書きを削除してください。</small>';
  return '<p>報告は終わりました。PRを投稿すれば＋４コイン。制作時間と今日の１枠を使います。</p>'+
   (s.social.drafts.length>=5?'<p>下書きが５本あります。投稿するか整理してから作れます。</p>':
    socialMedia.map((m,i)=>offerBtn('pr-'+i,m.name+'　'+m.minutes+'分でPRを作る')).join(''))+
    offerBtn('stop','報告だけで終える','mint');
 }
 const mag=q.kind==='magazine';
 return (q.outcome==='left'?'':offerBtn('approve',mag?'掲載を承諾する　２日後の朝に発売':'放送を承諾する　３日後の朝が初放送','sun'))+
  offerBtn('stop',mag?'掲載を見送る':'放送を見送る');
}
function offerCurrent(id=0){
 const q=id?offerById(s,id):s.offer?.current;
 if(!q)return offerMenu();
 const m=offerTypes[q.kind],w=workInfo(s),ended=q.phase==='ended',paid=q.reason==='released';
 const details='<div class="offerPaper"><small>'+socialSite(q.channel)+' ・ '+esc(q.catName)+'に届いた依頼</small>'+
  '<p>'+(q.kind==='house2'?'「前回のご報告を受けて、改良しました」':'「'+esc(q.subject)+'」の場面に目が留まりました。')+'</p>'+
  '<b>'+(q.kind==='cm'?'最大':'')+m.minutes+'分'+(offerProduct(q)?' ＋ 任意のPR制作':'')+'</b>'+
  '<small>協力 '+m.help+'コイン'+(q.worked?'（受領済み）':'')+' ・ 公開 '+m.release+'コイン'+(paid?'（受領済み）':'')+'</small></div>';
 let body=details;
 if(ended){
  body+='<p>'+q.ended+'日目 ・ '+offerEndings[q.reason]+'</p>';
  if(q.worked&&(paid||offerProduct(q)))body+=offerSample(q);
  if(offerProduct(q)&&q.worked)body+=offerBtn('store-'+id,q.stored?'試用品を出す':'試用品を無料でしまう');
 }else{
  body+='<small>作業済み '+q.time+'分 ・ 今日の残り '+w.remaining+'分</small>';
  if(q.phase==='new'||q.phase==='dates')body+=offerScheduleView(q);
  if(q.phase==='accepted')body+=offerWorkView(q)+offerBtn('stop','ここで取りやめる','link');
  if(q.phase==='review')body+=offerSample(q)+offerReview(q);
  if(q.phase==='waiting')body+=offerSample(q)+'<p>'+q.due+'日目の朝に'+(q.kind==='cm'?'初放送':'発売')+'。公開分はそのときに入金します。</p>';
 }
 offerPage(m.name,body);
 if($('offerTrial'))offerPaint(q,'offerTrial',true,q.kind==='cm'&&q.worked&&q.outcome!=='left');
}
function offerAction(id){
 if(!popup.open||!ownerRoom(s)||s.intro||s.relocation||s.quiz||s.thrill||blocked&&!trial)return;
 if(id==='offer-menu')return offerMenu();
 if(menu!=='offer'||!Array.from(popup.querySelectorAll('button[data-act]')).some(el=>el.dataset.act===id&&!el.disabled))return;
 const [,cmd,arg]=id.split('-'),n=Number(arg);
 const done=()=>s.offer?.current?offerCurrent():offerMenu();
 function update(fn,after=done){if(financeCommit(fn))after()}
 if(cmd==='current')return offerCurrent();
 if(cmd==='history')return offerCurrent(n);
 if(cmd==='draft')return socialEditor(s.offer.current.pr);
 if(cmd==='store')return update(v=>{const q=offerById(v,n);q.stored=!q.stored;return true},()=>offerCurrent(n));
 if(cmd==='start'){
  const why=housingBlock(s);
  if(why)return workPage('ひと区切りついたら','<p>'+esc(why.replace('「住まい」','「仕事」'))+'</p>');
  return update(v=>offerLastChance(v)&&workBegin(v,true)&&offerFinish(v,'missed'),close);
 }
 const held=s.offer?.current?.hold;
 if(['decline','missed','reserve'].includes(cmd)&&held>s.day&&held!==n&&s.work&&workBooking(s.work,held)){
  return update(v=>offerSchedule(v,cmd,n),()=>offerPage('予定していた有休',
   '<p>'+workShortDate(s,held)+'の打ち合わせはなくなりました。</p><p>この日の休みはどうしますか？</p>'+
   offerBtn(s.offer?.current?'current':'menu','そのまま休む','mint')+
   btn('work-cancel-'+held,'取り消して１日戻す')+
   btn('work-plan-'+held,'休む日を変える','link')));
 }
 if(['toggle','dates','reserve','accept','missed','decline'].includes(cmd))return update(v=>offerSchedule(v,cmd,n));
 if(cmd==='window'||cmd==='mat')return update(v=>offerTry(v,offerProduct(v.offer.current)?'place':'prepare',cmd));
 if(cmd==='interview')return update(v=>offerTry(v,'interview',arg));
 if(['watch','report','film','finish'].includes(cmd))return update(v=>offerTry(v,cmd,n));
 if(cmd==='approve')return update(offerApprove);
 if(cmd==='stop')return update(offerStop);
 if(cmd==='pr'){
  let draft;
  update(v=>!!(draft=offerDraft(v,n)),()=>socialEditor(draft));
 }
}
