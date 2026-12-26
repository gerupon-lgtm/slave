// The source is intentionally loaded without building the site.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const files=['fire','nyasa','calendar','company','finance','work','watch','living','claws','jigsaw','cat-appearance','match','housing','goods',
 'room-stories','quiz','guests','moments','daily','model','kitchen','offer','social','fan-mail','privacy','fan-ui'];
const source=files.map(f=>fs.readFileSync(__dirname+'/src/'+f+'.js','utf8')).join('\n');
function verify(){
 const copy=v=>JSON.parse(JSON.stringify(v));
 const ms=+new Date('2027-02-02T00:00:00'),date=financeDate(ms);
 function home(){
  const v=fresh();v.catId=1;socialState(v,ms,date);return v;
 }
 function post(v,channel=0){
  if(!socialAvailable(v)){v.day++;v.diary.mornings++}
  v.catTime+=1;
  const id=watchRecord(v,watchHome(v,'hand'),'video');
  assert(id);
  const key=socialCreate(v,channel),d=socialDraft(v,key);
  assert(socialSpend(v,key,d.left,d.left));assert(socialPublish(v,key,()=>.3));
  return socialPost(v,key);
 }
 function check(v){
  const w=copy(v);
  assert(validFan(w));assert(validWatch(w));assert(validSocial(w));assert(valid(w));
 }
 function bad(v,fn){
  const w=copy(v);fn(w.fan);assert.equal(validFan(w),false);
 }
 assert(validFan(fresh()));
 // T229, T230, T239–240. Rights never combine channels, vanish on a
 // decline, or require certification. A private trial alone earns no sign.
 {
  const v=home(),p=post(v),q=post(v,2);
  for(const x of [p,q]){v.social.channels[x.channel].followers=50;fanReact(v,x,date)}
  assert.equal(fanList(v).length,0);
  const c=v.social.channels[0];c.followers=100;
  fanReact(v,p,date);assert.equal(fanList(v).length,1);
  assert.equal(fanLetter(v,1).signature,p.signature);
  c.nickname=p.id;c.followers=5000;socialMilestones(v,0,date);
  const published=post(v);
  const gift=fanLetter(v,2);
  assert.equal(gift.post,published.id);
  assert.notEqual(gift.theme,'sign');
  assert.equal(gift.signature,'下僕さん');
  c.followers=0;fanReact(v,p,date);c.followers=5000;fanReact(v,p,date);
  assert.equal(v.fan.mail.length,2);assert(!c.certified);
  assert(fanDelivery(v));assert(fanDelivered(v));assert(!fanDelivered(v));assert(!fanDelivery(v));
  assert(fanCollect(v,1));assert(!fanCollect(v,1));check(v);
  assert(fanCollect(v));assert(!fanCollect(v));assert.equal(c.awards[0].state,'kept');
  assert(fanChange(v,1,'open'));assert(fanChange(v,1,'thanks'));assert(!fanChange(v,1,'thanks'));
  const time=workInfo(v).remaining,n=v.social.posts.length;
  assert(fanChange(v,2,'open'));assert(fanChange(v,2,'place'));assert(fanChange(v,2,'snap'));
  assert(!fanChange(v,2,'snap'));assert(fanChange(v,2,'store'));assert.equal(fanSource(v,'f2').cat,1);
  assert.equal(v.social.posts.length,n);assert.equal(workInfo(v).remaining,time);
  check(v);bad(v,a=>a.mail.push(a.mail[0]));bad(v,a=>a.mail[0].theme='sign');bad(v,a=>a.mail[1].photo.day++);
 }
 {
  const v=home(),p=post(v);
  p.campaign='house1';p.outcome='broken';
  const c=v.social.channels[0];c.followers=5001;socialMilestones(v,0,date);
  p.status='private';fanReact(v,p,date);assert.equal(fanList(v).length,0);
  p.status='public';fanReact(v,p,date);
  assert.equal(fanLetter(v,2).theme,'sign');assert.equal(fanList(v).length,2);
  v.budget={...wallet(v),count:1};fanMove(v);fanMove(v);
  assert.equal(fanLetter(v,2).house,1);assert(fanCollect(v));
  assert(fanChange(v,2,'open'));v.name='みかん';
  assert.equal(fanLetter(v,2).name,'もなか');assert(fanChange(v,2,'place'));
  assert.equal(fanList(v).length,2);assert(socialVisibility(v,p.id,'deleted'));
  check(v);bad(v,a=>a.mail[0].thanks=true);
 }
 // T231,T374. Daily and delayed settlement use identical random draws,
 // including a 7-day cross-channel cooldown and one report for a long gap.
 {
  const v=home(),p=post(v);socialGain(v,p,5100000,date);
  assert.equal(v.fan.mail.length,2);
  const daily=copy(v),away=copy(v);
  for(let i=1;i<=180;i++){
   const now=+new Date(2027,1,2+i);
   socialAdvance(daily,now,financeDate(now));
  }
  const end=+new Date(2027,1,182);
  socialAdvance(away,end,financeDate(end));
  assert.deepEqual(daily.fan.mail,away.fan.mail);
  const always=()=>0;
  assert(fanCloseDay(v,date,always));assert.equal(v.fan.mail.length,3);
  assert(!fanCloseDay(v,date,always));
  for(const days of [6,7]){
   const next=socialDatePlus(date,days);v.social.date=next;fanReact(v,p,next);
   assert.equal(fanCloseDay(v,next,always),days===7);
  }
  assert.equal(v.fan.mail.length,4);assert(validFan(v));
 }
 // T375. Newest three, one opinion per arrival. No private or stale topics.
 {
  const v=home(),posts=Array.from({length:4},()=>post(v));ensureGuests(v);
  v.visit={i:0};const who=v.guests.people[0],comments=new Set();
  for(let k=0;k<3;k++){
   who.count++;fanGuest(v);assert(fanComment(v,v.visit));
   comments.add(fanComment(v,v.visit));
   assert.equal(v.fan.topic.post,posts[3-k].id);
  }
  assert.equal(comments.size,3);
  who.count++;fanGuest(v);assert(!fanComment(v,v.visit));
  v.visit.i=2;v.guests.people[2].count++;fanGuest(v);assert(fanComment(v,v.visit));
  assert(socialVisibility(v,posts[3].id,'private'));assert(!fanComment(v,v.visit));
  v.visit.i=0;who.count++;fanGuest(v);assert(!fanComment(v,v.visit));
  v.visit.i=2;
  v.social.date=socialDatePlus(date,30);fanGuest(v);assert(!fanComment(v,v.visit));
 }
 console.log('Fan mail: milestones, office delivery, unboxing, guest topics, 180 days and restore OK');
}
vm.runInNewContext(source+'\n('+verify+')()',{assert,console});
