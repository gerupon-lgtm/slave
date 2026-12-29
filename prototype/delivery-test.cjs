// Real orders, workday delivery, delayed unboxing, and old-save migration.
const fs=require('node:fs'),assert=require('node:assert/strict');
const files=['company','calendar','social','offer','fan-mail','privacy','nyasa','fire','watch','finance','work','living','cat-appearance','jigsaw','claws','match','housing','goods','room-stories','quiz','guests','moments','daily','model','kitchen'];
new Function('assert','jpHolidays',files.map(file=>fs.readFileSync(__dirname+'/src/'+file+'.js','utf8')).join('\n')+'\n('+function verify(){
 const copy=v=>JSON.parse(JSON.stringify(v));
 const check=v=>assert(valid(copy(v)),'invalid on day '+v.day);
 const old=fresh();old.house.box='sealed';old.life.phase='toBox';
 assert(chooseStart(old,'2026-01-01'));assert.equal(old.house.box,'none');assert.equal(old.life.phase,'rest');check(old);
 const unpacked=fresh();unpacked.house.box='unpacked';
 assert(chooseStart(unpacked,'2026-01-01'));assert.equal(unpacked.house.box,'unpacked');check(unpacked);
 const order=(v,id='basket')=>installGoods(v,id,'',()=>.9,0,'packed',null,true);
 const v=fresh();assert(chooseStart(v,'2026-01-05'));check(v);assert.equal(v.house.box,'none');
 assert(!inspect(v,'box'));assert(order(v));assert(!order(v));assert.equal(wallet(v).coins,8);
 const place=x=>x.closet.items[0].ship;
 assert.equal(place(v),'road');assert(!moveGoods(v,1,'put'));assert(!moveGoods(v,1,'open'));check(v);
 assert(tomorrow(v));assert.equal(v.house.box,'none');assert.equal(place(v),'road');check(v);
 const home=copy(v);if(workInfo(home).place==='出社')assert(workChange(home,'change'));
 assert(workBegin(v,true));assert(v.work.desk.office);assert(!advanceOrders(v));
 workAdvance(v,600);assert(advanceOrders(v));assert.equal(place(v),'out');
 assert(!receiveOrder(v,'door'));assert(!advanceOrders(v));check(v);
 const bell=v.notices.list.find(x=>x.key==='parcel');assert(bell.fresh);bell.read=true;bell.fresh=false;
 assert.equal(place(v),'out');assert(!moveGoods(v,1,'put'));assert(workEnd(v));assert.equal(place(v),'in');check(v);
 const stored=copy(v);assert(moveGoods(stored,1,'open'));assert.equal(place(stored),'opened');check(stored);
 assert(moveGoods(stored,1,'box'));assert(stored.house.goodsBox);assert(!ownsPillow(stored.house));check(stored);
 assert(validRoomFrames([pose(stored)]));assert(!ownsPillow(frameState(pose(stored),stored.day).house));
 for(const plan of ['nest','ignore']){
  const play=copy(stored);play.house.boxPlan=plan;play.p={...desk};play.life.birdIn=-1;ensureGuests(play).seed=3;
  for(let i=0;i<1000&&!play.diary.album.some(e=>e.id===plan);i++)tick(play,.02);
  assert(play.diary.album.some(e=>e.id===plan));check(play);
  assert(play.diary.jobs.includes(play.day+'box'));assert(!ownsPillow(play.house));
 }
 assert(tomorrow(stored,true));check(stored);assert(stored.house.goodsBox);
 assert(moveGoods(stored,1,'box'));check(stored);assert.equal(stored.house.box,'none');
 resume(stored,100);assert(!ownsPillow(stored.house));check(stored);
 assert(moveGoods(stored,1,'box'));assert(moveGoods(stored,1,'box'));check(stored);
 assert(moveGoods(v,1,'put'));assert.equal(place(v),'opened');assert(!v.notices.list.find(x=>x.key==='parcel').active);
 assert(!moveGoods(v,1,'put'));assert(!activeParcel(v).elapsed);check(v);
 const parcel=activeParcel(v);let carried=0;
 for(let i=0;i<600&&parcel.watch<unboxTime.done;i++){
  advanceParcel(v,.02);
  if(parcel.watch>.5&&parcel.watch<unboxTime.arrive){
   assert(parcel.ship);assert(Math.abs(v.p.x-parcelRoute(v,parcel.watch).x)<2);
   const f=pose(v);assert(validRoomFrames([f]));assert(frameState(f,v.day).deliveries[0].ship);carried++;
  }
 }
 assert(carried>10);assert.equal(parcel.watch,unboxTime.done);check(v);
 assert(workBegin(home,true));assert(!home.work.desk.office);
 const skip=copy(home);assert(workEnd(skip));assert.equal(place(skip),'out');check(skip);
 workAdvance(home,600);assert(advanceOrders(home));assert.equal(place(home),'bell');check(home);
 const outside=copy(home);
 assert.match(receiveOrder(home,'receive',()=>0),/肉球/);assert(!receiveOrder(home,'receive'));
 assert.equal(place(home),'in');assert(!moveGoods(home,1,'put'));assert(workEnd(home));assert.equal(place(home),'in');check(home);
 assert(receiveOrder(outside,'outside'));assert.equal(place(outside),'out');assert(!receiveOrder(outside,'door'));
 assert(workEnd(outside));assert.equal(place(outside),'out');assert(receiveOrder(outside,'door'));
 assert.equal(place(outside),'in');assert(!receiveOrder(outside,'door'));check(outside);
 assert.equal(home.work.desk.caught,0);assert.equal(outside.work.desk.caught,0);
 const multi=fresh();assert(chooseStart(multi,'2026-01-01'));assert(order(multi));assert(order(multi,'motor'));
 assert(tomorrow(multi));workAdvance(multi,600);assert(advanceOrders(multi));
 assert(receiveOrder(multi,'outside',Math.random,2));assert.equal(place(multi),'bell');
 assert(receiveOrder(multi,'receive',Math.random,1));
 assert(moveGoods(multi,1,'open'));assert(multi.notices.list.find(x=>x.key==='parcel').active);
 assert(receiveOrder(multi,'door'));assert(moveGoods(multi,2,'open'));check(multi);
 assert(!multi.notices.list.find(x=>x.key==='parcel').active);
 assert(tomorrow(multi,true));assert.equal(multi.house.box,'none');check(multi);
 const invalid=copy(multi);invalid.closet.items[0].ship='road';assert(!valid(invalid));
 console.log('Orders, migration, doorstep, receipt, multiple parcels, work shifts, opening, replay and saves OK');
 // A scheduled delivery is independent of shop orders and the work location.
 const windows=new Set();
 function parcelDayTwo(seed,shop=false){
  const x=fresh();assert(chooseStart(x,'2026-01-05'));ensureGuests(x).seed=seed;
  if(shop)assert(order(x));
  assert(tomorrow(x));x.age=12;assert.equal(scheduledVisitor(x),9);check(x);return x;
 }
 for(const seed of [25,26,53]){
  const x=parcelDayTwo(seed),at=guestArrivalAt(x,9),label=parcelForecast(x);
  windows.add(label);assert.equal(guestArrivalAt(copy(x),9),at);
  assert(x.notices.list.some(n=>n.key==='courier'&&n.fresh));
  assert(at>=540&&at<720||at>=840&&at<1080);
  const remote=copy(x);assert(workChange(remote,'change'));
  assert.equal(guestArrivalAt(remote,9),at);
  workAdvance(x,at-1);tickDoorstep(x,.1);assert(!x.guests.bell);
  workAdvance(x,at);tickDoorstep(x,.1);assert.equal(x.guests.bell.i,9);
  assert(!parcelForecast(x));check(x);
 }
 assert.equal(windows.size,3);
 const office=parcelDayTwo(25,true),remote=copy(office);
 assert(workBegin(office,true));workAdvance(office,guestArrivalAt(office,9));
 assert(!deskCourier(office,1));assert(slipAtDoor(office));assert(workEnd(office));check(office);
 assert.equal(place(office),'in');assert(!office.guests.queue);
 assert(revealDoorstep(office));assert(office.visit.missed);assert(!slipAtDoor(office));
 assert(guestStep(office,'receive')&&guestStep(office,'bye'));check(office);
 // The next inspection will be the fifth discovery. Earlier notices have ended.
 for(const id of ['alone','stayed','early','called'])witness(remote,id);
 remote.diary.discovery=null;
 assert(workChange(remote,'change')&&workBegin(remote,true));
 workAdvance(remote,guestArrivalAt(remote,9));assert(advanceOrders(remote));
 assert(!deskCourier(remote,1));assert(receiveOrder(remote,'outside'));
 assert(deskCourier(remote,1));assert(deskCourier(remote,6));check(remote);
 const resumed=copy(remote),clock=resumed.clock;
 assert.equal(resumed.guests.bell.left,14);assert(startGuest(resumed,9));assert(!workDesk(resumed));
 assert(guestStep(resumed,'open')&&guestStep(resumed,'receive'));tickVisit(resumed,6);check(resumed);
 assert.equal(resumed.clock,clock);assert(guestStep(resumed,'bye')&&workDesk(resumed));
 assert.equal(resumed.diary.discovery.id,'inspection');assert.equal(progress(resumed.diary).points,2);
 assert(workEnd(resumed));assert(!slipAtDoor(resumed));assert.equal(place(resumed),'out');check(resumed);
 const after=copy(resumed),d=after.diary;
 assert.equal(d.stamp.kind,albumJob(5));assert.equal(d.stamp.t,0);
 watchDiary(after,3.4,false,true);assert.equal(d.stamp.t,0);assert.equal(d.discovery.t,0);
 watchDiary(after,stampDuration(d)+.01);assert(!d.stamp);
 watchDiary(after,discoverySeconds);assert(!d.discovery);
 witness(after,'inspection');assert(!d.discovery&&!d.stamp);assert.equal(progress(d).points,2);check(after);
 assert(!deskCourier(remote,14));assert(slipAtDoor(remote));assert(workEnd(remote));assert(!remote.guests.queue);
 const skipped=parcelDayTwo(53);assert(tomorrow(skipped,true));
 assert(slipAtDoor(skipped));assert(skipped.notices.list.some(n=>n.key==='slip'&&n.fresh));check(skipped);
 const fast=parcelDayTwo(26);assert(workBegin(fast,true)&&workEnd(fast));
 assert(slipAtDoor(fast));assert(tomorrow(fast,true));assert(!fast.guests.queue);check(fast);
 console.log('Family parcel windows, forecast, shift changes, mixed orders, receipt, timeout and skips OK');
}.toString()+')()')(assert,require('./src/holidays.json').holidays);
