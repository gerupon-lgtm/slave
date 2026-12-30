// The phone contains appointments and accounts. Memory pages live in the journal.
function askGameDate(){
 const suggested=suggestedStart(s);
 display('gameDate',heading(esc(s.name)+'をお迎えした日は？')+
  '<p>一緒に暮らして、今日で'+s.day+'日目。<br>１日目を記念日にしましょう。</p>'+
  '<label class="startDate">お迎え記念日<input type="date" id="startDate" min="1900-01-01" max="9900-12-31" required value="'+suggested+'"></label>'+
  '<p id="gamePreview" aria-live="polite"></p><small>日数、時刻、持ち物や予定は引き継ぎます。記念日は一度だけ決められます。</small>'+
  btn('startConfirm','この日にする','sun')+btn('back','決めずにタイトルへ','link'));
 const field=$('startDate');
 const previewDate=()=>{
  const start=field.value;
  $('gamePreview').textContent=companyDate(start)&&start>=field.min&&start<=field.max?
    'ゲームの今日は '+gameLabel(socialDatePlus(start,s.day-1)):'カレンダーから日付を選んでください。';
 };
 field.oninput=previewDate;previewDate();
}
function dateAction(id){
 if(id==='back')return title();
 if(id!=='startConfirm')return;
 const start=$('startDate').value;
 if(!companyDate(start)||start<'1900-01-01'||start>'9900-12-31'){
  $('gamePreview').textContent='お迎え日をカレンダーで選んでください。';return;
 }
 if(financeCommit(v=>chooseStart(v,start))){
  observeDay(s,Date.now());resumeBoard();
 }
}
let stampMinute=-1,wallLabel='';
function updateHomeClock(time){
 const book=$('bookTool'),device=$('phoneTool'),wall=$('wallDate');
 if(!book||!device||!wall)return;
 const mark=typeof hasNewDiary==='function'&&hasNewDiary(s);
 if(book.dataset&&book.dataset.fresh!==(mark?'yes':'no'))book.dataset.fresh=mark?'yes':'no';
 const fresh=s.notices?.list.some(x=>x.fresh&&(x.key!=='social'||!settlingIn(s)))?'yes':'no';
 if(device.dataset&&device.dataset.fresh!==fresh)device.dataset.fresh=fresh;
 if(typeof updateLetterBadge==='function')updateLetterBadge(device);
 const locked=!!(s.relocation||s.flow||s.thrill||s.quiz||s.visit||s.chore||s.match||s.scene!=='room');
 if(device.disabled!==locked)device.disabled=locked;
 if(!s.gameStart||trial){wall.textContent='';return}
 const minute=Math.floor(Date.now()/60000);
 if(minute!==stampMinute){
  stampMinute=minute;
  wallLabel=new Date().toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
 }
 const day=gameDate(s),md=day.slice(5).replace('-','/');
 const current='現実 '+wallLabel;
 if(wall.textContent!==current)wall.textContent=current;
 const clock=$('time');

 const label='ゲーム '+md+'\n'+time;
 if(clock.textContent!==label){clock.textContent=label;clock.title='ゲーム内 '+gameLabel(day)+'　'+time}
}
const phoneApps=[
 ['social-menu','SNS','#7ccccc','M4 6h16v10h-7l-4 4v-4H4z M8 10h1v1H8z M12 10h1v1h-1z M16 10h1v1h-1z'],
 ['phoneChat','NYAIN','#99d595','M5 18V5l5 3h4l5-3v13l-4 2H9z M9 12v1m6-1v1m-4 3h2'],
 ['notice-list','お知らせ','#ffd57b','M5 17h14l-2-4V9a5 5 0 0 0-10 0v4z M11 20h2 M12 3V2'],
 ['work-menu','仕事','#91bde6','M3 8h18v12H3z M9 8V5h6v3 M3 12h18 M12 11v3'],
 ['cash-book','家計簿','#ffa774','M5 8l11-4v4 M4 8h16v12H4z M20 12h-6v4h6 M16 14h1'],
 ['nyasa-menu','NYASA','#d4b5ef','M4 4v16h16 M7 15l4-5 3 2 6-7 M15 5h5v5'],
 ['phoneShop','買い物','#f5bdc5','M3 5h3l2 10h10l3-7H7 M9 18v1m8-1v1'],
 ['estate-menu','住まい','#ffcf8d','M3 11l9-8 9 8h-3v9H6v-9z M10 20v-6h4v6'],
 ['phoneGuests','来客と配達','#9bd8e2','M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10 M8 5l9 4v4']
];
function phoneAction(id){
 if(!started&&!trial||fromTitle&&!trial)return;
 if(id==='phone'&&s.day===1&&!settlingIn(s))roomFeed().guide.phone=0;
 if(id==='phoneClose')return close();
 if(id==='phoneReturn')return returnPhone();
 if(id==='phoneDraft'&&menu==='phoneHome'&&s.social?.drafts.length&&socialAvailable(s)){
  const drafts=s.social.drafts;
  return drafts.length===1?socialEditor(drafts[0].id):socialDrafts();
 }
 if(id==='phonePrev'||id==='phoneNext')return turnPhone(id==='phoneNext'?1:-1);
 if(id==='phoneChat'){
  if(typeof nyainHome==='function')return nyainHome();
  if(s.company?.peer?.spoken)return companyInbox();
  return display('phone',heading('NYAIN')+'<p>まだメッセージはありません。</p><small>Web会議で'+esc(s.name)+'の姿を見た後輩が、声をかけてくれるかも。</small>'+btn('phone','スマホに戻る'));
 }
 if(id==='phoneGuests'){
  return display('phone',heading('来客と配達')+(canVisit(s)&&!workDesk(s)?btn('guest-list','来客の手帳','mint'):'<p>今の用事が済んだら、玄関を確認できます。</p>')+
   btn('goods-orders','注文したもの')+btn('fan-menu','事務所の受取箱')+btn('notice-list','お知らせ')+btn('phone','スマホに戻る','link'),()=>phoneAction(id));
 }
 if(id==='phoneShop')return display('phone',heading('買い物')+btn('phoneStore','猫グッズ','mint')+
  btn('goods-orders','注文したもの')+btn('living-menu','ごちそう・家電・修繕')+btn('watch-menu','機材と見守り')+btn('goods-closet','押し入れ')+btn('phone','スマホに戻る','link'),()=>phoneAction(id));
 if(id==='phoneStore')return shop();
 if(!['phone','phoneAll','phoneSimple'].includes(id)||s.flow||s.thrill||s.relocation||s.quiz||s.visit||s.match||s.scene!=='room')return;
 if(s.intro)enterRoom(s);
 const all=id==='phoneAll'||id==='phone'&&(phoneSheet?phoneFromList:settings.phoneAll===true);
 phoneHome(all);
}
// The two entrances always stay put. Only the caption on the keepsake changes.
function phoneIcon(key){
 const [,,color,path]=phoneApps.find(a=>a[0]===key);
 return '<svg aria-hidden="true" viewBox="0 0 24 24" style="background:'+color+'"><path d="'+path+'"/></svg>';
}
function phoneWorkToday(){
 return workToday(s).label;
}
function phoneCaption(hasMail=false){
 const arrow='<i class="phoneChevron"></i>';
 const offer=(id,key,text)=>btn(id,phoneIcon(key)+'<span>'+text+'</span>'+arrow,'phoneOffer');
 // The amount shown is the posted salary, not today's estimate or the net change.
 const last=s.finance?.closings?.at(-1);
 if(s.day===2&&last?.day===1){
  const salary=ledgerInfo(s).rows.find(r=>r[0]>last.from&&r[0]<=last.to&&r[3]==='salary')?.[4];
  if(salary>0)return offer('cash-mornings-1','cash-book','家計簿　初給料 ＋'+shortCoins(salary)+'コイン');
 }
 // Use the keepsake slot only. A draft never spends free time on opening.
 if(settings.hints!==false&&s.social?.drafts.length&&socialAvailable(s)){
  const drafts=s.social.drafts;
  const text=drafts.length>1?'SNSの下書きを選ぶ':drafts[0].left?'下書きの続きを作る':'完成した下書きを見る';
  return offer('phoneDraft','social-menu',text);
 }
 const social=!hasMail&&s.day===1&&!settlingIn(s)&&!s.social?.posts?.length&&
  !s.notices?.list.some(x=>x.key==='social'&&x.read);
 if(social&&settings.hints!==false)return offer('social-menu','social-menu','SNSでお迎えを報告する');
 const note=s.day===1?'を迎えた日':anniversary(s)?'のお迎え記念日':'と暮らして'+s.day+'日目';
 return '<div class="phoneKeepsake">'+padPrint+'<span>'+esc(s.name)+note+'</span>'+padPrint+'</div>';
}
function paintPhonePhoto(canvas){
 // Reuse room art on a separate canvas. A real room can be mid-animation,
 // in another house, or have the cat outside the small portrait.
 const v=fresh(s.name),original=g;
 Object.assign(v,{previewAge:ageOf(s),previewGender:ownerGender(s),coatId:s.coatId,
  clock:s.clock,age:35,cat:{x:s.meal==='done'?115:93,y:159},p:{x:213,y:165}});
 v.life.wand={x:292,y:209};
 try{
  g=canvas.getContext('2d');g.imageSmoothingEnabled=false;g.translate(-14,-6);
  withCatStyle(v.coatId,()=>drawRoom(v));
 }finally{g=original}
}
function phoneHome(all){
 const messages=typeof unreadLetters==='function'?unreadLetters(s):[];
 const count=messages.length||phoneNotices(s).filter(x=>x.fresh).length;
 function tile([key,label],note=''){
  const dot=messages.some(m=>letterApp(m)===key||key==='social-menu'&&socialBulletin(m))||key==='notice-list'&&count||key==='estate-menu'&&pendingBonuses(s).length||
   key==='phoneChat'&&s.company?.peer?.pending&&!s.company.peer.read;
  return btn(key,phoneIcon(key)+'<span>'+label+'</span>'+(note?'<small>'+note+'</small>':''),'appTile'+(dot?' dot':''));
 }
 const time=$('time').textContent.split(' ').at(-1);
 const dates='<div class="handsetTimes"><div class="gameWhen"><span>ゲーム内</span><b>'+gameLabel(gameDate(s))+'</b><strong>'+time+'</strong></div>'+
  '<div class="realWhen"><small>'+s.day+'日目　／　現実 '+esc(wallLabel||financeDate())+'</small><span>一時停止中</span></div></div>';
 let body;
 if(all){
  body='<div class="appGrid">'+phoneApps.map(app=>tile(app)).join('')+'</div>'+
   '<label class="phonePreference"><input type="checkbox" id="preferApps"'+(settings.phoneAll===true?' checked':'')+'>次からこの一覧を開く</label>';
 }else{
  const grid='<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="currentColor">'+
   Array.from({length:9},(_,i)=>'<rect x="'+(i%3*8+1)+'" y="'+(Math.floor(i/3)*8+1)+'" width="6" height="6" rx="1.3"/>').join('')+'</svg>';
  body='<div class="phoneMoment"><canvas id="phonePhoto" width="322" height="178" aria-label="'+esc(s.name)+'と下僕"></canvas>'+phoneCaption(messages.length>0)+'</div>'+
   '<div class="phonePair">'+tile(phoneApps.find(a=>a[0]==='work-menu'),phoneWorkToday())+
    tile(phoneApps.find(a=>a[0]==='notice-list'),count?(messages.length?'受信箱　未読'+count+'件':'暮らしの新着'+count+'件'):'新着なし')+'</div>'+
   btn('phoneAll',grid+'すべてのアプリ<i class="phoneChevron"></i>','openApps');
 }
 display('phoneHome',heading(all?'すべてのアプリ':'下僕のスマホ')+dates+body,{all});
 if(messages.length&&typeof phoneLetter==='function')phoneLetter(messages);
 if(all){
  const pref=$('preferApps');
  pref.onchange=()=>{
   settings.phoneAll=pref.checked;
   try{gameStorage().setItem(config,JSON.stringify(settings))}catch{problem='表示設定を保存できませんでした'}
  };
 }else paintPhonePhoto($('phonePhoto'));
}
const phoneScreens=new Set(['inbox','nycat','bulletin','phone','phoneHome','work','offer','company','office','finance','nyasa','notice','fire','social','fan','privacy',
 'goods','goodsConfirm','goodsStore','goodsItem','watch','living','estate','guestBook']);
// Keep the previous view, never the button that opened it. After a save only
// explicit read-only renderers can be used, never an old confirmation or form.
let phoneSheet=null,phoneFromList=false;
const phoneTrail=[];
function resetPhone(){phoneSheet=null;phoneFromList=false;phoneTrail.length=0}
function currentPhoneSheet(sheet){
 // In a job preview the disposable work record is replaced on commit,
 // while the regular save revision stays unchanged.
 return sheet.owner===s&&sheet.revision===s.revision&&(!trial||sheet.work&&sheet.work===s.work);
}
function returnPhone(){
 if(!popup.open||!phoneSheet)return;
 if(phoneSheet.owner!==s)return close();
 while(phoneTrail.length){
  const previous=phoneTrail.pop();
  // An animated preview stops while its canvas is off screen. Redraw it
  // from the stored scene, never by replaying the capture button.
  if(currentPhoneSheet(previous)&&!previous.route?.redraw){
   menu=previous.menu;
   phoneSheet=previous;
   previous.route?.resume?.();
   popup.replaceChildren(previous.top,previous.wrap,previous.nav);
   popup.scrollTop=0;
   layoutPhone();
   return;
  }
  if(previous.render){
   phoneSheet=null;
   previous.render();
   if(phoneSheet?.key===previous.key)phoneSheet.page=previous.page;
   return;
  }
 }
 return phoneAction('phone');
}
function formatPhone(k,route){
 if(!popup.classList?.toggle||!popup.ownerDocument)return;
 const deskExample=trial&&currentCheck?.id.startsWith('job-');
 const eligible=phoneScreens.has(k)||k==='guestName'&&phoneSheet?.menu==='guestBook';
 // The frame supplies the close button. Keep it on pages opened from the
 // phone in a trial, while leaving directly opened event panels standalone.
 const trialPhone=trial&&(k==='phoneHome'||phoneSheet?.owner===s||lifeReplay());
 const on=eligible&&(deskExample||trialPhone||!trial&&(s.gameStart||k.startsWith('phone'))&&!fromTitle);
 popup.classList.toggle('inPhone',!!on);
 if(!on||!popup.open||s.relocation||k==='phoneHome'||phoneSheet&&phoneSheet.owner!==s)resetPhone();
 if(!on)return;
 const wrap=document.createElement('div');
 wrap.className='phoneContent';
 if(k==='phoneHome'){
  phoneFromList=!!route?.all;
  wrap.classList.add('phoneStart');
 }
 while(popup.firstChild)wrap.appendChild(popup.firstChild);
 const title=wrap.querySelector('h2');
 const key=k+'|'+(route?.key||title?.textContent);
 let page=route?.keepPage&&phoneSheet?.key===key?phoneSheet.page:0;
 if(phoneSheet&&phoneSheet.menu!=='phoneHome'&&phoneSheet.key!==key){
  const parent=phoneTrail.findIndex(sheet=>sheet.key===key);
  if(parent>=0)page=phoneTrail.splice(parent)[0].page;
  else{
   phoneTrail.push(phoneSheet);
   if(phoneTrail.length>12)phoneTrail.shift();
  }
 }
 for(let i=phoneTrail.length-1;i>=0;i--){
  const sheet=phoneTrail[i];
  if(currentPhoneSheet(sheet))continue;
  if(sheet.render)phoneTrail[i]={key:sheet.key,page:sheet.page,render:sheet.render};
  else phoneTrail.splice(i,1);
 }
 const back=route?.back||(phoneTrail.length?'phoneReturn':wrap.firstElementChild?.dataset.phoneBack||'phone');
 const top=document.createElement('div');
 top.className='phoneTop';
 top.innerHTML=(k==='phoneHome'&&phoneFromList?'<button data-act="phoneSimple" aria-label="かんたん表示に戻る">‹</button>':
  k==='phoneHome'||s.relocation?'<span></span>':'<button aria-label="'+(back==='phone'?(phoneFromList?'すべてのアプリに戻る':'スマホのホーム'):'前の画面に戻る')+'" data-act="'+esc(back)+'">‹</button>')+
  '<strong>'+esc(title?.textContent||'下僕のスマホ')+'</strong><button aria-label="スマホをしまう" data-act="phoneClose">×</button>';
 title?.remove();
 const nav=document.createElement('div');
 nav.className='sheetTurns';nav.hidden=true;
 nav.innerHTML=btn('phonePrev','‹ 前へ')+'<span></span>'+btn('phoneNext','次へ ›');
 popup.append(top,wrap,nav);
 phoneSheet={wrap,nav,top,key,page,menu:k,owner:s,revision:s.revision,work:trial?s.work:null,route,
  render:typeof route==='function'?route:route?.render};
 if(k!=='phoneHome')requestAnimationFrame(()=>{if(phoneSheet?.wrap===wrap)layoutPhone()});
}
// Paginate actual DOM nodes. Inputs, listeners and focus survive a page turn.
function layoutPhone(){
 if(!phoneSheet||!popup.open||menu==='phoneHome')return;
 // A pinned footer (the draft action) stays outside the page turns.
 const {nav}=phoneSheet,wrap=phoneSheet.wrap.querySelector('.phonePages')||phoneSheet.wrap;
 const container=wrap.children.length===1&&wrap.firstElementChild.matches('section')?wrap.firstElementChild:wrap;
 const nodes=[...container.children].flatMap(n=>{
  if(!n.matches('.cashEntries,.purchaseWallet,.tradeOptions'))return [n];
  n.style.display='contents';
  return [...n.children];
 });
 nodes.forEach(n=>{if(n.dataset.fold){n.hidden=false;delete n.dataset.fold}});
 nav.hidden=true;wrap.style.overflow='hidden';wrap.scrollTop=0;
 const pages=[[]];
 if(wrap.scrollHeight>wrap.clientHeight+2){
  nav.hidden=false;
  // Each page starts inside the same padding. Allow for the first and
  // last item's margins even when the neighbouring page is hidden.
  const style=getComputedStyle(wrap),padding=parseFloat(style.paddingTop);
  const room=wrap.clientHeight-parseFloat(style.paddingBottom)+1;
  let start=wrap.getBoundingClientRect().top;
  for(const item of nodes){
   if(item.hidden||!item.offsetHeight)continue;
   const bounds=item.getBoundingClientRect(),margins=getComputedStyle(item);
   if(bounds.bottom+parseFloat(margins.marginBottom)-start>room&&pages.at(-1).length){
    const previous=pages.at(-1),heading=previous.at(-1);
    // A heading belongs on the page with its first option.
    const next=[];
    start=bounds.top-padding-parseFloat(margins.marginTop);
    if(previous.length>1&&heading.matches('h2,h3')){
     const top=heading.getBoundingClientRect().top-padding-parseFloat(getComputedStyle(heading).marginTop);
     if(bounds.bottom+parseFloat(margins.marginBottom)-top<=room){
      next.push(previous.pop());start=top;
     }
    }
    pages.push(next);
   }
   pages.at(-1).push(item);
  }
 }else pages[0]=nodes;
 phoneSheet.pages=pages;
 turnPhone(0);
}
function turnPhone(delta){
 if(!phoneSheet?.pages)return;
 const {pages,nav}=phoneSheet,wrap=phoneSheet.wrap.querySelector('.phonePages')||phoneSheet.wrap;
 const index=phoneSheet.page=Math.max(0,Math.min(pages.length-1,phoneSheet.page+delta));
 pages.forEach((page,n)=>page.forEach(item=>{
  if(n!==index){item.hidden=true;item.dataset.fold='1'}
  else if(item.dataset.fold){item.hidden=false;delete item.dataset.fold}
 }));
 nav.hidden=pages.length<2;
 nav.firstElementChild.disabled=index===0;nav.lastElementChild.disabled=index===pages.length-1;
 nav.querySelector('span').textContent=(index+1)+' / '+pages.length;
 wrap.scrollTop=0;
 // A single illustration or expanded explanation may be taller than a short landscape display.
 wrap.style.overflowY=wrap.scrollHeight>wrap.clientHeight+2?'auto':'hidden';
}
globalThis.addEventListener?.('resize',()=>{if(phoneSheet)requestAnimationFrame(layoutPhone)});
