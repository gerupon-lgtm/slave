// Office mail is keyed by a game post and a civil date. Nothing is sent
// outside the game. Signatures, nicknames and recipients are snapshots.
const fanWriters=['すみれ','茶柱','とらまる','ねこやなぎ','昼寝係','みかんの皮'];
const fanGifts={
 sign:['手描きの表札','平屋になったと聞いて、立てかけられるようにしました。','表札の横で、段ボールの箱にすっぽり。'],
 portrait:['寝顔の似顔絵','昔と今の寝顔を並べたら、きょうだいみたいになりました。','絵を見上げて、首をかしげた。'],
 blanket:['手編みの毛布','ころころ転がっても足りるように、長めに編みました。','端からくるんと巻き込んで、鼻先だけ出した。'],
 cushion:['小さな座布団','椅子を譲って床で頑張る方へ。足元が冷えませんように。','座布団を敷いた瞬間、３席目も確保された。'],
 can:['高級猫缶・お魚','ごはんの音に駆け寄る姿が忘れられません。お口に合えば。','開けた音に、耳がぴくり。'],
 box:['小さな空き箱','今度の箱は少し小さめです。入れるかな。','悩んだ末に、片足だけ入れた。']
};
const fanLines={
 sign:['あのおうち、ずいぶん平たくなりましたね。屋根の上、居心地よさそうでした。','あの家、平屋になったんだね！','まさか屋根に寝るとはね。','あのおうち、もう敷物だね。'],
 portrait:['あの寝顔に、今日もつられてあくびが出ました。','あの寝顔、見たよ。','あの子、どんな夢を見てたのかな。','あの寝顔、こっちまで眠くなったよ。'],
 blanket:['おなかを出してごろごろする姿、何度も見ています。','おなかを見せてごろごろ、見たよ！','転がるのが上手だね。','あのおなか、ふわふわだね。'],
 cushion:['あの椅子、すっかり猫の席ですね。','あの椅子、もう返してもらえた？','椅子、もう一脚いるね。','座り心地をよく知ってるね。'],
 can:['ごはんの時間、いい顔をしていましたね。','あの食べっぷり、気持ちいいね。','ごはんの時の顔、見たよ。','見たら私もおなかがすいちゃった。'],
 box:['写真を眺めていたら、いつのまにか笑顔になっていました。','この前の投稿、見たよ！','あの投稿、つい家族にも見せちゃった。','あの表情、何度も見ちゃったよ。']
};
const fanPending=m=>m.state==='held'||m.state==='sent';
const fanOpened=m=>m.state==='opened'||m.state==='placed';
const fanList=v=>v.fan?.mail??[];
const fanLetter=(v,id)=>fanList(v)[id-1];
const fanUnread=v=>fanList(v).filter(m=>!fanOpened(m)).length;
const fanDue=v=>fanList(v).filter(m=>m.state==='held');
function fanAwards(v){
 return (v.social?.channels??[]).flatMap((c,i)=>c.awards.map((g,k)=>({i,k,g,key:i*10+k})))
  .filter(x=>x.g.state==='parcel');
}
function fanAwardsUnsent(v){
 return fanAwards(v).filter(x=>!(x.i===2&&x.k===0)&&!v.fan?.notified.includes(x.key));
}
function fanDelivery(v){
 const due=fanDue(v);
 const awards=fanAwardsUnsent(v);
 return [due.length?'事務所から '+due.length+'件':'',awards.length?'記念品 '+awards.length+'件':''].filter(Boolean).join('　');
}
function fanDelivered(v){
 const due=fanDue(v);
 const awards=fanAwardsUnsent(v);
 for(const m of due)m.state='sent';
 if(awards.length)fanState(v).notified.push(...awards.map(x=>x.key));
 return !!(due.length||awards.length);
}
function fanTheme(p){
 if(p.campaign==='house1'&&p.outcome==='broken')return 'sign';
 const action=p.pattern.split('/')[1];
 if(['roll','wormRoll'].includes(action))return 'blanket';
 if(/nap|sleep|pillow|onLap|bed-chin|bellyUp/i.test(action))return 'portrait';
 if(['eat','ate','dish-ask'].includes(action))return 'can';
 if(['chair','seat','twoChairs'].includes(action))return 'cushion';
 return 'box';
}
function fanAdd(v,p,date,kind,gift){
 const a=v.fan,c=v.social.channels[p.channel];
 const nickname=c.nickname&&socialPost(v,c.nickname)?.day<=p.day;
 const first=a.mail.find(m=>m.channel===p.channel);
 const writer=first&&kind==='gift'?first.writer:(p.channel+a.mail.length)%fanWriters.length;
 const parts=socialParts(v,p),lead=parts.at(-1);
 const theme=fanTheme(p);
 a.mail.push({id:a.mail.length+1,date,kind,channel:p.channel,post:p.id,theme,gift,writer,
  cat:lead.cat,coat:lead.m.coat??lead.m.coatId??defaultCoat,name:p.catName,signature:nickname?'下僕さん':p.signature,
  house:wallet(v).count,state:'held',thanks:false,photo:null});
}
// Decide only from new views. A post cannot get more chances by being
// refreshed every minute. Each milestone is independent of the weekly draw.
function fanState(v){return v.fan??={mail:[],views:[],notified:[],closed:'',last:'',topic:null}}
function fanReact(v,p,date){
 if(p.status!=='public'||!p.views)return;
 const a=fanState(v);
 const i=p.channel,c=v.social.channels[i];
 let item=a.views.find(r=>r.post===p.id);
 if(!item){item={post:p.id,date,said:0};a.views.push(item)}
 item.date=date;
 if(c.followers>=100&&!a.mail.some(m=>m.channel===i&&m.kind==='letter'))fanAdd(v,p,date,'letter',false);
 if(c.followers>=5000&&!a.mail.some(m=>m.channel===i&&m.kind==='gift'))fanAdd(v,p,date,'gift',true);
}
function fanCloseDay(v,date,random){
 const a=v.fan;
 if(!a||date<=a.closed)return false;
 a.closed=date;
 if(a.last&&socialDatePlus(a.last,7)>date)return false;
 const pool=a.views.filter(x=>x.date===date).map(x=>socialPost(v,x.post))
  .filter(p=>p?.status==='public'&&a.mail.some(m=>m.channel===p.channel&&m.kind==='letter'));
 if(!pool.length)return false;
 // Sampling has its own stream. Replaying the same elapsed days in one go
 // has exactly the same result, even after restoring a saved session.
 let seed=(Math.floor(Date.parse(date+'T00:00:00Z')/socialMs)^pool[0].at)>>>0;
 const roll=random??(()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296});
 const p=pool[Math.floor(roll()*pool.length)];
 if(roll()>=.1)return false;
 const gift=a.mail.some(m=>m.channel===p.channel&&m.kind==='gift')&&roll()<.2;
 fanAdd(v,p,date,'draw',gift);a.last=date;
 return true;
}
function fanCollect(v,id=0){
 const pending=fanList(v).filter(m=>fanPending(m)&&(!id||m.id===id));
 const awards=id?[]:fanAwards(v);
 if(!pending.length&&!awards.length)return false;
 for(const x of awards)socialGift(v,x.i,x.k,'receive');
 for(const m of pending)m.state='received';
 return true;
}
function fanChange(v,id,command){
 const m=fanLetter(v,id);
 if(!m)return false;
 if(command==='take')return fanCollect(v,id);
 if(command==='open'&&m.state==='received'){
  if(m.gift&&m.theme==='can'&&!livingReceive(v,'fish'))return false;
  m.state='opened';
  note(v,'事務所経由で、'+fanWriters[m.writer]+'さんから'+m.name+'宛てに'+(m.gift?fanGifts[m.theme][0]:'お手紙')+'。');
  return true;
 }
 if(command==='thanks'&&fanOpened(m)&&!m.thanks){
  m.thanks=true;return true;
 }
 if(!m.gift||m.theme==='can')return false;
 if(command==='snap'&&m.state==='placed'&&!m.photo){
  m.photo={day:v.day,cat:residentId(v),coat:v.coatId??defaultCoat,stage:ageOf(v)??'adult',trust:v.contact?.trust??0};
  return true;
 }
 if(command==='place'&&m.state==='opened'){
  const old=fanList(v).find(x=>x.theme===m.theme&&x.state==='placed');
  if(old)old.state='opened';
  m.state='placed';note(v,fanGifts[m.theme][0]+'　'+fanGifts[m.theme][2]);
  return true;
 }
 if(command==='store'&&m.state==='placed'){m.state='opened';return true}
 return false;
}
function fanMove(v){
 for(const m of fanList(v)){
  if(fanPending(m))m.house=wallet(v).count;
  if(m.state==='placed')m.state='opened';
 }
 if(v.fan){
  v.fan.topic=null;
  for(const x of v.fan.views)x.said&=~(1<<5);
 }
}
// A guest can comment only on a public post actually viewed within 30
// local dates. One remembered response per guest per work, including replays.
function fanGuest(v){
 if(!v.fan)return;
 const a=v.visit;v.fan.topic=null;
 if(a.i>=9||a.door||a.absent||a.colleague)return;
 const cutoff=socialDatePlus(v.social.date,-29);
 const recent=v.fan.views.filter(x=>x.date>=cutoff)
  .sort((a,b)=>b.date.localeCompare(a.date)||socialPost(v,b.post).day-socialPost(v,a.post).day).slice(0,3);
 const seen=recent.find(x=>!(x.said&(1<<a.i))&&socialPost(v,x.post)?.status==='public');
 if(!seen)return;
 seen.said|=1<<a.i;
 v.fan.topic={post:seen.post,who:a.i,turn:visitPerson(v,a).count};
}
function fanComment(v,a){
 const t=v.fan?.topic;
 if(!t||t.who!==a.i||a.colleague||t.turn!==visitPerson(v,a).count)return '';
 const p=socialPost(v,t.post);
 return p?.status==='public'?'「'+fanLines[fanTheme(p)][1+(t.turn-1)%3]+'」':'';
}
function fanSources(v){return fanList(v).filter(m=>m.photo).map(m=>'f'+m.id)}
function fanSource(v,ref){
 if(!/^f[1-9][0-9]*$/.test(ref))return null;
 const m=fanLetter(v,Number(ref.slice(1)));
 if(!m?.photo)return null;
 const {cat,day,stage,trust}=m.photo;
 return {ref,m,frames:[],video:false,action:'fanGift',label:fanGifts[m.theme][0],day,cat,trust,stage,key:cat+'_'+day+'_'+ref};
}
function validFan(v){
 const a=v.fan;
 if(a===undefined)return true;
 const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
 const number=(n,min,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
 const date=d=>socialDateValid(d)&&d<=v.social.date;
 if(!Array.isArray(v.social?.posts)||!exact(a,['mail','views','notified','closed','last','topic'])||!Array.isArray(a.mail)||!Array.isArray(a.views)||
  a.closed!==''&&!date(a.closed)||a.last!==''&&!date(a.last))return false;
 if(!Array.isArray(a.notified)||new Set(a.notified).size!==a.notified.length||
  !a.notified.every(k=>number(k,0,34)&&v.social.channels?.[Math.floor(k/10)]?.awards?.[k%10]))return false;
 const posts=new Map(v.social.posts.map(p=>[p?.id,p])),seen=new Set(),first=new Set(),placed=new Set();
 for(const x of a.views){
  if(!exact(x,['post','date','said'])||!posts.get(x.post)||seen.has(x.post)||!number(x.said,0,511)||!date(x.date))return false;
  seen.add(x.post);
 }
 const t=a.topic;
 if(t!==null&&(!exact(t,['post','who','turn'])||!seen.has(t.post)||!number(t.who,0,8)||!number(t.turn,1)))return false;
 let last='',prior='';
 for(let i=0;i<a.mail.length;i++){
  const m=a.mail[i],p=posts.get(m?.post);
  if(!socialDateValid(m?.date))return false;
  const mailDate=i<v.legacyDates?.mail?socialDatePlus(m.date,v.legacyDates.shift):m.date;
  if(!p||!seen.has(m.post)||!exact(m,['id','date','kind','channel','post','theme','gift','writer','cat','coat','name','signature','house','state','thanks','photo'])||
   m.id!==i+1||!date(mailDate)||mailDate<prior||!number(m.channel,0,3)||m.channel!==p.channel||
   !['letter','gift','draw'].includes(m.kind)||typeof m.theme!=='string'||!Object.hasOwn(fanGifts,m.theme)||
   typeof m.gift!=='boolean'||!number(m.writer,0,fanWriters.length-1)||!number(m.cat,1)||!knownCoat(m.coat)||
   typeof m.name!=='string'||!m.name.trim()||m.name.length>16||typeof m.signature!=='string'||!m.signature.trim()||m.signature.length>32||
   !number(m.house,0,wallet(v).count)||!['held','sent','received','opened','placed'].includes(m.state)||
   typeof m.thanks!=='boolean'||m.thanks&&!fanOpened(m)||fanPending(m)&&m.house!==wallet(v).count||
   p.status!=='deleted'&&(m.name!==p.catName||typeof p.pattern!=='string'||m.theme!==fanTheme(p)))return false;
  const f=m.photo;
  if(f!==null&&(!m.gift||m.theme==='can'||!fanOpened(m)||!exact(f,['day','cat','coat','stage','trust'])||
   !number(f.day,1,v.day)||!number(f.cat,1)||!knownCoat(f.coat)||typeof f.stage!=='string'||!Object.hasOwn(growth,f.stage)||
   !Number.isFinite(f.trust)||f.trust<0||f.trust>1))return false;
  if(m.state==='placed'){
   if(!m.gift||m.theme==='can'||placed.has(m.theme))return false;
   placed.add(m.theme);
  }
  const key=m.channel+'-'+m.kind;
  if(m.kind==='draw'){
   if(last&&socialDatePlus(last,7)>mailDate||!first.has(m.channel+'-letter')||m.gift&&!first.has(m.channel+'-gift'))return false;
   last=mailDate;
  }else{
   if(first.has(key)||m.gift!==(m.kind==='gift')||m.gift&&!first.has(m.channel+'-letter'))return false;
   first.add(key);
  }
  prior=mailDate;
 }
 return a.last===last;
}
