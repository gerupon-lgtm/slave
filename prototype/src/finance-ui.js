// Check and store both sides of each transaction before displaying the result.
function financeCommit(change,errorMenu='financeError'){
 const draft=JSON.parse(JSON.stringify(s));
 if(change(draft)===false)return false;
 if(!valid(draft)||(!trial&&!save(true,draft))){
  if(typeof interruptedSave==='function'&&interruptedSave()){showSaveConflict();return false}
  display(errorMenu,heading('変更を保存できませんでした')+
   '<p>'+esc(problem||'記録の内容を確認してください。')+'</p><p>変更前の財布と持ち物を保っています。</p>'+
   btn('menu','設定と保存へ','mint')+btn('back','部屋に戻る'));
  return false;
 }
 for(const k of Object.keys(s))if(!Object.hasOwn(draft,k))delete s[k];
 if(typeof holidayViews!=='undefined'&&s.holidayPlay?.hobby==='tv'&&holidayActive(s)&&
    draft.holidayPlay?.hobby==='tv'&&draft.day===s.day&&holidayActive(draft))
  holidayViews.set(draft.holidayPlay,holidayView(s.holidayPlay));
 Object.assign(s,draft);
 return true;
}
function shortCoins(n){
 const str=String(n);
 if(str.length<=8)return str;
 const scale=Math.floor((str.length-1)/4),units=['','万','億','兆','京','垓'];
 return units[scale]?str.slice(0,-4*scale)+units[scale]+'台':str.slice(0,3)+'…（'+str.length+'桁）';
}
function coinDisplay(n){
 const exact=BigInt(n).toLocaleString('ja-JP');
 return String(n).length<=8?exact:'<details class="fullCoins" name="coins"><summary>'+shortCoins(n)+' ・全桁</summary>'+exact+'</details>';
}
function overnightSummary(){
 const sns=pendingGameIncome(s),w=eveningInfo(s),rent=dwelling(s).rent-(w.relief||0),extra=livingBonus(s),expiry=livingExpiry(s);
 const snsLabel=sns&&socialAvailable(s)?'SNS（過去の投稿）':'SNS入金予定';
 const review=w.closing?.review;
 const payLabel=w.allowance?'給与（資格手当'+w.allowance+'込み）':w.place==='休日'||w.place==='有休'?'基本給（'+w.place+'も満額）':'給与';
 return (typeof fireSummary==='function'?fireSummary(s):'')+'<div class="payNote"><strong>翌朝の差引　'+(w.paid+sns>=rent?'＋':'')+(w.paid+sns-rent)+'コイン</strong>'+
  '<small>'+payLabel+' ＋'+w.salary+(sns?'　'+snsLabel+' ＋'+sns:'')+(w.extra?'　手当 ＋'+w.extra:'')+(w.bonus?'　賞与 ＋'+w.bonus:'')+'　家賃 −'+rent+'（コイン）</small>'+
  (w.duty?'<small>'+(w.credit?(s.work?.phase==='ready'?'自動勤務 ＋１日':'勤務実績 ＋１日'):'今日は勤務実績の加算なし')+
   (w.promotion?'　昇進打診　'+w.promotion:'')+(w.grant?'　有休 ＋１日':'')+'</small>':'')+
  '<small>明日は'+w.tomorrow+(review?'　査定 '+review.grade+(review.recovered?'・延期１日解消':''):'')+
   (extra?'　家電で自由時間 ＋'+extra+'分':'')+'</small>'+
  (expiry?'<small>'+esc(expiry)+'</small>':'')+'</div>';
}
const cashBtn=(action,title,style='')=>btn('cash-'+action,title,style);
const cashBack=()=>cashBtn('book','家計簿に戻る','link');
function cashPage(title,body,route){
 display('finance','<section class="estate cash">'+heading(title)+body+'</section>',route);
}
function balanceCard(){
 const b=wallet(s),rent=dwelling(s).rent;
 return '<div class="cashCard"><small>ふだんの財布</small><b>'+coinDisplay(b.coins)+'コイン</b>'+
  '<div>家賃 '+rent+'コインを残すと '+coinDisplay(unreserved(s))+'コイン</div></div>';
}
function cashRows(rows){
 if(!rows.length)return '<p>まだ明細がありません。</p>';
 return '<ol class="cashEntries">'+rows.map(r=>{
  const [,day,date,kind,n,label,id]=r;
  const title=kind==='salary'&&label===ledgerKinds.salary?'給与（1日分）':label;
  const direction=pocketNames.includes(kind)?'shift':payTypes.includes(kind)||kind==='sell'?'income':'bill';
  const sign=direction==='shift'?(kind==='take'?'← ':'→ '):direction==='income'?'＋':'−';
  return '<li><span><small>'+day+'日目　'+date.slice(5).replace('-','/')+'</small>'+
   (direction==='shift'?ledgerKinds[kind]+' ・':'')+esc(title)+'</span><b class="'+direction+'">'+sign+coinDisplay(n)+'コイン</b></li>';
 }).join('')+'</ol>';
}
function cashCompare(date,rows){
 const info=monthlyIncome(s,date,rows);
 const closed=date<gameDate(s).slice(0,7);
 return '<p>下僕の月収 '+coinDisplay(info.salary)+'コイン<br>給与対象 '+info.days+'日'+(closed?'':'（集計中）')+'</p>'+
  info.cats.map(x=>'<div class="payNote"><b>'+esc(x.name)+'　'+coinDisplay(x.total)+'コイン</b>'+
   '<small>ビュー報酬 '+coinDisplay(x.social)+'コイン ・ 謝礼 '+coinDisplay(x.offer)+'コイン</small>'+
   (closed&&x.ahead?'<small>下僕より '+coinDisplay(x.difference)+'コイン多い！</small>':'')+'</div>').join('');
}
function cashReports(deposit){
 const f=ledgerInfo(s),list=f.reports||[];
 const reportCard=r=>'<div class="payNote"><strong>'+r.start+' の精算</strong>'+
   '<small>＋'+coinDisplay(r.views)+' ビュー　入金 '+coinDisplay(r.coins)+'コイン</small>'+
   (r.saved?'<small>うち振り分け '+coinDisplay(r.saved)+'コイン</small>':'')+'</div>';
 if(deposit)return cashPage('SNSの入金',reportCard(deposit)+
  '<p>'+gameLabel(deposit.end)+'の朝に入金済み</p>'+
  cashBtn('reports','すべての精算を見る','mint')+cashBtn('book','家計簿を見る')+btn('notice-list','お知らせに戻る','link'));
 cashPage('SNSの反響と入金',
  (f.first||[]).map(x=>'<h3>'+x.date+'　初めて下僕の月収を超えた</h3>'+cashCompare(x.date,ledgerMonths(s))).join('')+
  (list.length?list.slice().reverse().map(reportCard).join(''):
   '<p>投稿の反響はゲームの翌朝に届きます。</p>')+
  (s.legacyDates?.reports?.length?'<h3>更新前の記録</h3>'+s.legacyDates.reports.slice().reverse().map(r=>'<p>'+r.start+'　入金 '+coinDisplay(r.coins)+'コイン</p>').join(''):'')+
  cashBtn('months','月ごとの収支')+btn('social-menu','SNSへ')+cashBack());
}
function cashWallets(){
 const f=ledgerInfo(s);
 const boxes=f.pockets.map(p=>cashBtn('pocket-'+p.id,'<b>'+esc(p.name)+'</b><span>'+shortCoins(p.coins)+'コイン</span>'+
  (p.goal?'<small>目標 '+shortCoins(p.goal)+'コイン'+(BigInt(p.coins)>=BigInt(p.goal)?'　達成！':'')+'</small>':''),'property')).join('');
 return cashPage('お財布の一覧',balanceCard()+'<h3>目的別の財布　'+f.pockets.length+' / 3</h3>'+boxes+
  (f.pockets.length<3?cashBtn('new','＋ 財布を作る','mint'):'')+(f.pockets.length?cashBtn('rules','自動振り分け'):'')+cashBack(),cashWallets);
}
function cashBook(){
 const f=ledgerInfo(s),w=workInfo(s);
 if(s.gameStart&&(!trial||lifeReplay())){
  const report=s.social?.report;
  return cashPage('家計簿',balanceCard()+
   '<div class="cashLine"><span>手持ち合計</span><b>'+coinDisplay(coinsOnHand(s))+'コイン</b></div>'+
   (moveReserve(s)?'<p>うち転居用 '+coinDisplay(moveReserve(s))+'コイン（SNS '+coinDisplay(f.reserve.social)+'コイン）</p>':'')+
   cashBtn('wallets','お財布の一覧・振り分け','mint')+
   row(cashBtn('mornings','お金の履歴'),cashBtn('months','月ごとの収支'))+
   cashBtn('reports','SNSの反響と入金'+(report?'　＋'+shortCoins(report.coins)+'コイン':''))+
   (typeof fireLinks==='function'?fireLinks(s):'')+btn('phone','スマホに戻る','link'),cashBook);
 }
 const boxes=f.pockets.map(p=>cashBtn('pocket-'+p.id,'<b>'+esc(p.name)+'</b><span>'+shortCoins(p.coins)+'コイン</span>'+
  (p.goal?'<small>目標 '+shortCoins(p.goal)+'コイン'+(BigInt(p.coins)>=BigInt(p.goal)?'　達成！':'')+'</small>':''),'property')).join('');
 cashPage('家計簿',balanceCard()+
  '<div class="cashLine"><span>手持ち合計</span><b>'+coinDisplay(coinsOnHand(s))+'コイン</b></div>'+
  row(btn('work-menu',w.place+' ・残り'+workTime(w.remaining),'mint'),btn('living-menu','猫の暮らし','mint'))+
  (moveReserve(s)?'<p>転居費として確保中 '+coinDisplay(moveReserve(s))+'コイン（うちSNS '+coinDisplay(f.reserve.social)+'コイン）。手持ちに含みます。</p>':'')+
  (s.social?'<small>未使用のSNS収益 '+coinDisplay(availableSocial(s))+'コイン　入金待ち '+coinDisplay(s.social.posts.reduce((n,p)=>n+BigInt(socialReward(p.channel,p.views,p.edition)-p.paid),0n))+'コイン</small>':'')+
  nyasaSummary(s)+row(socialLinks(s),nyasaLinks(s))+
  (typeof fireLinks==='function'?fireLinks(s):'')+
  companyLinks(s)+btn('watch-menu','機材と見守り')+noticeLinks(s)+
  (s.social?row(cashBtn('reports','反響と入金'),btn('fan-menu','事務所の受取箱'))+btn('privacy-menu','住まいの相談'):'')+
  '<h3>目的別の財布　'+f.pockets.length+' / 3</h3>'+boxes+
  row(f.pockets.length<3?cashBtn('new','＋ 財布を作る'):'',f.pockets.length?cashBtn('rules','自動振り分け'):'')+
  '<h3>最近の動き</h3>'+cashRows(f.rows.slice(-10).reverse())+
  row(cashBtn('history-all-0','もっと見る'),cashBtn('months','月ごとの収支'))+
  btn('estate-menu','住まいと家計へ','mint')+btn('back','部屋に戻る','link'));
}
function cashMornings(day=0){
 const f=ledgerInfo(s),list=f.closings||[];
 const item=list.find(r=>r.day===day);
 if(item){
  const entries=f.rows.filter(r=>r[0]>item.from&&r[0]<=item.to);
  return cashPage(item.day+'日目の夜の精算','<p>'+gameLabel(item.date)+' → 翌朝</p>'+
   '<div class="cashCard">手持ち合計<b>'+coinDisplay(item.before)+' → '+coinDisplay(item.after)+'コイン</b></div>'+
   (entries.length?cashRows(entries):'<p>この日の入出金はありません。</p>')+
   cashBtn('mornings','お金の履歴に戻る','mint')+cashBack());
 }
 return cashPage('お金の履歴',row(cashBtn('history-all-0','全ての明細'),cashBtn('months','月ごとの収支'))+
  '<h3>寝てから朝までの収支</h3>'+
  (list.length?list.slice().reverse().map(r=>{
    const diff=coinDifference(r.after,r.before);
    return cashBtn('mornings-'+r.day,workShortDate(s,r.day)+' '+r.day+'日目　'+(BigInt(diff)>0n?'＋':'')+shortCoins(diff)+'コイン');
   }).join(''):'<p>朝に精算した給料や家賃がここに残ります。</p>')+
  '<small>ゲームの直近30日分。日中の買い物や過去の記録は「全ての明細」から。</small>'+cashBack());
}
function cashHistory(filter='all',page=0){
 const groups={all:'すべて',in:'収入',out:'支出',move:'振替',fund:'投信'};
 const rows=ledgerInfo(s).rows.filter(r=>filter==='all'||(filter==='in'?payTypes:filter==='out'?billTypes:filter==='fund'?investments:pocketNames).includes(r[3])).reverse();
 const link=(kind,n,label)=>cashBtn('history-'+kind+'-'+n,label,kind===filter&&!n?'mint':'');
 cashPage('家計の明細',row(...Object.entries(groups).map(([k,label])=>link(k,0,label)))+
  cashRows(rows.slice(page*20,page*20+20))+
  row(page?link(filter,page-1,'新しい20件'):'',rows.length>20*(page+1)?link(filter,page+1,'前の20件'):'')+
  '<small>振替はふだんの財布から見た方向です。収入と支出には加えません。</small>'+cashBack());
}
function cashMonths(){
 const totals=ledgerMonths(s),dates=[...new Set(totals.map(r=>r[0]))];
 cashPage('月ごとの収支（コイン）','<p>ゲームの月ごとに集計。給料は家賃を引く前の額です。</p>'+
  (dates.length?dates.map((date,i)=>{
   const rs=totals.filter(r=>r[0]===date);
   const sum=kinds=>rs.filter(r=>kinds.includes(r[1])).reduce((n,r)=>n+BigInt(r[3]),0n);
   return '<details name="ledger-month" '+(i?'':'open')+'><summary>'+date+'　収入 '+shortCoins(sum(payTypes))+'　支出 '+shortCoins(sum(billTypes))+'</summary>'+
    cashCompare(date,rs)+
    rs.map(r=>'<div class="cashLine"><span>'+ledgerKinds[r[1]]+(r[2]?'　'+esc(r[5])+' #'+r[2]:'')+'</span><b>'+coinDisplay(r[3])+'</b></div>').join('')+'</details>';
  }).join(''):'<p>まだ入出金がありません。</p>')+cashBack());
}
const cashInput=(id,label,value='',number=true)=>'<label>'+label+'<input id="cash-'+id+'" '+(number?'inputmode="numeric" maxlength="50"':'maxlength="40"')+' autocomplete="off" value="'+esc(value)+'"></label>';
function cashEdit(p){
 cashPage(p?'財布の設定':'財布を作る',cashInput('name','財布の名前（20文字まで）',p?.name||'',false)+
  cashInput('goal','目標コイン数（空欄でも可）',p?.goal||'')+'<div id="cash-error" role="alert"></div>'+
  cashBtn('save-'+(p?.id||0),p?'保存する':'この名前で作る','sun')+cashBack());
}
function pocketView(p){
 const id=p.id;
 cashPage(esc(p.name),'<div class="cashCard"><small>貯まった額</small><b>'+coinDisplay(p.coins)+'コイン</b>'+
  (p.goal?'目標 '+coinDisplay(p.goal)+'コイン　'+(BigInt(p.coins)>=BigInt(p.goal)?'達成！':'あと '+coinDisplay(coinDifference(p.goal,p.coins))+'コイン'):'目標なし')+'</div>'+
  '<p>ふだんの財布　'+coinDisplay(wallet(s).coins)+'コイン</p>'+cashInput('amount','移すコイン')+
  '<div id="cash-error" role="alert"></div>'+row(cashBtn('put-'+id,'ここへ貯める','mint'),cashBtn('take-'+id,'ふだんへ戻す'))+
  cashBtn('wallets','財布の一覧に戻る')+cashBtn('rules','自動振り分け')+cashBtn('edit-'+id,'名前と目標を変える')+cashBtn('close-'+id,'財布を閉じる','link')+cashBack(),{key:'pocket-'+id});
}
function readCoins(id){
 const raw=$('cash-'+id).value.trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296));
 return /^\d{1,50}$/.test(raw)?coinValue(BigInt(raw)):null;
}
function showCashError(msg){$('cash-error').textContent=msg}
function movePreview(p,put,closeWallet=false){
 const n=closeWallet?p.coins:readCoins('amount'),balance=wallet(s).coins;
 if(!closeWallet&&(!n||BigInt(n)>BigInt(put?balance:p.coins)))return showCashError('残高の範囲で、１コイン以上の整数を入力してください。');
 const delta=BigInt(n)*(put?1n:-1n),after=coinValue(BigInt(balance)-delta);
 const rules=s.finance.rules.filter(r=>r.id===p.id);
 cashPage(closeWallet?'財布を閉じますか？':'振替の確認',
  '<p>ふだん　'+coinDisplay(balance)+' → '+coinDisplay(after)+'コイン</p><p>'+esc(p.name)+'　'+coinDisplay(p.coins)+' → '+coinDisplay(coinValue(BigInt(p.coins)+delta))+'コイン</p>'+
  (after<dwelling(s).rent?'<p>次の家賃は '+dwelling(s).rent+'コインです。</p>':'')+
  (closeWallet?'<p>残金はふだんの財布へ戻ります。明細は残ります。</p>'+rules.map(r=>'<p>停止　'+ruleLabel(r)+'</p>').join(''):'')+
  cashBtn((closeWallet?'drop':put?'deposit':'withdraw')+'-'+p.id+'-'+n,closeWallet?'残金を戻して閉じる':'振り替える','sun')+
  cashBtn('pocket-'+p.id,'やめる'));
}
function ruleLabel(r){
 return ledgerKinds[r.source]+'から '+r.value+(r.percent?'％':'コイン')+(r.stop?' ・目標で停止':'');
}
function cashRules(){
 const f=ledgerInfo(s);
 if(!f.pockets.length)return cashBook();
 cashPage('自動振り分け','<p>次の家賃を残して、上から順に振り替えます。設定は次の入金から有効です。</p>'+
  f.rules.map((r,i)=>{
   const action=(act,label)=>cashBtn(act+'-'+i,label);
   return '<div class="cashRule"><strong>'+(i+1)+'　'+esc(f.pockets.find(p=>p.id===r.id).name)+'</strong><p>'+
    ruleLabel(r)+(r.active?'':' ・停止中')+'</p>'+
    row(i?action('up','↑'):'',i+1<f.rules.length?action('down','↓'):'',action('pause',r.active?'休止':'再開'),action('modify','変更'),action('remove','解除'))+'</div>';
  }).join('')+(f.rules.length<payTypes.length*f.pockets.length?cashBtn('modify-new','＋ 振り分けを追加','mint'):'')+cashBack());
}
function ruleForm(i){
 const f=ledgerInfo(s),r=f.rules[i];
 const option=(v,t,on)=>'<option value="'+v+'"'+(on?' selected':'')+'>'+esc(t)+'</option>';
 const select=(id,title,options)=>'<label>'+title+'<select id="cash-'+id+'">'+options+'</select></label>';
 cashPage('入金から貯める',
  select('source','入金の種類',payTypes.map(k=>option(k,ledgerKinds[k],r?.source===k)).join(''))+
  select('target','貯める財布',f.pockets.map(p=>option(p.id,p.name,p.id===r?.id)).join(''))+
  select('unit','分け方',option('coin','定額',!r?.percent)+option('pct','割合（％）',r?.percent))+
  cashInput('value','コイン数または割合',r?.value??1)+
  '<label><input type="checkbox" id="cash-stop" '+(r?.stop?'checked':'')+'> 目標に達したら停止する</label>'+
  '<div id="cash-error" role="alert"></div>'+cashBtn('checkrule-'+i,'次の入金で試算','mint')+cashBtn('rules','戻る'));
}
function rulePreview(i){
 const r={id:Number($('cash-target').value),source:$('cash-source').value,percent:$('cash-unit').value==='pct',
  value:readCoins('value'),stop:$('cash-stop').checked,active:true};
 const draft=JSON.parse(JSON.stringify(s)),f=draft.finance,p=f.pockets.find(t=>t.id===r.id);
 if(!validRule(f,r))return showCashError('正の整数で入力してください。割合は100％までです。');
 if(r.stop&&!p.goal)return showCashError('先にこの財布に目標額を設定してください。');
 if(f.rules.some((a,j)=>j!==Number(i)&&a.source===r.source&&a.id===r.id))return showCashError('この入金と財布の組み合わせは設定済みです。');
 if(i==='new')f.rules.push(r);else f.rules[i]=r;
 stopAtGoal(f,p);
 const before=BigInt(p.coins),w=workInfo(s);
 if(wages.includes(r.source))settlePayday(draft,w);
 else{
  draft.budget={...wallet(draft),coins:coinValue(BigInt(wallet(draft).coins)+10n)};
  allocatePay(draft,{[r.source]:10},gameDate(s));
 }
 const n=BigInt(p.coins)-before;
 cashPage(wages.includes(r.source)?'今夜の試算':'10コイン入った場合の試算','<p>'+ruleLabel(r)+'</p><p>'+esc(p.name)+'へ '+coinDisplay(n)+'コイン</p>'+
  '<p>精算後のふだんの財布　'+coinDisplay(wallet(draft).coins)+'コイン</p>'+
  '<small>上の行から振り分けます。入金や残高が少ないと一部だけ貯まります。</small>'+
  (r.percent&&r.value<100?'<p>１コインの入金ならこの割合では０。定額１なら最大１を貯められます。</p>':'')+
  cashBtn(['confirmrule',i,r.id,r.source,+r.percent,r.value,+r.stop].join('-'),'設定する','sun')+cashBtn('modify-'+i,'やめる'));
}
function financeAction(id){
 const [,op,key,n,source,percent,value,stop]=id.split('-'),i=Number(key);
 const f=ledgerInfo(s),p=f.pockets.find(t=>t.id===i);
 const apply=fn=>{if(financeCommit(fn))cashBook()};
 if(op==='book')return cashBook();
 if(op==='wallets')return cashWallets();
 if(op==='mornings')return cashMornings(i||0);
 if(op==='months')return cashMonths();
 if(op==='reports')return cashReports();
 if(op==='history')return cashHistory(key,Number(n));
 if(op==='new')return cashEdit();
 if(op==='rules')return cashRules();
 if(op==='modify')return ruleForm(key);
 if(op==='checkrule')return rulePreview(key);
 if(op==='confirmrule'){
  const r={id:Number(n),source,percent:!!Number(percent),value:Number(value),stop:!!Number(stop),active:true};
  if(financeCommit(v=>{
   if(!validRule(v.finance,r))return false;
   if(key==='new')return configureRule(v,r);
   v.finance.rules[i]=r;
   stopAtGoal(v.finance,v.finance.pockets.find(t=>t.id===r.id));
   return true;
  }))cashRules();
  return;
 }
 if(['up','down','pause','remove'].includes(op)&&f.rules[i]){
  if(financeCommit(v=>{
   const rules=v.finance.rules,r=rules[i];
   if(op==='remove')rules.splice(i,1);
   else if(op==='pause'){
    r.active=!r.active;stopAtGoal(v.finance,v.finance.pockets.find(t=>t.id===r.id));
   }else{
    const other=i+(op==='up'?-1:1);
    if(!rules[other])return false;
    [rules[i],rules[other]]=[rules[other],r];
   }
  }))cashRules();
  return;
 }
 if(op==='save'){
  const name=$('cash-name').value.trim(),goal=$('cash-goal').value.trim()?readCoins('goal'):0;
  if(!pocketLabel(name)||goal===null)return showCashError('名前は１〜20文字、目標は０以上の整数で入力してください。');
  return apply(v=>savePocket(v,i,name,goal));
 }
 if(!p)return;
 if(op==='pocket')return pocketView(p);
 if(op==='edit')return cashEdit(p);
 if(op==='close')return movePreview(p,false,true);
 if(op==='put'||op==='take')return movePreview(p,op==='put');
 if(op==='drop')return apply(v=>closePocket(v,i));
 if(op==='deposit'||op==='withdraw')return apply(v=>transferCoins(v,i,coinValue(n),op==='deposit'));
}
