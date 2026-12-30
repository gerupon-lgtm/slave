// Household belongings and grants live on the save, not on a cat or a room.
const goodsGroups={tower:'キャットタワー',bed:'寝床',toy:'おもちゃ'};
const goodsCatalog={
 small:['tower','キャットタワー（小）',6,'ひと跳びで登れる低い台'],
 medium:['tower','キャットタワー（中）',12,'台を渡って、ひと休み'],
 large:['tower','キャットタワー（大）',18,'高いところから見張り番'],
 pole:['tower','天井突っ張り型タワー',24,'柱をよじ登っててっぺんへ'],
 mat:['bed','ねこ座布団',4,'ふみふみして、丸くなる'],
 basket:['bed','猫ベッド',8,'ふかふかの縁にあごをのせる'],
 dome:['bed','ドーム型ベッド',12,'もぐって、ひょっこり'],
 mouse:['toy','ねずみのおもちゃ',3,'追いかけたり、くわえたり'],
 motor:['toy','電動ねずみ',7,'急に向きを変えるねずみ'],
 auto:['toy','自動おもちゃ',11,'くるくる回る羽根を狙う']
};
// Stable IDs are receipts. New choice grants join the same inbox and toast queue.
const bonusCatalog={
 welcome:{name:'お迎えのお祝い',choices:['small','mat','mouse']}
};
function pendingBonuses(v){
 return Object.keys(bonusCatalog).filter(id=>!v.claimedBonuses?.includes(id)&&(bonusCatalog[id].eligible?.(v)??true));
}
function availableGrant(v,item){
 return pendingBonuses(v).find(k=>bonusCatalog[k].choices.includes(item))||'';
}
// Older saves have a single pending delivery. Keep it until its story finishes.
function pendingDeliveries(v){
 return v.deliveries??(v.delivery?[v.delivery]:[]);
}
// The receipt is committed immediately. Only the first parcel can open on screen.
const unpack={open:.64,reveal:1.38,placed:1.86,ready:2.6};
function activeParcel(v){
 const p=pendingDeliveries(v)[0];
 return p?.elapsed!==undefined&&(!v.life.cartonLeft||p.elapsed>0)?p:null;
}
// Keep the original parcel clock for older saves. New deliveries wait for
// the cat to reach the carton before the flaps open.
const unboxTime={arrive:2.2,open:3.55,peek:4.55,lift:6.45,placed:7.35,done:8.1};
function parcelClock(t){
 const a=unboxTime;
 if(t<.5)return t;
 if(t<a.open)return .5+(unpack.open-.5)*smooth(t,.5,a.open);
 if(t<a.lift)return unpack.open+(unpack.reveal-unpack.open)*.99*smooth(t,a.open,a.peek);
 if(t<a.placed)return unpack.reveal+(unpack.placed-unpack.reveal)*smooth(t,a.lift,a.placed);
 return unpack.placed+(unpack.ready-unpack.placed)*smooth(t,a.placed,a.done);
}
function watchingParcel(v){
 const p=activeParcel(v);
 return v.life.phase==='rest'&&p?.watch>0&&p.watch<unboxTime.done?p:null;
}
// The owner's feet, fingers and load use the same release point.
const cartonStand={x:151,y:184};
const parcelDoor={x:302,y:122};
function parcelRoute(v,t){
 if(activeParcel(v)?.ship&&t<unboxTime.arrive){
  const u=smooth(t,.52,unboxTime.arrive);
  return {x:parcelDoor.x+(cartonStand.x-parcelDoor.x)*u,y:parcelDoor.y+(cartonStand.y-parcelDoor.y)*u,carry:0,leave:0};
 }
 const dest=inspectionSpot(v),a=unboxTime;
 const carry=smooth(t,a.lift+.2,a.placed-.15),leave=smooth(t,a.placed+.09,a.done);
 const goal={x:dest.x-26,y:dest.y+9};
 const x=cartonStand.x+(goal.x-cartonStand.x)*carry;
 const y=cartonStand.y+(goal.y-cartonStand.y)*carry;
 return {x:x+(93-x)*leave,y:y+(218-y)*leave,carry,leave};
}
function parcelReadyToOpen(v){
 return v.life.phase==='rest'&&!v.house.reply&&!v.house.dodge&&!v.intro&&['empty','done'].includes(v.meal)&&
  !v.target&&!v.action&&!v.holding;
}
function advanceParcel(v,dt){
 const p=activeParcel(v);
 if(!p||p.elapsed>=unpack.ready||v.chore||v.quiz||v.relocation)return;
 if(p.watch===undefined){p.elapsed=Math.min(unpack.ready,p.elapsed+dt);return}
 if(!parcelReadyToOpen(v))return;
 const a=unboxTime,c=v.cat;
 const next=Math.min(p.assemble?a.placed:a.done,p.watch+dt*(p.watch>=a.lift?.52:1));
 const goal=parcelRoute(v,next);
 if(!walk(v.p,goal,165,dt)&&(p.watch>=a.arrive||p.ship&&next>=.5))return;
 if(next>0)delete v.house.seated;
 if(next>=(p.ship?a.arrive:0))delete v.life.openCarton;
 p.watch=next;
 if(p.watch>.22){
  const near=smooth(p.watch,a.peek,a.peek+.62)-smooth(p.watch,a.lift-.38,a.lift+.18);
  // Walk behind the carton before turning towards its opening.
  const behind=p.watch<=a.arrive&&c.x<190&&c.y<170;
  const stepBack=goodsCatalog[p.id][0]==='toy'?50*smooth(p.watch,a.lift,a.lift+.47):0;
  const x=behind?191:207+stepBack-near*(49-20*lifeSize(v));
  const y=behind?155:205-10*near;
  if(Math.abs(c.x-x)>1)v.life.right=c.x<x;
  if(!walk(c,{x,y},143,dt)||behind){
   if(p.watch<a.open)p.watch=Math.min(p.watch,a.arrive);
  }
  else v.life.right=false;
 }
 p.elapsed=parcelClock(p.watch);
 if(p.assemble&&p.watch>=a.placed){
  towerStart(v);delete p.assemble;
 }
 if(p.watch===a.done)v.life.pause=0;
}
function displayedGoods(v){
 const items={...v.goods};
 for(const p of pendingDeliveries(v)){
  if(p.elapsed<unpack.reveal)items[goodsCatalog[p.id][0]]=p.previous;
 }
 return items;
}
function validGoods(v){
 const {goods,claimedBonuses:claimed,delivery}=v;
 if(claimed!==undefined&&(!Array.isArray(claimed)||new Set(claimed).size!==claimed.length||
    !claimed.every(k=>typeof k==='string'&&/^[a-z][a-z0-9-]{0,47}$/.test(k))))return false;
 if(goods!==undefined&&(!goods||typeof goods!=='object'||Array.isArray(goods)||
    !Object.entries(goods).every(([slot,id])=>typeof id==='string'&&Object.hasOwn(goodsCatalog,id)&&goodsCatalog[id][0]===slot)))return false;
 if(v.deliveries!==undefined&&(!Array.isArray(v.deliveries)||delivery!==undefined))return false;
 if(delivery!==undefined&&!delivery)return false;
 const queue=pendingDeliveries(v),installed=Object.values(goods||{});
 if(queue.length>installed.length||!queue.every(p=>p&&typeof p.box==='boolean'&&installed.includes(p.id)&&
    (p.elapsed===undefined||Number.isFinite(p.elapsed)&&p.elapsed>=0&&p.elapsed<=unpack.ready&&typeof p.gift==='boolean')&&
    (p.ship===undefined||p.ship===true)&&
    (p.previous===undefined||typeof p.previous==='string'&&Object.hasOwn(goodsCatalog,p.previous)&&goodsCatalog[p.previous][0]===goodsCatalog[p.id][0])&&
    (p.watch===undefined||Number.isFinite(p.watch)&&p.watch>=0&&p.watch<=unboxTime.done&&p.elapsed===parcelClock(p.watch))&&
    (p.verdict===undefined||inspectionResults.includes(p.verdict))&&
    (p.assemble===undefined||p.assemble===true&&p.id==='small'&&p.watch<unboxTime.placed)&&
    (p.checked===undefined||p.checked===true)&&
    (p.story===undefined||typeof p.story==='string'&&(p.box?p.story==='goods-box':goodsEvents[p.story]?.item===p.id)))||
    new Set(queue.map(p=>p.id)).size!==queue.length)return false;
 if(v.closet!==undefined&&!validCloset(v))return false;
 const left=v.life?.cartonLeft;
 if(left!==undefined&&(!Number.isFinite(left)||left<0||left>cartonLinger))return false;
 const event=goodsEvents[v.life?.phase];
 return !event||(event.item?goods?.[event.slot]===event.item:Object.keys(goods||{}).length>0||v.life.phase==='goods-box'&&!!v.closet?.box);
}
// Each receipt keeps its position for life, including after a trade. References
// are one-based so 0 always means "keep everything". Merely looking at an old
// save never changes it. It has no individual payment ledger, even for a parcel.
function goodsCloset(v){
 return v.closet??{items:Object.values(v.goods||{}).map(id=>({id,day:null,paid:null,state:'room'}))};
}
const goodsSlot=id=>goodsCatalog[id][0];
function goodsInRoom(c,slot){
 return c.items.find(r=>r.state==='room'&&goodsSlot(r.id)===slot);
}
function goodsOwned(c,id){
 return c.items.find(r=>r.id===id&&r.state==='room')||c.items.find(r=>r.id===id&&r.state!=='gone');
}
function goodsParcel(v,r){
 return r.state==='room'&&pendingDeliveries(v).find(p=>p.id===r.id);
}
function goodsUnopened(v,r){
 const p=goodsParcel(v,r);
 return r.state==='packed'||!!p&&(p.assemble||p.elapsed<unpack.reveal);
}
function goodsBusy(v,slot){
 const phase=v.life.phase;
 if(phase==='inspection'&&goodsCatalog[activeParcel(v)?.id]?.[0]===slot)return '検品が終わるまで待ってね。';
 if(goodsEvents[phase]?.item&&goodsEvents[phase].slot===slot||
    phase==='goods-box'&&goodsCatalog[pendingDeliveries(v)[0]?.id]?.[0]===slot||
    slot==='tower'&&v.jigsaw?.picture==='tower')return '猫が遊び終わるまで待ってね。';
 return '';
}
function goodsDiscount(old,id){
 return Math.min(goodsCatalog[id][2],Math.floor(old.paid/2));
}
function goodsTradeValue(v,r,id){
 if(!r||!Object.hasOwn(goodsCatalog,id)||r.id===id||goodsSlot(r.id)!==goodsSlot(id)||
    !r.paid||r.lock||r.state==='gone'||goodsUnopened(v,r)||goodsParcel(v,r)||
    r.state==='room'&&goodsBusy(v,goodsSlot(r.id))||
    r.state==='stored'&&displayedGoods(v)[goodsSlot(id)]===r.id)return 0;
 return goodsDiscount(r,id);
}
function validCloset(v){
 const c=v.closet,object=(x,fields)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>fields.includes(k));
 const positive=n=>Number.isSafeInteger(n)&&n>0;
 const day=n=>positive(n)&&n<=v.day;
 if(!object(c,['items','box'])||!Array.isArray(c.items)||!c.items.length)return false;
 const room=new Set(),paid=new Set(),gifts=new Set(),traded=new Set();
 for(const [i,r] of c.items.entries()){
  if(!object(r,['id','day','paid','gift','via','state','lock','reaction','uses','again','kit','ship','delay'])||
     typeof r.id!=='string'||!Object.hasOwn(goodsCatalog,r.id)||
     !['room','stored','packed','gone'].includes(r.state)||
     r.delay!==undefined&&(!r.ship||![1,2].includes(r.delay))||
     r.ship!==undefined&&(!r.day||r.gift!==undefined||!['road','bell','out','in','opened'].includes(r.ship)||
       r.ship!=='road'&&parcelDay(v,r)>v.day||r.ship!=='opened'&&r.state!=='packed')||
     r.lock!==undefined&&(r.lock!==true||r.state==='gone')||
     (r.state==='packed'?typeof r.reaction!=='boolean':r.reaction!==undefined)||
     r.kit!==undefined&&(r.kit!==true||r.id!=='small'||r.state!=='stored'&&r.state!=='gone'))return false;
  const slot=goodsSlot(r.id);
  if(r.state==='room'){
   if(room.has(slot)||v.goods?.[slot]!==r.id)return false;
   room.add(slot);
  }
  if(r.day===null){
   if(r.paid!==null||r.gift!==undefined||r.via!==undefined||r.state==='gone')return false;
  }else if(!day(r.day))return false;
  else if(r.gift!==undefined){
   if(r.paid!==0||r.via!==undefined||r.state==='gone'||typeof r.gift!=='string'||
      !v.claimedBonuses?.includes(r.gift)||gifts.has(r.gift)||
      Object.hasOwn(bonusCatalog,r.gift)&&!bonusCatalog[r.gift].choices.includes(r.id))return false;
   gifts.add(r.gift);
  }else{
   let price=goodsCatalog[r.id][2];
   if(r.via!==undefined){
    if(!positive(r.via)||r.via>i||traded.has(r.via))return false;
    const old=c.items[r.via-1];
    if(old.state!=='gone'||old.id===r.id||old.day>r.day||goodsSlot(old.id)!==slot||!goodsDiscount(old,r.id))return false;
    traded.add(r.via);price-=goodsDiscount(old,r.id);
   }
   if(r.paid!==price)return false;
  }
  if(!r.gift&&r.state!=='gone'){
   if(paid.has(r.id))return false;
   paid.add(r.id);
  }
  if(r.again!==undefined&&(r.again!==true||r.state!=='room'||!r.uses))return false;
  if(r.uses!==undefined){
   if(!Array.isArray(r.uses)||!r.uses.length||r.state==='packed'||r.kit)return false;
   const cats=new Set();
   const seen=a=>Array.isArray(a)&&a.length===2&&day(a[0])&&a[0]>=r.day&&
    typeof a[1]==='string'&&goodsEvents[a[1]]?.item===r.id;
   for(const u of r.uses){
    if(!object(u,['cat','count','first','last','return'])||!positive(u.cat)||cats.has(u.cat)||!positive(u.count)||
       !seen(u.first)||!seen(u.last)||u.first[0]>u.last[0]||
       u.count===1&&(u.first[0]!==u.last[0]||u.first[1]!==u.last[1])||
       u.return!==undefined&&(u.count<2||!seen(u.return)||u.return[0]<u.first[0]||u.return[0]>u.last[0]))return false;
    cats.add(u.cat);
   }
  }
 }
 if(room.size!==Object.keys(v.goods||{}).length||c.items.some((r,i)=>r.state==='gone'&&!traded.has(i+1)))return false;
 if(c.box!==undefined){
  if(!positive(c.box)||c.box>c.items.length)return false;
  const r=c.items[c.box-1];
  if(!r.day||r.kit||goodsUnopened(v,r))return false;
 }
 return true;
}
// Only the current parcel in each slot participates in the animation. An
// unopened displaced parcel remains individually claimable in the cupboard.
function storeGoods(v,r){
 const parcel=goodsParcel(v,r),packed=goodsUnopened(v,r);
 if(packed)r.reaction=parcel.box;
 r.state=packed?'packed':'stored';
 delete r.again;
 if(parcel){
  v.deliveries=pendingDeliveries(v).filter(p=>p!==parcel);
  delete v.delivery;
  if(!v.deliveries.length)delete v.deliveries;
 }
 delete v.goods[goodsSlot(r.id)];
}
function placeGoods(v,c,r,assemble=false){
 const {id}=r,slot=goodsSlot(id),old=goodsInRoom(c,slot),previous=displayedGoods(v)[slot];
 if(old)storeGoods(v,old);
 v.goods={...v.goods,[slot]:id};
 if(r.state==='packed'||r.kit){
  const p={id,elapsed:0,watch:0,gift:!!r.gift,box:r.reaction??false};
  if(r.ship==='in')p.ship=true;
  if(previous)p.previous=previous;
  if(id==='small'&&(assemble||r.kit))p.assemble=true;
  v.deliveries=[...pendingDeliveries(v),p];
  delete v.delivery;delete r.reaction;delete r.kit;
  if(v.life.phase==='rest')v.life.pause=Math.min(v.life.pause,v.life.time+unpack.ready);
 }
 r.state='room';
 if(r.uses)r.again=true;
}
function moveGoods(v,key,action){
 const c=goodsCloset(v),r=c.items[key-1];
 if(!Number.isSafeInteger(key)||!r)return false;
 if(r.ship&&r.ship!=='opened'&&(r.ship!=='in'||workDesk(v)))return false;
 if(action==='box'){
  if(!r.day||r.kit||r.state==='gone'&&c.box!==key||goodsUnopened(v,r)||
     ['goods-box','inspection'].includes(v.life.phase)||pendingDeliveries(v).length)return false;
  // A deliberately placed shipping carton can still trigger the original
  // nest, walk-past and paw games. Never create an unsolicited cushion.
  const h=v.house;
  if(h?.goodsBox&&(boxPhases.includes(v.life.phase)||v.life.phase==='boxMole'||v.match))return false;
  if(r.ship&&h?.box!=='none'&&!h?.goodsBox)return false;
  if(h?.goodsBox){delete h.goodsBox;h.box='none';h.boxPlan=''}
  delete v.life.openCarton;
  if(c.box===key)delete c.box;
  else{
   c.box=key;v.goods??={};
   if(r.ship){
    h.goodsBox=true;h.box='placed';
    h.boxPlan=Math.random()<(v.nature==='sensitive'?.5:.76)?'nest':'ignore';
    delete v.life.cartonLeft;
    note(v,diaryLines.room.put);complete(v,'box');
   }
  }
 }else if(r.state==='gone')return false;
 else if(action==='lock'){
  if(r.lock)delete r.lock;else r.lock=true;
 }else if(action==='open'&&r.state==='packed'){
  r.state='stored';delete r.reaction;
  if(r.id==='small')r.kit=true;
 }else if(action==='put'&&r.state!=='room'){
  const slot=goodsSlot(r.id);
  if(goodsBusy(v,slot)||pendingDeliveries(v).some(p=>p.id===r.id||p.previous===r.id&&p.elapsed<unpack.reveal))return false;
  placeGoods(v,c,r,true);
 }else if(action==='store'&&r.state==='room'){
  if(goodsBusy(v,goodsSlot(r.id)))return false;
  storeGoods(v,r);
 }else return false;
 v.closet=c;
 if(r.ship==='in'&&(action==='put'||action==='open')){
  r.ship='opened';
  parcelNotice(v);
 }
 return true;
}
// A payment source is an explicit choice for this quote only. The transfer
// and the purchase share one draft, one date and one financeCommit.
function purchaseQuote(v,cost,source=null){
 if(!Number.isSafeInteger(cost)||cost<0)return null;
 const cash=BigInt(wallet(v).coins),price=BigInt(cost);
 const missing=cash<price?Number(price-cash):0;
 if(source===null)return {left:cash-price,missing,pocket:null,amount:0};
 const pocket=ledgerInfo(v).pockets.find(p=>p.id===source.id);
 if(!pocket||!source.amount||![missing,cost].includes(source.amount)||BigInt(pocket.coins)<BigInt(source.amount))return null;
 return {left:cash-price+BigInt(source.amount),missing,pocket,amount:source.amount};
}
function payPurchase(v,cost,label,source=null,kind='buy'){
 const q=purchaseQuote(v,cost,source);
 if(!q||q.left<0n||!['buy','repair'].includes(kind))return false;
 const date=v.gameStart?gameDate(v):financeDate();
 if(q.pocket&&!transferCoins(v,q.pocket.id,q.amount,false,date))return false;
 return payCoins(v,cost,label,kind,date);
}
function goodsReason(v,id,grant='',trade=0,where='room',source=null){
 if(typeof id!=='string'||!Object.hasOwn(goodsCatalog,id)||!['room','stored','packed'].includes(where))return '商品を選び直してください。';
 const [slot,,cost]=goodsCatalog[id],c=goodsCloset(v);
 if(grant&&(!pendingBonuses(v).includes(grant)||!bonusCatalog[grant].choices.includes(id)))return 'このお祝いは選べません。';
 if(where==='room'){
  if(v.goods?.[slot]===id)return pendingDeliveries(v).some(p=>p.id===id&&p.elapsed<unpack.reveal)?'配送中':'設置中';
  if(displayedGoods(v)[slot]===id)return '入れ替え中';
  const busy=goodsBusy(v,slot);if(busy)return busy;
 }
 const discount=goodsTradeValue(v,c.items[trade-1],id);
 if(!Number.isSafeInteger(trade)||trade<0||trade&&(grant||!discount))return '下取りする品を選び直してください。';
 if(grant&&source!==null)return '無料のお祝いです。';
 if(!grant&&!goodsOwned(c,id)){
  const quote=purchaseQuote(v,cost-discount,source);
  if(!quote)return '支払い元を選び直してください。';
  if(quote.left<0n)return 'あと'+quote.missing+'コイン';
 }
 return '';
}
function installGoods(v,id,grant='',random=Math.random,trade=0,where='room',source=null,ordered=false){
 if(ordered&&(where!=='packed'||grant))return false;
 if(goodsReason(v,id,grant,trade,where,source))return false;
 const c=goodsCloset(v),old=c.items[trade-1],[slot,name,cost]=goodsCatalog[id];
 if(!grant&&goodsOwned(c,id))return false;
 const paid=grant?0:cost-goodsTradeValue(v,old,id);
 if(grant)v.claimedBonuses=[...(v.claimedBonuses||[]),grant];
 else if(!payPurchase(v,paid,name,source))return false;
 if(old){
  if(old.state==='room')delete v.goods[slot];
  old.state='gone';delete old.again;
 }
 const r={id,day:v.day,paid,state:where==='stored'?'stored':'packed'};
 if(grant)r.gift=grant;
 if(ordered){r.ship='road';routeParcel(v,r)}
 if(old)r.via=trade;
 if(r.state==='packed')r.reaction=random()<(v.nature==='sensitive'?.42:.28);
 else if(id==='small')r.kit=true;
 c.items.push(r);
 if(where==='room')placeGoods(v,c,r);
 v.closet=c;
 const action=ordered?'を注文した。':where==='packed'?'を受け取った。':where==='stored'?'を押し入れにしまった。':'を置いた。';
 note(v,grant==='welcome'&&id==='small'&&where==='room'?diaryLines.play.towerGift:
  (grant?bonusCatalog[grant].name+'で':paid+'コインで')+(old?goodsCatalog[old.id][1]+'を下取りに出して、':'')+name+action);
 return true;
}
// The receipt is the parcel. Reading a notice never collects or opens it.
// Gifts and legacy unopened inventory have no shipping leg.
// Dispatch the following morning. Only same-day orders may still be rerouted.
function parcelDelay(v){return v.budget?.rural?1+v.day%2:0}
function parcelDay(v,order){
 return order?order.day+1+(order.delay??0):v.day+1+parcelDelay(v);
}
function routeParcel(v,order){
 if(order.ship!=='road'||order.day!==v.day)return;
 const delay=parcelDelay(v);
 if(delay)order.delay=delay;
 else delete order.delay;
}
function hasPackage(v,stage){return v.closet?.items.some(r=>r.ship===stage)??false}
function parcelNotice(v){
 setNotice(v,'parcel',hasPackage(v,'bell')||hasPackage(v,'out')||hasPackage(v,'in'));
}
function advanceOrders(v,end=''){
 if(!v.closet||!end&&workClock(v)<600)return '';
 const office=end==='office'||workDesk(v)&&v.work.desk.office;
 let message='';
 for(const r of v.closet.items){
  if(!r.ship)continue;
  const due=parcelDay(v,r);
  if(due>v.day)continue;
  if(r.ship==='road'||r.ship==='bell'&&(end||due<v.day)){
   r.ship=office||end||due<v.day?'out':'bell';
   message=r.ship==='out'?'シロネコ急便　玄関先に置き配が届きました。':'ピンポーン！　シロネコ急便です。';
  }
  if(end==='office'&&r.ship==='out'){
   r.ship='in';
   message='ただいま！　玄関に荷物を運び入れた。';
  }
 }
 if(message){
  // Each new visit lights the bell even if an earlier box is unopened.
  setNotice(v,'parcel',false);parcelNotice(v);note(v,message);
 }
 return message;
}
function receiveOrder(v,action,random=Math.random,key=0){
 const desk=workDesk(v);
 if(desk&&(v.work.desk.office||action==='door'))return '';
 const r=v.closet?.items.find((x,i)=>(!key||i+1===key)&&x.ship===(action==='door'?'out':'bell'));
 if(!r||!['door','outside','receive'].includes(action))return '';
 r.ship=action==='outside'?'out':'in';
 const message=action==='outside'?'置き配にした。荷物はドアの外にある。':
  action==='door'?'ドアを開けて荷物を運び入れた。':
  random()<.05?v.name+'が肉球で受領！　箱を玄関に置いた。':'ドアを開けて受け取った。箱は玄関に置いた。';
 parcelNotice(v);note(v,message);
 return message;
}
// Runs only when the room story ends, not during drawing, replay or inspection.
function rememberGoods(v,story){
 const event=goodsEvents[story];
 if(!event?.item||v.life.phase!==story)return;
 const c=goodsCloset(v),r=goodsInRoom(c,event.slot);
 if(r?.id!==event.item)return;
 const cat=residentId(v),seen=[v.day,story];
 r.uses??=[];
 const u=r.uses.find(entry=>entry.cat===cat);
 if(u){
  u.count++;u.last=seen;
  if(r.again)u.return=seen;
 }else r.uses.push({cat,count:1,first:seen,last:seen});
 delete r.again;
 v.closet=c;
}
const goodsEvents=Object.create(null);
function goodsEvent(key,item,name,hint,line,duration=5){
 const slot=goodsCatalog[item][0];
 const [x,y]=key==='goods-box'?[151,204]:slot==='tower'?[225,147]:slot==='bed'?[198,274]:[177,202];
 goodsEvents[key]={slot,item:key==='goods-box'?null:item};
 return [name,hint,x,y,duration,line];
}
const inspectionResults=['rub','scratch','watch','carton'];
function verdict(v){return v.previewVerdict||activeParcel(v)?.verdict||'rub'}
function inspectionSpot(v){
 const slot=goodsCatalog[activeParcel(v)?.id]?.[0]||'tower',layout=layoutFor(v);
 if(slot==='tower')return {x:layout.tower,y:147};
 if(slot==='bed')return layout.bed;
 return {x:200,y:202};
}
const goodsStories={
 inspection:['検品ねこ','箱が届くと近寄って開封を見つめ、中をのぞいてから両側をくんくん。',151,204,5.1,'新しい荷物をくんくん、念入りに検品した。'],
 'tower-up':goodsEvent('tower-up','small','小さなタワーにぴょん','一番上までひと跳び。','小さなタワーをひと跳びで制覇した。'),
 'tower-down':goodsEvent('tower-down','small','タワーから着地','おしりを振って、すとん。','タワーから音もなく飛び降りた。'),
 'tower-watch':goodsEvent('tower-watch','small','下僕を見下ろす','見晴らしのいい場所から、じーっ。','タワーの上から下僕の動きを監視していた。',6),
 'tower-step':goodsEvent('tower-step','medium','二段目でひと休み','中型タワーの台を一段ずつ。','二段目で満足そうに目を閉じた。',6),
 'tower-high':goodsEvent('tower-high','large','高いところで見張り番','大型タワーから部屋を見渡す。','高い台から右も左も確認した。',7),
 'tower-pole':goodsEvent('tower-pole','pole','柱をよじよじ','突っ張り型タワーを駆け上がる。','柱をよじ登って、てっぺんを取った。',7),
 'mat-curl':goodsEvent('mat-curl','mat','座布団で丸くなる','寝心地を確かめて、すやすや。','ねこ座布団の真ん中で丸くなった。'),
 'mat-knead':goodsEvent('mat-knead','mat','座布団をふみふみ','右、左、交互に前足を動かす。','前足で座布団をふみふみした。'),
 'mat-first':goodsEvent('mat-first','mat','ねこ座布団を先取り','下僕が座る前に滑り込む。','下僕より先にねこ座布団に座った。'),
 'bed-chin':goodsEvent('bed-chin','basket','ふかふかのあごのせ','猫ベッドの縁を枕にする。','猫ベッドの縁にあごを預けた。'),
 'bed-peek':goodsEvent('bed-peek','dome','ドームからひょっこり','もぐったあとに顔をのぞかせる。','ドーム型ベッドから顔だけ出した。'),
 'mouse-chase':goodsEvent('mouse-chase','mouse','ねずみを追いかける','ちょいっと転がして追いかける。','自分で転がしたねずみを追いかけた。'),
 'mouse-carry':goodsEvent('mouse-carry','mouse','ねずみをくわえて運ぶ','大切なおもちゃをくわえてお散歩。','ねずみのおもちゃをくわえて歩いた。'),
 'mouse-lost':goodsEvent('mouse-lost','mouse','ソファの下に入っちゃった','家具の下に消えたねずみを探す。','家具の下にねずみを入れて、下僕を見た。',6),
 'mouse-motor':goodsEvent('mouse-motor','motor','電動ねずみに翻弄される','切り返しにびっくり。','電動ねずみに振り回された。',6),
 'toy-spin':goodsEvent('toy-spin','auto','回る羽根に猫パンチ','自動おもちゃの羽根を狙い撃ち。','くるくる回る羽根を捕まえた。'),
 'goods-box':goodsEvent('goods-box','small','気に入ったのは段ボール','新品を横目に、配送用の箱へ。','届いたグッズよりも段ボールが気に入った。',6)
};
goodsEvents.inspection={slot:'tower',item:null};
function chooseGoods(id,random=Math.random){
 const keys=Object.keys(goodsEvents).filter(k=>goodsEvents[k].item===id);
 return keys[Math.floor(random()*keys.length)];
}
function tryGoods(v,random=Math.random){
 if(!v.goods||v.target||v.intro||v.house.reply)return false;
 const parcel=pendingDeliveries(v)[0];
 if(parcel){
  if(parcel.elapsed<unpack.ready)return false;
  // The same reaction is retried after interruptions, including across saves.
  parcel.story??=parcel.box?'goods-box':chooseGoods(parcel.id,random);
  if(parcel.elapsed!==undefined&&!parcel.checked){
   parcel.verdict??=parcel.box?'carton':random()<.5?'rub':random()<.5?'scratch':'watch';
   startStory(v,'inspection');
  }else startStory(v,parcel.story);
  return true;
 }
 if(v.life.previous==='floor')return false;
 if(v.closet?.box&&!v.house.goodsBox&&random()<.05){startStory(v,'goods-box');return true}
 const options=[];
 for(const [slot,id] of Object.entries(v.goods)){
  const favorite=({playful:'toy',patient:'bed',sensitive:'tower'})[v.nature]===slot;
  const age=ageOf(v),young=age==='kitten'&&slot==='toy'||age==='young'&&slot==='tower'||age==='adult'&&slot==='bed';
  const weight=2+(favorite?3:0)+(young?2:0);
  for(let i=0;i<weight;i++)options.push(id);
 }
 if(!options.length||random()>=Math.min(.36,.04*options.length))return false;
 startStory(v,chooseGoods(options[Math.floor(random()*options.length)],random));return true;
}
function finishDelivery(v,story){
 rememberGoods(v,story);
 const queue=pendingDeliveries(v);
 if(queue[0]?.story!==story)return;
 // The short queue delay does not determine the lifetime of the open box.
 if(story==='goods-box'&&!v.closet?.box){
  v.life.openCarton=queue[0].ship?'ship':'plain';
 }
 if(queue[0].elapsed!==undefined)v.life.cartonLeft=cartonLinger;
 delete v.delivery;
 if(queue.length>1)v.deliveries=queue.slice(1);
 else delete v.deliveries;
}
const cartonLinger=1.65;
function tickCarton(l,dt){
 if(l.phase==='goods-box')l.cartonLeft=cartonLinger;
 else if(l.cartonLeft!==undefined){
  l.cartonLeft-=dt;
  if(l.cartonLeft<=0)delete l.cartonLeft;
 }
}
const towerLevels={small:1,medium:2,large:3,pole:4};
function towerRise(id,t,end){
 const levels=towerLevels[id],step=levels===1?34:levels===2?29:levels===3?25:23;
 const up=Math.max(0,Math.min(t-.35,end-t-.25));
 const pace=levels===1?.7:levels===2?.57:levels===3?.49:.39;
 const n=Math.min(levels,up/pace),u=n%1;
 return step*(Math.floor(n)+smooth(u,0,1))+Math.sin(u*Math.PI)*(levels===4?3:9);
}
function goodsTick(v,m,t,dt,go){
 const e=goodsEvents[m],c=v.cat,l=v.life,end=goodsStories[m][4];
 if(m==='inspection'){
  const {x,y}=inspectionSpot(v),result=verdict(v);
  const cross=smooth(t,1.4,2.48),lean=smooth(t,.33,.71),away=smooth(t,3.32,4.06);
  const sniff=(t>.6&&t<1.4||t>2.52&&t<3.3)?Math.sin(t*19)*2:0;
  const reach=30*lifeSize(v);
  c.x=x+(2*cross-1)*(reach+17*(1-lean)-sniff);
  c.y=y+6+22*Math.sin(Math.PI*cross);
  l.right=t<2.48;
  if(t>3.3){
   if(result==='rub'){c.x-=8*away;c.y+=4*Math.sin(t*10)*away}
   if(result==='watch')c.x=Math.min(321,c.x+36*away);
   if(result==='scratch'){l.right=true;c.x+=5*away}
   if(result==='carton')l.right=c.x<151;
  }
  if(t>=4.98&&t-dt<4.98)witness(v,'inspection');
  return;
 }
 if(m==='goods-box'){
  c.y=204-28*Math.sin(Math.PI*smooth(t,.6,1.24))-24*Math.sin(Math.PI*smooth(t,4.7,5.35));
  c.x=151-55*smooth(t,4.7,5.35);
  l.right=t<.55;return;
 }
 if(e.slot==='tower'){
  const down=m==='tower-down';
  c.y=147-towerRise(e.item,t,down?3.35:end);
  if(down)c.x=layoutFor(v).tower-47*(smooth(t,2.4,3.1)-smooth(t,3.7,4.95));
  l.right=down?t>3.65:m==='tower-watch'?v.p.x>c.x:m==='tower-high'?t>2&&t<3.8:false;
 }else if(m==='mat-first'){

  l.right=true;
 }else if(e.slot==='bed')l.right=false;
 else if(m==='mouse-lost'){
  if(t>.45&&t<4)go(88,122,132);
  if(t>=4)go(177,202,124);
 }else if(m==='mouse-carry'){
  if(t<=.45)l.right=true;
  if(t>.45&&t<2.55)go(264,202,66);
  else if(t>=2.55)go(177,202,66);
  if(t>4)l.right=true;
 }else if(m==='mouse-chase'||m==='mouse-motor'){
  const motor=m==='mouse-motor';
  go(t<.58?177:t<1.85?251:t<3.2?motor?118:152:motor&&t<4.37?256:177,202,motor?122:93);
 }else l.right=true;
}
function goodsCaption(v){
 const {phase:m,time:t}=v.life;
 if(m==='inspection'){
  if(t<.6)return '下僕「検品が終わるまで使えません。」';
  if(t<3.35)return t>1.4&&t<2.5?'反対側へ。':'';
  return {rub:'下僕「ご確認、ありがとうございます。」',scratch:'下僕「お気に召しませんか……。」',watch:'少し離れて、じーっ。',carton:'下僕「そちらは梱包材でございます。」'}[verdict(v)];
 }
 if(m==='goods-box')return t<1?'新しいグッズ、気に入るかな？':t<3.6?'すっぽり。':'下僕「……そっち？」';
 if(m==='tower-watch')return '上から、じーっ。';
 if(m==='mat-first'&&t>1)return '下僕「はい、どうぞ……。」';
 if(m==='mouse-lost'&&t>1.7&&t<4)return '下僕「また取ってほしいの？」';
 return goodsStories[m][0];
}
