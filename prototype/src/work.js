// The first day of a legacy save is slot 0, regardless of its game day.
// Only nextWork advances the schedule. Payroll is settled by the household.
const workWeek=['在宅','出社','在宅','出社','在宅','休日','休日'];
const workMilestones=[10,30,60,100];
const workRanks=['平社員','主任','係長','課長','部長'];
const workJobs={home:60,overtime:120,study:60};
const workReasons={personal:'理由なし',cat:'猫と過ごす',clinic:'通院に付き添う'};
function freshWork(){
 return {slot:0,service:0,leave:0,accrued:0,letters:[],seen:0,
  switched:false,reason:'',engaged:false,phase:'ready',job:'',minutes:0,stopped:false,study:0};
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
 const grade=workRankIndex(service),salary=retired?0:8+grade;
 const extra=Math.floor(minutes/60),bonus=credit&&(service+1)%20===0?salary*2:0;
 const promotion=credit&&service+1===workMilestones[grade]?workRanks[grade+1]:'';
 const grant=credit&&accrued===9&&leave<3?1:0;
 const available=workAvailable(v,duty),editSpent=v.editSpent??0;
 const relief=retired&&!fireNeedsHelp(v)?fireShort(v):0;
 const tomorrow=mode==='return'?'在宅':retired?'退職中':mode==='request'||mode==='leave'?
  leave+grant<=Number(automatic)?'退職中':(slot+1)%7>=5?'休日':'有休':workWeek[(slot+1)%7];
 return {...w,place,duty,credit,available,editSpent,remaining:available-minutes-study-editSpent,
  relief,rentHelp:mode==='off'?relief*60:0,retired,automatic,
  salary,extra,bonus,paid:salary+extra+bonus,rank:workRanks[grade],promotion,grant,
  untilLeave:retired?10:10-accrued,untilBonus:20-service%20,
  nextRank:workRanks[grade+1]||'',untilRank:(workMilestones[grade]??service)-service,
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
 // Freeze the signature, even if the cat is renamed or promoted later.
 if(w.promotion)letters.push({day:v.day+1,cat:w.seen?workCatTitle(w,v.name):''});
 return {...freshWork(),slot:w.retired?0:(w.slot+1)%7,service:w.service+Number(w.credit),
  leave:w.leave+w.grant-Number(w.automatic),accrued:w.retired?0:(w.accrued+Number(w.credit))%10,seen:w.seen,letters};
}
function workMorning(v,info){
 delete v.editSpent;
 if(v.fire)fireMorning(v,info);
 if(typeof setNotice==='function')setNotice(v,'leave',v.work.leave>0);
 const w=v.work,last=w?.letters.at(-1);
 if(last?.day===v.day)note(v,'辞令　今日から'+workRanks[w.letters.length]+'。'+
  (last.cat?'署名の横に、'+last.cat+'の肉球がひとつ。':'上司からお祝いのひと言。'));
 if(typeof companyMorning==='function')companyMorning(v,last?.day===v.day);
}

// Actions apply to a draft. Confirmation and durable storage belong to the UI.
function workChange(v,action){
 const w=v.work??freshWork(),info=workInfo(v),before=info.duty&&w.phase==='ready';
 if(action==='change'&&before){
  w.switched=!w.switched;
 }else if(action.startsWith('approve-')&&before&&w.leave>0){
  const reason=action.slice(8);
  if(!Object.hasOwn(workReasons,reason))return false;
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
 const keys=Object.keys(freshWork());
 if(Object.keys(w).length!==keys.length||!keys.every(key=>Object.hasOwn(w,key)))return false;
 const whole=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 if(!whole(w.slot,6)||!whole(w.service,v.day-1)||!whole(w.accrued,9)||w.accrued>w.service||
  !whole(w.leave,3)||!whole(w.seen,5)||!whole(w.study,510)||w.study%10||
  ![w.engaged,w.switched,w.stopped].every(b=>typeof b==='boolean')||
  !['ready','shift','reply','done'].includes(w.phase)||
  !['','home','overtime'].includes(w.job)||!whole(w.minutes,workJobs[w.job]??0)||w.minutes%10||
  typeof w.reason!=='string'||w.reason!==''&&!Object.hasOwn(workReasons,w.reason))return false;
 const duty=w.slot<5&&!w.reason&&!['leave','off','return'].includes(v.fire?.mode);
 if(!duty&&(w.engaged||w.switched||w.phase!=='ready'||w.job)||
  w.reason&&(w.slot>=5||w.leave>=3)||w.leave+Number(!!w.reason)>Math.floor(w.service/10)||
  w.seen>w.service+Number(w.engaged)||workPlace(w)==='在宅'&&w.phase==='reply'&&!w.seen||
  w.phase!=='ready'&&!w.engaged||
  Boolean(w.job)!==Boolean(w.minutes)||w.job&&w.phase!=='done'||
  w.stopped&&(!w.job||w.minutes>=workJobs[w.job])||
  w.minutes+w.study+(v.editSpent??0)>workAvailable(v,duty))return false;
 if(!Array.isArray(w.letters)||w.letters.length!==workRankIndex(w.service))return false;
 return (v.company===undefined||typeof validCompany==='function'&&validCompany(v))&&w.letters.every((x,i)=>x&&Object.keys(x).length===2&&
  whole(x.day,v.day)&&x.day>workMilestones[i]&&(!i||x.day>w.letters[i-1].day)&&
  typeof x.cat==='string'&&x.cat.length<=21&&(!x.cat||!!w.seen));
}
