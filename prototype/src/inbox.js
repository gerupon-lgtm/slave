// One receipt can appear in a conversation, the bell and an upper banner.
// Only the receipts are saved. A render, or a restored tab, cannot issue mail.
const letterSources=['cat','peer','official','nyasa','nyatter','nyansta','nyacktok','nyatube'];
function inboxState(v){return v.inbox??={seq:0,items:[],lastAuto:0}}
function pushLetter(v,{id,thread=id,source,title,text,data=null,topic='',bell='',mine=false}){
 const box=inboxState(v);
 if(box.items.some(m=>m.id===id||topic&&m.topic===topic))return false;
 box.items.push({id,thread,source,title,text,data,topic,bell,day:v.day,at:workClock(v),seq:++box.seq,mine,read:mine});
 // Preserve the latest unread receipt for each thread before old conversation history.
 if(box.items.length>120){
  const old=box.items.findIndex(m=>m.read&&m.day<v.day-2);
  const extra=old<0?box.items.findIndex((m,i,a)=>a.some(x=>x.seq>m.seq&&x.thread===m.thread)):old;
  box.items.splice(Math.max(0,extra),1);
 }
 return true;
}
function inboxThreads(v,filter=()=>true){
 const latest=new Map();
 for(const m of v.inbox?.items||[])if(!m.mine&&filter(m))latest.set(m.thread,m);
 return [...latest.values()].sort((a,b)=>b.seq-a.seq);
}
function unreadLetters(v){
 return inboxThreads(v,m=>!m.read);
}
function readThread(v,thread,through){
 for(const m of v.inbox?.items||[]){
  if(m.thread!==thread||m.seq>through||m.read)continue;
  m.read=true;
  if(m.source==='official'&&m.data?.kind==='press'){
   const issue=v.nyasa?.news.find(x=>x.week===m.data.week);
   if(issue)issue.read=true;
  }
  const n=v.notices?.list.find(x=>x.key===m.bell);
  if(n&&!v.inbox.items.some(x=>x.bell===m.bell&&!x.read))n.read=true,n.fresh=false;
 }
}
function syncPeerLetter(v){
 const p=v.company?.peer;
 if(p?.pending&&!p.read&&p.mode==='on'){
  return pushLetter(v,{source:'peer',id:'peer-'+p.sent,thread:'peer',title:companyPeer(v),
   text:({dinner:'お休みの日、お食事でもどうですか？',box:'あの箱、まだお気に入りですか？',walk:'今度、一緒に散歩しませんか？'})[p.message]||'猫ちゃん、今日は何してますか？',bell:'nyain'});
 }
 const last=v.inbox?.items.findLast(m=>m.source==='peer'&&!m.read);
 if(last)readThread(v,'peer',last.seq);
 return !!last;
}
function catReplies(v){
 return ['今なにしてる？','近い、近い（笑）','いい子にしてる？',socialRole(v)===2?'会いたいよ':socialRoles[socialRole(v)]+'も会いたいよ','肉球スタンプ'];
}
function catNote(v,kind,text,mine=false,scene=null){
 const box=inboxState(v);
 return pushLetter(v,{id:'cat-'+(box.seq+1),thread:'cat',source:'cat',title:mine?socialRoles[socialRole(v)]:v.name,
  text,mine,data:{kind,scene}});
}
function catSelfie(v,close=false){
 const q=v.watch?.shift,office=!!q?.active;
 const {site,event}=office?watchNow(q):{site:'table',event:''};
 // Snapshot the game's scene, never the device camera or a mutable media slot.
 const scene={...watchScene(v),site,event,office,close};
 catNote(v,'photo','写真を送信しました',false,scene);
}
function sendCat(v,i,random=Math.random){
 const text=catReplies(v)[i],box=inboxState(v);
 if(!text||box.pending)return false;
 readThread(v,'cat',box.seq);
 catNote(v,i===4?'paw':'line',text,true);
 const n=random();
 // One draw per send. Keep the deadline even while the phone pauses game time.
 if(n<.24)return true;
 const kind=['photo','zoom','paw','sleep','paw'][i];
 box.pending={day:v.day,at:workClock(v),kind,due:Date.now()+5000+Math.floor((n-.24)*17000)};
 return true;
}
function catAnswer(v,kind){
 if(kind==='photo'||kind==='zoom')catSelfie(v,kind==='zoom');
 else catNote(v,kind,kind==='sleep'?'すやすや…':'肉球スタンプ');
}
// Derive the minute from this saved day. Checking again or resuming a
// shift never rolls a new time or uses up a draw for the cat's next move.
function catSelfieAt(v){
 const q=v.watch?.shift,office=!!q?.active;
 const seed=office?q.seed:(v.guests?.seed??0);
 const key=seed^Math.imul(v.day,0x9e3779b1);
 const fraction=(Math.imul(key^(key>>>16),0x45d9f3b)>>>0)/4294967296;
 const during=(from,to,f=fraction)=>from+Math.floor(f*(to-from));
 if(office){
  const event=watchHomeEvent(v),slot=watchPlan(q.seed).indexOf(event);
  if(slot===0)return during(570,690); // 9:30–11:29
  if(slot===1)return during(730,880); // 12:10–14:39
  return during(event==='wait'?990:910,1050); // Near the door as closing approaches.
 }
 if(v.work.sales?.lap)return during(575,655); // Beside the keyboard, on the owner's lap.
 return fraction<.5?during(600,700,fraction*2):during(795,1005,fraction*2-1);
}
// Link the first office photo to the very same scene that leaves a trace.
// Later opportunities depend on the shift seed, including on days without a camera.
function catReplyDue(v){
 const next=v.inbox?.pending;
 // Older saves scheduled the reply by game minute.
 return !!next&&(next.day!==v.day||(next.due===undefined?workClock(v)>=next.at:Date.now()>=next.due));
}
function syncCatLetter(v){
 const box=v.inbox;
 if(box?.pending){
  const next=box.pending;
  if(catReplyDue(v)){
   delete box.pending;
   if(next.day===v.day)catAnswer(v,next.kind);
   return true;
  }
 }
 if(!v.gameStart||!workDesk(v)||!['shift','reply'].includes(v.work.phase)||box?.lastAuto===v.day)return false;
 const q=v.watch?.shift;
 if(q?.active){
  if(box?.lastAuto&&(v.day-box.lastAuto<2||q.seed%5>1))return false;
  if(q.step!==watchPlan(q.seed).indexOf(watchHomeEvent(v)))return false;
 }else{
  // Sometimes the culprit is sitting right alongside the owner.
  if(v.day%4!==2||box?.lastAuto&&v.day-box.lastAuto<2)return false;
 }
 if(workClock(v)<catSelfieAt(v))return false;
 inboxState(v).lastAuto=v.day;
 catSelfie(v);
 if(q?.active&&q.seed%3===1){
  catNote(v,'paw','肉球スタンプ');catNote(v,'paw','肉球スタンプ');
 }
 return true;
}
function validInbox(v){
 const b=v.inbox;
 if(b===undefined)return true;
 const day=n=>Number.isSafeInteger(n)&&n>=0&&n<=v.day;
 const at=n=>Number.isInteger(n)&&n>=0&&n<1440;
 if(!b||!day(b.lastAuto)||!Number.isSafeInteger(b.seq)||b.seq<0||!Array.isArray(b.items)||b.items.length>120)return false;
 if(b.pending&&(!day(b.pending.day)||!at(b.pending.at)||b.pending.due!==undefined&&!Number.isSafeInteger(b.pending.due)||!['photo','zoom','paw','sleep'].includes(b.pending.kind)))return false;
 let seq=0;
 for(const m of b.items){
  if(!m||!Number.isSafeInteger(m.seq)||m.seq<=seq||m.seq>b.seq||!at(m.at)||!day(m.day)||
   typeof m.mine!=='boolean'||typeof m.read!=='boolean'||!letterSources.includes(m.source)||
   ![m.id,m.thread,m.title,m.text,m.topic,m.bell].every(t=>typeof t==='string'&&t.length<=240))return false;
  if(m.source==='cat'){
   if(!['line','photo','sleep','paw'].includes(m.data?.kind))return false;
   const a=m.data.scene;
   if(m.data.kind==='photo'&&(!a||!Object.hasOwn(residences,a.home)||!knownCoat(a.coat)||
    !Object.hasOwn(growth,a.stage)||!Object.hasOwn(watchSites,a.site)||a.event&&!Object.hasOwn(watchEvents,a.event)))return false;
  }else if(typeof validBulletinLetter==='function'&&!validBulletinLetter(m))return false;
  seq=m.seq;
 }
 return true;
}
