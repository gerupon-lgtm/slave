// The device clock tracks real visits, never salaries or investments.
function calendarZone(){
 try{return Intl.DateTimeFormat().resolvedOptions().timeZone||'Asia/Tokyo'}catch{return 'Asia/Tokyo'}
}
function calendarDate(ms,zone){
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(ms);
 const part=k=>parts.find(p=>p.type===k).value;
 return [part('year').padStart(4,'0'),part('month'),part('day')].join('-');
}
function noticeState(v){
 return v.notices??={list:[],shown:[],last:''};
}
function setNotice(v,key,active){
 let entry=v.notices?.list.find(item=>item.key===key);
 if(!entry&&!active||entry?.active===active)return false;
 const n=noticeState(v);
 if(entry)n.list.splice(n.list.indexOf(entry),1);
 else entry={key,read:false,fresh:true};
 entry.active=active;
 if(key==='review'&&active)entry.day=v.day;
 if(!active)entry.fresh=false;
 else{entry.fresh=true;entry.read=false}
 n.list.unshift(entry);
 let expired=0;
 n.list=n.list.filter(x=>x.active||++expired<=30);
 return true;
}
// All commitments are indexed by game day. Civil arithmetic has no timezone or DST.
function gameDate(v,day=v.day){
 if(!v.gameStart)return financeDate();
 return socialDatePlus(v.gameStart,day-1);
}
function gameLabel(date){
 return Number(date.slice(5,7))+'月'+Number(date.slice(8))+'日（'+'日月火水木金土'[new Date(date+'T00:00:00Z').getUTCDay()]+'）';
}
function anniversary(v){
 if(!v.gameStart||v.day===1)return false;
 const date=gameDate(v),md=v.gameStart.slice(5);
 return date.slice(5)===md||(md==='02-29'&&date.endsWith('-02-28')&&gameDate(v,v.day+1).endsWith('-03-01'));
}
function suggestedStart(v){
 const lastDate=v.calendar?.date||calendarDate(v.saved||Date.now(),calendarZone());
 const start=socialDatePlus(lastDate,1-v.day);
 return companyDate(start)&&start>='1900-01-01'?start:financeDate();
}
function chooseStart(v,start){
 if(v.gameStart||!companyDate(start)||start<'1900-01-01'||start>'9900-12-31')return false;
 v.gameStart=start;
 const date=gameDate(v),a=v.social,c=v.company,f=v.finance;
 if(!companyDate(date)){delete v.gameStart;return false}
 if(typeof alignWorkCalendar==='function')alignWorkCalendar(v);
 if(typeof workAdoptSchedule==='function')workAdoptSchedule(v);
 // Retire only the unsolicited daily cushion. Preserve opened boxes and orders.
 if(v.house?.box==='sealed'){
  v.house.box='none';v.house.boxPlan='';
  if(v.action==='box'){v.action='';v.target=null}
  if(['toBox','boxWait'].includes(v.life?.phase))roomPhase(v.life,'rest');
 }
 // Keep receipts at their original dates. Only pending timers move to the new calendar.
 if(a||c||f||v.nyasa){
  const past=v.legacyDates={};
  if(f){
   past.ledger=f.last;
   if(f.reports?.length){past.reports=f.reports;delete f.reports}
   f.compared=date.slice(0,7);
  }
  if(a){
   const delta=(Date.parse(date)-Date.parse(a.date))/86400000;
   past.social=a.date;
   if(a.report){past.report=a.report;a.report=null}
   a.date=date;a.pending.date=date;a.picked=-1;
   if(v.fan){
    const fan=v.fan;
    past.mail=fan.mail.length;
    past.shift=delta;
    fan.closed='';
    if(fan.last)fan.last=socialDatePlus(fan.last,delta);
    for(const view of fan.views)view.date=socialDatePlus(view.date,delta);
   }
  }
  if(c){
   past.company=c.date;past.minutes=c.minutes.length;
   for(const report of c.reports)report.legacy=true;
   if(c.peer?.sent)c.peer.sent=c.peer.sent===c.date?date:socialDatePlus(date,-1);
   c.date=date;
   if(c.week)c.week.monday=companyMonday(date);
  }
  if(v.nyasa){
   past.news=v.nyasa.news;
   v.nyasa.news=[];
  }
 }
 if(v.notices)v.notices.last='';
 nyasaCalendar(v,date);
 if(typeof restoreBulletins==='function')restoreBulletins(v);
 return true;
}
function validGameClock(v){
 if(v.gameStart===undefined)return v.legacyDates===undefined;
 if(!companyDate(v.gameStart)||v.gameStart<'1900-01-01'||v.gameStart>'9900-12-31'||!Number.isSafeInteger(v.day)||v.day<1||v.day>3000000||!companyDate(gameDate(v)))return false;
 const h=v.legacyDates;
 if(h===undefined)return true;
 const nat=x=>Number.isSafeInteger(x)&&x>=0;
 if(!h||typeof h!=='object'||Array.isArray(h)||Object.keys(h).some(k=>!['ledger','reports','social','report','mail','shift','company','minutes','news'].includes(k)))return false;
 if(h.ledger!==undefined&&(!nat(h.ledger)||h.ledger>v.finance?.last))return false;
 if(h.company!==undefined&&(!companyDate(h.company)||!nat(h.minutes)||!Array.isArray(v.company?.minutes)||h.minutes>v.company.minutes.length))return false;
 if(h.social!==undefined&&!companyDate(h.social))return false;
 if(h.mail!==undefined&&(!nat(h.mail)||!Array.isArray(v.fan?.mail)||h.mail>v.fan.mail.length||!Number.isSafeInteger(h.shift)||Math.abs(h.shift)>3000000))return false;
 if(h.reports!==undefined&&(!Array.isArray(h.reports)||h.reports.length>30||!h.reports.every(x=>x&&companyDate(x.start)&&companyDate(x.end)&&isCoins(x.coins)&&isCoins(x.saved)&&nat(x.views))))return false;
 if(h.report!==undefined&&(!h.report||!companyDate(h.report.date)||!nat(h.report.views)||!nat(h.report.coins)))return false;
 if(h.news!==undefined&&(!Array.isArray(h.news)||h.news.length>13||!h.news.every(x=>x&&companyDate(x.week)&&nat(x.story)&&x.story<10)))return false;
 return true;
}
function calendarTick(v,ms,zone=calendarZone()){
 const a=v.calendar;
 if(!Number.isSafeInteger(ms)||ms<0||a&&ms<a.at||ms>253402214400000)return false;
 const date=calendarDate(ms,zone);
 if(!companyDate(date))return false;
 let changed=false;
 if(!a||a.zone!==zone||a.date<date){
  v.calendar={at:ms,date:a?.date>date?a.date:date,zone};changed=true;
 }
 // Title, travel and reopening never close a business day.
 if(!v.nyasa){nyasaCalendar(v,gameDate(v));changed=true}

 if(!v.notices?.list.some(x=>x.key==='social')){
  setNotice(v,'social',true);
  if(v.day>1||v.social?.posts?.length)v.notices.shown.push('social');
  changed=true;
 }
 if(setNotice(v,'leave',workInfo(v).leave>0&&fireEmployed(v)))changed=true;
 if(v.notices.list.some(x=>x.key==='fire')&&setNotice(v,'fire',fireEmployed(v)))changed=true;
 if(setNotice(v,'return',fireRetired(v)))changed=true;
 if(v.gameStart&&setNotice(v,'nyain',!!(v.company?.peer?.mode==='on'&&v.company.peer.pending&&!v.company.peer.read)))changed=true;
 if(typeof syncPeerLetter==='function'&&syncPeerLetter(v))changed=true;
 if(setNotice(v,'offer',!!v.offer?.current))changed=true;
 if(setNotice(v,'mail',fanUnread(v)>0))changed=true;
 if(setNotice(v,'address',!!privacyNotice(v)))changed=true;
 if(typeof courierNotices==='function'&&courierNotices(v))changed=true;
 return changed;
}
function dailyNotice(v,allowed){
 const n=v.notices,date=gameDate(v);
 if(!allowed||!n||!date||date<=n.last)return '';
 if(n.list.some(x=>x.key==='review'&&x.active&&!x.read&&x.day===v.day)){
  n.last=date;
  return 'review';
 }
 const id=['social','leave','return','fire'].find(k=>(k!=='social'||v.day===1&&!v.social?.posts?.length)&&
  n.list.some(x=>x.key===k&&x.active&&!x.read)&&!n.shown.includes(k));
 if(!id)return '';
 n.last=date;n.shown.push(id);
 return id;
}
function greetAgain(v){
 if(!v.reunion||!freeRoom(v)||v.target||v.intro||v.chore||v.thrill||v.action||v.quiz||v.relocation||
    v.house.flehmen||v.house.dodge||v.house.reply||v.life.napReply||v.guests?.bell)return '';
 const l=v.life;
 if(asleep(l)){
  l.napReply={kind:'ear',t:0};
  delete v.reunion;delete v.reunionDays;
  return '眠ったまま、片耳だけぴくり。';
 }
 if(l.phase!=='rest'||!canVisit(v))return '';
 ensureNature(v);
 l.right=v.p.x>v.cat.x;
 const shy=v.nature==='sensitive'&&v.contact.trust<.75;
 roomPhase(l,shy?'lookBack':'approachKnee');
 delete v.reunion;delete v.reunionDays;
 return shy?'ちらり。さっきより、少し長い。':'足音を聞いて、ひざもとへ。';
}
function validCalendar(v){
 if(!validGameClock(v))return false;
 if(v.reunion!==undefined&&v.reunion!==true)return false;
 if(v.reunionDays!==undefined&&(!v.reunion||!Number.isSafeInteger(v.reunionDays)||v.reunionDays<3))return false;
 const a=v.calendar,n=v.notices;
 if(a!==undefined){
  if(!a||!Number.isSafeInteger(a.at)||a.at<0||a.at>253402214400000||!companyDate(a.date)||
    typeof a.zone!=='string'||!a.zone||a.zone.length>100)return false;
  try{new Intl.DateTimeFormat('en-US',{timeZone:a.zone})}catch{return false}
 }
 if(n===undefined)return true;
 return !!n&&Array.isArray(n.list)&&n.list.length<=64&&n.list.filter(x=>!x?.active).length<=30&&
  n.list.every(x=>x&&typeof x.key==='string'&&/^(social|leave|offer|nyain|income|review|parcel|courier|slip|mail|address|fire|return|nyasa-[a-zA-Z0-9-]{1,12})$/.test(x.key)&&
   [x.active,x.read,x.fresh].every(b=>typeof b==='boolean')&&(!x.fresh||x.active&&!x.read))&&
  new Set(n.list.map(x=>x.key)).size===n.list.length&&Array.isArray(n.shown)&&n.shown.every(k=>['social','leave','fire','return'].includes(k))&&
  new Set(n.shown).size===n.shown.length&&(n.last===''||companyDate(n.last));
}
// A pending rent choice previews the same earnings as the committed close. No random draw.
function pendingGameIncome(v){
 if(!v.gameStart||!v.social||v.social.date!==gameDate(v))return 0;
 return v.social.posts.reduce((total,p)=>{
  const gain=p.status==='public'?socialCurve(p.plan,Math.min(30*socialMs,p.elapsed+socialMs))-socialCurve(p.plan,p.elapsed):0;
  return total+socialReward(p.channel,p.views+gain,p.edition)-p.paid;
 },0);
}
function closeGamePosts(v,date){
 const a=v.social;
 if(!a||a.date!==date)return 0;
 // This monotonically increasing counter measures play days only. It is never
 // compared to the system clock or used as the month of a transaction.
 socialGrow(v,a.utc+socialMs);
 const report=a.pending,amounts=new Map();
 for(const p of a.posts){
  const total=socialReward(p.channel,p.views,p.edition);
  if(total<=p.paid)continue;
  const delta=total-p.paid;
  amounts.set(p.catId,(amounts.get(p.catId)||0)+delta);
  report.coins+=delta;p.paid=total;
 }
 for(const [id,amount] of amounts)creditSocial(v,amount,'SNSビュー報酬',date,id);
 fanCloseDay(v,date);
 if(report.coins){
  // Keep a single bell entry for the latest payment, even on consecutive days.
  setNotice(v,'income',false);setNotice(v,'income',true);
 }
 a.report=report;a.date=socialDatePlus(date,1);a.pending=socialReport(a.date);
 return report.coins;
}
function openGameMorning(v){
 const date=gameDate(v);
 if(typeof courierNotices==='function')courierNotices(v);
 settleMonths(v,date);
 companyCalendar(v,date);
 nyasaCalendar(v,date);
 if(v.social&&socialWeek(date)!==socialWeek(socialDatePlus(date,-1)))socialRevive(v,date);
 if(typeof syncBulletins==='function')syncBulletins(v);
 if(typeof syncPeerLetter==='function')syncPeerLetter(v);
 if(anniversary(v))note(v,'記念日　'+v.name+'をお迎えした日。今年も一緒にお祝いした。');
}
