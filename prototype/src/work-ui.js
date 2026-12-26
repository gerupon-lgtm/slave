// Work uses the same paused game dialog and durable transaction as the household.
function workTime(n){
 return (n>=60?Math.floor(n/60)+'時間':'')+(n%60||!n?n%60+'分':'');
}
function workButton(action,label,style=''){
 return btn('work-'+action,label,style);
}
function workPage(title,body,home=false,back='部屋に戻る'){
 const links=row(home?btn('estate-menu','住まいと家計','link'):workButton('menu','勤務予定に戻る','link'),
  btn('back',back,'link'));
 display('work','<section class="work">'+heading(title)+body+links+'</section>');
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
function workWeekBar(w){
 let leave=w.leave+w.grant-Number(w.automatic);
 return '<ol class="workWeek" aria-label="今日から７日間の予定">'+workWeek.map((_,i)=>{
  let place=i?workWeek[(w.slot+i)%7]:w.place;
  if(i&&w.retired)place=s.fire.mode==='return'?workWeek[i-1]:'退職';
  if(i&&['request','leave'].includes(s.fire?.mode)){
   if(!leave)place='退職';
   else if(place!=='休日'){place='有休';leave--}
  }
  if(place==='退職中')place='退職';
  return '<li'+(!i?' aria-current="date"':'')+'><small>'+(i?s.day+i:'今日')+'</small>'+place+'</li>';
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
  const sheet=v.company?.week??v.company?.minutes.at(-1);
  if(sheet?.day===v.day){
   if(sheet.kind==='seat')return '空き箱にすとん。同僚「部長専用席、今日も好評ですね」';
   if(sheet.kind==='lap')return '膝に乗って、すぐにすやすや。上司「部長がお休みの間に、次の議題です」';
   if(sheet.kind==='bed')return '寝床に丸くなった姿が画面の端に。同僚「本日は有休ですね」';
  }
  return [
   '', '名前を紹介した。上司「'+name+'さん、次はお顔もぜひ」',
   '箱にすっぽり。同僚「本日から検品主任ですね」',
   '同僚「議事録係長、ご意見ありがとうございます」',
   '上司「係長の声、よく聞こえますね」　返事はゴロゴロ。',
   '椅子の上ですやすや。同僚「'+name+'部長、お休みです。先輩、立ったままですか？」'
  ][w.seen];
 }
 return 'パソコンを閉じたら、'+name+'が机の下からじゃらしを引きずってきた。';
}
function workReply(reason){
 return {cat:'「いいですね。今日はふたりでのんびりどうぞ」',clinic:'「こちらは大丈夫です。気をつけて」',
  personal:'「了解です。ゆっくり休んでください」'}[reason];
}
function workMenu(){
 const w=workInfo(s),before=w.duty&&w.phase==='ready',shift=['shift','reply'].includes(w.phase);
 const money='基本給 '+w.salary+' ＋ 手当 '+w.extra+' ＋ 賞与 '+w.bonus;
 let body='<div class="workTop">'+workBadge()+'<div><b>'+s.day+'日目　'+w.place+(before?'予定':'')+'</b>'+
  '<span>自由時間　残り '+workTime(w.remaining)+'</span>'+
  (w.editSpent?'<small>編集・猫の仕事に '+workTime(w.editSpent)+' 使用</small>':'')+'</div></div>'+workWeekBar(w)+
  '<p class="workPay">翌朝の収入　<b>＋'+w.paid+'</b> コイン<br><small>'+money+'</small></p>';
 if(w.promotion||w.grant)body+='<p class="workHint">このまま寝ると '+[w.promotion&&w.promotion+'に昇進',w.grant&&'有休＋１日'].filter(Boolean).join(' ・ ')+'</p>';
 if(before){
  body+=workButton('start',w.place==='在宅'?'机で仕事を始める':'会社へ行く','sun')+
   row(workButton('change',w.place==='在宅'?'今日は出社にする':'今日は在宅にする'),
    workButton('leave','有休を申請する'))+
   '<small>'+(w.switched?'今日だけ'+w.place+'に変更。':'勤務は自動。変更は始業前だけ。')+'明日は'+w.tomorrow+'です。</small>';
 }else if(w.retired){
  body+='<p class="workScene">'+(s.fire.mode==='return'?'明日は在宅勤務。今夜の給与はありません。':
   '今日の予定は自由です。残り時間がなくても、猫とはいつでも遊べます。')+'</p>';
  if(s.fire.help)body+='<small>今日は管理会社の手伝いで '+s.fire.help+'時間使いました。</small>';
 }else if(w.automatic){
  body+='<p class="workScene">退職前の有休です。今日は基本給を満額受け取り、今夜の就寝で１日消化します。</p>';
 }else if(!w.duty){
  body+='<p class="workScene">'+esc(w.reason?'上司'+workReply(w.reason):s.name+'と二度寝。今日も基本給は満額。')+'</p>'+
   '<small>勤務実績は増えず、残業もありません。明日は'+w.tomorrow+'。</small>';
 }else{
  body+='<p class="workScene">'+esc(workScene(w))+'</p>';
  if(shift){
   if(s.company?.peer?.spoken===s.day)body+='<p>'+companyPeer(s)+'「先日の会議の子、今日も元気ですか？」</p>';
   if(w.phase==='shift'){
    if(w.place==='在宅'&&w.seen===5)body+='<small>部長にどの席を勧めよう？</small>'+
     row(workButton('seat-box','空き箱'),workButton('seat-lap','膝の上'),workButton('seat-bed','寝床'));
    body+=workButton('scene',w.place==='在宅'?(w.seen?'会議を続ける':'会議で猫を紹介する'):'仕事に集中する','mint');
   }
   body+=workButton('finish','勤務終了まで進める','sun')+
    '<small>勤務中です。明日は'+w.tomorrow+'。定時で終えても日付は進みません。</small>';
  }
  if(w.place==='出社'&&typeof watchLinks==='function')body+=watchLinks(s);
 }
 if(!shift){
  const unfinished=w.job&&!w.stopped&&w.minutes<workJobs[w.job];
  if(w.duty&&!w.job)body+=workButton('after','定時後の仕事を選ぶ','mint');
  if(unfinished)body+=workButton('do-'+w.job,'仕事の続き　'+w.minutes+'／'+workJobs[w.job]+'分','mint');
  if(w.job&&!unfinished)body+='<p>追加勤務'+(w.stopped?'を切り上げた':'を終えた')+'　'+w.minutes+'分</p>';
  const rest=60-w.study%60;
  if(w.remaining>=rest)body+=workButton('do-study',(rest===60?'勉強する':'勉強の続き')+'　'+rest+'分');
  else body+='<small>勉強にはあと'+(rest-w.remaining)+'分必要です。猫とはいつでも遊べます。</small>';
 }
 body+=workButton('history',w.rank+'　勤務実績 '+w.service+'日　有休 '+w.leave+'日 ›')+
  '<small>'+(w.credit?'今日は勤務実績の対象です。':w.duty?'お世話・遊び・勤務の一場面で実績に。':
    w.retired?'以前の役職と勤務実績は復職後も続きます。':'休日・有休も給料が入ります。')+'</small>';
 if(typeof fireLinks==='function')body+=fireLinks(s);
 if(typeof companyLinks==='function')body+=companyLinks(s);
 workPage('仕事と勤務予定',body,true);
}
function workHistory(){
 const w=workInfo(s);
 const letters=w.letters.map(({day,cat},i)=>'<p class="workScene">'+day+'日目　<b>'+workRanks[i+1]+'に任命</b><br>'+
  (cat?'上司と'+esc(cat)+'の肉球の連名。':'上司からお祝いのひと言。')+'</p>').reverse();
 workPage('勤務記録', '<div class="workTop">'+workBadge()+'<div><b>'+w.rank+'　勤務実績 '+w.service+'日</b>'+
  '<span>'+(w.retired?'復職時の':'')+'基本給 '+(8+workRankIndex(w.service))+' コイン／日</span></div></div>'+
  (w.seen?'<p>社内での呼び名　'+esc(workCatTitle(w,s.name))+'</p>':'')+
  '<p>今日の勉強 '+w.study+'分　追加勤務 '+w.minutes+'分'+(w.editSpent?'　編集 '+w.editSpent+'分':'')+'</p>'+
  '<h3>次の節目まで</h3><p>'+(w.nextRank?w.nextRank+'まで あと'+w.untilRank+'勤務日<br>':'')+
  '賞与まで あと'+w.untilBonus+'勤務日<br>有休 '+w.leave+'日　次の付与まで '+w.untilLeave+'勤務日</p>'+
  '<small>勤務実績は翌朝に１日分まで。20勤務日ごとにその日の基本給２日分が賞与に。10勤務日ごとに有休１日、上限３日です。</small>'+
  (letters.length?'<h3>届いた辞令</h3>'+letters.join(''):''));
}
function workLeave(reason){
 const w=workInfo(s);
 if(!w.duty||w.phase!=='ready'||!w.leave){
  const why=!w.duty?'今日はもうお休みです。':w.phase!=='ready'?'勤務開始後は申請できません。':
   'まだ有休がありません。あと'+w.untilLeave+'勤務日で１日もらえます。';
  return workPage('有休の申請','<p>'+why+'</p>');
 }
 if(!reason)return workPage('有休を申請する','<p>今日の勤務を１日だけ休めます。理由は任意です。</p>'+
  Object.entries(workReasons).map(([id,label])=>workButton('reason-'+id,label)).join(''));
 workPage('今日は休みにする？','<p class="workScene">有休 '+w.leave+'日 → '+(w.leave-1)+'日<br>自由時間　'+
  workTime(w.remaining)+' → '+workTime(w.remaining+180)+'</p><p>基本給は満額。勤務実績は増えません。明日は予定どおり'+w.tomorrow+'です。</p>'+
  (w.editSpent?'<small>編集・猫の仕事に使った '+workTime(w.editSpent)+' は引き継ぎます。</small>':'')+
  '<p>理由　'+workReasons[reason]+'</p>'+workButton('approve-'+reason,'今日は休む','sun')+workButton('leave','理由を選び直す'));
}
function workAfter(){
 const w=workInfo(s);
 if(!w.duty||w.job)return workMenu();
 workPage('定時で終える？','<p>残り '+workTime(w.remaining)+'。定時でも基本給は満額です。</p>'+
  workButton('do-home','家で追加１件　60分　＋１','mint')+workButton('do-overtime','残業２件　120分　＋２')+
  '<small>追加はどちらか１種類。進めた時間だけ使い、完了した60分ごとに翌朝１コイン。</small>');
}
function workTask(kind){
 const w=workInfo(s),study=kind==='study',limit=workJobs[kind];
 if(!study&&(!w.duty||w.stopped||w.job&&w.job!==kind))return workMenu();
 const done=study?w.study%60:w.minutes,left=limit-done;
 if(!left)return workMenu();
 const label={home:'家で追加１件',overtime:'残業２件',study:'勉強'}[kind];
 const desk=kind!=='overtime'||w.place==='在宅'||w.phase==='done';
 const text=desk?(done?s.name+'が足元でひと声。少し休もうかな。':'机を空けたら、すかさず'+s.name+'が前足を置いた。'):
  (done?'鞄の中に猫じゃらし。朝、しまってくれたのかな。':'会社で資料を仕上げてから帰ろう。');
 let body='<p class="workScene">'+esc(text)+'</p><p>自由時間　残り '+workTime(w.remaining)+
  '<br>'+label+'　'+done+'／'+limit+'分</p>'+
  '<small>'+(study?'勉強は手当・実績の対象外。':'手当は完了した60分ごとに＋１。')+
  '途中で休めます。やり残しは就寝まで。</small>';
 if(!w.remaining)body+='<p>自由時間は使い切りました。猫とはいつでも遊べます。</p>';
 else if(w.remaining<left&&!done)body+='<p>始めるにはあと'+(left-w.remaining)+'分必要です。</p>';
 else{
  const amounts=[10,20,30,40,50,60].filter(n=>n<=left&&n<=w.remaining);
  if(left>60&&left<=w.remaining)amounts.push(left);
  body+='<h3>どれだけ進める？</h3><div class="workTimes">'+amounts.map(n=>workButton('tick-'+kind+'-'+n,n+'分',n===left?'mint':'')).join('')+'</div>';
 }
 if(done&&!study)body+=workButton('stop','今日はここまでにする');
 workPage(label,body,false,done?'中断して戻る':'部屋に戻る');
}
function workAction(id){
 const action=id.slice(5);
 if((action==='start'||action==='after'&&workInfo(s).phase==='ready')&&typeof offerLastChance==='function'&&offerLastChance(s))return offerWorkWarning();
 if(action==='menu')return workMenu();
 if(action==='history')return workHistory();
 if(action==='leave')return workLeave();
 if(action.startsWith('reason-')&&Object.hasOwn(workReasons,action.slice(7)))return workLeave(action.slice(7));
 if(action==='after')return workAfter();
 if(action.startsWith('do-')&&Object.hasOwn(workJobs,action.slice(3)))return workTask(action.slice(3));
 const step=action.startsWith('tick-')?action.split('-')[1]:'';
 if(['start','scene','finish'].includes(action)||action.startsWith('seat-')||step){
  const why=housingBlock(s);
  if(why)return workPage('ひと区切りついたら','<p>'+esc(why.replace('「住まい」','「仕事」'))+'</p>');
 }
 if(!financeCommit(v=>{
  if(!workChange(v,action))return false;
  const w=workInfo(v);
  if(action.startsWith('approve-')){
   deferOffer(v);
   note(v,'有休　'+workReply(w.reason));
  }
  if(action==='scene'||action==='finish'||action.startsWith('seat-'))note(v,'仕事　'+workScene(w,v));
  if(step==='study'&&w.study%60===0)note(v,'今日やったこと　勉強を'+workTime(w.study)+'。');
  if(step&&step!=='study'&&(w.minutes%60===0||w.minutes===workJobs[step]))note(v,'仕事　'+w.minutes+'分の追加勤務を終えた。');
  return true;
 }))return;
 if(step==='study'&&s.work.study%60||step&&step!=='study'&&s.work.minutes<workJobs[step])return workTask(step);
 workMenu();
}
