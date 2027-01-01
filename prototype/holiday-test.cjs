// The same snapshot is embedded by build.py. No wall clock or network dependency.
const fs=require('node:fs'),assert=require('node:assert/strict');
const files=['diary','company','watch','calendar','social','offer','fan-mail','privacy','nyasa','fire','clinic','finance','work','sales-data','living','cat-appearance','jigsaw','claws','match','housing','branch','goods','room-stories','quiz','guests','moments','daily','model','kitchen','holiday-play'];
const source=files.map(f=>fs.readFileSync(__dirname+'/src/'+f+'.js','utf8')).join('\n');
new Function('assert','jpHolidays',source+'\n('+function verify(){
 const copy=v=>JSON.parse(JSON.stringify(v));
 function start(iso){
  const v=fresh('ごま');
  assert(chooseStart(v,iso));assert(valid(copy(v)));return v;
 }
 function night(v){
  const forecast=workInfo(v).tomorrow;
  assert(tomorrow(v,true));assert(valid(copy(v)),'save on '+gameDate(v));
  assert.equal(workInfo(v).place,forecast,'forecast for '+gameDate(v));
 }
 // A holiday is composed of game-clock stops; arriving, reading a book,
 // or taking a break does not change the day or spend any of the time budget.
 function breakfast(date='2027-01-01'){
  const v=start(date);
  enterRoom(v);Object.assign(v,{age:15,meal:'done',outcome:'stayed',remaining:0});
  mealPlan(v).lunch=11*3600+30*60;return v;
 }
 {
  const v=breakfast();
  for(const kind of ['food','toy','pet']){assert(complete(v,kind,5));v.diary.stamp=null}
  const d=v.diary;
  assert.equal(progress(d).filled,18);
  assert(complete(v,'hold',5));assert(d.stamp.up);
  d.stamp.t=stampBeat(d.stamp,1);
  const a=holidayChoose(v,()=>0);a.hobby='sketch';a.mess=false;
  assert.equal(holidayAdvance(v),'noon');assert(!canStamp(v));
  assert.equal(holidayAdvance(v),'evening');assert(!canStamp(v));
  a.phase='';
  assert(canStamp(v));assert.equal(d.stamp.t,rankBeat(d));
  const frame=stampFrame(d,progress(d));
  assert(frame.finished);assert.equal(frame.rank.filled,4);
  watchDiary(v,stampDuration(d)+1);assert(!d.stamp);assert.equal(progress(d).points,24);
 }
 {
  const v=breakfast();
  const a=holidayChoose(v,()=>0);a.book=4;a.mess=true;
  const before=[workInfo(v).remaining,coinsOnHand(v),progress(v.diary).points];
  assert(holidayAvailable(v));assert.equal(holidayAdvance(v),'noon');
  assert.equal(workClock(v),720);assert(holidayActive(v));assert.equal(mealPlan(v).lunch,null);
  assert.equal(v.log.filter(x=>x.includes('下僕のお昼ごはん')).length,1);
  const read=copy(v);resume(read,Date.now());assert.equal(read.holidayPlay.phase,'noon');
  assert(valid(read));assert.equal(holidayAdvance(read),'evening');
  assert.equal(workClock(read),1020);assert(!holidayAvailable(read));
  assert.deepEqual([workInfo(read).remaining,coinsOnHand(read),progress(read.diary).points],before);
  read.holidayPlay.phase='tidy';
  assert(!holidayPutAway(read,0,1));assert(holidayPutAway(read,0,0));assert(!holidayPutAway(read,0,0));
  const partial=copy(read);resume(partial,Date.now());assert.equal(partial.holidayPlay.tidy,1);
  assert(holidayPutAway(partial,2,2));assert(holidayPutAway(partial,1,1));assert.equal(partial.holidayPlay.phase,'done');
  assert.equal(partial.log.filter(x=>x.includes('下僕のお昼ごはん')).length,1);
  const damaged=copy(partial);damaged.holidayPlay.book=100;restoreHolidayPlay(damaged);assert(!damaged.holidayPlay);
 }
 {
  for(const hobby of ['sketch','stretch','photo','song'])for(const reply of ['join','watch']){
   const v=breakfast(),a=holidayChoose(v,()=>0);
   a.hobby=hobby;a.mess=false;
   assert(!holidayTry(v));assert.equal(holidayAdvance(v),'noon');
   const before=[v.clock,workInfo(v).remaining,coinsOnHand(v),progress(v.diary).points,JSON.stringify(v.diary.album)];
   a.invite='dojo';assert(!holidayTry(v));a.invite='';
   assert(holidayTry(v,()=>reply==='join'?0:.999));assert.equal(a.reply,reply);assert.equal(a.turn,1);
   const legacy=copy(v);delete legacy.holidayPlay.turn;
   resume(legacy,Date.now());assert.equal(holidayNextTurn(legacy.holidayPlay),2);
   const resumed=copy(v);resume(resumed,Date.now());assert(valid(resumed));
   for(const turn of [2,3,2]){
    assert(holidayTry(resumed,()=>assert.fail('The same afternoon must keep the cat’s answer')));
    assert.equal(resumed.holidayPlay.reply,reply);
    assert.equal(resumed.holidayPlay.turn,turn);
   }
   assert.deepEqual([resumed.clock,workInfo(resumed).remaining,coinsOnHand(resumed),progress(resumed.diary).points,JSON.stringify(resumed.diary.album)],before);
   assert.equal(holidayAdvance(resumed),'evening');assert(!holidayTry(resumed));
   assert.equal(resumed.log.filter(line=>line.endsWith(holidayMemory(a))).length,1);
   assert(valid(resumed));
  }
 }
 {
  const v=breakfast('2027-01-02'),work=breakfast('2027-01-05');
  const pause=breakfast();inviteDuel(pause,'rollBall');passDuel(pause);
  assert(holidayResting(pause));assert(!offerMole(pause,'bedMole',0));
  assert(valid(copy(pause)));pause.age+=12;assert(!holidayResting(pause));
  assert.equal(holidayOdds(v,.20),.25);assert.equal(holidayOdds(v,.60),.65);
  assert.equal(holidayOdds(work,.20),.20);assert(!holidayAvailable(work));
  workAdvance(v,780);assert.equal(holidayAdvance(v,()=>0),'evening');assert(v.holidayPlay.skipped);
  const asleepCat=breakfast();asleepCat.life.phase='bowlSleep';asleepCat.life.time=2;
  assert.equal(holidayAdvance(asleepCat),'quiet');assert.equal(asleepCat.life.phase,'bowlSleep');
  assert.equal(workClock(asleepCat),1020);
  assert.equal(asleepCat.holidayPlay.quietReason,'sleep');
  const hidden=breakfast();hidden.life.phase='underSofa';
  assert.equal(holidayAdvance(hidden),'quiet');assert.equal(hidden.holidayPlay.quietReason,'hide');
  const calm=breakfast();assert.equal(holidayAdvance(calm,()=>.999),'quiet');
  assert(!calm.holidayPlay.quietReason);
  const next=copy(calm);night(next);
  assert(holidayNoonAhead(next),'a previous day’s noon must not change the new morning button');
  workAdvance(next,720);assert(holidayNoonAhead(next));
  workAdvance(next,721);assert(!holidayNoonAhead(next));
  for(const day of [asleepCat,hidden,calm]){
   const text=holidayMemory(day.holidayPlay);
   assert.equal(day.log.filter(line=>line.endsWith(text)).length,1);
   const later=copy(day);restoreHolidayPlay(later);
   assert.equal(holidayMemory(later.holidayPlay),text);
   assert.equal(holidayAdvance(later),'busy');
  }
 }
 {
  const v=breakfast();v.day=2;v.clock+=86400;v.house.pace.lunch+=86400;
  const guests=ensureGuests(v);
  for(let seed=1;seed<100000;seed++){
   guests.seed=seed;const i=scheduledVisitor(v);
   if(i===0&&guestArrivalAt(v,i)===640)break;
  }
  assert.equal(holidayAdvance(v,()=>0),'door');assert.equal(workClock(v),640);
  assert.equal(guests.bell.left,waitAtDoor(0));delete guests.bell;guests.seen=v.day;
  v.offer={current:{hold:v.day,phase:'dates'}};
  assert.equal(holidayAdvance(v),'meeting');assert.equal(workClock(v),660);
  assert.equal(holidayAdvance(v),'noon');assert.equal(workClock(v),720);
  v.company={peer:{visit:v.day}};
  assert.equal(holidayAdvance(v),'peer');assert.equal(workClock(v),840);
  assert.equal(holidayAdvance(v),'evening');assert.equal(workClock(v),1020);
 }
 // Only a real holiday caller (answered or not) can quiet a second
 // holiday. The choice is reproducible and does not affect deliveries.
 {
  const v=breakfast('2026-12-31');
  night(v);Object.assign(v,{age:15,meal:'done',outcome:'stayed',remaining:0});
  const book=ensureGuests(v);book.seed=6;
  assert.equal(scheduledVisitor(v),0);
  workAdvance(v,guestArrivalAt(v,0));tickDoorstep(v,.02);assert(book.bell);
  for(const answered of [false,true]){
   const x=copy(v);
   if(answered){assert(startGuest(x,0));endGuest(x)}
   else tickDoorstep(x,waitAtDoor(0));
   assert.equal(x.guests.lastHolidayGuest,2);night(x);
   assert.equal(x.guests.lastHolidayGuest,2);assert(valid(copy(x)));
  }
  night(v);assert.equal(book.lastHolidayGuest,2);
  let eligible=0,quiet=0;
  for(let seed=0;seed<2800;seed++){
   book.seed=seed;delete book.lastHolidayGuest;
   const usual=scheduledVisitor(v);
   book.lastHolidayGuest=2;
   const today=scheduledVisitor(v);
   if(usual<0||usual===9){assert.equal(today,usual);continue}
   eligible++;
   if(today<0)quiet++;
   else assert.equal(today,usual);
   if(seed<56)assert.equal(today,scheduledVisitor(copy(v)));
  }
  assert(Math.abs(quiet/eligible-.5)<.03);
  book.next=v.day;assert.equal(scheduledVisitor(v),5);
  finishDoorstep(v,5);assert.equal(book.lastHolidayGuest,2);
  night(v);assert.equal(book.lastHolidayGuest,2);
  book.seed=12;assert.equal(scheduledVisitor(v),0);
  finishDoorstep(v,0);night(v);assert(!holidayToday(v));
  book.seed=12;assert.equal(scheduledVisitor(v),4);
 }
 console.log('Holiday afternoons: 10:40 bell, meeting, lunch once, quiet nap, resumed cleanup and evening OK');
 const y=start('2026-12-30');
 assert.deepEqual(Array.from({length:7},(_,i)=>workPlan(y,i+1)),['在宅','出社','休日','休日','休日','在宅','出社']);
 for(const place of ['在宅','出社','休日','休日','休日','在宅','出社']){
  const w=workInfo(y);assert.equal(w.place,place);
  if(w.duty){assert(workBegin(y,true));assert(workEnd(y))}
  else{
   assert.equal(w.available,360);assert.equal(w.paid,8);
   assert(!workScheduleChange(y));assert(!workChange(y,'change'));assert(!workBegin(y,true));
   workEngaged(y);assert(!workInfo(y).credit);assert(!salesPlan(y));
  }
  night(y);
 }
 assert.equal(y.work.service,4);assert.equal(y.work.accrued,4);assert.equal(wallet(y).coins,58);
 assert.equal(holidayName('2026-05-06'),'振替休日');
 assert.equal(holidayName('2026-09-22'),'国民の休日');
 assert.equal(holidayName('2027-03-22'),'振替休日');
 const sun=start('2027-03-21');
 assert.equal(sun.work.holiday,'春分の日');night(sun);assert.equal(sun.work.holiday,'振替休日');night(sun);assert.equal(workInfo(sun).place,'出社');
 const far=start('2100-01-01');
 assert.equal(workInfo(far).place,'在宅');night(far);assert.equal(workInfo(far).place,'休日');
 // Accrue actual PTO, then run through a holiday week from Friday.
 const may=start('2026-04-16');
 while(gameDate(may)<'2026-05-01'){
  if(workInfo(may).duty){assert(workChange(may,'start'));assert(workChange(may,'finish'))}
  night(may);
 }
 assert.equal(may.work.service,10);assert.equal(may.work.leave,1);
 const day=may.day;
 for(let i=1;i<=5;i++)assert(!planLeave(may,day+i));
 assert(planLeave(may,day+6));assert(!planLeave(may,day+5,'cat',day+6));
 assert.equal(workPlan(may,day+6),'有休');assert(valid(copy(may)));
 const leave=copy(may);assert(fireChoice(leave,'apply'));
 assert.deepEqual(fireSchedule(leave).days,['休日','休日','休日','休日','休日','有休']);
 for(let i=1;i<=5;i++){
  night(leave);night(may);
  assert.equal(leave.work.leave,1);assert.equal(workInfo(leave).automatic,false);
  assert.equal(workInfo(may).place,'休日');assert.equal(workInfo(may).booked,1);
 }
 night(may);night(leave);assert.equal(workInfo(may).place,'有休');assert(workInfo(leave).automatic);
 night(leave);assert.equal(leave.fire.mode,'off');assert.equal(leave.work.service,11);
 // Reinstatement starts on schedule. The first Web meeting waits until Thursday.
 const back=start('2026-04-30');assert(fireChoice(back,'apply'));night(back);
 assert(fireChoice(back,'return'));assert.equal(workPlan(back,back.day+6),'在宅');
 for(let i=1;i<=5;i++){
  night(back);assert.equal(back.fire.mode,'on');assert(!workInfo(back).duty);
  assert.equal(workInfo(back).paid,8);assert(!back.log.some(x=>x.includes('復職　上司')));
 }
 night(back);assert.equal(gameDate(back),'2026-05-07');assert.equal(workInfo(back).place,'在宅');
 assert.equal(back.log.filter(x=>x.includes('復職　上司')).length,1);
 assert(workBegin(back,true));assert(!back.work.desk.office);assert(workEnd(back));night(back);
 assert.equal(back.log.filter(x=>x.includes('復職　上司')).length,1);
 // A shift already in progress and its pay survive migration. Release a legacy
 // booking on a newly recognised day off, only once and without reenrolling.
 const old=copy(may);old.work.slot=0;old.work.reason='';old.work.plans=[{day:old.day+2,reason:'cat'}];
 assert(workChange(old,'start'));assert(valid(copy(old)));
 for(let i=0;i<2;i++){
  resume(old,Date.now());assert.equal(old.work.phase,'shift');assert.equal(old.work.leave,1);
  assert.deepEqual(old.work.plans,[]);assert(valid(copy(old)));
 }
 assert(workEnd(old));night(old);assert.equal(workInfo(old).place,'在宅');
 console.log('Game calendar, pay, substitute holidays, booked leave, retirement, return and legacy saves OK');
}.toString()+')()')(assert,require('./src/holidays.json').holidays);
