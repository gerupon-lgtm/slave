// Exercise the same work quotes, payee, JSON validator and overnight transition
// as the single-file game. No clock, real save or network required.
const fs=require('node:fs'),assert=require('node:assert/strict');
const files=['company','watch','calendar','social','offer','fan-mail','privacy','nyasa','fire','finance','work','career-fixture','living','cat-appearance','jigsaw','claws','match','housing','branch','goods','room-stories','quiz','guests','moments','daily','model','kitchen'];
const code=files.map(id=>fs.readFileSync(__dirname+'/src/'+id+'.js','utf8')).join('\n');
new Function('assert',code+'\n('+function check(){
 const copy=x=>JSON.parse(JSON.stringify(x));
 const ensure=v=>assert(valid(copy(v)),JSON.stringify([v.day,v.work,v.budget]));
 // A single assignment can still earn a prize, but cannot activate rate grading.
 const row=(kind,points,delegated=false)=>({kind,points,delegated});
 const job=row('order',2),big=row('sales',3),partial=row('order',1);
 const earned=(...jobs)=>({...careerTally(jobs),jobs,awardVersion:3});
 const legacy=({awardVersion,...rest})=>rest;
 const previous=earned(job,job,job,job);
 assert.equal(previous.grade,'S');assert.equal(previous.adjust,3);
 assert(!careerHonors([earned()]));
 assert.deepEqual(careerAchievement([]),{max:0,score:0,percent:0,excellent:0,special:0});
 assert.deepEqual(careerAchievement([row('call',-1,true)]),{max:3,score:-1,percent:-33,excellent:3,special:3});
 assert.deepEqual(careerAchievement(previous.jobs,'call'),{max:11,score:8,percent:73,excellent:9,special:10});
 assert.deepEqual(careerAchievement([],'memo'),{max:2,score:0,percent:0,excellent:2,special:2});
 const almost=earned(big,big,big,big,big,job,row('order',0));
 assert.deepEqual(careerAchievement(almost.jobs),{max:19,score:17,percent:89,excellent:15,special:18});
 assert.equal(careerHonors([almost]).gift,'pen');
 assert(!careerHonors([earned(row('order',-1,true))]));
 assert.deepEqual(careerHonors([earned(partial,partial)]).titles,['皆勤対応賞']);
 assert.deepEqual(careerHonors([earned(job,partial)]).titles,['営業部優秀賞','皆勤対応賞']);
 assert.deepEqual(careerHonors([previous,previous]).titles,['営業部特別賞','パーフェクト賞','皆勤対応賞']);
 const good=earned(big,big,big,big,partial,partial),best=earned(big,big,big,big,big);
 assert.deepEqual(careerHonors([previous,good]).titles,['営業部優秀賞','皆勤対応賞','自己最高記録']);
 const saved=copy([previous,good,best]);
 assert.equal(careerHonors(saved).souvenir,'化粧箱入りの盾');
 assert.equal(careerHonors(saved,1).souvenir,'高級ボールペン');
 assert.deepEqual(careerHonors(saved).titles,['営業部特別賞','パーフェクト賞','皆勤対応賞','自己最高記録']);
 assert.deepEqual(saved,[previous,good,best]);
 assert.equal(earned().grade,'B');
 assert.equal(earned(big).grade,'B');
 assert.equal(careerHonors([earned(big)]).gift,'shield');
 assert.equal(earned(big,row('order',0,true)).grade,'B');
 assert.equal(earned(big,row('order',0)).grade,'A');
 assert.equal(earned(job,partial).grade,'S');
 assert.equal(earned(partial,partial).grade,'A');
 assert.equal(earned(partial,row('sales',1)).grade,'B');
 assert.equal(earned(job,job,row('order',-1,true)).grade,'A');
 assert.equal(earned(job,job,row('call',-1,true)).grade,'B');
 assert.equal(earned(job,job,row('order',-1),row('memo',0)).grade,'B');
 assert.equal(earned(job,big,row('order',0)).grade,'A');
 assert.equal(earned(job,job,job,row('sales',0)).grade,'A');
 assert.equal(earned(job,job,big,row('sales',0)).grade,'A');
 const six=earned(job,job,partial,partial);
 assert.equal(six.grade,'S');assert.equal(six.adjust,3);
 assert.equal(careerTally(six.jobs,false).grade,'A');
 assert.equal(careerHonors([six]).gift,'pen');
 assert.equal(careerHonors([earned(job,job,job,partial,partial)]).gift,'pen');
 assert.equal(careerHonors([earned(job,job,job,job,partial)]).gift,'shield');
 const played=[
  earned(row('sales',0),row('proof',2),row('route',2),row('photo',2),row('call',3),row('cost',2),row('inspect',-1)),
  earned(job,row('memo',2),row('ink',-1,true),big,row('route',2),row('proof',2)),
  earned(job,row('proof',2),row('call',3),row('inspect',1),row('inspect',2))
 ];
 const honors=played.map((h,i)=>careerHonors(played,i));
 assert.deepEqual(honors.map(a=>a.achievement),[
  {max:16,score:10,percent:63,excellent:12,special:15},
  {max:13,score:10,percent:77,excellent:10,special:12},
  {max:11,score:10,percent:91,excellent:9,special:10}
 ]);
 assert.deepEqual(honors.map(a=>a.titles),[['皆勤対応賞'],['営業部優秀賞'],['営業部特別賞','皆勤対応賞']]);
 assert.deepEqual(honors.map(a=>a.gifts),[['mug'],['pen'],['shield']]);
 const playedOld=played.map(legacy);
 assert.deepEqual(playedOld.map((h,i)=>careerHonors(playedOld,i).gifts),[['mug'],['pen'],['shield','mug']]);
 const upgraded=careerHonors([legacy(earned(big,big,big,big))]);
 assert.deepEqual(upgraded.gifts,['shield','pen']);
 assert.equal(upgraded.previousTitle,'営業部優秀賞');
 // More demanding periods can retain the earlier fixed-threshold awards,
 // but only when the review actually predates the rate-based rules.
 const twelve=earned(big,big,big,big,row('sales',0),row('call',0));
 const fifteen=earned(big,big,big,big,big,row('call',0));
 assert.deepEqual(careerHonors([twelve]).gifts,['mug']);
 assert.deepEqual(careerHonors([legacy(twelve)]).gifts,['pen']);
 assert.deepEqual(careerHonors([fifteen]).gifts,['pen']);
 assert.deepEqual(careerHonors([legacy(fifteen)]).gifts,['shield']);
 assert.deepEqual(careerHonors(played,2,10),careerHonors(played,2));
 const game=(grades='')=>{
  const v=fresh();v.day=78;v.diary.mornings=77;v.clock=77*86400+25200;
  v.budget={...wallet(v),coins:500};
  careerFixture(v,grades);ensure(v);return v;
 };
 function close(v){
  const before=copy(v),w=workInfo(v),a=nextWork(v);
  assert.deepEqual(nextWork(v),a);
  assert.deepEqual(before,v,'preview is read-only');
  assert(tomorrow(v,true));ensure(v);
  assert.deepEqual(v.work,a);
  return w;
 }
 function duty(v){while(!workInfo(v).duty)close(v)}
 function day(v,job=null,delay=''){
  duty(v);workEngaged(v);
  if(job)assert(careerRecord(v,...job));
  if(delay.includes('p'))workLog(v.work).caught=300;
  if(delay.includes('l'))workLog(v.work).late=180;
  ensure(v);
  return close(v);
 }
 function days(v,n=1){while(n-->0)day(v)}
 function period(v,items){
  assert.equal(v.work.service%10,0);
  let result;
  for(let i=0;i<10;i++)result=day(v,items[i]);
  return result;
 }
 const S=[['pitch',3],['flow',2],['demo',3]];
 const A=[['call',3],['load',0]];
 const D=[['call',-2],['demo',-2]];
 {
  const v=game('S'),h=v.work.career.history[0];
  assert.equal(h.awardVersion,4);
  h.awardVersion=5;
  assert(!valid(copy(v)));
  delete h.awardVersion;
  ensure(v);
  const original=copy(h);
  assert.deepEqual(careerHonors(v.work.career.history).gifts,['shield','mug']);
  period(v,S);
  assert.deepEqual(v.work.career.history[0],original);
  assert.equal(v.work.career.history[1].awardVersion,4);
  assert.deepEqual(careerHonors(v.work.career.history).gifts,['shield']);
 }
 // Restoring a 6/8 A from either legacy format must not grant retroactive
 // S pay or an SS promotion. Only the following period uses the new rule.
 for(const version of [undefined,2]){
  const v=game(),jobs=[['proof',2],['load',2],['meet',1],['memo',1]];
  period(v,jobs);
  const h=v.work.career.history[0];
  assert.equal(h.grade,'S');
  if(version)h.awardVersion=version;else delete h.awardVersion;
  assert(!valid(copy(v)));
  h.grade='A';h.adjust=2;ensure(v);
  const before=copy(h),restored=copy(v),pay=period(restored,jobs);
  assert.equal(pay.bonus,20+2+10);
  assert.deepEqual(restored.work.career.history[0],before);
  assert.equal(restored.work.career.history[1].grade,'S');
  assert.equal(careerRecommendation(restored),'support');
 }
 {
  const v=game(),jobs=[['proof',2],['memo',1]];
  period(v,jobs);period(v,jobs);
  assert.equal(careerRecommendation(v),'lead');
 }
 // A home cameo and the regular meeting share one row in the minutes,
 // regardless of order. A client on their own cannot promote the cat.
 for(const first of ['meeting','cameo']){
  const v=game();assert(workChange(v,'start'));
  assert.equal(salesCameo(v,false),false);
  assert.equal(v.work.seen,0);assert.equal(v.company.week,null);
  if(first==='meeting')assert(workChange(v,'scene'));
  assert.equal(salesCameo(v,true),first==='cameo');ensure(v);
  if(first==='cameo')assert(workChange(v,'scene'));
  assert.equal(salesCameo(v,true),false);
  assert.equal(v.work.seen,1);assert.equal(v.company.week.count,1);
  assert.equal(v.company.topic.kind,first==='meeting'?'ear':'key');
  ensure(v);
 }
 {
  const v=game('SS');assert(workChange(v,'change'));assert(workChange(v,'start'));
  assert.equal(v.budget.branch.kind,'lead');
  assert.equal(salesCameo(v,true),false);assert.equal(v.work.seen,0);ensure(v);
 }
 // T539–541. A neutral submission counts as actual participation.
 for(const n of [0,3,4,8]){
  const jobs=Array.from({length:n},()=>['memo',0,true]);
  const v=game();period(v,jobs);
  const review=careerInfo(v).history[0];
  assert.equal(review.score,n<4?0:-4);
  if(n===4){
   for(const points of [-1,0]){
    const a=game();period(a,[...jobs.slice(0,3),['memo',points,false]]);
    assert.equal(careerInfo(a).history[0].score,points);
   }
  }
 }
 for(const [n,grade] of [[-4,'D'],[-3,'C'],[-1,'C'],[0,'B'],[4,'A'],[5,'A'],[7,'A'],[8,'S']]){
  const job=['memo',Math.sign(n)],v=game();period(v,Array(Math.abs(n)).fill(job));
  assert.equal(careerInfo(v).history[0].grade,grade);
  const byPoints=game();period(byPoints,Array(Math.abs(n)).fill(['call',Math.sign(n)]));
  assert.equal(careerInfo(byPoints).history[0].grade,n===4?'B':grade);
 }
 for(const [id,win] of Object.entries(careerPoints)){
  for(const n of [-2,-1,0,1,2,3]){
   const v=game();
   assert(!careerRecord(v,id,n));
   workEngaged(v);
   assert.equal(careerRecord(v,id,n),n===win||[-1,0,1].includes(n)||win===3&&n===-2);
   ensure(v);
   if(n===0){
    assert(!careerRecord(v,id,win));
    assert(!careerRecord(v,'memo',0,true));
    assert.equal(careerInfo(v).handled,1);
   }
  }
 }
 // T542–544. Only a proven personal absence is recoverable.
 for(const reason of ['p','l','lp','']){
  const v=game();const first=day(v,A[0],reason);
  assert.equal(first.salary,reason?7:8);
  day(v,A[1]);days(v,8);
  const info=careerInfo(v);
  assert.equal(info.history[0].recovered,Number(reason==='p'));
  assert.equal(info.late,Number(reason.includes('l')));
  assert.equal(v.work.service,10);assert.equal(v.work.leave,1);
  assert.equal(workInfo(v).rank,reason.includes('l')?'平社員':'主任');
 }
 {
  const v=game();day(v,A[0],'p');day(v,A[1],'p');days(v,8);
  assert.equal(careerInfo(v).personal,1);
  period(v,[]);days(v,2);day(v,A[0]);
  assert.equal(workInfo(v).untilRank,8);
  assert.equal(workInfo(v).untilBonus,17);assert.equal(careerInfo(v).untilReview,7);
  assert.equal(careerInfo(v).score,3);
  day(v,A[1]);days(v,6);assert.equal(workInfo(v).rank,'係長');
  assert.equal(v.work.delayed,0);
 }
 // T545–548, T562. All 25 pairs, previous salary and no payout replay.
 const choices={S,A,B:[],C:[['memo',-1]],D};
 for(const a of Object.keys(choices))for(const b of Object.keys(choices)){
  const v=game();assert.equal(period(v,choices[a]).bonus,0);
  assert.equal(careerRecommendation(v),'');
  assert.equal(careerInfo(v).bonusEstimate,10+10*bonusFactors[a]);
  const result=period(v,choices[b]),total=10*({S:2,A:1.5,B:1,C:0.5,D:0}[a]+{S:2,A:1.5,B:1,C:0.5,D:0}[b]);
  assert.equal(result.bonus,total);
  assert.equal(careerInfo(v).bonusEstimate,20);
  assert.equal(careerRecommendation(v),a+b==='SS'?'lead':a+b==='DD'?'poor':
   'SA'.includes(a)&&'SA'.includes(b)?'support':'');
  assert.deepEqual(v.finance.rows.filter(r=>r[3]==='bonus').map(r=>r[4]),total?[total]:[]);
  assert.equal(careerInfo(v).history.length,2);
  for(const key of ['score','grade','adjust','service','recovered']){
   const bad=copy(v);bad.work.career.history[1][key]=99;assert(!validWork(bad));
  }
 }
 {
  const v=game('BBBBB');assert.equal(v.work.service,50);
  const pay=period(v,A);assert.equal(pay.base,12);assert.equal(pay.bonus,30);
  assert.equal(workInfo(v).rank,'課長');assert.equal(workInfo(v).base,15);
 }
 {
  const v=game('BSA');assert.equal(careerRecommendation(v),'support');
  const d=game('DBDD');assert.equal(careerRecommendation(d),'poor');
 }
 // T547. A v0.114 save has no retroactive scores, bonus or recovery.
 {
  const v=game('B');days(v,7);delete v.work.career;v.work.delayed=1;ensure(v);
  day(v,A[0]);day(v,A[1]);const q=day(v);assert.equal(q.bonus,25);
  const c=careerInfo(v);assert.equal(c.unknown,1);assert.equal(c.history.length,1);
  assert.equal(c.history[0].recovered,0);assert.equal(careerRecommendation(v),'');
 }
 // T564–565. Forty worked shifts, not game or real calendar days.
 {
  const v=game('SS');careerDecline(v);
  period(v,D);period(v,D);assert.equal(careerRecommendation(v),'poor');
  period(v,A);day(v,A[0]);day(v,A[1]);days(v,7);assert.equal(careerRecommendation(v),'');
  day(v);assert.equal(careerRecommendation(v),'support');
 }
 // T567–570. Protection against demotion, retroactive pay and double jumps.
 for(const [n,grade] of [[0,2],[20,3],[30,4],[60,4],[100,4]]){
  const v=game();days(v,n);duty(v);const before=workInfo(v);
  assert(careerAppoint(v,grade));assert(!careerAppoint(v,grade));ensure(v);
  assert.equal(workInfo(v).base,workPay[grade]);assert.equal(v.work.accrued,before.accrued);
  assert.equal(v.work.service,n);assert.equal(careerInfo(v).dutyLeft,20);
  days(v,20);assert.equal(careerInfo(v).dutyLeft,0);
  assert.equal(workInfo(v).gradeIndex,grade);
  if(n===20){
   assert.equal(workInfo(v).untilRank,60);
   days(v,60);assert.equal(workInfo(v).rank,'部長');
  }
 }
 {
  const v=game('SS');assert(workChange(v,'start'));assert(workChange(v,'finish'));
  assert(careerAppoint(v,3));assert.equal(workInfo(v).salary,10);ensure(v);
  close(v);assert.equal(careerInfo(v).dutyLeft,20);assert.equal(workInfo(v).salary,15);
 }
 // A second posting after returning from the countryside keeps the first
 // appointment's record, even when both transfers skip grades.
 {
  const v=game('SS');assert(careerAppoint(v,3));days(v,20);duty(v);
  assert(careerAppoint(v,4));assert.equal(careerInfo(v).dutyLeft,20);
  ensure(v);assert.equal(workInfo(v).gradeIndex,4);
  assert.equal(v.work.letters.length,3);
 }
 // A cat interaction before leaving the house does not make the shift
 // complete. A report day may shorten remaining time, never undo edits.
 {
  const v=game('SS');day(v);assert(workSpend(v,170));workEngaged(v);
  assert(careerAppoint(v,3));assert(careerInfo(v).report);
  assert.equal(workInfo(v).remaining,0);assert(!workSpend(v,10));ensure(v);
  assert.equal(workInfo(v).salary,15);close(v);assert.equal(careerInfo(v).dutyLeft,19);
 }
 // T571–575. The duty-day budget survives save/load, leave and retirement.
 {
  const v=game('SS');careerAppoint(v,3);
  const week=[];
  for(let i=0;i<5;i++)week.push(day(v).available);
  assert.deepEqual(week,[180,120,180,180,120]);assert.equal(careerInfo(v).dutyLeft,15);
  duty(v);assert(planLeave(v,v.day+1,'cat'));day(v);assert.equal(workInfo(v).place,'有休');
  assert(!careerInfo(v).report);close(v);assert.equal(careerInfo(v).dutyLeft,14);
  days(v,3);duty(v);day(v);v.freeBonus=10;
  assert(careerInfo(v).report);assert.equal(workInfo(v).available,130);
  assert(workSpend(v,120));assert(!workSpend(v,20));ensure(v);
  assert.equal(workInfo(copy(v)).remaining,10);
  const left=careerInfo(v).dutyLeft;
  assert(fireChoice(v,'apply'));close(v);
  while(v.fire.mode!=='off')close(v);
  assert.equal(careerInfo(v).dutyLeft,left);assert.equal(workInfo(v).rank,'課長');
  assert(fireChoice(v,'return'));close(v);assert.equal(workInfo(v).base,15);
  days(v,left-1);assert.equal(careerInfo(v).dutyLeft,1);day(v);
  assert.equal(careerInfo(v).manager,false);assert.equal(workInfo(v).base,15);
  duty(v);assert.equal(workInfo(v).available,180);
 }
 console.log('営業部　15本・判定の境界・査定25組・賞与・昇進回復・推薦・二階級特進・立て直し・旧記録と復職 OK');
}.toString()+')()')(assert);
