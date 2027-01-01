// Assignment planning, handoff to payroll, and the same JSON load used in play.
const fs=require('node:fs'),assert=require('node:assert/strict');
const ids='company watch calendar social offer fan-mail privacy nyasa fire finance work career-fixture sales-data living cat-appearance jigsaw claws match housing branch goods room-stories quiz guests moments daily model kitchen'.split(' ');
const code=ids.map(id=>fs.readFileSync(__dirname+'/src/'+id+'.js','utf8')).join('\n');
new Function('assert','Math',code+'\n('+function check(){
 const copy=x=>JSON.parse(JSON.stringify(x));
 const ensure=v=>assert(valid(copy(v)),JSON.stringify([v.day,v.work]));
 const v=fresh('もなか');
 assert(chooseStart(v,'2026-04-06'));ensure(v);
 const w=v.work??=freshWork();
 workEngaged(v,true);assert(!workInfo(v).credit);
 const original=copy(v);
 const old=copy(v);old.work.study=40;ensure(old);assert(tomorrow(old,true));ensure(old);assert.equal(old.work.learn.minutes[0],40);
 const q=eveningInfo(v);assert(q.credit);assert.deepEqual(v,original);
 assert(tomorrow(v,true));ensure(v);
 assert.equal(v.work.service,1);
 assert.equal(careerInfo(v).score,careerInfo({ ...original,work:q }).score);
 assert.equal(workInfo(v).base,8);
 for(let i=0;i<5;i++){
  learning(v.work).subject=i;
  assert(workChange(v,'tick-study-10'));ensure(v);
 }
 assert.equal(workInfo(v).remaining,130);
 assert(tomorrow(v,true));ensure(v);
 assert.deepEqual(v.work.learn.minutes,[10,10,10,10,10]);
 assert(!startTest(v,0));
 const l=learning(v.work);
 l.minutes=[3000,1500,1500,1500,1500];
 assert.equal(editTime(v,3),150);assert.equal(editTime(v,0),10);
 assert(!startTest(v,1));
 const balance=wallet(v).coins;
 for(const id of [-1,0,1,2,3,4,5]){
  const n=Math.max(0,id);
  assert(startTest(v,n));assert(!startTest(v,n));ensure(v);
  for(let step=0;step<3;step++){
   const e=copy(l.exam),answer=(e.order>>step)&1;
   const result=markTest(v,n,step,id<0?1-answer:answer);
   assert.equal(result.done,step===2);
   assert(!markTest(v,n,step,answer));ensure(v);
  }
  assert.equal(licensed(v,n),id>=0);
  if(id>=0)assert(!startTest(v,n));
 }
 assert.equal(wallet(v).coins,balance-7);
 assert.equal(workInfo(v).allowance,3);
 assert.equal(workInfo(v).base,11);
 while(v.work.service<9||!workInfo(v).duty){assert(tomorrow(v,true));ensure(v)}
 assert.equal(eveningInfo(v).promotion,'主任');
 assert(setPromotionChoice(v,true));
 while(v.work.service<20){assert(tomorrow(v,true));ensure(v)}
 assert.equal(workInfo(v).rank,'平社員');assert.equal(v.work.leave,2);
 assert(setPromotionChoice(v,false));
 while(v.work.service<21){assert(tomorrow(v,true));ensure(v)}
 assert.equal(workInfo(v).rank,'主任');assert.equal(workInfo(v).base,13);
 assert.equal(v.work.letters.length,1);
 for(const bad of [{badges:64},{minutes:[-10,0,0,0,0]},{exam:{id:1,step:0,correct:0,order:0}}]){
  const corrupt=copy(v);Object.assign(corrupt.work.learn,bad);assert(!valid(corrupt));
 }
 console.log('PASS automatic shift, preview, study, 6 exams, fee, allowance, failure, hold to day 20, resume and save');
}.toString()+')(assert)')(assert,Object.create(Math));
