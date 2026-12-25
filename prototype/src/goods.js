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
function parcelRoute(v,t){
 const dest=inspectionSpot(v),a=unboxTime;
 const carry=smooth(t,a.lift+.2,a.placed-.15),leave=smooth(t,a.placed+.09,a.done);
 const goal={x:dest.x-26,y:dest.y+9};
 const x=cartonStand.x+(goal.x-cartonStand.x)*carry;
 const y=cartonStand.y+(goal.y-cartonStand.y)*carry;
 return {x:x+(93-x)*leave,y:y+(218-y)*leave,carry,leave};
}
function advanceParcel(v,dt){
 const p=activeParcel(v);
 if(!p||p.elapsed>=unpack.ready||v.chore||v.quiz||v.relocation)return;
 if(p.watch===undefined){p.elapsed=Math.min(unpack.ready,p.elapsed+dt);return}
 if(v.life.phase!=='rest'||v.house.reply||v.house.dodge||v.intro||!['empty','done'].includes(v.meal))return;
 if(v.target||v.action||v.holding)return;
 const a=unboxTime,c=v.cat;
 const next=Math.min(p.assemble?a.placed:a.done,p.watch+dt*(p.watch>=a.lift?.52:1));
 const goal=parcelRoute(v,next);
 if(!walk(v.p,goal,165,dt)&&p.watch>=a.arrive)return;
 if(next>0)delete v.house.seated;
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
    (p.previous===undefined||typeof p.previous==='string'&&Object.hasOwn(goodsCatalog,p.previous)&&goodsCatalog[p.previous][0]===goodsCatalog[p.id][0])&&
    (p.watch===undefined||Number.isFinite(p.watch)&&p.watch>=0&&p.watch<=unboxTime.done&&p.elapsed===parcelClock(p.watch))&&
    (p.verdict===undefined||inspectionResults.includes(p.verdict))&&
    (p.assemble===undefined||p.assemble===true&&p.id==='small'&&p.watch<unboxTime.placed)&&
    (p.checked===undefined||p.checked===true)&&
    (p.story===undefined||typeof p.story==='string'&&(p.box?p.story==='goods-box':goodsEvents[p.story]?.item===p.id)))||
    new Set(queue.map(p=>p.id)).size!==queue.length)return false;
 const left=v.life?.cartonLeft;
 if(left!==undefined&&(!Number.isFinite(left)||left<0||left>cartonLinger))return false;
 const event=goodsEvents[v.life?.phase];
 return !event||(event.item?goods?.[event.slot]===event.item:Object.keys(goods||{}).length>0);
}
function goodsReason(v,id,grant=''){
 if(!Object.hasOwn(goodsCatalog,id))return '商品を選び直してください。';
 const [slot,,cost]=goodsCatalog[id];
 if(grant&&(!pendingBonuses(v).includes(grant)||!bonusCatalog[grant].choices.includes(id)))return 'このお祝いは選べません。';
 if(v.life.phase==='inspection'&&goodsCatalog[activeParcel(v)?.id]?.[0]===slot)return '検品が終わるまで待ってね。';
 if(v.goods?.[slot]===id)return pendingDeliveries(v).some(p=>p.id===id&&p.elapsed<unpack.reveal)?'配送中':'設置中';
 // A replacement reserves its slot before it is unpacked. The old item is
 // still in the room until then, including for gifts and pending deliveries.
 if(displayedGoods(v)[slot]===id)return '入れ替え中';
 if(goodsEvents[v.life?.phase]?.item&&goodsEvents[v.life.phase].slot===slot)return '猫が遊び終わるまで待ってね。';
 if(!grant&&wallet(v).coins<cost)return 'あと'+(cost-wallet(v).coins)+'コイン';
 return '';
}
function installGoods(v,id,grant='',random=Math.random){
 if(goodsReason(v,id,grant))return false;
 const [slot,name,cost]=goodsCatalog[id];
 const old=v.goods?.[slot],previous=displayedGoods(v)[slot];
 if(grant)v.claimedBonuses=[...(v.claimedBonuses||[]),grant];
 else v.budget={...wallet(v),coins:wallet(v).coins-cost};
 v.goods={...v.goods,[slot]:id};
 // Decide at delivery so a save/reload cannot reroll the cat's reaction.
 // A traded-in item cannot be played with. Keep all other arrivals in order.
 v.deliveries=pendingDeliveries(v).filter(p=>p.id!==old);
 delete v.delivery;
 v.deliveries.push({id,elapsed:0,watch:0,gift:!!grant,previous,box:random()<(v.nature==='sensitive'?.42:.28)});
 if(v.life.phase==='rest')v.life.pause=Math.min(v.life.pause,v.life.time+unpack.ready);
 note(v,grant==='welcome'&&id==='small'?diaryLines.play.towerGift:(grant?bonusCatalog[grant].name+'で':cost+'コインで')+(old?goodsCatalog[old][1]+'を'+name+'に買い替えた。':name+'を置いた。'));
 return true;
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
 const queue=pendingDeliveries(v);
 if(queue[0]?.story!==story)return;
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
