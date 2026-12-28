// Assignment planning, handoff to payroll, and the same JSON load used in play.
const fs=require('node:fs'),assert=require('node:assert/strict');
const ids='company watch calendar social offer fan-mail privacy nyasa fire finance work career-fixture sales-data living cat-appearance jigsaw claws match housing branch goods room-stories quiz guests moments daily model kitchen'.split(' ');
const code=ids.map(id=>fs.readFileSync(__dirname+'/src/'+id+'.js','utf8')).join('\n');
new Function('assert',code+'\n('+function check(){
 const copy=x=>JSON.parse(JSON.stringify(x));
 const ensure=v=>assert(valid(copy(v)),JSON.stringify([v.day,v.work]));
 const game=()=>{
  const v=fresh();v.work=freshWork();v.budget={...wallet(v),coins:400};return v;
 };
 let state=31;
 const roll=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
 const masks=new Set(),counts=[0,0,0,0,0];
 for(let i=0;i<10000;i++){
  const week=salesWeek(roll);masks.add(week);
  const n=week.toString(2).replaceAll('0','').length;
  assert(n>=2&&n<=4);assert(!(week&(week>>1)&(week>>2)));counts[n]++;
 }
 for(const [n,target] of [[2,2000],[3,6000],[4,2000]])assert(Math.abs(counts[n]-target)<160);
 assert(masks.has(27));
 let recent=[];
 const kinds=new Set();
 for(let i=0;i<3000;i++){
  const id=salesPick(recent,roll);
  assert(!recent.includes(id));kinds.add(id);recent=[...recent.slice(-4),id];
 }
 assert.deepEqual([...kinds].sort(),Object.keys(careerPoints).sort());
 const v=game();ensure(v);
 for(let i=0;i<84;i++){
  const w=workInfo(v);
  if(!w.duty)assert(!salesPlan(v,roll));
  else{
   assert(workBegin(v,true));const j=salesPlan(v,roll);
   assert.deepEqual(j,salesPlan(copy(v),roll));ensure(v);
   if(j){
    workAdvance(v,j.at);
    assert(salesOffer(v));ensure(v);assert(!salesOffer(v));
    if(i%3){
     assert(salesBegin(v));ensure(v);
     j.saved={v:1,id:j.id,speed:1,elapsed:1.5,actions:[[.75,'0']],visited:false,visitMs:null};
     ensure(v);
     const broken=copy(v);broken.work.sales.job.saved.actions=[[200,'0']];assert(!valid(broken));
     const result={score:careerPoints[j.id],minutes:40,qty:2000,price:2,cameo:!v.work.desk.office};
     assert(salesResolve(v,result));assert.equal(workClock(v),j.at+30);
     assert(!salesResolve(v,result));
    }else assert(salesResolve(v));
    assert(!salesResolve(v));assert.equal(careerInfo(v).jobs.at(-1).delegated,i%3===0);
    assert.equal(salesPlan(v,roll).status,'done');
   }
   assert(workEnd(v));ensure(v);
  }
  assert(tomorrow(v,true));ensure(v);
 }
 assert.equal(v.work.service,60);assert.equal(v.work.career.history.length,6);
 const order=game();
 for(const id of ['sales','proof','inspect','route']){
  while(!workInfo(order).duty)assert(tomorrow(order,true));
  assert(workBegin(order,true));salesInit(order).week=27;
  if(order.work.slot===2){
   assert(!salesPlan(order));assert(workEnd(order));assert(tomorrow(order,true));assert(workBegin(order,true));
  }
  const j=salesPlan(order,()=>.1);
  if(id==='sales')j.id='sales';
  else{assert(j.follow);assert.equal(order.work.sales.chain.qty,1500)}
  assert.equal(j.id,id);workAdvance(order,j.at);assert(salesOffer(order));
  if(id==='proof')assert(salesResolve(order));
  else{
   assert(salesBegin(order));
   assert(salesResolve(order,{score:0,minutes:6,qty:1500,price:2}));
  }
  assert(workEnd(order));ensure(order);assert(tomorrow(order,true));ensure(order);
 }
 assert.equal(order.work.sales.chain,null);
 const warn=game();warn.day=36;warn.clock=35*86400+7*3600;warn.diary.mornings=35;
 careerFixture(warn,'',true);
 assert(workBegin(warn,true));salesInit(warn).week=27;
 const je=salesPlan(warn);workAdvance(warn,je.at);
 assert(salesOffer(warn));assert(je.warning);assert(!salesAttention(warn));
 const skip=copy(warn);assert(salesResolve(skip));assert.equal(careerInfo(skip).score,-4);ensure(skip);
 assert(salesBegin(warn));assert(salesResolve(warn,{score:0,minutes:2}));ensure(warn);
 assert.equal(careerInfo(warn).score,0);
 console.log('PASS 10,000 week draws, 15 job kinds, 84 days, transaction handoffs, duplicate results, validation, warning and delegation');
}.toString()+')(assert)')(assert);
