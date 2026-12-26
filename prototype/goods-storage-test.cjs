// Run directly with node goods-storage-test.cjs. No build, save or device required.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=['housing','finance','finance-ui','goods','goods-ui'].map(file=>fs.readFileSync(__dirname+'/src/'+file+'.js','utf8')).join('\n');
function verify(){
 const copy=x=>JSON.parse(JSON.stringify(x)),random=()=>.9;
 const fresh=(coins=16)=>({day:1,name:'もなか',catId:1,life:{phase:'rest',pause:6,time:0},
  goods:{},budget:{coins,count:0,lastRent:0,offer:0},log:[],house:{},diary:{}});
 const check=x=>{assert(validGoods(x));assert(validGoods(copy(x)));assert(validFinance(copy(x)))};
 const diaryLines={play:{towerGift:'お迎え祝い'}};
 function note(v,line){v.log.push(line)}
 function residentId(v){return v.catId??1}
 function smooth(t,a,b){return Math.min(1,Math.max(0,(t-a)/(b-a)))}
 function finish(v,story){
  const p=pendingDeliveries(v)[0];
  if(p){p.elapsed=unpack.ready;p.watch=unboxTime.done;p.story=story;delete p.assemble}
  v.life.phase=story;
  finishDelivery(v,story);
  v.life.phase='rest';delete v.life.cartonLeft;check(v);
 }
 function expectNoChange(v,fn){
  const before=copy(v);assert.equal(fn(),false);assert.deepEqual(copy(v),before);
 }
 // T155. The animation queue and the list of owned goods serve different purposes.
 {
  const x=fresh();
  assert(installGoods(x,'basket','',random));
  assert(installGoods(x,'mat','welcome',random));check(x);
  assert.deepEqual(x.deliveries.map(r=>r.id),['mat']);
  assert.deepEqual(x.closet.items.map(r=>[r.id,r.state,r.paid]),[['basket','packed',8],['mat','room',0]]);
  assert.equal(wallet(x).coins,8);assert.equal(x.finance.rows.length,1);
  expectNoChange(x,()=>installGoods(x,'basket'));
  expectNoChange(x,()=>installGoods(x,'mat','welcome'));
  assert(!goodsTradeValue(x,x.closet.items[0],'dome'));
  assert(moveGoods(x,1,'open'));
  x.life.phase='inspection';expectNoChange(x,()=>moveGoods(x,1,'put'));
  x.life.phase='rest';finish(x,'mat-knead');
  x.life.phase='mat-curl';expectNoChange(x,()=>moveGoods(x,1,'put'));expectNoChange(x,()=>moveGoods(x,2,'store'));
  x.life.phase='rest';assert(moveGoods(x,1,'put'));check(x);assert.equal(x.goods.bed,'basket');
  assert(moveGoods(x,2,'put'));check(x);assert.equal(x.goods.bed,'mat');assert.equal(wallet(x).coins,8);
  assert.equal(goodsTradeValue(x,x.closet.items[1],'dome'),0);
 }
 // Legacy slot reservations, multiple simultaneous deliveries, tower assembly.
 {
  const x=fresh(100);
  assert(installGoods(x,'small','welcome',random));assert(installGoods(x,'mouse','',random));
  assert(installGoods(x,'mat','',random));assert(installGoods(x,'medium','',random));
  assert.deepEqual(x.deliveries.map(p=>p.id),['mouse','mat','medium']);check(x);
  assert.equal(x.closet.items[0].state,'packed');
  assert(moveGoods(x,1,'put'));check(x);
  assert(x.deliveries.at(-1).assemble);assert.equal(x.goods.tower,'small');
  assert(moveGoods(x,1,'store'));assert(moveGoods(x,1,'open'));
  expectNoChange(x,()=>moveGoods(x,1,'box'));assert(moveGoods(x,1,'put'));check(x);
  assert(x.deliveries.at(-1).assemble);
  for(const [id,[slot]] of Object.entries(goodsCatalog)){
   const y=fresh(100);y.goods={[slot]:id};
   const other=Object.keys(goodsCatalog).find(k=>k!==id&&goodsSlot(k)===slot);
   assert(installGoods(y,other));check(y);
   assert.equal(goodsReason(y,id),'入れ替え中');assert.equal(goodsReason(y,other),'配送中');
   expectNoChange(y,()=>installGoods(y,id));expectNoChange(y,()=>installGoods(y,other));
   y.deliveries[0].elapsed=unpack.ready;y.deliveries[0].watch=unboxTime.done;
   assert.equal(goodsReason(y,id),'');check(y);
  }
 }
 // T156/157. A trade uses one same-category receipt. A second discount uses the
 // actual paid amount. Free, unknown, protected and in-use items are excluded.
 {
  const x=fresh();assert(installGoods(x,'basket','',random));finish(x,'bed-chin');
  expectNoChange(x,()=>installGoods(x,'dome'));
  assert(moveGoods(x,1,'lock'));expectNoChange(x,()=>installGoods(x,'dome','',random,1));
  assert(moveGoods(x,1,'lock'));
  x.life.phase='bed-chin';expectNoChange(x,()=>installGoods(x,'dome','',random,1,'stored'));
  x.life.phase='rest';expectNoChange(x,()=>installGoods(x,'mouse','',random,1));
  assert(moveGoods(x,1,'box'));assert(installGoods(x,'dome','',random,1));check(x);
  assert.equal(x.goods.bed,'dome');assert(!displayedGoods(x).bed);
  assert.deepEqual(x.finance.rows.map(r=>r[4]),[8,8]);assert.equal(wallet(x).coins,0);
  assert.equal(x.closet.items[0].state,'gone');assert.equal(x.closet.items[0].uses[0].count,1);
  finish(x,'bed-peek');assert(moveGoods(x,1,'box'));assert(!x.closet.box);
  expectNoChange(x,()=>moveGoods(x,1,'box'));assert.equal(goodsTradeValue(x,x.closet.items[1],'basket'),4);
  assert(installGoods(x,'mat','',random,2,'stored'));check(x);
  assert.equal(x.closet.items[2].paid,0);assert.equal(wallet(x).coins,0);
  assert.equal(x.finance.rows.length,2);assert.equal(goodsTradeValue(x,x.closet.items[2],'dome'),0);
  expectNoChange(x,()=>moveGoods(x,1,'put'));
  x.budget.coins=8;assert(installGoods(x,'basket','',random));check(x);
  assert.equal(x.closet.items[3].uses,undefined);finish(x,'bed-chin');
  assert.equal(x.closet.items[0].uses[0].count,1);
  const y=fresh(24);
  assert(installGoods(y,'pole','',random,0,'stored'));
  assert(installGoods(y,'small','',random,1,'packed'));check(y);
  assert.equal(wallet(y).coins,0);assert.equal(y.closet.items[1].paid,0);
  const z=fresh(15);
  assert(installGoods(z,'motor','',random,0,'stored'));
  assert(installGoods(z,'auto','',random,1));check(z);
  assert.equal(z.closet.items[1].paid,8);assert.equal(wallet(z).coins,0);
 }
 // T158/159. A cat's stable ID, not its name or coat, identifies a use.
 {
  let x=fresh();assert(installGoods(x,'mat','welcome',random));finish(x,'mat-knead');
  x=copy(x);x.catId=2;x.day=2;finish(x,'mat-curl');
  x.catId=1;x.name='すず';x.residence='loft';
  assert(moveGoods(x,1,'store'));assert(moveGoods(x,1,'put'));check(x);
  const old=copy(x.closet);finishDelivery(x,'inspection');assert.deepEqual(x.closet,old);
  x.day=60;finish(x,'mat-first');check(x);
  const use=x.closet.items[0].uses;
  assert.deepEqual(use.map(u=>[u.cat,u.count,u.first[0]]),[[1,2,1],[2,1,2]]);
  assert.deepEqual(use[0].return,[60,'mat-first']);
  assert.equal(use[1].return,undefined);
  assert(moveGoods(x,1,'box'));assert.equal(x.closet.box,1);
  assert(installGoods(x,'dome','',random,0,'stored'));check(x);
  x.life.phase='goods-box';expectNoChange(x,()=>moveGoods(x,2,'box'));
  x.life.phase='rest';assert(moveGoods(x,2,'box'));assert.equal(x.goods.bed,'mat');
  assert(moveGoods(x,2,'box'));assert(!x.closet.box);check(x);
 }
 // T405–407. Distinct grants and old saves. No inferred cash, dates or missing items.
 {
  const x=fresh();bonusCatalog.second={name:'お祝い',choices:['mat']};
  assert(installGoods(x,'mat','welcome',random,0,'stored'));
  assert(installGoods(x,'mat','second',random,0,'stored'));check(x);
  assert(moveGoods(x,1,'put'));finish(x,'mat-first');
  assert(moveGoods(x,2,'put'));finish(x,'mat-knead');delete bonusCatalog.second;
  assert.equal(x.closet.items.length,2);assert.equal(x.closet.items[1].uses[0].count,1);
  assert.equal(wallet(x).coins,16);check(x);
  const y=fresh();y.goods={bed:'mat'};y.delivery={id:'mat',box:false};
  y.log=['１日目　８コインで猫ベッドを置いた。'];y.claimedBonuses=['welcome'];
  check(y);assert.deepEqual(goodsCloset(y).items,[{id:'mat',paid:null,day:null,state:'room'}]);
  assert.equal(y.closet,undefined);assert(moveGoods(y,1,'store'));check(y);
  assert(!y.delivery);assert(moveGoods(y,1,'put'));check(y);
  assert.equal(wallet(y).coins,16);assert.equal(y.closet.items[0].paid,null);
  expectNoChange(y,()=>installGoods(y,'dome','',random,1));
 }
 // Fractions and fabricated provenance must not enter a save.
 {
  const x=fresh('900719925474099312345');
  assert(installGoods(x,'basket','',random,0,'stored'));assert.equal(wallet(x).coins,'900719925474099312337');
  assert(moveGoods(x,1,'box'));assert(installGoods(x,'dome','',random,1));check(x);finish(x,'bed-peek');
  for(const corrupt of [
   v=>v.closet=null,v=>v.closet.box=100,v=>v.closet.box=0,v=>v.closet.items.push(null),
   v=>v.closet.items[1].paid=12,v=>v.closet.items[1].paid=8.1,v=>v.closet.items[1].day=2,
   v=>v.closet.items[1].via=2,v=>v.closet.items[1].via=0,v=>v.closet.items[0].state='stored',
   v=>v.closet.items[1].gift='welcome',v=>v.closet.items[0].id='__proto__',
   v=>v.closet.items[1].uses[0].first[1]='tower-up',v=>v.closet.items[1].uses[0].count=-3,
   v=>v.closet.items[1].uses[0].cat=0,v=>v.closet.items[1].uses[0].last=[0,'bed-peek'],
   v=>v.closet.items[1].uses.push(v.closet.items[1].uses[0]),v=>v.closet.items[1].money=200,
   v=>v.goods={},v=>v.closet.items[1].lock=0
  ]){
   const bad=copy(x);corrupt(bad);assert.equal(validGoods(bad),false,String(corrupt));
  }
 }
 // The menu commits only the displayed choice. Simulate failure on a copied state.
 let s=fresh(),menu='estate',panelOwner=s,blocked=false,trial=false,fromTitle=false,fail=false;
 const problem='',popup={open:true},esc=String,pasted=()=>null,ownerRoom=()=>true,heading=String,draw=()=>{},hud=()=>{},unlockSongs=()=>{};
 const btn=(id,label)=>'<button data-act="'+id+'">'+label+'</button>',row=(...args)=>args.join('');
 function display(k,html){menu=k;popup.innerHTML=html}
 function close(){popup.open=false;menu=''}
 function valid(next){check(next);return true}
 function save(force,next){assert(force);assert.notEqual(s,next);return !fail}
 shopArt=()=>{};
 const press=id=>{
  assert(popup.innerHTML.includes('data-act="goods-'+id+'"'),id);
  goodsAction('goods-'+id);
 };
 goodsAction('goods-shop');press('group-bed');press('view-basket');press('shelve');press('shop');
 press('view-dome');assert(!popup.innerHTML.includes('goods-commit'));press('trade-1');
 assert.match(popup.innerHTML,/12 − 4/);assert.match(popup.innerHTML,/家賃/);
 const prior=copy(s);press('cancel');assert.deepEqual(copy(s),prior);
 press('view-dome');press('trade-1');fail=true;press('commit');
 assert.equal(menu,'goodsError');assert.deepEqual(copy(s),prior);
 fail=false;shop('bed');press('view-dome');press('trade-1');press('commit');
 assert.equal(wallet(s).coins,0);assert.equal(menu,'');assert.equal(panelOwner,s);
 finish(s,'bed-peek');popup.open=true;shop('bed');press('closet');press('sort-recent');press('item-2');
 assert.match(popup.innerHTML,/あご|ひょっこり|のぞかせた/);
 press('lock');press('store');press('list');press('history');press('item-1');
 assert(!popup.innerHTML.includes('goods-put'));assert.match(popup.innerHTML,/下取り済み/);
 // T298. The same 24-coin purchase can use a six-coin transfer, all 24
 // from the chosen pocket, or neither. A preview is never a transfer.
 for(const amount of [6,24]){
  s=fresh(48);assert(savePocket(s,0,'もなか用',30));assert(transferCoins(s,1,30,true));
  const before=copy(s);popup.open=true;shop('tower');press('view-pole');
  assert.match(popup.innerHTML,/あと6コイン/);assert(!popup.innerHTML.includes('goods-commit'));
  press('fund-1-'+amount);assert.deepEqual(s,before);
  if(amount===6)assert.match(popup.innerHTML,/次の家賃１日分を下回ります/);
  press('cancel');assert.deepEqual(s,before);press('view-pole');press('fund-1-'+amount);
  fail=true;press('commit');assert.equal(menu,'goodsError');assert.deepEqual(s,before);
  fail=false;shop('tower');press('view-pole');press('fund-1-'+amount);press('commit');
  goodsAction('goods-commit');
  assert.equal(wallet(s).coins,amount-6);assert.equal(s.finance.pockets[0].coins,30-amount);
  assert.equal(coinsOnHand(s),24);assert.equal(s.closet.items.length,1);assert.equal(s.closet.items[0].paid,24);
  assert.deepEqual(s.finance.rows.map(r=>[r[3],r[4]]),[['put',30],['take',amount],['buy',24]]);check(s);
 }
 {
  const v=fresh(21);assert(installGoods(v,'basket','',random,0,'stored'));
  assert(savePocket(v,0,'寝床',0));assert(transferCoins(v,1,10,true));
  assert(savePocket(v,0,'他の貯金',0));assert(transferCoins(v,2,1,true));
  const buy=(id,amount)=>installGoods(v,'dome','',random,1,'packed',{id,amount});
  expectNoChange(v,()=>buy(1,3));expectNoChange(v,()=>buy(2,8));expectNoChange(v,()=>buy(1,12));
  assert(buy(1,6));assert.equal(v.closet.items[1].paid,8);assert.equal(v.closet.items[1].via,1);
  assert.equal(wallet(v).coins,0);assert.deepEqual(v.finance.pockets.map(p=>p.coins),[4,1]);check(v);
 }
 console.log('Goods storage, trade-ins, old saves, memories, protection and purchase failures OK');
}
vm.runInNewContext(source+'\n'+verify.toString().slice(verify.toString().indexOf('{')+1,-1),{assert,console});
