// Combined model, including the real transition to the next morning.
const fs=require('node:fs'),assert=require('node:assert/strict');
const model=['company','watch','calendar','social','offer','fan-mail','privacy','nyasa','fire','finance','work','living','cat-appearance','jigsaw','claws','match','housing','goods','room-stories','quiz','guests','moments','daily','model','kitchen']
 .map(src=>fs.readFileSync(__dirname+'/src/'+src+'.js','utf8')).join('\n');
new Function('assert',model+'\n('+function verify(){
 function roundTrip(v){
  const copy=JSON.parse(JSON.stringify(v));
  assert(valid(copy),'invalid after day '+v.day);
  return copy;
 }
 // T419–421. Salary, time and the first week use the actual saved work schedule.
 for(const mode of ['normal','sleep','water','extra','stop']){
  let v=fresh(),time=0;
  if(mode==='water')assert(livingBuy(v,'water'));
  for(let i=0;i<7;i++){
   assert.equal(workInfo(v).place,workWeek[i]);
   time+=workInfo(v).available;
   if(mode!=='sleep')workEngaged(v);
   if(!i&&['extra','stop'].includes(mode)){
    for(const k of ['start','finish','tick-home-20'])assert(workChange(v,k),k);
    v=roundTrip(v);
    if(mode==='extra')assert(workChange(v,'tick-home-40'));
    else assert(workChange(v,'stop'));
   }
   assert(tomorrow(v,true));
   v=roundTrip(v);
   if(!i)assert.equal(v.budget.coins,mode==='extra'?23:mode==='water'?10:22);
  }
  assert.equal(workInfo(v).service,mode==='sleep'?0:5);
  assert.equal(v.budget.coins,mode==='water'?46:mode==='extra'?59:58);
  assert.equal(time,mode==='water'?1680:1620);
  assert.equal(v.finance.rows.filter(r=>r[3]==='rent').length,7);
  assert.equal(v.finance.rows.filter(r=>r[3]==='salary').length,7);
 }
 for(const start of [0,16,1e9,Number.MAX_SAFE_INTEGER,'9999999999999999999999']){
  let v=fresh();v.budget={...wallet(v),coins:start};assert(valid(v));
  assert(tomorrow(v,true));v=roundTrip(v);
  assert.equal(BigInt(v.budget.coins),BigInt(start)+6n);
  assert(payCoins(v,6,'おもちゃ'));
  assert.equal(roundTrip(v).budget.coins,start);
 }
 for(const n of [-1,1.1,'100',null,'01','000000000000000000001',Number.MAX_SAFE_INTEGER+1,{},[]]){
  const v=fresh();v.budget={...wallet(v),coins:n};
  assert(!valid(v));
 }
 let v=fresh();
 assert(tomorrow(v,true));
 note(v,diaryLines.room.caught);
 v.house.tears=5;v.house.scuffs=true;
 assert(livingBuy(v,'sofa'));
 assert.equal(wallet(v).coins,20);
 v=roundTrip(v);resume(v,100);
 assert(!v.house.scuffs&&clawCost(v)===0);
 v=fresh();
 for(const label of ['通院','お祝い','撮影'])assert(savePocket(v,0,label,12));
 assert(!savePocket(v,0,'四つ目',0));
 assert(transferCoins(v,1,11,true));assert(transferCoins(v,2,5,true));
 assert.equal(wallet(v).coins,0);
 const before=JSON.stringify(v);
 assert(!payCoins(v,1,'足りない'));assert(!transferCoins(v,1,12,false));assert.equal(JSON.stringify(v),before);
 const rule=(id,value,percent=false,stop=false)=>({source:'salary',id,value,percent,active:true,stop});
 for(const r of [rule(1,9,false,true),rule(2,50,true),rule(3,30,true)])assert(configureRule(v,r));
 assert(tomorrow(v,true));
 v=roundTrip(v);
 assert.deepEqual(v.finance.pockets.map(p=>p.coins),[12,8,0]);
 assert.equal(wallet(v).coins,2);assert.equal(coinsOnHand(v),22);
 assert(!v.finance.rules[0].active);
 assert(transferCoins(v,1,2,false));
 assert(!v.finance.rules[0].active);
 assert(closePocket(v,2));
 assert(savePocket(v,0,'お祝い',0));
 assert.equal(v.finance.pockets[2].id,4);
 assert.deepEqual(v.finance.rules.map(r=>r.id),[1,3]);
 assert.equal(coinsOnHand(v),22);
 assert(ledgerMonths(v).some(a=>a[2]===2&&a[3]===8));
 const bad=JSON.parse(JSON.stringify(v));bad.finance.rows.push(bad.finance.rows[0]);
 assert(!valid(bad));
 assert(!valid({...v,finance:{...v.finance,rules:[rule(2,100)]}}));
 const old=fresh();
 ledgerEntry(old,'salary',8,'給与',0,'2024-02-01');
 old.day=365;archiveLedger(old,'2025-01-01');assert.equal(old.finance.rows.length,1);
 old.day=366;archiveLedger(old,'2024-02-02');assert.equal(old.finance.rows.length,1);
 archiveLedger(old,'2025-01-01');assert.equal(old.finance.rows.length,0);
 assert.deepEqual(ledgerMonths(old),[['2024-02','salary',0,8,1,'給与']]);
 assert.equal(movingPrice('two','transfer'),5);
 assert.equal(movingPrice('house','transfer'),6);
 console.log('T419–421 first week, T428 exact balances, wallet priority, statements, retention and recovery OK');
}.toString()+')()')(assert);
