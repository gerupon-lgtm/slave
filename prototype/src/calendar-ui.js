// The quiet bell is distinct from the time-limited front-door prompt.
function settlingIn(v){
 return v.gameStart&&v.day===1&&v.meal!=='done'&&workClock(v)<480;
}
// A matching message owns its badge. The bell lists the remaining guidance.
function showNotice(v,x){
 return (x.key!=='social'||!settlingIn(v))&&(x.active||!['courier','slip'].includes(x.key))&&
  !v.inbox?.items.some(m=>m.bell===x.key&&(!m.read||!x.active||x.read));
}
function phoneNotices(v){
 return v.notices?.list.filter(x=>showNotice(v,x))||[];
}
function noticeLinks(v){
 const unread=phoneNotices(v).some(x=>x.fresh);
 return btn('notice-list','🔔 お知らせ'+(unread?'　・新着':''),'link');
}
// There is one income notice, updated only on a positive payment. Following
// days without a payment must not redirect it to an unrelated zero.
function latestSocialDeposit(v){
 return v.finance?.reports?.findLast(r=>r.coins>0);
}
function noticeText(key){
 if(key==='courier')return 'シロネコ急便　'+parcelForecast(s)+'にお届け予定';
 if(key==='slip')return 'シロネコ急便　玄関に不在票があります。';
 if(key==='income'){
  const r=latestSocialDeposit(s);
  return r?'SNS入金　'+r.start.slice(5).replace('-','/')+'分 ＋'+shortCoins(r.coins)+'コイン':'SNS入金の記録は月ごとの収支へ';
 }
 if(key==='review'){
  const h=s.work?.career?.history.at(-1);
  if(h){
   const promoted=s.work.letters.at(-1)?.day===s.notices?.list.find(x=>x.key==='review')?.day;
   const bonus=h.adjust?'賞与に'+salesPoints(h.adjust):'賞与の増減なし';
   return '査定 '+h.grade+'　'+(h.recovered?'延期１日解消':bonus)+
    (promoted&&s.work.letters.length?'　'+workRanks[careerGradeIndex(s.work)]+'に昇進':'');
  }
 }
 if(key.startsWith('nyasa-'))return nyasaNotice(key);
 return {review:'営業部の査定が届きました。',nyain:'NYAINにメッセージが届きました。',social:'４種類のSNSに投稿できます。',leave:'有休が使えます。勤務予定から申請できます。',
  parcel:'シロネコ急便から荷物が届きました。',offer:'猫へのお仕事の依頼を確認できます。',mail:'事務所の受取箱にお届け物があります。',address:'管理会社から住まいのご相談です。',
  fire:'退職後の家計を試算できます。',return:'元の役職で復職できます。申請は無料です。'}[key];
}
function noticeList(){
 const mail=typeof letterList==='function'?letterList():'';
 const list=phoneNotices(s);
 display('notice',heading('お知らせ')+mail+
  (list.length?'<h3 class="noticeGroup">暮らしの案内</h3>'+list.map(x=>btn('notice-read-'+x.key,
   (!x.active?'終了　':x.read?'確認済み　':'')+noticeText(x.key),x.active&&!x.read?'mint':'')).join(''):mail?'':'<p>新しいお知らせはありません。</p>')+
  '<h3 class="noticeGroup">仕事と家計</h3>'+
  row(btn('work-menu','勤務予定'),btn('cash-book','家計簿'))+companyLinks(s)+btn('back','部屋に戻る','link'),noticeList);
 if(typeof drawLetterFaces==='function')drawLetterFaces();
}
function noticeAction(id){
 if(id==='notice-list'){
  if(phoneNotices(s).some(x=>x.fresh)&&!financeCommit(v=>{for(const x of phoneNotices(v))x.fresh=false}))return;
  return noticeList();
 }
 const i=s.notices?.list.findIndex(item=>item.key===id.slice(12)),x=s.notices?.list[i];
 if(!x)return noticeList();
 if(!x.read&&!financeCommit(v=>{const item=v.notices.list[i];item.fresh=false;item.read=true}))return;
 if(x.key==='income'){
  const receipt=latestSocialDeposit(s);
  return receipt?cashReports(receipt):cashMonths();
 }
 const awards=x.key==='review'&&s.work?.career&&careerHonors(s.work.career.history);
 const delivery=['courier','slip','parcel'].includes(x.key);
 const status=x.key==='courier'?'お届け待ち':x.key==='slip'?'不在票あり':
  x.key==='parcel'?(hasPackage(s,'in')?'開封待ち':hasPackage(s,'out')?'玄関に置き配':'受け取り待ち'):'';
 display('notice',heading(delivery?'配達のご案内':'お知らせの内容')+'<p>'+(x.active?'':'終了　')+noticeText(x.key)+'</p>'+
  (status&&x.active?'<small>案内は確認済み　／　'+status+'</small>':'')+
  (awards?btn('work-honors-'+(s.work.career.history.length-1),'賞状を見る　'+awards.titles[0]+'　›'):'')+
  (x.key==='review'?btn('work-reviews','業績と査定を見る','mint'):x.key==='nyain'?btn('phoneChat','NYAINを開く','mint'):x.key==='parcel'?btn('goods-orders','注文したものを見る'):x.key==='social'?socialLinks(s):x.key==='offer'?btn('offer-menu','猫のお仕事'):x.key==='mail'?btn('fan-menu','事務所の受取箱'):x.key==='address'?btn('privacy-menu','相談内容を確認する'):
   x.key.startsWith('nyasa-')?btn('nyasa-plan-'+x.key.slice(6),'積立額と優先順位を見る','mint'):
   x.key==='fire'&&x.active?btn('fire-menu','退職後の家計を試算する','mint'):
   x.key==='return'?btn('cash-book','家計簿を開く','mint'):'')+
  (x.key==='leave'?'<p>残り'+workInfo(s).leave+'日。勤務を始めた後は、先の勤務日を選び、前日までに申請できます。</p>'+btn('work-menu','勤務予定を確認する','mint'):'')+
  btn('notice-list','一覧へ')+btn('back','部屋に戻る','link'));
}
function companyVisitLinks(v){
 return canVisit(v)&&!v.guests?.bell?btn('office-welcome','玄関で出迎える','mint'):'<small>今の用事を済ませてから、この画面で出迎えられます。</small>';
}
function welcomeColleague(){
 if(!companyInvite(s)||!canVisit(s)||s.guests?.bell)return companyMenu();
 if(financeCommit(v=>startGuest(v,0,Math.random,{colleague:true,self:false}))){close();hud()}
}
let calendarHome=null,calendarCheck=0,firstLine=0,secondLine=0;
// A balance or suggestion belongs to the idle moment when it was offered.
// Leave it in the ledger or bell instead of replaying it after a new task.
function idleRoomTip(text,topic){
 const jobs=s.diary.jobs.length;
 announceRoom(text,4,()=>s.scene==='room'&&!s.flow&&!s.action&&!s.visit&&!s.chore&&
  !mealInProgress(s)&&!s.diary.stamp&&s.diary.jobs.length===jobs&&
  (!topic||settings.hints!==false&&s.notices?.list.some(x=>x.key===topic&&x.active&&!x.read)));
}
function firstPostHint(){
 return s.day===1&&!s.social?.posts?.length&&settings.hints!==false;
}
function calendarFrame(now){
 if(!s.gameStart||readingResume(s)||popup.open&&['tutorial','compare','backup','restore','load','saveError','naming'].includes(menu))return;
 let changed=false;
 const post=$('firstPost');
 if(firstLine&&(s!==calendarHome||!firstPostHint())){firstLine=0;secondLine=0;if(post)post.hidden=true}
 if(firstLine&&now>=firstLine){
  if(post)post.hidden=true;
  firstLine=0;secondLine=0;
 }else if(secondLine&&now>=secondLine){
  secondLine=0;
  if(!popup.open&&now>=until&&s.scene==='room'&&canVisit(s)&&!s.target)announceRoom('バズったら、夢の猫御殿……。',3,firstPostHint);
 }
 if(s!==calendarHome||now>=calendarCheck){
  calendarHome=s;calendarCheck=now+1000;
  const ms=Date.now();
  changed=calendarTick(s,ms);
  if(typeof observeDay==='function'&&observeDay(s,ms))changed=true;
 }
 if(!popup.open&&!(typeof holidayActive==='function'&&holidayActive(s))&&!(typeof workDesk==='function'&&workDesk(s))&&!readingResume(s)&&!press&&!pendingTap&&!recording&&now>=until){
  if(!s.flow&&s.scene==='room'&&!s.target&&!s.intro&&!s.visit&&!s.chore&&!s.action&&!s.reunion&&!roomFeed().morning){
   roomFeed().morning=true;
   if(s.day>1&&s.age<10){
    const last=s.finance?.closings?.at(-1);
    const change=last?coinDifference(last.after,last.before):0;
    const balance=last?'手持ち '+shortCoins(last.before)+' → '+shortCoins(last.after)+'（'+(BigInt(change)>0n?'＋':'')+shortCoins(change)+'）':'手持ち '+shortCoins(coinsOnHand(s))+'コイン';
    const review=s.notices?.list.some(x=>x.key==='review'&&x.day===s.day&&x.active&&!x.read)&&
     dailyNotice(s,settings.hints!==false)==='review';
    if(changed||review)save();
    const special=anniversary(s);
    const first=special?'今日はお迎え記念日。いつもありがとう！':balance;
    if(review||special)announceRoom(first+(review?'\n'+noticeText('review'):''),4);
    else idleRoomTip(first+'\n家計簿の「お金の履歴」に記録しました。');
    return;
   }
  }
  if(roomFeed().queue.length){
   if(changed)save();
   return;
  }
  if(!s.flow&&s.scene==='room'&&!s.intro&&!s.visit&&!s.chore&&!s.action&&!s.target&&!s.thrill&&!s.quiz&&!s.relocation&&!s.guests?.bell&&typeof advanceOrders==='function'){
   const arrival=advanceOrders(s);
   if(arrival){
    save();announceRoom(arrival,3.5,()=>s.closet?.items.some(item=>item.ship==='bell'));
    return;
   }
  }
  if(!s.flow&&s.scene==='room'&&!s.target&&!s.intro&&!s.visit&&!s.chore&&!s.guests?.bell&&!s.reunion&&
      !s.thrill&&!s.quiz&&!s.action&&canVisit(s)&&typeof announceDiary==='function'){
   const message=announceDiary(s);
   if(message){announceRoom(message,4);save();return}
  }
  const away=s.reunionDays,reply=greetAgain(s);
  if(reply){announceRoom('おかえりなさい。'+(away?away+'日ぶりですね。':'')+'\n'+reply,4);changed=true}
  else if(!s.reunion&&s.scene==='room'&&s.life.phase==='rest'&&!s.intro&&!s.target&&!s.guests?.bell&&canVisit(s)){
   const delivery=fanDelivery(s);
   if(delivery){
    announceRoom('お届けもの　'+delivery,3);fanDelivered(s);changed=true;
   }else{
    // Let the kitten settle in before suggesting a first post.
    const settling=settlingIn(s);
    const topic=!settling&&dailyNotice(s,settings.hints!==false);
    if(topic==='social'){
     if(post&&s.meal!=='empty'&&!(lessons()&skipHints)){post.hidden=false;post.classList?.add('socialLit')}
     announceRoom('４つのSNS、どれに投稿しようかな。',3,firstPostHint);
     firstLine=now+6400;secondLine=now+3100;
    }else if(topic==='review')announceRoom(noticeText(topic),4);
    else if(topic)idleRoomTip(noticeText(topic),topic);
    if(topic)changed=true;
   }
  }
 }
 if(changed)save();
}
