// Dated homes use Monday = 0. Freeze today's assignment through saves and
// calendar updates. Undated homes and isolated scenarios retain their own slots.
const workWeek=['在宅','出社','在宅','出社','在宅','休日','休日'];
const workMilestones=[10,30,60,100];
const workPay=[8,10,12,15,18];
function certificationPay(w){
 const badges=w.learn?.badges||0;
 return (badges&2?2:badges&1?1:0)+Number(!!(badges&4));
}
function gradePay(w,grade){return workPay[grade]+certificationPay(w)}
const workRanks=['平社員','主任','係長','課長','部長'];
const workJobs={home:60,overtime:120,study:60};
const workReasons={personal:'理由なし',cat:'猫と過ごす',clinic:'通院に付き添う',emergency:'急病・急な通院'};
function freshWork(){
 return {slot:0,service:0,leave:0,accrued:0,letters:[],seen:0,
  switched:false,reason:'',engaged:false,phase:'ready',job:'',minutes:0,stopped:false,study:0};
}
// Dates are game-day indices; reservations spend one available day at the
// moment of confirmation. PTO accrual counts available and booked days together.
function workBooking(w,day){return w.plans?.find(p=>p.day===day)}
function holidayName(date){
 if(typeof jpHolidays==='undefined')return '';
 const label=jpHolidays[date];
 if(label!=='休日')return label||'';
 // Cabinet Office labels both kinds of statutory days off as 休日.
 const previous=socialDatePlus(date,-1),following=socialDatePlus(date,1);
 return jpHolidays[previous]&&jpHolidays[following]&&new Date(previous+'T00:00:00Z').getUTCDay()!==0?'国民の休日':'振替休日';
}
function workDay(v,day){
 if(!v.gameStart){
  const start=['off','return'].includes(v.fire?.mode)?-1:(v.work?.slot??0);
  return {slot:(start+day-v.day+7)%7};
 }
 const date=gameDate(v,day),slot=(new Date(date+'T00:00:00Z').getUTCDay()+6)%7;
 const holiday=holidayName(date);
 return holiday?{slot,holiday}:{slot};
}
function workRest(w){return w.slot>=5||!!w.holiday}
function workDuty(v,w){
 return !workRest(w)&&!w.reason&&!['leave','off','return'].includes(v.fire?.mode);
}
// A saved shift is never cancelled by an update. A future reservation that
// now falls on a day off returns to the available balance exactly once.
function alignWorkCalendar(v){
 if(!v.gameStart)return;
 const w=v.work??={...freshWork(),...workDay(v,v.day)};
 if(!w.plans?.length)return;
 const keep=w.plans.filter(p=>!workRest(workDay(v,p.day)));
 const refund=w.plans.length-keep.length;
 if(!refund)return;
 w.plans=keep;w.leave+=refund;
 setNotice(v,'leave',true);
 note(v,'勤務予定　休日と重なった有休 '+refund+'日を戻した。');
}
function firstWorkAfter(v,start){
 if(!v.gameStart)return start;
 let day=start;
 while(workRest(workDay(v,day)))day++;
 return day;
}
function workFirstBack(v,day){
 const f=v.fire;
 if(!f)return false;
 if(f.mode==='return')return day===firstWorkAfter(v,v.day+1);
 return f.mode==='on'&&day===firstWorkAfter(v,f.since);
}
function workFuture(v,day,w){
 const offset=day-v.day,plan=workDay(v,day);
 if(w.retired&&v.fire.mode!=='return')return '退職中';
 if(['request','leave'].includes(v.fire?.mode)){
  let n=w.leave+w.grant-Number(w.automatic);
  for(let i=1;n&&i<=offset;i++){
   const rest=workRest(workDay(v,v.day+i));
   if(i===offset)return rest?'休日':'有休';
   if(!rest)n--;
  }
  return '退職中';
 }
 if(workRest(plan))return '休日';
 if(workBooking(w,day))return '有休';
 return workFirstBack(v,day)?'在宅':workWeek[plan.slot];
}
function workPlan(v,day){
 const w=workInfo(v);
 return day===v.day?w.place:workFuture(v,day,w);
}
function planLeave(v,day,reason='personal',from=0){
 const w=v.work,plans=w?.plans||[];
 if(!w||v.fire&&v.fire.mode!=='on'||!Number.isSafeInteger(day)||day<=v.day||day>3000000||
    !Number.isSafeInteger(from)||from<0||from&&(!workBooking(w,from)||from<=v.day))return false;
 if(reason==='cancel'){
  if(!workBooking(w,day)||from)return false;
  w.plans=plans.filter(p=>p.day!==day);
  w.leave++;
 }else{
  if(!['personal','cat','clinic'].includes(reason)||!from&&!w.leave||workBooking(w,day)||
     workRest(workDay(v,day)))return false;
  if(!from)w.leave--;
  w.plans=plans.filter(p=>p.day!==from).concat([{day,reason}]).sort((a,b)=>a.day-b.day);
 }
 if(typeof setNotice==='function')setNotice(v,'leave',w.leave>0);
 return true;
}
function workSeconds(v){return Math.floor(v.clock||0)%86400}
function workClock(v){return Math.floor(workSeconds(v)/60)}
function workAdvance(v,minutes){
 const delta=minutes*60-((v.clock||0)%86400);
 if(delta>0){v.clock+=delta;v.lead=(v.lead||0)+delta}
}
function workScheduleChange(v){
 const w=workInfo(v),now=workClock(v);
 if(!w.duty||w.phase!=='ready'||now>=540)return null;
 const place=w.place==='出社'?'在宅':'出社';
 const move=place==='出社'?Math.max(510,now)+20:w.desk?.office?now+20:now;
 return {place,move,begin:Math.max(540,move),late:Math.max(0,move-540)};
}
function workLog(w){
 return w.desk??={office:false,late:0,caught:0,focus:0,risk:0,visits:0,
  watching:false,cam:0,visitor:'',at:0,extra:'',warned:false};
}
function workDesk(v){
 const w=v?.work;
 if(v?.visit?.kind==='guest'&&v.visit.i===9)return false;
 return !!(w?.desk&&(w.phase==='ready'&&w.desk.office||w.phase==='shift'||w.phase==='reply'));
}
function workLunch(v){return workClock(v)>=720&&workClock(v)<780}
// Remain on the same shift while the normal room or a game owns input.
function homeShift(v){
 return workDesk(v)&&!v.work.desk.office;
}
function homeBusy(v){
 return v.scene!=='room'||v.flow||v.visit||v.chore||v.thrill||v.quiz||v.relocation||v.jigsaw||
  v.action||v.target||v.holding||v.house.flehmen||inLap(v)||mealInProgress(v);
}
function homeRoom(v){
 return !!(homeShift(v)&&(workLunch(v)||homeBusy(v)||dojoOffer(v)));
}
function homePrivate(v){
 // An invitation or a cat eating alone never starts the meter.
 return !!(v.scene!=='room'||v.flow||v.visit||v.chore||v.jigsaw||v.action);
}
function homeClock(v,seconds,personal){
 const d=v.work.desk;
 // Work in game seconds. Split the step even when a frame straddles 13:00.
 const before=v.clock%86400;
 const elapsed=Math.max(0,Math.min(seconds,64800-before));
 if(before<43200)workTimer(v,Math.min(elapsed,43200-before),Math.random,personal);
 if(before<43200&&before+elapsed>=43200||before<46800&&before+elapsed>=46800){
  workClearTimer(d);d.watching=false;
 }
 const charged=Math.max(0,before+elapsed-Math.max(before,46800));
 v.clock+=elapsed;
 if(charged>0)workTimer(v,charged,Math.random,personal);
 if(workClock(v)>=1080&&workEnd(v))note(v,'仕事　'+workScene(workInfo(v),v));
}
function homeLabel(v){
 if(!homeShift(v))return '勤務終了';
 if(workLunch(v))return '昼休み　13時まで';
 const d=v.work.desk;
 const seconds=Math.floor(d.risk);
 if(d.visitor==='boss'&&workSeconds(v)-d.at<90)return '上司「猫と遊んでた？」';
 return 'サボり中　'+Math.floor(seconds/60)+'分'+String(seconds%60).padStart(2,'0')+'秒';
}
function workClearTimer(d){
 d.focus=0;d.risk=0;d.visits=0;d.visitor='';d.at=0;
}
function workTimer(v,seconds,random=Math.random,privateChat=false){
 const w=v.work,d=workLog(w);
 if(w.phase!=='shift'&&w.phase!=='reply'||workLunch(v))return;
 if(!d.watching&&!privateChat){
  if(d.risk>0&&(d.focus+=seconds)>=3600-1e-6)workClearTimer(d);
  return;
 }
 d.focus=0;
 d.risk+=seconds;
 if(d.risk+1e-6<(d.visits+1)*300)return;
 const n=workPlace(w)==='在宅'?0:random();
 d.visits++;
 const boss=d.visits===3||n<(d.visits===1?.5:.8);
 d.visitor=boss?'boss':n<(d.visits===1?.75:.9)?'junior':n<(d.visits===1?.90:.95)?'peer':'pass';
 d.at=workSeconds(v);
 if(!boss)return;
 // Only time exposed at the point of discovery is booked. The next
 // session starts fresh; an hour of focus cannot erase a known incident.
 d.caught+=300*d.visits;
 d.watching=false;d.visits=0;d.risk=0;
}
function workDeduction(base,d){
 const hours=Math.ceil(((d?.late||0)+(d?.caught||0))/3600);
 return Math.min(base,Math.round(base*hours/8));
}
// The old schedule could be started at any hour. Preserve an existing
// shift and never charge the first day of migration for time already played.
function workAdoptSchedule(v){
 const w=v.work;
 if(w?.desk||!workInfo(v).duty||w?.phase==='done')return;
 if(['shift','reply'].includes(w?.phase)){
  workLog(w).office=workPlace(w)==='出社';
 }else if(workClock(v)>=(workInfo(v).place==='出社'?510:540)&&workClock(v)<1080){
  const d=workLog(v.work??=freshWork());
  d.warned=true;d.migrated=true;
 }
}
function workBegin(v,skip=false){
 const w=v.work??=freshWork();
 if(!workInfo(v).duty||w.phase!=='ready')return false;
 const d=workLog(w);
 // Close the clean-tray close-up before leaving. The cat's visit and
 // any sand it scatters still play out when the room is visible again.
 if(v.life?.phase==='toTray')v.life.time=Math.max(v.life.time,trayHold);
 if(v.diary?.stamp)settleStamps(v.diary,v.diary.jobs.length-1);
 // Leaving for work ends a pending invitation, even during the commute.
 delete v.quizInvite;
 if(v.scene==='room'&&typeof dojoOffer==='function'&&dojoOffer(v)){
  passDuel(v);
  v.target=null;
 }
 const now=workClock(v);
 if(workPlace(w)==='出社'&&!d.office){
  if(!d.migrated)workAdvance(v,Math.max(510,now)+20);
  if(typeof seasonClear==='function')seasonClear(v);
  d.office=true;
 }
 if(skip)workAdvance(v,540);
 if(workClock(v)<540)return true;
 d.late=d.migrated?0:(workClock(v)-540)*60;delete d.migrated;
 return workChange(v,'start');
}
function workEnd(v,early=false){
 const w=v.work,office=workPlace(w)==='出社';
 if(!workChange(v,'finish'))return false;
 // A save from before the shift transition was added can resume at the desk.
 if(v.diary?.stamp)settleStamps(v.diary,v.diary.jobs.length-1);
 const d=workLog(w);
 d.watching=false;
 workAdvance(v,1080+(office?30:0));
 // Arrive at the door instead of resuming the morning's pose at the bowl.
 if(office&&v.scene==='room'&&v.p){
  delete v.house.seated;
  v.p={...doorAt};
  // Preserve an unfinished meal, tray visit or other interaction.
  if(typeof homeTrace==='function'&&homeTrace(v)==='wait'&&v.life.phase==='rest'&&
     freeRoom(v)&&!v.holding&&!v.chore&&!v.action&&!v.target&&!v.house.dodge&&!v.house.reply){
   v.cat={x:doorAt.x-50,y:doorAt.y+10};
   restCat(v,4);v.life.right=true;
  }
  if(Math.hypot(v.cat.x-v.p.x,v.cat.y-v.p.y)<42)v.p.x-=48;
 }
 if(typeof missFamilyParcel==='function')missFamilyParcel(v);
 if(typeof advanceOrders==='function')advanceOrders(v,office?'office':'home');
 if(d.extra==='yes'&&!early){
  const additional=Math.min(120,Math.floor(workInfo(v).remaining/60)*60);
  if(additional>0&&workChange(v,'tick-overtime-'+additional))workAdvance(v,1080+(office?30:0)+additional);
 }
 return true;
}

function workRankIndex(days){
 return workMilestones.filter(n=>days>=n).length;
}
// Sales work: only a closed, worked shift advances the review clock. The
// original "delayed" total remains readable in pre-review saves. Any part
// without a known cause stays non-recoverable instead of guessing its cause.
const careerPoints={
 sales:3,proof:2,call:3,flow:2,route:2,order:2,memo:2,ink:2,meet:2,cost:2,
 load:2,photo:2,inspect:2,demo:3,pitch:3
};
const careerAdjust={S:3,A:2,B:0,C:0,D:-2};
function careerState(w){
 return w.career??{jobs:[],history:[],personal:0,late:0,declined:null,appointment:null};
}
function careerJobOK(kind,points,delegated){
 if(typeof kind!=='string'||!Object.hasOwn(careerPoints,kind)||typeof delegated!=='boolean')return false;
 const win=careerPoints[kind];
 // Historical scores (including zero-point delegation) are immutable.
 return points===0||points===-1||!delegated&&(points===1||points===win||win===3&&points===-2);
}
function careerRecord(v,kind,points,delegated=false){
 const w=v.work;
 if(!w?.engaged||!careerJobOK(kind,points,delegated)||!workInfo(v).credit)return false;
 const c=careerState(w);
 if(c.jobs.at(-1)?.day===v.day)return false;
 c.jobs.push({day:v.day,kind,points,delegated});
 w.career=c;
 return true;
}
// Count the full value of every offered assignment, including delegation.
// Use whole-point thresholds so a rounded display percentage cannot qualify.
function careerTargets(max,handled){
 if(!max||handled<2)return {A:5,S:8};
 return {A:Math.min(5,Math.ceil(max/2)),S:Math.min(8,Math.ceil(max*3/4))};
}
function careerGrade(score,max,handled){
 const {A,S}=careerTargets(max,handled);
 return score>=S?'S':score>=A?'A':score>=0?'B':score>=-3?'C':'D';
}
function careerTally(jobs,rateEligible=true){
 const handled=jobs.filter(j=>!j.delegated).length;
 const sum=jobs.reduce((n,j)=>n+j.points,0);
 const max=jobs.reduce((n,j)=>n+careerPoints[j.kind],0);
 // A whole old period could have four or more zero-point delegations.
 const score=jobs.length>=4&&!handled?Math.min(-4,sum):sum;
 const grade=careerGrade(score,max,rateEligible?handled:0);
 return {count:jobs.length,handled,max,score,grade,adjust:careerAdjust[grade]};
}
// Include delegated tasks in both the score and the points available. Compare
// whole points, never a rounded percentage, to decide a certificate.
function careerAchievement(jobs,pendingKind){
 const pending=Object.hasOwn(careerPoints,pendingKind)?careerPoints[pendingKind]:0;
 const {score,max:completed}=careerTally(jobs),max=completed+pending;
 return {max,score,percent:max?Math.round(100*score/max):0,
  excellent:Math.ceil(75*max/100),special:Math.ceil(90*max/100)};
}
const careerSouvenirs={shield:'化粧箱入りの盾',pen:'高級ボールペン',mug:'社名入りマグカップ'};
// Certificates are a view of completed work. A restored ledger has the same
// souvenirs without granting pay, grade changes or morning events again.
function careerBest(history,end=history.length){
 let best=0;
 for(let i=0;i<end&&i<history.length;i++)best=Math.max(best,history[i].score);
 return best;
}
function careerHonors(history,index=history.length-1,previousBest=careerBest(history,index)){
 const h=history[index],titles=[];
 if(!h?.jobs.length)return null;
 const achievement=careerAchievement(h.jobs);
 const legacy=h.awardVersion===undefined;
 const special=h.score>=achievement.special||legacy&&h.score>=15;
 const excellent=h.score>=achievement.excellent||legacy&&h.score>=12;
 if(h.jobs.every(j=>!j.delegated)){
  if(h.jobs.every(j=>j.points===careerPoints[j.kind]))titles.push('パーフェクト賞');
  titles.push('皆勤対応賞');
 }
 if(index>0&&h.score>previousBest)titles.push('自己最高記録');
 // Prior to v0.118, the best award used fixed thresholds. Keep its item
 // when an unmarked, already settled review gains a higher award.
 const oldGift=legacy&&(h.score>=15?'shield':h.score>=12?'pen':titles.length?'mug':null);
 if(special)titles.unshift('営業部特別賞');
 else if(excellent)titles.unshift('営業部優秀賞');
 if(!titles.length)return null;
 const gift=special?'shield':excellent?'pen':'mug';
 const gifts=oldGift&&oldGift!==gift?[gift,oldGift]:[gift];
 return {titles,achievement,gift,gifts,souvenir:careerSouvenirs[gift],
  ...(oldGift==='pen'&&gift==='shield'?{previousTitle:'営業部優秀賞'}:{}),
  message:special?'来期はもっと任せられるな！':excellent?'見事な成績だね。いつもありがとう！':
   titles[0]==='パーフェクト賞'?'全件成功、お見事！':titles[0]==='皆勤対応賞'?'全部引き受けてくれて助かったよ。':'自己最高だね。おめでとう！'};
}
function careerGradeIndex(w){
 return Math.max(w.career?.appointment?.grade??0,workRankIndex(w.service-(w.delayed||0)-(w.pausedDays||0)));
}
function careerDutyLeft(w){
 const a=w.career?.appointment;
 return a?Math.max(0,20-Math.max(0,w.service-a.start)):0;
}
function careerManaging(w){
 return careerDutyLeft(w)>0&&w.service>=w.career.appointment.start;
}
function careerReport(w){
 return (w.slot===1||w.slot===4)&&careerManaging(w);
}
// Bonus projections use only already closed periods in this particular
// twenty-day window. The second half is added when its final shift closes.
// v3 and older already promised a fixed adjustment. Keep that half intact.
const bonusFactors={S:2,A:1.5,B:1,C:0.5,D:0};
function bonusDelta(h,rate){return h.awardVersion===4?rate*(bonusFactors[h.grade]-1):h.adjust}
function bonusLabel(h){
 return h.awardVersion===4?'賞与　役職給×'+bonusFactors[h.grade]:'賞与の調整 '+(h.adjust>0?'＋':'')+h.adjust+'コイン';
}
function careerFirstHalf(w,rate){
 const last=w.career?.history?.at(-1);
 return w.service%20>=10&&last?.service===w.service-w.service%10?bonusDelta(last,rate):0;
}
function careerInfo(v){
 const w=v.work??freshWork();
 const {jobs,history,personal,late}=careerState(w);
 const duty=workDuty(v,w);
 return {jobs,history,personal,late,unknown:(w.delayed||0)-personal-late,
  ...careerTally(jobs),untilReview:10-w.service%10,
  bonusEstimate:Math.round(2*workPay[careerGradeIndex(w)]+careerFirstHalf(w,workPay[careerGradeIndex(w)])),
  manager:careerManaging(w),report:duty&&careerReport(w),dutyLeft:careerDutyLeft(w)};
}
function careerRecommendation(v){
 const w=v.work;
 if(!w?.career)return '';
 const c=w.career,a=c.history.at(-2),b=c.history.at(-1);
 if(!a||a.service+10!==b.service||b.service!==w.service-w.service%10)return '';
 if(a.grade==='D'&&b.grade==='D')return 'poor';
 if(c.declined!==null&&w.service-c.declined<40)return '';
 if(a.adjust<=0||b.adjust<=0)return '';
 return a.grade==='S'&&b.grade==='S'?'lead':'support';
}
function careerDecline(v){
 const w=v.work;
 if(!w)return false;
 const c=careerState(w);
 c.declined=w.service;w.career=c;
 return true;
}
function careerAppoint(v,target){
 const w=v.work;
 if(!w||careerDutyLeft(w)>0||!Number.isInteger(target)||target<2||target>4)return false;
 const c=careerState(w),from=careerGradeIndex(w),grade=Math.max(from,target);
 if(grade>from+2)return false;
 // An arrival after work must neither reprice an earned wage nor use
 // the first day of the twenty-shift term. Never add a second jump.
 // "engaged" is also set by caring for a cat before the shift starts.
 const completed=w.engaged&&w.phase!=='ready';
 c.appointment={day:v.day,start:w.service+Number(completed),from,grade};
 if(!completed&&!w.reason&&careerReport({slot:w.slot,service:w.service,career:c})){
  const spent=w.minutes+w.study+(v.editSpent||0);
  if(spent>120+(v.freeBonus||0))c.appointment.spent=spent;
 }
 if(grade>from)w.letters.push({day:v.day,cat:'',grade});
 w.career=c;
 return true;
}
function careerClosing(w,credit,deduction,grade){
 const c=careerState(w),service=w.service+Number(credit);
 const held=credit&&deduction>0&&grade<4;
 // Lateness wins if both occurred. The same day is never charged twice.
 const late=c.late+Number(held&&!!w.desk.late);
 const personal=c.personal+Number(held&&!w.desk.late);
 let review=null;
 if(credit&&service%10===0){
  const {score,grade,adjust}=careerTally(c.jobs);
  const recovered=Number(adjust>0&&personal>0);
  review={service,score,grade,adjust,recovered,jobs:c.jobs,awardVersion:4};
 }
 const recovery=review?.recovered??0;
 return {personal:personal-recovery,late,review,delayed:(w.delayed||0)+Number(held)-recovery};
}
function workCatOnLap(v,time=workClock(v)){
 return !!v.work?.sales?.lap&&time>=570&&time<660;
}
function workCatTitle(w,name){
 return name+['','さん','検品主任','議事録係長','議事録係長','部長'][w.seen];
}
function workPlace(w){
 if(workRest(w))return '休日';
 if(w.reason)return '有休';
 const planned=workWeek[w.slot];
 return w.switched?(planned==='在宅'?'出社':'在宅'):planned;
}
function workAvailable(v,duty){
 const base=['off','return'].includes(v.fire?.mode)?480-60*v.fire.help:duty?(v.work&&careerReport(v.work)?120:180):360;
 return base+(v.freeBonus??0);
}
function workInfo(v){
 const w=v.work??freshWork(),{slot,service,leave,accrued,reason,minutes,study}=w;
 const mode=v.fire?.mode,retired=mode==='off'||mode==='return',automatic=mode==='leave'&&!workRest(w);
 const place=retired?'退職中':automatic?'有休':workPlace(w);
 const duty=workDuty(v,w),credit=duty&&w.engaged;
 const eligible=service-(w.delayed||0)-(w.pausedDays||0),grade=careerGradeIndex(w),a=w.career?.appointment;
 const rate=workPay[a&&a.start>service?a.from:grade],allowance=retired?0:certificationPay(w);
 const base=retired?0:rate+allowance;
 const deduction=workDeduction(base,w.desk),salary=base-deduction;
 const booked=w.plans?.length||0;
 const closing=careerClosing(w,credit,deduction,grade);
 const bonusDay=credit&&(service+1)%20===0;
 const extra=Math.floor(minutes/60),bonus=bonusDay?
  Math.round(rate*2+careerFirstHalf(w,rate)+bonusDelta(closing.review,rate)):0;
 const pausedDays=(w.pausedDays||0);
 // Voluntary deferrals never affect service, leave or review periods.
 const pause=credit&&w.holdRank&&grade<4?Math.max(0,service+1-closing.delayed-pausedDays-workMilestones[grade]+1):0;
 const promotion=credit&&!w.holdRank&&service+1-closing.delayed-pausedDays>=workMilestones[grade]?workRanks[grade+1]:'';
 const grant=credit&&accrued===9&&leave+booked<3?1:0;
 const available=workAvailable(v,duty),editSpent=v.editSpent??0;
 const relief=retired&&!fireNeedsHelp(v)?fireShort(v):0;
 const tomorrow=workFuture(v,v.day+1,{...w,grant,automatic,retired});
 return {...w,place,duty,credit,available,editSpent,remaining:Math.max(0,available-minutes-study-editSpent),
  relief,rentHelp:mode==='off'?relief*60:0,retired,automatic,
  gradeIndex:grade,rate,allowance,bonusDay,pause,closing,base,deduction,booked,salary,extra,bonus,paid:salary+extra+bonus,rank:workRanks[grade],promotion,grant,
  untilLeave:retired?10:10-accrued,untilBonus:20-service%20,
  nextRank:workRanks[grade+1]||'',untilRank:(workMilestones[grade]??eligible)-eligible,
  tomorrow};
}
// Editing only consumes today's time. The draft carries its own progress,
// so cancelling a draft, switching workplace or taking leave never refunds it.
function workSpend(v,n){
 if(!Number.isSafeInteger(n)||n<=0||n%10||n>510||!workTimeFields(v))return false;
 const w=workInfo(v);
 if(n>w.remaining)return false;
 v.editSpent=w.editSpent+n;
 return true;
}
function workEngaged(v,care=false){
 if(['leave','off','return'].includes(v.fire?.mode))return;
 const w=v.work??freshWork();
 if(workRest(w)||w.reason||care&&v.gameStart){
  if(!v.company?.topic&&typeof companyRecord==='function')companyRecord(v,'care');
  return;
 }
 if(w.engaged)return;
 w.engaged=true;
 v.work=w;
 if(typeof companyRecord==='function')companyRecord(v,'care');
}
function nextWork(v){
 const w=workInfo(v),letters=w.letters.map(x=>({...x}));
 const plans=w.plans||[],booked=workBooking(w,v.day+1);
 if(w.promotion){
  const letter={day:v.day+1,cat:''};
  if(w.gradeIndex!==letters.length)letter.grade=w.gradeIndex+1;
  letters.push(letter);
 }
 const plan=workDay(v,v.day+1);
 const next={...freshWork(),...plan,service:w.service+Number(w.credit),
  switched:w.tomorrow==='在宅'&&workWeek[plan.slot]==='出社',
  delayed:w.closing.delayed,
  ...(w.learn||w.study?{learn:JSON.parse(JSON.stringify(studyState(w)))}:{}),
  ...(w.holdRank?{holdRank:true}:{}),
  ...((w.pausedDays||w.pause)?{pausedDays:(w.pausedDays||0)+w.pause}:{}),
  reason:booked?.reason||'',plans:plans.filter(p=>p.day>v.day+1).map(x=>({...x})),
  leave:w.leave+w.grant-Number(w.automatic),accrued:w.retired?0:(w.accrued+Number(w.credit))%10,seen:w.seen,letters};
 if(w.credit||w.career){
  const c=careerState(w),{personal,late,review}=w.closing;
  next.career={...c,personal,late,jobs:review?[]:c.jobs.slice(),
   history:review?[...c.history,review]:c.history};
 }
 if(typeof nextSales==='function'){
  const sales=nextSales(v);
  if(sales)next.sales=sales;
 }
 return next;
}
const careerComment={S:'Ｓ評価だ。よくやったね！',A:'いい仕事だったね。',B:'引き続きよろしく。',C:'次は一緒に見直そう。',D:'一度、面談しよう。'};
function workMorning(v,info){
 delete v.editSpent;
 if(v.fire)fireMorning(v,info);
 if(typeof setNotice==='function')setNotice(v,'leave',v.work.leave>0);
 const w=v.work,last=w?.letters.at(-1);
 if(last?.day===v.day)note(v,'辞令　今日から'+workRanks[careerGradeIndex(w)]+'に任命。上司の印に肉球がひとつ。');
 if(info?.deduction)note(v,'給与　遅刻 '+info.desk.late/60+'分、勤務中の私用 '+info.desk.caught/60+
  '分で −'+info.deduction+'コイン。'+(info.nextRank?'昇進は１勤務日延期。':''));
 const review=info?.closing?.review;
 if(review){
  const honors=careerHonors(w.career.history);
  if(honors){
   note(v,'社内表彰　'+honors.titles.join('・')+'　記念品は'+honors.souvenir+'。上司「'+honors.message+'」');
   if(typeof awardCatMorning==='function')awardCatMorning(v,honors.gift);
  }
  if(typeof setNotice==='function'){setNotice(v,'review',false);setNotice(v,'review',true)}
  note(v,'業績評価 '+review.grade+'　上司「'+careerComment[review.grade]+'」'+
   (review.recovered?'私用による昇進の遅れを１日取り戻した。':''));
 }
 if(info?.credit&&careerReport(info))note(v,'昨日は本社への報告に１時間を使った。');
 if(info?.credit&&careerManaging(info)&&careerDutyLeft(info)===1)note(v,'営業所の立て直しが一段落。役職と基本給はそのまま、いつもの勤務へ。');
 if(typeof companyMorning==='function')companyMorning(v,last?.day===v.day);
}

// A work meeting and a sales call can share the same home shift. Use the
// meeting roll itself as the day key, including weeks closed on an old save.
function workWitnessed(v){
 return v.company?.week?.day===v.day||v.company?.minutes?.at(-1)?.day===v.day;
}
function salesCameo(v,witnessed){
 const w=v.work,id=w?.sales?.job?.id;
 if(!w?.engaged||w.phase!=='shift'||workPlace(w)!=='在宅'||workWitnessed(v)||
    typeof companyRecord!=='function')return false;
 // Only ordinary price negotiations connect directly to the store owner.
 // The other screens show a supervisor or junior colleague on the call.
 witnessed??=Object.hasOwn(careerPoints,id)&&(id!=='sales'||careerManaging(w));
 if(!witnessed)return false;
 w.seen=Math.min(5,w.seen+1);
 companyRecord(v,'key');
 return true;
}

// Actions apply to a draft. Confirmation and durable storage belong to the UI.
function workChange(v,action){
 const w=v.work??freshWork(),info=workInfo(v),before=info.duty&&w.phase==='ready';
 if(action==='change'&&before){
  const plan=workScheduleChange(v);
  if(!plan)return false;
  const away=w.desk?.office;
  w.switched=!w.switched;
  if(away||plan.place==='出社'&&workClock(v)>=510){
   workLog(w).office=plan.place==='出社';
   if(w.desk.office&&typeof seasonClear==='function')seasonClear(v);
   workAdvance(v,plan.move);
  }
 }else if(action.startsWith('approve-')&&before&&w.leave>0){
  const reason=action.slice(8);
  if(reason!=='emergency'||workClock(v)>=540)return false;
  if(w.desk?.office)workAdvance(v,workClock(v)+20);
  delete w.desk;
  w.reason=reason;w.switched=false;w.leave--;w.engaged=false;
 }else if(action==='start'&&before){
  w.phase='shift';w.engaged=true;
 }else if(action==='scene'&&w.phase==='shift'){
  w.phase='reply';
  if(info.place==='在宅'&&!workWitnessed(v))w.seen=Math.min(5,w.seen+1);
 }else if(['seat-box','seat-lap','seat-bed'].includes(action)&&
  w.phase==='shift'&&info.place==='在宅'&&w.seen===5){
  w.phase='reply';
 }else if(action==='finish'&&['shift','reply'].includes(w.phase)){
  w.phase='done';
 }else if(action==='stop'&&w.job&&!w.stopped&&w.minutes<workJobs[w.job]){
  w.stopped=true;
 }else{
  const step=/^tick-(home|overtime|study)-([1-9]0|1[012]0)$/.exec(action);
  if(!step)return false;
  const [,kind,amount]=step,add=Number(amount);
  const studying=kind==='study';
  if(studying){
   if(['shift','reply'].includes(w.phase))return false;
  }else if(!info.duty||w.stopped||w.job&&w.job!==kind)return false;
  const left=workJobs[kind]-(studying?studyState(w).minutes[studyState(w).subject]%60:w.minutes);
  if(add>left||add>info.remaining||!studying&&left>info.remaining&&left===workJobs[kind])return false;
  if(studying){
   const l=learning(w);
   l.minutes[l.subject]+=add;
   w.study+=add;
  }
  else{
   w.phase='done';w.engaged=true;w.job=kind;w.minutes+=add;
  }
 }
 v.work=w;
 if(action==='start'&&typeof checkTransfer==='function'&&typeof branchCheck==='function'&&
    careerRecommendation(v))checkTransfer(v);
 if(action.startsWith('approve-')&&typeof setNotice==='function')setNotice(v,'leave',w.leave>0);
 const finish=w.phase==='done'&&info.phase!=='done';
 if(typeof companyShift==='function'&&(action==='start'||(action==='scene'||action.startsWith('seat-'))&&!workWitnessed(v)||
  finish&&info.phase==='ready'))companyShift(v,action);
 if(typeof watchShift==='function'&&info.place==='出社'&&(action==='start'||finish)){
  watchShift(v,finish?'finish':'start');
 }
 return true;
}

function workTimeFields(v){
 return (v.freeBonus===undefined||[0,10,20,30].includes(v.freeBonus))&&
  (v.editSpent===undefined||Number.isSafeInteger(v.editSpent)&&v.editSpent>=0&&v.editSpent<=510&&v.editSpent%10===0);
}
function validCareer(v){
 const w=v.work,c=w.career;
 if(c===undefined)return true;
 const nat=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
 const shape=(x,n)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===n;
 if(!shape(c,6)||!nat(c.personal,w.service)||!nat(c.late,w.service)||
   c.personal+c.late>(w.delayed||0)||c.declined!==null&&!nat(c.declined,w.service)||
   !Array.isArray(c.history)||c.history.length>Math.floor(w.service/10))return false;
 const a=c.appointment;
 if(a!==null&&(!shape(a,a?.spent===undefined?4:5)||!nat(a.day,v.day)||!a.day||
   a.spent!==undefined&&(!nat(a.spent,210)||a.spent%10||a.spent<=120)||
   !nat(a.start,Math.min(a.day,w.service+Number(w.engaged)))||
   !nat(a.grade,4)||a.grade<2||!nat(a.from,a.grade)||a.grade>a.from+2||
   a.start>w.service&&(a.day!==v.day||w.phase==='ready')))return false;
 let day=0;
 function jobsOK(jobs,limit){
  if(!Array.isArray(jobs)||jobs.length>limit)return false;
  for(const j of jobs){
   if(!shape(j,4)||!nat(j.day,v.day)||j.day<=day||!careerJobOK(j.kind,j.points,j.delegated))return false;
   day=j.day;
  }
  return true;
 }
 let service=w.service-w.service%10-10*c.history.length;
 for(const entry of c.history){
  service+=10;
  // Unmarked and v2 settlements used point-only grades. Never regrade or
  // replay their bonus, promotion recovery or transfer on a later restore.
  if(!shape(entry,entry?.awardVersion===undefined?6:7)||
     ![undefined,2,3,4].includes(entry.awardVersion)||entry.service!==service||
     !jobsOK(entry.jobs,10)||!nat(entry.recovered,1))return false;
  const t=careerTally(entry.jobs,entry.awardVersion>=3);
  if(entry.score!==t.score||entry.grade!==t.grade||entry.adjust!==t.adjust||entry.recovered&&t.adjust<=0)return false;
 }
 if(day>=v.day||!jobsOK(c.jobs,w.service%10+Number(w.engaged)))return false;
 return day<v.day||w.engaged;
}
function validWorkLetters(v){
 const w=v.work,a=w.career?.appointment;
 if(!Array.isArray(w.letters)||w.letters.length>4)return false;
 let rank=0,last=0,appointed=false;
 for(const x of w.letters){
  if(!x||!Number.isSafeInteger(x.day)||x.day<=0||x.day>v.day||x.day<last||
     typeof x.cat!=='string'||x.cat.length>21||x.cat&&!w.seen)return false;
  // Earlier appointments can also skip a grade. Keep their letters when
  // returning to the city and later accepting a second leadership role.
  if(x.grade!==undefined){
   if(!a||!Number.isInteger(x.grade)||x.grade<2||x.grade>4||x.grade<=rank||
      x.grade>rank+2||Object.keys(x).length!==3)return false;
   if(x.day===a.day&&rank===a.from){
    if(x.grade!==a.grade)return false;
    appointed=true;
   }else if(x.day>a.day&&(x.day===last||x.grade!==rank+1||x.day<=workMilestones[rank]))return false;
   rank=x.grade;
  }else{
   if(x.day===last||x.day<=workMilestones[rank]||Object.keys(x).length!==2)return false;
   rank++;
  }
  last=x.day;
 }
 return rank===careerGradeIndex(w)&&(!a||a.grade===a.from||appointed);
}
function validWork(v){
 const w=v.work;
 if(!workTimeFields(v)||v.fire!==undefined&&(typeof validFire!=='function'||!validFire(v)))return false;
 if(w===undefined)return v.company===undefined&&(v.editSpent??0)<=workAvailable(v,true);
 if(!w||typeof w!=='object'||Array.isArray(w)||!Number.isSafeInteger(v.day))return false;
 const keys=Object.keys(freshWork()).concat(['holiday','delayed','plans','desk','career','sales','learn','holdRank','pausedDays'].filter(k=>Object.hasOwn(w,k)));
 if(Object.keys(w).length!==keys.length||!keys.every(key=>Object.hasOwn(w,key)))return false;
 const whole=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 if(!whole(w.slot,6)||!whole(w.service,v.day-1)||!whole(w.accrued,9)||w.accrued>w.service||
  !whole(w.leave,3)||!whole(w.seen,5)||!whole(w.study,510)||w.study%10||
  ![w.engaged,w.switched,w.stopped].every(b=>typeof b==='boolean')||
  !['ready','shift','reply','done'].includes(w.phase)||
  !['','home','overtime'].includes(w.job)||!whole(w.minutes,workJobs[w.job]??0)||w.minutes%10||
  typeof w.reason!=='string'||w.reason!==''&&!Object.hasOwn(workReasons,w.reason))return false;
 if(Object.hasOwn(w,'holiday')&&(!v.gameStart||!w.holiday||workDay(v,v.day).holiday!==w.holiday))return false;
 if(w.delayed!==undefined&&!whole(w.delayed,w.service))return false;
 if(w.holdRank!==undefined&&w.holdRank!==true||w.pausedDays!==undefined&&!whole(w.pausedDays,w.service-(w.delayed||0))||
    w.learn!==undefined&&!validLearning(w.learn))return false;
 if(!validCareer(v)||!validWorkLetters(v))return false;
 if(w.sales!==undefined&&(typeof validSales!=='function'||!validSales(v)))return false;
 if(w.plans!==undefined&&(!Array.isArray(w.plans)||w.plans.length+w.leave>3||
    w.plans.length>0&&v.fire&&v.fire.mode!=='on'||
    !w.plans.every((p,i)=>p&&Object.keys(p).length===2&&Number.isSafeInteger(p.day)&&
     p.day<=3000000&&p.day>(i?w.plans[i-1].day:v.day)&&((w.slot+(p.day-v.day)%7)%7<5||v.gameStart&&!workRest(workDay(v,p.day)))&&['personal','cat','clinic'].includes(p.reason))))return false;
 if(w.desk!==undefined){
  const d=w.desk;
  if(!d||Object.keys(d).length!==Object.keys(workLog({})).length+Number(d.migrated===true)+Number(Object.hasOwn(d,'catAt'))+Number(Object.hasOwn(d,'inviteAt'))||
     Object.hasOwn(d,'catAt')&&(!Number.isFinite(d.catAt)||d.catAt<0)||
     Object.hasOwn(d,'inviteAt')&&!whole(d.inviteAt,779)||
     d.migrated!==undefined&&(d.migrated!==true||w.phase!=='ready')||
     ![d.office,d.watching,d.warned].every(x=>typeof x==='boolean')||
     !whole(d.cam,Number.MAX_SAFE_INTEGER)||!whole(d.visits,2)||!whole(d.at,86400)||
     !whole(d.late,86400)||!whole(d.caught,86400)||
     !['','boss','junior','pass','peer'].includes(d.visitor)||!['','yes','no'].includes(d.extra)||
     !Number.isFinite(d.focus)||d.focus<0||d.focus>3600||!Number.isFinite(d.risk)||
     d.risk<d.visits*300-1e-6||d.risk>=(d.visits+1)*300||d.office&&workPlace(w)!=='出社'||
     d.watching&&!['shift','reply'].includes(w.phase))return false;
 }
 const duty=workDuty(v,w);
 const spent=w.minutes+w.study+(v.editSpent??0),appointment=w.career?.appointment;
 // If a pre-work appointment changes today's allocation after the player
 // already edited a video, keep the draft and clamp available time at zero.
 const beforeReport=duty&&careerReport(w)&&appointment.day===v.day&&
  spent===appointment.spent&&spent<=180+(v.freeBonus||0);
 if(!duty&&(w.engaged||w.switched||w.phase!=='ready'||w.job)||
  w.reason&&(workRest(w)||w.leave>=3)||w.leave+(w.plans?.length||0)+Number(!!w.reason)>Math.floor(w.service/10)||
  w.seen>w.service+Number(w.engaged)||workPlace(w)==='在宅'&&w.phase==='reply'&&!w.seen||
  w.phase!=='ready'&&!w.engaged||
  Boolean(w.job)!==Boolean(w.minutes)||w.job&&w.phase!=='done'||
  w.stopped&&(!w.job||w.minutes>=workJobs[w.job])||
  spent>workAvailable(v,duty)&&!beforeReport)return false;
 return v.company===undefined||typeof validCompany==='function'&&validCompany(v);
}

// Free time is daily. Subject totals and an unfinished paid exam travel with the employee.
const subjects=['業務知識','IT・パソコン','SNS・広報','金融・資産運用','猫の生態'];
const studyHours=[3,10,25,50,100];
const studyLevels=['はじめたて','入門','初級','中級','上級','専門'];
const licenses=[
 ['営業実務検定',0,10,'資格手当 ＋1コイン／日'],
 ['上級営業実務検定',0,50,'営業の手当が合計＋2コイン／日'],
 ['情報処理技能認定',1,25,'資格手当 ＋1コイン／日'],
 ['SNS広報管理士',2,25,'投稿前に反響リスクの内訳を確認'],
 ['マネープランナー',3,25,'NYASAで家賃の備えを試算'],
 ['愛玩猫飼養管理士',4,25,'猫の観察ノートに補足を追加']
];
function studyState(w){
 return w?.learn||{subject:0,minutes:[w?.study||0,0,0,0,0],badges:0,exam:null};
}
function learning(w){return w.learn??=studyState(w)}
function studyLevel(v,i){return studyHours.filter(h=>studyState(v.work).minutes[i]>=h*60).length}
function licensed(v,id){return !!(v.work?.learn?.badges&(1<<id))}
function validLearning(l){
 const idx=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
 if(!l||Object.keys(l).length!==4||!idx(l.subject,5)||!idx(l.badges,64)||
  !Array.isArray(l.minutes)||l.minutes.length!==5||!l.minutes.every(n=>Number.isSafeInteger(n)&&n>=0&&n%10===0))return false;
 const eligible=id=>l.minutes[licenses[id][1]]>=60*licenses[id][2]&&(id!==1||!!(l.badges&1));
 if(!licenses.every((_,i)=>!(l.badges&(1<<i))||eligible(i)))return false;
 const e=l.exam;
 return e===null||!!(e&&Object.keys(e).length===4&&idx(e.id,6)&&eligible(e.id)&&!(l.badges&(1<<e.id))&&
  idx(e.step,3)&&idx(e.correct,e.step+1)&&idx(e.order,8));
}
function startTest(v,id){
 const w=v.work;
 if(!w||!Number.isInteger(id)||!licenses[id]||licensed(v,id)||w.learn?.exam||['shift','reply'].includes(w.phase))return false;
 const [name,i,h]=licenses[id];
 if(studyState(w).minutes[i]<h*60||id===1&&!licensed(v,0)||!payCoins(v,1,name+' 受験料'))return false;
 learning(w).exam={id,step:0,correct:0,order:Math.floor(Math.random()*8)};
 return true;
}
function markTest(v,id,step,choice){
 const l=v.work?.learn,e=l?.exam;
 if(!e||e.id!==id||step!==e.step||![0,1].includes(choice)||['shift','reply'].includes(v.work.phase))return false;
 const right=choice===((e.order>>step)&1);
 e.correct+=Number(right);
 if(++e.step===3){
  l.exam=null;
  const name=licenses[id][0];
  if(e.correct>=2){
   l.badges|=1<<id;
   note(v,name+'に合格。'+(id===5?'資格手当を申請した。却下された。':'証書のすみに、肉球の印。'));
  }else note(v,name+'は不合格。教科書を開き直した。猫が乗った。');
 }
 return {right,correct:e.correct,done:!l.exam};
}

// Preview and settlement use identical draws. Looking at the summary never accepts a job.
function autoShift(v){
 const w=v.work;
 if(!v.gameStart||!w||!workDuty(v,w)||w.phase==='done'||w.sales?.job?.status==='active')return;
 const skipped=w.phase==='ready';
 if(skipped){
  w.phase='shift';w.engaged=true;
  workLog(w).office=workPlace(w)==='出社';
 }
 let seed=(v.day*7919+w.service*71+17)>>>0;
 const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 if(typeof salesPlan==='function'){
  const j=w.sales?.job||salesPlan({...v,clock:540*60},roll);
  if(j?.status==='planned')salesOffer(v);
  if(j?.status==='offered')salesResolve(v);
 }
 w.phase='done';
 if(skipped)note(v,'仕事　今日は定時まで自動勤務。');
}
function eveningInfo(v){
 if(!v.gameStart||!v.work||!workDuty(v,v.work)||v.work.phase==='done')return workInfo(v);
 const draft={...v,observations:undefined,work:JSON.parse(JSON.stringify(v.work)),log:[...(v.log||[])]};
 autoShift(draft);
 return workInfo(draft);
}
function setPromotionChoice(v,hold){
 const w=v.work;
 if(!w||!workInfo(v).nextRank||hold===!!w.holdRank)return false;
 if(hold)w.holdRank=true;
 else delete w.holdRank;
 note(v,hold?'仕事　昇進を辞退。「家に猫がいますので」「……そうか」':'仕事　次の昇進を希望した。');
 return true;
}
