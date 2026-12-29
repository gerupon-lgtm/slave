// Assignment planning, handoff to payroll, and the same JSON load used in play.
const fs=require('node:fs'),assert=require('node:assert/strict');
const ids='company watch calendar social offer fan-mail privacy nyasa fire finance work career-fixture sales-data living cat-appearance jigsaw claws match housing branch goods room-stories quiz guests moments daily model kitchen'.split(' ');
const code=ids.map(id=>fs.readFileSync(__dirname+'/src/'+id+'.js','utf8')).join('\n');
new Function('assert','Math',code+'\n('+function check(){
 const copy=x=>JSON.parse(JSON.stringify(x));
 const ensure=v=>assert(valid(copy(v)),JSON.stringify([v.day,v.work]));
 const game=()=>{
  const v=fresh();v.work=freshWork();v.budget={...wallet(v),coins:400};return v;
 };
 // A desk holds one item. Moving the last copy clears its previous spot.
 const cabinet=game();
 assert(!careerPlace(cabinet,'home','mug'));
 cabinet.day=36;cabinet.clock=35*86400+7*3600;cabinet.diary.mornings=35;
 careerFixture(cabinet,'SS');
 const awards=cabinet.work.career.history;
 delete awards[0].awardVersion; // previously earned a mug and now also a shield
 const payroll=JSON.stringify(awards);
 assert.deepEqual(careerCollection(cabinet),{mug:1,shield:2,pen:0});
 assert(careerPlace(cabinet,'home','mug'));
 assert(careerPlace(cabinet,'office','mug'));
 assert.equal(careerDisplay(cabinet,'home'),null);
 assert(!careerPlace(cabinet,'home','pen'));
 assert(!careerPlace(cabinet,'porch','mug'));
 const bad=copy(cabinet);
 for(const desks of [{home:'mug',office:'mug'},{home:'pen'},{office:'fake'},null,[],{bad:'mug'}]){
  bad.awardDesks=desks;assert(!valid(bad));
 }
 assert(careerPlace(cabinet,'home','shield'));
 assert(careerPlace(cabinet,'office','shield'));
 assert.deepEqual(cabinet.awardDesks,{home:'shield',office:'shield'});
 ensure(cabinet);
 assert(tomorrow(cabinet,true));ensure(cabinet);
 const restored=copy(cabinet);
 assert.deepEqual(restored.awardDesks,{home:'shield',office:'shield'});
 assert(careerPlace(restored,'home','shield'));assert(careerPlace(restored,'office','shield'));
 assert(!Object.hasOwn(restored,'awardDesks'));ensure(restored);
 assert.equal(JSON.stringify(restored.work.career.history),payroll);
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
 // The first draw chooses from the same count, never an extra job.
 for(const [chance,count] of [[0,2],[.2,3],[.8,4]]){
  const seen=new Set();
  for(let i=0;i<32;i++){
   const draws=[chance,i/32];
   const {week}=salesInit(game(),()=>draws.shift());
   assert(!draws.length);
   assert(week&3);seen.add(week);
   const booked=game();booked.work.leave=1;
   assert(planLeave(booked,2));
   const leaveDraws=[chance,i/32];
   assert(salesInit(booked,()=>leaveDraws.shift()).week&5);
  }
  assert.deepEqual(seen,new Set([...masks].filter(mask=>(mask&3)&&mask.toString(2).replaceAll('0','').length===count)));
 }
 const intro=game(),draws=[0,.999];
 assert(workBegin(intro,true));
 assert.equal(salesPlan(intro,()=>draws.shift()??.5),null);
 assert(workEnd(intro));assert(tomorrow(intro,true));
 const second=copy(intro);
 assert(workBegin(second,true));assert(salesPlan(second,()=>.5));
 assert.equal(second.work.sales.week,intro.work.sales.week);ensure(second);
 // After a save made on an older version, even two quiet days stay quiet.
 intro.work.sales.week=0b10100;
 const prior=copy(intro);
 assert(workBegin(prior,true));assert.equal(salesPlan(prior,()=>.5),null);ensure(prior);
 assert.equal(prior.work.sales.week,0b10100);
 // No existing plan: one shift of service leaves one chance. Veteran
 // saves without sales history retain the original unrestricted draw.
 const missed=game();
 workEngaged(missed);assert(tomorrow(missed,true));
 assert.equal(missed.work.service,1);assert(salesInit(copy(missed),()=>0).week&2);
 workEngaged(missed);assert(tomorrow(missed,true));
 assert.equal(missed.work.service,2);assert.equal(salesInit(missed,()=>0).week,salesWeek(()=>0));
 // Include the last two weekdays when drawing the next week. No reroll
 // of the number of jobs, even after an old week ending in two blank days.
 for(let previous=0;previous<=31;previous++){
  for(const [chance,count] of [[0,2],[.2,3],[.8,4]]){
   for(const position of [0,.25,.5,.75,.999]){
    const sample=[chance,position];
    const week=salesWeek(()=>sample.shift(),previous);
    assert.equal(week.toString(2).replaceAll('0','').length,count);
    const days=week<<2|previous>>3;
    for(let d=0;d<5;d++)assert((days>>d)&7);
   }
  }
 }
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
   assert(!quietShift(v));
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
   assert.equal(quietShift(v),!j);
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
 // The same customer can call about a real order, then ask for us again.
 // The solution to a customer issue does not replace the original delivery.
 const customer=game();
 function office(v,random=()=>.1){
  while(!workInfo(v).duty||v.work.slot===2)assert(tomorrow(v,true));
  assert(workBegin(v,true));salesInit(v).week=27;
  const j=salesPlan(v,random);
  workAdvance(v,j.at);assert(salesOffer(v));ensure(v);
  return j;
 }
 function complete(v,result){
  if(result)assert(salesBegin(v));
  assert(salesResolve(v,result));assert(!salesResolve(v,result));ensure(v);
  assert(workEnd(v));assert(tomorrow(v,true));ensure(v);
 }
 assert.equal(office(customer).id,'sales');
 const rejected=copy(customer);
 complete(rejected,{score:0});assert(!rejected.work.sales.inquiry);
 complete(customer,{score:3,shop:2,qty:2000,price:2});
 assert.equal(office(customer).id,'proof');
 complete(customer,{score:2});
 // p.chain remains live, but the draw goes to the sales group.
 const salesGroup=()=>.21;
 const callback=office(customer,salesGroup);
 assert.equal(callback.id,'call');assert.equal(callback.client,'麦日和');
 assert([5,13].includes(callback.caseId));
 const skipped=copy(customer),badReply=copy(customer);
 complete(skipped,null);assert(!skipped.work.sales.reorder);
 complete(badReply,{score:1});assert(!badReply.work.sales.reorder);
 assert(salesBegin(customer));
 callback.saved={v:1,id:'call',speed:1,elapsed:2,actions:[[1,'0']],visited:false,visitMs:null};
 ensure(customer);
 const resumedCall=copy(customer);
 assert.deepEqual(salesPlan(resumedCall,()=>assert.fail('changed customer')),callback);
 assert(salesResolve(resumedCall,{score:3}));assert(workEnd(resumedCall));
 assert(tomorrow(resumedCall,true));ensure(resumedCall);
 assert.equal(resumedCall.work.sales.reorder,'麦日和');
 assert.deepEqual(resumedCall.work.sales.calls,[callback.caseId]);
 // A routine inspection followed by an inspection for the bakery used
 // to put the same game on two consecutive work days.
 const pending=copy(resumedCall);
 pending.work.sales.recent.push('inspect');
 const originalOrder=copy(pending.work.sales.chain);
 for(let i=0;i<5;i++){
  const other=office(pending);
  assert.notEqual(other.id,'inspect');
  complete(pending,null);
  assert.deepEqual(pending.work.sales.chain,originalOrder);
 }
 assert.equal(office(pending).id,'inspect');
 assert(pending.work.sales.job.follow);
 assert.equal(office(resumedCall).id,'inspect');complete(resumedCall,{score:2});
 const stillShipping=copy(resumedCall);
 const memo=office(stillShipping,salesGroup);assert.equal(memo.id,'memo');
 assert.equal(memo.reorder,'麦日和');complete(stillShipping,null);
 assert(!stillShipping.work.sales.reorder);assert.equal(stillShipping.work.sales.chain.step,2);
 assert.equal(office(resumedCall).id,'route');complete(resumedCall,{score:2});
 assert(!resumedCall.work.sales.chain);
 // Wait until the first negotiation leaves the last five requests.
 assert.notEqual(office(resumedCall,()=>.55).id,'sales');complete(resumedCall,null);
 const returning=office(resumedCall,()=>.1);
 assert.equal(returning.id,'sales');assert.equal(returning.reorder,'麦日和');
 complete(resumedCall,{score:3,qty:1500,price:3,shop:2});
 assert.equal(resumedCall.work.sales.chain.shop,2);assert(!resumedCall.work.sales.reorder);
 // Even when the original puzzle seed repeats, the last three cases do not.
 const rotating=game(),seen=[];
 for(let i=0;i<8;i++){
  while(!workInfo(rotating).duty||rotating.work.slot===2)assert(tomorrow(rotating,true));
  assert(workBegin(rotating,true));
  const p=salesInit(rotating);p.week=27;
  const next=salesPlan(rotating,()=>.53);next.id='call';next.seed=75;
  workAdvance(rotating,next.at);assert(salesOffer(rotating));
  assert(!seen.slice(-3).includes(next.caseId));seen.push(next.caseId);
  complete(rotating,{score:1});
  assert.deepEqual(rotating.work.sales.calls,seen.slice(-3));
 }
 for(const invalid of [{calls:[1,1]},{calls:[15]},{calls:[0,1,2,3]},{inquiry:3},{reorder:'<bad>'}]){
  const x=copy(rotating);Object.assign(x.work.sales,invalid);assert(!valid(x));
 }
 console.log('PASS named repeat order, active call resume, last three cases, client validation');
 const warn=game();warn.day=36;warn.clock=35*86400+7*3600;warn.diary.mornings=35;
 careerFixture(warn,'',true);
 assert(workBegin(warn,true));salesInit(warn).week=27;
 const je=salesPlan(warn);workAdvance(warn,je.at);
 assert(salesOffer(warn));assert(je.warning);assert(!salesAttention(warn));
 const skip=copy(warn);assert(salesResolve(skip));assert.equal(careerInfo(skip).score,-4);ensure(skip);
 assert(salesBegin(warn));assert(salesResolve(warn,{score:0,minutes:2}));ensure(warn);
 assert.equal(careerInfo(warn).score,0);
 // An open v0.115.1 job has no level, practice data or elapsed wall time.
 // Simulate the old zero-point delegation and one-point memo win before
 // closing the first period. Resuming the next job must not regrade them.
 const old=game();
 for(let i=0;i<14;i++){
  if(workInfo(old).duty){
   assert(workBegin(old,true));
   if(i===0)assert(careerRecord(old,'pitch',0,true));
   if(i===1)assert(careerRecord(old,'memo',1));
   assert(workEnd(old));
  }
  assert(tomorrow(old,true));
 }
 const original=copy(careerInfo(old).history[0]);
 assert.equal(original.score,1);assert.equal(original.grade,'B');
 assert(workBegin(old,true));salesInit(old).week=27;
 const legacy=salesPlan(old,()=>.55);
 assert.equal(legacy.id,'cost');
 delete legacy.level;
 workAdvance(old,legacy.at);assert(salesOffer(old));assert(salesBegin(old));
 assert.equal(legacy.level,0); // accepted on this version
 delete legacy.level; // a separate case, already in play before updating
 legacy.saved={v:1,id:legacy.id,speed:1,elapsed:2,actions:[[1,'0']],visited:false,visitMs:null};
 ensure(old);
 const resumed=copy(old);
 const active=salesPlan(resumed,()=>assert.fail('rerolled a saved puzzle'));
 assert.deepEqual(active,legacy);
 assert.equal(active.status,'active');
 const invalid=copy(resumed);invalid.work.sales.job.saved.played=122;
 assert(!valid(invalid));invalid.work.sales.job.saved.played=2;ensure(invalid);
 invalid.work.sales.job.level=3;assert(!valid(invalid));
 const win={score:careerPoints[active.id],outcome:'win',minutes:9,tenths:90};
 assert(salesResolve(resumed,win));assert(!salesResolve(resumed,win));
 assert.deepEqual(resumed.work.sales.practice[active.id],{level:1,streak:1,best:[90,0,0]});
 assert(workEnd(resumed));assert(tomorrow(resumed,true));ensure(resumed);
 assert.deepEqual(careerInfo(resumed).history[0],original);

 // Isolate repeated proof jobs with linked orders. Streak and personal
 // best are per game. A delegation costs one point and is not an attempt.
 const practice=game();
 function proofJob(level,outcome,tenths){
  while(!workInfo(practice).duty||practice.work.slot===2)assert(tomorrow(practice,true));
  assert(workBegin(practice,true));
  const p=salesInit(practice);p.week=27;
  p.recent=[]; // Practice fixture skips intervening unrelated jobs.
  p.chain={qty:2000,price:2,day:practice.day,step:0};
  const j=salesPlan(practice,()=>.1);
  assert.equal(j.id,'proof');assert.equal(j.level,level);
  workAdvance(practice,j.at);assert(salesOffer(practice));
  if(outcome==='delegate'){
   assert(salesResolve(practice));
   assert.deepEqual(careerInfo(practice).jobs.at(-1),{day:practice.day,kind:'proof',points:-1,delegated:true});
  }else{
   assert(salesBegin(practice));
   const score={win:2,partial:1,timeout:-1,loss:-1}[outcome];
   assert(salesResolve(practice,{score,outcome,minutes:Math.ceil(tenths/10),tenths}));
  }
  assert(workEnd(practice));assert(tomorrow(practice,true));ensure(practice);
  return copy(practice.work.sales.practice.proof);
 }
 assert.deepEqual(proofJob(0,'win',170),{level:1,streak:1,best:[170,0,0]});
 const two=proofJob(1,'win',200);
 assert.deepEqual(two,{level:2,streak:2,best:[170,200,0]});
 assert.deepEqual(proofJob(2,'delegate'),two);
 assert.deepEqual(proofJob(2,'win',240),{level:2,streak:3,best:[170,200,240]});
 assert.deepEqual(proofJob(2,'win',255),{level:2,streak:4,best:[170,200,240]});
 assert.deepEqual(proofJob(2,'win',215),{level:2,streak:5,best:[170,200,215]});
 assert.deepEqual(proofJob(2,'partial',120),{level:2,streak:0,best:[170,200,215]});
 assert.deepEqual(proofJob(2,'timeout',300),{level:1,streak:0,best:[170,200,215]});
 assert.deepEqual(proofJob(1,'loss',80),{level:0,streak:0,best:[170,200,215]});
 assert.deepEqual(proofJob(0,'loss',100),{level:0,streak:0,best:[170,200,215]});
 for(const bad of [{level:3},{streak:-1},{best:[100,200]},{best:[0,0,601]}]){
  const broken=copy(practice);
  Object.assign(broken.work.sales.practice.proof,bad);
  assert(!valid(broken));
 }

 // Three real review cycles, including six weekly draws, home/office days
 // and linked orders. Only outcomes are simulated. The local Math parameter
 // also seeds the weekend draws in nextSales, without changing global Math.
 function simulate(outcomes){
  let seed=226;
  Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const sample=game();
  let count=0;
  for(let i=0;i<42;i++){
   if(workInfo(sample).duty){
    assert(workBegin(sample,true));
    const j=salesPlan(sample);
    if(j)assert(!sample.work.sales.recent.includes(j.id));
    if(j){
     workAdvance(sample,j.at);assert(salesOffer(sample));
     const outcome=outcomes(count++);
     if(outcome==='delegate')assert(salesResolve(sample));
     else{
      assert(salesBegin(sample));
      const score={win:careerPoints[j.id],partial:1,timeout:-1}[outcome];
      const minutes=outcome==='timeout'?30:12;
      assert(salesResolve(sample,{score,outcome,minutes,qty:2000,price:2,tenths:minutes*10}));
     }
    }
    assert(workEnd(sample));
   }
   assert(tomorrow(sample,true));ensure(sample);
  }
  assert.equal(sample.work.service,30);
  return careerInfo(sample).history.map(review=>[review.jobs.length,review.score,review.grade]);
 }
 const steady=simulate(i=>i%5===4?'delegate':i%3===1?'partial':'win');
 const pattern=['wpwwdw','wpwdwt','wpdtwpd'].join('');
 const mixed=simulate(i=>({w:'win',p:'partial',d:'delegate',t:'timeout'})[pattern[i]]);
 assert.deepEqual(steady,[[6,9,'S'],[6,9,'S'],[7,10,'S']]);
 assert.deepEqual(mixed,[[6,9,'S'],[6,6,'A'],[7,4,'B']]);
 console.log('PASS legacy mid-job save, practice levels, per-level best and 30-shift reviews',steady,mixed);
 console.log('PASS 10,000 week draws, 15 job kinds, 84 days, transaction handoffs, duplicate results, validation, warning and delegation');
}.toString()+')(assert)')(assert,Object.create(Math));
