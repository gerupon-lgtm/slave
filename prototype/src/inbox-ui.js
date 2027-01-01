// Pixel icons from the approved in-game phone mockup.
const letterMarks={
 talk:['#67d99a','#11653f','<path fill="#fffcf1" d="M1 4h2V2h2v1h1v1h4V3h1V2h2v2h2v7h-2v2H8v1H6v1H4v-3H2v-1H1Z"/><path fill="#173c3e" d="M4 6h2v2H4zm6 0h2v2h-2zM7 9h2v1H7z"/><path fill="#ff927f" d="M3 9h2v1H3zm8 0h2v1h-2z"/>'],
 tweet:['#009ff3','#175679','<path fill="white" d="M7 187Q36 197 69 173Q29 182 6 151Q42 157 71 135Q43 132 30 100Q47 109 64 103Q27 87 34 46Q71 76 111 85Q107 65 115 53L118 23Q118 17 124 20L144 36L161 35L171 15Q174 8 178 14L190 41Q211 48 213 70C211 152 91 228 7 187Z"/><path fill="#009ff3" d="M146 65Q164 41 182 61Q164 54 146 65M192 62l10-2-3 7q-4 1-7-5"/><g fill="none" stroke-linecap="round" stroke-width="4"><path stroke="#009ff3" d="M177 76Q192 90 199 67"/><path stroke="white" d="M210 67l14-8M211 73l15-1"/></g>','230 210'],
 inst:['linear-gradient(145deg,#6417ca,#ec0079 48%,#ffa300 91%)','#9a3455','<g fill="none" stroke="white" stroke-width="5" stroke-linejoin="round"><path d="M27 25L34 10L46 21H56L67 10L75 25Q89 28 89 45V72Q89 88 72 88H29Q11 88 11 71V44Q11 28 27 25Z"/><circle cx="50" cy="55" r="21"/></g><g fill="white"><circle cx="75" cy="37" r="5"/><path d="M71 102L48 81Q31 67 44 58Q45 44 58 46Q69 36 77 49Q91 48 91 63L104 83L104 104Z"/></g><g fill="#f04459" transform="rotate(-24 67 65)"><ellipse cx="48" cy="62" rx="4" ry="5"/><ellipse cx="59" cy="53" rx="4" ry="5"/><ellipse cx="72" cy="53" rx="4" ry="5"/><ellipse cx="83" cy="62" rx="4" ry="5"/><path d="M55 75Q65 50 77 75Q81 84 66 81Q50 84 55 75"/></g>','100 100'],
 clip:['#090515','#503789',['#25f4ee','#fe0050','white'].map((c,i)=>'<path fill="'+c+'" transform="translate('+[-3,3,0][i]+' '+[-2,2,0][i]+')" d="M13 70L20 65Q21 55 31 49L35 36L46 47H51V26Q52 5 70 5Q85 5 86 19Q86 34 73 27Q67 21 66 32V66Q65 94 41 94Q19 94 13 70Z"/>').join('')+'<path d="M27 66Q32 56 37 66M43 66L52 64M43 71L51 74" stroke="#090515" fill="none" stroke-width="3" stroke-linecap="round"/>','100 100'],
 tube:['#fff','#a7322b','<rect x="7" y="39" width="86" height="52" rx="12" fill="#e60009"/><path fill="white" d="M42 52L66 65L42 78Z"/><g fill="white" stroke="#e60009" stroke-width="3" stroke-linejoin="round"><path d="M19 43Q12 34 17 15L32 19Q39 17 45 19L55 10L62 25Q83 12 91 32Q98 53 73 45L67 55Q57 62 55 51L58 41Q42 48 28 43Q28 54 13 51Q5 46 14 40Z"/></g><path stroke="#321827" stroke-width="2.8" stroke-linecap="round" fill="none" d="M23 31q4 5 8 0M43 29q4 5 8 0M33 36q3 3 5-1q3 3 5 0"/>','100 100'],
 fund:['#bdabea','#49357f','<path fill="#fff6d7" d="M2 10h3v4H2zm5-3h3v7H7zm5-4h3v11h-3z"/><path fill="#473367" d="M1 8h3V6h2V4h3V2H8V1h4v4h-1V4h-1v2H7v2H5v2H1z"/>']
};
function letterApp(m){
 if(m.source==='nyasa')return 'nyasa-menu';
 return ['cat','peer','official'].includes(m.source)?'phoneChat':'social-menu';
}
function letterMark(source){
 return letterMarks[({nyatter:'tweet',nyansta:'inst',nyacktok:'clip',nyatube:'tube',nyasa:'fund'})[source]||'talk'];
}
function letterIcon(source){
 const [color,,art,box]=letterMark(source);
 if(box)return '<span class="mailIcon mediaLogo" style="background:'+color+'"><svg viewBox="0 0 '+box+'" aria-hidden="true">'+art+'</svg></span>';
 return '<span class="mailIcon" style="background:'+color+'"><svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">'+art+'</svg></span>';
}
function updateLetterBadge(device){
 if(!device.dataset)return;
 const n=unreadLetters(s).filter(m=>m.day===s.day||m.source==='peer'||m.source==='cat'||m.data?.peer).length,mark=n>99?'99+':n?String(n):'';
 if((device.dataset.unread||'')===mark)return;
 device.dataset.unread=mark;
 device.setAttribute('aria-label',n?'スマホ　受信箱に未読'+n+'件':'スマホ');
}
// Saved coat, room and age, including the first ever picture. The same set
// of game sprites is used in the conversation and the thumbnail.
function paintLetterPhoto(canvas,scene,icon=false){
 if(!canvas)return;
 const was=g;
 try{
  g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
  const w=canvas.width,h=canvas.height;
  withCatStyle(scene.coat,()=>{
   if(icon){
    r(0,0,w,h,'#ffd68c');
    g.drawImage(ageSheet(catStyle,scene.stage),8,36,83,83,0,0,w,h);
    return;
   }
   watchBackdrop(scene,.5);
   if(scene.event==='pillow'||scene.event==='roll'){
    for(let i=0;i<3;i++)r(254+i*16,143-i*6,24,3,'#995036');
   }else if(scene.event==='dash'){
    g.save();g.translate(290,170);g.rotate(.15);block(-59,-18,102,38,aqua);g.restore();
   }else if(scene.event==='hide'){
    block(232,120,109,49,shirt.blue);r(237,130,99,6,cream);
   }
   const zoom=scene.close?4.75:scene.stage==='kitten'?2.75:3.05;
   g.save();g.translate(scene.close?184:128,scene.close?66:115);
   g.rotate(scene.close?.065:-.09);g.scale(zoom,zoom);
   g.drawImage(ageSheet(catStyle,scene.stage),0,0,152,136,-50,-83,152,136);g.restore();
   // The keyboard that sent the photo and the paw still resting on it.
   block(228,179,139,36,'#77708b');
   for(let k=0;k<9;k++)for(let y=0;y<2;y++)r(235+k*15,185+y*13,12,9,ink);
   oval(237,186,25,15,catStyle.socks,ink);
   for(const x of [228,242])r(x,191,2,7,catStyle.toes);
  });
 }finally{g=was}
}
// A saved headline is a receipt. Its wording on a subsequent week should
// not imply the original topic is still the subject of this week's posts.
function letterSummary(m){
 // A receipt is dated when the milestone happened. Resolve its subject by
 // ID here so the same distinction applies to receipts in existing saves.
 if(m.data?.kind==='post'){
  const post=socialPost(s,m.data.post);
  if(post)return post.day+'日目の'+m.text;
 }
 if(m.data?.kind==='trend'&&!m.data.peer&&socialWeek(gameDate(s,m.day))!==socialWeek(gameDate(s)))
  return '過去の話題　#'+bulletinTags[m.data.tag];
 if(m.data?.kind==='press'&&m.data.week!==nyMonday(gameDate(s)))
  return m.data.week.slice(5).replace('-','/')+'号　'+m.text.replace(/の今週の話題$/,'');
 return m.text;
}
function letterRow(m){
 const icon=m.source==='cat'?'<canvas class="mailAvatar" width="54" height="54"></canvas>':letterIcon(m.source);
 const when=(m.day===s.day?'今日':m.day+'日目')+' '+workAt(m.at);
 const post=m.data?.kind==='post',summary=esc(letterSummary(m));
 const line=post?summary.replace(/([\d,]+万?(?:ビュー|件|回))/,'<bdi>$1</bdi>'):summary;
 return btn('inbox-open-'+m.seq,icon+'<span><strong>'+esc(m.title)+'</strong><small>'+line+'</small></span>'+
  '<span class="mailDate">'+when+(m.read?'':'<b>未読</b>')+'</span>',post?'mailRow postReceipt':'mailRow');
}
function drawLetterFaces(){
 for(const el of popup.querySelectorAll?.('.mailAvatar')||[])paintLetterPhoto(el,watchScene(s),true);
}
function letterList(){
 if(!s.inbox?.items.length)return '';
 const latest=inboxThreads(s);
 if(!latest.length)return '';
 const fresh=unreadLetters(s);
 return '<h3 class="noticeGroup">受信箱　'+(fresh.length?'未読 '+fresh.length+'件':'未読なし')+'</h3>'+
  (fresh.length?fresh:latest).slice(0,2).map(letterRow).join('')+
  btn('inbox',fresh.length>2?'残りの未読 '+(fresh.length-2)+'件を見る　›':'受信履歴を見る　›','link');
}
function mailArchive(official=false){
 const list=inboxThreads(s,m=>!official||m.source==='official'&&!m.data?.peer);
 const label=official?'NYAIN　公式便り':'受信箱';
 const body=list.sort((a,b)=>Number(a.read)-Number(b.read)).map(letterRow).join('');
 const bulk=!official&&unreadLetters(s).length>1?btn('inbox-readall','受信箱をまとめて既読にする','link'):'';
 display('inbox',heading(label)+bulk+(body||'<p>まだ届いていません。</p>')+
  btn(official?'phoneChat':'notice-list',official?'NYAINに戻る':'ベルのお知らせに戻る','link'),()=>mailArchive(official));
 drawLetterFaces();
}
function nyainHome(){
 const list=inboxThreads(s),hasPeer=s.company?.peer?.spoken;
 const solo=!hasPeer&&!list.some(m=>m.source==='official');
 const preview=solo?'<div class="mailCover"><canvas id="chatCover" width="360" height="210"></canvas></div>':'';
 const chat=(id,source,name,line)=>{
  const latest=list.find(m=>m.source===source&&!m.data?.peer);
  const art=source==='cat'?'<canvas class="mailAvatar" width="54" height="54"></canvas>':letterIcon(source);
  const count=list.filter(m=>(m.data?.peer?'peer':m.source)===source&&!m.read).length;
  return btn(id,art+'<span><strong>'+esc(name)+'</strong><small>'+esc(latest?letterSummary(latest):line)+'</small></span>'+
    '<span class="mailDate">'+(count?'<b>未読 '+count+'</b>':'›')+'</span>','mailRow chatDoor');
 };
 display('inbox',heading('NYAIN')+preview+'<h3>トーク</h3>'+chat('nycat','cat',s.name,'今なにしてる？')+
  (hasPeer?chat('office-mail','peer',companyPeer(s),'写真や動画を送る'):'')+
  (list.some(m=>m.source==='official'&&!m.data?.peer)?'<h3>ニュースとお店</h3>'+chat('inbox-official','official','公式便り',''):''),
  nyainHome);
 if(solo)paintLetterPhoto($('chatCover'),{...watchScene(s),site:'table',event:''});
 drawLetterFaces();
}
function readLetter(m){
 if(!m||m.read)return true;
 return financeCommit(v=>{readThread(v,m.thread,m.seq)});
}
function talkCat(){
 const items=()=>s.inbox?.items.filter(m=>m.source==='cat')||[];
 if(!readLetter(items().at(-1)))return;
 const thread=items(),visible=thread.slice(-3);
 const first=visible[0],compact=visible.filter(m=>m.data.kind==='photo').length>1;
 const photo=m=>btn('nycat-photo-'+m.seq,'<canvas data-selfie="'+m.seq+'" width="360" height="210" aria-label="自撮りを大きく見る"></canvas>','chatPic');
 const log=visible.map((m,i)=>{
  const content=m.data.kind==='photo'?photo(m):m.data.kind==='paw'?'<span class="pawLetter" aria-label="肉球スタンプ">'+padPrint+'</span>':
   m.data.kind==='sleep'?'<span class="slumber">'+padPrint+' すやすや…</span>':esc(m.text);
  return (i&&visible[i-1].day!==m.day?'<small class="chatDay">'+m.day+'日目</small>':'')+'<div class="chatLine'+(m.mine?' sent':'')+'"><span>'+content+'</span><small>'+workAt(m.at)+(m.mine?(s.inbox?.pending&&m===thread.at(-1)?' 送信済み':' 既読'):'')+'</small></div>';
 }).join('');
 const lines=catReplies(s);
 const pending=s.inbox?.pending;
 const opts=lines.map((t,i)=>btn('nycat-say-'+i,i===4?padPrint+' スタンプ':esc(t),i===4?'stampAnswer':'')).join('');
 display('nycat',heading('NYAIN　'+esc(s.name))+'<section class="chatWindow'+(compact?' severalPics':'')+'">'+
  '<div class="chatDates"><small>'+(first?first.day+'日目':'トークを始めよう')+'</small>'+
  (thread.length>3?btn('nycat-past','前のやりとり　›','link'):'')+'</div>'+
  (log||'<div class="chatFirst"><canvas class="mailAvatar" width="94" height="94"></canvas><p>何て送ろう？</p></div>')+
  (pending?'<div class="chatPending">……'+btn('phoneClose','スマホをしまって待つ','mint')+'</div>':'<div class="chatAnswers">'+opts+'</div>')+
  '</section>',{back:'phoneChat',key:'catThread',render:talkCat,privateChat:true});
 drawLetterFaces();paintSelfies();
}
function paintSelfies(){
 for(const c of popup.querySelectorAll('canvas[data-selfie]')){
  const pic=s.inbox.items.find(x=>x.seq===Number(c.dataset.selfie));
  if(pic?.data?.scene)paintLetterPhoto(c,pic.data.scene);
 }
}
function oldChat(){
 const items=s.inbox?.items.filter(m=>m.source==='cat').reverse()||[];
 display('nycat',heading('これまでのトーク')+items.map(m=>{
  const copy='<small>'+m.day+'日目 '+workAt(m.at)+'　'+esc(m.title)+'</small>';
  return m.data.kind==='photo'?btn('nycat-photo-'+m.seq,copy+'<br>写真を見る　›'):'<p class="chatPast">'+copy+'<br>'+esc(m.text)+'</p>';
 }).join(''),{back:'nycat',render:oldChat,privateChat:true});
}
function inboxAction(id){
 if((!started||fromTitle)&&!trial)return;
 if(id==='inbox')return mailArchive();
 if(id==='inbox-readall'&&menu==='inbox'){
  if(financeCommit(v=>{
   for(const m of unreadLetters(v))readThread(v,m.thread,m.seq);
   return true;
  }))mailArchive();
  return;
 }
 if(id==='inbox-official')return mailArchive(true);
 if(id==='nycat')return talkCat();
 if(id==='nycat-past')return oldChat();
 if(id.startsWith('bulletin-'))return bulletinAction(id);
 if(id.startsWith('nycat-say-')&&menu==='nycat'){
  if(financeCommit(v=>sendCat(v,Number(id.slice(10)))))talkCat();
  return;
 }
 if(id.startsWith('nycat-photo-')){
  const pic=s.inbox?.items.find(m=>m.seq===Number(id.slice(12))&&m.source==='cat'&&m.data.kind==='photo');
  if(!pic)return talkCat();
  const a=pic.data.scene;
  const place=a.office?watchSites[a.site]:'おうちの机';
  display('nycat',heading(esc(pic.title)+'の自撮り')+'<p>'+pic.day+'日目　'+workAt(pic.at)+'　'+place+'</p>'+
   '<canvas class="fullSelfie" width="360" height="210" data-selfie="'+pic.seq+'"></canvas>'+
   '<p>'+(a.close?'近い、近いってば（笑）':a.office?'このあと、どうしたのかな。':workDesk(s)&&!s.work.desk.office&&pic.day===s.day?'……そこにいるじゃん。':'前足で、送信。')+'</p>'+
   btn('nycat','トークに戻る','mint'),{render:()=>inboxAction(id),privateChat:true});
  return paintSelfies();
 }
 const m=s.inbox?.items.find(x=>id==='inbox-open-'+x.seq);
 if(!m)return mailArchive();
 if(m.source==='cat')return talkCat();
 if(m.source==='peer')return companyInbox();
 if(readLetter(m))openBulletin(m);
}

// A compact header shares its only row with actions. At work the upper
// window beside the wall clock remains clear, even in the split layout.
let mailOwner=null,observedSeq=0,waitingLetter=0,liveLetter=null,lastPetCheck=-1,quietUntil=0;
function dismissLetterBanner(){
 if(!liveLetter)return;
 $('letterBanner').hidden=true;
 liveLetter=null;
}
function letterRoomClear(){
 const desk=workDesk(s);
 // Paused room effects cannot finish until the owner comes home. They
 // should not suppress the whole shift's notifications.
 return !popup.open&&!document.hidden&&!recording&&!blocked&&(!fromTitle||lifeReplay())&&!readingResume(s)&&
  !press&&!pendingTap&&!signalDown&&!s.intro&&s.scene==='room'&&!s.flow&&!s.action&&!s.visit&&!s.chore&&!s.match&&!s.clip&&
  !s.relocation&&!s.thrill&&!s.quiz&&!s.quizInvite&&!s.guests?.bell&&
  (desk||!s.diary.stamp&&!s.diary.discovery&&!s.house.reply)&&
  !mealInProgress(s)&&!holidayMorning(s)&&(!holidayActive(s)||s.holidayPlay.hobby==='tv')&&!hasPackage(s,'bell')&&!salesPlaying&&
  !s.work?.desk?.watching&&!s.target&&!$('topControls').inert&&
  !$('phoneTool').disabled&&!['bonusToast','transferToast','albumToast'].some(key=>$(key)&&!$(key).hidden);
}
function showLetterBanner(m,now){
 const node=$('letterBanner'),top=$('top').getBoundingClientRect();
 const roomy=top.height>=96,desk=workDesk(s),compact=!roomy&&top.top<64;
 if(compact){
  const field=stage.getBoundingClientRect();
  const left=Math.round(field.width*.2);
  node.style.left=field.left-top.left+left+'px';
  node.style.width=field.width-left-6+'px';
  node.style.top=field.top-top.top+5+'px';
 }else{
  node.style.left=node.style.width='';
  node.style.top=roomy?'3px':'-54px';
 }
 const catMail=m.source==='cat',chat=letterApp(m)==='phoneChat';
 // For a public post, use the photographed cat rather than today's coat.
 const post=['post','tv'].includes(m.data?.kind)&&socialPost(s,m.data.post);
 const part=post?.status==='public'&&socialParts(s,post)[0];
 const portrait=catMail?m.data.scene:part?{coat:part.m.coatId??part.m.coat??part.m.photo?.coat??defaultCoat,stage:part.stage??'adult'}:null;
 const extra=portrait?'<canvas width="54" height="54"></canvas>':
  m.source==='nyasa'&&s.nyasa?.broker?'<span class="mailBroker">'+nyLogos[s.nyasa.broker]+'</span>':'';
 node.style.setProperty('--letter-ink',letterMark(m.source)[1]);
 const peek=desk&&!workLunch(s)&&(catMail||m.source==='peer');
 node.innerHTML=letterIcon(m.source)+'<span class="mailText"><strong>'+(chat?'NYAIN <span>':'')+
  esc(m.title)+(chat?'</span>':'')+'</strong><span>'+esc(letterSummary(m))+'</span></span>'+extra+
  (peek?'<span class="mailPeek">のぞく</span>':'');
 node.hidden=false;
 const pic=node.querySelector('canvas');
 if(pic)paintLetterPhoto(pic,portrait,true);
 liveLetter={seq:m.seq,until:now+4000,width:innerWidth,height:innerHeight};
 if(catMail||m.source==='peer')sound(catMail?810:620);
}
// Both notification surfaces use the same gesture. A drag, a tap started
// elsewhere or a press held past the timeout must not activate the next view.
function letterGesture(node,active,hide,open){
 let finger=null,tapOK=false;
 node.addEventListener('pointerdown',e=>{
  if(!active()||!e.isPrimary)return;
  node.setPointerCapture?.(e.pointerId);
  finger={id:e.pointerId,x:e.clientX,y:e.clientY,seq:active().seq};tapOK=false;
 });
 node.addEventListener('pointermove',e=>{
  if(finger?.id===e.pointerId&&finger.y-e.clientY>18)hide();
 });
 node.addEventListener('pointercancel',()=>{finger=null;tapOK=false});
 node.addEventListener('pointerup',e=>{
  tapOK=finger?.id===e.pointerId&&finger.seq===active()?.seq&&Math.hypot(finger.x-e.clientX,finger.y-e.clientY)<14;
  finger=null;
 });
 node.addEventListener('click',e=>{
  const item=active();
  if(!item||e.detail&&!tapOK||performance.now()>=item.until){e.stopPropagation();return}
  open(item);
 });
}
// The title slot is a temporary preview, never an extra row. A single
// preview per new arrival keeps the title stable on Back and app switching.
const shownInPhone=new WeakMap();
function phoneLetterText(m){
 if(m.source==='cat'){
  const photo=s.inbox.items.findLast(x=>x.source==='cat'&&!x.read&&x.day===m.day&&x.at===m.at&&x.data.kind==='photo');
  if(photo)return photo.text;
 }
 if(m.source==='nyasa'){
  const d=m.data;
  return ({auto:'初めての積立が完了',miss:'積立を３回見送り',month:d.month&&Number(d.month.slice(-2))+'月の運用レポート',
   rent:d.tier===2?'家賃半年分の目安に到達':'家賃３か月分の目安に到達',profit:'運用益が節目に到達',move:'保有商品の値動き'})[d.kind]||m.text;
 }
 return letterSummary(m);
}
function phoneLetter(messages){
 const top=phoneSheet?.top,title=top?.querySelector('strong'),m=messages[0];
 if(!title||!m||m.seq<=(shownInPhone.get(s)||0))return;
 shownInPhone.set(s,m.seq);
 const item={seq:m.seq,until:performance.now()+4000};
 const row=document.createElement('button');
 row.className='titleLetter';row.type='button';
 const channel=letterApp(m)==='phoneChat'?'NYAIN　':'';
 const many=messages.length>1;
 row.innerHTML=letterIcon(m.source)+'<span class="titleBody"><span class="titleSender">'+
   (many?'受信箱に新着':channel+esc(m.title))+'</span><span class="titleText">'+
   esc(many?m.title+' ほか':phoneLetterText(m))+'</span></span><i class="phoneChevron"></i>';
 const hide=()=>{
  title.hidden=false;row.remove();clearTimeout(timer);
  document.removeEventListener('visibilitychange',hide);
 };
 const timer=setTimeout(hide,4000);
 document.addEventListener('visibilitychange',hide);
 letterGesture(row,()=>row.isConnected&&popup.open&&phoneSheet?.top===top?item:null,hide,()=>{
  hide();inboxAction(many?'inbox':'inbox-open-'+item.seq);hud();
 });
 title.hidden=true;title.after(row);
 if(waitingLetter&&waitingLetter<=m.seq)waitingLetter=0;
}
function installLetterBanner(){
 const node=$('letterBanner');
 if(!node?.addEventListener)return;
 letterGesture(node,()=>liveLetter,dismissLetterBanner,()=>{
  const seq=liveLetter.seq;dismissLetterBanner();
  if(letterRoomClear()){inboxAction('inbox-open-'+seq);hud()}
 });
 document.addEventListener('pointerdown',e=>{if(liveLetter&&!node.contains(e.target))dismissLetterBanner()},true);
 document.addEventListener('visibilitychange',dismissLetterBanner);
}
if(typeof document!=='undefined')installLetterBanner();
function letterFrame(now){
 if(mailOwner!==s){
  mailOwner=s;observedSeq=s.inbox?.seq||0;waitingLetter=0;lastPetCheck=-1;quietUntil=0;
  dismissLetterBanner();
 }
 if((!started||trial||fromTitle)&&!lifeReplay()||!s.gameStart||blocked||document.hidden){dismissLetterBanner();return}
 const minute=Math.floor(s.clock/60);
 if(popup.open&&phoneSheet?.route?.key==='catThread'&&catReplyDue(s)){
  if(!financeCommit(v=>{syncCatLetter(v);readThread(v,'cat',v.inbox.seq)}))return;
  talkCat();
 }
 if(popup.open&&s.company?.peer?.share?.due<=Date.now()){
  const receipt=$('nyainWaiting');
  if(receipt){receipt.textContent=receipt.dataset.reply;receipt.removeAttribute('id')}
 }
 if((minute!==lastPetCheck||catReplyDue(s))&&!popup.open&&!s.flow&&!readingResume(s)){
  lastPetCheck=minute;
  if(syncCatLetter(s))save();
 }
 const box=s.inbox;
 if(!box)return;
 if(liveLetter&&(now>=liveLetter.until||innerWidth!==liveLetter.width||innerHeight!==liveLetter.height||!letterRoomClear()))dismissLetterBanner();
 if(observedSeq<box.seq){
  const fresh=box.items.filter(m=>m.seq>observedSeq&&!m.read);
  // Show the selfie, not the third paw in a burst.
  const top=fresh.find(m=>m.source==='cat'&&m.data.scene)||fresh.find(m=>m.source==='peer')||fresh.at(-1);
  observedSeq=box.seq;
  if(top&&(!liveLetter&&now>=quietUntil||workDesk(s)&&['cat','peer'].includes(top.source)))waitingLetter=top.seq;
 }
 if(!waitingLetter||liveLetter)return;
 const m=box.items.find(m=>m.seq===waitingLetter);
 if(!m||m.read||m.day<s.day-1||m.day<s.day&&!bulletinMedia.includes(m.source)){waitingLetter=0;return}
 if(now<quietUntil||!letterRoomClear()||now<until||!workDesk(s)&&!holidayActive(s)&&roomFeed().queue.length)return;
 waitingLetter=0;quietUntil=now+7000;
 showLetterBanner(m,now);
}

// Reuse the desk clock and its thresholds without turning on a camera.
function privateChatFrame(now,dt){
 if(!phoneSheet?.route?.privateChat||(!started||trial)&&!lifeReplay()||document.hidden||!workDesk(s)||
    !['shift','reply'].includes(s.work.phase)||workLunch(s)||blocked)return;
 const d=s.work.desk,visits=d.visits,caught=d.caught,j=s.work.sales?.job;
 const due=j&&(j.status==='planned'&&workClock(s)>=j.at||j.status==='offered'&&workClock(s)>=(j.at<720?689:1048));
 if(due||hasPackage(s,'bell')&&!d.office||s.guests?.bell){
  d.watching=false;close();lastPanel='';hud();return;
 }
 workFrame(dt,true);
 if(d.caught!==caught||visits!==d.visits||workLunch(s)||!workDesk(s)||s.guests?.bell||!d.office&&hasPackage(s,'bell')){
  d.watching=false;close();lastPanel='';save();hud();return;
 }
 const label=phoneSheet?.top?.querySelector('strong');
 if(label){
  const n=Math.floor(d.risk),text='勤務中　サボり '+Math.floor(n/60)+'分 '+String(n%60).padStart(2,'0')+'秒';
  if(!label.querySelector('.chatRisk'))label.insertAdjacentHTML('beforeend','<small class="chatRisk"></small>');
  const risk=label.querySelector('.chatRisk');
  if(risk.textContent!==text)risk.textContent=text;
 }
 if(now-savedAt>2500){save();savedAt=now}
}
