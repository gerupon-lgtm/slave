// Integration tests for the shared ledger and game-only SNS, markets and retirement.
const fs=require('node:fs'),assert=require('node:assert/strict');
const files=['company','calendar','social','offer','fan-mail','privacy','nyasa','fire','watch','finance','work','living','cat-appearance','jigsaw','claws','match','housing','goods','room-stories','quiz','guests','moments','daily','model','kitchen'];
new Function('assert','jpHolidays',files.map(file=>fs.readFileSync(__dirname+'/src/'+file+'.js','utf8')).join('\n')+'\n('+function verify(){
 const copy=v=>JSON.parse(JSON.stringify(v)),jan='2027-01-31',feb='2027-02-01';
 const freshCash=n=>{const v=fresh();v.budget={...wallet(v),coins:n};return v};
 const check=v=>assert(valid(copy(v)),JSON.stringify([v.day,v.fire,v.work?.service]));
 const rule=(source,id,value,percent=false)=>({source,id,value,percent,stop:false,active:true});
 // T343–348. Credits are already part of the balance. Re-reading a month,
 // paying for an item or closing a pocket must not issue a second reward.
 const v=freshCash(0);
 for(let i=0;i<16;i++){
  v.budget.coins+=10;
  ledgerEntry(v,'salary',10,'給与',0,jan);
 }
 creditSocial(v,150,'動画',jan,1);
 creditOffer(v,8,'取材',jan,1);
 creditOffer(v,24,'CM',jan,1);
 const info=monthlyIncome(v,'2027-01');
 assert.deepEqual([info.salary,info.days,info.cats[0].total,info.cats[0].difference],[160,16,182,22]);
 assert(settleMonths(v,feb));assert(!settleMonths(v,feb));
 assert.deepEqual(v.finance.first,[{id:1,date:'2027-01'}]);
 assert.equal(coinsOnHand(v),342);assert(savePocket(v,0,'もなか用',0));
 assert(transferCoins(v,1,30,true,feb));assert.equal(coinsOnHand(v),342);
 assert(payPurchase(v,5,'猫用品',{id:1,amount:5}));
 assert.equal(v.finance.pockets[0].coins,25);assert(closePocket(v,1));
 assert.equal(wallet(v).coins,337);assert.deepEqual(monthlyIncome(v,'2027-01'),info);
 check(v);
 const cast=freshCash(0);
 ledgerEntry(cast,'salary',160,'給与',0,jan);cast.budget.coins=160;
 for(const [n,i] of [[100,1],[90,2],[80,0],[80,2]])assert(creditOffer(cast,n,'共演',jan,i));
 assert.equal(coinsOnHand(cast),510);settleMonths(cast,feb);
 assert.deepEqual(cast.finance.first,[{id:2,date:'2027-01'}]);check(cast);
 // T349–353. Fixed savings apply once per deposit, not per post or per month.
 const pool=freshCash(20);savePocket(pool,0,'旅行',0);
 configureRule(pool,rule('social',1,2));
 for(const date of [jan,feb])creditSocial(pool,7,'投稿',date,1);
 finishSocial(pool,{date:jan,coins:14,views:10000},'2027-02-02');
 assert.equal(pool.finance.pockets[0].coins,2);
 assert.equal(pool.finance.reports[0].saved,2);
 assert.equal(monthlyIncome(pool,'2027-01').cats[0].total,7);
 assert.equal(monthlyIncome(pool,'2027-02').cats[0].total,7);
 assert.equal(coinsOnHand(pool),34);check(pool);
 for(const rev of [false,true]){
  const z=freshCash(9);
  savePocket(z,0,'FIRE',0);savePocket(z,0,'猫用',0);
  configureRule(z,rule('salary',1,6));configureRule(z,rule('social',2,3));
  if(rev)z.finance.rules.reverse();
  allocatePay(z,{salary:8,social:3},feb);
  assert.deepEqual(z.finance.pockets.map(p=>p.coins),rev?[4,3]:[6,1]);
  assert.equal(wallet(z).coins,2);check(z);
 }
 // T355. Spending and purchasing funds consume ordinary coins first.
 const r=freshCash(6);creditOffer(r,4,'協力',jan,1);assert(payCoins(r,2,'猫缶'));
 assert.equal(availableSocial(r),4);nyasaCalendar(r,jan);
 assert(nyConfirm(r,nyQuote(r,0,'buy',5n),jan));
 assert.equal(availableSocial(r),3);
 assert(nyConfirm(r,nyQuote(r,0,'sell',BigInt(r.nyasa.funds[0].units)),jan));
 assert.equal(availableSocial(r),3);
 assert(!reserveMove(r,4));assert(!reserveMove(r,4,[{id:0,amount:2},{id:0,amount:2}]));
 assert(reserveMove(r,4,[{id:0,amount:4}]));
 assert.deepEqual([moveReserve(r),r.finance.reserve.social,coinsOnHand(r),wallet(r).coins],[4,3,8,4]);
 creditOffer(r,1,'追加',feb,1);
 assert.equal(availableSocial(r),1);assert.equal(r.finance.reserve.social,3);
 assert(payReservedMove(r,4));assert(!payReservedMove(r,4));
 assert.equal(coinsOnHand(r),5);check(r);
 // Exact integer percentages, including values above Number.MAX_SAFE_INTEGER.
 const z=freshCash(0),large='999999999999999999999999';
 savePocket(z,0,'余裕',0);configureRule(z,rule('offer',1,30,true));
 creditOffer(z,large,'案件',jan,1);
 assert.equal(z.finance.pockets[0].coins,String(BigInt(large)*30n/100n));check(z);
 // T423–424. Only a game-day close can grow posts, even across DST.
 const tz='America/New_York',start=Date.parse('2027-03-13T18:00Z');
 assert.equal(calendarDate(Date.parse('2027-03-14T05:00Z'),tz),'2027-03-14');
 assert.equal(calendarDate(Date.parse('2027-03-15T04:00Z'),tz),'2027-03-15');
 const g=freshCash(16);assert(chooseStart(g,'2027-03-13'));calendarTick(g,start,tz);socialState(g,start,g.calendar.date);
 assert(watchRecord(g,watchHome(g,'hand'),'photo'));
 const draft=socialCreate(g,0);
 assert(socialSpend(g,draft,10,10));assert(socialPublish(g,draft,()=>.002,'crop'));
 const end=start+180*86400000;
 const before=copy(g.social);
 calendarTick(g,end,tz);check(g);assert.deepEqual(g.social,before);
 assert.equal(wallet(g).coins,16);assert.equal(g.day,1);assert.equal(g.nyasa.day,1);
 assert(tomorrow(g,true));check(g);
 const previous=copy(g),post=g.social.posts[0];
 assert.equal(g.finance.reports.length,1);
 assert.equal(wallet(g).coins,22+socialReward(0,post.views,1));
 assert.equal(g.day,2);assert.equal(g.nyasa.day,2);
 assert(!calendarTick(g,end-86400000,tz));assert(!calendarTick(g,end,tz));
 assert.deepEqual(g,previous);
 // A calendar date reached by air travel alone is not an extra closing.
 const a=freshCash(0),t=Date.parse('2027-01-31T19:00Z');
 calendarTick(a,t,'Europe/London');socialState(a,t,a.calendar.date);
 calendarTick(a,t+1,'Asia/Tokyo');
 assert.equal(a.social.date,jan);assert.equal(a.social.report,null);
 assert.equal(coinsOnHand(a),0);check(a);
 console.log('Monthly pay and joint appearances, exact savings, SNS reserves, NYASA, DST, 180-day pause, travel and rollback OK');
}.toString()+')()')(assert,require('./src/holidays.json').holidays);
