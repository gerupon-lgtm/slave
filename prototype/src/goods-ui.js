function welcomeGift(){
 return '<label>お迎え祝い<select id="welcomeGift" aria-label="お迎えのお祝い">'+
  '<option value="">あとで選ぶ</option>'+bonusCatalog.welcome.choices.map(id=>'<option value="'+id+'">'+goodsCatalog[id][1]+'</option>').join('')+
  '</select></label><small>タワー（小）は自分で組み立てられます。<wbr>１つ無料。<wbr>あとから「住まい」でも選べます。</small>';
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
 // The door and the work desk have their own controls. Keep the gift for the room.
 if(s.guests?.bell||workDesk(s)||holidayMorning(s)||holidayActive(s)||typeof liveLetter!=='undefined'&&liveLetter){
  if(activeBonus){shownBonuses.get(s).delete(activeBonus.id);activeBonus=null}
  el.hidden=true;return;
 }
 if(!safe){el.hidden=true;return}
 if(!activeBonus&&!press&&!s.action&&!s.target&&s.life.phase==='rest'&&now>=until){
  const shown=shownBonuses.get(s)||new Set();
  const id=pendingBonuses(s).find(k=>!shown.has(k)&&!(k==='welcome'&&s.gameStart&&s.day===1));
  if(id){
   shown.add(id);shownBonuses.set(s,shown);
   activeBonus={id,home:s,until:now+12000};
   el.innerHTML='<div><b>'+bonusCatalog[id].name+'</b><small>１つ無料。あとから「住まい」で選べます。</small></div>'+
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
let shopTrade=0,shopSource=null,closetSort='kind',closetKey=0,closetHistory=false,closetBook=false;
const closetSorts={kind:'種類',recent:'最近使った順',old:'古い順'};
function goodsCard(id,text,act=''){
 const [,name,,details]=goodsCatalog[id];
 const body='<canvas width="78" height="98" id="sample-'+id+'" aria-hidden="true"></canvas><span><b>'+name+'</b>'+
  '<small>'+details+'</small><strong>'+text+'</strong></span>';
 return act?btn(act,body,'product'):'<div class="product">'+body+'</div>';
}
function closetStatus(v,r){
 if(r.ship&&r.ship!=='opened')return {road:parcelDay(v,r)+'日目に配達予定',bell:'配達員が玄関にいます',out:'置き配・ドアの外',in:'玄関の中・未開封'}[r.ship];
 if(r.state==='gone')return '下取り済み';
 if(r.state==='packed')return '未開封';
 if(r.state==='stored')return '押し入れ';
 return goodsUnopened(v,r)?'配送中':'設置中';
}
function shop(group='tower',grant=''){
 if(grant&&!pendingBonuses(s).includes(grant))return housingMenu();
 const resume=()=>{
  shopGroup=group;shopGrant=grant;shopItem='';shopTrade=0;shopSource=null;closetBook=false;closetHistory=false;
 };
 resume();
 const ids=grant?bonusCatalog[grant].choices:Object.keys(goodsCatalog).filter(id=>goodsSlot(id)===group);
 const c=goodsCloset(s);
 const list=ids.map(id=>{
  const use=grant||availableGrant(s,id),owned=goodsOwned(c,id);
  if(owned&&!use){
   const text=closetStatus(s,owned)+(owned.state==='stored'?'　無料で取り出す':owned.state==='packed'&&(!owned.ship||owned.ship==='in')?'　開封する':'　確認');
   return goodsCard(id,text,'goods-item-'+(c.items.indexOf(owned)+1));
  }
  const price=goodsCatalog[id][2],best=c.items.reduce((n,r)=>Math.max(n,goodsTradeValue(s,r,id)),0);
  return goodsCard(id,use?'お祝いで無料':price+' コイン'+(best?'　下取りで最大'+best+'引き':''),'goods-view-'+id);
 }).join('');
 const tabs=Object.entries(goodsGroups).map(([k,label])=>btn('goods-group-'+k,k==='tower'?'タワー':label,k===group?'mint':''));
 display('goods','<section class="estate stock">'+heading(grant?bonusCatalog[grant].name:'猫グッズ')+
  (grant?'<p>１つ無料。あとで開けたり、押し入れにしまったりできます。</p>':
   '<div class="ledger">ふだんの財布 <b>'+coinDisplay(wallet(s).coins)+' コイン</b></div>'+
   row(btn('goods-closet','押し入れ','mint'),btn('goods-history','グッズの思い出'))+bonusLinks()+row(...tabs))+
  list+'<small>部屋には種類ごとに１つ。前の品は押し入れへ。何度でも無料で入れ替えられます。</small>'+
  btn('estate-menu','住まいと家計へ','link')+btn('back',grant?'あとで選ぶ':'部屋に戻る')+'</section>',
  {resume,render:grant?null:()=>shop(group)});
 for(const id of ids)shopArt(id);
}
function purchaseOptions(v,cost,q,prefix){
 const pockets=ledgerInfo(v).pockets;
 if(!cost)return '';
 const rent=dwelling(v).rent;
 const pick=(id,amount,label)=>{
  const active=(q.pocket?.id||0)===id&&q.amount===amount;
  return btn(prefix+id+'-'+amount,(active?'✓ ':'')+label,active?'mint':'');
 };
 const choices=pockets.map(p=>{
  const enough=BigInt(p.coins)>=BigInt(cost);
  const partial=q.missing>0&&q.missing<cost&&BigInt(p.coins)>=BigInt(q.missing);
  return '<div><strong>'+esc(p.name)+'</strong>　'+coinDisplay(p.coins)+' コイン'+
   (partial?pick(p.id,q.missing,'不足分だけ　'+q.missing):'')+
   (enough?pick(p.id,cost,'全額　'+cost):partial?'':'<small>残高が足りません。</small>')+'</div>';
 }).join('');
 return '<div class="purchaseWallet"><small>次の家賃 '+rent+' を残すと、ふだんから使えるのは '+coinDisplay(unreserved(v))+' コインです。</small>'+
  (pockets.length?'<h3>支払い元を選ぶ</h3>'+pick(0,0,'ふだんの財布から')+choices:'')+
  (q.pocket?'<p>ふだんから '+(cost-q.amount)+'、'+esc(q.pocket.name)+'から '+q.amount+' コイン。</p>'+
   '<small>'+esc(q.pocket.name)+'の支払い後　'+coinDisplay(BigInt(q.pocket.coins)-BigInt(q.amount))+' コイン</small>':'')+
  (q.left>=0n&&q.left<BigInt(rent)?'<p class="stockWarn">ふだんの財布は '+q.left+' コインになります。次の家賃１日分を下回ります。</p>':'')+'</div>';
}
// The craft shelf is a shortcut to the same receipt or checkout. It never
// grants a kit or starts a second build, even when the item is in storage.
function openCraftTower({key,order}){
 if(s.intro)enterRoom(s);
 shopGroup='tower';shopGrant='';closetBook=false;closetHistory=false;
 if(order)return orderList(key);
 if(key)return closetItem(key);
 showProduct('small');
}
function showProduct(id,trade=0,source=null){
 if(!Object.hasOwn(goodsCatalog,id))return;
 const use=shopGrant||availableGrant(s,id),c=goodsCloset(s);
 if(!use&&goodsOwned(c,id)||use&&!bonusCatalog[use]?.choices.includes(id))return;
 const [slot,,cost]=goodsCatalog[id],old=c.items[trade-1];
 const off=goodsTradeValue(s,old,id);
 if(trade&&(use||!off))return;
 const paid=use?0:cost-off,q=purchaseQuote(s,paid,source);
 if(!q)return;
 shopItem=id;shopTrade=trade;shopSource=source;
 const left=q.left,reason=goodsReason(s,id,use,trade,'room',source);
 const others=use?[]:c.items.map((r,i)=>{
  const discount=goodsTradeValue(s,r,id);
  if(!discount)return '';
  const details=goodsCatalog[r.id][1]+'（'+closetStatus(s,r)+'）';
  return btn('goods-trade-'+(i+1),(trade===i+1?'✓ ':'')+details+'　−'+discount,trade===i+1?'mint':'');
 }).filter(Boolean);
 const keep=others.length?'<div class="tradeOptions"><h3>同じ種類の品をどうする？</h3>'+
  btn('goods-trade-0',(trade?'':'✓ ')+'手持ちの品を残す',trade?'':'mint')+others.join('')+
  (old?'<p>「'+goodsCatalog[old.id][1]+'」を手放します。思い出は手帳に残ります。</p>':
  '<small>下取りを選ぶと、実際に払った額の半分まで値引き。お釣りはありません。</small>')+'</div>':'';
 const price=use?'<p>'+bonusCatalog[use].name+'を使います。コインは減りません。</p>':
  '<div class="ledger"><span>支払い '+paid+' コイン'+(trade?'（'+cost+' − '+off+'）':'')+'</span>'+
  '<strong>ふだんの財布 '+coinDisplay(wallet(s).coins)+' → '+(left<0n?'あと'+(-left)+'コイン必要':coinDisplay(left)+' コイン')+'</strong></div>'+
  purchaseOptions(s,paid,q,'goods-fund-');
 const word=use?'無料で受け取る':'購入する';
 const ordered=!use&&s.gameStart&&!trial;
 const choices=left<0n?'':ordered?btn('goods-commit','注文する　'+(parcelDelay(s)?(1+parcelDelay(s))+'日後':'明日')+'配達','sun'):(reason?'<p>'+reason+'　今は保管できます。</p>':
  btn('goods-commit',use?'無料で受け取って設置':'購入して今すぐ置く','sun'))+
  row(btn('goods-shelve',word+'<small>開封して保管</small>'),btn('goods-pack',word+'<small>開封はあとで</small>'));
 const prev=goodsInRoom(c,slot);
 const reminder=ordered?'<p>配達予定　'+parcelDay(s)+'日目　シロネコ急便</p>':prev&&old!==prev?'<small>今すぐ置くと、前の「'+goodsCatalog[prev.id][1]+'」は'+
  (goodsUnopened(s,prev)?'未開封のまま':'')+'押し入れに残ります。</small>':'';
 display('goodsConfirm','<section class="estate stock">'+heading(use?'お祝いを選ぶ':'購入の確認')+
  goodsCard(id,use?'無料':cost+' コイン')+keep+price+reminder+
  (id==='small'?'<small>小さなタワーは初めて置くときに組み立てます。</small>':'')+
  choices+(menu==='jigCrafts'?btn('jig-crafts','つくるに戻る','link'):btn('goods-cancel','選び直す','link'))+'</section>',
  {keepPage:true,back:menu==='jigCrafts'?'jig-crafts':''});
 shopArt(id);
}
function goodsUse(r){
 return r.uses?.find(u=>u.cat===residentId(s));
}
function closetList(history=closetHistory,sort=closetSort){
 closetHistory=history;closetSort=sort;closetKey=0;
 const c=goodsCloset(s),groups=new Map();
 const sorted=c.items.map((r,i)=>({r,key:i+1})).filter(({r})=>history||r.state!=='gone');
 const kinds=Object.keys(goodsGroups);
 sorted.sort((a,b)=>sort==='kind'?kinds.indexOf(goodsSlot(a.r.id))-kinds.indexOf(goodsSlot(b.r.id))||a.key-b.key:
  sort==='recent'?(goodsUse(b.r)?.last[0]||0)-(goodsUse(a.r)?.last[0]||0)||b.key-a.key:a.key-b.key);
 for(const item of sorted){
  if(!groups.has(item.r.id))groups.set(item.r.id,[]);
  groups.get(item.r.id).push(item);
 }
 const rows=[...groups].map(([id,group])=>{
  const choices=group.map(({r,key},index)=>{
   const u=goodsUse(r);
   const signs=[closetStatus(s,r),r.lock?'保護中':'',c.box===key?'箱を設置中':''].filter(Boolean).join('　');
   const when=r.day?r.day+'日目に入手':'旧版から';
   return btn('goods-item-'+key,'<b>'+(index?goodsCatalog[id][1]+'　':'')+signs+'</b><small>'+when+(r.gift?'・お祝い':'')+(u?'　'+u.count+'回使用':'')+'</small>','stockItem');
  });
  // Even a long history of the same item must turn a page between receipts.
  return '<div class="stockGroup"><canvas width="78" height="98" id="sample-'+id+'" aria-hidden="true"></canvas><div>'+
   '<h3>'+goodsCatalog[id][1]+(group.length>1?'　'+group.length+'点':'')+'</h3>'+choices[0]+'</div></div>'+choices.slice(1).join('');
 }).join('');
 const bookView=closetBook;
 const sorts=Object.entries(closetSorts).map(([k,name])=>btn('goods-sort-'+k,name,k===sort?'mint':''));
 display('goodsStore','<section class="estate stock">'+heading(history?'グッズの思い出':'押し入れ')+
  '<small>'+(history?'手放した品も、使った日の記録は残ります。':'入れ替えと保管は無料。品を選んで開封・設置・保護できます。')+'</small>'+
  (!history&&c.box&&c.items[c.box-1].state==='gone'?
   (pendingDeliveries(s).length||['goods-box','inspection'].includes(s.life.phase)?'<small>猫が箱を出るまで待ってね。</small>':
    btn('goods-storebox','下取りに出した品の空き箱をしまう')):'')+
  (rows?row(...sorts)+rows:'<p>まだグッズがありません。</p>')+
  (closetBook?btn('goods-book','手帳へ戻る','mint'):row(btn('goods-shop','売り場へ'),btn('goods-'+(history?'closet':'history'),history?'押し入れ':'思い出')))+
  btn('back','閉じる','link')+'</section>',{
   back:bookView?'goods-book':'',
   render(){closetBook=bookView;closetList(history,sort)},
   resume(){closetBook=bookView;closetHistory=history;closetSort=sort;closetKey=0}
  });
 for(const id of groups.keys())shopArt(id);
}
function goodsMemory(r){
 const u=goodsUse(r);
 if(!u)return '<p>この子が使った記録はまだありません。</p>';
 const line=(title,[day,story])=>'<p><b>'+title+'　'+day+'日目</b><br>'+goodsStories[story][5]+'</p>';
 const photo=pasted(u.first[0]);
 return '<h3>'+esc(s.name)+'と過ごした日</h3>'+line('初めての記録',u.first)+
  (u.return?line('また使った日',u.return):'')+
  (u.count>1&&u.return?.[0]!==u.last[0]?line('最近の記録',u.last):'')+
  '<small>記録を始めてから '+u.count+' 回使用</small>'+
  (photo?'<p>初めて記録した日の「今日の一枚」</p>'+photoCard(photo):'');
}
function closetItem(key){
 const c=goodsCloset(s),r=c.items[key-1];
 if(!r||!Number.isSafeInteger(key)||r.state==='gone'&&!closetHistory)return;
 if(!closetHistory&&r.ship&&r.ship!=='opened'&&(r.ship!=='in'||workDesk(s)))return orderList(key);
 closetKey=key;
 const history=closetHistory,bookView=closetBook;
 const slot=goodsSlot(r.id),busy=goodsBusy(s,slot),current=goodsInRoom(c,slot);
 const when=r.day?r.day+'日目　'+(r.gift?(bonusCatalog[r.gift]?.name||'贈り物'):'支払い '+r.paid+' コイン'):'旧版から引き継ぎ　入手日・支払額不明';
 let buttons='';
 if(!closetHistory){
  const room=r.state==='room',tooSoon=!room&&pendingDeliveries(s).some(p=>p.id===r.id||p.previous===r.id&&p.elapsed<unpack.reveal);
  const status=busy||(tooSoon?'入れ替えが終わるまで待ってね。':'');
  buttons=(status?'<p>'+status+'</p>':room?btn('goods-store','押し入れにしまう','mint'):
   (current?'<p>今の「'+goodsCatalog[current.id][1]+'」は押し入れに残ります。</p>':'')+
   btn('goods-put',r.state==='packed'?'開けて今すぐ置く':'無料で取り出す','mint'))+
   (r.state==='packed'?btn('goods-open','開封して押し入れに残す'):'')+
   btn('goods-lock',r.lock?'保護を外す':'下取りしないよう保護する');
  if(r.day&&!r.kit&&!goodsUnopened(s,r)){
   buttons+='<h3>届いたときの空き箱</h3>';
   buttons+=pendingDeliveries(s).length||['goods-box','inspection'].includes(s.life.phase)?
    '<small>検品が終わり、猫が箱を出るまで待ってね。</small>':
    btn('goods-box',c.box===key?'空き箱をしまう':c.box?'この空き箱と入れ替える':'空き箱も置く');
  }
 }
 const liked=({playful:'toy',patient:'bed',sensitive:'tower'})[s.nature]===slot;
 const labels=[closetStatus(s,r),r.lock?'保護中':'',liked?'この子が好きな種類':''].filter(Boolean).join('　');
 display('goodsItem','<section class="estate stock">'+heading(closetHistory?'思い出を読む':'グッズを確認')+
  goodsCard(r.id,labels)+'<div class="ledger">'+when+'</div>'+buttons+
  goodsMemory(r)+btn('goods-list',closetHistory?'思い出の一覧へ':'押し入れへ')+
  (closetHistory?'':btn('goods-shop','売り場へ','link'))+'</section>',{
   keepPage:true,back:menu==='jigCrafts'?'jig-crafts':'',
   resume(){closetKey=key;closetHistory=history;closetBook=bookView}
  });
 shopArt(r.id);
}
function goodsCommit(change){
 if(blocked&&!trial)return false;
 const before=s;
 if(!financeCommit(change,'goodsError'))return false;
 const shown=shownBonuses.get(before);
 if(shown)shownBonuses.set(s,shown);
 panelOwner=s;
 return true;
}
function orderList(key=0){
 const orders=(s.closet?.items||[]).map((r,i)=>({r,key:i+1})).filter(x=>x.r.ship)
  .sort((a,b)=>Number(a.r.ship==='opened')-Number(b.r.ship==='opened')||b.key-a.key);
 const index=Math.max(0,orders.findIndex(x=>x.key===key)),entry=orders[index];
 const back=btn('back','スマホをしまう','link');
 if(!entry)return display('goodsStore',heading('注文したもの')+'<p>配達待ちや未開封の箱はありません。</p>'+back);
 const r=entry.r,desk=workDesk(s);
 const busy=goodsBusy(s,goodsSlot(r.id))||(pendingDeliveries(s).some(p=>p.id===r.id||p.previous===r.id&&p.elapsed<unpack.reveal)?'入れ替えが終わるまで待ってね。':'');
 let actions='';
 if(r.ship==='bell')actions=row(btn('goods-receive-'+entry.key,'受け取る','sun'),btn('goods-outside-'+entry.key,'置き配を頼む'));
 if(r.ship==='out')actions=desk?'<p>'+(s.work.desk.office?'帰宅時に自動で運び入れます。':'終業後にドアをあけてください。')+'</p>':btn('goods-door-'+entry.key,'ドアをあける','mint');
 if(r.ship==='in')actions=desk?'<p>終業後に箱を開けられます。</p>':
  (busy?'<p>'+busy+'</p>':btn('goods-unpack-'+entry.key,'箱を開けて置く','sun'))+
   btn('goods-stock-'+entry.key,'開けて押し入れへ');
 const page=orders.length<2?'':row(index?btn('goods-parcel-'+orders[index-1].key,'前の荷物'):'',
  index+1<orders.length?btn('goods-parcel-'+orders[index+1].key,'次の荷物'):'');
 display('goodsStore','<section class="estate stock">'+heading('注文したもの　'+(index+1)+' / '+orders.length)+
  goodsCard(r.id,(r.ship==='opened'?'開封済み　':'')+closetStatus(s,r))+'<p>'+r.day+'日目に注文　'+r.paid+' コイン</p>'+actions+page+
  (r.ship==='in'&&!desk?btn('back','あとで開ける','link'):back)+'</section>',
  {key:'orders',back:menu==='jigCrafts'?'jig-crafts':'',render:()=>orderList(entry.key)});
 shopArt(r.id);
}
function goodsAction(id){
 if((!fromTitle||trial)&&!s.intro&&s.scene==='room'&&!s.relocation&&!s.visit&&!s.chore&&!s.flow&&!s.quiz&&!s.thrill){
  if(id==='goods-orders')return orderList();
  if(id.startsWith('goods-parcel-')&&(!popup.open||menu==='goodsStore'))return orderList(Number(id.split('-')[2]));
  if(/^goods-(receive|outside|door)(-[1-9][0-9]*)?$/.test(id)){
   const [,method,index]=id.split('-');
   let message='';
   if(!goodsCommit(v=>!!(message=receiveOrder(v,method,Math.random,Number(index||0)))))return;
   if(popup.open)close();
   lastPanel='';flash(message,3.2);draw(s);hud();return;
  }
  if(menu==='goodsStore'&&/^goods-(unpack|stock)-[0-9]+$/.test(id)){
   const [,action,key]=id.split('-');
   if(!goodsCommit(v=>v.closet?.items[key-1]?.ship==='in'&&moveGoods(v,Number(key),action==='unpack'?'put':'open')))return;
   close();draw(s);hud();if(action==='stock')flash('押し入れにしまった。');return;
  }
 }
 if(popup.open&&id==='goods-history'&&menu==='book'){
  closetBook=true;
  return closetList(true);
 }
 if(popup.open&&['goodsStore','goodsItem'].includes(menu)){
  if(id==='goods-book'&&closetBook){
   const {byKind,filter,fromDay}=journalView;
   book(byKind,filter);journalView.fromDay=fromDay;return;
  }
  if(menu==='goodsStore'){
   if(id.startsWith('goods-sort-')&&Object.hasOwn(closetSorts,id.slice(11)))return closetList(closetHistory,id.slice(11));
   if(id.startsWith('goods-item-'))return closetItem(Number(id.slice(11)));
  }
  if(id==='goods-list')return closetList();
  if(closetBook)return;
 }
 if(!ownerRoom(s)||s.intro||s.relocation||s.quiz||s.thrill||fromTitle&&!trial)return;
 if(id==='bonus-later'||id==='bonus-open'){
  if(popup.open||activeBonus?.home!==s)return;
  const gift=activeBonus.id;activeBonus=null;$('bonusToast').hidden=true;
  if(id==='bonus-open')return shop('tower',gift);
  flash('「住まい」からいつでも受け取れます。',3);return;
 }
 if(!popup.open)return;
 if(menu==='phone'&&id==='goods-closet'){closetBook=false;return closetList(false)}
 if(id==='goods-shop'&&['estate','goodsStore','goodsItem'].includes(menu))return shop(menu==='estate'?'tower':shopGroup);
 if(id.startsWith('bonus-pick-')&&['estate','goods'].includes(menu))return shop('tower',id.slice(11));
 if(['goods','goodsStore'].includes(menu)){
  if(id==='goods-closet'||id==='goods-history')return closetList(id==='goods-history');
  if(id==='goods-storebox'&&menu==='goodsStore'&&!closetHistory&&s.closet?.box){
   if(goodsCommit(v=>moveGoods(v,v.closet.box,'box')))closetList();
   return;
  }
  if(id.startsWith('goods-group-')&&Object.hasOwn(goodsGroups,id.slice(12)))return shop(id.slice(12));
  if(id.startsWith('goods-view-'))return showProduct(id.slice(11));
  if(id.startsWith('goods-item-')){closetHistory=false;return closetItem(Number(id.slice(11)))}
 }
 if(menu==='goodsItem'&&!closetHistory&&['goods-lock','goods-store','goods-open','goods-put','goods-box'].includes(id)){
  if(!goodsCommit(v=>moveGoods(v,closetKey,id.slice(6))))return;
  if(id==='goods-put'||id==='goods-box'){close();draw(s);hud();return}
  return closetItem(closetKey);
 }
 if(menu!=='goodsConfirm')return;
 if(id==='goods-cancel')return shop(shopGroup,shopGrant);
 if(id.startsWith('goods-trade-'))return showProduct(shopItem,Number(id.slice(12)));
 if(id.startsWith('goods-fund-')){
  const [, ,key,amount]=id.split('-');
  return showProduct(shopItem,shopTrade,key==='0'?null:{id:Number(key),amount:Number(amount)});
 }
 if(!['goods-commit','goods-shelve','goods-pack'].includes(id)||!shopItem)return;
 const item=shopItem,grant=shopGrant||availableGrant(s,item);
 const ordered=!grant&&s.gameStart&&!trial;
 const where=ordered||id==='goods-pack'?'packed':id==='goods-shelve'?'stored':'room';
 if(!goodsCommit(v=>{
  if(!installGoods(v,item,grant,Math.random,shopTrade,where,shopSource,!!ordered))return false;
  if(item==='small'&&where==='room')v.deliveries.at(-1).assemble=true;
  return true;
 }))return;
 unlockSongs(grant?'goods-gift':'goods-shop');
 const pocket=ordered&&shopSource&&ledgerInfo(s).pockets.find(p=>p.id===shopSource.id);
 shopItem='';shopTrade=0;shopSource=null;
 if(ordered){
  const receipt=s.closet.items.at(-1);
  display('goodsStore','<section class="estate stock">'+heading('注文しました')+
   goodsCard(item,'シロネコ急便　'+parcelDay(s)+'日目に配達予定')+
   '<div class="ledger">支払い '+receipt.paid+' コイン<br>ふだんの財布 '+coinDisplay(wallet(s).coins)+' コイン'+
    (pocket?'<br>'+esc(pocket.name)+' '+coinDisplay(pocket.coins)+' コイン':'')+'</div>'+
   btn('back','スマホをしまう','mint')+btn('goods-orders','注文したものを見る','link')+'</section>');
  return shopArt(item);
 }
 if(where!=='room')return closetList(false);
 close();
 // The first box can only open once the cat and owner are both free.
 if(grant&&(workDesk(s)||!parcelReadyToOpen(s)||activeParcel(s)?.id!==item)){
  const when=workDesk(s)?(s.work.desk.office?'帰ったら':'仕事が終わったら'):
   !['empty','done'].includes(s.meal)?'ごはんのあとで':'落ち着いたら';
  const label=item==='small'?'タワー':goodsCatalog[item][1];
  flash(label+'が届いた。\n'+when+'開けよう。',3);
 }
 draw(s);hud();
}
function deliveryCaption(v,msg){
 if(!v.guests?.bell&&hasPackage(v,'bell'))return 'シロネコ急便「お届けものです！」';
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
