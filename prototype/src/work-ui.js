// Work uses the same paused game dialog and durable transaction as the household.
function workTime(n){
 return (n>=60?Math.floor(n/60)+'時間':'')+(n%60||!n?n%60+'分':'');
}
function workButton(action,label,style=''){
 return btn('work-'+action,label,style);
}
function workPage(title,body,home=false,back='menu',route){
 const parent=home?'phone':'work-'+back;
 const phone=typeof phoneSheet!=='undefined'&&phoneSheet;
 const label=back==='do-study'?'勉強に戻る':back==='tests'?'資格一覧へ':back==='reviews'?'業績に戻る':back.startsWith('honors-')?'賞状に戻る':back.startsWith('period-')?'査定に戻る':(back.startsWith('dates-')||back.startsWith('week-'))?'勤務予定に戻る':'仕事のトップへ';
 const direct=!home&&(!phone||back!=='menu'||phone.menu!=='work')?workButton(back,label,'link'):'';
 const links=phone?(direct&&!back.startsWith("honors-")?row(direct):direct):row(direct,btn('back','スマホを閉じる','link'));
 display('work','<section class="work phoneBody" data-phone-back="'+parent+'">'+heading(title)+body+links+'</section>',home?workMenu:route);
}
function workBadge(){
 const c=coatFor(s.coatId);
 return '<svg viewBox="0 0 41 30" aria-hidden="true" class="workBadge" shape-rendering="crispEdges">'+
  '<path fill="#17152e" d="M4 25h35v4H4zM12 1h3v2h2v2h9V3h2V1h3v9h2v10h-3v4H12v-3H9V10h3z"/>'+
  '<path fill="'+c.cardFur+'" d="M13 3h2v2h2v2h9V5h2V3h2v9h2v7h-3v2H13v-2h-3v-7h3z"/>'+
  '<path fill="'+c.cardEar+'" d="M14 5h1v2h1v2h-2zM28 5h1v4h-2V7h1z"/>'+
  '<path fill="'+c.cardStripe+'" d="M18 7h2v3h-2zM22 7h2v3h-2zM10 14h3v2h-3zM29 14h3v2h-3z"/>'+
  '<path fill="'+c.cardMuzzle+'" d="M17 16h8v4h-8z"/>'+
  '<path fill="#241a32" d="M15 12h2v4h-2zM25 12h2v4h-2zM20 16h2v2h-2z"/>'+
  '<path stroke="#ffde93" fill="none" stroke-width="2" d="M3 19h17v7H3zM20 25h13"/>'+
  '<path fill="#7468a1" d="M4 20h15v6H4z"/><path fill="#ffeabd" d="M10 22h3v2h-3z"/>'+
  '<path fill="#82ddc8" d="M34 5h2v2h2v2h-2v2h-2V9h-2V7h2z"/></svg>';
}
// Isolated event previews can still lack an adoption date. Use today as
// their current day without starting or settling the household calendar.
function workDisplayDate(v,day){
 if(typeof gameDate!=='function')return '';
 return v.gameStart?gameDate(v,day):socialDatePlus(gameDate(v),day-v.day);
}
function workWeekBar(w,offset=0,selected=s.day,from=0){
 return '<ol class="workWeek" aria-label="今日から７日間の予定">'+workWeek.map((_,i)=>{
  const day=s.day+offset+i,date=workDisplayDate(s,day);
  const place=day!==s.day?workFuture(s,day,w):w.place;
  const holiday=place==='休日'&&(day!==s.day?workDay(s,day).holiday:w.holiday);
  const text=holiday?'祝日':place==='退職中'?'退職':place;
  const label=day===s.day?'今日':date?Number(date.slice(-2))+'日':day;
  const weekday=date?'日月火水木金土'[new Date(date+'T00:00:00Z').getUTCDay()]:'';
  return '<li'+(day===s.day?' aria-current="date"':'')+(holiday?' class="holiday"':'')+
   ' aria-label="'+workShortDate(s,day)+' '+place+(holiday?' '+esc(holiday):'')+'">'+
   '<button type="button" aria-pressed="'+(day===selected)+'" data-act="work-week-'+day+'-'+from+'"><small>'+label+'</small>'+(weekday?'<span>'+weekday+'</span>':'')+text+'</button></li>';
 }).join('')+'</ol>';
}
function workScene(w,v=s){
 const name=v.name;
 if(w.phase==='reply'&&w.gradeIndex&&w.place==='出社'&&v.day%2===0)return [
  '', '後輩「先輩、資料のこの足跡も印刷しますか？」','後輩の見積書を確認。単位が一か所だけ「匹」だった。',
  '課の打ち合わせ。部下の画面に猫がいる。','経営会議で来期の方針を説明した。資料の裏に猫の足跡。'
 ][w.gradeIndex];
 if(w.place==='出社'){
  if(w.phase==='shift')return v.day%3?name+'がバッグから顔を出した。おもちゃで誘い出して出社。上着にはまだ毛が１本。':
   '朝の玄関で'+name+'が大あくび。会社の机に着いたら、今度は自分があくび。';
  if(w.phase==='reply')return v.day%3?'同僚「肩のところ、今日も一緒に出勤ですね」　取ってもらったら反対側にも１本。':
   '書類を片付けて時計を見たら、もう夕方。あのあくびの後、また寝たのかな。';
  return v.nature==='sensitive'?'帰宅すると玄関から小さな足音。少し離れて、'+name+'が後をついてくる。':
   '「ただいま」　'+name+'が玄関にすべり込んできた。'+(v.watch?.shift?'':'朝の布団はしわくちゃだ。');
 }
 if(w.phase==='shift')return [
  '画面の下に、'+name+'の片耳がぴょこり。会議が始まるところだ。',
  '資料を出した空き箱に、'+name+'がそっと前足をかけた。',
  '会議のチャット欄に「っっっ」。キーボードの上に小さな前足がある。',
  '画面に映るのは、膝の上の'+name+'のあご。マイクがゴロゴロを拾っている。',
  '席を立った隙に椅子の真ん中で'+name+'が丸くなった。今日は立ち会議かな。',
  '会議に遅れてきた'+name+'が、一番いい席にすとん。'
 ][w.seen];
 if(w.phase==='reply'){
  if(workCatOnLap(v))return '膝の上から参加。同僚「'+workCatTitle(w,name)+'、映っていますよ！」';
  const sheet=v.company?.week??v.company?.minutes.at(-1);
  if(sheet?.day===v.day){
   if(sheet.kind==='seat')return '空き箱にすとん。同僚「部長専用席、今日も好評ですね」';
   if(sheet.kind==='lap')return '膝に乗って、すぐにすやすや。上司「部長がお休みの間に、次の議題です」';
   if(sheet.kind==='bed')return '寝床に丸くなった姿が画面の端に。同僚「本日は有休ですね」';
  }
  return [
   '', '名前を紹介した。上司「'+name+'さん、次はお顔もぜひ」',
   '同僚「本日から検品主任ですね」',
   '同僚「議事録係長、ご意見ありがとうございます」',
   '上司「係長の声、よく聞こえますね」　返事はゴロゴロ。',
   '同僚「'+name+'部長、今日もご出席ですね！」'
  ][w.seen];
 }
 return 'パソコンを閉じたら、'+name+'が机の下からじゃらしを引きずってきた。';
}
function workReply(reason){
 return {emergency:'「無理せず、お大事に」',cat:'「いいですね。今日はふたりでのんびりどうぞ」',clinic:'「こちらは大丈夫です。気をつけて」',
  personal:'「了解です。ゆっくり休んでください」'}[reason];
}
function workShortDate(v,day){
 const date=workDisplayDate(v,day);
 if(!date)return day+'日目';
 const weekday='日月火水木金土'[new Date(date+'T00:00:00Z').getUTCDay()];
 return date.slice(5).replace('-','/')+'（'+weekday+'）';
}
function workRankLabel(w){
 if(w.holdRank)return '昇進を辞退中';
 return w.promotion&&w.phase==='done'?'明朝、'+w.promotion+'へ':w.nextRank+'まで あと'+w.untilRank+'勤務日';
}
// Passing the 9:00 change deadline does not finish a shift. The room can
// still be waiting for a meal or another activity before workFrame takes over.
function workToday(v,w=workInfo(v)){
 if(!w.duty)return {label:w.place==='休日'&&w.holiday?'祝日　'+w.holiday:w.place};
 if(w.phase==='done')return {label:'勤務終了',hint:'本日の勤務は終了しました。'};
 if(w.phase!=='ready')return {label:w.place+(workLunch(v)?'　昼休み':'　勤務中')};
 const now=workClock(v);
 if(now<540)return {label:w.place+'　9:00 始業'};
 if(now>=1080)return {label:'勤務時間外',hint:'勤務時間外です。'};
 const after=typeof mealInProgress==='function'&&mealInProgress(v)?'猫の食事後に':'用事が済んだら';
 const action=w.place==='出社'&&!w.desk?.office?'出発':'始業';
 return {label:w.place+'　始業待ち',hint:'<b>始業待ち</b><br>'+after+'自動で'+action+'します。'};
}
function workMenu(message=''){
 const w=workInfo(s),before=!!workScheduleChange(s),shift=['shift','reply'].includes(w.phase);
 const employed=!s.fire||s.fire.mode==='on';
 const eating=typeof mealInProgress==='function'&&mealInProgress(s);
 const away=w.place==='出社'&&!w.desk?.office;
 const hint=before&&eating?(away?(workClock(s)<510?'8:30に自動出発。食事中は待ちます。':'食べ終わったら自動で出発します。'):
   '9:00に自動始業。食事中は待ちます。'):
  w.place==='休日'&&w.holiday?esc(w.holiday)+'　基本給は満額です。':'時計とは別に、SNSや勉強、追加勤務に使えます。';
 let body='<div class="workTop">'+workBadge()+'<div><b>'+workShortDate(s,s.day)+'　'+esc(workToday(s,w).label)+'</b>'+
  '<span>今日の自由時間　残り '+w.remaining+'分</span></div></div>'+
  '<small class="workBudget">'+hint+'</small>';
 if(typeof message==='string'&&message)body+='<p class="workHint">'+esc(message)+'</p>';
 const hungry=before&&s.meal==='empty'&&!w.desk?.office;
 if(hungry)body+='<small>'+esc(s.name)+'が空の器をちらり。</small>';
 if(w.promotion||w.grant)body+='<p class="workHint">節目　'+[w.promotion&&w.promotion+'への打診',w.grant&&'明朝 有休＋１日'].filter(Boolean).join(' ・ ')+'</p>';
 if(before){
  // The phone pauses the room. Let the player return directly to the meal.
  const change=workButton('change',w.place==='在宅'?'出社に変更':w.desk?.office?'帰宅して在宅に変更':'在宅に変更');
  const leave=w.leave&&employed?workButton('leave','今日の急な休み'):'';
  const start=eating?btn('back',(s.meal==='eat'?esc(s.name)+'が食事中':'ごはんの途中')+'　部屋に戻る'):workButton('start','始業まで進める','sun');
  body+=leave||eating?row(change,leave)+start:row(change,start);
 }
 else if(shift){
  const plan=w.sales?.job;
  if(workLunch(s))body+=workButton('lunch','13時の業務再開へ','sun');
  else if(plan&&plan.status!=='done'){
   const pending=typeof salesAvailable==='function'&&salesAvailable(s);
   if(pending)body+=workButton('assignment',salesTitle(s,pending),'sun');
   else if(plan.status==='planned'&&!w.desk.watching)body+=workButton('fast',workAt(plan.at)+'の依頼へ','sun');
   body+='<small>未対応で終業すると自動対応（業績 −1点）</small>';
  }
  if(w.phase==='shift'&&w.place==='在宅'&&w.seen===5)
   body+=row(workButton('seat-box','空き箱'),workButton('seat-lap','膝の上'),workButton('seat-bed','寝床'));
  body+=row(w.phase==='shift'?workButton('scene',w.place==='在宅'?'会議で猫を紹介':'職場のひとこま'):'',
   workButton('finish','終業まで進む'));
 }
 else if(w.duty&&w.phase!=='done')body+='<p class="workHint">'+workToday(s,w).hint+'</p>';
 else if(w.automatic)body+='<p>退職前の有休消化中です。</p>';
 else if(w.reason)body+='<p>上司'+workReply(w.reason)+'</p>';
 const notebook=typeof companyLinks==='function'?companyLinks(s,true):'';
 if(!shift){
  if(w.duty&&w.phase==='done'&&!w.job)body+=workButton('after','今夜、追加で働く？');
  if(w.job&&!w.stopped&&w.minutes<workJobs[w.job])body+=workButton('do-'+w.job,'追加勤務の続き');
  const study=workButton('do-study',w.learn?.exam?'勉強・試験':w.remaining<10?'勉強・資格':w.study%60?'勉強の続き':'勉強する');
  const gear=workDesk(s)?'':btn('watch-menu',typeof watchCameras==='function'&&watchCameras(s).length?'見守りカメラ':'機材と見守り');
  if(study||gear)body+='<small class="workBreak">自由時間に</small>'+row(study,gear);
 }
 if(w.place==='出社'&&typeof watchLinks==='function')body+=watchLinks(s);
 if(typeof wallet==='function'&&wallet(s).offer){
  const b=wallet(s),t=b.branch;
  body+=btn('estate-transfer','転勤の相談'+(b.heldOffer===b.offer||t&&t.step!=='intro'?'（保留中）':'')+'　期限なし ›','link');
 }
 if(employed)body+='<small>明日　'+w.tomorrow+'　／　使える有休 '+w.leave+'日</small>'+
  row(workButton('plans','勤務予定・有休'),notebook);
 else {
  body+=notebook;
  if(s.fire.mode==='request'||s.fire.mode==='leave')body+=btn('fire-schedule','退職までの予定　›');
  if(s.fire.mode==='off')body+=btn('fire-return','復職するには　›');
  if(s.fire.mode==='return')body+='<p class="workHint">明日から復職します。</p>';
 }
 const reviews=typeof salesReviews==='function';
 body+=workButton(reviews?'reviews':'history',w.rank+'　業績・給与・勤務記録 ›');
 if(w.deduction)body+='<small class="bill">'+[w.desk.late&&'遅刻',w.desk.caught&&'私用'].filter(Boolean).join('・')+'で給与 −'+w.deduction+'コイン</small>';
 workPage('仕事',body,true);
}
function workHistory(){
 const w=workInfo(s);
 const milestones=new Map();
 function add(days,label){milestones.set(days,[...(milestones.get(days)||[]),label])}
 if(w.nextRank&&!w.holdRank)add(w.promotion&&w.phase==='done'?0:w.untilRank,w.nextRank+'昇進');
 add(w.phase==='done'&&w.bonusDay?0:w.untilBonus,'賞与'+(w.bonus?' '+w.bonus+'コイン':''));
 if(w.grant&&w.phase==='done'||w.leave+w.booked<3)add(w.grant&&w.phase==='done'?0:w.untilLeave,'有休＋１日');
 const schedule=[...milestones].sort(([a],[b])=>a-b).map(([days,items])=>(days?'あと'+days+'勤務日':'明朝')+'　'+items.join('・')).join('<br>');

 workPage('勤務記録',(typeof salesReviews==='function'?workButton('reviews','業績・査定へ ›'):'')+'<div class="workTop">'+workBadge()+'<div><b>'+w.rank+'　勤務実績 '+w.service+'日</b>'+
  '<span>'+(w.retired?'復職時の':'')+'日給 '+(w.retired?gradePay(w,w.gradeIndex):w.base)+'コイン／日</span></div></div>'+'<small>役職給 '+w.rate+'　資格手当 ＋'+certificationPay(w)+'</small>'+
  '<small>'+(w.deduction?'控除後 '+w.salary+'コイン　':'')+'手当 '+w.extra+'コイン　賞与 '+w.bonus+'コイン<br>給与と勤務実績は翌朝に更新</small>'+
  (w.seen?'<p>社内の愛称　'+esc(workCatTitle(w,s.name))+'</p>':'')+
  '<p>有休 '+w.leave+'日<br>'+schedule+'</p>'+
  (typeof careerInfo==='function'&&!w.bonusDay?'<small>賞与の目安 '+careerInfo(s).bonusEstimate+'コイン（未確定分はＢで試算）</small>':'')+
  (w.deduction?'<p>遅刻 '+w.desk.late/60+'分・私用 '+w.desk.caught/60+'分<br>給与 −'+w.deduction+'コイン'+
    (w.nextRank?'　昇進１勤務日延期':'')+'</p>':'')+
  '<small>賞与は20勤務日ごとに査定２回分。<br>役職給 × Ｓ２・Ａ1.5・Ｂ１・Ｃ0.5・Ｄ０<br>有休は10勤務日ごとに１日、予約分を含め３日まで。</small>'+
  (w.nextRank&&!w.retired?workButton(w.holdRank?'rank-resume':'rank-hold',w.holdRank?'昇進を辞退中　希望に戻す':'今の役職を続ける（昇進辞退）'):'')+
  (w.letters.length?workButton('letter-'+(w.letters.length-1),'辞令を見る'):''));
}
function workSeal(){
 return '<span>印<svg viewBox="0 0 40 40" aria-label="肉球印"><circle cx="20" cy="20" r="18" stroke="currentColor" stroke-width="2" fill="none"/>'+
  '<ellipse cx="20" cy="25" rx="9" ry="6"/>'+[9,16,24,31].map(x=>'<ellipse cx="'+x+'" cy="'+(x===9||x===31?17:12)+'" rx="2.7" ry="4"/>').join('')+'</svg></span>';
}
function workLetter(i){
 const w=workInfo(s),letter=w.letters[i];
 if(!letter)return workHistory();
 workPage('辞令','<article class="workLetter"><small>'+letter.day+'日目</small><p>'+workRanks[letter.grade??i+1]+' に任命します</p>'+
  '<p>上司　'+workSeal()+'</p></article>'+
  row(i?workButton('letter-'+(i-1),'前の辞令'):'',i+1<w.letters.length?workButton('letter-'+(i+1),'次の辞令'):'')+
  workButton('history','勤務記録に戻る'));
}
function workLeave(){
 const w=workInfo(s);
 if(!workScheduleChange(s)||!w.leave)return workMenu();
 workPage('今日の急な休み','<p>急病・急な通院のための有休です。企業との打ち合わせには使えません。</p>'+
  '<div class="workScene">有休 '+w.leave+'日 → '+(w.leave-1)+'日<br>自由時間　'+
  workTime(w.remaining)+' → '+workTime(w.remaining+180+(careerInfo(s).report?60:0))+'</div><p>基本給は満額。勤務実績は増えません。</p>'+
  (w.editSpent?'<small>編集に使った '+workTime(w.editSpent)+' は引き継ぎます。</small>':'')+
  workButton('approve-emergency','今日は休む','sun'));
}
function workDates(offset=0,from=0){
 workPlanPage(s.day+offset,from);
}
function workPlanPage(day,from=0,reason='personal'){
 const w=workInfo(s),reserved=workBooking(w,day),held=s.offer?.current?.hold===day&&s.offer.current.phase==='dates';
 const offset=7*Math.floor((day-s.day)/7);
 const place=day===s.day?w.place:workPlan(s,day);
 const go=i=>'dates-'+i+'-'+from;
 const holiday=place==='休日'&&workDay(s,day).holiday;
 let body=workWeekBar(w,offset,day,from)+
  row(offset?workButton(go(offset-7),'‹ 前の７日'):'',workButton(go(offset+7),'次の７日 ›'))+
  '<small>使える有休 '+w.leave+'日　申請済み '+w.booked+'日</small>'+
  '<p><b>'+workShortDate(s,day)+'　'+(holiday?esc(holiday):place)+'</b></p>'+
  (held?'<p class="workHint">11時　打ち合わせを仮押さえ中</p>':'');
 if(day===s.day||place==='休日'||w.retired||w.automatic||from&&reserved){
  if(day===s.day&&!from&&workScheduleChange(s)&&w.leave)body+=workButton('leave','今日の急な休み');
  else if(from)body+='<small>別の勤務日を選んでください。</small>';
 }else if(reserved){
  body+='<small>前日の就寝まで変更できます。</small>'+
   workButton('dates-0-'+day,'別の日に変更する')+workButton('cancel-'+day,'取り消して１日戻す')+
   (held?workButton('inquiry','依頼に戻る','mint'):'');
 }else if(!w.leave&&!from)body+='<p>使える有休がありません。<br>次の付与まであと'+w.untilLeave+'勤務日です。</p>';
 else{
  const post=from?w.leave:w.leave-1;
  if(from)reason=workBooking(w,from)?.reason||'personal';
  body+='<small>'+(from?workShortDate(s,from)+'から変更<br>':'')+'有休 '+w.leave+'日 → '+post+'日　基本給あり<br>勤務実績は増えません。</small>';
  if(!from)body+='<small>理由は任意です。</small>'+row(...['personal','cat','clinic'].map((r,i)=>workButton('plan-'+day+'-0-'+r,['なし','猫と過ごす','通院'][i],reason===r?'mint':'')));
  body+=workButton('book-'+day+'-'+from+'-'+reason,from?'変更を確定':workShortDate(s,day)+'の有休を申請','sun');
 }
 body+='<small>有休の申請は前夜まで。<br>出社・在宅の変更は当日の９時前まで。</small>';
 workPage(from?'変更先の勤務日':'勤務予定・有休の申請',body,false,from?'week-'+from+'-0':'menu',()=>workPlanPage(day,from,reason));
}
function workAt(min){return Math.floor(min/60)+':'+String(min%60).padStart(2,'0')}
function workPlacePage(){
 const p=workScheduleChange(s);
 if(!p)return workMenu();
 const question=p.place==='出社'?'今日は出社しますか？':'今日は在宅勤務にしますか？';
 const timing=p.move>=540?'９時以降は変更できません。':'９時前なら何度でも変更できます。';
 workPage('勤務地の変更','<p>'+question+'</p><div class="workScene">'+
   (p.place==='出社'||s.work?.desk?.office?(p.place==='出社'?'到着':'帰宅')+'予定　'+workAt(p.move)+'<br>':'')+
   '始業予定　'+workAt(p.begin)+(p.late?'<br>'+p.late+'分の遅刻になります。':'')+'</div>'+
   '<small class="workChangeNote">出社も在宅も基本給は同じです。<br>'+timing+'<br>自由時間は共通。出社は見守り、在宅は猫の飛び入りあり。</small>'+
   workButton('switch',p.place+'に変更する','sun')+workButton('menu','変更しない'));
}
function workAfter(){
 const w=workInfo(s);
 if(!w.duty||w.job)return workMenu();
 workPage('今夜、追加で働く？','<p>自由時間　残り '+w.remaining+'分'+'。定時でも基本給は満額です。</p>'+
  workButton('do-home','家で追加１件　60分　翌朝＋1コイン')+workButton('do-overtime','残業２件　120分　翌朝＋2コイン')+btn('back','今日はここまで','sun')+'<small>寝る前なら、あとから追加できます。</small>'+
  '<small>追加勤務はどちらか１種類。<br>進めた分だけ自由時間が減ります。<br>60分ごとに翌朝１コイン。</small>');
}
function workTask(kind,all=false){
 if(kind==='study'&&typeof mealInProgress==='function'&&mealInProgress(s))
  return workPage('勉強','<p>食事が済んだら勉強できます。</p>'+btn('back','部屋に戻る','sun'));
 if(kind==='study')return studyPage(all);
 const w=workInfo(s),limit=workJobs[kind];
 if(!w.duty||w.stopped||w.job&&w.job!==kind)return workMenu();
 const done=w.minutes,left=limit-done;
 if(!left)return workMenu();
 const label={home:'家で追加１件',overtime:'残業２件'}[kind];
 const desk=kind!=='overtime'||w.place==='在宅'||w.phase==='done';
 const text=desk?(done?s.name+'が足元でひと声。少し休もうかな。':'机を空けたら、すかさず'+s.name+'が前足を置いた。'):
  (done?'鞄の中に猫じゃらし。朝、しまってくれたのかな。':'会社で資料を仕上げてから帰ろう。');
 let body='<p class="workScene">'+esc(text)+'</p><p>自由時間　残り '+w.remaining+'分<br>'+label+'　'+done+'／'+limit+'分</p>'+
  '<small>手当は完了した60分ごとに＋１。途中で休めます。やり残しは就寝まで。</small>';
 if(!w.remaining)body+='<p>自由時間は使い切りました。猫とはいつでも遊べます。</p>';
 else if(w.remaining<left&&!done)body+='<p>始めるにはあと'+(left-w.remaining)+'分必要です。</p>';
 else{
  const amounts=[10,20,30,40,50,60].filter(n=>n<=left&&n<=w.remaining);
  if(left>60&&left<=w.remaining)amounts.push(left);
  body+='<h3>どれだけ進める？</h3><div class="workTimes">'+amounts.map(n=>workButton('tick-'+kind+'-'+n,n+'分',n===left?'mint':'')).join('')+'</div>';
 }
 if(done)body+=workButton('stop','今日はここまでにする');
 workPage(label,body);
}
function workAction(id){
 const action=id.slice(5),[op,a,b,c]=action.split('-');
 if(action==='books')return studyBooks();
 if(action==='tests')return studyTests();
 if(op==='license')return licensePage(Number(a));
 if(op==='subject'&&subjects[Number(a)]){
  if(financeCommit(v=>{learning(v.work??=freshWork()).subject=Number(a)}))workTask('study');
  return;
 }
 if(op==='sit'){
  if(financeCommit(v=>startTest(v,Number(a))))showTest();
  return;
 }
 if(op==='answer')return testAnswer(Number(a),Number(b),Number(c));
 if(op==='tick'&&a==='study')return studyFinish(Number(b));
 if(op==='rank'){
  if(!financeCommit(v=>setPromotionChoice(v,a==='hold')))return;
  return workHistory();
 }
 if(op==='gifts')return salesGifts(Number(a));
 if(op==='placeGift'){
  if(financeCommit(v=>careerPlace(v,a,b))){
   draw(s);
   salesGifts(Number(c));
  }
  return;
 }
 if(action==='fast'){
  if(workDesk(s)&&s.work.sales?.job?.status==='planned'&&!workLunch(s)&&!s.work.desk.watching)return salesAction('assignment');
  return;
 }
 if(['assignment','reviews','period','honors','delegate','criteria'].includes(op))return salesAction(op,Number(a));
 if(action==='menu')return workMenu();
 if(action==='history')return workHistory();
 if(op==='letter')return workLetter(Number(a));
 if(action==='leave')return workLeave();
 if(action==='change')return workPlacePage();
 if(op==='durations')return workTask('study',true);
 if(action==='after')return workAfter();
 if(action==='plans')return workDates();
 if(op==='week')return workPlanPage(Number(a),Number(b)||0);
 if(op==='dates')return workDates(Number(a),Number(b)||0);
 if(op==='plan')return workPlanPage(Number(a),Number(b)||0,c);
 if(op==='inquiry')return offerCurrent();
 if(op==='book'||op==='cancel'){
  const day=Number(a);
  if(!financeCommit(v=>planLeave(v,day,op==='cancel'?'cancel':c,Number(b)||0)))return;
  const held=s.offer?.current?.phase==='dates'&&s.offer.current.hold===day;
  return workPage(op==='cancel'?'有休を取り消しました':'有休を確保しました',
   '<p>'+workShortDate(s,day)+'　'+workPlan(s,day)+'</p><p>使える有休 '+s.work.leave+'日　申請済み '+s.work.plans.length+'日</p>'+
   (held?workButton('inquiry','打ち合わせの予定に戻る','mint'):'')+workButton('plans','勤務予定を見る'));
 }
 if(op==='do'&&Object.hasOwn(workJobs,a))return workTask(a);
 if(action==='start'&&typeof offerLastChance==='function'&&offerLastChance(s)&&workInfo(s).duty)return offerWorkWarning();
 const step=op==='tick'?a:'';
 if(action==='start'||step){
  const why=housingBlock(s);
  if(why)return workPage('ひと区切りついたら','<p>'+esc(why.replace('「住まい」','「仕事」'))+'</p>');
 }
 if(['start','scene','finish','seat','watch','back','switchcam','remote','camera','shoot','overtime','lunch'].includes(op))return workDeskAction(action);
 if(!financeCommit(v=>{
  if(!workChange(v,action==='switch'?'change':action))return false;
  if(action==='switch'&&workClock(v)>=540)return workBegin(v);
  const w=workInfo(v);
  if(op==='approve'){
   deferOffer(v);
   note(v,'有休　'+workReply(w.reason));
  }

  if(step&&(w.minutes%60===0||w.minutes===workJobs[step]))note(v,'仕事　'+w.minutes+'分の追加勤務を終えた。');
  return true;
 }))return;
 if(action==='switch'&&workDesk(s)&&typeof close==='function')return close();
 if(step&&s.work.minutes<workJobs[step])return workTask(step);
 workMenu();
}

function deskPortrait(){
 const photo=s.diary.photos?.find(x=>x.favorite)||s.diary.photos?.at(-1);
 const title=photo?photo.day+'日目の写真':s.name+'の写真';
 display('deskPortrait',heading(esc(title))+'<div class="deskPrint">'+
  (photo?.frame?photoImage(photo):'<canvas width="180" height="150" id="deskCat"></canvas>')+
  '</div>'+btn('back','机に戻る','mint'));
 const canvas=$('deskCat');
 if(canvas){
  const original=g;
  try{
   g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
   r(0,0,180,150,'#ffe5b6');r(0,111,180,39,'#de955b');
   withCatStyle(s.coatId,()=>cat(90,130,0,1.30,false,ageOf(s)));
  }finally{g=original}
 }
}
function deskCamera(v){
 return watchUnit(v,v.work?.desk?.cam)||watchCameras(v)[0];
}
function workReturnToBoard(){
 if(typeof close!=='function'){workMenu();return}
 close();draw(s);hud();
}
function workDeskAction(action,selected=0){
 const [op,key]=action.split('-');
 if(action==='finish'&&typeof salesPlan==='function'){
  const j=salesPlan(s);
  if(j&&j.status!=='done')return salesShortcut(j);
 }
 let message='';
 if(action==='camera'){
  const cam=deskCamera(s);
  if(!s.work.desk.office)return workPage('撮影','<p>机を離れたら、いつもの部屋で撮影できます。</p>');
  if(!cam||!s.work.desk.watching)return workPage('撮影','<p>見守りカメラを開くと撮影できます。</p>');
  return workPage('見守りの記録',row(workButton('shoot-photo','写真を撮る','mint'),workButton('shoot-video','動画を残す')));
 }
 if(!financeCommit(v=>{
  if(action==='start')return workBegin(v,true);
  if(!v.work)return false;
  const w=v.work,d=workLog(w);
  if(action==='finish'||action==='delegate'){
   if(action==='delegate'){
    salesOffer(v);
    if(!salesResolve(v))return false;
   }
   const end=workEnd(v);
   if(end)note(v,'仕事　'+workScene(workInfo(v),v));
   return end;
  }
  if(op==='scene'||op==='seat'){
   if(!workChange(v,action))return false;
   message=workScene(workInfo(v),v);note(v,'仕事　'+message);
   return true;
  }
  if(!['shift','reply'].includes(w.phase))return false;
  if(action==='lunch'&&workLunch(v)){
   workAdvance(v,780);workClearTimer(d);d.watching=false;
   return true;
  }
  if(op==='overtime'&&workOvertime(v)){
   d.extra=key;message=key==='yes'?'残業を引き受けた。':'今日は定時で帰ろう。';return true;
  }
  if(action==='back'){d.watching=false;return true}
  if(action==='watch'&&!d.office){d.watching=true;d.focus=0;return true}
  const cams=watchCameras(v),cam=selected?cams.find(c=>c.id===selected):deskCamera(v);
  if(!d.office||!cam)return false;
  if(action==='switchcam'&&cams.length>1){
   d.cam=cams[(cams.indexOf(cam)+1)%cams.length].id;
   return watchOpen(v,d.cam);
  }
  if(action==='watch'){
   d.cam=cam.id;d.watching=true;d.focus=0;
   return watchOpen(v,cam.id,true);
  }
  if(op==='remote'&&d.watching&&watchRemote(v,key))return watchOpen(v,cam.id);
  if(op==='shoot'&&d.watching){
   const view=watchLive(v,cam);
   if(!view||!watchEvents[view.event]){message='猫が映ったときに撮影できます。';return true}
   message=watchRecord(v,view,key)?'見守りの記録に保存しました。':'容量を確認してください。';
   return true;
  }
  return false;
 }))return;
 workReturnToBoard();
 if(typeof flash==='function'){
  if(message)flash(message,2.6);
  else if(action==='finish'||action==='delegate')showShiftEnd();
 }
}

function workOvertime(v){
 const w=v.work;
 return workClock(v)>=1050&&workClock(v)<1080&&!w.desk.extra&&
  (v.day+w.slot)%3===1&&!w.job&&workInfo(v).remaining>=60;
}
// The cat uses the room's existing poses and routes. Make one decision
// per quiet interval, independent of the display frame rate and desk clock.
function deskCat(v,dt,roll=Math.random){
 const d=v.work.desk,l=v.life,h=v.house;
 if(d.watching||d.visitor==='boss'&&workSeconds(v)-d.at<540||workCatOnLap(v)&&l.phase==='rest'||h.season?.scene||h.dodge||v.guests?.bell||h.reply)return;
 v.age+=dt;
 if(v.greeting!=null)v.greeting=Math.min(20,v.greeting+dt);
 if(l.phase!=='rest'){
  if(['zoom','dash','stare','notice','window','chatter','watchSky','droop','wash','returnBowl'].includes(l.phase)){
   living(v,dt);
   if(l.phase==='seekOwner')restCat(v,4);
  }else if(!momentTick(v,dt)&&!tickTap(v,dt)&&!checkRoom(v,dt))living(v,dt);
  return;
 }
 d.catAt??=v.catTime+6+roll()*15;
 if(v.catTime<d.catAt)return;
 d.catAt=v.catTime+15+roll()*23;
 const n=roll();
 if(v.meal==='empty'&&n>.86)roomPhase(l,'returnBowl');
 else if(n<.16){
  if(v.age>=Math.max(h.inviteQuietUntil||0,h.ballAt||0)){
   v.p={x:255,y:283};inviteDuel(v,'rollBall');
  }
 }else if(n<.43){
  l.goal={x:v.cat.x<180?281:82,y:207};roomPhase(l,'zoom');
 }else if(n<.63){
  l.birdIn=laterBird();roomPhase(l,'notice');
 }else if(n<.79&&!h.sand.length&&h.bits===undefined){
  roomPhase(l,'toTray');l.time=trayHold;
 }else if(n<.9)roomPhase(l,'wash');
}
function lunchInvitation(v,roll=Math.random){
 const d=v.work.desk;
 d.inviteAt??=roll()<.38?772+Math.floor(roll()*7):0;
 if(!d.inviteAt||workClock(v)<d.inviteAt||homeBusy(v)||v.life.phase!=='rest'||v.house.season?.scene||
    v.age<Math.max(v.house.inviteQuietUntil||0,v.house.ballAt||0)||v.quizInvite||v.guests?.bell)return;
 d.inviteAt=0;inviteDuel(v,'rollBall');
}
// The desk, camera and private chats share one clock. Ordinary dialogs pause.
function workFrame(dt,privateChat=false){
 if(!privateChat&&homeRoom(s)&&workClock(s)<1080){
  if(workLunch(s))lunchInvitation(s);
  return false;
 }
 if(s.flow||s.visit||s.relocation||s.thrill||s.quiz||s.intro||s.chore||s.clip||s.jigsaw||s.match||recording||s.clinic&&clinicAway(s))return false;
 const now=workClock(s),w=s.work;
 if(!workDesk(s)){
  if(w?.phase&&w.phase!=='ready'||now<500)return false;
  const info=workInfo(s);
  if(!info.duty||now>=1080)return false;
  const start=info.place==='出社'?510:540;
  if(now>=start-10&&!w?.desk?.warned){
   workLog(s.work??=freshWork()).warned=true;
   flash(start===510?'８時30分に出発します。':'９時から在宅勤務です。',4);
  }
  if(now<start)return false;
  if(['pet','toy'].includes(s.scene)&&!s.scent&&!s.napTouch&&!s.house.flehmen){
   if(press||petLocked(s.touch)&&s.scene==='pet'||s.scene==='toy'&&['jump','hold','slip'].includes(s.toy.phase)){
    if(performance.now()>=until)flash('手を離すと仕事へ。９時を過ぎると遅刻です。',3);
    return false;
   }
   leaveScene();
  }
  if(s.scene!=='room'||press||inLap(s)||mealInProgress(s))return false;
  const paused=s.action==='water'?'水替え':s.action==='tray'?'トイレ掃除':'';
  s.target=null;s.action='';keys.clear();pendingTap=null;press=null;
  if(!workBegin(s))return false;
  save();
  const greeting=s.work.phase==='ready'?'会社に到着。９時から業務開始です。':'おはようございます。業務を開始しました。';
  flash(greeting+(paused?'\n'+paused+'はあとで。':''),paused?3:1.65);
  return true;
 }
 const d=w.desk,waiting=w.phase==='ready',lunch=workLunch(s);
 const arrival=typeof advanceOrders==='function'&&advanceOrders(s);
 if(arrival){
  if(!d.office)d.watching=false; // Answering the door is not private phone use.
  flash(arrival,3.5);save();
 }
 if(typeof deskCourier==='function'&&deskCourier(s,dt)){
  doorstepSounds(s);
  return true;
 }
 if(!waiting&&!lunch&&typeof salesFrame==='function'&&salesFrame(s))return true;
 // Split at the hour so neither lunch nor the end-of-shift boundary
 // contributes a fraction of an extra minute to the private-use timer.
 const limit=waiting?540:now<720?720:lunch?780:1080;
 const delta=Math.max(0,Math.min(dt*(waiting||lunch||d.watching||privateChat?30:180),60*limit-s.clock%86400));
 if(!waiting&&!lunch)workTimer(s,delta,Math.random,privateChat);
 s.clock+=delta;s.lead+=Math.max(0,delta-dt);s.catTime+=dt;
 if(!d.office&&!privateChat){
  if(typeof seasonTick==='function')seasonTick(s,dt);
  if(!workLunch(s)&&workClock(s)<1080&&s.life)deskCat(s,dt);
 }
 if(waiting&&workClock(s)>=540){
  workBegin(s);
  flash('おはようございます。業務を開始しました。',2);
 }
 if(d.office&&s.watch?.shift?.active){
  const step=workClock(s)>=900?2:workClock(s)>=720?1:0;
  while(s.watch.shift.step<step)watchAdvance(s);
  const cam=deskCamera(s);
  if(cam)watchDiscover(s,watchLive(s,cam));
 }
 if(workLunch(s)!==lunch){
  if(!d.office&&workLunch(s)){
   s.p={x:255,y:283};lastPanel='';
   // Start a fresh quiet interval on returning to the desk.
   delete d.catAt;
  }
  workClearTimer(d);d.watching=false;
  flash(lunch?'午後の業務を始めよう。':'お昼休み。13時までひと息。');
 }
 if(workClock(s)>=1080){
  workEnd(s);note(s,'仕事　'+workScene(workInfo(s),s));
  showShiftEnd();save();lastPanel='';
 }
 return true;
}
function showShiftEnd(){
 const w=s.work,office=w.desk.office,trace=office&&homeTrace(s);
 const clue=trace&&watchEvents[trace][2];
 const quiet=quietShift(s);
 const aside='今日は'+(careerManaging(w)?'営業所':'営業部')+'からの依頼、なかったなぁ。';
 const delivery=typeof hasPackage==='function'&&(hasPackage(s,'out')?'終業しました。玄関の外に置き配があります。':
  hasPackage(s,'in')?'お疲れさま！　玄関の中に荷物があります。':'');
 if(trace==='wait')touchSound('meow');
 if(delivery){
  flash(delivery,3.4);
  if(clue)announceRoom(clue,4);
 }else if(clue)announceRoom('ただいま！\n'+clue,4);
 else flash((office?'ただいま！':'終業報告を送りました。')+(quiet?'\n'+aside:''),3.4);
 if(quiet&&(clue||delivery))announceRoom(aside,3);
}
function deskMessage(w,d,lunch){
 if(typeof readingResume==='function'&&readingResume(s))return '保存した勤務の続きから再開します。';
 if(!d.office&&s.guests?.bell?.i===9)return 'シロネコ急便「お届けものです！」　あと'+Math.ceil(s.guests.bell.left)+'秒';
 if(performance.now()<until)return banner;
 if(typeof hasPackage==='function'&&!d.office&&hasPackage(s,'bell'))return 'シロネコ急便「お届けものです！」';
 if(w.phase==='ready')return '会社に到着。９時から業務開始です。';
 if(lunch)return '13時まで昼休み。今ならゆっくり見られます。';
 if(!d.office&&!d.watching&&s.life?.phase==='digging')return 'ザッ、ザッ、ザッ……。マイク、切ってたっけ。';
 if(!d.office&&!d.watching&&s.life?.phase==='dash')return '上司「……今日も元気ですね」';
 if(d.visitor&&workSeconds(s)-d.at<540)return {
  boss:d.office?'上司「……今、何を見てたのかな？」':'上司「……今、猫と遊んでた？」',
  junior:'後輩「あ、今、寝返りしましたよ！」',peer:'同僚「そろそろ課長が来るよ」',pass:'足音が遠ざかった。'
 }[d.visitor];
 if(d.watching){
  const t=d.risk-300*d.visits;
  if(!d.office)return t>=240?'上司から業務連絡が届いた。':'ゴロゴロ……。';
  return t>=270?'デスクのそばに人影……。':t>=240?'足音が大きくなった。':t>=180?'コツ、コツ……。':watchTitle(watchLive(s,deskCamera(s)));
 }
 if(typeof salesAvailable==='function'&&salesAvailable(s))return salesMessage(s,salesAvailable(s));
 if(workOvertime(s))return '上司「今日、もう１件だけお願いできる？」';
 if(d.risk)return '仕事に戻ってから '+Math.floor(d.focus/60)+' 分。連続60分でリセット。';
 if(!d.office&&s.fire?.mode==='on'&&workFirstBack(s,s.day)&&workClock(s)<600)
  return '上司「おかえり。'+(w.seen?workCatTitle(w,s.name)+'は元気か？':'また一緒に働けるね。')+'」';
 if(d.office&&s.company?.peer?.spoken===s.day&&workClock(s)<600)return companyPeer(s)+'「先日の会議の子、今日も元気ですか？」';
 if(!d.office&&w.sales?.special&&!w.sales.job&&workClock(s)>=840&&workClock(s)<900)
  return s.name+'が会議に飛び入り。上司「発言は順番にね」';
 if(!d.office&&w.sales?.lap&&workClock(s)>=570&&workClock(s)<660)return s.name+'が膝に乗ってきた。そっと仕事を続けよう。';
 const plan=w.sales?.job;
 if(plan?.status==='planned'&&workClock(s)<plan.at)return workAt(plan.at)+'ごろ　営業部から依頼予定';
 return d.office?'カタカタ……。今日も書類が山積みだ。':'Web会議中。パソコンの向こうから声がする。';
}
function workHud(){
 if(!workDesk(s))return false;
 if(homeRoom(s)){
  $('status').textContent=workLunch(s)||homePrivate(s)?homeLabel(s):'在宅勤務';
  return false;
 }
 const w=s.work,d=w.desk,waiting=w.phase==='ready',lunch=workLunch(s);
 const cam=d.office&&deskCamera(s),multiple=cam&&watchCameras(s).length>1;
 const message=deskMessage(w,d,lunch);
 const panel=$('panel'),caption=$('say');
 $('name').disabled=true;$('skipGuide').hidden=$('reviewInvite').hidden=true;
 $('roomTools').hidden=$('ribbon').hidden=true;
 $('transferToast').hidden=$('bonusToast').hidden=$('albumToast').hidden=true;
 $('status').textContent=d.office?'会社':'在宅勤務';
 caption.classList.remove('besideCat');
 if(caption.textContent!==message)caption.textContent=message;
 $('camera').disabled=d.office&&!d.watching;
 panel.inert=false;panel.style.opacity='1';
 const delivery=typeof hasPackage==='function'&&!d.office&&hasPackage(s,'bell');
 const courier=!d.office&&s.guests?.bell?.i===9;
 const job=typeof salesAvailable==='function'&&salesAvailable(s);
 const plan=w.sales?.job;
 const key=['desk',job?.id,plan?.status,plan?.at,delivery,courier,w.phase,w.seen,d.watching,d.office,cam?.id,lunch,workOvertime(s),s.watch?.shift?.toy].join();
 if(lastPanel!==key){
  lastPanel=key;
  panel.setAttribute('data-scene','desk');
  stage.setAttribute('aria-label',d.office?'会社の机と見守りの小窓':'自宅の机でWeb会議中');
  let buttons='';
  if(delivery)buttons=row(btn('goods-receive','受け取る','sun'),btn('goods-outside','置き配を頼む'));
  else if(courier)buttons=row(btn('guest-doorstep','玄関へ','sun'),btn('guest-absent','今は出ない'));
  else if(waiting)buttons=row(workButton('start','９時まで進める','sun'),workButton('menu','仕事の予定'));
  else if(d.watching){
   if(d.office){
    const q=s.watch.shift;
    const tools=[watchHas(s,'speaker')&&workButton('remote-call','名前を呼ぶ'),
     watchHas(s,'toy')&&workButton('remote-'+(q.toy?'stop':'start'),q.toy?'止める':'おもちゃ'),
     s.living?.remote&&workButton('remote-feed','おやつ')].filter(Boolean);
    if(tools.length)buttons+=row(...tools);
   }
   buttons+=row(workButton('back',lunch?(d.office?'カメラを閉じる':'そっと降ろす'):'仕事に戻る','sun'),multiple?workButton('switchcam','カメラ切替'):'');
  }else{
   if(workOvertime(s))buttons=row(workButton('overtime-yes','残業する'),workButton('overtime-no','定時で帰る',job||plan?.status==='planned'?'':'sun'));
   else if(d.office)buttons=row(cam?workButton('watch',lunch?'見守りを開く':'見守る（サボりに加算）','mint'):workButton('menu','仕事の予定'),
    multiple?workButton('switchcam','小窓を切替'):'');
   else buttons=row(workButton('watch','なでる','mint'),w.phase==='shift'&&!lunch?workButton('scene','会議で猫を紹介'):'');
   const left=job?workButton('assignment',salesTitle(s,job),'sun'):lunch?workButton('lunch','午後の業務へ','sun'):
    plan?.status==='planned'?workButton('fast',workAt(plan.at)+'の依頼へ','sun'):'';
   buttons+=row(left,workButton('finish','終業まで進む'));
  }
  panel.innerHTML='<div id="workTimerLabel"></div>'+buttons;
 }
 const timer=$('workTimerLabel');
 const seconds=Math.floor(d.risk),text=waiting?'始業前':lunch?'昼休み':d.watching?
  'サボり中　'+Math.floor(seconds/60)+'分 '+String(seconds%60).padStart(2,'0')+'秒':
  (d.office?'出社':'在宅')+'　'+(workClock(s)<720?'午前':'午後')+'の業務'+(careerReport(w)?'　今日は本社報告':'');
 if(timer&&timer.textContent!==text)timer.textContent=text;
 return true;
}
if(typeof stage!=='undefined'&&stage.addEventListener)stage.addEventListener('pointerdown',e=>{
 if(!workDesk(s)||homeRoom(s)||popup.open)return;
 e.preventDefault();e.stopImmediatePropagation();
 const pt=coord(e);
 if(s.work.phase==='ready'||!s.work.desk.office&&(s.guests?.bell?.i===9||typeof hasPackage==='function'&&hasPackage(s,'bell')))return;
 if(!s.work.desk.office&&e.isPrimary!==false&&(e.button??0)===0&&seasonTap(s,pt.x,pt.y)){
  draw(s);hud();save();return;
 }
 if(s.work.desk.watching)workAction('work-back');
 else if(s.work.desk.office&&pt.x>=215&&pt.y>=250){
  if(deskCamera(s))workAction('work-watch');else deskPortrait();
 }else if(!s.work.desk.office&&pt.y>177)workAction('work-watch');
},true);

// One book stays open. The other subjects and exams live one level deeper.
function studyTime(n){return n?workTime(n):'0分'}
function studyEffect(i,level){
 const next=Math.max(1,level);
 return (level?'':'３時間で　')+[
  '依頼の持ち時間に＋'+(5*next)+'％の余裕',
  '新しいSNS編集を最大'+next*10+'分短縮',
  '投稿前に広報メモを表示',
  'NYASAで'+[0,4,8,12,26,52][next]+'週分の積立を試算',
  'あるある図鑑に観察ノートを追加'
 ][i];
}
function studyBooks(){
 const l=studyState(s.work);
 workPage('本を選ぶ',subjects.map((name,i)=>workButton('subject-'+i,name+'　'+studyTime(l.minutes[i])+(l.subject===i?'　✓':''),i===l.subject?'mint':'')).join('')+
  '<small>本を替えても続きから読めます。</small>',false,'do-study',studyBooks);
}
function examinationId(l){return l.subject===0?(l.badges&1?1:0):l.subject+1}
function studyPage(all=false,message='',visit=0){
 const w=workInfo(s),l=studyState(s.work),i=l.subject,n=l.minutes[i],level=studyLevel(s,i);
 const left=60-n%60;
 const times=[10,20,30,40,50,60].filter(t=>t<=left&&t<=w.remaining&&(all||t===10||t===30||t===left||t===w.remaining));
 const id=examinationId(l),ready=n>=licenses[id][2]*60&&!licensed(s,id);
 const header='<div class="workTop">'+workBadge()+'<div><b>'+subjects[i]+'　'+studyLevels[level]+'</b><span>累計 '+studyTime(n)+'　自由時間 残り'+w.remaining+'分</span></div></div>';
 let body=header+'<small>'+studyEffect(i,level)+'</small>';
 if(message)body+='<p class="workHint">'+esc(message)+'</p>';
 if(visit)body='<p class="workHint">'+esc(message)+'</p><canvas class="studyCat" id="studyCat" width="216" height="84" aria-label="勉強机に来た猫"></canvas>'+btn('back','本を閉じて猫のところへ','mint')+workButton('do-study','勉強に戻る')+workButton('menu','仕事のトップへ','link');
 if(visit){
  workPage('勉強机に来た',body,false,'menu');
  drawStudyVisit(visit);return;
 }
 body+=times.length?'<div class="workTimes">'+times.map(t=>workButton('tick-study-'+t,t+'分',t===left?'mint':'')).join('')+'</div>':'<p>今日の自由時間は使い切りました。</p>';
 if(!all&&left>=30&&w.remaining>=20)body+=workButton('durations','ほかの時間を選ぶ','link');
 body+=row(workButton('books','本を替える'),workButton('tests',l.exam?'試験の続き':ready?'受験できます':'資格・試験',ready||l.exam?'mint':''));
 body+='<small>読んだ分は翌日も残ります。時計は進みません。</small>';
 workPage('勉強',body,false,'menu',()=>studyPage(all,message,visit));

}
const bookGuests=['','本のど真ん中で、香箱を組んだ。','ペンを机の端まで運んでいる。','こちらを見ながら消しゴムを落とした。','しおりのひもを狙っている。'];
function drawStudyVisit(visit){
 const canvas=$('studyCat');if(!canvas)return;
 const start=performance.now(),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function frame(now){
 if(!canvas.isConnected||!popup.open||canvas!==$('studyCat'))return;
 const t=still?2:(now-start)/1000,u=smooth(t,.48,.92),reach=smooth(t,.12,.57)-smooth(t,.94,1.42);

 const original=g;
 try{
  g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
  r(0,0,216,84,'#f1ce9c');r(0,39,216,45,'#c9865d');r(0,40,216,3,'#eeae77');
  r(24,48,104,33,'#53445d');r(26,46,100,32,'#fff4ce');r(75,46,2,32,'#dbba92');
  for(let x of [33,84])for(let i=0;i<5;i++)r(x,51+5*i,35-i%3*4,1,'#c0aac0');
  for(let n=0;n<5;n++)r(147,8+6*n,44,5,n%2?'#397470':'#a94454');
  r(141,38,56,3,'#784350');
  if(visit===4){r(110,46,3,33,'#b53557');r(111,77,20,3,'#b53557')}
  const pen=visit===2?165+22*u:8;
  r(pen,64,26,4,'#33426a');r(pen+21,64,5,4,'#ffc05c');
  const y=visit===3?63+26*u*u:73;
  r(172,y,12,7,'#fff');r(173,y,6,7,'#4c86a2');
  withCatStyle(s.coatId,()=>{
   g.save();
   g.translate(visit===1?76:visit===4?160:137,visit===4?76:68);g.scale(1.55,1.55);
   if(visit===1)seasonLoaf({cat:{x:0,y:0}},t);
   else reachPose(0,0,t,visit!==4,22,visit===4?0:-2,reach);
   g.restore();
  });
 }finally{g=original}
 if(!still&&t<4)requestAnimationFrame(frame);
 }
 frame(start);
}
function studyFinish(t){
 const visitor=typeof currentCheck!=='undefined'&&currentCheck?.id==='eco-study'?1+(s.work.study/10)%4:typeof document!=='undefined'&&Math.random()<Math.min(.42,t/150)?1+Math.floor(Math.random()*4):0;
 if(!financeCommit(v=>{
  if(!workChange(v,'tick-study-'+t))return false;
  const l=v.work.learn,i=l.subject;
  if(v.work.study%60===0)note(v,'今日やったこと　勉強を'+workTime(v.work.study)+'。最後に読んだのは「'+subjects[i]+'」。');
  if(visitor)note(v,'勉強中　'+v.name+'が'+bookGuests[visitor]);
  return true;
 }))return;
 const mins=s.work.study;
 const message='今日の勉強を'+mins+'分終えました。';
 if(visitor||s.work.learn.minutes[s.work.learn.subject]%60||s.work.learn.minutes[s.work.learn.subject]===licenses[examinationId(s.work.learn)][2]*60)
  return studyPage(false,message+(visitor?' '+s.name+'が'+bookGuests[visitor]:' '),visitor);
 workMenu(message);
}
// The first choice is correct here. Its on-screen position is drawn once per exam.
const testBank=[
 [['見積書を送る前に照合するのは？','宛先と金額','壁のカレンダー'],['納期が遅れそう。まずは？','早めに相談する','期日まで様子を見る'],['苦情の電話で最初にすることは？','事情を聞く','責任者を決めつける']],
 [['原価80、売値100。売上総利益率は？','20％','25％'],['100部ずつ３箱。予備５％を含む部数は？','315部','305部'],['単価200の１割引を10個。合計は？','1,800','1,980']],
 [['同僚と共有する資料の権限は？','必要な人だけ','リンクを知る全員'],['原本を残して加工するには？','複製を編集する','原本に上書きする'],['不審な添付ファイルが届いたら？','別の手段で確認','開いてから確認']],
 [['非公開にした写真は？','複製が残る場合もある','すべて消える'],['他人の写った写真を投稿する前に？','許可を確かめる','あとで伝える'],['反響が大きいほど？','意図しない相手にも届く','全員に意図が伝わる']],
 [['投資信託の元本は？','減ることもある','必ず保証される'],['同じ額で積み立てると、価格が安い時は？','多く買える','少なく買える'],['急に必要になる家賃は？','現金で確保する','全額投資する']],
 [['猫がおなかを見せたら？','まず様子を見る','必ずなでる'],['香箱座りの前足は？','体の下に折りたたむ','前に伸ばす'],['しっぽを強く振るときは？','嫌がっていることもある','必ずうれしい']]
];
function studyTests(){
 const l=studyState(s.work);
 if(l.exam)return showTest();
 const list=licenses.map(([name,i,h],id)=>{
  const pass=licensed(s,id),left=h*60-l.minutes[i];
  return workButton('license-'+id,name+'　'+(pass?'取得済み':id===1&&!licensed(s,0)?'実務検定から':left>0?'あと'+studyTime(left):'受験へ'),!pass&&left<=0&&(id!==1||licensed(s,0))?'mint':'');
 }).join('');
 workPage('資格・試験','<small>資格手当　日額＋'+certificationPay(s.work)+'コイン（最大３）</small>'+list,false,'do-study',studyTests);
}
function licensePage(id){
 if(!licenses[id])return;
 const [name,i,h,perk]=licenses[id],l=studyState(s.work),done=licensed(s,id);
 const ready=l.minutes[i]>=h*60&&(id!==1||licensed(s,0));
 const afford=BigInt(wallet(s).coins)>=1n;
 const detail=done?'<article class="workLetter"><h3>合格証書</h3><p>'+esc(s.name)+'の下僕 殿</p><b>'+name+'</b><p>合格を証します。'+workSeal()+'</p></article>':
  '<p>'+subjects[i]+'　'+studyTime(l.minutes[i])+'／'+h+'時間</p>';
 workPage(name,detail+'<p>'+perk+'</p>'+(done?(id===5?'<p>人事より「業務との関連性が認められません」</p>':''):
  '<small>全３問中２問で合格。１回１コイン。何度でも再挑戦できます。</small>'+
  (id===1&&!licensed(s,0)?workButton('license-0','先に営業実務検定を取得'):!ready?workButton('subject-'+i,'この分野を勉強する'):afford?workButton('sit-'+id,'１コインで受験する','sun'):'<p>受験料が足りません。</p>')),
  false,'tests',()=>licensePage(id));
}
function showTest(feedback=''){
 const e=s.work?.learn?.exam;
 if(!e)return studyTests();
 const [question,good,bad]=testBank[e.id][e.step];
 const answers=(e.order>>e.step)&1?[bad,good]:[good,bad];
 workPage('資格試験　'+(e.step+1)+'／３',(feedback?'<small>'+feedback+'</small>':'')+'<p>'+question+'</p>'+
  answers.map((text,i)=>workButton('answer-'+e.id+'-'+e.step+'-'+i,text)).join('')+
  '<small>閉じても、同じ問題から再開できます。</small>',false,'do-study',()=>showTest(feedback));
}
function testAnswer(id,step,choice){
 let result;
 if(!financeCommit(v=>!!(result=markTest(v,id,step,choice))))return;
 const feedback=result.right?'正解です。':'正解は「'+testBank[id][step][1]+'」。';
 if(!result.done)return showTest(feedback);
 const pass=licensed(s,id);
 if(pass)careerChime('pass');
 workPage(pass?'合格！':'また今度', '<p>'+licenses[id][0]+'　'+result.correct+'／３問正解</p><small>'+feedback+'</small>'+
  (pass?'<p>'+licenses[id][3]+'</p>'+workButton('license-'+id,'合格証書を見る','sun'):workButton('license-'+id,'受験条件を見る'))+
  workButton('tests','資格一覧へ'),false,'do-study');
}
