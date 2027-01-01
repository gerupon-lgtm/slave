// No projection moves coins. Rent is always settled at the normal day boundary.
const fireBtn=(key,label,style='')=>btn('fire-'+key,label,style);
function fireLinks(v){
 const label={request:'退職までの予定',leave:'退職までの予定',off:'退職後の家計・復職',return:'退職後の家計・復職の予定'}[v.fire?.mode];
 return fireBtn('menu',label||'退職後の家計を見る','mint');
}
function fireSummary(v){
 if(fireEmployed(v))return '';
 const w=workInfo(v),mode=v.fire.mode;
 let message;
 if(mode==='request'||mode==='leave')message=fireSchedule(v).first+'日目から退職。最後の給与はその朝に受け取ります。';
 else if(mode==='return')message='復職は明日から。'+(w.relief?'今夜の不足 '+w.relief+' コインは免除。':'')+'給料の前払いはありません。';
 else if(fireNeedsHelp(v))message='今夜の家賃まであと '+fireShort(v)+' コイン。就寝前に補い方を選べます。';
 else if(w.rentHelp)message='不足分は明日の手伝い '+workTime(w.rentHelp)+' で補います。';
 else message='退職中。明日の自由時間は基本８時間です。';
 return '<small class="fireNotice">'+message+'</small>';
}
let fireReviewDay=0;
function firePage(title,body){
 display('fire','<section class="fire">'+heading(title)+body+
  (s.relocation?btn('back',fireMovePending(s)?'転勤を先にする':'戻る','link'):row(btn('cash-book','家計簿へ','link'),btn('back','部屋に戻る','link')))+'</section>');
}
function fireMenu(drop=0,mask=0,long=false){
 const f=s.fire,w=workInfo(s),pockets=ledgerInfo(s).pockets;
 const selected=pockets.filter((_,i)=>mask&(1<<i)).map(p=>p.id);
 const q=fireProjection(s,selected,drop);
 const project=(d,b,h)=>'view-'+d+'-'+b+'-'+Number(h);
 const interval=long?[60n,180n]:[30n,90n];
 const mood=q.cashDays>=interval[0]&&q.totalDays>=interval[1];
 const intro='<div class="fireCard">'+workBadge()+'<div><small>今の家賃 '+q.rent+' コインなら</small>'+
  '<b>現金で '+q.cashDays+' 日</b><b>投信も含めて '+q.totalDays+' 日</b></div></div>';
 let body=intro;
 if(f?.mode==='off')body+=fireBtn('return','復職するには','sun');
 if(w.retired)body+=fireBtn('weeks-'+drop+'-'+mask+'-'+Number(long),'直近４週の収支を見る','mint');
 if(f&&!fireEmployed(s)){
  body+=fireSummary(s);
  if(f.mode==='request'||f.mode==='leave')body+=fireBtn('schedule','有休と最終給与の予定');
  if(f.mode==='off'&&fireShort(s))body+=fireBtn('rent','今夜の家賃を確認する');
 }
 body+='<p>ふだんの財布と選んだ貯金 '+q.cash+'<br>投信と端数 '+nyFmt(q.invested)+'<br>合計 '+nyFmt(q.cash*nyScale+q.invested)+' コイン</p>'+
  '<small>転居用の確保分と未入金の報酬は除きます。家賃だけの試算です。売却するまで投信は支払いに使えません。</small>';
 if(pockets.length){
  body+='<h3>試算に含める貯金</h3>'+pockets.map((p,i)=>fireBtn(project(drop,mask^(1<<i),long),
   (selected.includes(p.id)?'✓ ':'')+esc(p.name)+'　'+p.coins,selected.includes(p.id)?'mint':'')).join('')+
   '<small>試算だけで、貯金は動きません。</small>';
 }
 body+='<h3>投信が下がったら？</h3>'+row(...[0,15,30,50].map(n=>fireBtn(project(n,mask,long),
  n?'−'+n+'％':'いま',drop===n?'mint':'')))+
  '<small>今の評価額に下落率を仮に適用。売買も相場の更新も行いません。</small>'+
  '<p>目安　現金 '+interval[0]+'日・合計 '+interval[1]+'日<br>'+(mood?'どちらも届いています。':'目安に届く前でも退職できます。')+'</p>'+
  fireBtn(project(drop,mask,!long),long?'最初の目安に戻す':'半年分も見る');
 if(fireEmployed(s))body+=fireBtn('schedule','退職の手続きへ','sun')+btn('cash-book','会社を続ける');
 if(w.retired)body+=btn('work-menu','今日の自由時間を見る');
 firePage(w.retired?'退職後の家計':'会社を辞めたら',body);
}
function fireWeeksReport(v){
 const periods=fireWeeks(v);
 const section=r=>{
  const range=r.start+'日目の朝から'+(r.partial?'現在':r.end+'日目の朝')+'まで';
  const line=(label,n)=>n?'<small>'+label+'　'+n+'</small>':'';
  return '<h3>第'+r.week+'週'+(r.partial?'（途中）':'')+'</h3><small>'+range+'</small>'+
   '<p>手持ちの収支　<b>'+nySigned(r.cash*nyScale)+'</b><br>総資産の増減　<b>'+nySigned(r.total)+'</b></p>'+
   '<details name="fireWeek"><summary>入出金と投信の内訳</summary>'+
   '<p>収入　'+r.income+line('SNS',r.social)+line('案件の謝礼',r.offer)+line('分配金の受取',r.dividend)+'</p>'+
   '<p>支出　'+r.spent+line('家賃',r.rent)+line('買い物',r.buy)+line('修繕費',r.repair)+line('転居費',r.move)+'</p>'+
   '<p>投信の購入　'+r.invest+'<br>売却の入金　'+r.sell+'<br>投信と端数の増減　'+nySigned(r.funds)+'</p></details>';
 };
 const oldest=periods.at(-1);
 return '<small>退職初日（'+v.fire.since+'日目）の朝の精算後から、７ゲーム日ずつ。単位はコインです。</small>'+
  (periods.length?periods.map(section).join(''):'<p>記録なし</p><small>退職後に記録のそろった期間だけを表示します。</small>')+
  (oldest?.week>1&&periods.length<4?'<small>これより前は記録なし</small>':'')+
  '<p>手持ちはふだんの財布、貯金、転居の確保分の合計です。総資産には投信と端数も含めます。</p>'+
  '<small>売却は投信の取り崩しです。未入金の報酬や再投資分は手持ちに含めません。ここでは下落の試算を使いません。</small>';
}
function fireWeeksPage(drop,mask,long){
 if(!fireRetired(s))return fireMenu();
 firePage('直近４週の収支',fireWeeksReport(s)+
  fireBtn('view-'+drop+'-'+mask+'-'+long,'退職後の家計に戻る','mint'));
}
function fireSchedulePage(){
 const w=eveningInfo(s),plan=fireSchedule(s),applying=fireEmployed(s);
 if(w.retired)return fireMenu();
 if(s.relocation&&!fireMovePending(s))return firePage('引っ越し中です','<p>新居に着いて精算を終えてから、改めて手続きできます。</p>');
 let body='<div class="fireCard"><div><b>'+plan.first+'日目の朝から退職</b><small>最後の給与は '+plan.last+'日目の分。入金は '+plan.first+'日目の朝です。</small></div></div>';
 if(s.fire?.mode!=='leave')body+='<p>今日の勤務はそのまま。今寝ると給与・手当・賞与で '+w.paid+' コイン。'+
  (w.grant?'今夜の精算で有休が１日増えます。':'')+'</p>';
 body+='<h3>'+(s.fire?.mode==='leave'?'今日から':'明日から')+'の予定</h3><p>'+
  (plan.days.length?plan.days.join(' → '):'有休の残りは０日です。')+'</p>'+
  '<small>勤務予定日に有休を１日ずつ消化します。間の休日も含めて基本給は満額。現実の留守では進みません。</small>'+
  '<p>退職後は基本８時間の自由時間。給与は止まり、家賃 '+dwelling(s).rent+' は毎日必要です。役職と勤務実績は残り、家計簿から無料で復職を申し込めます。</p>';
 if(applying){
  if(fireMovePending(s))body+='<p>未出発の転勤があります。取り消すと会社補助は終了し、今の家に残ります。取消料はかかりません。</p>'+
   fireBtn('cancel-transfer','転勤を取り消して退職を申し込む','sun');
  else body+=(wallet(s).offer?'<p>未回答の転勤の打診は終了します。</p>':'')+
   fireBtn('apply','退職を申し込む','sun');
 }
 firePage('退職までの予定',body+(s.relocation?'':fireBtn('menu','試算に戻る')));
}
function fireReturnPage(){
 if(s.fire?.mode!=='off')return fireMenu();
 const w=workInfo(s),short=fireShort(s);
 const first=firstWorkAfter(s,s.day+1);
 const when=first===s.day+1?'明日':'明日から復職。'+workShortDate(s,first);
 firePage('復職するには','<div class="fireCard">'+workBadge()+'<div><b>'+w.rank+'に復職</b><small>日給 '+(gradePay(w,w.gradeIndex))+' コイン／日</small></div></div>'+
  '<p>勤務実績 '+w.service+'日'+(w.nextRank?'　'+w.nextRank+'まであと '+w.untilRank+'勤務日':'')+
  '<br>有休０日　次の付与まで10勤務日</p>'+
  '<p>'+when+'は在宅勤務の予定。始業前なら出社に変更できます。初めの給料は復職した日の翌朝です。</p>'+
  '<p>今夜の家賃 '+dwelling(s).rent+' のうち '+(dwelling(s).rent-short)+' を支払い'+
  (short?'、不足 '+short+' は免除。管理会社の手伝いはありません。':'ます。')+'</p>'+
  fireBtn('book-'+short,'無料で復職を申し込む','sun')+fireBtn(fireReviewDay===s.day?'rent':'menu','まだ決めない'));
}
function fireRentMenu(){
 if(!fireRetired(s))return fireMenu();
 if(typeof menu!=='undefined'&&menu==='day')fireReviewDay=s.day;
 const short=fireShort(s),rent=dwelling(s).rent;
 let body='<div class="fireCard"><div><b>今夜の家賃 '+rent+' コイン</b><small>ふだんの財布 '+wallet(s).coins+'　不足 '+short+'</small></div></div>';
 const chosen=s.fire.mode==='return'||!short||s.fire.choice===short;
 if(chosen)body+='<p>'+(short?fireSummary(s):'家賃を払えるようになりました。')+'</p>';
 if(short&&s.fire.mode==='off'){
  const bonus=livingBonus(s);
  body+='<h3>管理会社を手伝う</h3><p>今夜は '+(rent-short)+' を払い、明日は書類整理に '+short+'時間。残り '+workTime(480-60*short+bonus)+'。追加の請求や入金はありません。</p>'+
   fireBtn('help-'+short,'今夜だけ手伝いで補う','mint');
  const pockets=ledgerInfo(s).pockets.filter(p=>p.coins);
  if(pockets.length)body+='<h3>貯金から移す</h3>'+pockets.map(p=>fireBtn('move-'+p.id,esc(p.name)+'　'+p.coins)).join('');
  const held=s.nyasa?.funds.map((f,i)=>f.units!=='0'?fireBtn('sell-'+i,nyFunds[i].short+'　売却額を確認'):'').join('');
  if(held)body+='<h3>投信を売る</h3>'+held;
  body+=fireBtn('return','復職で不足分を免除する')+
   '<small>就寝するまで日付と相場は進みません。成立した売却や振替は、就寝をやめても残ります。</small>';
 }
 if(chosen&&fireReviewDay===s.day)body+=fireBtn('review','就寝の確認に戻る','sun');
 firePage('今夜の家賃',body);
}
function fireAction(id){
 const key=id.slice(5),[action,arg,extra,more]=key.split('-');
 if(key==='menu'){fireReviewDay=0;return fireMenu()}
 if(action==='view')return fireMenu(Number(arg),Number(extra),more==='1');
 if(action==='weeks')return fireWeeksPage(Number(arg),Number(extra),Number(more));
 if(key==='schedule')return fireSchedulePage();
 if(key==='return')return fireReturnPage();
 if(key==='review'&&fireReviewDay===s.day&&!fireNeedsHelp(s))return reflection();
 if(key==='rent')return fireRentMenu();
 if(action==='sell'&&fireShort(s))return nyasaAction('nyasa-short-'+arg);
 if(action==='move'||action==='use'){
  const p=ledgerInfo(s).pockets.find(item=>item.id===+arg);
  if(!p)return fireRentMenu();
  const n=Math.min(fireShort(s),Number(p.coins));
  if(!n)return fireRentMenu();
  if(action==='move')return firePage('家賃に充てる？','<p>'+esc(p.name)+'から '+n+' コインをふだんの財布へ移します。</p>'+
   fireBtn('use-'+p.id+'-'+n,'振り替える','sun')+fireBtn('rent','やめておく'));
  if(n!==Number(extra))return fireRentMenu();
  if(financeCommit(v=>transferCoins(v,p.id,n,false)))fireRentMenu();
  return;
 }
 if(action==='book'||action==='help'){
  if(+arg!==fireShort(s))return fireRentMenu();
  if(!financeCommit(v=>fireChoice(v,action==='book'?'return':'help',+arg)))return;
  if(fireReviewDay===s.day)return reflection();
  return fireMenu();
 }
 if(['apply','cancel-transfer'].includes(key)&&financeCommit(v=>fireChoice(v,key)))fireMenu();
}
