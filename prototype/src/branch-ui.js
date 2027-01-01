// Save the transfer fee, new lease and appointment together. Keep the
// pre-arrival state on a failed write so a retry cannot charge twice.
function branchCommitArrival(v){
 if(v!==s||!started||trial)return arriveHome(v);
 const rank=careerGradeIndex(v.work);
 if(financeCommit(draft=>{
  arriveHome(draft);
  return draft.relocation.stage==='unpack';
 })&&careerGradeIndex(v.work)>rank)careerChime("rank");
}
// One decision per phone page. Only the final page commits the move.
function branchAction(action,arg){
 if(!wallet(s).offer||s.relocation)return;
 if(privacyRequired(s))return housingMenu();
 if(action==='hold'){
  if(!financeCommit(v=>{v.budget.heldOffer=v.budget.offer;return true}))return;
  close();flash('転勤の相談は保留中。\n続きはスマホの「仕事」から。',3.5);hud();return;
 }
 if(!financeCommit(v=>branchChoose(v,action,arg)))return;
 if(action==='decline'){close();hud();draw(s);return}
 const b=wallet(s),t=b.branch,local=branchLocal(b),place=local?'猫ヶ岳営業所':'街の営業所';
 const grade=branchGrade(s),target=branchTarget(t);
 const role=n=>workRanks[n]+'　日給 '+(gradePay(s.work,n))+'コイン';
 const button=(a,label,style='')=>btn('estate-branch-'+a,label,style);
 const hold=button('hold',t.step==='confirm'?'保留（期限なし）':'保留する'),decline=button('decline','今回は断る');
 const later=row(hold,decline);
 const tile=(title,more)=>'<div class="branchCard"><b>'+title+'</b><span>'+more+'</span></div>';
 const free=min=>workTime(min+(s.freeBonus||0));
 const duty='最初の20勤務日は週４件の依頼<br>週２日は本社報告で<br>自由時間 '+free(180)+' → '+free(120);
 function page(title,story,choices){
  const hero=local&&['conditions','homes','confirm'].includes(t.step)?'<canvas id="branchTown" width="151" height="63"></canvas>':'';
  const back={homes:'conditions',visit:'homes',confirm:'visit'}[t.step];
  display('estate','<section class="branch" data-step="'+t.step+'">'+heading(title)+'<div class="branchStory">'+hero+story+
   '</div><div class="branchChoices">'+choices+'</div></section>',{back:back&&'estate-branch-'+back});
  if(hero)drawBranchTown($('branchTown'));
  transferNotices.set(s,{offer:b.offer,until:0});
 }
 if(t.step==='intro'){
  const line={
   poor:'最近、数字が伸びないね。猫ヶ岳営業所で、心機一転どうだろう？',
   support:'いい成績だね。猫ヶ岳営業所の立て直しを手伝ってほしいんだ。',
   lead:'猫ヶ岳営業所を立て直したい。君なら責任者も任せられると思ってね。',
   regular:'街の営業所に異動しないか？<br>まずは条件を聞いてほしい。'
  }[t.kind];
  page('転勤の相談','<canvas id="branchBoss" width="80" height="60"></canvas>'+
   '<div class="branchSay"><b>上司</b><br>'+line+'</div>',
   '<small>断っても評価は変わりません。</small>'+button('conditions','条件を見る','mint')+later);
  const canvas=$('branchBoss');
  if(canvas?.getContext)drawCaller(canvas.getContext('2d'),peopleSheet,'boss');
  return;
 }
 if(t.step==='conditions'){
  const promoted=Math.min(4,grade+2);
  const lead=t.kind==='lead',selected=t.grade>=0;
  page('転勤の条件',tile(place,local?'通勤は今と同じ。配達は１〜２日遅め。':'通勤時間は今と同じです。')+
   (lead?tile('責任者を引き受けると',duty):tile('今の働き方を続ける',role(grade)+'　自由時間 '+free(180))),
   button('select-same',lead?workRanks[grade]+'のまま　日給 '+(gradePay(s.work,grade))+'コイン':'物件の紹介へ',lead?(selected&&!t.manager?'sun':''):'mint')+
   (lead?button('select-lead','責任者　'+workRanks[promoted]+(promoted>grade?'に特進':'')+'　日給 '+(gradePay(s.work,promoted))+'コイン',t.manager?'sun':''):'')+later);
  return;
 }
 if(t.step==='homes'){
  const cards=properties(s,true).map(id=>{
   const h=branchResidence(b,id);
   return button('view-'+id,'<b>'+h.name+'を内見　›</b><span>家賃 '+h.rent+'コイン／日　引っ越し '+movingPrice(id,'transfer')+'コイン</span>','branchHome');
  }).join('');
  page('物件の紹介',tile(place+'　'+workRanks[target],'日給 '+workInfo(s).base+' → '+(gradePay(s.work,target))+'コイン'+(t.manager?'　責任者':''))+cards,
   '<small>引っ越し代は会社負担を引いた額です。</small>'+row(button('conditions','条件に戻る'),hold));
  return;
 }
 const h=branchResidence(b,t.to),cost=movingPrice(t.to,'transfer');
 const fee='引っ越し '+h.fee+'コイン　会社 '+(h.fee-cost)+'・自分 '+cost;
 if(t.step==='visit'){
  const tabs=h.rooms.map((label,n)=>button('room-'+n,label==='２階の寝室'?'２階寝室':label,n===t.room?'sun':''));
  page(h.name+'の内見','<canvas id="branchRoom" width="360" height="246"></canvas>'+
   (tabs.length>1?row(...tabs):'')+'<span>'+h.detail+'</span>',
   '<b>家賃 '+h.rent+'コイン／日　差引 ＋'+(gradePay(s.work,target)-h.rent)+'コイン</b>'+
   button('confirm','この家で条件を確認','mint')+row(button('homes','物件に戻る'),hold));
  const canvas=$('branchRoom'),previous=g;
  try{
   g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
   drawHomeSection(t.to,t.room,{...s,budget:{...b,rural:local},clock:9*3600});
  }finally{g=previous}
  return;
 }
 if(t.step==='confirm'){
  const left=coinDifference(b.coins,cost);
  const why=branchBlock(s)||(left<0?'あと '+(-left)+'コイン必要です。':'');
  page('転勤の最終確認',tile(place+'　'+workRanks[target],'日給 '+workInfo(s).base+' → '+(gradePay(s.work,target))+'コイン'+(t.manager?'　責任者<br>'+duty:''))+
   tile(h.name+'　家賃 '+dwelling(s).rent+' → '+h.rent+'コイン／日','日給 − 家賃　'+(workInfo(s).base-dwelling(s).rent)+' → '+(gradePay(s.work,target)-h.rent)+'コイン<br>'+fee+'<br>手持ち '+shortCoins(b.coins)+(left>=0?' → 到着後 '+shortCoins(left):'')),
   (why?'<b>'+why+'</b>':button('accept','この条件で転勤する','mint'))+row(button('visit','内見に戻る'),hold)+
   button('decline','今回は断る','link'));
  return;
 }
 const paw='<svg viewBox="0 0 40 40" aria-label="肉球印"><circle cx="20" cy="20" r="18" stroke="currentColor" stroke-width="2" fill="none"/>'+
  '<ellipse cx="20" cy="25" rx="9" ry="6"/>'+[9,16,24,31].map(x=>'<ellipse cx="'+x+'" cy="'+(x===9||x===31?17:12)+'" rx="2.7" ry="4"/>').join('')+'</svg>';
 page('辞令','<article class="workLetter"><small>'+s.day+'日目</small><p>'+place+'への転勤を命ずる</p>'+
  '<b>着任時　'+workRanks[target]+(t.manager?'　立て直し責任者':'')+'</b><p>上司　<span>印'+paw+'</span></p></article>',
  '<small>到着時に '+cost+'コインを支払います。<br>出発前なら取り消せます。</small>'+btn('back','荷造りを始める','sun'));
 hud();
}
