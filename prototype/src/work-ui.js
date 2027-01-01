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
 const label=back==='reviews'?'業績に戻る':back.startsWith('honors-')?'賞状に戻る':back.startsWith('period-')?'査定に戻る':(back.startsWith('dates-')||back.startsWith('week-'))?'勤務予定に戻る':'仕事のトップへ';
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
 if(w.promotion||w.grant)body+='<p class="workHint">明朝　'+[w.promotion&&w.promotion+'に昇進',w.grant&&'有休＋１日'].filter(Boolean).join(' ・ ')+'</p>';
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
  const study=w.remaining>=60-w.study%60?workButton('do-study',w.study%60?'勉強の続き':'勉強する'):'';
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
 if(w.nextRank)add(w.promotion&&w.phase==='done'?0:w.untilRank,w.nextRank+'昇進');
 add(w.phase==='done'&&w.bonus?0:w.untilBonus,'賞与'+(w.bonus?' '+w.bonus+'コイン':''));
 if(w.grant&&w.phase==='done'||w.leave+w.booked<3)add(w.grant&&w.phase==='done'?0:w.untilLeave,'有休＋１日');
 const schedule=[...milestones].sort(([a],[b])=>a-b).map(([days,items])=>(days?'あと'+days+'勤務日':'明朝')+'　'+items.join('・')).join('<br>');

 workPage('勤務記録',(typeof salesReviews==='function'?workButton('reviews','業績・査定へ ›'):'')+'<div class="workTop">'+workBadge()+'<div><b>'+w.rank+'　勤務実績 '+w.service+'日</b>'+
  '<span>'+(w.retired?'復職時の':'')+'基本給 '+w.base+'コイン／日</span></div></div>'+
  '<small>'+(w.deduction?'控除後 '+w.salary+'コイン　':'')+'手当 '+w.extra+'コイン　賞与 '+w.bonus+'コイン<br>給与と勤務実績は翌朝に更新</small>'+
  (w.seen?'<p>社内の愛称　'+esc(workCatTitle(w,s.name))+'</p>':'')+
  '<p>有休 '+w.leave+'日<br>'+schedule+'</p>'+
  (typeof careerInfo==='function'&&!w.bonus?'<small>賞与の目安 '+careerInfo(s).bonusEstimate+'コイン（確定した査定分）</small>':'')+
  (w.deduction?'<p>遅刻 '+w.desk.late/60+'分・私用 '+w.desk.caught/60+'分<br>給与 −'+w.deduction+'コイン'+
    (w.nextRank?'　昇進１勤務日延期':'')+'</p>':'')+
  '<small>賞与は20勤務日ごと。有休は10勤務日ごとに１日、予約分を含め３日まで。</small>'+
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
 const w=workInfo(s),study=kind==='study',limit=workJobs[kind];
 if(!study&&(!w.duty||w.stopped||w.job&&w.job!==kind))return workMenu();
 const done=study?w.study%60:w.minutes,left=limit-done;
 if(!left)return workMenu();
 const label={home:'家で追加１件',overtime:'残業２件',study:'勉強'}[kind];
 const desk=kind!=='overtime'||w.place==='在宅'||w.phase==='done';
 const text=desk?(done?s.name+'が足元でひと声。少し休もうかな。':'机を空けたら、すかさず'+s.name+'が前足を置いた。'):
  (done?'鞄の中に猫じゃらし。朝、しまってくれたのかな。':'会社で資料を仕上げてから帰ろう。');
 let body='<p class="workScene">'+esc(text)+'</p><p>自由時間　残り '+w.remaining+'分'+
  '<br>'+label+'　'+done+'／'+limit+'分</p>'+
  '<small>'+(study?'勉強は手当・実績の対象外。':'手当は完了した60分ごとに＋１。')+
  '途中で休めます。やり残しは就寝まで。</small>';
 if(!w.remaining)body+='<p>自由時間は使い切りました。猫とはいつでも遊べます。</p>';
 else if(w.remaining<left&&!done)body+='<p>始めるにはあと'+(left-w.remaining)+'分必要です。</p>';
 else{
  const amounts=[10,20,30,40,50,60].filter(n=>n<=left&&n<=w.remaining);
  if(left>60&&left<=w.remaining)amounts.push(left);
  body+='<h3>どれだけ進める？</h3><div class="workTimes">'+amounts.filter(n=>!study||all||w.remaining<left||n===10||n===30||n===left).map(n=>workButton('tick-'+kind+'-'+n,n+'分',n===left?'mint':'')).join('')+'</div>';
 }
 if(study&&!all&&left>20&&w.remaining>=20&&w.remaining>=left)body+=workButton('durations','ほかの時間を選ぶ','link');
 if(done&&!study)body+=workButton('stop','今日はここまでにする');
 workPage(label,body);
}
function workAction(id){
 const action=id.slice(5),[op,a,b,c]=action.split('-');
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
  if(step==='study'&&w.study%60===0)note(v,'今日やったこと　勉強を'+workTime(w.study)+'。');
  if(step&&step!=='study'&&(w.minutes%60===0||w.minutes===workJobs[step]))note(v,'仕事　'+w.minutes+'分の追加勤務を終えた。');
  return true;
 }))return;
 if(action==='switch'&&workDesk(s)&&typeof close==='function')return close();
 if(step==='study'&&s.work.study%60||step&&step!=='study'&&s.work.minutes<workJobs[step])return workTask(step);
 workMenu(step==='study'?'勉強を60分終えました。今日の計'+s.work.study+'分を日記に記録。':'');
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
   withCatStyle(s.coatId,()=>cat(90,126,0,1.65,false,ageOf(s)));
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
