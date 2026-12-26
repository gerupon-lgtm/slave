// Run the actual day transition, including payroll, offered moves, the
// calendar, the market and the household's JSON save validator.
const fs=require('node:fs'),assert=require('node:assert/strict');
const files=['company','watch','calendar','social','offer','fan-mail','privacy','nyasa','fire','finance','work','living','cat-appearance','jigsaw','claws','match','housing','goods','room-stories','quiz','guests','moments','daily','model','kitchen'];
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
 // T180–181, T289: the application day's promotion, bonus and new leave survive.
 v=worker(59);v.work.leave=0;workEngaged(v);
 const before=v.budget.coins;retire(v);
 assert.equal(v.budget.coins-before,55); // 10+20-2, then two holidays and one paid leave at 11-2.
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
 assert.equal(workInfo(back).place,'在宅');assert.equal(workInfo(back).salary,9);assert.equal(back.budget.coins,0);
 assert.equal(workInfo(back).untilRank,7);assert.equal(workInfo(back).untilLeave,10);
 const commute=copy(back);assert(workChange(commute,'change'));assert(workChange(commute,'tick-overtime-120'));
 night(commute);assert.equal(commute.work.service,24);assert.equal(commute.budget.coins,9);
 for(let i=0;i<7;i++){workEngaged(back);night(back)}
 assert.equal(back.budget.coins,49);assert.equal(back.work.service,28);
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
 console.log('FIRE　試算・転勤・有休の自動消化・不足保留・手伝い・復職５回・給与と資産の復元 OK');
}.toString()+')()')(assert);
