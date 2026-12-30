// Only the real, in-game stage can enter the private album. The standalone
// caption editor, personal file picker and replays never call this function.
function diaryCapture(v,image){
 if(!started||trial||blocked||!image||fromTitle)return '';
 observeDay(v,Date.now());
 const o=v.observations,c=o.current;
 if(c.date!==calendarDate(Date.now(),calendarZone()))return '日付を確認してください。前の日記はそのままです。';
 // Hobby props and poses are drawn over the room by a separate scene.
 // Use the existing size-limited stage snapshot for those frames.
 const hobby=typeof holidayActive==='function'&&holidayActive(v);
 const frame=!hobby&&['room','hug'].includes(v.scene)&&!v.flow&&!v.visit&&!v.chore&&!v.quiz&&!v.thrill&&
   !v.relocation&&!v.house.flehmen&&!watchOffice(v)?pose(v):null;
 let media;
 if(frame&&validRoomFrames([frame])){
  media={frame,cat:residentId(v),house:wallet(v).count,trust:v.contact?.trust??0,gender:ownerGender(v),coat:v.coatId??defaultCoat,stage:ageOf(v)||'adult'};
 }else{
  // A compact raster only for scenes the pose player cannot reproduce.
  try{
   const canvas=document.createElement('canvas');canvas.width=canvas.height=360;
   const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
   ctx.drawImage(image,0,0,360,360);
   media={image:canvas.toDataURL('image/webp',.9)};
   if(hobby)media.holiday=true;
  }catch{return '写真をアルバムに残せませんでした。'}
 }
 const old={actors:c.actors.map(x=>({...x})),count:c.count,selected:c.selected};
 if(!addDiaryShot(v,media))return '写真の空きがありません。書き出すか、整理してください。';
 const kind=observationKind(v);
 noticeCat(v,kind==='home'?'phone':kind);
 if(!save(true,v)){
  c.shots.pop();Object.assign(c,old);
  return 'アルバムに保存できませんでした。画像は端末に保存できます。';
 }
 const percent=watchStorageSize(v)/watchLimit;
 return percent>=.9?'保存しました。写真の空きがわずかです。書き出し・整理を。':
  percent>=.8?'保存しました。写真の容量が８割を超えました。':'元の写真は手帳の「写真アルバム」に保存済みです。';
}
function diaryEntrance(v){
 const unread=pendingDiary(v),latest=unread||v.observations?.pages.at(-1);
 const preview=latest?'<span class="ddPreview">'+diaryPrint(latest)+'<small>'+diaryDate(latest.date)+'</small></span>':'';
 return '<div class="diaryEntrance">'+btn('journal-memory-latest',(unread?'● ':'')+'下僕観察日記'+preview,unread?'sun':'mint')+
  btn('journal-memory-list','写真アルバム','mint')+'</div>';
}
const diaryTopics={home:'いつもの場所',meal:'ごはんの時間',pet:'きょうの手',lap:'おひざ',toy:'じゃらしに夢中',
 box:'お気に入りの箱',phone:'撮りっこ',tower:'てっぺん',away:'おるすばん'};
const diaryButtons=(id,label,cls='')=>btn('journal-memory-'+id,label,cls);
function diaryDate(date){
 const d=new Date(date+'T00:00:00Z');
 return (d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日（'+'日月火水木金土'[d.getUTCDay()]+'）';
}
function diaryGroups(pages){
 const groups=[];
 for(let n=pages.length-1;n>=0;n--){
  const month=pages[n].date.slice(0,7);
  if(groups.at(-1)?.month!==month||groups.at(-1).items.length>=3)groups.push({month,items:[]});
  groups.at(-1).items.push(n);
 }
 return groups;
}
function diaryNav(label,prev,next){
 const arrow=(action,glyph,txt)=>'<button class="ddArrow" aria-label="'+txt+'" '+
   (action?'data-act="journal-memory-'+action+'"':'disabled')+'>'+glyph+'</button>';
 return '<div class="ddNav">'+arrow(prev,'‹','前の記録')+'<div><span>現実</span> '+esc(label)+'</div>'+arrow(next,'›','次の記録')+'</div>';
}
function diaryPrint(p,shot){
 const url=diaryPicture(p.author,shot);
 if(!url)return '<span class="ddLost">写真を読み込めませんでした。</span>';
 return '<span class="ddPhoto"><img alt="'+(shot?'下僕の一枚':esc(p.author.name)+'の目線')+'" src="'+esc(url)+'"></span>';
}
function diaryRead(p){
 const name=esc(p.author.name);
 return '<div class="ddWriting">'+p.body.map(t=>'<div>'+esc(t)+'</div>').join('')+
  '<div class="ddSignature">'+name+' <svg aria-hidden="true" viewBox="0 0 22 22">'+
  '<circle cx="11" cy="11" r="10" stroke="currentColor" fill="none"/><path fill="currentColor" d="M6 15q0-2 3-5t5 0q5 6 0 6H8Z"/>'+
  [[5,9],[9,6],[14,6],[17,9]].map(([x,y])=>'<ellipse fill="currentColor" cx="'+x+'" cy="'+y+'" rx="1.5" ry="2"/>').join('')+'</svg></div></div>';
}
let diaryView;
function diaryPage(mode,i,choice=-1){
 const pages=albumPages(s),p=pages[i],previous=diaryView;
 const current=!!p&&p===s.observations.current;
 if(current&&(mode==='read'||mode==='pair'))mode='own';
 const d=diaryView={mode,i,choice,from:previous?.from||'book',prior:previous?.mode||'list'};
 const b=diaryButtons;
 let title='写真アルバム',body='',nav='',foot='',back='book',left='',right='';
 if(!p){
  title=mode==='read'?'下僕観察日記':title;
  body='<div class="ddEmpty"><strong>まだ、まっさら。</strong><br>'+(mode==='read'?
   '遊んだ日のことを、次に会う日に<br>'+esc(s.name)+'が書いてくれます。':'「撮影」で撮った写真を<br>ここで見返せます。')+'</div>';
  mode='empty';foot=b('book','手帳に戻る','mint');
 }else if(mode==='list'){
  const groups=diaryGroups(pages),at=groups.findIndex(g=>g.items.includes(i)),group=groups[at];
  const [y,m]=group.month.split('-');
  left=groups[at+1]?'list-'+groups[at+1].items[0]:'';
  right=groups[at-1]?'list-'+groups[at-1].items[0]:'';
  nav=diaryNav(y+'年 '+Number(m)+'月',left,right);
  body='<div class="ddCards">'+group.items.map(index=>{
   const item=pages[index],shot=item.shots[item.selected];
   const detail=item.author?esc(item.author.name)+'　'+diaryTopics[item.author.kind]:'撮った写真　'+item.shots.length+'枚';
   return b('open-'+index,diaryPrint(item,shot)+'<span>'+(item.author&&!item.read?'<em>新着</em>':'')+diaryDate(item.date)+
    '<small>'+detail+'</small></span><span>›</span>');
  }).join('')+'</div>';
  foot=b('book','手帳に戻る','mint');
 }else{
  const shot=p.shots[p.selected],who=socialRoles[p.author?.role??socialRole(s)],name=esc(p.author?.name??s.name);
  const catTitle=name+'の目線',ownTitle=who+'の一枚';
  const reading=mode==='read',own=mode==='own',pair=mode==='pair';
  const image=(m,x)=>b('zoom-'+m,diaryPrint(p,x)+'<i aria-hidden="true">＋</i>','ddEnlarge');
  if(own||reading||pair){
   left=i>0?'prev':'';right=pages[i+1]&&(own||pages[i+1].author)?'next':'';
   nav=diaryNav(diaryDate(p.date),left,right);
   back=d.from;
   if(reading&&!p.read){
    p.read=true;
    if(!trial&&!save(true))p.read=false;
   }
   if(pair){
    title='ふたりの写真';
    body='<div class="ddSpread"><div><strong>'+ownTitle+'</strong>'+image('own',shot)+'</div>'+
     '<div><strong>'+catTitle+'</strong>'+image('cat')+'</div></div>';
    foot=b('own','写真を見る')+b('read','日記を読む','mint');
   }else{
    if(reading)title='下僕観察日記';
    if(current)title=ownTitle;
    else if(shot)nav='<div class="ddTabs">'+b('own',ownTitle,own?'ddActive':'')+b('read',name+'の日記',reading?'ddActive':'')+'</div>'+nav;
    body=image(own?'own':'cat',own?shot:null);
    if(reading)body+=diaryRead(p);
    else{
     const date=typeof gameDate==='function'?gameDate(s,shot.day):'';
     body+='<div class="ddMeta">ゲーム内　'+(date?diaryDate(date)+' ':'')+shot.day+'日目　'+clockMark(shot.at)+
      (p.shots.length>1?b('pick','写真を見る（全'+p.shots.length+'枚）','ddLink'):'')+'</div>';
    }
    const sns=own&&canDraftPhoto(shot);
    foot=b('list','アルバムへ')+(shot&&!current?b('pair','２枚を並べる','mint'):'')+
     (sns?b('sns','SNSで使う',current?'mint':''):'');
   }
  }else if(mode==='pick'){
   title='写真を選ぶ';back='own';
   const from=Math.floor(choice/4)*4;
   left=from?'choose-'+(from-1):'';right=from+4<p.shots.length?'choose-'+(from+4):'';
   nav=diaryNav(diaryDate(p.date),left,right);
   body='<div class="ddGrid">'+p.shots.slice(from,from+4).map((x,k)=>
    b('choose-'+(from+k),diaryPrint(p,x)+'<span>'+(choice===from+k?'✓ ':'')+x.day+'日目 '+clockMark(x.at)+'</span>',choice===from+k?'ddSelected':'')).join('')+'</div>';
   const chosen=p.shots[choice];
   const missing=chosen.watch&&!watchClip(s,chosen.watch);
   foot=b('own','やめる')+(choice!==p.selected?b('remove','候補から外す'):'')+
    (missing?'':b('apply','この１枚にする','mint'));
  }else if(mode==='remove'){
   title='候補から外しますか？';back='choose-'+choice;
   body=diaryPrint(p,p.shots[choice])+'<div class="ddMeta">'+(p.shots[choice].watch?'機材の記録は残ります。':'この写真は元に戻せません。')+
    '<br>日記と貼ってある写真は残ります。</div>';
   foot=b(back,'やめる')+b('discard','この候補を外す');
  }else if(mode==='zoom'){
   title=choice==='cat'?catTitle:ownTitle;
   back=d.prior=previous.mode==='zoom'?previous.prior:previous.mode;
   body=diaryPrint(p,choice==='cat'?null:shot);
   foot=b(back,'戻る')+(shot&&!current?b('zoom-'+(choice==='cat'?'own':'cat'),choice==='cat'?ownTitle+'へ':catTitle+'へ','mint'):'');
  }
 }
 const header='<div class="ddTop"><button aria-label="戻る" data-act="journal-memory-'+back+'">‹</button>'+
  '<h2>'+title+'</h2><button aria-label="閉じる" data-act="back">×</button></div>';
 display('observation','<section class="ddBook dd-'+mode+'">'+header+nav+
  '<section class="ddPaper">'+body+'</section><div class="ddFoot">'+foot+'</div></section>');
 if(!popup.querySelector)return;
 const page=popup.querySelector('.ddBook');
 for(const img of page.querySelectorAll('img')){
  img.onerror=()=>{
   const lost=document.createElement('span');lost.className='ddLost';lost.textContent='写真を読み込めませんでした。';img.replaceWith(lost);
  };
 }
 let start;
 page.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY]});
 page.addEventListener('pointercancel',()=>{start=null});
 page.addEventListener('pointerup',e=>{
  if(!start)return;
  const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
  const to=dx>0?left:right;
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5&&to)diaryAction(to);
 });
}
function diaryAction(action){
 const pages=albumPages(s),d=diaryView;
 if(menu==='book'){
  if(!['latest','list'].includes(action))return;
  diaryView={from:'book',mode:'book'};
  const unread=action==='latest'&&pendingDiary(s);
  const index=action==='latest'?(s.observations?.pages.length??0)-1:pages.length-1;
  return diaryPage(action==='latest'?'read':'list',unread?pages.indexOf(unread):index);
 }
 if(menu==='social'&&action==='reopen'&&d?.mode==='own')return diaryPage('own',d.i);
 if(menu!=='observation'||!d)return;
 const [op,arg]=action.split('-'),num=Number(arg);
 if(op==='book')return book(journalView?.byKind,journalView?.filter);
 const p=pages[d.i];
 if(!p)return;
 if(op==='sns'&&d.mode==='own')return socialFromDiary(p.shots[p.selected],d.i);
 if(op==='list'){
  diaryView.from='list';
  return diaryPage('list',arg&&pages[num]?num:d.i);
 }
 if(op==='open'&&pages[num]){
  diaryView.from='list';
  return diaryPage(pages[num].shots.length?'pair':'read',num);
 }
 if(op==='prev'||op==='next'){
  const i=d.i+(op==='prev'?-1:1);
  if(pages[i])diaryPage(pages[i].shots.length?d.mode:'read',i);
 }else if(op==='read'||p.shots.length&&['pair','own'].includes(op))diaryPage(op,d.i);
 else if(op==='zoom')diaryPage('zoom',d.i,arg);
 else if(op==='pick')diaryPage('pick',d.i,p.selected);
 else if(op==='choose'&&p.shots[num])diaryPage('pick',d.i,num);
 else if(op==='remove'&&d.mode==='pick'&&d.choice!==p.selected)diaryPage('remove',d.i,d.choice);
 else if(op==='discard'&&d.mode==='remove'){
  if(financeCommit(v=>discardDiaryCandidate(v,d.i,d.choice)))diaryPage('own',d.i);
 }
 else if(op==='apply'&&d.mode==='pick'){
  if(financeCommit(v=>diarySelect(v,albumPages(v)[d.i],d.choice)))diaryPage('own',d.i);
 }
}
