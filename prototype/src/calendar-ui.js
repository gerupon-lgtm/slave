// The quiet bell is distinct from the time-limited front-door prompt.
function noticeLinks(v){
 const unread=v.notices?.list.some(x=>x.fresh);
 return btn('notice-list','🔔 お知らせ'+(unread?'　・新着':''),'link');
}
function noticeText(key){
 if(key.startsWith('nyasa-'))return nyasaNotice(key);
 return {social:'４種類のSNSに投稿できます。',leave:'有休が使えます。勤務予定から申請できます。',
  offer:'猫へのお仕事の依頼を確認できます。',mail:'事務所の受取箱にお届け物があります。',address:'管理会社から住まいのご相談です。',
  fire:'退職後の家計を試算できます。',return:'元の役職で復職できます。申請は無料です。'}[key];
}
function noticeList(){
 const list=s.notices?.list||[];
 display('notice',heading('お知らせ')+
  (list.length?list.map(x=>btn('notice-read-'+x.key,(x.active?'':'終了　')+(x.read?'':'未読　')+noticeText(x.key),x.active?'mint':'')).join(''):'<p>新しいお知らせはありません。</p>')+
  '<small>ひと言の案内は「設定と保存」で切り替えられます。</small>'+
  row(btn('work-menu','勤務予定'),btn('cash-book','家計簿'))+companyLinks(s)+btn('back','部屋に戻る','link'));
}
function noticeAction(id){
 if(id==='notice-list'){
  if(s.notices?.list.some(x=>x.fresh)&&!financeCommit(v=>{for(const x of v.notices.list)x.fresh=false}))return;
  return noticeList();
 }
 const i=s.notices?.list.findIndex(item=>item.key===id.slice(12)),x=s.notices?.list[i];
 if(!x)return noticeList();
 if(!x.read&&!financeCommit(v=>{const item=v.notices.list[i];item.fresh=false;item.read=true}))return;
 display('notice',heading('お知らせ')+'<p>'+(x.active?'':'終了　')+noticeText(x.key)+'</p>'+
  (x.key==='social'?socialLinks(s):x.key==='offer'?btn('offer-menu','猫のお仕事'):x.key==='mail'?btn('fan-menu','事務所の受取箱'):x.key==='address'?btn('privacy-menu','相談内容を確認する'):
   x.key.startsWith('nyasa-')?btn('nyasa-plan-'+x.key.slice(6),'積立額と優先順位を見る','mint'):
   x.key==='fire'||x.key==='return'?btn('cash-book','家計簿を開く','mint'):'')+
  (x.key==='leave'?'<p>残り'+workInfo(s).leave+'日。勤務を始めた後は、次の勤務日の始業前に申請できます。</p>'+btn('work-menu','勤務予定を確認する','mint'):'')+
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
function calendarFrame(now){
 if(readingResume(s)||popup.open&&['tutorial','compare','backup','restore','load','saveError','naming'].includes(menu))return;
 let changed=false;
 const post=$('firstPost');
 if(firstLine&&s!==calendarHome){firstLine=0;secondLine=0;if(post)post.hidden=true}
 if(firstLine&&now>=firstLine){
  if(post)post.hidden=true;
  firstLine=0;secondLine=0;
 }else if(secondLine&&now>=secondLine){
  secondLine=0;
  if(!popup.open&&now>=until&&s.scene==='room'&&canVisit(s)&&!s.target)flash('バズったら、夢の猫御殿……。',3);
 }
 if(s!==calendarHome||now>=calendarCheck){
  calendarHome=s;calendarCheck=now+1000;
  changed=calendarTick(s,Date.now());
 }
 if(!popup.open&&!readingResume(s)&&!press&&!pendingTap&&!recording&&now>=until){
  const reply=greetAgain(s);
  if(reply){flash(reply,3);changed=true}
  else if(!s.reunion&&s.scene==='room'&&s.life.phase==='rest'&&!s.intro&&!s.target&&!s.guests?.bell&&canVisit(s)){
   const delivery=fanDelivery(s);
   if(delivery){
    flash('お届けもの　'+delivery,3);fanDelivered(s);changed=true;
   }else{
    const topic=dailyNotice(s,settings.hints!==false);
    if(topic==='social'){
     if(post){post.hidden=false;post.classList?.add('socialLit')}
     flash('４つのSNS、どれに投稿しようかな。',3);
     firstLine=now+6400;secondLine=now+3100;
    }else if(topic)flash(noticeText(topic),4);
    if(topic)changed=true;
   }
  }
 }
 if(changed)save();
}
