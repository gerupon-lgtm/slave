// Run with node living-test.cjs. Load the same model sources as the game,
// without the browser, a build, or any files belonging to a player.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const parts=['company','watch','calendar','social','offer','fan-mail','privacy','nyasa','fire','finance','work','living','claws','jigsaw','cat-appearance','match','housing','goods','room-stories','quiz','guests','moments','daily','model','kitchen','finance-ui','goods-ui','living-ui'];
const src=parts.map(n=>fs.readFileSync(__dirname+'/src/'+n+'.js','utf8')).join('\n');
const ui=fs.readFileSync(__dirname+'/src/ui.js','utf8');
// Use the game's real buttons, quotes, wallet commit and validator. Replace
// only the dialog, local storage and drawing primitives in this isolated VM.
const harness=ui.slice(ui.indexOf('const esc='),ui.indexOf('function stopShortSounds'))+`
const testEdition=false,blocked=false,trial=null,problem='';
let s,menu='',failSave=false;
const popup={open:true,html:'',querySelectorAll(){
 return [...this.html.matchAll(/data-act="([^"]+)"/g)].map(m=>({dataset:{act:m[1]}}));
}};
function display(k,html){menu=k;popup.open=true;popup.html=html}
function save(){return !failSave}
const ink='ink',gold='gold',cream='cream',aqua='aqua',red='red';
let drawn=0;
function r(x,y,w,h){assert([x,y,w,h].every(Number.isFinite));drawn++}
const block=r,oval=r,shadow=r;
`;
vm.runInNewContext(src+'\n'+harness+'\n('+function tests(){
 const copy=v=>JSON.parse(JSON.stringify(v));
 const household=(coins=60)=>{const v=fresh();v.budget={...wallet(v),coins};return v};
 const save=v=>{const restored=copy(v);assert(validLiving(restored));assert(valid(restored));return restored};
 const eat=()=>0,refuse=()=>.9999;
 // An explicit pocket choice covers the quoted shortfall or entire cost.
 // Reject stale buttons after the selection or price changes.
 {
  s=household(26);assert(savePocket(s,0,'<猫>の貯金',30));assert(transferCoins(s,1,20,true));
  livingAction('living-menu');livingAction('living-machines');livingAction('living-view-water');
  assert.match(popup.html,/&lt;猫&gt;/);const before=copy(s);
  livingAction('living-fund-water-0-1-6');assert.deepEqual(s,before);
  livingAction('living-pay-water-0-on-12-1-12');assert.deepEqual(s,before);
  failSave=true;livingAction('living-pay-water-0-on-12-1-6');assert.deepEqual(s,before);
  failSave=false;livingAction('living-menu');livingAction('living-machines');livingAction('living-view-water');
  livingAction('living-fund-water-0-1-6');livingAction('living-pay-water-0-on-12-1-6');
  assert.equal(wallet(s).coins,0);assert.equal(s.finance.pockets[0].coins,14);
  assert(livingBuy(s,'fish',-1,'on',{id:1,amount:2}));
  s.house.tears=5;assert(!livingBuy(s,'sofa',-1,'on',{id:1,amount:1}));
  assert(livingBuy(s,'sofa',-1,'on',{id:1,amount:2}));
  assert.equal(ledgerInfo(s).rows.at(-1)[3],'repair');assert.equal(coinsOnHand(s),10);save(s);
  assert(livingMachine(s,0,'store'));assert(livingBuy(s,'water',0,'on',{id:1,amount:6}));
  assert.equal(wallet(s).coins,0);assert.equal(s.finance.pockets[0].coins,4);save(s);
 }
 {
  const open=()=>['living-menu','living-machines','living-view-water'].forEach(livingAction);
  const buy='living-pay-water-0-on-12';
  s=household(12);const before=JSON.stringify(s);
  open();assert.match(popup.html,/次の家賃１日分を下回ります/);
  livingAction('living-machines');livingAction(buy);assert.equal(JSON.stringify(s),before);
  failSave=true;open();livingAction(buy);
  assert.equal(menu,'financeError');assert.equal(JSON.stringify(s),before);
  failSave=false;open();livingAction(buy);livingAction(buy);
  assert.equal(s.living.machines.length,1);assert.equal(wallet(s).coins,0);
  assert.match(popup.html,/購入しました/);
  livingAction('living-off-0');assert.equal(livingBonus(s),0);
  livingAction('living-food');livingAction('living-view-fish');
  assert.match(popup.html,/あと 2 コイン/);assert(!popup.html.includes('living-pay-fish-'));
  s=household('9007199254741010');open();assert.match(popup.html,/9,007,199,254,740,998/);
 }
 // Legacy, zero balance, no side effects of browsing and rejected purchases.
 {
  const v=household(0),old=JSON.stringify(v);
  assert(validLiving(v));assert.equal(livingBonus(v),0);
  assert(!livingBuy(v,'water'));assert(!livingBuy(v,'fish'));assert(!livingBuy(v,'sofa'));
  livingMorning(v);assert.equal(JSON.stringify(v),old);
  assert(livingReceive(v,'fish'));assert.equal(wallet(v).coins,0);
  assert.equal(livingOffer(v,'fish',0,false,refuse),'keep');
  assert.equal(v.meal,'empty');assert.deepEqual(v.diary.jobs,[]);
  const d=save(v);d.scene='food';assert(serve(d));assert.equal(wallet(d).coins,0);
  assert.equal(d.meal,'return');save(d);
 }
 // T399–402. The same hour of a real day is irrelevant. Opening, not
 // inspecting a price, transfers a purchased can to the one-retry stock.
 {
  const v=household(16);
  for(let i=1;i<5;i++)assert(tomorrow(v,true));
  const before=wallet(v).coins;
  assert(livingBuy(v,'fish'));assert(livingReceive(v,'fish'));
  assert.equal(wallet(v).coins,before-2);assert.equal(livingOffer(v,'fish',0,false,refuse),'keep');
  assert.equal(livingExpiry(v),'');assert.equal(v.living.stock.fish,1);
  const again=save(v);
  assert(tomorrow(again,true));assert.match(livingExpiry(again),/お魚/);
  const skip=save(again),second=save(again);
  assert.equal(livingOffer(again,'fish',5,false,eat),'ate');
  assert.equal(again.living.opened.length,0);assert.equal(again.living.stock.fish,1);
  assert.equal(again.meal,'return');assert.equal(again.remaining,12);save(again);
  assert.equal(livingOffer(second,'fish',5,false,refuse),'finished');
  assert(!livingOffer(second,'fish',5,false,eat));assert.equal(second.meal,'empty');save(second);
  assert(tomorrow(skip,true));assert(!livingOffer(skip,'fish',5,false,eat));
  assert.equal(skip.living.stock.fish,1);assert.equal(skip.living.opened.length,0);save(skip);
 }
 {
  const v=household();
  for(const d of [1,3,6,8]){
   v.day=d;livingMorning(v);
   livingTasteDay(v,'fish',d<6);livingTasteDay(v,'fish',false);
   assert.equal(livingFavourite(v,'fish'),d===3||d===6);
   assert(!livingFavourite(v,'chicken'));
   v.catId=2;assert(!livingFavourite(v,'fish'));v.catId=1;
  }
  assert.deepEqual(livingTaste(v,'fish').recent,[3,-6,-8]);
 }
 {
  const v=household();
  assert(livingBuy(v,'feeder'));assert(livingBuy(v,'remote'));assert(!livingBuy(v,'remote'));
  assert.equal(wallet(v).coins,27);assert.equal(livingBonus(v),10);
  assert(livingBuy(v,'feast'));assert(livingBuy(v,'feast'));
  assert.equal(livingOffer(v,'feast',0,true,refuse),'keep');
  assert(workChange(v,'change'));assert(workChange(v,'start'));v.target={x:110,y:165};
  assert(!livingOffer(v,'feast',1,false,eat));
  assert(!v.diary.jobs.includes('1snack'));assert.equal(livingOffer(v,'feast',1,true,eat),'ate');
  v.target=null;assert(workChange(v,'finish'));
  assert(!livingOffer(v,'feast',0,false,eat));assert(!startVisit(v,'snack',0));
  assert.equal(v.living.stock.feast,1);assert.equal(wallet(v).coins,21);save(v);
  const w=household();assert(livingBuy(w,'fish'));
  Object.assign(w,{meal:'done',outcome:'stayed',remaining:0});
  assert(!livingOffer(w,'fish',0,false,eat));assert(!livingTaste(w,'fish'));save(w);
 }
 // T145–147 and T403–404. Pay only against a real, current quote.
 for(const cover of [false,true]){
  const v=household(60);if(cover)assert(livingBuy(v,'cover'));
  for(let i=1;i<=4;i++){
   v.house.tears=livingTears(v,12);
   assert.equal(livingRepairCost(v,'sofa'),cover?2:4);assert(livingBuy(v,'sofa'));
   assert(!livingBuy(v,'sofa'));if(i===3)assert.equal(wallet(v).coins,48);
  }
  assert.equal(wallet(v).coins,cover?46:44);assert.equal(ledgerInfo(v).rows.at(-1)[3],'repair');save(v);
 }
 {
  const v=household();v.house.tears=3;
  assert(livingBuy(v,'cover'));assert(!livingBuy(v,'cover'));
  v.house.tears+=livingTears(v,5);assert(livingInstall(v,'cover','stored'));
  assert.equal(v.house.tears,6);assert.equal(livingRepairCost(v,'sofa'),2);
  assert.equal(livingTears(v,5),5);
  assert(livingBuy(v,'mat',-1,'vase'));assert(!livingGrip(v,'plate',eat));
  assert(livingGrip(v,'vase',()=>.499));assert(!livingGrip(v,'vase',()=>.5));
  assert(livingInstall(v,'mat','plate'));assert(!livingGrip(v,'vase',eat));
  livingBreak(v,'curtain');assert(livingMend(v,'curtain'));assert.equal(wallet(v).coins,52);
  livingBreak(v,'curtain');livingBreak(v,'plate');livingBreak(v,'vase');
  for(const id of ['curtain','plate','vase'])assert(livingBuy(v,id));
  assert.equal(wallet(v).coins,46);assert(livingBuy(v,'scratcher'));
  startStory(v,'curtain-climb');v.life.time=1;
  assert(livingLureReady(v));assert(livingLure(v,refuse));assert(!livingLure(v,eat));
  startStory(v,'curtain-climb');v.life.time=1;assert(livingLure(v,eat));assert.equal(v.life.phase,'rest');
  for(let j=0;j<30;j++){v.catTime+=.08;livingHousework(v,mealPlan(v))}
  assert(dist(v.cat,{x:104,y:134})<=1);
  livingBreak(v,'vase');livingMove(v);assert(!livingRepairCost(v,'vase'));save(v);
 }
 {
  const v=household(120);
  for(const id of ['water','feeder','robot','tray','cover','scratcher'])assert(livingBuy(v,id));
  v.cat={x:128,y:138};Object.assign(v,{meal:'done',remaining:0,outcome:'stayed'});
  livingHousework(v,mealPlan(v));assert(v.living.pumped);
  assert.equal(v.house.bits,0);assert(!v.house.water);assert(!v.house.tray);save(v);
  const before=JSON.stringify(v);
  drawLivingDevices(v);assert(drawn>20);assert.equal(JSON.stringify(v),before);
  for(const i of v.living.machines.keys())assert(livingMachine(v,i,'store'));
  for(const id of ['cover','scratcher'])assert(livingInstall(v,id,'stored'));
  drawn=0;drawLivingDevices(v);assert.equal(drawn,0);save(v);
 }
 // T140–144, T408–412, and the seven-day example on page 246.
 for(const [ids,left,bonus] of [[['tray'],24,20],[['water','robot'],24,30],[['water','robot','feeder'],6,30]]){
  const v=household();
  for(const id of ids)assert(livingBuy(v,id));
  assert.equal(wallet(v).coins,left);assert.equal(livingBonus(v),bonus);assert.equal(workInfo(v).remaining,180);
  assert(tomorrow(v,true));assert.equal(workInfo(v).remaining,180+bonus);
  assert.equal(wallet(v).coins,left+6);save(v);
  for(const i of v.living.machines.keys())assert(livingMachine(v,i,'off'));
  assert.equal(workInfo(v).remaining,180+bonus);assert(tomorrow(v,true));assert.equal(workInfo(v).remaining,180);save(v);
 }
 {
  const v=household(200);
  for(const id of ['water','robot','tray','feeder'])assert(livingBuy(v,id));
  assert.equal(wallet(v).coins,110);assert.equal(livingBonus(v),30);
  assert(livingBuy(v,'water',-1,'boxed'));assert.equal(v.living.machines[4].status,'boxed');
  assert(livingMachine(v,4,'on'));assert.equal(v.living.machines[0].status,'stored');
  assert.equal(livingTrade(v,'water',0),6);assert.equal(livingTrade(v,'robot',0),0);
  assert(livingMachine(v,0,'protect'));assert(!livingBuy(v,'water',0));assert(livingMachine(v,0,'protect'));
  assert(livingBuy(v,'water',0));assert.equal(v.living.machines.at(-1).paid,6);
  assert.equal(wallet(v).coins,92);save(v);
  const p=mealPlan(v);v.house.sand=[{x:266,y:176},{x:240,y:199}];
  assert(!livingHousework(v,p));assert.equal(v.house.sand.length,1);
  assert(livingMachine(v,0,'off'));v.catTime+=2;
  assert(!livingHousework(v,p));assert.equal(v.house.sand.length,1);
  v.clock=p.next;assert(livingHousework(v,p));assert.equal(v.meal,'return');save(v);
 }
 {
  const v=household(16);
  assert(livingBuy(v,'water'));
  let minutes=0;
  for(let d=1;d<=7;d++){workEngaged(v);minutes+=workInfo(v).remaining;assert(tomorrow(v,true));save(v)}
  assert.equal(wallet(v).coins,46);assert.equal(minutes,28*60);
 }
 {
  const v=household('9007199254741010');assert(livingBuy(v,'water'));assert.equal(wallet(v).coins,'9007199254740998');save(v);
  for(const mutate of [
   x=>x.extra=1,x=>x.livingNull=null,x=>x.stock.fish=-1,x=>x.stock.feast=.5,x=>x.opened.push(null),
   x=>x.opened.push({id:'fish',day:2,count:1}),x=>x.tastes.push({id:'fish',cat:1,recent:[1,-1]}),
   x=>x.machines[0].status='garbage',x=>x.machines.push(copy(x.machines[0])),x=>x.machines[0].paid=123,
   x=>x.machines[0].id='constructor',x=>x.remote=true,x=>x.mat='sofa',x=>x.cleaned=0]){
   const w=copy(v);mutate(w.living);assert(!validLiving(w));assert(!valid(w));
  }
  assert(!validLiving({living:null}));
 }
 console.log('Living: food and retries, gifts, shared snacks, prevention, quotes, trade-ins, appliances, payroll, UI, drawing, rollback and validation OK');
}.toString()+')()', {assert,console});
