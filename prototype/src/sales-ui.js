// The foreground work session owns the clock until it publishes a single result.
let salesPlaying=false;
function salesTitle(v,j){
 return careerManaging(v.work)&&managerTitles[j.id]||salesTitles[j.id];
}
function salesAvailable(v){
 const w=v.work,j=w?.sales?.job;
 if(j?.status!=='offered'||w.desk.watching||workLunch(v))return null;
 return j;
}
function salesMessage(v,j){
 if(j.warning)return '今期はまだ担当０件。全件お任せのままだと査定はＤです。';
 if(j.follow)return '前回の注文 '+v.work.sales.chain.qty+'枚の続きです。';
 return (careerManaging(v.work)?'営業所':'営業部')+'から「'+salesTitle(v,j)+'」の依頼が届きました。';
}
function salesFrame(v){
 const now=workClock(v),d=v.work.desk,j=salesPlan(v);
 if(!j||j.status==='done')return false;
 if(j.status==='active'){openSales();return true}
 const morning=j.at<720,latest=morning?690:1049;
 if(now>latest){
  // An unseen request may wait until the afternoon. Never mark it as
  // delegated merely because another activity covered its time slot.
  if(j.status==='offered'){salesResolve(v);save()}
  else if(morning)j.at=810;
  else v.work.sales.job=null;
  return false;
 }
 if(d.watching||!d.office&&hasPackage(v,'bell'))return false;
 if(now>=j.at&&salesOffer(v)){
  sound(785);flash(salesMessage(v,j),3.2);save();
 }
 return false;
}
function salesShortcut(j){
 const c=careerInfo(s),warn=!c.handled&&c.count>=3;
 const after=careerTally([...c.jobs,{points:-1,delegated:true}]);
 const planned=j.status==='planned';
 display('work','<section class="work phoneBody">'+heading(planned?'次の依頼':'勤務を終える前に')+'<div class="workTop">'+workBadge()+'<div><b>'+salesTitle(s,j)+'</b>'+
  '<span>'+(planned?workAt(j.at)+'ごろ':'届いています')+'</span></div></div>'+
  '<p>自分で担当　最大＋'+careerPoints[j.id]+'点<br>下僕に任せる　−１点</p>'+
  (warn?'<p class="workHint">今期の担当はまだ０件。全件お任せで査定Ｄになります。</p>':
   '<small>任せると今期 '+salesPoints(c.score)+'点 → '+salesPoints(after.score)+'点</small>')+
  workButton('assignment',planned?'依頼の時間まで進める':'依頼を開く','mint')+
  workButton('delegate','下僕に任せて終業')+btn('back','勤務を続ける','link')+'</section>');
}
function salesAction(op,n){
 if(op==='reviews')return salesReviews();
 if(op==='period')return salesPeriod(n);
 if(op==='delegate')return workDeskAction('delegate');
 const j=salesPlan(s);
 if(!j||j.status==='done')return workReturnToBoard();
 if(j.status==='planned'||s.work.desk.watching){
  if(!financeCommit(v=>{
   const d=v.work.desk;
   d.watching=false;
   const at=workClock(v),end=Math.max(at,j.at);
   const idle=Math.max(0,Math.min(780,end)-Math.max(at,720));
   if(idle)workClearTimer(d);
   else workTimer(v,Math.max(0,end*60-workSeconds(v)));
   workAdvance(v,end);
   if(j.status==='planned')salesOffer(v);
   return !workLunch(v);
  }))return;
 }
 openSales();
}
function releaseSales(){
 if(!salesPlaying)return;
 SalesGames.close();salesPlaying=false;last=0;lastPanel='';until=0;
 const board=document.querySelector('main');
 if(board)board.inert=false;
}
function openSales(){
 const w=s.work,p=w?.sales,j=p?.job;
 if(salesPlaying||!(j?.status==='active'||salesAvailable(s)))return;
 close();dismissResume();keys.clear();pendingTap=null;music.stop();stopBuzz();
 salesPlaying=true;
 const board=document.querySelector('main');
 if(board)board.inert=true;
 function settle(result){
  if(financeCommit(v=>salesResolve(v,result)))return true;
  releaseSales();return false;
 }
 SalesGames.open({
  id:j.id,name:s.name,seed:j.seed,home:!w.desk.office,day:s.day,start:j.start||workClock(s),
  manager:careerManaging(w),order:j.follow?p.chain:null,warning:!!j.warning,
  trial:!!trial,level:j.level??0,legacy:j.level===undefined&&j.status==='active',
  // Keep the same helper on a resumed seed. A friendly cat offers a hint more often.
  helper:(j.seed%100)<10+40*(s.contact?.trust??0),record:p.practice?.[j.id],
  cameo:j.cameo,special:j.special,saved:j.saved,speed:p.speed,
  sound:settings.sound,bgm:settings.bgm!==false,effects:settings.effects!==false,
  onBack(){
   if(j.status!=='offered')return;
   releaseSales();draw(s);hud();syncMusic();
  },
  onError(){
   releaseSales();draw(s);hud();syncMusic();
   const active=j.status==='active';
   display('work',heading('仕事を開けませんでした')+
    '<p>依頼は残っています。もう一度お試しください。</p>'+
    (active?btn('back','再開を試す','mint')+(trial?btn('exit','試遊を終了'):btn('saveTitle','タイトルに戻る')):
     btn('back','勤務に戻る','mint')));
  },
  onStart(){
   if(j.status!=='active'&&!salesBegin(s))return;
   unlockSongs(['sales','call','order','meet','cost','demo','pitch'].includes(j.id)?'sales':'proof');
   save();
  },
  onProgress(data){
   if(s.work.sales.job!==j||j.status!=='active')return;
   j.saved=data;save();
  },
  onSound(on){
   settings.sound=!!on;updateSoundSwitch();
   try{gameStorage().setItem(config,JSON.stringify(settings))}catch{}
  },
  onResult(result){settle(result)},
  onClose(){
   const delegated=j.status==='offered';
   if(delegated&&!settle(null))return;
   releaseSales();draw(s);hud();
   const c=careerInfo(s);
   flash(delegated?'下僕が対応しました。貢献点 −１点。':'今期の貢献点　'+salesPoints(c.score)+'点　査定まであと'+c.untilReview+'勤務日',3);
   syncMusic();
  }
 });
}
function salesPoints(n){return n>0?'＋'+n:n<0?'−'+(-n):'０'}
function salesGoal(c,closing){
 if(c.score<8)return (c.score<5?'Ａまであと'+(5-c.score)+'点　':'')+'Ｓまであと'+(8-c.score)+'点';
 if(!c.history.length)return closing?'Ｓに到達':'Ｓに到達　初の記録を伸ばそう';
 const best=c.history.reduce((n,h)=>Math.max(n,h.score),0);
 if(c.score>best)return closing?'Ｓに到達　自己最高を更新':'Ｓに到達　自己最高更新中';
 return 'Ｓに到達　'+(closing?'自己最高 '+best+'点':'自己最高更新まで'+(best+1-c.score)+'点');
}
function salesReviews(){
 const c=careerInfo(s),w=workInfo(s);
 const duty=c.dutyLeft?'<p class="workHint">営業所の責任者　あと'+c.dutyLeft+'勤務日<br>'+
   (c.report?'今日は本社報告で自由時間 −60分':'週２日は本社報告で自由時間 −60分')+'</p>':'';
 const held=c.personal+c.late+c.unknown;
 const goal=!w.nextRank||!c.personal?'':c.score>=5?'査定で延期を１日解消予定':
  !c.handled&&c.count>=4?'全件お任せでＤ　次の依頼に挑戦しよう':'あと'+(5-c.score)+'点で延期を１日解消';
 const progress=w.nextRank?'<p>'+workRankLabel(w)+
  (held?'<small>延期　私用 '+c.personal+'日・遅刻 '+c.late+'日'+(c.unknown?'・以前の記録 '+c.unknown+'日':'')+'</small>':'')+'</p>':'';
 const closing=w.phase==='done'&&w.closing.review;
 const target=salesGoal(c,closing);
 const history=c.history.slice(-3).reverse().map((h,i)=>workButton('period-'+(c.history.length-1-i),
  h.service+'勤務日目　'+h.grade+'　'+salesPoints(h.score)+'点'+(h.recovered?'　延期解消':'')+'　›')).join('');
 workPage('営業部の業績','<div class="workTop">'+workBadge()+'<div>'+
  (goal?'<b class="recoveryGoal">'+goal+'</b>':'')+
  '<span>'+(closing?'今夜の査定で確定':'査定まであと '+c.untilReview+' 勤務日')+'</span><span>今期 '+salesPoints(c.score)+'点　仮評価 '+c.grade+'</span><small>'+target+'</small></div></div>'+duty+
  workButton('period-'+c.history.length,'担当 '+c.handled+'件 ／ 依頼 '+c.count+'件　内訳 ›','mint')+
  progress+(w.phase==='done'&&w.bonus?'<p>明朝の賞与 '+w.bonus+'コイン</p>':
   '<p>賞与まで あと'+w.untilBonus+'勤務日<small>目安 '+(w.bonus||c.bonusEstimate)+' コイン　確定済みの査定を反映</small></p>')+
  (history?'<h3>前回までの査定</h3>'+history:''));
}
function salesPeriod(n){
 const c=careerInfo(s),h=c.history[n],jobs=h?.jobs||c.jobs;
 const title=h?h.service+'勤務日目の査定':'今期の内訳';
 const detail=jobs.map(j=>'<p>'+j.day+'日目　'+salesTitles[j.kind]+'　'+
  (j.delegated?'お任せ ':'')+salesPoints(j.points)+'点'+'</p>').join('');
 workPage(title,'<div class="workTop">'+workBadge()+'<div><b>'+(h?'査定 ':'仮評価 ')+(h||c).grade+
   '　'+salesPoints((h||c).score)+'点</b><span>'+(h?'賞与 '+salesPoints(h.adjust)+' コイン'+(h.recovered?'　延期１日解消':''):
    s.work?.phase==='done'&&workInfo(s).closing.review?'今夜の査定で確定':'あと '+c.untilReview+' 勤務日で査定')+'</span></div></div>'+
   (h?'<p>上司「'+careerComment[h.grade]+'」</p>':'')+
   (detail||'<p>今期の依頼はまだありません。</p>')+
   (h?'':'<small>部分正解 ＋１点、成果なしの時間切れ・お任せ −１点。'+(c.handled?'':'<br>４件以上すべてお任せならＤです。')+'</small>')+
   '<small class="reviewGuide">Ａは５点から、Ｓは８点から。<br>Ａ以上で私用の延期を１日解消。<br>遅刻は対象外です。</small>'+
   row(n>0?workButton('period-'+(n-1),'前の期'):'',h?workButton('period-'+(n+1),'次の期'):''),
   false,'reviews');
}
