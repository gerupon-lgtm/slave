// T422–424. Exercise the same save validation, private encounters and dates as the built game.
const fs=require('node:fs'),assert=require('node:assert/strict');
const files=['company','calendar','social','offer','fan-mail','privacy','nyasa','fire','watch','finance','work','living','cat-appearance','jigsaw','claws','match','housing','goods','room-stories','quiz','guests','moments','daily','model','kitchen'];
new Function('assert',files.map(file=>fs.readFileSync(__dirname+'/src/'+file+'.js','utf8')).join('\n')+'\n('+function verify(){
 const copy=v=>JSON.parse(JSON.stringify(v));
 const check=v=>assert(valid(copy(v)),'invalid on day '+v.day);
 const t=Date.parse('2026-03-07T12:00:00Z'),h=3600000;
 for(const hours of [72-1/60,72,168,720,4320]){
  const v=fresh(),trust=v.contact.trust;
  v.saved=t;resume(v,t+hours*h);resume(v,t+hours*h);
  assert.equal(!!v.reunion,hours>=72);
  v.action='food';assert(!greetAgain(v));v.action='';
  v.scene='toy';assert(!greetAgain(v));v.scene='room';
  check(v);
  assert.equal(!!greetAgain(v),hours>=72);
  check(v);
  resume(v,t-3600);assert(!greetAgain(v));
  assert.equal(v.saved,t+hours*h);
  assert.equal(v.contact.trust,trust);assert.equal(wallet(v).coins,16);
  assert.equal(v.day,1);
 }
 const nap=fresh();nap.life.phase='bowlSleep';nap.life.time=4;nap.life.bowlVisit='nap';
 nap.saved=t;resume(nap,t+72*h);assert(greetAgain(nap));assert.equal(nap.life.napReply.kind,'ear');
 assert.equal(nap.life.phase,'bowlSleep');check(nap);
 const shy=fresh();shy.nature='sensitive';shy.reunion=true;shy.contact.trust=.1;assert(greetAgain(shy));
 assert.equal(shy.life.phase,'lookBack');check(shy);
 const zone='America/New_York';
 for(const [a,b] of [['2026-03-08T05:00Z',23],['2026-11-01T04:00Z',25]]){
  const v=fresh(),start=Date.parse(a);
  assert(calendarTick(v,start,zone));const day=v.calendar.date;
  assert(!calendarTick(v,start+b*h-1,zone));
  assert(calendarTick(v,start+b*h,zone));
  assert(v.calendar.date>day);check(v);
  assert(!calendarTick(v,start+20*h,zone));
 }
 const v=fresh();
 assert(calendarTick(v,t,'America/Los_Angeles'));
 assert(calendarTick(v,t+4*h,'Asia/Tokyo'));
 assert(!calendarTick(v,t+4*h+1,'Asia/Tokyo'));
 assert.equal(v.calendar.date,'2026-03-08');
 assert(calendarTick(v,t+5*h,'America/Los_Angeles'));assert.equal(v.calendar.date,'2026-03-08');
 assert.equal(v.day,1);
 // T424. A flight crosses Monday without crossing midnight in the old zone.
 // Publish the local issue immediately, but leave unpaid views for a real close.
 const la='America/Los_Angeles',tokyo='Asia/Tokyo',depart=Date.parse('2026-03-08T16:00:00Z');
 let trip=fresh();
 assert(calendarTick(trip,depart,la));assert.equal(trip.nyasa.news[0].week,'2026-03-02');
 const beforeTravel=copy(trip);
 socialState(trip,depart,trip.calendar.date);
 trip.catTime+=5;assert(watchRecord(trip,watchHome(trip,'hand'),'video'));
 const id=socialCreate(trip,0),draft=socialDraft(trip,id);
 assert(socialSpend(trip,id,draft.left,draft.left));assert(socialPublish(trip,id,()=>.6));
 socialGain(trip,socialPost(trip,id),1000,trip.social.date);
 assert(calendarTick(trip,depart+h,tokyo));assert.equal(trip.calendar.date,'2026-03-09');
 assert.deepEqual(trip.nyasa.news.map(x=>x.week),['2026-03-09','2026-03-02']);
 trip.nyasa.news[0].read=true;
 const issued=copy(trip.nyasa);
 for(const [offset,region] of [[2,la],[3,tokyo],[4,tokyo]]){
  trip=copy(trip);calendarTick(trip,depart+offset*h,region);check(trip);
  assert.deepEqual(trip.nyasa,issued);assert.equal(trip.social.report,null);
  assert.equal(wallet(trip).coins,16);assert.equal(trip.day,1);
 }
 for(const offset of [23,24]){
  calendarTick(trip,depart+offset*h,tokyo);check(trip);
  assert.deepEqual(trip.nyasa,issued);
  assert.equal(wallet(trip).coins,17);assert.equal(trip.social.report.coins,1);
 }
 // A long absence ending on the same crossing must not backfill last week's issue.
 assert(calendarTick(beforeTravel,Date.parse('2026-09-06T17:00:00Z'),tokyo));
 assert.deepEqual(beforeTravel.nyasa.news.map(x=>x.week),['2026-09-07','2026-03-02']);
 check(beforeTravel);
 assert(setNotice(v,'leave',true));assert(!setNotice(v,'leave',true));
 assert(!dailyNotice(v,false));assert.equal(dailyNotice(v,true),'leave');assert(!dailyNotice(v,true));
 assert(calendarTick(v,t+72*h,zone));assert(setNotice(v,'leave',true));assert(!dailyNotice(v,true));
 for(let i=0;i<40;i++){setNotice(v,'nyasa-'+i,true);setNotice(v,'nyasa-'+i,false)}
 assert.equal(v.notices.list.length,32);check(v);
 const bad=copy(v);bad.calendar.zone='not-a-region';assert(!valid(bad));
 const u=adoptKitten('こむぎ','yarn','female','female');enterRoom(u);
 for(const key of ['start','scene','finish'])assert(workChange(u,key));
 assert(tomorrow(u,true));assert(workChange(u,'start'));assert(workChange(u,'finish'));
 const c=u.company,p=c.peer;
 assert.equal(companyGender(u),'male');assert(p.spoken);
 p.stage='friends';assert(companyChange(u,'visit-3'));check(u);
 assert(tomorrow(u,true));assert(companyInvite(u));check(u);
 const friends=JSON.stringify(ensureGuests(u).people),log=JSON.stringify(u.log);
 assert(startGuest(u,0,()=>.5,{colleague:true,self:false}));
 assert.equal(guestName(u,0),'後輩');check(u);
 assert(guestStep(u,'open'));check(u);
 tickGuest(u,1.5);assert(guestStep(u,'hold'));check(u);
 assert(guestStep(u,'bye'));check(u);
 assert(!companyInvite(u));assert(!u.visit);assert.equal(JSON.stringify(u.log),log);
 assert.equal(u.guests.colleague.count,1);assert.equal(JSON.stringify(u.guests.people),friends);
 const next=new Date(c.date+'T00:00Z');next.setUTCDate(next.getUTCDate()+8);
 assert(companyCalendar(u,next.toISOString().slice(0,10)));
 assert.equal(c.reports.length,1);assert.equal(c.minutes.length,1);
 assert(!companyCalendar(u,c.date));check(u);
 console.log('T422–424 reunion, nap, DST, time zones, notices, private guest, weekly and daily reports OK');
}.toString()+')()')(assert);
