// Validation edition only. Each setup receives checkState's fresh home.
// Build the examples through the game models, never through account, storage
// or settings actions. An unsatisfied prerequisite cancels this check.
function addEconomyChecks(add){
 function requireStep(ok){if(!ok)throw Error('Could not prepare the selected household scene')}
 function sample(id,name,hint,prepare){
  add('eco-'+id,name,hint,v=>{
   const now=Date.now(),date=financeDate(now);
   v.catId=1;
   prepare(v,date,now);
  });
 }
 function day(v,n){
  v.day=n;v.clock=(24*(n-1)+8)*3600;v.diary.mornings=n-1;
 }
 function cash(v,coins){v.budget={...wallet(v),coins}}
 function office(v,service,slot,leave){
  v.work={...freshWork(),service,slot,accrued:service%10,leave,seen:Math.min(5,service),
   letters:workMilestones.filter(x=>x<=service).map((x,i)=>({day:[13,41,83,139][i],cat:v.name+'部長'}))};
 }
 function clip(v,action){
  // A short continuous room clip for each player-selectable shot. Keep the
  // original cat, room and coat, and leave the playable pose unchanged.
  v.catTime+=5;
  const m=watchHome(v,'hand'),f=m.frames.at(-1);
  f[8]=action;
  if(action==='inBox'){f[14]='nest';f[2]=boxAt.x;f[3]=boxAt.y}
  if(action==='doorWait'){f[2]=doorAt.x-24;f[3]=doorAt.y+18}
  if(action==='chatter'){f[2]=102;f[3]=168}
  m.frames=Array.from({length:16},(_,i)=>{
   const frame=f.slice();frame[1]-=(15-i)*10;frame[9]=10*i;
   return frame;
  });
  requireStep(watchRecord(v,m,'video'));
 }
 function draft(v,action){
  clip(v,action);
  const id=socialCreate(v,3);
  requireStep(id&&socialSpend(v,id,180,180));
  return id;
 }
 function recognized(v,now,backgrounds=false){
  socialState(v,now);
  const actions=['inBox','onLap','bellyUp','wash','doorWait'];
  for(const [index,action] of actions.slice(0,backgrounds?5:3).entries()){
   day(v,1+index);delete v.editSpent;
   const id=draft(v,action),item=socialDraft(v,id);
   // For the residence example each qualifying post needs a distinct shot.
   while(item.refs.length>1)requireStep(socialCut(v,id,0,true));
   requireStep(socialPublish(v,id,()=>.5,index<3?'crop':'full'));
   const p=socialPost(v,id);
   socialGain(v,p,(index===0?11000000:15000)-p.views,v.social.date);
  }
  day(v,v.day+1);delete v.editSpent;
  requireStep(v.social.channels[3].certified);
  if(backgrounds){
   privacyMorning(v);requireStep(v.privacy?.stage==='unread');
  }
 }
 function inquiry(v,now,kind){
  recognized(v,now);
  const p=v.social.posts[kind==='house1'?0:1];
  offerNew(v,kind,{post:p.id,channel:p.channel,catId:p.catId,catName:p.catName,
   subject:socialParts(v,p)[0].label},kind==='magazine');
 }
 function invest(v,date){
  nyasaCalendar(v,date);
  Object.assign(v.nyasa,{seed:1623,welcome:true});
 }
 // Q44. Preserve the selected name and coat in the same 1K. Use the real
 // final payroll transition. A separate shortfall run has no investments.
 function retire(v,date,shortfall=false,drop=0){
  day(v,44);office(v,23,1,0);
  v.nature='patient';
  const rent=dwelling(v).rent,amount=shortfall?0:240;
  cash(v,(shortfall?7*rent:120)+amount+rent-workInfo(v).salary);
  invest(v,date);
  const fund=v.nyasa.funds[2],start=BigInt(fund.price);
  if(amount)requireStep(nyConfirm(v,nyQuote(v,2,'buy',BigInt(amount)),date));
  requireStep(fireChoice(v,'apply')&&tomorrow(v,true));
  if(shortfall){
   for(let n=0;n<7;n++)requireStep(tomorrow(v,true));
   return;
  }
  // This comparison changes only the first closing quote of the held
  // fund. Keep units, cost, wallet and the game's future market rules.
  fund.price=String(start*BigInt(100-drop)/100n);
  fund.change=drop?-100*drop:0;
  v.nyasa.days.at(-1)[0]=String(nyasaValue(v));
  const issue=v.nyasa.news[0];
  if(issue.story%5===2)issue.outcome=Math.sign(fund.change);
 }
 sample('wallet','タワー貯金と自動振り分け','家計簿で「タワー」を確認。次の給与から２コインを預けると目標に届きます。',v=>{
  cash(v,38);
  requireStep(savePocket(v,0,'タワー',24)&&transferCoins(v,1,22,true));
  requireStep(savePocket(v,0,'転居',20)&&transferCoins(v,2,8,true));
  requireStep(configureRule(v,{id:1,source:'salary',value:2,percent:false,active:true,stop:true}));
 });
 sample('earnings','猫が下僕の月収を超えた','家計簿の日報に先月の給与と猫の収入。月ごとの収支で内訳も確認できます。',(v,date)=>{
  day(v,3);
  const prior=socialDatePlus(date.slice(0,7)+'-01',-1);
  requireStep(settlePayday(v,workInfo(v),prior));
  requireStep(creditSocial(v,12,'SNSビュー報酬',prior,1));
  requireStep(creditOffer(v,4,'雑誌取材',prior,1));
  finishSocial(v,{date:prior,coins:12,views:100000},socialDatePlus(prior,1));
  socialState(v);
 });
 sample('leave','明日休むと３連休','「仕事」から明日の有休を事前申請できます。',v=>{
  day(v,18);office(v,10,3,1);
 });
 sample('study','資格試験と勉強机','全分野の試験直前。資格手当と合格の音、勉強中の猫に会えます。',v=>{
  day(v,72);office(v,40,5,1);cash(v,50);learning(v.work).minutes=[3000,1500,1500,1500,1500];
 });
 sample('promotion','昇進と賞与が重なる朝へ','勤務予定で翌朝の収入を確認。部屋から翌日へ進めて、課長の辞令を見てみましょう。',v=>{
  day(v,82);office(v,59,4,2);
  requireStep(workChange(v,'start')&&workChange(v,'finish'));
 });
 sample('watch','見守りカメラで留守番を確認','勤務中の見守りでベッドの猫を確認。声かけやおやつも試せます。',v=>{
  cash(v,180);
  requireStep(watchBuy(v,'auto','bed')&&watchBuy(v,'auto','table'));
  requireStep(watchBuy(v,'speaker','on')&&watchBuy(v,'toy','on'));
  requireStep(livingBuy(v,'feeder')&&livingBuy(v,'remote')&&livingBuy(v,'feast'));
  v.work={...freshWork(),switched:true,phase:'shift',engaged:true};
  requireStep(watchShift(v,'start',()=>3331.01/6000));
  for(let n=0;n<3;n++)requireStep(watchOpen(v,1,true,()=>.1));
 });
 sample('camera','機材で撮って、動画を見比べる','機材と見守りの「家で撮る」で機材を切り替え、「写真と動画」で２本を見比べます。',v=>{
  cash(v,400);
  requireStep(watchBuy(v,'fixed','table'));
  for(const k of ['stand','light','mic','phone','reflex','pc'])requireStep(watchBuy(v,k,'on'));
  clip(v,'inBox');clip(v,'wash');
 });
 sample('video','昨日の続きから動画を作る','SNSの下書きで残り120分。場面を並べ替え、完成見本と背景を確認してから投稿します。',(v,date,now)=>{
  socialState(v,now,date);
  clip(v,'inBox');clip(v,'wash');
  const id=socialCreate(v,3);
  requireStep(id&&socialSpend(v,id,60,180));
  requireStep(tomorrow(v,true));
 });
 sample('awards','認定と記念の盾、ファンの手紙','SNSの記念品から盾を受け取れます。家計簿の「事務所の受取箱」には手紙と品も届いています。',(v,date,now)=>{
  recognized(v,now);
 });
 sample('house','壊れない段ボールハウス、全壊','SNSの「猫への依頼」で報告後の様子を確認。PRを作るか、報告だけで終えるかを選べます。',(v,date,now)=>{
  inquiry(v,now,'house1');
  requireStep(offerSchedule(v,'accept')&&offerTry(v,'place','mat'));
  for(let i=0;i<3;i++)requireStep(offerTry(v,'watch',null,()=>.8));
  requireStep(offerTry(v,'report'));
 });
 sample('meeting','雑誌の打ち合わせ、前日に申請','明日の候補日を仮押さえ済み。有休を事前申請するか、見送るかを選べます。',(v,date,now)=>{
  inquiry(v,now,'magazine');
  day(v,17);office(v,10,2,1);
  requireStep(offerSchedule(v,'dates')&&offerSchedule(v,'reserve',19));
  day(v,18);v.work.slot=3;
 });
 sample('cm','猫のCM、撮影を続ける？','SNSの「猫への依頼」で撮影を終了し、放送見本を確認。承諾から３回寝ると初放送です。',(v,date,now)=>{
  inquiry(v,now,'cm');
  requireStep(workChange(v,'start')&&workChange(v,'finish'));
  requireStep(offerSchedule(v,'accept')&&offerTry(v,'prepare','mat')&&offerTry(v,'film',30,()=>.1));
 });
 sample('warning','うちの子、どこに住んでるの？','２つの投稿が大ヒット。管理会社から、猫について思いがけない連絡が届きました。',(v,date,now)=>{
  recognized(v,now,true);
 });
 sample('move','この一枚で、お引っ越し？','管理会社と相談中。投稿確認で構図を変えてみよう。背景を残して公開すると翌朝に転居する展開です。',(v,date,now)=>{
  recognized(v,now,true);requireStep(privacyRead(v));
  requireStep(creditSocial(v,3,'SNSビュー報酬',date,1));
  draft(v,'chatter');
 });
 sample('nyasa','積立３本、肉球だけ３回見送り','NYASAの積立で順位を入れ替えます。家計簿のお知らせで、見送りの案内も確認できます。',(v,date)=>{
  // The player has put two later instalments aside. Move each 4 into the
  // everyday wallet beforehand. The scheduled purchase never uses a pocket.
  cash(v,14);invest(v,date);
  requireStep(savePocket(v,0,'次の積立用',8)&&transferCoins(v,1,8,true,date));
  for(const [i,n] of [[1,3n],[0,2n],[3,1n]])requireStep(nySet(v,i,n));
  for(let n=2;n<=22;n++){
   day(v,n);nyasaMarket(v,date,()=>.5);
   if(n===15||n===22)requireStep(transferCoins(v,1,4,false,date));
   requireStep(nyasaMorning(v,date));
  }
 });
 sample('sell','投信120コインと現金60コイン','NYASAの資産から保有分を売却できます。家計簿の「退職後の家計を見る」で値下がりの試算もできます。',(v,date)=>{
  cash(v,180);invest(v,date);
  requireStep(nyConfirm(v,nyQuote(v,1,'buy',120n),date));
 });
 sample('retire','退職して初めての朝','手帳で猫と迎える朝を比べます。閉じると初日の部屋で、いつもどおり猫と過ごせます。',(v,date)=>retire(v,date));
 sample('crash','退職後、投信が30％下落','家計とNYASAの保有分を確認。積立、売却、復職を選ぶことも、何もせず部屋に戻ることもできます。',(v,date)=>retire(v,date,false,30));
 sample('fire','退職後、今夜の家賃が足りない','元主任、勤務実績23日。家計簿で今夜の家賃を確認し、管理会社の手伝いか復職予約を選べます。',(v,date)=>retire(v,date,true));
}

// Preview future notes on a disposable copy. The player goes back to
// the first morning regardless of which entries they chose to read.
function checkRetiredMornings(){
 const copy=JSON.parse(JSON.stringify(s));
 let pages='';
 for(const n of [1,3,10,30]){
  while(copy.day<copy.fire.since+n-1)if(!tomorrow(copy,true))return workMenu();
  const prefix=copy.day+'日目　';
  const notes=copy.log.filter(line=>line.startsWith(prefix)).map(line=>esc(line.slice(prefix.length)));
  const body='<p>'+notes.join('<br>')+'</p>';
  pages+=n===1?body:'<details name="retiredDays"><summary>'+n+'日目の朝</summary>'+body+'</details>';
 }
 firePage('退職して初めての朝',
  '<div class="fireCard"><div><b>'+esc(s.name)+'と過ごす朝</b>今日の自由時間　'+workTime(workInfo(s).remaining)+'</div></div>'+
  pages+'<small>先の日の手帳は、復職せずに過ごした例です。読んでも日付は進みません。</small>'+
  row(btn('work-menu','勤務予定を見る'),btn('book','今日の手帳を開く')));
}

function checkRetiredAssets(){
 const q=fireProjection(s),cost=BigInt(s.nyasa.paid),daily=q.rent;
 const previous=(q.cash+cost)/daily;
 const card=p=>'<p>現金 '+p.cash+'　合計 '+nyFmt(p.cash*nyScale+p.invested)+' コイン<br>'+
  '家賃は現金で '+p.cashDays+' 日、売却込みで '+p.totalDays+' 日分</p>';
 // Price-flat counterfactual only. Use real debits without advancing the
 // market or touching the playable home's clock, inventory or balances.
 const held=JSON.parse(JSON.stringify(s));
 for(let n=0;n<7;n++)if(!payCoins(held,Number(daily),'家賃','rent'))return fireMenu();
 if(!livingBuy(held,'fish'))return fireMenu();
 firePage('投信が下がった朝',
  '<div class="fireCard"><div><b>投信 '+cost+' → '+nyFmt(q.invested)+' コイン</b>'+
  '家賃 '+daily+' コイン　下落前は合計 '+previous+' 日分</div></div>'+card(q)+
  '<small>比較用に投信の価格を30％下げた場面です。売却するまで家賃に使えるのは現金だけです。</small>'+
  '<details><summary>売らずに７日過ごすと？</summary><p>値動きと収入がなく、家賃７日分と'+livingFood.fish.name+'１個（'+livingFood.fish.cost+' コイン）を払う場合</p>'+
  card(fireProjection(held))+'<small>試算のみ。実際に寝るとゲーム内の相場は動きます。</small></details>'+
  row(btn('nyasa-assets','NYASAの資産と売却'),btn('nyasa-plans','積立を見る'))+
  btn('fire-return','復職について見る'));
}

function openEconomyCheck(id){
 if(!testEdition||!trial||currentCheck?.id!==id||s===normal||s.scene!=='room')return false;
 switch(id){
  case 'eco-wallet':cashBook();break;
  case 'eco-earnings':cashReports();break;
  case 'eco-study':
   if(typeof phoneHome==='function'){phoneHome(false);workMenu()}
   studyPage();break;
  case 'eco-leave':case 'eco-promotion':workMenu();break;
  case 'eco-watch':watchLivePage(1);break;
  case 'eco-camera':watchMenu();break;
  case 'eco-video':socialEditor(s.social.drafts[0].id);break;
  case 'eco-awards':socialGifts();break;
  case 'eco-house':case 'eco-meeting':case 'eco-cm':offerCurrent();break;
  case 'eco-warning':privacyMenu();break;
  case 'eco-move':socialPreview(s.social.drafts[0].id);break;
  case 'eco-nyasa':nyPlans('0');break;
  case 'eco-sell':nyAssets();break;
  case 'eco-retire':checkRetiredMornings();break;
  case 'eco-crash':checkRetiredAssets();break;
  case 'eco-fire':fireRentMenu();break;
  default:return false;
 }
 return true;
}
