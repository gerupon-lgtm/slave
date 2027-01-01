// Only the decision belongs in the save. A pending letter gets one reminder
// on a fresh launch, not every time the player returns to the room.
const transferNotices=new WeakMap();
function transferToast(now){
 const el=$('transferToast'),offer=wallet(s).offer;
 if(!el)return false;
 let notice=transferNotices.get(s);
 if(s.guests?.bell){
  if(notice?.until>now)transferNotices.delete(s);
  el.hidden=true;return false;
 }
 const available=offer&&wallet(s).heldOffer!==offer&&(trial||started&&!fromTitle)&&!popup.open&&!document.hidden&&
  ownerRoom(s)&&!s.intro&&!s.quiz&&!s.relocation&&!s.thrill&&!s.chore&&!cleanTrayView(s)&&
  !holidayMorning(s)&&!mealInProgress(s)&&
  !s.house.flehmen&&!readingResume(s)&&!s.diary.discovery&&!s.diary.stamp&&!dojoOffer(s)&&
  !recording&&!inLap(s)&&!outside(s.life.phase)&&s.life.phase!=='wormTrap'&&activeBonus?.home!==s;
 if(available&&notice?.offer!==offer&&!press&&now>=until){
  notice={offer,until:now+6500};
  transferNotices.set(s,notice);
 }
 const visible=!!available&&notice?.offer===offer&&now<notice.until;
 el.hidden=!visible;
 return visible;
}
function housingDifference(h){
 const n=workInfo(s).paid-h.rent;
 return n<0?'−'+(-n):'＋'+n;
}
function housingMenu(){
 const b=wallet(s),h=dwelling(s),w=workInfo(s),why=housingBlock(s);
 if(b.offer)transferNotices.set(s,{offer:b.offer,until:0});
 $('transferToast').hidden=true;
 const ledger='<div class="ledger"><b>'+h.name+'　ふだん</b><strong>'+coinDisplay(b.coins)+'コイン</strong></div>'+
  '<p>翌朝の収入 ＋'+w.paid+'　家賃 −'+h.rent+'　<span class="ledgerGroup">差引 '+housingDifference(h)+'（コイン）</span></p>'+
  '<small>引っ越し '+b.count+'回'+(b.lastRent?'　今朝の家賃 −'+b.lastRent+'コイン':'')+'　<span class="ledgerGroup">食事とお世話は無料</span></small>';
 const letter=b.offer?btn('estate-transfer',b.branch?'転勤の相談を続ける':'上司から転勤の相談','sun'):'';
 display('estate','<section class="estate">'+heading('住まいと家計')+ledger+
  row(btn('work-menu','仕事　'+w.place,'mint'),btn('cash-book','家計簿と財布','sun'))+
  btn('living-menu','猫の暮らし　ごちそう・家電・修繕','mint')+btn('watch-menu','機材と見守り','mint')+letter+
  bonusLinks()+btn('goods-shop','猫グッズ　購入・買い替え','mint')+
  (why?'<p>'+why+'</p>':btn('estate-tour','今の家を歩く　'+h.rooms.length+'区画','mint'))+
  (privacyRequired(s)?btn('privacy-menu','住まいの相談','sun'):btn('estate-own','引っ越し先を探す','sun'))+
  '<small>猫が走れる広さや、隠れ場所を見比べられます。内見は無料です。</small>'+btn('back','部屋に戻る','link')+'</section>',housingMenu);
}
function listHomes(reason){
 const cards=properties(s,false).map(id=>{
  const h=residences[id];
  return btn('estate-view-'+reason+'-'+id,'<b>'+h.name+'</b><span>家賃 '+h.rent+'　差引 '+housingDifference(h)+'　自己負担 '+movingPrice(id,reason)+'（コイン）</span><small>'+h.detail+'</small>','property');
 }).join('');
 display('estate','<section class="estate">'+heading('引っ越し先を探す')+
  '<p>手持ち '+coinDisplay(wallet(s).coins)+'コイン　物件を選んで内見</p>'+cards+btn('estate-menu','住まいと家計へ','link')+'</section>');
}
function viewHome(reason,id,index=0){
 const h=residences[id],b=wallet(s);
 if(!h)return;
 const cost=movingPrice(id,reason),left=coinDifference(b.coins,cost);
 if(!h||!h.rooms[index]||!properties(s,false).includes(id))return;
 const why=housingBlock(s)||(left<0?'あと '+(-left)+'コイン必要です。':'');
 const tabs=h.rooms.map((label,n)=>btn('estate-view-'+reason+'-'+id+'-'+n,label,index===n?'mint':''));
 display('estate','<section class="estate">'+heading(h.name+' の内見')+
  '<canvas id="estateArt" width="360" height="246"></canvas>'+row(...tabs)+
  '<p>'+h.detail+'</p><div class="ledger"><span>家賃 '+h.rent+'コイン／日</span><b>翌朝 '+housingDifference(h)+'コイン</b></div>'+
  '<p>転居費 '+h.fee+'コイン'+
  (left>=0?'　到着後の残高 '+coinDisplay(left)+'コイン'+(left<h.rent?'　次の家賃は '+h.rent+'コインです。':''):'')+'</p>'+
  (why?'<p>'+why+'</p>':btn('estate-start-'+reason+'-'+id,'この家に決めて荷造りへ','sun'))+
  '<small>出発までは無料で取り消せます。日記と持ち物は引き継ぎ、旧居の傷や汚れは残していきます。</small>'+
  btn('estate-'+reason,'ほかの物件を見る','link')+btn('estate-menu','今回は見送る','link')+'</section>');
 const canvas=$('estateArt'),previous=g;
 try{
  g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
  drawHomeSection(id,index);
 }finally{g=previous}
}
function estateAction(id){
 const [,verb,reason,destination,index]=id.split('-');
 if(verb==='menu')return housingMenu();
 if(verb==='transfer'||verb==='branch')return branchAction(verb==='transfer'?'open':reason,destination);
 if(verb==='own')return listHomes(verb);
 if(verb==='view'&&reason==='own')return viewHome(reason,destination,Number(index||0));
 if(verb==='start'&&reason==='own'||verb==='tour'){
  const ok=verb==='tour'?beginRelocation(s,homeId(s),'tour'):beginRelocation(s,destination,reason);
  if(!ok)return housingMenu();
  keys.clear();close();save();draw(s);hud();return;
 }
 const j=s.relocation;
 if(!j)return;
 if(verb==='left'||verb==='right')moveOwner(s,j.target.x+(verb==='left'?-210:210),235);
 else if(housingChoice(s,verb))touchSound(verb==='seal'?'brush':'touch');
 save();hud();
}
function readyForBoxes(j){
 return !j||!['pack','tape','unpack'].includes(j.stage)||j.t>=1;
}
function relocationPanel(){
 const j=s.relocation,m=j.stage;
 const action=(id,label,style='')=>btn('estate-'+id,label,style);
 const cancel=j.reason==='privacy'?'':action('cancel','転居を見送る','link');
 const guide=row(action('left','← 左へ'),action('find','音の方へ','mint'),action('right','右へ →'));
 const quiet=label=>row('<button disabled>'+label+'</button>');
 if(!readyForBoxes(j))return quiet(m==='pack'?'箱を広げている…':m==='tape'?'テープを引いている…':'到着…');
 if(m==='pack'||m==='tape')return row(m==='pack'?action('pack','荷物を詰める','sun'):action('seal','テープで閉じる','sun'),cancel);
 if(m==='ready')return row(action('leave','新居へ出発','sun'),cancel);
 if(m==='unpack')return row(action('open','キャリーを開ける','sun'));
 if(m==='tour')return guide+row(action('home','居間に戻る'));
 if(m==='settled')return row(action('home','ここで暮らす','sun'));
 if(m==='search'||m==='explore')return guide;
 if(m==='lure'){
  const invite=id=>action(id,carrierTools[id]+(trial&&currentCheck?.id.startsWith('carrier-')?' '+carrierChance(s,id)+'%':''));
  return (j.other?row(invite('call'),invite('finger'))+row(invite('wait'),invite('snack')):
    row(invite('wand'),invite('food'))+row(invite('paste'),invite('silvervine')))+
   row(action('switch',j.other?'道具で誘う':'他の誘い方','mint'),action('force','強制捕獲'),j.reason==='privacy'?'':action('cancel','見送る','link'));
 }
 if(m==='hide')return row(action('find','音の方へ','mint'),cancel);
 if(m==='shy')return row(action('call','呼ぶ'),action('finger','指を出す'),action('wait','離れて待つ'))+
  row(j.treats?action('snack','おやつ ×'+j.treats):'<button disabled>おやつなし</button>',
   j.blanket?action('stroke','なでる','mint'):action('blanket','毛布を置く','mint'));
 if(['approach','bait','miss'].includes(m))return quiet(m==='miss'?'もう一度…':'様子を見る…');
 return quiet(m==='depart'?'移動中…':m==='carry'?'キャリーへ…':'ひと休み…');
}
function relocationCaption(v){
 const j=v.relocation,m=j.stage,t=j.t;
 const reply={call:'ぴくっ。名前に反応した。',wait:'そっと見守ろう。',finger:'すんすん。',snack:'カリ、カリ。',blanket:'いつもの匂いだ。',stroke:'ごろごろ……。'};
 if(m==='hide'&&v.clinic){
  const cue=clinicCarrierCue(v);
  if(cue==='door')return '病院へ行った日みたいに、扉の音で隠れた。';
  if(cue==='bag')return '見覚えのあるキャリー。さっと姿を隠した。';
  if(cue==='calm')return '前にも入ったキャリー。どこからか見ている。';
 }
 if(m==='ready')return '出発前。ご近所さんが手土産を持って、猫にお別れ。';
 if(m==='settled'&&j.reason==='transfer'&&v.budget?.companyHouse){
  const a=v.work?.career?.appointment;
  if(a?.day===v.day&&a.grade>a.from){
   const promotion=a.grade-a.from===2?'二階級特進':'特進';
   return '今日から'+workRanks[a.grade]+'。'+promotion+'！\n'+
    (a.start>v.work.service?'次の勤務から':'')+'日給 '+(gradePay(v.work,a.from))+' → '+(gradePay(v.work,a.grade))+'コイン';
  }
 }
 if(j.reply)return reply[j.reply];
 if(m==='lure'&&v.hearty&&t%8>5.8)return 'ごはんの袋が鳴ると、耳がぴん。';
 if(m==='lure'&&t%8>3.5)return ({playful:'手を動かすと、しっぽの先がぴくぴく。',patient:'こちらの声に、片耳を向けている。',sensitive:'距離をとると、少し顔を出した。'})[v.nature];
 if(m==='lure')return j.other?'どんな誘い方が好きだったかな？':'キャリーへ誘おう。何に反応するかな？';
 if(m==='approach')return j.attempt.id==='wait'?'そっと離れる。':'そっと近づく。';
 if(m==='miss')return '……ぷいっ。別の手を試そう。';
 if(m==='bait'){
  if(j.attempt.id==='force')return 'よいしょ。そっと抱き上げる。';
  if(t>.82)return j.attempt.won?'耳がぴくっ。身を乗り出した！':'ちらっ……。';
  return ({finger:'指先をそっと近づける。',call:v.name+'、おいで。',wait:'見ていないふり……。'})[j.attempt.id]||carrierTools[j.attempt.id]+'を見せてみる。';
 }
 return ({
  pack:'空箱を広げたら、先客がいる。',tape:'テープを引くと、前足がちょいっ。',hide:'キャリーを見て隠れた！　誘ってみよう。',
  carry:'そろり、そろり……。',ready:residences[j.to].name+'へ。到着時に '+residences[j.to].fee+'コイン。',depart:'ふたりで、新しい家へ。',unpack:'到着！　ここが新しいおうち。',
  search:reachedHidingSpot(v)?'どこに隠れたかな？　床をタップして探そう。':'するりと飛び出した！',shy:!j.blanket?'「毛布を置く」と、なでられます。':j.calm<35?'しっぽが少し見える。待っても大丈夫。':j.calm<70?'耳がぴくり。もう少し。':'顔を出した！',
  explore:'自分から歩き出した。そっと見守ろう。',settled:'もう大丈夫。いつもの足音が戻ってきた。',tour:'床をタップして移動。音のする方へ。',return:'おかえり。'
 })[m];
}
