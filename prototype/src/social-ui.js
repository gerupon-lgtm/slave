// No sharing APIs. Each click edits a copy of the household. Only a durable
// publication uses the game-day slot. The original footage stays in its album.
const socialButton=(id,label,style='')=>btn('social-'+id,label,style);
function socialLinks(v){return socialButton('menu','SNS','socialEntry')}
const socialBack=()=>socialButton('menu','SNSに戻る','link');
const socialNumber=n=>n.toLocaleString('ja-JP');
const socialCounter=v=>'<div class="socialCounter"><span>自由時間 <b>'+workInfo(v).remaining+'分</b></span><span>今日の投稿 <b>'+
 (socialAvailable(v)?'残り１本':'完了')+'</b></span></div>';
const socialBox=body=>'<div class="socialCard">'+body+'</div>';
const socialSite=i=>socialMedia[i].name;
const socialNotice=message=>message?'<p class="socialNote" role="status">'+esc(message)+'</p>':'';
function socialPage(label,html,top=false,render){
 display('social','<section class="estate social">'+heading(label)+html+(top?'':socialBack())+
  btn('back','部屋に戻る','link')+'</section>',render);
}
function socialCommit(change){
 let full=false;
 const ok=financeCommit(v=>{
  const ms=Date.now(),date=gameDate(v);
  socialState(v,ms,date);
  if(typeof calendarTick==='function')calendarTick(v,ms,calendarZone(),true);
  else socialAdvance(v,ms,date,true);
  if(change(v)===false)return false;
  full=watchStorageSize(v)>watchLimit;
  return !full;
 });
 if(full)socialPage('撮影素材がいっぱいです',
  '<p>今回の変更は保存していません。使用していない素材を整理してから、もう一度お試しください。</p>'+btn('watch-album','写真と動画を確認する','mint'));
 return ok;
}
function socialCaptureLink(){
 const unseen=s.watch?.media.some(m=>socialUnseen(s,m));
 return (watchOffice(s)?btn('work-menu','勤務予定に戻る'):btn('watch-home-hand','初期スマホで撮る','mint'))+
  (unseen?btn('watch-album','未確認の録画を見る'):'');
}
function socialMenu(message='',firstVisit=false){
 const a=s.social,available=socialAvailable(s);
 const media=socialMedia.map((m,i)=>socialButton('new-'+i,'<b>'+socialBrand(i)+m.name+'</b><span>'+editTime(s,i)+'分</span>'+
  '<small>'+m.format+'　・　'+socialNumber(a.channels[i].followers)+'人</small>','socialChoice')).join('');
 const drafts=a.drafts.map(d=>socialButton('edit-'+d.id,'<b>'+socialSite(d.channel)+'</b><span>'+
  (d.left?'残り'+d.left+'分':'完成')+'</span><small>'+esc(socialTitles(s,d)[d.headline])+'</small>','socialChoice')).join('');
 const awards=a.channels.reduce((n,c)=>n+c.awards.length,0);
 if(!trial&&s.gameStart||typeof phoneSheet!=='undefined'&&phoneSheet?.owner===s){
  const topic=s.inbox?.items.findLast(m=>m.data?.kind==='trend'&&!m.data.peer&&socialWeek(gameDate(s,m.day))===socialWeek(a.date));
  const items=socialMedia.map((m,i)=>socialButton('new-'+i,'<b>'+socialBrand(i)+m.name+'</b><small>'+editTime(s,i)+'分 ・ '+socialNumber(a.channels[i].followers)+'人</small>',
   topic?.data.channel===i?'weeklyChannel':'')).join('');
  return display('social','<section class="estate social">'+heading(esc(socialName(s))+'のSNS')+
   socialCounter(s)+socialNotice(message)+socialDeskLinks()+
   (typeof bulletinLatest==='function'?bulletinLatest():'')+
   (available?'':'<small>明日以降の投稿を準備できます。</small>')+
   '<div class="socialGrid">'+items+'</div>'+
   (!a.posts.length?'<small class="socialTimeHint">'+(firstVisit?
    'バズったら、夢の猫御殿……。<br>編集で減るのは自由時間だけです。':
    '自由時間は今日の編集や残業に使えます。<br>編集しても時計は進みません。')+'</small>':'')+
   '<p>今週の話題　<b>'+(topic?'#'+bulletinTags[topic.data.tag]:socialTopics[socialTrend(a.date)])+'</b></p>'+
   '<small>１日１本。ゲーム内だけで公開。</small>'+
   row(socialButton('drafts','下書き　'+a.drafts.length),socialButton('posts-0','投稿と反響','mint'))+
   row(socialButton('profile','プロフィール'),socialButton('more','お仕事・特典'))+'</section>',socialMenu);
 }
 socialPage('ゲーム内SNS',socialCounter(s)+socialNotice(message)+socialDeskLinks()+
  '<div class="socialId"><b>'+esc(socialName(s))+'</b><small>今週の話題　'+socialTopics[socialTrend(a.date)]+'</small></div>'+
  row(socialButton('profile','プロフィール'),socialButton('posts-0','投稿と反響','mint'))+
  btn('cash-reports','反響と入金を見る')+
  (typeof offerLinks==='function'?offerLinks(s):'')+
  (awards?socialButton('gifts','記念品　'+awards+'件'):'')+
  (drafts?'<h3>下書き　'+a.drafts.length+' / 5</h3>'+drafts:'')+
  '<h3>'+(available?'投稿を作る':'明日以降の投稿を準備')+'</h3><p>４媒体あわせて１日１本。ゲームの中だけで公開します。</p>'+media+
  socialCaptureLink()+
  '<details name="socialHelp"><summary>時間とビュー報酬</summary><p>下書きは５本まで。作った分だけ自由時間を使い、明日も続きから編集できます。投稿枠は寝ると１本に戻ります。</p>'+
  '<p>ゲームの翌朝に反響を集計し、増えた報酬だけが入ります。</p>'+
  socialMedia.map((m,i)=>'<b>'+m.name+'</b><small>'+socialTiers.slice(1).map((x,k)=>socialNumber(x)+' ビューで '+socialRates[1][i][k+1]).join('<br>')+'</small>').join('')+
  '<p>単位はコイン。届いた段のうち、一番高い額がその作品の累計です。</p></details>',true);
}
function socialProfile(){
 const a=s.social;
 const cards=a.channels.map((c,i)=>{
  const hits=socialPublic(s,i).filter(p=>p.views>=10000).length;
  return socialBox('<h3>'+socialBrand(i)+socialSite(i)+'</h3><b>'+socialNumber(c.followers)+'人</b>　１万ビュー以上 '+hits+'本'+
   (c.certified?'<p class="socialGold">'+c.certified+'　インフルエンサー認定</p>':'')+
   (c.nickname?'<small>常連が「下僕さん」と呼ぶようになりました。</small>':''));
 }).join('');
 socialPage('プロフィール','<p class="socialGold">'+esc(socialName(s))+'</p>'+
  '<p>４媒体に共通の呼び方です。昔の投稿には当時の署名を残します。</p>'+
  row(...socialRoles.map((r,i)=>socialButton('role-'+i,i===a.role?'✓ '+r:r,i===a.role?'mint':'')))+
  cards+'<p>同じ媒体でフォロワー１万人以上と、１万ビュー以上の公開作３本がそろうと認定されます。</p>'+
  socialButton('gifts','記念品を見る')+socialButton('posts-0','投稿と反響'));
}
// A lap, a hug and a close-up of a caught hand need their supporting limbs.
// A product shot or an empty camera view may not even include a cat.
function socialCropLabel(d,parts){
 const solo=f=>f?.[0]==='room'&&!sitting.includes(f[8])&&
  !['lapDown','bedMole','wormTrap'].includes(f[8])&&!Array.isArray(f[37]);
 return parts.every(x=>x.video&&d.channel>=2?x.frames.length&&x.frames.every(solo):solo(x.frames.at(-1)))?
  '猫だけ':'丸く切り抜く';
}
// The stored room frames use the cat's feet as the anchor. Translate the
// picture inside a fixed window so the cat fills the centre, even near a wall.
function socialCropStyle(x,f){
 if(f?.[0]!=='room'||['fixed','stand','reflex'].includes(x.m.mode)||f[8]==='wormTrap'&&f[9]/100>=trapGrab)return '';
 const shift=value=>Math.round(100*clamp(.5-value/360,-.30,.30))+'%';
 return '--zoom:2.5;--dx:'+shift(f[2])+';--dy:'+shift(f[3]-24);
}
function socialStrip(d,parts){
 return '<div class="socialStrip'+(parts.length===1?' single':'')+'">'+parts.map((x,i)=>{
  const clip=x.video&&d.channel>=2,f=clip?x.frames[Math.floor((x.frames.length-1)*[0,.5,.86][d.focus])]:x.frames.at(-1);
  const cover=d.hidden&&x.ref[0]!=='j'?' class="socialCrop" style="'+socialCropStyle(x,f)+'"':'';
  const id='socialFrame'+i;
  const canvas=x.ref[0]==='w'?watchCanvas(x.m,id):x.ref[0]==='o'?offerCanvas(id):
   x.ref[0]==='f'?fanCanvas(x,id):'<canvas id="'+id+'" width="360" height="360" aria-label="'+esc(x.label)+'"></canvas>';
  return '<figure><div'+cover+'>'+canvas+'</div><figcaption>'+(clip?'動画':'写真')+' ・ '+x.day+'日目<br>'+esc(x.label)+'</figcaption></figure>';
 }).join('')+'</div>';
}
function socialPaint(d,parts){
 for(const [i,x] of parts.entries()){
  const id='socialFrame'+i,canvas=$(id);
  if(!canvas)continue;
  if(x.ref[0]==='j'){paintRequest(canvas,x,d.hidden);continue}
  mediaFraming.set(canvas,d.hidden?'crop':'full');
  const video=d.channel>=2&&x.video;
  const offset=video?[0,.5,.86][d.focus]:1;
  if(x.ref[0]==='o'){offerPaint(x.m,id,x.video,video,offset);continue}
  if(x.ref[0]==='f'){fanPaint(x,id);continue}
  if(x.ref[0]==='w'){watchPreview(x.m,id,!video,offset);continue}
  const frames=x.frames,coat=x.m.coatId??x.m.coat??defaultCoat;
  let k=Math.floor((frames.length-1)*offset);
  const paint=()=>{
   if(!popup.open||$(id)!==canvas)return;
   const f=frames[k],v=frameState(f,x.day),old=g;
   if(video&&d.hidden&&canvas.parentElement)canvas.parentElement.style.cssText=socialCropStyle(x,f);
   Object.assign(v,{coatId:coat,previewAge:x.stage,previewGender:ownerGender(s)});
   if(x.ref.startsWith('p'))v.clock=x.m.clock;
   try{
    g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
    withCatStyle(coat,()=>drawMemoryPose(f,v));
   }finally{g=old}
   if(video){k=(k+1)%frames.length;setTimeout(paint,100)}
  };
  paint();
 }
}
function socialTextField(d){
 return '<label for="socialLine">ひと言（任意・40文字まで）</label>'+
  '<input type="text" id="socialLine" autocomplete="off" value="'+esc(d.text)+'">'+
  socialButton('text-'+d.id,'ひと言を保存');
}
// Only a draft is autosaved. Corrections to published text still require
// the explicit save above. Flush before actions, even if a tap skips blur.
function flushDraftLine(){
 if(menu!=='social'||!popup.open)return true;
 const el=$('socialLine');
 if(!el?.dataset?.draftId)return true;
 const id=Number(el.dataset.draftId),d=socialDraft(s,id);
 if(!d)return false;
 const value=el.value;
 if(socialLength(value)>40){
  // A rotation can move the field to another page while the keyboard is open.
  if(phoneSheet?.pages){
   const target=phoneSheet.pages.findIndex(nodes=>nodes.some(node=>node.contains(el)));
   if(target>=0)turnPhone(target-phoneSheet.page);
  }
  el.setCustomValidity('ひと言は40文字までです。短くしてから進んでください。');
  el.reportValidity();return false;
 }
 if(d.text===value)return true;
 return socialCommit(v=>!!socialDraft(v,id)&&socialText(v,id,value));
}
function watchDraftLine(){
 const el=$('socialLine');
 if(!el)return;
 let delay;
 const saveLine=()=>{
  if(el===$('socialLine')&&socialLength(el.value)<=40)flushDraftLine();
 };
 el.oncompositionstart=()=>clearTimeout(delay);
 el.oninput=el.oncompositionend=e=>{
  clearTimeout(delay);el.setCustomValidity('');
  if(e.isComposing)return;
  const long=socialLength(el.value)>40;
  $('draftLimit').textContent=long?'40文字までにしてください':'任意・40文字まで・自動保存';
  if(!long)delay=setTimeout(saveLine,400);
 };
}
globalThis.addEventListener?.('pagehide',flushDraftLine);
globalThis.document?.addEventListener?.('visibilitychange',()=>{
 if(document.hidden)flushDraftLine();
});
function socialTimeSteps(d){
 const max=Math.floor(Math.min(d.left,workInfo(s).remaining)/10)*10;
 return [...new Set([10,30,60,max])].filter(n=>n>0&&n<=max);
}
const socialFinishLabel=(minutes,available)=>minutes+'分使って'+(available?'投稿確認へ':'下書きを完成');
function socialTimeChoice(id){
 const d=socialDraft(s,id),available=socialAvailable(s);
 if(!d||!socialReady(s,d)||socialDuplicate(s,d)||d.left<=10||!socialTimeSteps(d).length)return socialEditor(id);
 const choices=socialTimeSteps(d).map(n=>socialButton('spend-'+id+'-'+n+'-'+d.left,
  n===d.left?socialFinishLabel(n,available):n+'分だけ編集',n===d.left?'sun':'')).join('');
 display('social','<section class="estate social socialTime">'+heading('編集時間を選ぶ')+
  socialCounter(s)+'<p>'+socialSite(d.channel)+'　完成まで <b>あと'+d.left+'分</b></p>'+
  '<div class="socialTimes">'+choices+'</div><small>使った分だけ自由時間が減ります。<br>'+
  (available?'続きは明日でも大丈夫。':'続きは下書きに。投稿は明日から。')+'</small>'+
  socialButton('edit-'+id,'下書きに戻る','link')+'</section>',{back:'social-edit-'+id});
}
// Return route only. Drafts and posts use the usual saved records.
let welcomePost=null;
const welcomeBack=style=>btn('welcome-return','まとめに戻る',style);
function socialEditor(id){
 const d=socialDraft(s,id);
 if(!d)return socialMenu();
 const available=socialAvailable(s);
 const m=socialMedia[d.channel],parts=socialParts(s,d),ready=socialReady(s,d),duplicate=ready&&socialDuplicate(s,d);
 const controls=parts.map((x,k)=>'<div class="socialScene">'+(parts.length>1?'<strong>'+(k+1)+'　'+esc(x.label)+'</strong>':'')+
  row(x.ref[0]==='o'?'<small>PRの素材</small>':socialButton('pick-'+id+'-'+k+'-0',parts.length===1?'素材を差し替える':'差し替え'),k?socialButton('up-'+id+'-'+k,'↑ 前へ'):'',
   parts.length>1&&x.ref[0]!=='o'?socialButton('cut-'+id+'-'+k,'外す'):'')+'</div>').join('');
 const titles=socialTitles(s,d).slice(0,3).map((t,k)=>socialButton('title-'+id+'-'+k,(k===d.headline?'✓ ':'')+esc(t),k===d.headline?'mint':'')).join('');
 const focus=d.channel<2?'':'<h3>動画の見せ場</h3>'+row(...['冒頭','途中','結末'].map((x,k)=>
  socialButton('focus-'+id+'-'+k,(k===d.focus?'✓ ':'')+x,k===d.focus?'mint':'')));
 const progress=d.left?(available?'自由時間で編集　残り':m.name+'　完成まで')+' <b>'+d.left+'分</b>':
  (available?m.format:m.name)+'　制作完了';
 const next=!ready?'<small>'+m.format+'が必要です。</small>':
  duplicate?'<small>同じ素材で投稿済みです。素材を変えてみましょう。</small>':
  !d.left?socialButton('preview-'+id,available?'投稿確認へ':'完成した下書きを見る','sun'):
  !socialTimeSteps(d).length?'<small>自由時間が足りません。続きは明日。</small>':
  d.left===10?socialButton('spend-'+id+'-10-10',socialFinishLabel(10,available),'sun'):
  socialButton('time-'+id,'編集時間を選ぶ','sun');
 // The header stays visible even on the caption page of a small phone.
 display('social','<section class="estate social socialDraft">'+heading(available?m.name+'の下書き':'下書き　投稿は明日から')+
  '<div class="phonePages">'+socialCounter(s)+
  '<div class="socialMake"><p>'+progress+'</p>'+
  socialStrip(d,parts)+'</div>'+controls+
  (parts.length<m.max?socialButton('pick-'+id+'-'+parts.length+'-0','＋ 場面を追加','mint'):'')+
  '<div class="draftTitles"><h3>見出し</h3>'+titles+(d.refs.some(r=>r[0]==='o')?'':socialButton('bait-'+id,(d.headline===3?'✓ ':'')+socialTitles(s,d)[3],d.headline===3?'mint':'link'))+'</div>'+focus+
  '<div class="draftText"><label for="socialLine">ひと言 <small id="draftLimit" role="status">任意・40文字まで・自動保存</small></label>'+
  '<input type="text" id="socialLine" data-draft-id="'+id+'" autocomplete="off" value="'+esc(d.text)+'">'+
  socialButton('erase-'+id,'下書きを消す','link')+'</div></div>'+
  '<div class="socialNext">'+(welcomePost?.id===id?welcomeBack('link'):socialButton('menu','置いて戻る','link'))+next+'</div></section>',
  {key:'draft-'+id,keepPage:true,...(welcomePost?.id===id?{back:'welcome-return'}:{}),render:()=>socialEditor(id)});
 watchDraftLine();
 socialPaint(d,parts);
}
function albumChoices(channel){
 return socialSources(s,channel,true).filter(x=>x.m.kind==='snapshot');
}
function canDraftPhoto(shot){
 if(!shot||!started||trial||blocked||fromTitle||!s.gameStart||journalView?.fromDay||
    !ownerRoom(s)||s.intro||s.relocation||s.quiz||s.thrill||s.visit||s.chore||s.match)return false;
 if(shot.watch){
  const media=watchClip(s,shot.watch);
  return !!media?.photo&&!socialUnseen(s,media);
 }
 return !!shot.frame;
}
function socialFromDiary(shot,index){
 if(!canDraftPhoto(shot))return;
 const ref=shot.watch?'w'+shot.watch:socialPhotoKey(socialSnapshots(s).get(shot));
 const full=s.social?.drafts.length>=5;
 const choices=[0,1,3].map(i=>socialButton('startphoto-'+i+'-'+ref,
  '<b>'+socialSite(i)+'</b><small>'+['写真１枚','写真２〜４枚','','動画も必要'][i]+' ・ '+editTime(s,i)+'分</small>')).join('');
 const back='journal-memory-reopen';
 display('social','<section class="social diaryDraft">'+heading('この写真で下書き')+
  '<div class="draftPhoto">'+diaryPrint(albumPages(s)[index],shot)+'</div>'+
  (full?'<p>下書きは５本までです。</p>'+socialButton('drafts','下書きを見る','mint'):
   '<small>ゲーム内の投稿です。まだ公開されません。</small>'+choices)+
  btn(back,'写真に戻る','link')+'</section>',{back,render:()=>diaryPage('own',index)});
}
function socialAlbum(id,index,page){
 // id 0 starts a new draft with the explicitly selected album photograph.
 const d=id?socialDraft(s,id):null;
 const photos=albumChoices(d?.channel??index),used=d?socialParts(s,d).map(x=>x.key):[];
 const cards=photos.slice(page*4,page*4+4).map(x=>{
  const label=photoImage(x.m)+'<small>'+x.day+'日目　'+clockMark(x.m.clock)+'</small>';
  return used.includes(x.key)?'<div>'+label+'選択中</div>':
   socialButton((d?'choose-'+id+'-'+index:'startphoto-'+index)+'-'+x.ref,label);
 }).join('');
 socialPage('写真アルバム','<p>'+(d?'使いたい写真を選んでください。':socialSite(index)+'の下書きに使う写真を選んでください。')+'</p><div class="socialStrip albumPick">'+cards+'</div>'+
  (photos.length>4?row(page?socialButton('album-'+id+'-'+index+'-'+(page-1),'前の４枚'):'',
   (page+1)*4<photos.length?socialButton('album-'+id+'-'+index+'-'+(page+1),'次の４枚'):''):'')+
  (d?socialButton('pick-'+id+'-'+index+'-0','場面を選ぶに戻る'):''));
}
function socialPicker(id,index,page){
 const d=socialDraft(s,id);
 if(!d)return socialMenu();
 const list=socialSources(s,d.channel),used=socialParts(s,d).map(x=>x.key);
 if(requestPhoto(s)&&d.channel!==2&&!d.refs.some(r=>r[0]==='o'))list.unshift(socialSource(s,requestPhoto(s)));
 const cards=list.slice(page*6,page*6+6).map(x=>{
  const label=({j:'社外秘',w:'撮影素材',p:'今日の一枚',a:'図鑑',f:'ファンの品'}[x.ref[0]])+' ・ '+x.day+'日目　'+(x.video?'動画':'写真');
  return used.includes(x.key)?'<p>選択中　'+esc(x.label)+'</p>':
   socialButton('choose-'+id+'-'+index+'-'+x.ref,'<b>'+esc(x.label)+'</b><small>'+label+'</small>','socialChoice');
 }).join('');
 socialPage('場面を選ぶ',(albumChoices(d.channel).length?socialButton('album-'+id+'-'+index+'-0','写真アルバムから選ぶ','mint'):'')+cards+socialPager('pick-'+id+'-'+index+'-',list.length,page)+
  socialCaptureLink()+socialButton('edit-'+id,'編集に戻る','mint'));
}
function socialPager(prefix,count,page){
 return count>6?row(page?socialButton(prefix+(page-1),'前の６件'):'',(page+1)*6<count?socialButton(prefix+(page+1),'次の６件'):''):'';
}
function socialStudyMemo(d){
 if(typeof studyLevel!=='function'||!studyLevel(s,2))return '';
 const kind=socialRisk(d)||(hasRequest(d)?'masked':'ordinary');
 const copy={work:'資料の公開許可を確認。',masked:'情報を隠しても依頼票と分かります。',bait:'見出しが実際の内容と合っていますか？',ordinary:'背景と公開範囲を確認。'};
 const followers=s.social.channels[d.channel].followers;
 const detail=licensed(s,3)?'　読者'+socialNumber(followers)+'人・炎上リスク'+(kind==='work'?'極めて高い':socialFireChance(kind,followers)>=.1?'高め':kind==='ordinary'?'ごくまれ':'要注意'):'';
 return '<small>広報メモ　'+copy[kind]+detail+'</small>';
}
function socialPreview(id){
 const d=socialDraft(s,id);
 if(!d||d.left||!socialReady(s,d)||socialDuplicate(s,d))return socialEditor(id);
 const parts=socialParts(s,d),available=socialAvailable(s);
 const choice=(crop,label)=>'<button data-act="social-'+(crop?'crop':'original')+'-'+id+'" aria-pressed="'+(crop===d.hidden)+'">'+
  (crop===d.hidden?'✓ ':'')+label+'</button>';
 display('social','<section class="estate social socialFinal">'+heading(available?socialSite(d.channel)+'の投稿確認':'下書きが完成しました')+
  '<div class="socialArtwork">'+socialStrip(d,parts)+'</div>'+
  '<div class="socialSummary"><b>'+esc(socialTitles(s,d)[d.headline])+'</b>'+
  (d.text?'<p>'+esc(d.text)+'</p>':'')+'<small>'+esc(socialName(s))+'</small></div>'+
  socialStudyMemo(d)+
  '<div class="socialFinish">'+
  (available?'<div class="row">'+choice(true,hasRequest(d)?'情報を隠す':socialCropLabel(d,parts))+choice(false,hasRequest(d)?'原本のまま':'背景を残す')+'</div>'+
    (channelState(s,d.channel)?socialButton('case-'+d.channel,caseLabel(d.channel)):
     socialRisk(d)&&['confirm','read'].includes(privacyPreview(s,d,parts).kind)?'<small>背景を隠すか、素材を見直してください。</small>':privacyLinks(s,d,parts)):'<p class="draftReady">明日以降、SNSの「下書き」から<br>'+socialSite(d.channel)+'に投稿できます。</p>')+
  '<div class="row">'+socialButton('edit-'+id,'下書きに戻る','link')+(welcomePost?.id===id?welcomeBack('link'):socialBack())+'</div>'+
  btn('back','部屋に戻る','link')+'</div></section>',{back:'social-edit-'+id});
 // On a short phone, the next tap at the same spot can hit Publish.
 const publish=popup.querySelector?.('[data-act^="social-publish-"]');
 if(publish){
  publish.disabled=true;
  setTimeout(()=>{publish.disabled=false},300);
 }
 socialPaint(d,parts);
}
function socialPosts(page=0,message=''){
 const a=s.social,report=a.report,list=a.posts.slice().reverse();
 const summary=report?socialBox('<h3>'+report.date+' 締めまでの反響</h3><b>＋'+socialNumber(report.views)+'ビュー　＋'+report.coins+'コイン</b>'+
  socialMedia.map((m,i)=>report.gains[i]||report.losses[i]?'<small>'+m.name+'　新しく'+report.gains[i]+'人、解除'+report.losses[i]+'人</small>':'').join('')+
  (report.comment?'<p>「'+esc(report.comment)+'」</p>':'')):'';
 const cards=list.slice(page*6,page*6+6).map(p=>{
  const title=p.status==='deleted'?'削除済み':esc(socialTitles(s,p)[p.headline]);
  const label=p.day+'日目 ・ '+socialSite(p.channel)+(p.status==='private'?' ・ 非公開':'');
  const due=socialReward(p.channel,p.views,p.edition)-p.paid;
  const body='<b>'+title+'</b><small>'+label+' ・ '+socialNumber(p.views)+'ビュー</small><small>受領 '+p.paid+'コイン　未精算 '+due+'コイン</small>';
  return p.status==='deleted'?socialBox(body):socialButton('post-'+p.id,body,'socialChoice');
 }).join('');
 socialPage('投稿と反響',socialNotice(message)+summary+
  '<p>夜の反響を加えて、翌朝まとめて入金。</p>'+
  (cards||'<p>最初の投稿を待っています。</p>')+socialPager('posts-',list.length,page)+socialButton('profile','プロフィール'),false,()=>socialPosts(page));
}
// A short receipt stays on one screen. Statistics and privacy controls
// remain available in the same article that the posts list opens.
function socialPublished(id,message=''){
 const p=socialPost(s,id);
 if(!p||p.status==='deleted')return socialPosts();
 const parts=socialParts(s,p);
 if(channelState(s,p.channel))return socialCase(p.channel);
 const welcome=welcomePost?.id===id;
 const brag=['うちの子、優勝！','何度見てもかわいい。','やっぱり天才だ。'];
 display('social','<section class="estate social socialFinal socialReceipt">'+heading(socialSite(p.channel))+
  socialNotice(message||(welcome?'投稿しました。明日の朝が楽しみ。':'投稿完了！'+brag[(s.social.posts.length-1)%brag.length]))+
  '<div class="socialArtwork">'+socialStrip(p,parts)+'</div>'+
  '<div class="socialSummary"><b>'+esc(socialTitles(s,p)[p.headline])+'</b>'+
  (p.text?'<p>'+esc(p.text)+'</p>':'')+'<small>'+esc(p.signature)+'</small></div>'+
  '<div class="socialFinish">'+socialButton('post-'+id,'反響・訂正を見る')+
  (welcome?welcomeBack('mint'):'<div class="row">'+socialButton('menu','SNSに戻る','mint')+btn('phoneClose','スマホをしまう')+'</div>')+'</div></section>',
  {back:welcome?'welcome-return':'social-menu'});
 socialPaint(p,parts);
}
function socialArticle(id,message=''){
 const old=socialPost(s,id);
 if(!old||old.status==='deleted')return socialPosts();
 if(old.status==='public'&&typeof readMatchingBulletins==='function'&&
    !readMatchingBulletins(m=>m.source!=='official'&&m.data?.kind==='post'&&m.data.post===id))return;
 const p=socialPost(s,id);
 const parts=socialParts(s,p),live=p.status==='public';
 const followers=socialFollows(p.views,p.mode,p.start);
 // The article stays visible as a whole, just as it did in the preview.
 // Keep corrections and deletion on their own screen, with the same title.
 const page=Math.floor((s.social.posts.length-1-s.social.posts.indexOf(p))/6);
 display('social','<section class="estate social socialFinal socialArticle">'+heading(socialSite(p.channel))+
  '<div class="postByline"><small>'+p.day+'日目 ・ '+(live?'公開中':'非公開')+(p.revivals?' ・ 再拡散 '+p.revivals+'回':'')+'</small>'+
  socialButton('profile',esc(p.signature),'link')+'</div>'+
  '<div class="socialArtwork">'+socialStrip(p,parts)+'</div>'+
  '<div class="socialSummary"><b>'+esc(socialTitles(s,p)[p.headline])+'</b>'+
  (p.text?'<p>'+esc(p.text)+'</p>':'')+'</div>'+
  '<div class="socialFinish">'+socialNotice(message)+
  socialBox('<b>'+socialNumber(p.views)+'ビュー'+
   (p.channel===1&&typeof bulletinLikes==='function'?'　いいね '+socialNumber(bulletinLikes(p.views))+'件':'')+'</b>'+
   '<small>新しく '+socialNumber(followers.gains)+'人 ・ 解除 '+socialNumber(followers.losses)+'人</small>'+
   '<small>累計報酬 '+socialReward(p.channel,p.views,p.edition)+'コイン ・ 受領 '+p.paid+'コイン</small>'+
   (live?'<small>夜の反響も含めて翌朝に入金。</small>':'')+
   (p.comment?'<p>「'+esc(p.comment)+'」</p>':''))+
  '<div class="row">'+socialButton('posts-'+page,'投稿一覧へ')+socialButton('manage-'+id,'投稿の管理')+socialBack()+'</div>'+
  btn('back','部屋に戻る','link')+'</div></section>',
  {key:'article-'+id,redraw:true,render:()=>socialArticle(id)});
 socialPaint(p,parts);
}
function socialManage(id){
 const p=socialPost(s,id);
 if(!p||p.status==='deleted')return socialPosts();
 const live=p.status==='public';
 display('social','<section class="estate social socialManage">'+heading('投稿の管理')+
  '<small>'+socialSite(p.channel)+' ・ '+p.day+'日目 ・ '+(live?'公開中':'非公開')+'</small>'+
  '<h3>'+esc(socialTitles(s,p)[p.headline])+'</h3>'+
  socialTextField(p)+(p.hidden?'<small>背景を隠しています。</small>':socialButton('crop-'+id,'背景を隠す（元に戻せません）'))+
  '<p>無料で変更できます。非公開の間は反響が止まります。戻しても投稿枠は使いません。</p>'+
  (!live&&channelState(s,p.channel)?socialButton('case-'+p.channel,caseLabel(p.channel)):
   !live&&socialRisk(p)==='work'?'<small>社外秘の情報を隠してから再公開してください。</small>':
   socialButton((live?'private-':'recheck-')+id,live?'非公開にする':'再公開前に背景を確認'))+socialButton('erase-'+id,'作品を削除する','link')+
  socialButton('post-'+id,'投稿に戻る','mint')+'</section>',{back:'social-post-'+id});
}

function socialErase(id){
 const d=socialDraft(s,id),p=socialPost(s,id);
 if(!d&&(!p||p.status==='deleted'))return socialMenu();
 const gifts=p?s.social.channels[p.channel].awards.map((g,k)=>g.source===id?socialMedia[p.channel].gifts[k]:'').filter(Boolean):[];
 socialPage(d?'下書きを消しますか？':'作品を削除しますか？',
  '<p>元の素材は残ります。削除した作品には戻せません。</p>'+
  (gifts.length?'<p>次の記念品は標準の肉球柄に戻ります。先にほかの公開作を選ぶこともできます。</p><p>'+gifts.join('、')+'</p>'+socialButton('gifts','記念品を確認'):'')+
  (d?'<p>制作に使った時間は戻りません。</p>':'<p>公開枠は戻りません。未精算の報酬は次の締めで精算します。</p>')+
  socialButton((d?'edit-':'post-')+id,'残して戻る','mint')+socialButton('delete-'+id,'削除を確定する'));
}
function socialGifts(){
 const list=s.social.channels.flatMap((c,i)=>c.awards.map((a,k)=>({i,k,a}))).sort((a,b)=>a.a.date.localeCompare(b.a.date));
 const cards=list.map(({i,k,a})=>{
  const key=i+'-'+k,source=socialPost(s,a.source),stamp=i===2&&k===0;
  const action={parcel:['receive',stamp?'手帳で受け取る':'受け取って保管'],kept:['open','開封する'],stored:['display','飾る'],display:['store','しまう']}[a.state];
  const ready=!['parcel','kept'].includes(a.state);
  return socialBox('<small>'+a.date+'　'+socialSite(i)+' ・ '+socialNumber(socialThresholds(i)[k])+'人</small>'+
   '<h3>'+socialMedia[i].gifts[k]+'</h3>'+
   (ready?'<div class="socialGift"><b>'+(source?esc(source.text||socialTitles(s,source)[source.headline]):'🐾')+'</b><small>'+
    ({book:'手帳のスタンプ',stored:'保管中',display:'飾っています'}[a.state])+'</small></div>'+socialButton('design-'+key,'絵柄を選ぶ'):'')+
   (i===3&&k===4&&ready?'<p>お祝いの手紙「ここだけの話、いちばん原価が高かったのは５万人のプラダンです。」</p>':'')+
   (['bite','worn'].includes(a.wear)?'<p>'+(a.wear==='bite'?'角に歯形があります。':'ぺしゃんこになりました。')+'思い出は残ります。</p>'+
    socialButton('gift-'+key+'-repair',a.wear==='bite'?'無料で直す':'古い品を渡して無料で交換'):'')+
   (a.state==='stored'&&socialDisplayed(s).length===5?'<small>棚がいっぱいです。１品しまうと飾れます。</small>':
    action?socialButton('gift-'+key+'-'+action[0],action[1],'mint'):''));
 }).join('');
 socialPage('記念品',cards||'<p>媒体ごとにフォロワー1,000人で、最初の記念品が届きます。</p>');
}
function socialDesign(i,k){
 const items=socialPublic(s,i).map(p=>socialButton('gift-'+i+'-'+k+'-design-'+p.id,esc(socialTitles(s,p)[p.headline]))).join('');
 socialPage('絵柄を選ぶ','<p>'+socialSite(i)+'の公開作を使えます。</p>'+
  socialButton('gift-'+i+'-'+k+'-design-0','標準の肉球柄','mint')+items+socialButton('gifts','記念品に戻る'));
}
function socialDrafts(){
 return socialPage('下書き',socialCounter(s)+(s.social.drafts.map(d=>
  socialButton('edit-'+d.id,'<b>'+socialSite(d.channel)+'</b><span>'+(d.left?'残り'+d.left+'分':'完成')+'</span><small>'+esc(socialTitles(s,d)[d.headline])+'</small>','socialChoice')).join('')||'<p>まだ下書きはありません。<br>途中まで作った投稿の続きはここから。</p>')+socialCaptureLink(),false,socialDrafts);
}
function socialMore(){
 return socialPage('お仕事と特典',(typeof offerLinks==='function'?offerLinks(s):'')+
  socialButton('gifts','記念品')+btn('fan-menu','事務所の受取箱')+btn('cash-reports','反響と入金を見る')+btn('privacy-menu','住まいの相談')+
  socialButton('rates','ビュー報酬の目安','link'),false,socialMore);
}
function socialAction(id){
 if(!ownerRoom(s)||s.intro||s.relocation||s.quiz||s.thrill||blocked&&!trial)return;
 if(id==='social-menu'){
  const firstVisit=!s.social&&settings.hints!==false;
  const invite=s.notices?.list.find(x=>x.key==='social');
  if((!s.social||invite&&!invite.read)&&!socialCommit(v=>{
   const notice=v.notices?.list.find(x=>x.key==='social');
   if(notice){notice.read=true;notice.fresh=false}
  }))return;
  return socialMenu('',firstVisit);
 }
 if(!popup.open||menu!=='social'||!s.social&&!id.startsWith('social-startphoto-')||
    !Array.from(popup.querySelectorAll('button[data-act]')).some(el=>el.dataset.act===id&&!el.disabled))return;
 const [,command,key,arg,extra,source]=id.split('-'),n=Number(key),k=Number(arg);
 const edit=()=>socialEditor(n),article=()=>socialArticle(n);
 function change(fn,after){if(socialCommit(fn))after()}
 if(command==='request')return requestCamera();
 if(command==='shoot'){
  if(!requestPhoto(s)||s.social.drafts.length>=5)return socialMenu('依頼か下書きの空きを確認してください。');
  let created;
  return change(v=>!!(created=socialCreate(v,n,requestPhoto(v))),()=>socialEditor(created));
 }
 if(command==='case')return socialCase(n);
 if(['argue','explain','withdraw','appeal'].includes(command))
  return change(v=>socialRespond(v,n,command),()=>command==='argue'?socialCase(n):
   socialMenu(({explain:s.social.channels[n].case.kind==='ordinary'?'前後の様子が伝わりました。投稿は公開中です。':s.social.channels[n].case.kind==='masked'?'説明して投稿を取り下げました。':'見出しを訂正して説明しました。騒ぎが収まってきました。',withdraw:'投稿を非公開にしました。',appeal:'申し立てが認められました。投稿を再開できます。'})[command]));
 if(command==='bait')return change(v=>{socialDraft(v,n).headline=3;return true},edit);
 if(command==='new'&&channelState(s,n))return socialCase(n);
 if(command==='drafts')return socialDrafts();
 if(command==='more')return socialMore();
 if(command==='rates')return socialPage('ビュー報酬の目安','<p>ゲームの翌朝、増えた分だけ入金。額は作品ごとの累計です。</p>'+
  socialMedia.map((m,i)=>socialBox('<b>'+m.name+'</b><small>'+socialTiers.slice(1).map((x,k)=>socialNumber(x)+' ビューで '+socialRates[1][i][k+1]).join('<br>')+'</small>')).join(''));
 if(command==='profile')return socialProfile();
 if(command==='role')return change(v=>{v.social.role=n;return true},socialProfile);
 if(command==='album')return socialAlbum(n,k,Number(extra));
 if(command==='startphoto'){
  let created;
  return change(v=>!!(created=socialCreate(v,n,arg)),()=>socialEditor(created));
 }
 if(command==='new'){
  if(s.social.drafts.length>=5)return socialMenu('下書きは５本まで。完成品を投稿するか、下書きを整理してください。');
  if(!socialSources(s,n).length&&albumChoices(n).length)return socialAlbum(0,n,0);
  if(!socialSources(s,n).length)return socialPage(socialSite(n),
   '<p>'+(n===2?'動画を１本':'写真や動画を')+'撮ってみましょう。今日の一枚や図鑑の対応する場面も選べます。</p>'+
   socialCaptureLink()+btn('watch-menu','機材と見守り'));
  let created;
  return change(v=>!!(created=socialCreate(v,n)),()=>socialEditor(created));
 }
 if(command==='edit')return edit();
 if(command==='pick')return socialPicker(n,k,Number(extra));
 if(command==='choose')return change(v=>socialChangeSource(v,n,extra,k),edit);
 if(command==='cut'||command==='up')return change(v=>socialCut(v,n,k,command==='cut'),edit);
 if(command==='title'||command==='focus'){
  return change(v=>{
   const d=socialDraft(v,n);
   if(!d)return false;
   d[command==='title'?'headline':'focus']=k;return true;
  },edit);
 }
 if(command==='text'){
  const el=$('socialLine');
  if(socialLength(el.value)>40){
   el.setCustomValidity('ひと言は40文字までです。41文字目からは保存できません。');el.reportValidity();
   el.oninput=()=>el.setCustomValidity('');return;
  }
  return change(v=>socialText(v,n,el.value),()=>socialArticle(n,'訂正しました。'));
 }
 if(command==='time')return socialTimeChoice(n);
 if(command==='spend')return change(v=>socialSpend(v,n,k,Number(extra)),
  ()=>socialDraft(s,n).left?edit():socialPreview(n));
 if(command==='preview')return socialPreview(n);
 if(command==='publish'||command==='confirmrisk'){
  const d=socialDraft(s,n);
  if(!d)return socialMenu();
  if(channelState(s,d.channel))return socialCase(d.channel);
  if(command==='publish'&&socialRisk(d))return socialWarning(d);
  return change(v=>socialPublish(v,n,Math.random,undefined,command==='confirmrisk'),()=>socialPublished(n));
 }
 if(command==='posts')return socialPosts(n);
 if(command==='post')return article();
 if(command==='manage')return socialManage(n);
 if(command==='recheck'){
  const p=socialPost(s,n),parts=socialParts(s,p);
  socialPage('再公開前の確認',socialStrip(p,parts)+
   (p.hidden?'<p>背景は隠れたままです。</p>':socialButton('crop-'+n,'背景を隠す（元に戻せません）'))+
   socialButton('public-'+n,'同じ作品を再公開','mint')+socialButton('post-'+n,'非公開のまま戻る'));
  return socialPaint(p,parts);
 }
 if((command==='crop'||command==='original')&&socialDraft(s,n)){
  const crop=command==='crop';
  if(socialDraft(s,n).hidden===crop)return;
  return change(v=>{socialDraft(v,n).hidden=crop;return true},()=>socialPreview(n));
 }
 if(['crop','private','public'].includes(command))return change(v=>socialVisibility(v,n,command),article);
 if(command==='erase')return socialErase(n);
 if(command==='delete'){
  const draft=!!socialDraft(s,n);
  return change(v=>draft?socialDeleteDraft(v,n):socialVisibility(v,n,'deleted'),
   ()=>draft?socialMenu('下書きを削除しました。'):socialPosts(0,'作品を削除しました。'));
 }
 if(command==='gifts')return socialGifts();
 if(command==='design')return socialDesign(n,k);
 if(command==='gift')return change(v=>socialGift(v,n,k,extra,Number(source||0)),socialGifts);
}

function socialStampMark(v){
 return v.social?.channels[2].awards[0]?.state==='book'?
  '<span class="socialStamp" role="img" aria-label="ニャックトックの記念スタンプ">🐾</span>':'';
}
function drawSocialAwards(v){
 if(!v.social)return;
 for(const [slot,{g:gift,i,k}] of socialDisplayed(v).entries()){
  const x=212+slot*28,y=gift.wear==='worn'?286:270;
  const frame=i===3?['#be713e','#d9974e','#68cac1','#ababbe','#eeb340'][k]:['#be5252','#3c9587','#5d67ac'][i];
  block(x,y,23,294-y,frame);block(x-2,293,27,5,'#824433');
  if(gift.wear==='worn')continue;
  r(x+4,y+4,15,16,cream);
  if(gift.source){
   const fill=['#e57e3c','#468c9a','#9962ad','#8f4736'][i];
   r(x+6,y+7,3,4,fill);r(x+14,y+7,3,4,fill);r(x+6,y+10,11,7,fill);
   r(x+8,y+12,2,2,ink);r(x+13,y+12,2,2,ink);
  }else{
   r(x+8,y+12,8,5,ink);
   for(let j=0;j<3;j++)r(x+6+4*j,y+8,3,3,ink);
  }
  if(gift.wear==='bite'){r(x+17,y,5,3,ink);r(x+20,y+3,3,3,ink)}
 }
}

// A work photo is a local still. Redraw from immutable details, including
// in older posts; masking replaces the print itself, not just a CSS overlay.
function paintRequest(canvas,x,hidden){
 const ctx=canvas.getContext('2d'),{job,day,at}=x.m;
 const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
 const line=(text,x,y,size,color='#252743')=>{
  ctx.fillStyle=color;ctx.font='bold '+size+'px sans-serif';ctx.fillText(text,x,y,280);
 };
 rect(0,0,360,360,'#ce8c57');
 for(let i=0;i<8;i++)rect(0,47*i,360,3,'#a36344');
 ctx.save();ctx.translate(13,-5);ctx.rotate(.045);
 rect(36,33,290,310,'#905437');rect(29,26,290,310,'#fff6da');
 rect(29,26,290,53,'#283258');line('業務依頼票',47,61,27,'white');
 rect(219,35,86,34,hidden?'#358577':'#b92e40');
 line(hidden?'加工済':'社外秘',228,60,22,'white');
 if(!hidden){
  line(day+'日目　'+workAt(at),49,116,20);
  line(salesTitles[job],49,163,27);
  line('取扱　社内限定',49,212,22,'#b92e40');
  line('管理番号　'+day+'−'+at,49,255,19);
 }else for(const [i,w] of [168,235,191,215].entries())rect(48,96+i*45,w,23,'#36394b');
 rect(48,278,243,3,'#bbad98');line('営業部',48,311,20);
 ctx.restore();
 const paw=(x,y,r)=>{ctx.fillStyle='#b14538';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()};
 paw(264,298,14);for(let k=0;k<4;k++)paw(244+13*k,274+(k===0||k===3?9:0),5);
}
function socialBrand(i){
 return typeof letterIcon==='function'?letterIcon(['nyatter','nyansta','nyacktok','nyatube'][i]):'';
}
function socialDeskLinks(){
 const links=s.social.channels.map((c,i)=>channelState(s,i)?
  socialButton('case-'+i,socialSite(i)+'　'+caseLabel(i),'sun'):'').join('');
 return links+(requestPhoto(s)?socialButton('request','仕事の依頼票を撮影する','mint'):'');
}
function requestCamera(){
 const ref=requestPhoto(s);
 if(!ref)return socialMenu('今日の依頼はまだ届いていません。');
 const photo=requestSource(s,ref);
 socialPage('依頼票の撮影','<div class="socialStrip single"><figure><canvas id="jobShot" width="360" height="360"></canvas></figure></div>'+
  '<p>社外秘です。情報を隠しても、撮影自体が問題になることがあります。</p>'+
  [0,1,3].map(i=>socialButton('shoot-'+i,socialSite(i)+'　'+socialMedia[i].format)).join('')+
  '<small>ニャックトックは動画専用です。</small>');
 paintRequest($('jobShot'),photo,false);
}
function caseLabel(i){
 const c=s.social.channels[i].case;
 return {fire:'炎上中・対応する',time:'一時BAN　'+c.until+'日目に解除',ban:'アカウントBAN',closed:'対応済み'}[channelState(s,i)]||'利用再開';
}
function socialCase(i){
 const c=s.social.channels[i]?.case;
 if(!c)return socialMenu();
 const stage=channelState(s,i),p=socialPost(s,c.post);
 const paper=c.kind==='work',masked=c.kind==='masked',ordinary=c.kind==='ordinary';
 const why=ordinary?'「猫、嫌がってない？」「この前後の様子も気になる」':masked?'「隠してあっても、会社の書類を載せていいの？」':paper?'「社外秘の資料がそのまま写っています」':'「衝撃の展開って、どこ？」「最後まで見たのに……」';
 const first=stage==='fire';
 const body=first?(ordinary?'<p>一場面だけが広まり、心配の声から議論が広がっています。</p>':masked?'<p>依頼票の撮影に批判が集まっています。どうする？</p>':'<p>大げさな見出しに批判が集まっています。どうする？</p>')+
  socialButton('explain-'+i,ordinary?'前後の様子を説明する':masked?'事情を説明して取り下げる':'見出しを直して説明する','mint')+socialButton('withdraw-'+i,'非公開にする')+
  '<small>強く言い返すと、投稿を停止される恐れがあります。</small>'+socialButton('argue-'+i,'「見たのはそっちでしょ」と反論'):
  stage==='time'||stage==='ban'?'<p>炎上を受け、運営が投稿を非公開にしました。'+(paper?'社外秘の公開':'反論による騒ぎの拡大')+'が理由です。他の媒体は使えます。</p>'+
   (stage==='time'?'<p>３日間の投稿停止です。再び処分を受けるとアカウントが凍結されます。</p>':
    '<p>繰り返しのため凍結されました。自動解除はありません。</p>'+
    (s.day<c.until?'<p>'+c.until+'日目から異議申し立てができます。</p>':socialButton('appeal-'+i,'再発防止を約束し、異議を申し立てる','mint'))):
   '<p>投稿できるようになりました。公開前にもう一度内容を確認しましょう。</p>';
 socialPage(socialSite(i),socialBox('<b>'+caseLabel(i)+'</b><p>'+p.day+'日目の投稿に寄せられた声</p>'+why)+body+
  (p.status==='deleted'?'':socialButton('post-'+p.id,'対象の投稿を見る')));
}
function socialWarning(d){
 const paper=socialRisk(d)==='work';
 socialPage('公開前の確認',socialBox(paper?'<b>社外秘の文字が読めます。</b><p>勤務が終わっても社外秘です。公開すると投稿停止の対象になります。</p>':
  '<b>見出しと内容は合っていますか？</b><p>期待をあおる見出しは、見た人の反感を買うことがあります。</p>')+
  (paper?socialButton('crop-'+d.id,'情報を隠して見直す','mint'):socialButton('edit-'+d.id,'見出しを選び直す','mint'))+
  socialButton('confirmrisk-'+d.id,'このままゲーム内に投稿する'));
}
