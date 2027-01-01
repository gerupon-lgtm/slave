// Run the actual day transition, including payroll, offered moves, the
// calendar, the market and the household's JSON save validator.
const fs=require('node:fs'),assert=require('node:assert/strict');
const files=['company','watch','calendar','social','offer','fan-mail','privacy','nyasa','fire','finance','work','living','cat-appearance','jigsaw','claws','match','housing','goods','room-stories','quiz','guests','moments','daily','model','kitchen','nyasa-ui','fire-ui'];
const model=files.map(src=>fs.readFileSync(__dirname+'/src/'+src+'.js','utf8')).join('\n');
new Function('assert',model+'\n('+function verify(){
 const copy=v=>JSON.parse(JSON.stringify(v));
 function check(v){
  assert(valid(copy(v)),JSON.stringify({day:v.day,fire:v.fire,work:v.work,valid:[validWork(v),validFire(v),validNyasa(v),validFinance(v)]}));
 }
 function night(v){
  const before=workInfo(v),day=v.day;
  assert(tomorrow(v,true));check(v);
  assert.equal(v.day,day+1);
  return before;
 }
 function worker(n){
  const v=fresh('みかん');
  while(workInfo(v).service<n){workEngaged(v);night(v)}
  return v;
 }
 function retire(v){
  assert(fireChoice(v,'apply'));assert(!fireChoice(v,'apply'));check(v);
  const final=fireSchedule(v);
  night(v);
  while(v.fire.mode==='leave'){
   const prior=v.work.service,slot=v.work.slot,leave=v.work.leave;
   workEngaged(v);assert(!workInfo(v).duty);assert.equal(workInfo(v).remaining,360);
   assert.equal(workInfo(v).place,slot<5?'有休':'休日');
   assert(!workChange(v,'tick-overtime-120'));assert(!workChange(v,'approve-cat'));
   night(v);assert.equal(v.work.service,prior);
   assert.equal(v.work.leave,leave-Number(slot<5));
  }
  assert.equal(v.day,final.first);assert.equal(v.fire.mode,'off');
  assert.equal(v.work.leave,0);assert.equal(workInfo(v).salary,0);assert.equal(workInfo(v).remaining,480);
  assert(!wallet(v).offer);assert(!workChange(v,'start'));
 }
 // Retirement consolidates both a reserved day and an unused day.
 {
  const reserved=worker(20);
  while(reserved.work.slot)night(reserved);
  assert(planLeave(reserved,reserved.day+8,'cat'));check(reserved);
  assert.equal(reserved.work.leave,1);
  const planned=fireSchedule(reserved);assert.equal(planned.first,reserved.day+3);
  retire(reserved);assert.equal(reserved.day,planned.first);
 }
 // T275–279: projections never trade, never use all savings implicitly.
 let v=worker(1);
 v.budget.coins=180;
 assert(nyConfirm(v,nyQuote(v,1,'buy',120n)));
 const original=copy(v);
 assert.equal(fireProjection(v).cashDays,30n);
 assert.equal(fireProjection(v).totalDays,90n);
 assert.equal(fireProjection(v,[],30).totalDays,72n);
 for(const [drop,value] of [[0,90],[15,81],[30,72],[50,60]])assert.equal(fireProjection(v,[],drop).totalDays,BigInt(value));
 assert.deepEqual(v,original);
 assert(savePocket(v,0,'手を付けない',0));assert(transferCoins(v,1,20,true));
 assert.equal(fireProjection(v).cashDays,20n);assert.equal(fireProjection(v,[1]).cashDays,30n);
 for(const id of homeIds){
  const rent=residences[id].rent,home={...v,residence:id};
  assert.equal(fireProjection(home,[1]).totalDays,BigInt(Math.floor(180/rent)));
 }
 // Q34, T279. The price changes once as specified by each story, then
 // stays flat. The game's normal trade, distribution and settlement code runs.
 {
  const rate=nyRate;
  nyRate=()=>0;
  const week=v=>{for(let i=0;i<7;i++)night(v)};
  const home=worker(1);home.budget.coins=214;
  assert(nyConfirm(home,nyQuote(home,3,'buy',100n)));
  retire(home);assert.equal(wallet(home).coins,120);assert.deepEqual(fireWeeks(home),[]);
  assert.match(fireWeeksReport(home),/記録なし/);
  const day=home.day;
  for(const reinvest of [false,true]){
   const x=copy(home),f=x.nyasa.funds[3];
   f.reinvest=reinvest;f.price='10200000';
   assert(creditSocial(x,6,'ビュー報酬',financeDate(),1));assert(payCoins(x,2,'猫缶'));
   assert(savePocket(x,0,'もなか用',0));assert(transferCoins(x,1,8,true));
   assert.equal(fireWeeks(x)[0].cash,4n);
   week(x);
   const before=copy(x),[r]=fireWeeks(x);
   assert.equal(fireWeeks(x).length,1);assert(!r.partial);
   assert.equal(r.start,day);assert.equal(r.end,day+7);
   assert.equal(r.rent,14n);assert.equal(r.spent,16n);
   assert.equal(r.dividend,reinvest?0n:2n);assert.equal(r.cash,reinvest?-10n:-8n);
   assert.equal(r.total,-8n*nyScale);assert.equal(r.funds,reinvest?2n*nyScale:0n);
   assert.deepEqual(x,before);
   assert(reserveMove(x,4,[{id:1,amount:4}]));assert.deepEqual(fireWeeks(x),[r]);
   assert(payReservedMove(x,4));
   const [current,closed]=fireWeeks(x);
   assert(current.partial);assert.equal(current.cash,-4n);assert.deepEqual(closed,r);
  }
  const sale=copy(home);sale.nyasa.funds[3].price='7000000';
  assert(nyConfirm(sale,nyQuote(sale,3,'sell',3n*nyUnit)));
  week(sale);
  const [sold]=fireWeeks(sale);
  assert.equal(sold.income,0n);assert.equal(sold.sell,21n);
  assert.equal(sold.cash,7n);assert.equal(sold.total,-44n*nyScale);
  assert.match(fireWeeksReport(sale),/手持ちの収支　<b>＋7<\/b><br>総資産の増減　<b>−44<\/b>/);
  const plan=copy(home);assert(nySet(plan,1,3n));week(plan);
  const [saved]=fireWeeks(plan);
  assert.equal(saved.invest,3n);assert.equal(saved.cash,-17n);assert.equal(saved.total,-14n*nyScale);
  assert(nyConfirm(plan,nyQuote(plan,1,'buy',2n)));
  assert.match(fireWeeksReport(plan),/第2週（途中）/);
  assert.equal(fireWeeks(plan)[0].cash,-2n);assert.deepEqual(fireWeeks(plan)[1],saved);
  for(let i=0;i<4;i++)week(plan);
  assert.deepEqual(fireWeeks(plan).map(r=>r.week),[5,4,3,2]);
  assert.equal(fireWeeks(plan).at(-1).invest,5n);
  assert.deepEqual(fireWeeks(copy(plan)),fireWeeks(plan));
  const short=copy(plan);short.nyasa.days=short.nyasa.days.slice(-16);
  assert.deepEqual(fireWeeks(short).map(r=>r.week),[5,4]);
  assert.match(fireWeeksReport(short),/これより前は記録なし/);
  const huge=copy(home),income=10000000000000000002n;
  assert(creditOffer(huge,coinValue(income),'出演料',financeDate(),1));night(huge);
  assert.equal(fireWeeks(huge)[0].total,(income-2n)*nyScale);
  for(const field of ['finance','nyasa']){
   const missing=copy(plan);delete missing[field];assert.deepEqual(fireWeeks(missing),[]);
  }
  const missing=copy(plan);missing.finance.rows.pop();assert.deepEqual(fireWeeks(missing),[]);
  nyRate=rate;
 }
 // T180–181, T289: the application day's promotion, bonus and new leave survive.
 v=worker(59);v.work.leave=0;workEngaged(v);
 const before=v.budget.coins;retire(v);
 assert.equal(v.budget.coins-before,73); // 12+24-2, then two holidays and one paid leave at 15-2.
 assert.equal(workInfo(v).rank,'課長');assert.equal(v.work.service,60);
 for(const leaves of [0,1,2,3]){
  const a=worker(33);a.work.leave=leaves;
  assert.equal(a.work.slot,3);
  assert.deepEqual(fireSchedule(a).days,[[],['有休'],['有休','休日','休日','有休'],['有休','休日','休日','有休','有休']][leaves]);
  retire(a);
 }
 // T280–288, T293–294. A blocked night leaves every field unchanged.
 v=worker(23);retire(v);v.budget.coins=1;
 const pending=copy(v);
 assert(fireNeedsHelp(v));assert(!tomorrow(v,true));assert.deepEqual(v,pending);
 assert(!fireChoice(v,'help',2));assert(fireChoice(v,'help',1));check(v);
 assert(!fireNeedsHelp(v));v=copy(v);
 assert.equal(night(v).relief,1);assert.equal(v.budget.coins,0);assert.equal(workInfo(v).remaining,420);
 assert(workSpend(v,420));assert(!workSpend(v,10));check(v);
 for(let d=0;d<2;d++){
  assert(fireNeedsHelp(v));assert(fireChoice(v,'help',2));night(v);
  assert.equal(v.budget.coins,0);assert.equal(workInfo(v).remaining,360);assert.equal(v.work.service,23);
 }
 const house=copy(v);house.residence='house';
 assert(fireChoice(house,'help',6));night(house);assert.equal(workInfo(house).remaining,120);
 assert.equal(house.nyasa.days.at(-1)[3],6);
 const back=copy(v);assert(fireChoice(back,'return',2));assert(!fireChoice(back,'return',2));night(back);
 assert.equal(back.fire.returns,1);assert.equal(back.work.service,23);assert.equal(back.work.accrued,0);
 assert.equal(workInfo(back).place,'在宅');assert.equal(workInfo(back).salary,10);assert.equal(back.budget.coins,0);
 assert.equal(workInfo(back).untilRank,7);assert.equal(workInfo(back).untilLeave,10);
 const commute=copy(back);assert(workChange(commute,'change'));assert(workChange(commute,'tick-overtime-120'));
 night(commute);assert.equal(commute.work.service,24);assert.equal(commute.budget.coins,10);
 for(let i=0;i<7;i++){workEngaged(back);night(back)}
 assert.equal(back.budget.coins,56);assert.equal(back.work.service,28);
 assert.equal(workInfo(back).untilLeave,5);retire(back);
 assert(fireChoice(back,'return'));night(back);assert.equal(workInfo(back).untilLeave,10);
 workEngaged(back);night(back);workEngaged(back);night(back);
 assert.equal(workInfo(back).rank,'係長');assert.equal(workInfo(back).untilLeave,8);
 assert.equal(back.fire.returns,2);
 // Retirement never triggers a new message, nor erases a known cat.
 const known=fresh();assert(workChange(known,'start'));assert(workChange(known,'scene'));night(known);
 assert(workChange(known,'start'));night(known);assert(known.company.peer.spoken);
 retire(known);const contact=copy(known.company.peer);
 companyCalendar(known,'2099-10-05');assert.deepEqual(known.company.peer,contact);
 assert.equal(known.work.seen,1);
 // T290–292: repeated returns, no rank loss or repeated leave.
 v=worker(100);
 for(let i=1;i<=5;i++){
  retire(v);assert(fireChoice(v,'return'));night(v);
  assert.equal(v.fire.returns,i);assert.equal(workInfo(v).rank,'部長');
  assert.equal(workInfo(v).nextRank,'');assert.equal(v.work.service,100);assert.equal(v.work.accrued,0);
 }
 const invalid=copy(v);invalid.fire.help=7;assert(!valid(invalid));
 v=worker(3);assert(wallet(v).offer);
 const accepted=properties(v,true)[0];assert(beginRelocation(v,accepted,'transfer'));
 const moving=copy(v);moving.relocation.stage='depart';
 assert(!fireChoice(moving,'cancel-transfer'));assert(!fireChoice(v,'apply'));
 assert(fireChoice(v,'cancel-transfer'));assert(!v.relocation);assert(!v.budget.offer);check(v);
 console.log('FIRE　試算・４週の現金収支と総資産・転勤・有休の自動消化・不足保留・手伝い・復職５回・給与と資産の復元 OK');
}.toString()+')()')(assert);
