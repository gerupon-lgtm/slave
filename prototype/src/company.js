// Civil days are supplied by the caller. UTC arithmetic here only finds the
// weekday of that date. It never measures absence or advances the game clock.
function companyDate(value){
 if(typeof value!=='string'||!/^\d{4}-\d\d-\d\d$/.test(value)||value<'0001-01-01')return false;
 const d=new Date(value+'T00:00:00Z');
 return Number.isFinite(+d)&&d.toISOString().slice(0,10)===value;
}
function companyMonday(date){
 const d=new Date(date+'T00:00:00Z');
 d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
 return d.toISOString().slice(0,10);
}
// Only scenes seen in a work meeting count towards the weekly minutes.
// Keys outlive the dialogue, so an old entry keeps its original subject.
const companyMeetings=['ear','box','key','purr','chair','seat','lap','bed'];
const companyTopics=[...companyMeetings,'care','office','home','promotion'];
function companyGender(v){return v.company?.peer?.gender??''}
function companyPeer(v){return companyGender(v)?'後輩':'同僚'}
function companyInvite(v){return !!v.company?.peer&&v.company.peer.visit===v.day}
function companyVisited(v){
 if(!companyInvite(v))return false;
 v.company.peer.visit=0;
 return true;
}
function companyMail(v){
 if(['leave','off','return'].includes(v.fire?.mode))return false;
 const c=v.company,p=c?.peer;
 if(!p||!p.spoken||p.mode!=='on'||p.pending||p.stage==='meal'||p.sent===c.date||
    v.work.service<p.next)return false;
 delete p.share;
 p.sent=c.date;p.pending=true;p.read=false;p.answer='';p.photo=0;
 p.message={open:p.box?'box':'cat',curious:'dinner',friends:'mug',quiet:'hello',close:'walk'}[p.stage];
 return true;
}
// Record only weeks we actually played. Advancing several weeks produces
// at most one report, one sheet of minutes and one unanswered message.
function companyCalendar(v,localDate){
 const c=v.company;
 if(!c||!companyDate(localDate)||localDate<c.date)return false;
 const changed=c.date<localDate;
 if(changed){
  if(c.week&&c.week.monday<companyMonday(localDate)){
   c.minutes.push(c.week);c.week=null;
  }
  if(c.topic){
   c.reports.push({...c.topic,date:localDate,read:false});
   if(c.reports.length>30)c.reports.shift();
   c.topic=null;
  }
  c.date=localDate;
 }
 return companyMail(v)||changed;
}
function companyRecord(v,kind){
 const date=(v.gameStart?gameDate(v):financeDate()),w=v.work;
 const c=v.company??={date,topic:null,week:null,reports:[],minutes:[],peer:null};
 companyCalendar(v,date);
 const meeting=companyMeetings.includes(kind);
 const title=workCatTitle(w,v.name);
 // Keep the latest witnessed meeting over routine chores on the same day.
 if(meeting||!c.topic||!companyMeetings.includes(c.topic.kind)&&kind!=='care'){
  c.topic={day:v.day,kind,title};
 }
 if(!meeting)return;
 const sheet=c.week??={monday:companyMonday(c.date),title,day:0,count:0,naps:0,kind,read:false};
 if(sheet.day===v.day)return;
 sheet.day=v.day;sheet.count++;sheet.title=title;sheet.kind=kind;
 if(['chair','lap','bed'].includes(kind))sheet.naps++;
 const gender=v.adoption?.gender;
 const p=c.peer??={met:v.day,spoken:0,gender:gender==='male'?'female':gender==='female'?'male':'',
  box:false,stage:'open',mode:'on',next:w.service+3,sent:'',pending:false,read:true,
  message:'',answer:'',photo:0,visit:0};
 if(kind==='box'||kind==='seat')p.box=true;
}
function companyShift(v,action){
 if(action==='scene'){
  if(workPlace(v.work)==='在宅')companyRecord(v,companyMeetings[v.work.seen-1]);
  return;
 }
 if(action.startsWith('seat-')){
  companyRecord(v,action==='seat-box'?'seat':action.slice(5));return;
 }
 companyRecord(v,workPlace(v.work)==='在宅'?'home':'office');
 const p=v.company.peer;
 if(action==='start'&&p&&!p.spoken&&p.met<v.day){
  p.spoken=v.day;
  companyMail(v);
 }
}
function companyMorning(v,promoted){
 const c=v.company;
 if(!c)return;
 if(c.peer&&c.peer.visit<v.day)c.peer.visit=0;
 companyCalendar(v,(v.gameStart?gameDate(v):financeDate()));
 if(promoted)companyRecord(v,'promotion');
}
// The only eligible pictures come from in-game memories. No canvas export,
// camera permissions or system photo picker are involved in a private reply.
function companyPhotos(v){
 const shots=new Map();
 for(const m of [...(v.diary?.photos??[]),...(v.house?.moments??[])])shots.set(m.day+'-'+m.kind,m);
 return [...shots.entries()].sort((a,b)=>b[1].day-a[1].day);
}
// Private messages refer only to sources already in this game. The saved
// receipt remembers a caption and a day, never a copied image or device file.
const nyainTexts=['見て見て！','またやってる（笑）','今日も元気だよ。'];
function nyainChoices(v){
 const choices=[];
 for(const m of (v.watch?.media??[]).slice().reverse()){
  // Don't reveal an automatic recording before the player discovers it.
  if(m.mode==='live'&&!m.photo&&!m.video&&!v.watch.found.includes(m.event))continue;
  if(m.video||m.auto)choices.push({key:'clip'+m.id,type:'video',source:'camera',day:m.day,m});
  if(m.photo)choices.push({key:'pic'+m.id,type:'photo',source:'camera',day:m.day,m});
 }
 const o=v.observations;
 if(o)for(const p of [o.current,...o.pages.slice().reverse()]){
  for(let i=p.shots.length-1;i>=0;i--){
   const shot=p.shots[i];
   if(!shot.watch)choices.push({key:'shot'+p.date+'x'+i,type:'photo',source:'diary',day:shot.day,m:shot});
  }
 }
 for(const [key,m] of companyPhotos(v))choices.push({key,type:'photo',source:'book',day:m.day,m});
 for(const [i,m] of (v.diary?.album??[]).entries()){
  if(m.frames?.length)choices.push({key:'entry'+i,type:'video',source:'album',day:m.day,m});
 }
 return choices.sort((a,b)=>b.day-a.day);
}
function nyainSend(v,caption,key){
 const p=v.company?.peer;
 if(!p?.spoken||p.mode!=='on'||p.pending&&!p.read||!Number.isInteger(caption)||!nyainTexts[caption])return false;
 const a=key==='none'?null:nyainChoices(v).find(item=>item.key===key);
 if(!a&&key!=='none')return false;
 const roll=a?.m.event==='roll'||a?.m.id==='wormRoll';
 p.share={caption,day:a?.day??0,type:a?.type??'none',roll,due:Date.now()+8000+Math.floor(Math.random()*12000)};
 if(typeof bulletinPeerShare==='function')bulletinPeerShare(v,a);
 if(p.pending){
  p.pending=false;p.stage='friends';p.answer=a?'photo':'cat';p.photo=a?.day??0;
  p.next=v.work.service+2;
 }
 return true;
}
function companyRest(v){return !workInfo(v).duty}
function companyChange(v,action){
 const c=v.company,p=c?.peer;
 if(!c)return false;
 if(action.startsWith('report-')||action.startsWith('week-')){
  const report=action.startsWith('report-');
  const item=(report?c.reports:c.minutes).find(x=>(report?'report-'+x.date:'week-'+x.monday)===action);
  if(!item||item.read)return false;
  item.read=true;return true;
 }
 if(!p?.spoken)return false;
 if(action==='read'&&p.pending&&!p.read){
  p.read=true;
  if(typeof syncPeerLetter==='function')syncPeerLetter(v);
  return true;
 }
 if(action==='resume'&&p.mode!=='on'){
  p.mode='on';p.next=v.work.service+3;return true;
 }
 if(action==='pause'&&p.mode==='on'){p.mode='pause';return true}
 if(action==='work'&&p.mode!=='work'){
  delete p.share;
  p.mode='work';p.stage='open';p.pending=false;p.read=true;
  p.answer='';p.message='';p.photo=0;p.visit=0;return true;
 }
 if(action==='cancel'&&p.visit){p.visit=0;return true}
 if(p.mode!=='on')return false;
 const reply=/^share-(\d)-(.+)$/.exec(action);
 if(reply)return nyainSend(v,Number(reply[1]),reply[2]);
 if(action.startsWith('visit-')&&['friends','close','meal'].includes(p.stage)&&!p.visit){
  const day=Number(action.slice(6));
  if(!Number.isSafeInteger(day)||day<=v.day||day>v.day+7)return false;
  p.visit=day;return true;
 }
 if(p.stage==='meal'&&(action==='dine'&&companyRest(v)||action==='decline')){
  p.stage='friends';
  p.answer=action;p.next=v.work.service+2;return true;
 }
 if(p.answer==='dine'&&['date','friends'].includes(action)){
  p.stage=action==='date'?'close':'friends';
  p.answer=action;return true;
 }
 if(!p.pending||!p.read)return false;
 const photo=action.startsWith('send-')&&companyPhotos(v).find(([key])=>key===action.slice(5));
 if(photo){p.photo=photo[1].day;action='photo'}
 else if(action==='photo')return false;
 if(action==='accept'&&p.message==='dinner')p.stage='meal';
 else if(action==='decline'&&p.message==='dinner')p.stage='friends';
 else if(action==='ask'&&['cat','box','mug','hello'].includes(p.message))p.stage='curious';
 else if(action==='pass')p.stage='quiet';
 else if(action==='walk'&&p.message==='walk')p.stage='close';
 else if(action==='cat'||action==='photo')p.stage='friends';
 else return false;
 p.pending=false;p.answer=action;
 p.next=v.work.service+(p.stage==='quiet'?6:2);
 return true;
}
function validCompany(v){
 const c=v.company;
 if(c===undefined)return true;
 const exact=(o,fields)=>o&&typeof o==='object'&&!Array.isArray(o)&&
  Object.keys(o).length===fields.length&&fields.every(k=>Object.hasOwn(o,k));
 const int=(n,max=v.day)=>Number.isSafeInteger(n)&&n>0&&n<=max;
 if(!v.work||!exact(c,['date','topic','week','reports','minutes','peer'])||!companyDate(c.date))return false;
 const event=x=>int(x.day)&&companyTopics.includes(x.kind)&&typeof x.title==='string'&&
  x.title.length>0&&x.title.length<=21;
 if(c.topic!==null&&(!exact(c.topic,['day','kind','title'])||!event(c.topic)))return false;
 if(!Array.isArray(c.reports)||c.reports.length>30||!c.reports.every((r,i)=>
  exact(r,['day','kind','title','date','read',...(r?.legacy===true?['legacy']:[])])&&event(r)&&typeof r.read==='boolean'&&
  companyDate(r.date)&&r.date<=(r.legacy?v.legacyDates?.company:c.date)&&(!i||c.reports[i-1].legacy&&!r.legacy||c.reports[i-1].date<r.date)))return false;
 const monday=companyMonday(c.date);
 const sheet=x=>exact(x,['monday','title','day','count','naps','kind','read'])&&event(x)&&
  companyMeetings.includes(x.kind)&&int(x.count,x.day)&&(x.naps===0||int(x.naps,x.count))&&
  typeof x.read==='boolean'&&companyDate(x.monday)&&x.monday===companyMonday(x.monday);
 if(c.week!==null&&(!sheet(c.week)||c.week.monday!==monday||c.week.read))return false;
 if(!Array.isArray(c.minutes)||!c.minutes.every((x,i)=>sheet(x)&&x.monday<(i<v.legacyDates?.minutes?companyMonday(v.legacyDates.company):monday)&&
   (!i||(i===v.legacyDates?.minutes||c.minutes[i-1].monday<x.monday)&&c.minutes[i-1].day<x.day)))return false;
 if(c.week&&c.minutes.length&&c.minutes.at(-1).day>=c.week.day)return false;
 const p=c.peer;
 if(p===null)return !c.week&&!c.minutes.length&&!companyMeetings.includes(c.topic?.kind)&&
  !c.reports.some(x=>companyMeetings.includes(x.kind));
 if(!v.work.seen||!exact(p,['met','spoken','gender','box','stage','mode','next','sent','pending','read','message','answer','photo','visit',...(p?.share?['share']:[])]))return false;
 if(p.share){
  const q=p.share;
  if(!p.spoken||p.mode==='work'||p.pending||!exact(q,['caption','day','type','roll',...(q.due===undefined?[]:['due'])])||
     q.due!==undefined&&!Number.isSafeInteger(q.due)||
     !Number.isInteger(q.caption)||!nyainTexts[q.caption]||typeof q.roll!=='boolean'||
     !(q.type==='none'?q.day===0&&!q.roll:['photo','video'].includes(q.type)&&int(q.day)))return false;
 }
 const first=c.minutes[0]??c.week;
 if(!first||p.met>first.day||
  !p.spoken&&(p.sent||p.visit||p.stage!=='open'||p.mode!=='on')||
  p.mode==='work'&&(p.message||p.answer||p.stage!=='open')||
  (p.stage==='meal')!==(p.answer==='accept')||p.message==='box'&&!p.box)return false;
 return int(p.met)&&(p.spoken===0||int(p.spoken)&&p.spoken>p.met)&&
  ['','female','male'].includes(p.gender)&&[p.pending,p.read,p.box].every(x=>typeof x==='boolean')&&
  ['open','curious','friends','meal','quiet','close'].includes(p.stage)&&['on','pause','work'].includes(p.mode)&&
  int(p.next,v.work.service+6)&&(p.sent===''||companyDate(p.sent)&&p.sent<=c.date)&&
  ['','cat','box','dinner','mug','walk','hello'].includes(p.message)&&
  ['','cat','ask','photo','accept','decline','dine','date','friends','pass','walk'].includes(p.answer)&&
  (p.message===''||!!p.spoken&&!!p.sent)&&(p.pending?!!p.message&&!p.answer&&p.mode!=='work':p.read)&&
  (p.answer==='photo'?int(p.photo):p.photo===0)&&
  (p.visit===0||int(p.visit,v.day+7)&&p.visit>=v.day&&p.mode!=='work');
}
