// T422–424. Exercise the same save validation, private encounters and dates as the built game.
const fs=require('node:fs'),assert=require('node:assert/strict');
const files=['diary','company','calendar','social','offer','fan-mail','privacy','nyasa','fire','watch','finance','work','living','cat-appearance','jigsaw','claws','match','housing','goods','room-stories','quiz','guests','moments','daily','model','kitchen'];
new Function('assert','jpHolidays',files.map(file=>fs.readFileSync(__dirname+'/src/'+file+'.js','utf8')).join('\n')+'\n('+function verify(){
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
 // T507–511. A leap anniversary never changes the original day. Migration
 // keeps the current household and unclaimed finances without replaying elapsed days.
 const leap=fresh();assert(!chooseStart(leap,'2025-02-29'));assert(chooseStart(leap,'2024-02-29'));
 assert(!anniversary(leap));
 const nights=iso=>1+(Date.parse(iso)-Date.parse(leap.gameStart))/86400000;
 for(const [date,celebrate] of [['2025-02-27',false],['2025-02-28',true],['2025-03-01',false],['2028-02-28',false],['2028-02-29',true]]){
  leap.day=nights(date);assert.equal(gameDate(leap),date);assert.equal(anniversary(leap),celebrate);
 }
 assert.equal(leap.gameStart,'2024-02-29');
 const old=fresh();for(let i=1;i<38;i++){
  if(workInfo(old).duty){assert(workChange(old,'start'));assert(workChange(old,'finish'))}
  assert(tomorrow(old,true));
 }
 old.clock=(37*24+14)*3600;old.saved=t;
 assert.equal(old.work.leave,2);old.budget={...wallet(old),coins:120};
 socialState(old,t,'2026-03-07');nyasaCalendar(old,'2026-03-07');companyCalendar(old,'2026-03-07');
 check(old);
 const snapshots=()=>[old.clock,old.day,old.work.leave,wallet(old).coins,old.social.posts.length,old.log.length];
 const before=snapshots(),oldNews=copy(old.nyasa.news),last=old.finance.last;
 assert(chooseStart(old,'2024-04-01'));assert.equal(gameDate(old),'2024-05-08');
 assert(!chooseStart(old,'2024-04-02'));assert(!old.observations);
 assert.deepEqual(snapshots(),before);check(old);
 assert.equal(old.social.date,gameDate(old));assert.deepEqual(old.legacyDates.news,oldNews);
 calendarTick(old,t+360*h,'Asia/Tokyo');assert.deepEqual(snapshots(),before);check(old);
 for(let day=0;day<10;day++){assert(tomorrow(old,true));check(old)}
 assert.equal(old.finance.reports.length,10);assert.equal(gameDate(old),'2024-05-18');
 assert(old.finance.rows.every(r=>r[0]<=last||r[2]===gameDate(old,r[1])));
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
 // Device travel changes neither last week's issue nor money. Sleep closes the game Sunday.
 const la='America/Los_Angeles',tokyo='Asia/Tokyo',depart=Date.parse('2026-03-08T16:00:00Z');
 let trip=fresh();assert(chooseStart(trip,'2026-03-08'));
 assert(calendarTick(trip,depart,la));assert.equal(trip.nyasa.news[0].week,'2026-03-02');
 const beforeTravel=copy(trip);
 socialState(trip,depart,trip.calendar.date);
 trip.catTime+=5;assert(watchRecord(trip,watchHome(trip,'hand'),'video'));
 const id=socialCreate(trip,0),draft=socialDraft(trip,id);
 assert(socialSpend(trip,id,draft.left,draft.left));assert(socialPublish(trip,id,()=>.6));
 socialGain(trip,socialPost(trip,id),1000,trip.social.date);
 assert(calendarTick(trip,depart+h,tokyo));assert.equal(trip.calendar.date,'2026-03-09');
 assert.deepEqual(trip.nyasa.news.map(x=>x.week),['2026-03-02']);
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
  assert.equal(wallet(trip).coins,16);assert.equal(trip.social.report,null);
 }
 // A long absence ending on the same crossing must not backfill last week's issue.
 assert(calendarTick(beforeTravel,Date.parse('2026-09-06T17:00:00Z'),tokyo));
 assert.deepEqual(beforeTravel.nyasa.news.map(x=>x.week),['2026-03-02']);
 const payout=pendingGameIncome(trip);assert(payout>=1);
 assert(tomorrow(trip,true));check(trip);
 assert.deepEqual(trip.nyasa.news.map(x=>x.week),['2026-03-09','2026-03-02']);
 assert.equal(wallet(trip).coins,16+6+payout);assert.equal(trip.social.report.coins,payout);
 check(beforeTravel);
 // No unsolicited first-post prompt in the room, bell or badge.
 assert(chooseStart(v,'2024-02-29'));
 assert.notEqual(dailyNotice({...v,notices:JSON.parse(JSON.stringify(v.notices)),social:{posts:[{day:1}]}},true),'social');
 assert(!dailyNotice(v,true));
 assert(!v.notices.list.some(item=>item.key==='social'));
 assert(tomorrow(v,true));check(v);assert.equal(gameDate(v),'2024-03-01');
 assert(setNotice(v,'leave',true));assert(!setNotice(v,'leave',true));
 assert(!dailyNotice(v,false));assert.equal(dailyNotice(v,true),'leave');assert(!dailyNotice(v,true));
 assert(calendarTick(v,t+72*h,zone));assert(setNotice(v,'leave',true));assert(!dailyNotice(v,true));
 // A new review takes precedence on its morning. Old unread reviews stay in the bell.
 const morning=copy(v);
 morning.day++;
 assert(setNotice(morning,'return',true));
 assert(setNotice(morning,'review',true));
 assert(!dailyNotice(morning,false));
 assert.equal(dailyNotice(morning,true),'review');
 assert(!dailyNotice(morning,true));
 morning.day++;
 assert.equal(dailyNotice(morning,true),'return');
 assert(setNotice(morning,'review',false));assert(setNotice(morning,'review',true));
 morning.day++;
 assert(!dailyNotice(morning,true));
 assert(setNotice(morning,'review',false));assert(setNotice(morning,'review',true));
 assert.equal(dailyNotice(morning,true),'review');
 for(let i=0;i<40;i++){setNotice(v,'nyasa-'+i,true);setNotice(v,'nyasa-'+i,false)}
 assert.equal(v.notices.list.filter(item=>!item.active).length,30);
 assert.deepEqual(v.notices.list.filter(item=>item.active).map(item=>item.key),['leave']);check(v);
 const bad=copy(v);bad.calendar.zone='not-a-region';assert(!valid(bad));
 const u=adoptKitten('こむぎ','yarn','female','female');enterRoom(u);
 for(const key of ['start','scene','finish'])assert(workChange(u,key));
 assert(tomorrow(u,true));assert(workChange(u,'start'));assert(workChange(u,'finish'));
 const c=u.company,p=c.peer;
 assert.equal(companyGender(u),'male');assert(p.spoken);
 // T458. No external input or public record is involved in NYAIN.
 const chat=copy(u);
 observeDay(chat,t,'Asia/Tokyo');
 assert(addDiaryShot(chat,{frame:pose(chat),gender:'female',coat:chat.coatId,stage:'kitten'}));
 const hand=watchRecord(chat,watchHome(chat,'hand'),'photo');
 const roll=watchRecord(chat,{...watchScene(chat),site:'bed',event:'roll',key:'0-roll',mode:'live',frames:[]},'auto');
 assert(hand&&roll);check(chat);
 assert(!companyChange(chat,'share-1-clip'+roll));
 assert(!companyChange(chat,'share-1-entry0'));
 assert(!companyChange(chat,'share-8-none'));
 assert(!companyChange(chat,'share-0-https://example.invalid'));
 watchDiscover(chat,watchClip(chat,roll));
 const beforePrivate=x=>JSON.stringify([x.watch,x.observations,x.work,x.social,x.diary,x.company.week,x.log]);
 const privateBase=beforePrivate(chat);
 const list=nyainChoices(chat);assert(list.some(x=>x.key==='clip'+roll));
 assert(!chat.company.peer.share);assert.equal(beforePrivate(chat),privateBase);
 assert(companyChange(chat,'share-1-clip'+roll));
 const {due,...share}=chat.company.peer.share;assert(Number.isSafeInteger(due));assert.deepEqual(share,{day:chat.day,type:'video',caption:1,roll:true});check(chat);
 assert(companyChange(chat,'share-2-pic'+hand));check(chat);
 assert(companyChange(chat,'share-0-'+list.find(x=>x.source==='diary').key));check(chat);
 assert(companyChange(chat,'share-2-none'));check(chat);
 assert.equal(beforePrivate(chat),privateBase);
 assert(companyChange(chat,'pause'));assert(!companyChange(chat,'share-0-none'));check(chat);
 assert(companyChange(chat,'work'));assert(!chat.company.peer.share);check(chat);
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
}.toString()+')()')(assert,require('./src/holidays.json').holidays);
