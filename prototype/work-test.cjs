// Independent of the generated HTML, real time, and browser storage.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=['work.js','company.js','work-ui.js','company-ui.js'].map(file=>fs.readFileSync(__dirname+'/src/'+file,'utf8')).join('\n');
function testWork(){
 let today='2026-12-06';
 function financeDate(){return today}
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
  v.work=w;v.day++;workMorning(v);if(v.clock>25200)v.clock=25200;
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
 // An unstarted duty day can pass the change deadline without being over.
 {
  const v=legacy();
  v.clock=539*60;assert.equal(workToday(v).label,'在宅　9:00 始業');
  v.clock=540*60;assert.equal(workToday(v).label,'在宅　始業待ち');
  v.clock=1080*60;assert.equal(workToday(v).label,'勤務時間外');
  v.clock=540*60;act(v,'start');assert.equal(workToday(v).label,'在宅　勤務中');
  v.clock=720*60;assert.equal(workToday(v).label,'在宅　昼休み');
  v.clock=780*60;act(v,'scene');assert.equal(workToday(v).label,'在宅　勤務中');
  act(v,'finish');assert.equal(workToday(v).label,'勤務終了');
  while(v.work.slot!==5)night(v);
  v.clock=541*60;assert.equal(workToday(v).label,'休日');
 }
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
   if(i===4&&leave)assert(planLeave(v,v.day+1,'cat'));
   if(i===5&&leave){assert.equal(v.work.reason,'cat');rejected(v,'approve-personal')}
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
 act(employee,'tick-study-30');act(employee,'approve-emergency');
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
 // A last-minute return from the office costs exactly twenty minutes.
 // Aggregate the day's minutes before rounding. Keep accrual and promotion separate.
 {
  const v=employed(9);while(!workInfo(v).duty)night(v);
  if(workInfo(v).place!=='出社')act(v,'change');
  v.clock=510*60;assert(workBegin(v));assert(workDesk(v));
  assert.equal(workClock(v),530);v.clock=535*60;
  assert.equal(workScheduleChange(v).late,15);act(v,'change');
  assert.equal(workClock(v),555);assert(workBegin(v));rejected(v,'change');
  const d=v.work.desk;assert.equal(d.late,900);assert.equal(workInfo(v).salary,7);
  d.watching=true;workTimer(v,240);d.watching=false;workTimer(v,3599);
  assert.equal(d.risk,240);d.watching=true;workTimer(v,60);
  assert.equal(d.caught,300);assert.equal(workInfo(v).deduction,1);
  assert.equal(workInfo(v).promotion,'');assert(workEnd(v));night(v);
  assert.equal(workInfo(v).service,10);assert.equal(v.work.leave,1);
  assert.equal(workInfo(v).untilRank,1);assert.equal(workInfo(v).rank,'平社員');
  while(!workInfo(v).duty)night(v);
  act(v,'start');assert.equal(workInfo(v).promotion,'主任');night(v);
  assert.equal(workInfo(v).rank,'主任');
  assert.equal(workDeduction(10,{late:3600,caught:60}),3);
  assert.equal(workDeduction(12,{late:86400}),12);
 }
 {
  const v=legacy();assert(workBegin(v,true));assert(homeShift(v));
  const d=v.work.desk;
  v.clock=43199;homeClock(v,2,true);assert.equal(d.risk,0);
  homeClock(v,3598.5,true);assert.equal(d.risk,0);
  homeClock(v,1,true);assert.equal(d.risk,.5);
  homeClock(v,15,false);assert.equal(d.risk,.5);
  homeClock(v,299.5,true);assert.equal(d.caught,300);assert.equal(d.risk,0);
  assert(validWork(v));
 }
 {
  const v=legacy();act(v,'change');assert(workBegin(v,true));
  const d=v.work.desk;d.watching=true;
  workTimer(v,300,()=>0.52);assert.equal(d.visitor,'junior');
  workTimer(v,300,()=>0.81);assert.equal(d.caught,0);
  workTimer(v,300,()=>0.99);assert.equal(d.caught,900);
  d.watching=true;workTimer(v,290);d.watching=false;workTimer(v,3600);
  assert.equal(d.caught,900);assert.equal(d.risk,0);
  v.clock=720*60;d.watching=true;workTimer(v,1200);
  assert.equal(d.risk,0);assert(validWork(v));
 }
 // Reserved days stay reserved until cancellation. Changes are atomic.
 {
  const v=employed(30);while(v.work.slot)night(v);
  const w=v.work,day=v.day;
  assert(!planLeave(v,day));assert(!planLeave(v,day+5));
  assert(planLeave(v,day+2,'cat'));assert.equal(w.leave,2);
  assert(!planLeave(v,day+2,'cat'));assert(!planLeave(v,day+5,'personal',day+2));
  assert.equal(workPlan(v,day+2),'有休');assert(validWork(copy(v)));
  assert(planLeave(v,day+3,'clinic',day+2));assert.equal(w.leave,2);
  assert.equal(workPlan(v,day+2),'在宅');
  assert(planLeave(v,day+3,'cancel'));assert.equal(w.leave,3);
  assert(planLeave(v,day+1,'cat'));night(v);assert.equal(v.work.reason,'cat');
  v.clock=541*60;assert.equal(workToday(v).label,'有休');
  assert(!planLeave(v,v.day,'cancel'));assert.equal(v.work.leave,2);
  assert.equal(workInfo(v).salary,workInfo(v).base);
  night(v);v.clock=540*60;rejected(v,'approve-emergency');
 }
 {
  const v=legacy(14);v.clock=12*3600;
  workAdoptSchedule(v);assert(validWork(v));assert(workBegin(v));assert.equal(v.work.desk.late,0);
  const restored=legacy(12);act(restored,'change');act(restored,'start');
  workAdoptSchedule(restored);assert(workDesk(restored));assert(restored.work.desk.office);
  assert(validWork(restored));
 }
 {
  const v=employed(39);while(!workInfo(v).duty)night(v);
  const day=v.day+7;
  assert(planLeave(v,day));assert.equal(v.work.leave,2);
  workEngaged(v);assert.equal(workInfo(v).grant,0);night(v);
  assert(planLeave(v,day,'cancel'));assert.equal(v.work.leave,3);
  assert.equal(workInfo(v).booked,0);assert(validWork(v));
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
 function office(key){
  assert(html.includes('data-act="office-'+key+'"'),key+' not in '+html);
  companyAction('office-'+key);
  assert(validWork(copy(s)));
 }
 // T143, T380, T386. Draft progress persists outside the daily time budget.
 for(const invalid of [null,0,-10,1,0.5,'10',true,NaN,Infinity,190,400]){
  const v=legacy(),before=copy(v);
  assert(!workSpend(v,invalid));assert.deepEqual(v,before);
  if(invalid!==0)assert(!validWork({...v,editSpent:invalid}));
 }
 s=legacy(400);
 assert(workSpend(s,30));assert(!s.work);assert(validWork(s));
 assert.equal(workInfo(s).remaining,150);assert(!workInfo(s).credit);
 act(s,'change');assert.equal(workInfo(s).remaining,150);
 assert(workSpend(s,150));assert(!workSpend(s,10));rejected(s,'tick-home-10');
 assert.equal(night(s).credit,false);assert.equal(s.editSpent,undefined);
 s=employed(30);while(!workInfo(s).duty)night(s);
 assert(workSpend(s,30));workMenu();click('leave');
 assert.match(html,/2時間30分 → 5時間30分/);assert.match(html,/編集/);
 click('approve-emergency');assert.equal(workInfo(s).remaining,330);
 assert(workSpend(s,330));assert(!workSpend(s,10));assert(validWork(s));
 assert(!validWork({...s,editSpent:370}));night(s);
 s=legacy();s.freeBonus=30;s.draft={left:180};
 act(s,'tick-overtime-120');assert(workSpend(s,60));s.draft.left-=60;
 s=copy(s);assert.equal(workInfo(s).remaining,30);assert(!workSpend(s,40));
 assert.equal(night(s).extra,2);assert.equal(s.draft.left,120);
 assert.equal(workInfo(s).remaining,210);s.freeBonus=0;
 act(s,'tick-home-60');act(s,'tick-study-60');assert(workSpend(s,10));
 assert.equal(workInfo(s).remaining,50);assert(!validWork({...s,editSpent:70}));
 while(s.work.slot!==6)night(s);
 s.freeBonus=30;assert(workSpend(s,390));assert.equal(workInfo(s).remaining,0);
 assert(validWork(s));night(s);assert.equal(workInfo(s).remaining,210);
 s=legacy();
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
 assert.equal(s.company.week.count,5);assert.equal(s.company.week.naps,1);
 workMenu();click('history');assert.match(html,/みかん部長/);
 workEngaged(s);night(s);workEngaged(s);night(s);
 assert.equal(s.work.letters[0].cat,'');
 s.name='ゆず';workMenu();click('history');assert.match(html,/ゆず部長/);click('letter-0');assert.doesNotMatch(html,/みかん|ゆず/);assert.match(html,/肉球印/);
 s=legacy();
 workMenu();click('change');
 assert.match(html,/出社も在宅も基本給は同じ/);assert.match(html,/９時前なら何度でも/);
 click('switch');click('change');assert.match(html,/在宅勤務にしますか/);
 click('switch');assert.equal(workInfo(s).place,'在宅');
 click('change');click('switch');click('start');click('scene');click('finish');assert.match(s.log.join(''),/ただいま/);
 click('more');click('after');click('do-overtime');click('tick-overtime-20');workMenu();click('more');click('do-overtime');click('tick-overtime-60');
 click('stop');click('more');click('do-study');click('tick-study-10');workMenu();click('more');click('do-study');click('tick-study-50');
 assert.equal(workInfo(s).remaining,40);assert.match(s.log.join(''),/勉強/);
 s=employed(9);s.name='<猫>';workMenu();click('start');click('scene');click('finish');
 assert(!html.includes('<猫>'));assert.equal(workInfo(s).promotion,'主任');
 night(s);workMorning(s);assert.equal(s.log.filter(msg=>msg.startsWith('辞令')).length,1);
 while(!workInfo(s).duty)night(s);
 workMenu();click('history');assert(!html.includes('<猫>'));click('menu');
 click('leave');click('menu');assert.equal(s.work.leave,1);
 click('leave');const page=html;
 fail=true;click('approve-emergency');assert.equal(s.work.leave,1);assert.equal(html,page);assert(!s.deferredOffer);
 fail=false;click('approve-emergency');assert.equal(s.work.leave,0);assert(s.deferredOffer);assert.equal(workInfo(s).place,'有休');
 s=legacy();s.busy=true;workMenu();click('start');assert(!s.work);assert.match(html,/別の用事/);
 // T148–151 / T387. Neither old saves nor silent workdays create a meeting.
 s=legacy(400);
 assert(!companyCalendar(s,today));assert(!s.company);
 workEngaged(s);assert(!s.company.peer);assert(!s.company.week);
 assert(companyCalendar(s,'2026-12-07'));
 assert.equal(s.company.reports.length,0);assert.match(s.log.at(-1),/^400日目　下僕のひとこと/);
 assert.equal(s.company.minutes.length,0);
 assert.equal(companyMonday('2027-01-01'),'2026-12-28');
 for(const date of ['2026-11-27','2026-12-07','2026-02-30','2026-1-3','',null])assert(!companyCalendar(s,date));
 function officeDay(){
  if(workInfo(s).duty){
   act(s,'start');act(s,'scene');act(s,'finish');
  }
  night(s);assert(validWork(s));
 }
 function introduced(gender){
  s=legacy();s.adoption={gender,catSex:'male'};
  officeDay();assert(!s.company.peer.spoken);
  officeDay();assert(s.company.peer.spoken);assert(!s.company.peer.pending);
  officeDay();assert(s.company.peer.pending);assert(!s.company.peer.read);
  return copy(s);
 }
 assert.equal(introduced('male').company.peer.gender,'female');
 assert.equal(introduced('female').company.peer.gender,'male');
 const first= introduced('');
 assert.equal(companyGender(s),'');assert.equal(companyPeer(s),'同僚');
 assert.equal(s.company.reports.length,0);
 const priorDay=s.day;today='2026-12-07';
 assert(companyCalendar(s,today));assert.equal(s.day,priorDay);
 assert.equal(s.company.minutes[0].count,2);assert.equal(s.company.minutes[0].title,'みかん検品主任');
 assert.equal(s.company.reports.length,1);assert.equal(s.company.reports[0].kind,'box');
 workMenu();click('more');office('menu');office('reports');assert(!s.company.reports[0].read);
 fail=true;office('report-2026-12-07');assert(!s.company.reports[0].read);
 fail=false;office('report-2026-12-07');assert(s.company.reports[0].read);
 office('menu');office('minutes');assert(!s.company.minutes[0].read);
 office('week-2026-11-30');assert(s.company.minutes[0].read);
 const restored=copy(s);
 assert(!companyCalendar(s,'2026-12-06'));assert(!companyCalendar(s,today));assert.deepEqual(restored,s);
 today='2027-01-20';assert(companyCalendar(s,today));
 assert.equal(s.company.reports.length,1);assert.equal(s.company.minutes.length,1);
 assert.deepEqual(s.company.peer,first.company.peer);
 // T152–153, T388. View and reply are different actions, including across a restore.
 today='2026-12-06';s=copy(first);workMenu();click('more');office('menu');office('mail');
 assert(s.company.peer.pending&&s.company.peer.read);
 office('menu');s=copy(s);office('mail');office('pass');
 assert.equal(s.company.peer.stage,'quiet');assert(!s.company.peer.pending);
 s=copy(first);workMenu();click('more');office('menu');office('mail');office('ask');
 officeDay();officeDay();assert(!s.company.peer.pending); // no second letter on the same local date
 today='2026-12-07';companyCalendar(s,today);
 assert.equal(s.company.peer.message,'dinner');assert(s.company.peer.pending);
 workMenu();click('more');office('menu');office('mail');
 const invited=copy(s);office('decline');assert.equal(s.company.peer.stage,'friends');
 s=copy(invited);companyInbox();office('accept');
 assert.equal(s.company.peer.stage,'meal');assert(!s.company.peer.visit);
 assert(!companyInvite(s));office('dine');assert.equal(s.company.peer.stage,'friends');
 const dinner=copy(s);office('friends');assert.equal(s.company.peer.stage,'friends');
 s=dinner;companyInbox();office('date');assert.equal(s.company.peer.stage,'close');
 const salary=workInfo(s).salary;
 office('invite');office('plan-7');assert(!s.company.peer.visit);office('visit-7');
 assert(!companyInvite(s));night(s);assert(companyInvite(s));
 assert(companyVisited(s));assert(!companyInvite(s));assert(!companyVisited(s));
 companyInbox();office('confirm');office('work');assert.equal(s.company.peer.mode,'work');
 assert.equal(workInfo(s).salary,salary);
 for(let i=0;i<7;i++)officeDay();
 assert(!s.company.peer.pending);
 today='2026-12-08';companyCalendar(s,today);assert(!s.company.peer.pending);
 companyInbox();office('resume');office('pause');assert.equal(s.company.peer.mode,'pause');
 // No item in the public notebook is changed by a private reply or a chosen photo.
 const photoLabels={eat:'ごはん',inBox:'箱'};
 function clockMark(){return '12時'}
 function photoCard(m){return photoLabels[m.kind]}
 s=copy(first);s.diary={photos:[{day:1,kind:'eat',clock:1}]};
 s.house={moments:[{day:s.day,kind:'inBox',clock:2}]};
 const publicData=v=>JSON.stringify([v.day,v.log,v.work,v.diary,v.house,v.company.topic,v.company.week,v.company.reports]);
 const before=publicData(s);companyInbox();office('photo');office('check-1-eat');assert(s.company.peer.pending);
 office('send-1-eat');assert.equal(s.company.peer.photo,1);assert.equal(s.company.peer.stage,'friends');
 assert(!companyChange(s,'send-1-eat'));assert.equal(publicData(s),before);
 s=copy(first);companyInbox();office('cat');assert.equal(s.company.peer.stage,'friends');
 // A full archive of reports never evicts the weekly sheets.
 for(let i=0;i<55;i++){
  today=new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10);
  companyCalendar(s,today);officeDay();
 }
 assert.equal(s.company.reports.length,30);assert(s.company.minutes.length>6);
 // Distinguish the unread count from the archive size. Reading through the
 // list crosses pages, skips read entries and wraps without marking a batch.
 const oldReports=copy(s);
 const reports=s.company.reports;
 reports.forEach((r,i)=>r.read=![0,21,23,28,29].includes(i));
 const report=i=>'report-'+reports[i].date;
 assert.match(companyLinks(s),/日報　未読 5通/);
 companyMenu();assert.match(html,/日報　未読 5通　全30通/);
 office('reports');office(report(28));
 assert.match(html,/次の未読へ/);
 fail=true;office(report(23));assert(!s.company.reports[23].read);
 fail=false;
 for(const i of [23,21,0,29])office(report(i));
 assert.doesNotMatch(html,/次の未読へ/);
 assert(!s.company.reports.some(item=>!item.read));
 assert.deepEqual(s.company.minutes,oldReports.company.minutes);
 office('reports-0');office('menu');assert.match(html,/日報　全30通/);
 for(const kind of ['care','home','office']){
  const notes=Array.from({length:8},(_,i)=>personalNote({log:[]},{kind,day:i+1}));
  for(const field of [0,1])assert.equal(new Set(notes.map(n=>n[field])).size,8);
 }
 s=oldReports;
 while(workInfo(s).place!=='在宅')officeDay();
 workMenu();click('start');click('seat-lap');assert.match(s.log.join(''),/膝に乗って/);
 assert.equal(s.company.week.kind,'lap');assert(s.company.week.naps>0);
 for(const faulty of [null,{},[],{...s.company,unknown:1},{...s.company,date:'2027-02-31'},
  {...s.company,minutes:[null]},{...s.company,reports:[...s.company.reports,s.company.reports[0]]},
  {...s.company,week:{...s.company.week,naps:9999}},
  {...s.company,peer:{...s.company.peer,mode:'other'}},{...s.company,peer:{...s.company.peer,gender:null}}]){
  assert(!validWork({...s,company:faulty}));
 }
 console.log('会社の手帳・猫の呼び名・月曜の議事録・日報の既読・私信・写真・食事・招待 OK');
 console.log('勤務予定・猫の場面・中断再開・昇給・有休・賞与・復元・初週の試算 OK');
}
vm.runInNewContext(source+'\n'+testWork.toString().slice('function testWork(){'.length,-1),{assert,console});
