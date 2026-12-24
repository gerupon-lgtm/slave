function welcomeGift(){
 return '<label>お迎え祝い<select id="welcomeGift" aria-label="お迎えのお祝い">'+
  '<option value="">あとで選ぶ</option>'+bonusCatalog.welcome.choices.map(id=>'<option value="'+id+'">'+goodsCatalog[id][1]+'</option>').join('')+
  '</select></label><small>タワー（小）は自分で組み立てられます。１つ無料。あとから「住まい」でも選べます。</small>';
}
// Presentation state is deliberately separate from the receipts in the save.
// Dismissal silences a grant for this launch only. The inbox remains available.
const shownBonuses=new WeakMap();
let activeBonus=null;
function bonusToast(now){
 const el=$('bonusToast');
 if(!el)return;
 const safe=started&&!trial&&!fromTitle&&!popup.open&&!blocked&&!s.intro&&ownerRoom(s)&&!s.quiz&&!s.relocation&&
  !s.thrill&&!s.chore&&!s.house.flehmen&&!readingResume(s)&&!s.diary.discovery&&!s.diary.stamp&&!dojoOffer(s)&&!recording;
 if(activeBonus&&(activeBonus.home!==s||now>=activeBonus.until||!pendingBonuses(s).includes(activeBonus.id)))activeBonus=null;
 if(!safe){el.hidden=true;return}
 if(!activeBonus&&!press&&!s.action&&!s.target&&s.life.phase==='rest'&&now>=until){
  const shown=shownBonuses.get(s)||new Set();
  const id=pendingBonuses(s).find(k=>!shown.has(k));
  if(id){
   shown.add(id);shownBonuses.set(s,shown);
   activeBonus={id,home:s,until:now+12000};
   el.innerHTML='<div><b>'+bonusCatalog[id].name+'</b><small>無料で１つ選べます</small></div>'+
    btn('bonus-open','選んで置く','sun')+btn('bonus-later','あとで');
  }
 }
 el.hidden=!activeBonus;
}
function bonusLinks(){
 return pendingBonuses(s).map(id=>btn('bonus-pick-'+id,bonusCatalog[id].name+'　無料で選ぶ','sun')).join('');
}
let shopGroup='tower',shopGrant='',shopItem='';
function shopArt(id){
 const old=g;
 try{
  g=$('sample-'+id).getContext('2d');g.imageSmoothingEnabled=false;
  if(goodsCatalog[id][0]==='tower'){
   g.translate(39,90);g.scale(.76,.76);g.translate(0,-147);goodsTower(id,0,147);
  }else if(goodsCatalog[id][0]==='bed')goodsBed(id,39,65);
  else{
   g.translate(40,52);g.scale(1.55,1.55);g.translate(-204,-195);
   goodsToy({goods:{toy:id},life:{phase:'rest',time:0}});
  }
 }finally{g=old}
}
function shop(group='tower',grant=''){
 if(grant&&!pendingBonuses(s).includes(grant))return housingMenu();
 shopGroup=group;shopGrant=grant;shopItem='';
 const ids=grant?bonusCatalog[grant].choices:Object.keys(goodsCatalog).filter(id=>goodsCatalog[id][0]===group);
 const list=ids.map(id=>{
  const use=grant||availableGrant(s,id);
  const [slot,name,cost,details]=goodsCatalog[id],why=goodsReason(s,id,use);
  return '<button class="product" data-act="goods-view-'+id+'"'+(why?' disabled':'')+'>'+
   '<canvas width="78" height="98" id="sample-'+id+'" aria-hidden="true"></canvas><span><b>'+name+'</b><small>'+details+'</small>'+
   '<strong>'+(why||((use?'お祝いで無料':cost+' コイン')+(s.goods?.[slot]?'　入れ替え':'　設置')))+'</strong></span></button>';
 }).join('');
 const tabs=Object.entries(goodsGroups).map(([k,label])=>btn('goods-group-'+k,k==='tower'?'タワー':label,k===group?'mint':''));
 display('goods','<section class="estate">'+heading(grant?bonusCatalog[grant].name:'猫グッズ')+
  (grant?'<p>１つ選んで部屋に置こう。選ばなかった品もあとで購入できます。</p>':
   '<div class="ledger">手持ち <b>'+wallet(s).coins+' コイン</b></div>'+bonusLinks()+row(...tabs))+
  list+'<small>各種類１つまで。入れ替え前の品は手放します。引っ越し先にも持っていけます。</small>'+
  btn('estate-menu','住まいと家計へ','link')+btn('back',grant?'あとで選ぶ':'部屋に戻る')+'</section>');
 for(const id of ids)shopArt(id);
}
function showProduct(id){
 const use=shopGrant||availableGrant(s,id);
 if(goodsReason(s,id,use))return;
 shopItem=id;
 const [slot,name,cost,details]=goodsCatalog[id],old=s.goods?.[slot];
 display('goodsConfirm','<section class="estate">'+heading(old?'グッズを入れ替える？':'部屋に置く？')+
  '<div class="product"><canvas width="78" height="98" id="sample-'+id+'" aria-hidden="true"></canvas><span><b>'+name+'</b><small>'+details+'</small></span></div>'+
  (old?'<p>今の「'+goodsCatalog[old][1]+'」を手放します。もう一度使うには再購入が必要です。</p>':'')+
  (use?'<p>'+bonusCatalog[use].name+'を使います。コインは減りません。</p>':
   '<p>'+cost+' コインで購入</p><div class="ledger">残高 <strong>'+wallet(s).coins+' → '+(wallet(s).coins-cost)+' コイン</strong></div>')+
  (id==='small'?'<p>届いたら組み立てます。設置中は作り直せません。</p>':'')+
  btn('goods-commit',use?'無料で受け取って設置':old?'購入して入れ替える':'購入して設置','sun')+
  btn('goods-cancel','選び直す')+'</section>');
 shopArt(id);
}
function goodsAction(id){
 if(!ownerRoom(s)||s.intro||s.relocation||s.quiz||s.thrill||fromTitle&&!trial)return;
 if(id==='bonus-later'||id==='bonus-open'){
  if(popup.open||activeBonus?.home!==s)return;
  const gift=activeBonus.id;activeBonus=null;$('bonusToast').hidden=true;
  if(id==='bonus-open')return shop('tower',gift);
  flash('「住まい」からいつでも受け取れます。',3);return;
 }
 if(!popup.open)return;
 if(id==='goods-shop'&&menu==='estate')return shop();
 if(id.startsWith('bonus-pick-')&&['estate','goods'].includes(menu))return shop('tower',id.slice(11));
 if(menu==='goods'){
  if(id.startsWith('goods-group-')&&Object.hasOwn(goodsGroups,id.slice(12)))return shop(id.slice(12));
  if(id.startsWith('goods-view-'))return showProduct(id.slice(11));
 }
 if(menu!=='goodsConfirm')return;
 if(id==='goods-cancel')return shop(shopGroup,shopGrant);
 if(id!=='goods-commit'||!shopItem||blocked&&!trial)return;
 const item=shopItem,grant=shopGrant||availableGrant(s,item);
 const next={...s,log:s.log.slice()};
 if(!installGoods(next,item,grant))return shop(shopGroup,grant);
 if(item==='small')next.deliveries.at(-1).assemble=true;
 const prior=s;s=next;
 if(!trial&&!save(true)){
  s=prior;
  return display('goodsError',heading('保存を確認できませんでした')+'<p>'+esc(problem)+'。記録を読み直して残高と設置状況をご確認ください。</p>'+btn('back','戻る'));
 }
 unlockSongs(grant?'goods-gift':'goods-shop');
 const shown=shownBonuses.get(prior);if(shown)shownBonuses.set(s,shown);
 // This is still the same room after the transactional save. Let close()
 // apply the normal guard to its newly exposed controls.
 panelOwner=s;
 shopItem='';close();draw(s);hud();
}
function deliveryCaption(v,msg){
 const p=activeParcel(v);
 if(!p?.elapsed||p.elapsed>=unpack.ready)return msg;
 if(p.watch>=unboxTime.placed&&goodsCatalog[p.id][0]==='tower')return '下僕がタワーを組み立てている。';
 if(p.watch>=unboxTime.lift&&p.watch<unboxTime.placed)return goodsCatalog[p.id][1]+'を取り出した。';
 if(p.watch>=unboxTime.peek&&p.watch<unboxTime.lift)return '箱の中まで、のぞきこんでいる。';
 if(p.watch>=unboxTime.arrive&&p.watch<unboxTime.peek)return '開けるところを、じーっ。';
 if(p.elapsed<unpack.open)return '段ボールが届いた！';
 if(p.elapsed<unpack.reveal)return 'ぱかっ。';
 return goodsCatalog[p.id][1]+'を置いた。';
}
