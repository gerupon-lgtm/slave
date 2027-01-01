// Exercise consultation, reopening, letter, arrival and the existing household model.
const fs=require('node:fs'),assert=require('node:assert/strict');
const files=['company','watch','calendar','social','offer','fan-mail','privacy','nyasa','fire','finance','work','career-fixture','living','cat-appearance','jigsaw','claws','match','housing','branch','branch-checks','goods','room-stories','quiz','guests','moments','daily','model','kitchen'];
const code=files.map(id=>fs.readFileSync(__dirname+'/src/'+id+'.js','utf8')).join('\n');
new Function('assert',code+'\n('+function check(){
 const copy=x=>JSON.parse(JSON.stringify(x));
 const ensure=v=>assert(valid(copy(v)),JSON.stringify([v.day,v.work,v.budget,v.relocation]));
 function game(grades='SS'){
  const v=fresh();v.day=78;v.diary.mornings=77;v.clock=77*86400+25200;
  v.budget={...wallet(v),coins:100,offer:3};
  careerFixture(v,grades);checkTransfer(v);ensure(v);return v;
 }
 function choose(v,act,arg){
  assert(branchChoose(v,act,arg),act+' '+arg);ensure(v);
 }
 function review(v,role='same'){
  choose(v,'open');choose(v,'conditions');
  if(v.budget.branch.kind!=='lead')assert(!branchChoose(v,'select','lead'));
  choose(v,'select',role);
  choose(v,'conditions');assert.equal(v.budget.branch.manager,role==='lead');
  choose(v,'select',role);
  const ids=properties(v,true);
  choose(v,'view',ids[0]);
  if(branchLocal(v.budget)){
   assert.deepEqual(ids,['house']);choose(v,'room','2');
   const held=copy(v.budget.branch);checkTransfer(v);choose(v,'open');
   assert.deepEqual(v.budget.branch,held);
   choose(v,'homes');choose(v,'view',ids[0]);
  }
  choose(v,'confirm');
  assert.equal(workInfo(v).rank,'主任');
  assert(!v.relocation);
 }
 function arrive(v){
  const initial=wallet(v).coins,fee=movingPrice(v.relocation.to,'transfer');
  relocatePhase(v.relocation,'depart');ensure(v);arriveHome(v);ensure(v);
  arriveHome(v);assert.equal(wallet(v).coins,initial-fee);
  assert(!v.budget.offer&&!v.budget.branch);
  relocatePhase(v.relocation,'settled');assert(housingChoice(v,'home'));ensure(v);
  tickHousing(v,.7);assert(!v.relocation);ensure(v);
 }
 for(const [grades,kind] of [['DD','poor'],['AA','support'],['SA','support'],['AS','support'],['SS','lead']]){
  const v=game(grades);
  assert.equal(v.budget.branch.kind,kind);
  assert(!beginRelocation(v,'house','transfer'));
  review(v);choose(v,'accept');assert.equal(v.budget.branch.step,'letter');
  assert.equal(v.budget.coins,100);arrive(v);
  assert.equal(workInfo(v).rank,'主任');assert(!careerInfo(v).manager);
  assert.equal(v.budget.coins,94);assert.equal(dwelling(v).rent,1);assert.equal(fireProjection(v).cashDays,94n);
  assert(tomorrow(v,true));ensure(v);assert.equal(v.budget.lastRent,1);
 }
 const city=game('BB');
 assert(!city.budget.branch);review(city);choose(city,'accept');arrive(city);
 assert(!city.budget.rural);assert.equal(residences.house.rent,6);
 const no=game();choose(no,'open');choose(no,'decline');
 assert.equal(no.budget.nextOffer,no.day+10);assert.equal(no.work.career.declined,20);
 assert.equal(careerRecommendation(no),'');assert.equal(no.budget.coins,100);
 const late=game('SS');late.residence='house';ensure(late);assert.equal(dwelling(late).rent,6);
 review(late,'lead');late.budget.coins=5;
 assert(!branchChoose(late,'accept'));assert(!late.relocation);late.budget.coins=100;
 choose(late,'accept');assert.equal(workInfo(late).rank,'主任');assert.equal(late.budget.coins,100);
 const cancel=copy(late);assert(housingChoice(cancel,'cancel'));ensure(cancel);tickHousing(cancel,.7);ensure(cancel);
 assert(!cancel.budget.branch&&!cancel.budget.offer);assert.equal(cancel.budget.coins,100);
 assert.equal(workInfo(cancel).rank,'主任');assert.equal(dwelling(cancel).rent,6);
 const retired=copy(late);assert(fireChoice(retired,'cancel-transfer'));ensure(retired);
 assert(!retired.budget.branch&&!retired.relocation);
 arrive(late);assert.equal(dwelling(late).rent,1);assert.equal(workInfo(late).rank,'課長');assert.equal(workInfo(late).base,15);
 assert.equal(late.work.service,20);assert.equal(careerInfo(late).dutyLeft,20);
 late.budget.nextOffer=late.day;checkTransfer(late);assert(!late.budget.offer);
 const order=v=>installGoods(v,'basket','',()=>.9,0,'packed',null,true);
 const shipped=game('AA');assert(order(shipped));review(shipped);choose(shipped,'accept');arrive(shipped);
 const item=shipped.closet.items[0],due=parcelDay(shipped,item);
 assert.equal(due,shipped.day+2);
 assert(tomorrow(shipped,true));ensure(shipped);assert.equal(advanceOrders(shipped,'office'),'');
 assert(tomorrow(shipped,true));ensure(shipped);assert(advanceOrders(shipped,'office'));ensure(shipped);
 assert.equal(item.ship,'in');
 const bad=game();bad.budget.branch.manager=true;assert(!valid(bad));
 const legacy=game('BB');branchTrial(legacy,'poor');ensure(legacy);
 console.log('転勤　査定別の打診・保留・内見・辞令・取消・退職・二階級特進・家計・配送・保存 OK');
}+')()')(assert);
