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
 display('work','<section class="work phoneBody">'+heading('勤務を終える前に')+'<div class="workTop">'+workBadge()+'<div><b>'+salesTitle(s,j)+'</b>'+
  '<span>今日の依頼　あと１件</span></div></div>'+
  '<p>勤務を終えると下僕が対応します。<br>この依頼の貢献点は０点です。</p>'+
  (warn?'<p class="workHint">今期の担当はまだ０件。全件お任せで査定Ｄ（−４点）になります。</p>':
   '<small>今期４件以上で全件お任せなら査定Ｄです。</small>')+
  workButton('assignment',j.status==='offered'?'依頼を開く':'依頼の時間まで進める','mint')+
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
  cameo:j.cameo,special:j.special,saved:j.saved,speed:p.speed,
  sound:settings.sound,bgm:settings.bgm!==false,effects:settings.effects!==false,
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
   try{localStorage.setItem(config,JSON.stringify(settings))}catch{}
  },
  onResult(result){settle(result)},
  onClose(){
   const delegated=j.status==='offered';
   if(delegated&&!settle(null))return;
   releaseSales();draw(s);hud();
   const c=careerInfo(s);
   flash(delegated?'下僕が対応しました。':'今期の貢献点　'+salesPoints(c.score)+'点　査定まであと'+c.untilReview+'勤務日',3);
   syncMusic();
  }
 });
}
function salesPoints(n){return n>0?'＋'+n:n<0?'−'+(-n):'０'}
function salesReviews(){
 const c=careerInfo(s),w=workInfo(s);
 const duty=c.dutyLeft?'<p class="workHint">営業所の責任者　あと'+c.dutyLeft+'勤務日<br>'+
   (c.report?'今日は本社報告で自由時間 −60分':'週２日は本社報告で自由時間 −60分')+'</p>':'';
 const held=c.personal+c.late+c.unknown;
 const progress=w.nextRank?'<p>'+w.nextRank+'まで あと'+w.untilRank+'勤務日'+
  (held?'<br><small>延期　私用 '+c.personal+'日・遅刻 '+c.late+'日'+(c.unknown?'・以前の記録 '+c.unknown+'日':'')+'</small>':'')+
  (c.personal?'<br><small>'+(c.score>=5?'このままなら延期を１日解消':!c.handled&&c.count>=4?'１件担当すると全件お任せを回避':'延期を１日取り戻すまで あと'+(5-c.score)+'点')+'</small>':'')+'</p>':'';
 const history=c.history.slice(-3).reverse().map((h,i)=>workButton('period-'+(c.history.length-1-i),
  h.service+'勤務日目　'+h.grade+'　'+salesPoints(h.score)+'点'+(h.recovered?'　延期解消':'')+'　›')).join('');
 workPage('営業部の業績','<div class="workTop">'+workBadge()+'<div><b>今期 '+salesPoints(c.score)+'点　仮評価 '+c.grade+'</b>'+
  '<span>'+(c.history.length?'':'初めての')+'査定まであと '+c.untilReview+' 勤務日</span></div></div>'+duty+
  workButton('period-'+c.history.length,'担当 '+c.handled+'件 ／ 依頼 '+c.count+'件　内訳 ›','mint')+
  progress+'<p>賞与まで あと'+w.untilBonus+'勤務日<br><small>目安 '+(w.bonus||c.bonusEstimate)+' コイン　確定済みの査定を反映</small></p>'+
  '<small>Ｓは８点以上、Ａは５点以上。どちらも私用による延期を１日取り戻せます。遅刻は対象外です。</small>'+
  (history?'<h3>前回までの査定</h3>'+history:''));
}
function salesPeriod(n){
 const c=careerInfo(s),h=c.history[n],jobs=h?.jobs||c.jobs;
 const title=h?h.service+'勤務日目の査定':'今期の内訳';
 const detail=jobs.map(j=>'<p>'+j.day+'日目　'+salesTitles[j.kind]+'　'+
  (j.delegated?'お任せ':salesPoints(j.points)+'点')+'</p>').join('');
 workPage(title,'<div class="workTop">'+workBadge()+'<div><b>'+(h?'査定 ':'仮評価 ')+(h||c).grade+
   '　'+salesPoints((h||c).score)+'点</b><span>'+(h?'賞与 '+salesPoints(h.adjust)+' コイン'+(h.recovered?'　延期１日解消':''):
    'あと '+c.untilReview+' 勤務日で査定')+'</span></div></div>'+
   (h?'<p>上司「'+careerComment[h.grade]+'」</p>':'')+
   (detail||'<p>今期の依頼はまだありません。</p>')+
   '<small>４件以上の依頼をすべて任せると合計 −４点。１件でも担当すれば担当分の合計です。</small>'+
   row(n>0?workButton('period-'+(n-1),'前の期'):'',h?workButton('period-'+(n+1),'次の期'):'')+
   workButton('reviews','業績に戻る','mint'));
}
