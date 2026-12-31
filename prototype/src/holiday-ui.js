// Holiday scenes use the usual room and caption. Only the two decisions
// (what to do now / return to the room) replace the ordinary action rows.
const holidayNames={read:'読書',puzzle:'ジグソーパズル',plane:'飛行機のプラモデル',tv:'テレビ',photo:'写真の整理',sketch:'お絵描き',song:'鼻歌と作曲',stretch:'ストレッチ'};
const holidayClips=[
 ['コロガリズム','消えたビー玉を探してる。'],
 ['プリズム・ノーツ','そこで押さえたら、光が……。'],
 ['アクア・ノーツ','水のお皿と見比べている。'],
 ['NotePort','最後の一音は、にゃ。'],
 ['いまここインフォ','最寄り駅を調べた。猫は、玄関で通せんぼ。'],
 ['サクズ','下僕「ここに猫タワーを置くと……」']
];
const holidaySpots=[[64,224],[183,235],[296,216]],holidayHomes=[[54,82],[178,82],[306,82]];
// Drag state and animation time have no meaning after a reload.
const holidayViews=new WeakMap();
function holidayView(a){
 if(!holidayViews.has(a))holidayViews.set(a,{t:0,pick:-1,drag:null,point:null});
 return holidayViews.get(a);
}
const tvSeat={x:128,y:231};
// Approach the lower corner diagonally so a crossing doesn't pop the
// owner's head out from behind the set.
function tvFloor(x){return clamp(x+11,132,176)}
// Keep the broadcast running while the owner walks. Only the destination
// belongs to this scene, so no tap can trigger a dish, door or desk action.
function tvWalk(a,u,x,y,sit=false){
 if(!a.standing){
  if(sit)return;
  s.p={...tvSeat};delete s.house.seated;a.standing=true;
 }
 u.sit=sit;
 u.destination=sit?tvSeat:{x:clamp(x,26,335),y:clamp(y,tvFloor(x),298)};
}
function holidayFrame(dt){
 const a=s.holidayPlay,u=holidayView(a);u.t+=dt;
 if(s.house.season)seasonTick(s,dt);
 if(u.meowAt!==undefined&&u.t>=u.meowAt){
  delete u.meowAt;touchSound('meow');
 }
 if(a.hobby!=='tv')return;
 const dx=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
 const dy=Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'));
 if(dx||dy){
  const p=a.standing?s.p:tvSeat;
  tvWalk(a,u,p.x+dx*8,p.y+dy*8);
 }
 if(u.destination){
  if(walk(s.p,u.destination,144,dt)){
   u.destination=null;
   if(u.sit)delete a.standing;
  }
  s.p.y=Math.max(tvFloor(s.p.x),s.p.y);
 }
}
function holidayMenu(){
 if(s.quizInvite&&!recording&&!s.guests?.bell&&!hasPackage(s,'bell')&&!debris(s.kitchen)){
  return display('holiday',heading(esc(s.name)+'からのお誘い')+
   btn('holiday-quiz','しぐさクイズに挑戦する','mint')+btn('holiday-pass','今はいい')+
   btn('holiday-review','今日のまとめ')+btn('back','部屋に戻る','link'));
 }
 const blocked=recording?'撮影が終わったら、のんびりしよう。':
  s.guests?.bell||hasPackage(s,'bell')?'玄関のチャイムが鳴っている。':
  debris(s.kitchen)?'台所に落ちたものを拾ってからにしよう。':
  dojoOffer(s)?'部屋に戻って、遊びのお誘いに返事をしよう。':
  pendingDeliveries(s).length?'先に、届いた荷物を確認しよう。':
  !holidayEligible(s)?'今の用事が終わったら、のんびりしよう。':'';
 display('holiday',heading('お休み、どう過ごす？')+
  (blocked?'<p>'+blocked+'</p>':btn('holiday-next',holidayNoonAhead(s)?'のんびり過ごす':'夕方まで進む','mint'))+
  btn('holiday-review','今日のまとめ')+btn('back','部屋に戻る','link'));
}
function holidayAdvanceRoom(){
 const step=holidayAdvance(s);
 const a=s.holidayPlay;
 if(a)holidayViews.delete(a);
 close();
 if(step==='meeting'||step==='peer'){
  save();
  return display('holidayStop',heading(step==='meeting'?'11時の打ち合わせ':'後輩が来る時間')+
   (step==='meeting'?btn('holiday-meeting','打ち合わせの予定を見る','mint'):companyVisitLinks(s))+
   btn('back','部屋に戻る'));
 }
 if(step==='parcel')flash('ピンポーン！　シロネコ急便です。',3);
 if(step==='quiet')roomFeed().afternoon='いつのまにか、夕方。\n'+holidayMemory(a);
 if(step==='busy')flash('ひと区切りついたら、のんびりしよう。',2);
 lastPanel='';save();draw(s);hud();
}
function holidayExit(){
 const a=s.holidayPlay;
 holidayViews.delete(a);a.phase='';a.invite='';delete a.standing;
 lastPanel='';until=0;keys.clear();pendingTap=null;press=null;
 $('topControls').inert=false;
}
// A phone transaction can replace the whole holiday record. Only carry the
// place in the scene across the dialog, never a copy of the household.
let holidayLink=null;
function holidayCanReturn(){
 const a=s.holidayPlay;
 return holidayLink&&holidayLink.home===s&&a?.day===s.day&&!a.phase&&
  holidayLink.hobby===a.hobby&&s.clock===holidayLink.clock&&holidayToday(s)&&
  ownerRoom(s)&&!s.visit&&!s.relocation&&!s.quiz&&!s.chore&&!s.thrill;
}
function holidayLinkButtons(){
 if(!holidayLink)return;
 if(!phoneScreens.has(menu)||!holidayCanReturn()){holidayLink=null;return}
 const label=holidayNames[holidayLink.hobby]+'に戻る';
 for(const b of popup.querySelectorAll('[data-act="back"]')){
  if(['部屋に戻る','閉じる','スマホをしまう'].includes(b.textContent))b.textContent=label;
 }
 // At the root the caller was the hobby, not the phone home screen.
 // Keep nested Back buttons intact, including the SNS draft editor.
 const back=popup.querySelector('.phoneTop [data-act="phone"]');
 if(back){
  back.dataset.act='holiday-return';
  back.setAttribute('aria-label',label);
 }
 popup.querySelector('[data-act="phoneClose"]')?.setAttribute('aria-label',label);
}
function holidayReturn(){
 if(!holidayCanReturn())return false;
 const {phase,standing,view}=holidayLink;
 if(popup.open)close();
 else holidayLink=null;
 const a=s.holidayPlay;
 a.phase=phase;
 if(standing)a.standing=true;
 holidayViews.set(a,view);
 save();draw(s);hud();return true;
}
function holidayBusy(a,u){
 return u.triedAt!==undefined&&u.t<u.triedAt+(a.hobby==='song'?2.1:1.5);
}
function holidayAction(id){
 if(id==='return')return holidayReturn();
 if(menu==='holidayStop'&&id==='meeting')return offerCurrent();
 if(menu==='holiday'){
  if(id==='quiz'&&s.quizInvite){close();return activate('join-quiz')}
  if(id==='pass'&&s.quizInvite){
   delete s.quizInvite;s.house.inviteQuietUntil=s.age+12;
   save();return holidayMenu();
  }
  if(id==='review')return reflection();
  if(id==='next'&&!recording)return holidayAdvanceRoom();
  return;
 }
 if(!holidayActive(s)||popup.open)return;
 const a=s.holidayPlay;
 if(id==='try'){
  const u=holidayView(a);
  if(holidayBusy(a,u)||!holidayTry(s))return;
  u.triedAt=Math.max(1.36,u.t);
  if(a.hobby==='song'&&a.reply==='join')u.meowAt=u.triedAt+.55;
  save();hud();return;
 }
 if(id==='room'){holidayExit();save();draw(s);hud();return}
 if(id==='next'&&a.phase==='noon'){
  holidayExit();
  return holidayAdvanceRoom();
 }
 if(id==='read'&&a.hobby==='read'){
  a.page='end';save();return;
 }
 if(id==='clean'&&a.phase==='evening'&&a.mess){
  a.phase='tidy';holidayViews.delete(a);save();return;
 }
 if(id==='pick'&&a.phase==='tidy'){
  const u=holidayView(a);
  if(u.pick<0)u.pick=holidayHomes.findIndex((_,i)=>!(a.tidy&(1<<i)));
  else holidayPlace(u,u.pick);
  return;
 }
 if(id==='accept'&&(a.phase==='noon'&&a.invite||a.phase==='done')){
  const key=a.phase==='done'?'puzzle':a.invite;
  holidayExit();
  if(key==='puzzle')jigInvite(s,['fish','street','bento','bed','welcome'][a.cm]);
  else if(key==='plane')planeStart(s);
  else if(key==='karuta'){inviteDuel(s,'karuta');return openKaruta()}
  else replayGame(key);
  save();draw(s);hud();return;
 }
 if(id==='more'){
  const link=a.hobby==='read'?holidayBooks[a.book][3]:['photo','tv'].includes(a.hobby)?'social':'';
  if(!['food','fire','closet','social'].includes(link))return;
  holidayLink={home:s,clock:s.clock,hobby:a.hobby,phase:a.phase,standing:a.standing,view:holidayView(a)};
  holidayExit();
  if(link==='food')return livingFoodMenu();
  if(link==='fire')return fireMenu();
  if(link==='closet'){closetBook=false;return closetList(false)}
  socialAction('social-menu');
  if(!popup.open)holidayReturn();
 }
}
function holidayPlace(u,i){
 if(holidayPutAway(s,u.pick,i)){
  u.pick=-1;u.point=null;
  sound(610+i*80);save();
 }
}
function holidayPointer(e,kind){
 const a=s.holidayPlay,u=holidayView(a);
 if(kind==='cancel'){
  if(u.drag===e.pointerId){u.drag=null;u.point=null}
  return;
 }
 if(popup.open)return;
 const rect=stage.getBoundingClientRect();
 const pt={x:(e.clientX-rect.left)*360/rect.width,y:(e.clientY-rect.top)*360/rect.height};
 const hit=spots=>spots.findIndex(([x,y])=>Math.hypot(x-pt.x,y-pt.y)<35);
 if(kind==='down'){
  if(u.drag!==null)return;
  if(a.hobby==='tv'){
   if(pt.x>=191&&pt.x<349&&pt.y>=11&&pt.y<96){
    const next=Math.floor((u.t+(u.tvOffset||0))/9)+1;
    u.tvOffset=next*9-u.t;
    return;
   }
   const beside=Math.hypot(holidayCatX(a,u.t)-pt.x,224-pt.y)<32||Math.hypot(tvSeat.x-pt.x,tvSeat.y-pt.y)<24;
   if(beside||pt.y>=106)tvWalk(a,u,pt.x,pt.y,beside);
  }else if(a.phase==='tidy'){
   const i=hit(holidaySpots);
   if(i>=0&&!(a.tidy&(1<<i))){
    u.pick=i;u.drag=e.pointerId;stage.setPointerCapture(e.pointerId);
   }else if(u.pick>=0)holidayPlace(u,hit(holidayHomes));
  }else if((a.phase==='noon'&&a.invite||a.phase==='done')&&Math.hypot(holidayCatX(a,u.t)-21-pt.x,223-pt.y)<36){
   holidayAction('accept');
  }
 }else if(u.drag===e.pointerId){
  if(kind==='move')u.point=pt;
  else if(kind==='up'){u.point=null;u.drag=null;holidayPlace(u,hit(holidayHomes))}
 }
}
function holidayText(v,a,u){
 if(a.phase==='tidy')return u.pick<0?'散らかったものを、元の場所へ。':['紙をトレーへ。','しおりを本へ。','クッションをソファへ。'][u.pick];
 if(a.phase==='done')return '片づいた！　あれ、このピースは？';
 const noon=a.phase==='noon';
 if(a.hobby==='read'){
  const [title,first,last]=holidayBooks[a.book];
  if(!noon&&a.mess)return a.skipped?'読書のはずが、ひとり大運動会！':'読んでる間に、ひとり大運動会！';
  return '『'+title+'』\n'+(noon?(a.page==='page'?first:last):'あごをのせられた。今日は２行読めた。');
 }
 if(a.invite&&noon)return 'あれ？　'+v.name+'が'+({ball:'ボール',karuta:'絵札',dojo:'しおり',puzzle:'ピース',plane:'翼'})[a.invite]+'をくわえてきた。';
 if(a.hobby==='tv'){
  const show=tvSchedule(v,a,u);
  if(show.caption)return show.caption;
  if(a.standing&&settings.hints!==false)return 'テレビはつけたまま。\n猫をタップすると、隣に座ります。';
  if(u.t>=5.8&&u.t<10&&settings.hints!==false)return 'テレビをタップで次の番組へ。\n床をタップで移動。';
  if(noon)return 'リモコンを踏んだのは誰？\n猫の番組のときだけ、正座。';
  return holidayFeature(v)?'あれ？　うちの動画だ！':'タワーより、空き箱が人気らしい。';
 }
 if(!noon)return holidayMemory(a);
 if(!holidayPastimes[a.hobby])return '';
 const {intro,turns}=holidayPastimes[a.hobby];
 if(!a.reply)return intro;
 const [,lead,joined,watched]=turns[(a.turn||1)-1];
 if(u.triedAt!==undefined&&u.t<u.triedAt+.55)return lead;
 return a.reply==='join'?joined:watched;
}
function holidayHud(){
 const a=s.holidayPlay,u=holidayView(a),noon=a.phase==='noon';
 const clean=a.phase==='tidy',done=a.phase==='done',mess=a.phase==='evening'&&a.mess;
 const label=clean||done?'お片づけ　'+[1,2,4].filter(bit=>a.tidy&bit).length+' / 3':
  (noon?'お昼':'夕方')+'　'+holidayNames[a.hobby];
 $('topControls').inert=true;$('camera').disabled=false;
 $('skipGuide').hidden=$('reviewInvite').hidden=true;
 $('roomTools').hidden=$('ribbon').hidden=true;
 $('transferToast').hidden=$('bonusToast').hidden=$('albumToast').hidden=true;
 const panel=$('panel'),say=$('say'),message=holidayText(s,a,u);
 say.classList.remove('besideCat');
 const changed=say.textContent!==message;
 if(changed){say.textContent=message;fitCaption(say)}
 panel.inert=false;panel.style.opacity='1';
 const busy=noon&&holidayBusy(a,u);
 const key=['holiday',label,a.page,a.invite,u.pick,a.tidy,a.phase].join();
 // A reply only changes the hobby button. Keep the other touch targets
 // connected even if a fingertip is down when the animation ends.
 const trying=noon&&!a.invite&&holidayPastimes[a.hobby];
 const attemptLabel=trying&&(busy&&a.hobby==='song'?'● 録音中':trying.turns[(busy?a.turn:holidayNextTurn(a))-1][0]);
 if(changed||lastPanel!==key)stage.setAttribute('aria-label',label+'。'+message+(a.hobby==='tv'?' テレビを押して次の番組へ。床を押して移動、猫を押して隣に座る。':''));
 if(lastPanel===key){
  if(trying){
   const action=panel.querySelector('[data-act="holiday-try"]');
   if(action.disabled!==busy)action.disabled=busy;
   if(action.textContent!==attemptLabel)action.textContent=attemptLabel;
  }
  return;
 }
 lastPanel=key;
 panel.setAttribute('data-scene','holiday');
 const button=(id,text,style='')=>btn('holiday-'+id,text,style);
 let extra='';
 if(clean)extra=button('pick',u.pick<0?'１つ持つ':'元に戻す','mint');
 else if(done)extra=button('accept','パズルを始める','mint');
 else if(mess)extra=button('clean','自分で片づける','mint');
 else if(a.invite&&noon)extra=button('accept',a.invite==='puzzle'&&s.puzzleResume?'パズルの続きへ':holidayInvites[a.invite],'mint');
 else if(trying)extra=button('try',attemptLabel,'mint');
 else if(a.hobby==='read'){
  const link=holidayBooks[a.book][3],title={food:'ごちそうを見る',fire:'家賃を試算する',closet:'収納を見る'}[link];
  if(noon&&a.page==='page')extra=button('read','続きを読む','mint');
  else if(title)extra=button('more',title,'mint');
 }else if(!noon&&['photo','tv'].includes(a.hobby))extra=button('more','SNSを見る','mint');
 panel.innerHTML='<div class="holidayHeading">'+label+'</div>'+
  (extra?row(extra):'')+
  row(noon?button('next','夕方まで進む',extra?'':'sun'):'',button('room',clean||mess?'おまかせ':'部屋に戻る'));
 if(trying&&busy)panel.querySelector('[data-act="holiday-try"]').disabled=true;
}
