// Independent of the generated HTML, real time, and browser storage.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=['work.js','work-ui.js'].map(file=>fs.readFileSync(__dirname+'/src/'+file,'utf8')).join('\n');
function testWork(){
 const copy=x=>JSON.parse(JSON.stringify(x));
 const legacy=(day=1)=>({name:'みかん',day,log:[],clock:12345});
 function act(v,key){
  assert.equal(workChange(v,key),true,key);
  assert.equal(validWork(copy(v)),true,key);
 }
 function rejected(v,key){
  const before=copy(v);
  assert.equal(workChange(v,key),false,key);
  assert.deepEqual(v,before);
 }
 function night(v){
  const before=copy(v),info=workInfo(v),w=nextWork(v);
  assert.deepEqual(v,before);
  assert.deepEqual(w,nextWork(v));
  v.work=w;v.day++;
  assert(validWork(copy(v)));
  return info;
 }
 function employed(count){
  const v=legacy();
  while(workInfo(v).service<count){
   workEngaged(v);night(v);
  }
  return v;
 }
 // T163, T164, T379: the first slot is today, not day % 7. No scene or clock changes.
 const old=legacy(400);old.meal='pause';
 assert(validWork(old));assert.equal(workInfo(old).slot,0);assert(!old.work);
 assert.equal(night(old).paid,8);assert.equal(workInfo(old).place,'出社');
 assert.equal(old.work.service,0);assert.equal(old.meal,'pause');assert.equal(old.clock,12345);
 const schedule=[];
 for(let i=0;i<7;i++){
  if(!i){act(old,'change');act(old,'change');act(old,'change');act(old,'start');rejected(old,'change');act(old,'finish')}
  schedule.push(night(old).place);
 }
 assert.deepEqual(schedule,['在宅','在宅','出社','在宅','休日','休日','在宅']);
 assert.equal(old.work.service,1);
 for(const key of ['leave','seen']){
  const v=legacy();v.work=freshWork();v.work[key]=1;
  assert.equal(validWork(v),false,key);
 }
 // T419, T420: no monetary changes in this model. The caller settles each quote once.
 for(const [water,extra,cash,time] of [[false,0,58,1620],[true,0,46,1680],[false,20,58,1600],[false,60,59,1560]]){
  let v=legacy(),total=16-(water?12:0),minutes=0;
  for(let i=1;i<=7;i++){
   workEngaged(v);workEngaged(v);
   if(i===1&&extra){
    act(v,'tick-home-20');v=copy(v);
    assert.equal(workInfo(v).extra,0);
    if(extra===60)act(v,'tick-home-40');
    rejected(v,'tick-overtime-10');
   }
   const quote=night(v);
   total+=quote.paid-2;minutes+=quote.remaining;
   if(i===1&&!water)assert.equal(total,extra===60?23:22);
   if(water)v.freeBonus=10;
  }
  assert.equal(total,cash);assert.equal(minutes,time);assert.equal(v.work.service,5);
  assert.equal(v.work.slot,0);assert.equal(v.day,8);
 }
 // T169, T170, T380. Closing the dialog never grants unworked time.
 let paused=legacy();
 act(paused,'tick-overtime-20');paused=copy(paused);
 act(paused,'tick-overtime-60');rejected(paused,'tick-overtime-50');
 assert.equal(workInfo(paused).remaining,100);assert.equal(night(paused).extra,1);
 assert.equal(workInfo(paused).extra,0);assert.equal(workInfo(paused).remaining,180);
 act(paused,'tick-overtime-60');act(paused,'stop');rejected(paused,'tick-overtime-10');
 act(paused,'tick-study-60');assert.equal(workInfo(paused).remaining,60);
 assert.equal(night(paused).extra,1);
 act(paused,'tick-study-20');paused=copy(paused);act(paused,'tick-study-40');
 assert.equal(workInfo(paused).credit,false);act(paused,'tick-overtime-120');
 assert.equal(workInfo(paused).remaining,0);rejected(paused,'tick-study-10');
 assert.equal(night(paused).extra,2);
 act(paused,'tick-study-60');act(paused,'tick-study-60');
 rejected(paused,'tick-overtime-120');act(paused,'tick-home-60');
 assert.equal(workInfo(paused).remaining,0);
 for(const freeBonus of [0,10,20,30]){
  const v=legacy();v.freeBonus=freeBonus;
  act(v,'tick-study-30');act(v,'change');
  assert.equal(workInfo(v).remaining,150+freeBonus);
  for(let i=0;i<5;i++)night(v);
  assert.equal(workInfo(v).remaining,360+freeBonus);
 }
 for(const [plan,cash,time] of [[{},34,900],[{2:'overtime',3:'home'},37,720],
   [{1:'overtime',2:'overtime',3:'overtime',4:'overtime',5:'overtime'},44,300]]){
  const v=employed(9);while(v.work.slot)night(v);
  let total=0,minutes=0;
  for(let i=1;i<=5;i++){
   workEngaged(v);
   if(plan[i])act(v,'tick-'+plan[i]+'-'+workJobs[plan[i]]);
   const q=night(v);total+=q.paid-2;minutes+=q.remaining;
  }
  assert.equal(v.work.service,14);assert.equal(total,cash);assert.equal(minutes,time);
 }
 // T171, T175–178, T385. Same starting weekday for the two samples in the spec.
 for(const leave of [false,true]){
  const v=employed(19);
  while(v.work.slot)night(v);
  let coins=0,time=0;
  for(let i=1;i<=7;i++){
   workEngaged(v);
   if(i===5&&leave){act(v,'approve-cat');rejected(v,'approve-personal')}
   if(i>5||i===5&&leave){
    rejected(v,'tick-home-10');rejected(v,'start');rejected(v,'approve-cat');rejected(v,'change');
   }
   const q=night(v);coins+=q.paid-2;time+=q.remaining;
   assert.equal(q.bonus,i===1?18:0);
  }
  assert.equal(coins,67);assert.equal(time,leave?1800:1620);
  assert.equal(v.work.service,leave?23:24);assert.equal(v.work.leave,leave?1:2);
 }
 const employee=legacy(),milestones=[];
 while(employee.work?.service!==120){
  workEngaged(employee);
  const p=night(employee);
  if(p.bonus||p.promotion)milestones.push([p.service+1,p.salary,p.bonus,p.promotion]);
 }
 assert.deepEqual(milestones,[[10,8,0,'主任'],[20,9,18,''],[30,9,0,'係長'],[40,10,20,''],
  [60,10,20,'課長'],[80,11,22,''],[100,11,22,'部長'],[120,12,24,'']]);
 assert.equal(employee.work.leave,3);assert.equal(employee.work.accrued,0);
 while(!workInfo(employee).duty)night(employee);
 act(employee,'tick-study-30');act(employee,'approve-clinic');
 assert.equal(workInfo(employee).remaining,330);assert.equal(employee.work.leave,2);
 assert.equal(night(employee).credit,false);
 const bad=copy(employee);bad.work.letters[0].day=0;assert(!validWork(bad));
 const valid=copy(employee.work);
 for(const w of [null,{},[],{...valid,bogus:true},{...valid,phase:'bad'},{...valid,slot:7},
  {...valid,service:-1},{...valid,leave:4},{...valid,accrued:10},{...valid,engaged:1},
  {...valid,reason:'toString'},{...valid,job:'study'},{...valid,minutes:10},
  {...valid,study:31},{...valid,letters:[]},{...valid,seen:6},{...valid,stopped:true}]){
  assert.equal(validWork({...employee,work:w}),false,JSON.stringify(w));
 }
 // Render and drive the same UI handlers as the board. Only committed edits persist.
 let s=legacy(),html='',fail=false;
 function display(id,text){assert.equal(id,'work');html=text}
 function heading(x){return '<h2>'+x+'</h2>'}
 function row(...xs){return xs.join('')}
 function btn(id,label){return '<button data-act="'+id+'">'+label+'</button>'}
 function esc(x){return x.replaceAll('<','&lt;')}
 function coatFor(){return {}}
 function housingBlock(v){return v.busy?'別の用事の途中です。':''}
 function deferOffer(v){v.deferredOffer=true}
 function note(v,msg){if(!v.log.includes(msg))v.log.push(msg)}
 function financeCommit(change){
  const draft=copy(s);
  if(change(draft)===false||fail)return false;
  assert(validWork(draft));
  s=copy(draft);return true;
 }
 function click(key){
  assert(html.includes('data-act="work-'+key+'"'),key);
  workAction('work-'+key);
 }
 // T387: the five actual introductions count once apiece. A promotion captures the old name.
 const meetings=[];
 while(s.day<=10){
  if(workInfo(s).duty){
   workMenu();click('start');
   if(workInfo(s).place==='在宅'){
    meetings.push(s.day);click('scene');s=copy(s);workMenu();rejected(s,'scene');
   }
   click('finish');
  }
  night(s);
 }
 assert.deepEqual(meetings,[1,3,5,8,10]);assert.equal(s.work.service,8);
 workMenu();click('history');assert.match(html,/みかん部長/);
 workEngaged(s);night(s);workEngaged(s);night(s);
 assert.equal(s.work.letters[0].cat,'みかん部長');
 s.name='ゆず';workMenu();click('history');assert.match(html,/ゆず部長/);assert.match(html,/みかん部長/);
 s=legacy();
 workMenu();click('change');click('start');click('scene');click('finish');assert.match(html,/ただいま/);
 click('after');click('do-overtime');click('tick-overtime-20');workMenu();click('do-overtime');click('tick-overtime-60');
 click('stop');click('do-study');click('tick-study-10');workMenu();click('do-study');click('tick-study-50');
 assert.equal(workInfo(s).remaining,40);assert.match(s.log.join(''),/勉強/);
 s=employed(9);s.name='<猫>';workMenu();click('start');click('scene');click('finish');
 assert(!html.includes('<猫>'));assert.equal(workInfo(s).promotion,'主任');
 night(s);workMorning(s);workMorning(s);assert.equal(s.log.filter(msg=>msg.startsWith('辞令')).length,1);
 while(!workInfo(s).duty)night(s);
 workMenu();click('history');assert(!html.includes('<猫>'));click('menu');
 click('leave');click('reason-cat');click('menu');assert.equal(s.work.leave,1);
 click('leave');click('reason-personal');const page=html;
 fail=true;click('approve-personal');assert.equal(s.work.leave,1);assert.equal(html,page);assert(!s.deferredOffer);
 fail=false;click('approve-personal');assert.equal(s.work.leave,0);assert(s.deferredOffer);assert.equal(workInfo(s).place,'有休');
 s=legacy();s.busy=true;workMenu();click('start');assert(!s.work);assert.match(html,/別の用事/);
 console.log('勤務予定・猫の場面・中断再開・昇給・有休・賞与・復元・初週の試算 OK');
}
vm.runInNewContext(source+'\n'+testWork.toString().slice('function testWork(){'.length,-1),{assert,console});
