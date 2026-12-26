// The UTC gap belongs to a single absence. Civil dates close reports.
// Neither advances the household by a game day.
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
 if(!active)entry.fresh=false;
 else{entry.fresh=true;entry.read=false}
 n.list.unshift(entry);
 let expired=0;
 n.list=n.list.filter(x=>x.active||++expired<=30);
 return true;
}
function calendarMidnight(date,zone){
 // First UTC millisecond belonging to this civil date. A DST transition at
 // midnight may skip an hour. Comparing local calendar days avoids guessing.
 const utc=Date.parse(date+'T00:00:00Z');
 let lo=utc-86400000,hi=utc+86400000;
 const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'});
 const parts=ms=>{
  const p=fmt.formatToParts(ms);
  return ['year','month','day'].map(k=>p.find(x=>x.type===k).value).join('-');
 };
 while(hi-lo>1){
  const mid=Math.floor((lo+hi)/2);
  if(parts(mid)<date)lo=mid;else hi=mid;
 }
 return hi;
}
function calendarTick(v,ms,zone=calendarZone(),force=false){
 const a=v.calendar;
 if(a&&ms<a.at||ms>253402214400000)return false;
 const prior=a?.zone||zone,date=calendarDate(ms,prior),target=zone===prior?date:calendarDate(ms,zone);
 if(!companyDate(date)||!companyDate(target))return false;
 let changed=false;
 // On travel, settle elapsed time in the previous zone first. A date skipped
 // by switching zones is not itself a closing or a second working day.
 if(v.social&&socialAdvance(v,ms,date,force||zone!==prior,prior))changed=true;
 if(!a||a.date<date){
  if(companyCalendar(v,date))changed=true;
  if(settleMonths(v,date))changed=true;
 }
 if(!a||a.zone!==zone||a.date<date){
  const latest=[a?.date||'',date,target].sort()[2];
  // A new local Monday can arrive just from changing zones. Issue only
  // the latest paper, even on a long absence, without another daily close.
  nyasaCalendar(v,latest);
  if(v.social&&zone!==prior&&target>v.social.date){
   v.social.date=target;v.social.pending.date=target;
  }
  v.calendar={at:ms,date:latest,zone};changed=true;
 }
 if(!v.notices?.list.some(x=>x.key==='social')){
  setNotice(v,'social',true);
  v.notices.shown.push('social');changed=true;
 }
 if(setNotice(v,'leave',workInfo(v).leave>0&&fireEmployed(v)))changed=true;
 if(v.notices.list.some(x=>x.key==='fire')&&setNotice(v,'fire',fireEmployed(v)))changed=true;
 if(setNotice(v,'return',fireRetired(v)))changed=true;
 if(setNotice(v,'offer',!!v.offer?.current))changed=true;
 if(setNotice(v,'mail',fanUnread(v)>0))changed=true;
 if(setNotice(v,'address',!!privacyNotice(v)))changed=true;
 return changed;
}
function dailyNotice(v,allowed){
 const n=v.notices,date=v.calendar?.date;
 if(!allowed||!n||!date||date<=n.last)return '';
 const id=['social','leave','return','fire'].find(k=>(k!=='social'||v.day===1)&&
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
  delete v.reunion;
  return '眠ったまま、片耳だけぴくり。';
 }
 if(l.phase!=='rest'||!canVisit(v))return '';
 ensureNature(v);
 l.right=v.p.x>v.cat.x;
 const shy=v.nature==='sensitive'&&v.contact.trust<.75;
 roomPhase(l,shy?'lookBack':'approachKnee');
 delete v.reunion;
 return shy?'ちらり。さっきより、少し長い。':'足音を聞いて、ひざもとへ。';
}
function validCalendar(v){
 if(v.reunion!==undefined&&v.reunion!==true)return false;
 const a=v.calendar,n=v.notices;
 if(a!==undefined){
  if(!a||!Number.isSafeInteger(a.at)||a.at<0||a.at>253402214400000||!companyDate(a.date)||
    typeof a.zone!=='string'||!a.zone||a.zone.length>100)return false;
  try{new Intl.DateTimeFormat('en-US',{timeZone:a.zone})}catch{return false}
 }
 if(n===undefined)return true;
 return !!n&&Array.isArray(n.list)&&n.list.length<=64&&n.list.filter(x=>!x?.active).length<=30&&
  n.list.every(x=>x&&typeof x.key==='string'&&/^(social|leave|offer|mail|address|fire|return|nyasa-[a-zA-Z0-9-]{1,12})$/.test(x.key)&&
   [x.active,x.read,x.fresh].every(b=>typeof b==='boolean')&&(!x.fresh||x.active&&!x.read))&&
  new Set(n.list.map(x=>x.key)).size===n.list.length&&Array.isArray(n.shown)&&n.shown.every(k=>['social','leave','fire','return'].includes(k))&&
  new Set(n.shown).size===n.shown.length&&(n.last===''||companyDate(n.last));
}
