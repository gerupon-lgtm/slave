// The first day of a legacy save is slot 0, regardless of its game day.
// Only nextWork advances the schedule. Payroll is settled by the household.
const workWeek=['在宅','出社','在宅','出社','在宅','休日','休日'];
const workMilestones=[10,30,60,100];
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
function workPlan(v,day){
 const w=workInfo(v),offset=day-v.day;
 if(!offset)return w.place;
 if(w.retired)return v.fire.mode==='return'?workWeek[(offset-1)%7]:'退職中';
 if(['request','leave'].includes(v.fire?.mode)){
  let n=w.leave+w.grant-Number(w.automatic);
  for(let i=1;n&&i<=offset;i++){
   const rest=(w.slot+i)%7>=5;
   if(i===offset)return rest?'休日':'有休';
   if(!rest)n--;
  }
  return '退職中';
 }
 return workBooking(w,day)?'有休':workWeek[(w.slot+offset)%7];
}
function planLeave(v,day,reason='personal',from=0){
 const w=v.work,plans=w?.plans||[];
 if(!w||v.fire&&v.fire.mode!=='on'||!Number.isSafeInteger(day)||day<=v.day||
    !Number.isSafeInteger(from)||from<0||from&&(!workBooking(w,from)||from<=v.day))return false;
 if(reason==='cancel'){
  if(!workBooking(w,day)||from)return false;
  w.plans=plans.filter(p=>p.day!==day);
  w.leave++;
 }else{
  if(!['personal','cat','clinic'].includes(reason)||!from&&!w.leave||workBooking(w,day)||
     (w.slot+(day-v.day)%7)%7>=5)return false;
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
 return !!(w?.desk&&(w.phase==='ready'&&w.desk.office||w.phase==='shift'||w.phase==='reply'));
}
function workLunch(v){return workClock(v)>=720&&workClock(v)<780}
function workClearTimer(d){
 d.focus=0;d.risk=0;d.visits=0;d.visitor='';d.at=0;
}
function workTimer(v,seconds,random=Math.random){
 const w=v.work,d=workLog(w);
 if(w.phase!=='shift'&&w.phase!=='reply'||workLunch(v))return;
 if(!d.watching){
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
 const w=v.work??=freshWork(),d=workLog(w);
 if(!workInfo(v).duty||w.phase!=='ready')return false;
 const now=workClock(v);
 if(workPlace(w)==='出社'&&!d.office){
  if(!d.migrated)workAdvance(v,Math.max(510,now)+20);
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
 const d=workLog(w);
 d.watching=false;
 workAdvance(v,1080+(office?30:0));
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
function workCatTitle(w,name){
 return name+['','さん','検品主任','議事録係長','議事録係長','部長'][w.seen];
}
function workPlace(w){
 if(w.reason)return '有休';
 const planned=workWeek[w.slot];
 return w.switched?(planned==='在宅'?'出社':'在宅'):planned;
}
function workAvailable(v,duty){
 const base=['off','return'].includes(v.fire?.mode)?480-60*v.fire.help:duty?180:360;
 return base+(v.freeBonus??0);
}
function workInfo(v){
 const w=v.work??freshWork(),{slot,service,leave,accrued,reason,minutes,study}=w;
 const mode=v.fire?.mode,retired=mode==='off'||mode==='return',automatic=mode==='leave'&&slot<5;
 const place=retired?'退職中':automatic?'有休':workPlace(w);
 const duty=!retired&&!automatic&&slot<5&&!reason,credit=duty&&w.engaged;
 const eligible=service-(w.delayed||0),grade=workRankIndex(eligible),base=retired?0:8+grade;
 const deduction=workDeduction(base,w.desk),salary=base-deduction;
 const booked=w.plans?.length||0;
 const extra=Math.floor(minutes/60),bonus=credit&&(service+1)%20===0?base*2:0;
 const promotion=credit&&!deduction&&eligible+1===workMilestones[grade]?workRanks[grade+1]:'';
 const grant=credit&&accrued===9&&leave+booked<3?1:0;
 const available=workAvailable(v,duty),editSpent=v.editSpent??0;
 const relief=retired&&!fireNeedsHelp(v)?fireShort(v):0;
 const tomorrow=mode==='return'?'在宅':retired?'退職中':mode==='request'||mode==='leave'?
  leave+grant<=Number(automatic)?'退職中':(slot+1)%7>=5?'休日':'有休':workBooking(w,v.day+1)?'有休':workWeek[(slot+1)%7];
 return {...w,place,duty,credit,available,editSpent,remaining:available-minutes-study-editSpent,
  relief,rentHelp:mode==='off'?relief*60:0,retired,automatic,
  base,deduction,booked,salary,extra,bonus,paid:salary+extra+bonus,rank:workRanks[grade],promotion,grant,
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
function workEngaged(v){
 if(['leave','off','return'].includes(v.fire?.mode))return;
 const w=v.work??freshWork();
 if(w.slot>=5||w.reason){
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
 if(w.promotion)letters.push({day:v.day+1,cat:''});
 return {...freshWork(),slot:w.retired?0:(w.slot+1)%7,service:w.service+Number(w.credit),
  delayed:(w.delayed||0)+Number(w.credit&&w.deduction>0&&!!w.nextRank),
  reason:booked?.reason||'',plans:plans.filter(p=>p.day>v.day+1).map(x=>({...x})),
  leave:w.leave+w.grant-Number(w.automatic),accrued:w.retired?0:(w.accrued+Number(w.credit))%10,seen:w.seen,letters};
}
function workMorning(v,info){
 delete v.editSpent;
 if(v.fire)fireMorning(v,info);
 if(typeof setNotice==='function')setNotice(v,'leave',v.work.leave>0);
 const w=v.work,last=w?.letters.at(-1);
 if(last?.day===v.day)note(v,'辞令　今日から'+workRanks[w.letters.length]+'に任命。上司の印に肉球がひとつ。');
 if(info?.deduction)note(v,'給与　遅刻 '+info.desk.late/60+'分、勤務中の私用 '+info.desk.caught/60+
  '分で −'+info.deduction+'コイン。'+(info.nextRank?'昇進は１勤務日延期。':''));
 if(typeof companyMorning==='function')companyMorning(v,last?.day===v.day);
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
  if(info.place==='在宅')w.seen=Math.min(5,w.seen+1);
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
  const left=workJobs[kind]-(studying?w.study%60:w.minutes);
  if(add>left||add>info.remaining||left>info.remaining&&left===workJobs[kind])return false;
  if(studying)w.study+=add;
  else{
   w.phase='done';w.engaged=true;w.job=kind;w.minutes+=add;
  }
 }
 v.work=w;
 if(action.startsWith('approve-')&&typeof setNotice==='function')setNotice(v,'leave',w.leave>0);
 const finish=w.phase==='done'&&info.phase!=='done';
 if(typeof companyShift==='function'&&(action==='start'||action==='scene'||action.startsWith('seat-')||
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
function validWork(v){
 const w=v.work;
 if(!workTimeFields(v)||v.fire!==undefined&&(typeof validFire!=='function'||!validFire(v)))return false;
 if(w===undefined)return v.company===undefined&&workInfo(v).remaining>=0;
 if(!w||typeof w!=='object'||Array.isArray(w)||!Number.isSafeInteger(v.day))return false;
 const keys=Object.keys(freshWork()).concat(['delayed','plans','desk'].filter(k=>Object.hasOwn(w,k)));
 if(Object.keys(w).length!==keys.length||!keys.every(key=>Object.hasOwn(w,key)))return false;
 const whole=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 if(!whole(w.slot,6)||!whole(w.service,v.day-1)||!whole(w.accrued,9)||w.accrued>w.service||
  !whole(w.leave,3)||!whole(w.seen,5)||!whole(w.study,510)||w.study%10||
  ![w.engaged,w.switched,w.stopped].every(b=>typeof b==='boolean')||
  !['ready','shift','reply','done'].includes(w.phase)||
  !['','home','overtime'].includes(w.job)||!whole(w.minutes,workJobs[w.job]??0)||w.minutes%10||
  typeof w.reason!=='string'||w.reason!==''&&!Object.hasOwn(workReasons,w.reason))return false;
 if(w.delayed!==undefined&&!whole(w.delayed,w.service))return false;
 if(w.plans!==undefined&&(!Array.isArray(w.plans)||w.plans.length+w.leave>3||
    w.plans.length>0&&v.fire&&v.fire.mode!=='on'||
    !w.plans.every((p,i)=>p&&Object.keys(p).length===2&&Number.isSafeInteger(p.day)&&
     p.day>(i?w.plans[i-1].day:v.day)&&(w.slot+(p.day-v.day)%7)%7<5&&['personal','cat','clinic'].includes(p.reason))))return false;
 if(w.desk!==undefined){
  const d=w.desk;
  if(!d||Object.keys(d).length!==Object.keys(workLog({})).length+Number(d.migrated===true)||
     d.migrated!==undefined&&(d.migrated!==true||w.phase!=='ready')||
     ![d.office,d.watching,d.warned].every(x=>typeof x==='boolean')||
     !whole(d.cam,Number.MAX_SAFE_INTEGER)||!whole(d.visits,2)||!whole(d.at,86400)||
     !whole(d.late,86400)||!whole(d.caught,86400)||
     !['','boss','junior','pass','peer'].includes(d.visitor)||!['','yes','no'].includes(d.extra)||
     !Number.isFinite(d.focus)||d.focus<0||d.focus>3600||!Number.isFinite(d.risk)||
     d.risk<d.visits*300-1e-6||d.risk>=(d.visits+1)*300||d.office&&workPlace(w)!=='出社'||
     d.watching&&!['shift','reply'].includes(w.phase))return false;
 }
 const duty=w.slot<5&&!w.reason&&!['leave','off','return'].includes(v.fire?.mode);
 if(!duty&&(w.engaged||w.switched||w.phase!=='ready'||w.job)||
  w.reason&&(w.slot>=5||w.leave>=3)||w.leave+(w.plans?.length||0)+Number(!!w.reason)>Math.floor(w.service/10)||
  w.seen>w.service+Number(w.engaged)||workPlace(w)==='在宅'&&w.phase==='reply'&&!w.seen||
  w.phase!=='ready'&&!w.engaged||
  Boolean(w.job)!==Boolean(w.minutes)||w.job&&w.phase!=='done'||
  w.stopped&&(!w.job||w.minutes>=workJobs[w.job])||
  w.minutes+w.study+(v.editSpent??0)>workAvailable(v,duty))return false;
 if(!Array.isArray(w.letters)||w.letters.length!==workRankIndex(w.service-(w.delayed||0)))return false;
 return (v.company===undefined||typeof validCompany==='function'&&validCompany(v))&&w.letters.every((x,i)=>x&&Object.keys(x).length===2&&
  whole(x.day,v.day)&&x.day>workMilestones[i]&&(!i||x.day>w.letters[i-1].day)&&
  typeof x.cat==='string'&&x.cat.length<=21&&(!x.cat||!!w.seen));
}
