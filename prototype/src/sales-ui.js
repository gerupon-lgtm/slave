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
 if(j.warning)return '今期はまだ担当０件。全件自動対応のままだと査定はＤです。';
 if(j.client)return j.client+'から、先日のチラシについてご相談です。';
 if(j.reorder)return j.reorder+'から、前回のお礼と新しいご注文です。';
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
 const after=careerTally([...c.jobs,{kind:j.id,points:-1,delegated:true}]);
 const planned=j.status==='planned';
 display('work','<section class="work phoneBody workExit" data-phone-back="phoneClose">'+heading('勤務を終える前に')+'<div class="workTop">'+workBadge()+'<div><b>'+salesTitle(s,j)+'</b>'+
  '<span>'+(planned?workAt(j.at)+'ごろ':'届いています')+'</span></div></div>'+
  '<p>自分で担当すると最大＋'+careerPoints[j.id]+'点</p>'+
  workButton('assignment',planned?workAt(j.at)+'の依頼へ':'依頼を開く','sun')+
  (warn?'<p class="workHint">今期の担当はまだ０件。全件自動対応で査定Ｄになります。</p>':
   '<small>自動対応なら今期 '+salesPoints(c.score)+'点 → '+salesPoints(after.score)+'点</small>')+
  workButton('delegate','自動対応して終業　−１点')+btn('back','勤務を続ける','link')+'</section>');
}
function salesAction(op,n){
 if(op==='honors')return salesCertificate(n);
 if(op==='reviews')return salesReviews();
 if(op==='criteria')return salesCriteria();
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
 if(checkOtherScreen())return showSaveConflict();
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
  caseId:j.caseId,client:j.client,reorder:j.reorder,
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
   unlockSongs(salesTrack(j.id));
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
   flash('今期 '+salesPoints(c.score)+'点　'+(delegated?'自動対応 −１点':salesDeadline(c,workInfo(s))),3);
   syncMusic();
  }
 });
}
function salesPoints(n){return n>0?'＋'+n:n<0?'−'+(-n):'０'}
function salesDeadline(c,w){
 if(c.untilReview!==1||!w.duty)return '査定まであと '+c.untilReview+' 勤務日';
 return w.phase==='done'?'今夜の査定で確定':'本日が査定の締め日';
}
// Count a known outstanding assignment once, without recording a result for it.
// On the closing day its maximum is the final denominator for award targets.
function salesProgress(c,w){
 const job=w.sales?.job;
 const pending=job&&job.status!=='done'&&w.phase!=='done'&&w.duty?careerPoints[job.id]:0;
 const last=c.untilReview===1&&w.duty;
 const a=careerAchievement(c.jobs,pending?job.id:undefined);
 // Pending work contributes to the maximum, never to handled assignments.
 return {...a,pending,last,grade:careerGrade(a.score,a.max,c.handled)};
}
function salesGoal(c,w,a=salesProgress(c,w)){
 if(a.last){
  if(w.phase==='done'||w.sales?.job?.status==='done'||w.engaged&&!a.pending){
   return c.history.length&&c.score>careerBest(c.history)?'自己最高記録を更新！':'今期の依頼はすべて終了';
  }
  if(!a.pending)return '今夜の査定で確定';
  const {A,S}=careerTargets(a.max,c.handled+1);
  if(a.grade!=='S'&&c.score+a.pending>=S)return '最後の依頼でＳのチャンス！';
  if(!['S','A'].includes(a.grade)&&c.score+a.pending>=A)return '最後の依頼でＡのチャンス！';
  return '今期最後の依頼　最大＋'+a.pending+'点';
 }
 if(c.handled<2)return (c.handled?'あと１件':'２件')+'担当で達成率も査定に';
 const {A,S}=careerTargets(a.max,c.handled);
 if(c.score<S)return (c.score<A?'Ａまであと'+(A-c.score)+'点　':'')+'Ｓまであと'+(S-c.score)+'点';
 return 'Ｓ査定の基準に到達';
}
function salesCriteria(){
 const c=careerInfo(s),a=salesProgress(c,workInfo(s));
 const remaining=c.handled>=2&&a.grade!=='S'?'<small class="salesToS">Ｓまで　８点へあと'+(8-c.score)+'点／75％へあと'+(a.excellent-c.score)+'点</small>':'';
 workPage('査定のしくみ','<div class="workTop">'+workBadge()+
  '<div><b>10勤務日ごとに査定</b><span>２件以上を自分で担当すると<br>達成率でもＡ・Ｓを狙えます。</span></div></div>'+remaining+
  '<div class="salesRules"><b>Ｓ　８点 または 達成率75％以上</b><b>Ａ　５点 または 達成率50％以上</b>'+
  '<small>Ｂ　０～４点　 Ｃ　−１～−３点<br>Ｄ　−４点以下</small></div>'+
  '<p>点数と達成率の高いほうで判定。<br>達成率 ＝ 今期の点数 ÷ 全依頼の満点</p>'+
  '<small>自動対応も満点に含み、１件につき−１点。依頼が増えると必要な点数も変わります。</small>'+
  '<p>Ａ以上で、私用による昇進の遅れを１日取り戻せます。遅刻は対象外です。</p>',false,'reviews',salesCriteria);
}
function salesRate(a){
 if(!a.max)return '';
 const goals=[];
 for(const [limit,label] of [[a.excellent,'優秀賞'],[a.special,'特別賞']]){
  const need=limit-a.score;
  if(need<=0){
   goals.length=0;
   goals.push(label+'圏内');
  }else if(need<=a.pending)goals.push(label+'まであと'+need+'点');
 }
 const caption=!a.last?'優秀賞 75％　特別賞 90％':goals.join('　');
 return '<div class="salesRate"><div><b>'+(a.last?'':'暫定')+'達成率 '+Math.max(0,a.percent)+'％</b><span>'+
  '今期 '+a.score+' / '+a.max+'点</span></div>'+
  '<progress value="'+Math.max(0,a.score)+'" max="'+a.max+'" aria-label="業績達成率"></progress>'+
  (caption?'<small>'+caption+'</small>':'')+'</div>';
}
function salesReviews(){
 const c=careerInfo(s),w=workInfo(s);
 const duty=c.dutyLeft?'<p class="workHint">営業所の責任者　あと'+c.dutyLeft+'勤務日<br>'+
   (c.report?'今日は本社報告で自由時間 −60分':'週２日は本社報告で自由時間 −60分')+'</p>':'';
 const held=c.personal+c.late+c.unknown;
 const finalDay=c.untilReview===1&&w.duty;
 const a=salesProgress(c,w),target=salesGoal(c,w,a);
 const basis=!a.last&&c.handled>=2?'今の依頼数なら':'今期 '+salesPoints(c.score)+'点';
 const goal=!w.nextRank||!c.personal?'':careerAdjust[a.grade]>0?'査定で延期を１日解消予定':finalDay?'':
  !c.handled&&c.count>=4?'全件自動対応でＤ　次は挑戦しよう':'Ａ以上で延期を１日解消';
 const progress=w.nextRank?'<p>'+workRankLabel(w)+
  (held?'<small>延期　私用 '+c.personal+'日・遅刻 '+c.late+'日'+(c.unknown?'・以前の記録 '+c.unknown+'日':'')+'</small>':'')+'</p>':'';
 const showGifts=Object.values(careerCollection(s)).some(Boolean);
 const history=c.history.slice(-3).reverse().map((h,i)=>workButton('period-'+(c.history.length-1-i),
  '<span>'+h.service+'勤務日目</span><span>'+h.grade+'　'+salesPoints(h.score)+'点</span>'+
  (h.recovered?'　延期解消':'')+(careerHonors(c.history,c.history.length-1-i)?'　表彰':'')+' ›')).join('');
 workPage('営業部の業績',workButton('history','給与・勤務記録へ ›')+'<div class="workTop salesSummary">'+workBadge()+'<div>'+
  (goal?'<b class="recoveryGoal">'+goal+'</b>':'')+
  '<span>'+salesDeadline(c,w)+'</span><span>'+basis+'　仮評価 '+a.grade+'</span><small>'+target+'</small></div></div>'+salesRate(a)+duty+
  '<div class="reviewActions">'+workButton('period-'+c.history.length,'内訳　担当 '+c.handled+'／'+(c.count+Number(!!a.pending))+'件','mint')+
  workButton('criteria','査定のしくみ')+'</div>'+
  progress+(w.phase==='done'&&w.bonus?'<p>明朝の賞与 '+w.bonus+'コイン</p>':
   '<p>賞与まで あと'+w.untilBonus+'勤務日<small>目安 '+(w.bonus||c.bonusEstimate)+'コイン　確定済みの査定を反映</small></p>')+
  (history?'<h3>前回までの査定</h3><div class="salesHistory">'+history+'</div>':'')+
  (showGifts?workButton('gifts','記念品を飾る　›','mint'):''),false,'menu',salesReviews);
}
function salesPeriod(n){
 const c=careerInfo(s),h=c.history[n],jobs=h?.jobs||c.jobs;
 const title=h?h.service+'勤務日目の査定':'今期の内訳';
 const honors=h&&careerHonors(c.history,n);
 const a=h?careerAchievement(jobs):salesProgress(c,workInfo(s));
 const detail=jobs.map(j=>'<p class="salesDetail">'+j.day+'日目　'+salesTitles[j.kind]+'　'+
  (j.delegated?'自動対応 ':'')+salesPoints(j.points)+'点'+'</p>').join('');
 workPage(title,'<div class="workTop salesPeriod">'+workBadge()+'<div><b>'+(h?'査定 ':'仮評価 ')+(h||a).grade+
   '　'+salesPoints((h||c).score)+'点</b><span>'+(h?'賞与 '+salesPoints(h.adjust)+' コイン'+(h.recovered?'　延期１日解消':''):
    salesDeadline(c,workInfo(s)))+'</span>'+
   (a.max?'<small>'+(h?'':'暫定')+'達成率 '+Math.max(0,a.percent)+'％　'+a.score+' / '+a.max+'点</small>':'')+'</div></div>'+
   (honors?workButton('honors-'+n,'賞状を見る　'+honors.titles[0]+'　›','mint'):'')+
   (h?'<p>上司「'+careerComment[h.grade]+'」</p>':'')+
   (detail||(!a.pending?'<p>今期の依頼はまだありません。</p>':''))+
   (a.pending?'<p class="salesDetail">未対応　'+salesTitles[s.work.sales.job.id]+'　最大＋'+a.pending+'点</p>':'')+
   (h?'':'<small>部分正解 ＋１点、成果なしの時間切れ・自動対応 −１点。'+(c.handled?'':'<br>４件以上すべて自動対応ならＤです。')+'</small>')+
   '<small class="reviewGuide">'+(h&&h.awardVersion!==3?'当時の査定は点数のみ。Ａ５点、Ｓ８点から。':
    'Ａ５点・Ｓ８点から。自分で２件以上担当すると、達成率50％でＡ、75％でＳも対象。')+'</small>'+
   row(n>0?workButton('period-'+(n-1),'前の期'):'',h?workButton('period-'+(n+1),'次の期'):''),
   false,'reviews',()=>salesPeriod(n));
}
// The souvenir belongs to the certificate, so opening it is always read-only.
function salesSouvenir(gift){
 const designs={
  mug:'<path fill="#352941" d="M6 8h24v3h6v13h-6v5H8v-2H6z"/><path fill="#68bdc3" d="M8 10h20v17H10v-2H8zm22 3h4v9h-4z"/><path fill="#fff6de" d="M8 10h20v3H8zm2 4h3v10h-3zm20 1h2v5h-2z"/><path fill="#145858" d="M16 19h10v3H16z"/>',
  pen:'<path fill="#322845" d="M1 13h38v12H1z"/><path fill="#856054" d="M3 15h34v8H3z"/><path fill="#292945" d="M9 17h26v4H9z"/><path fill="#ffcf67" d="M5 19l5-2v4zm18-2h2v4h-2zm4 0h7v2h-7z"/>',
  shield:'<path fill="#492e39" d="M4 2h32v28H4z"/><path fill="#ac413f" d="M6 4h28v24H6z"/><path fill="#ffdc75" d="M10 6h20v11h-2v3h-3v2h-3v2h-4v-2h-3v-2h-3v-3h-2z"/><path fill="#176c62" d="M13 8h14v8h-2v2h-3v2h-4v-2h-3v-2h-2z"/><path fill="#ffd964" d="M20 8l1.5 3h3l-2.5 2 .8 3L20 14.5 17.2 16l.8-3-2.5-2h3z"/>'
 };
 return '<svg aria-hidden="true" width="60" height="48" viewBox="0 0 40 32" shape-rendering="crispEdges">'+designs[gift]+'</svg>';
}
function salesCertificate(n){
 const {history}=careerInfo(s),h=history[n],a=careerHonors(history,n);
 if(!a)return salesReviews();
 const [main,...other]=a.titles;
 const result=h.jobs.filter(j=>!j.delegated).length+'件担当　'+h.score+' / '+a.achievement.max+'点　'+Math.max(0,a.achievement.percent)+'％';
 workPage('営業部の表彰','<div class="salesCeremony"><div aria-hidden="true" class="salesPeek">'+workBadge()+'</div>'+
  '<article class="workLetter salesCertificate">'+
  '<small>'+h.service+'勤務日目　査定 '+h.grade+'</small><h3>表 彰 状</h3>'+
  '<strong>'+main+'</strong>'+(other.length?'<small>'+other.map(t=>'<span>'+t+'</span>').join(' ・ ')+'</small>':'')+
  (a.previousTitle?'<small>旧基準の受賞　'+a.previousTitle+'</small>':'')+
  '<p>'+result+'</p>上司　'+workSeal()+'</article></div>'+
  '<div class="salesGift">'+salesSouvenir(a.gift)+'<div><small>記念品</small><b>'+a.souvenir+'</b></div></div>'+
  '<p class="salesPraise">上司「'+a.message+'」</p>'+
  workButton('gifts-'+n,'記念品を飾る　›','mint'),false,'period-'+n,()=>salesCertificate(n));
}

function salesGifts(period){
 const count=careerCollection(s);
 const fromAward=Number.isInteger(period)&&period>=0&&period<careerInfo(s).history.length;
 const back=fromAward?'honors-'+period:'reviews';
 const cards=Object.keys(count).filter(g=>count[g]).map(gift=>{
  function place(where,label){
   const here=careerDisplay(s,where)===gift;
   const moving=!here&&count[gift]===1&&careerDisplay(s,where==='home'?'office':'home')===gift;
   const action='placeGift-'+where+'-'+gift+(fromAward?'-'+period:'');
   return workButton(action,label+(here?'から外す':moving?'に移す':'に飾る'));
  }
  const desks=[careerDisplay(s,'home')===gift?'自宅':'',careerDisplay(s,'office')===gift?'会社':''].filter(Boolean);
  const status=desks.length?desks.join('と')+'に飾っています':'保管中';
  return '<div class="giftChoice"><div>'+salesSouvenir(gift)+'<div><b>'+careerSouvenirs[gift]+'</b>'+
   '<small class="'+(desks.length?'displayed':'')+'">'+status+'</small></div><span>×'+count[gift]+'</span></div>'+
   row(place('home','自宅'),place('office','会社'))+'</div>';
 }).join('');
 if(!cards)return salesReviews();
 workPage('記念品を飾る','<p class="giftGuide">自宅と会社の机に１つずつ飾れます。<br>入れ替えた品はここに残ります。</p>'+cards,
  false,back,()=>salesGifts(period));
}
