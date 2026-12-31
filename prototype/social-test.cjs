// Standalone SNS checks. No generated page, account or access to saved games.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const modules=['calendar','company','fan-mail','privacy','nyasa','fire','finance','work','watch','living','claws','jigsaw','cat-appearance','match',
 'housing','goods','room-stories','quiz','guests','moments','daily','model','kitchen','social','offer','finance-ui','social-ui','watch-ui','privacy-ui'];
const read=f=>fs.readFileSync(__dirname+'/src/'+f+'.js','utf8');
const ui=read('ui'),helpers=ui.slice(ui.indexOf('const esc='),ui.indexOf('function stopShortSounds'));
const harness=`
const testEdition=false,blocked=false,trial=null,problem='',settings={hints:true};
let s,menu='',failSave=false;
const popup={open:true,html:'',querySelectorAll(){
 return [...this.html.matchAll(/data-act="([^"]+)"/g)].map(m=>({dataset:{act:m[1]}}));
}};
function display(k,html){menu=k;popup.open=true;popup.html=html}
function save(){return !failSave}
function $(id){return null}
`;
function verify(){
 const start=+new Date('2027-01-29T00:00:00'),date=financeDate(start),day=socialMs;
 const copy=x=>JSON.parse(JSON.stringify(x)),credits=[];
 // Observe only the boundary to the household. Wallet booking has separate tests.
 const credit=creditSocial;
 globalThis.creditSocial=(v,amount,label,when,cat)=>{
  credits.push([amount,when,cat]);
  credit(v,amount,label,when,cat);
 };
 function check(v){
  const loaded=copy(v);
  assert(validSocial(loaded));assert(validWatch(loaded));assert(valid(loaded));
  return loaded;
 }
 // Local midnight is in the original zone, independent of test host time.
 {
  const v=fresh(),zone='Asia/Tokyo',ms=Date.parse('2027-01-31T14:59:59.000Z');
  socialState(v,ms,calendarDate(ms,zone));const p=publish(v,0);
  socialGain(v,p,1000,v.social.date);const count=credits.length;
  assert(socialAdvance(v,ms+999,'2027-01-31',true,zone));assert.equal(credits.length,count);
  assert(socialAdvance(v,ms+1000,'2027-02-01',true,zone));
  assert.equal(credits.length,count+1);assert.equal(credits.at(-1)[1],'2027-01-31');
  assert(!socialAdvance(v,ms+1000,'2027-02-01',true,zone));check(v);
 }
 function game(){
  const v=fresh();v.catId=1;socialState(v,start,date);return v;
 }
 function capture(v,action='rest',kind='video'){
  v.catTime+=5;
  const scene=watchHome(v,'hand');
  scene.frames[0][8]=action;
  const m=watchRecord(v,scene,kind);
  assert(m);return 'w'+m;
 }
 function publish(v,i=0,action='rest',roll=()=>.6){
  const ref=capture(v,action),id=socialCreate(v,i);
  assert(id);const d=socialDraft(v,id);assert(d.refs.includes(ref));
  assert(socialSpend(v,id,d.left,d.left));assert(socialPublish(v,id,roll));
  return socialPost(v,id);
 }
 function advance(v,n){return socialAdvance(v,start+n*day,financeDate(start+n*day))}
 // A disputed headline is opt-in. Only the affected account is suspended.
 {
  const v=game();
  for(const kind of ['ordinary','masked','bait']){
   const chance=n=>socialFireChance(kind,n);
   assert(chance(0)>0&&chance(0)<chance(1000)&&chance(1000)<chance(100000)&&chance(100000)<chance(1000000));
  }
  for(const i of [0,1,2,3]){
   const cat=game();
   if(i===1)capture(cat);
   const post=publish(cat,i,'rest',()=>.0001);
   assert.equal(channelState(cat,i),'fire');
   assert.equal(cat.social.channels[i].case.kind,'ordinary');
   assert(validSocial(cat));
   const quiet=copy(cat);
   assert(socialRespond(quiet,i,'withdraw'));
   assert.equal(socialPost(quiet,post.id).status,'private');
   assert(socialRespond(cat,i,'explain'));assert.equal(post.status,'public');
   assert(!channelState(cat,i));assert(validSocial(cat));
  }
  function dispute(action){
   capture(v,action);
   const id=socialCreate(v,0),d=socialDraft(v,id);
   d.headline=3;
   assert(socialSpend(v,id,d.left,d.left));
   assert(!socialPublish(v,id));
   assert(socialPublish(v,id,()=>.01,undefined,true));
   assert.equal(channelState(v,0),'fire');
   assert(validSocial(v));
  }
  dispute('rest');
  for(const response of ['explain','withdraw']){
   const other=copy(v);
   assert(socialRespond(other,0,response));
   assert.equal(channelState(other,0),'');
   assert(validSocial(other));
  }
  for(const stage of ['time','ban']){
   assert(socialRespond(v,0,'argue'));
   assert.equal(channelState(v,0),stage);
   assert.equal(channelState(v,1),'');
   assert(validSocial(v));
   assert(!socialRespond(v,0,'appeal'));
   if(stage==='time'){
    v.day+=2;assert.equal(channelState(v,0),'time');
    v.day++;assert.equal(channelState(v,0),'');
    dispute('rest');
   }
  }
  v.day+=7;assert.equal(channelState(v,0),'ban');
  assert(socialRespond(v,0,'appeal'));assert.equal(channelState(v,0),'');assert(validSocial(v));
 }
 // T188, T359. Separate role and cat identity, frozen signatures, no
 // automatic profiles from trials, no retroactive trust bonus.
 {
  const unknown=fresh();assert(validSocial(unknown));assert.equal(socialName(unknown),'うちの猫の飼い主');
  assert(!advance(unknown,1));assert.equal(unknown.social,undefined);
  const v=adoptKitten('あめ','lace','male','female');v.intro=false;assert.equal(socialName(v),'あめのパパ');
  socialState(v,start,date);const p=publish(v);
  v.name='あめ子';v.social.role=1;advance(v,.5);assert.equal(socialName(v),'あめ子のママ');
  v.catId=2;v.name='しずく';assert.equal(socialName(v),'あめ子のママ');assert.equal(p.signature,'あめのパパ');
  for(const [i,tiers] of [[0,1,2,4,8,15,40],[0,1,3,6,12,24,60],[0,1,3,8,15,30,100],[0,2,5,12,25,50,120]].entries()){
   for(const [k,n] of socialTiers.entries()){
    assert.equal(socialReward(i,n),tiers[k]);assert.equal(socialReward(i,n+1),tiers[k]);
    if(k)assert.equal(socialReward(i,n-1),tiers[k-1]);
   }
   assert.equal(socialReward(i,1e12),tiers.at(-1));
  }
 }
 // T187, T194, T195, T200, T362–364. Editing and publication are independent.
 {
  const v=game();capture(v);capture(v,'onLap');
  const ids=[0,1,2,3,1].map(i=>socialCreate(v,i));
  assert(!socialCreate(v,0));assert.equal(v.social.drafts.length,5);
  assert.equal(workInfo(v).remaining,180);assert(socialCut(v,ids[1],1));
  const emoji='👨‍👧‍👧';assert(socialText(v,ids[1],emoji.repeat(40)));assert(!socialText(v,ids[1],emoji.repeat(41)));
  const id=ids[3];
  assert(socialSpend(v,id,60,180));assert(!socialSpend(v,id,60,180));
  assert.equal(workInfo(v).remaining,120);assert(!socialPublish(v,id));check(v);
  assert(tomorrow(v,true));assert.equal(workInfo(v).remaining,180);
  assert(socialSpend(v,id,120,120));assert(socialPublish(v,id,()=>.45));assert(!socialPublish(v,id));
  assert.equal(workInfo(v).remaining,60);assert(!socialAvailable(v));advance(v,1);assert(!socialAvailable(v));
  assert(socialSpend(v,ids[1],30,30));assert(!socialPublish(v,ids[1]));
  assert(tomorrow(v,true));assert(socialAvailable(v));
  assert(!socialPublish(v,ids[1])); // matching pair, even though the order and medium differ
  const third=capture(v,'bellyUp');assert(socialChangeSource(v,ids[1],third,2));
  assert(socialPublish(v,ids[1]));assert(socialVisibility(v,id,'crop'));
  assert(socialVisibility(v,id,'private'));const old=copy(socialPost(v,id));
  advance(v,3);assert.equal(socialPost(v,id).views,old.views);assert(!socialAvailable(v));
  assert(socialVisibility(v,id,'public'));assert(socialPost(v,id).hidden);assert(!socialAvailable(v));
  assert(!watchRemove(v,Number(third.slice(1))));check(v);
 }
 // T365. Even a deleted work has one final receipt. No repeat on a rollback.
 {
  const v=game(),p=publish(v,2);
  socialGain(v,p,128492-p.views,date);p.paid=8;
  socialGain(v,p,512800-p.views,date);
  assert(socialVisibility(v,p.id,'deleted'));assert(!socialAvailable(v));
  assert(watchRemove(v,1));const count=credits.length;
  const w=check(v);advance(w,1);
  assert.deepEqual(credits.at(-1),[7,date,1]);
  assert.equal(w.social.report.coins,7);assert.equal(w.social.posts[0].paid,15);
  assert(!advance(w,1));assert(!advance(w,0));advance(w,30);assert.equal(credits.length,count+1);check(w);
 }
 // T366–368. Read once or daily. Both paths give the same views, deposits
 // and followers, including across a month boundary and a weekly revival.
 {
  const v=game();const p=publish(v,2,'rest',()=>.51);
  p.plan=[p.views,8420,128492,512800,512800];
  const once=check(v);for(let d=1;d<=180;d++)advance(v,d);advance(once,180);
  assert.deepEqual(v.social.posts,once.social.posts);
  assert.deepEqual(v.social.channels,once.social.channels);
  assert.equal(once.social.report.coins,p.paid);assert(p.paid>=15);check(once);
  for(const [mode,gains,losses] of [['repeat',1,2],['new',10,0],['story',50,0]])
   assert.deepEqual(socialFollows(10000,mode,1000),{gains,losses});
 }
 // T360, T361, T368. Earned privileges are permanent. Only visible distinct
 // posts count before recognition. Store a replacement design on deletion.
 {
  const v=game(),p=publish(v,3,'onLap');
  socialGain(v,p,52000000,date);const c=v.social.channels[3];
  assert.equal(c.awards.length,3);assert(!c.certified);assert(!c.nickname);
  assert(tomorrow(v,true));const q=publish(v,3,'bellyUp');socialGain(v,q,10000,date);
  assert.equal(c.nickname,q.id);assert(socialVisibility(v,q.id,'private'));
  assert(tomorrow(v,true));const r=publish(v,3,'onLap');socialGain(v,r,10000,date);assert(!c.certified);
  assert(socialVisibility(v,q.id,'public'));assert.equal(c.certified,date);
  assert(socialGift(v,3,0,'receive'));assert(!socialGift(v,3,0,'receive'));
  assert(socialGift(v,3,0,'open'));assert(socialGift(v,3,0,'design',q.id));
  assert(socialGift(v,3,0,'display'));assert(socialAwardMorning(v,()=>.04));
  assert.equal(c.awards[0].wear,'worn');assert(socialGift(v,3,0,'repair'));
  assert(!socialGift(v,3,0,'repair'));assert(!socialAwardMorning(v,()=>0));check(v);
  assert(socialVisibility(v,q.id,'deleted'));assert.equal(c.awards[0].source,0);assert.equal(c.certified,date);
  assert.equal(c.nickname,q.id);check(v);
 }
 {
  const v=game();
  v.house.moments=[{day:v.day,clock:Math.floor(v.clock),coat:defaultCoat,stage:'adult',kind:'eat',frame:pose(v)}];
  const id=socialCreate(v,0);assert.equal(v.social.photos.length,1);assert(tomorrow(v,true));
  assert.equal(socialParts(v,socialDraft(v,id))[0].trust,0);check(v);
  assert(socialDeleteDraft(v,id));assert.equal(v.social.photos.length,0);
  witness(v,'stayed');assert(socialCreate(v,0));check(v);
 }
 // Reserve a photograph at selection. If this fails even the draft id and
 // the time budget have to roll back, and the next morning must still work.
 {
  s=game();s.house.moments=[{day:s.day,clock:Math.floor(s.clock),coat:defaultCoat,stage:'adult',kind:'eat',frame:pose(s),house:0}];
  const actualSize=watchStorageSize,original=copy(s);
  try{
   watchStorageSize=v=>v.social.photos.length?watchLimit+1:actualSize(v);
   socialAction('social-menu');socialAction('social-new-0');
   assert.match(popup.html,/撮影素材がいっぱい/);assert.deepEqual(s,original);
   assert(tomorrow(s,true));
  }finally{watchStorageSize=actualSize}
  check(s);
 }
 // No spoilers in the picker or automatically assembled videos.
 {
  s=game();s.budget={...wallet(s),coins:500};
  assert(workChange(s,'change'));assert(watchBuy(s,'auto','bed'));
  const random=Math.random;
  try{Math.random=()=>3331.01/6000;assert(workChange(s,'start'))}finally{Math.random=random}
  const clip=s.watch.media[0];assert(clip.event);assert(!socialCreate(s,2));
  socialAction('social-menu');assert.match(popup.html,/未確認の録画/);assert.doesNotMatch(popup.html,/watch-home-hand/);
  assert(workChange(s,'finish'));watchDiscover(s,clip);assert(socialCreate(s,2));check(s);
 }
 // A crop can promise a solo portrait only if every displayed frame allows it.
 {
  const room=pose(fresh()),lap=room.slice(),hug=['hug',220,'cuddle'];
  lap[8]='onLap';
  const label=(frames,channel=0)=>socialCropLabel({channel},[{video:true,frames}]);
  assert.equal(label([room]),'猫だけ');
  assert.equal(label([lap]),'丸く切り抜く');
  assert.equal(label([hug]),'丸く切り抜く');
  assert.equal(label([]),'丸く切り抜く');
  assert.equal(label([hug,room],3),'丸く切り抜く');
  assert.equal(label([hug,room],0),'猫だけ');
 }
 // Partial work remains a draft. Only the last editing step opens the
 // preview, and going back to it must not consume another editing block.
 {
  s=fresh();capture(s);socialAction('social-menu');socialAction('social-new-3');
  assert.match(popup.html,/編集時間を選ぶ/);socialAction('social-time-1');
  socialAction('social-spend-1-60-180');
  assert.match(popup.html,/残り <b>120分/);assert.doesNotMatch(popup.html,/投稿確認/);
  assert(tomorrow(s,true));socialAction('social-menu');socialAction('social-edit-1');
  socialAction('social-time-1');
  socialAction('social-spend-1-120-120');assert.match(popup.html,/投稿確認/);
  socialAction('social-edit-1');socialAction('social-preview-1');
  assert.equal(workInfo(s).remaining,60);assert.equal(s.social.posts.length,0);check(s);
 }
 // All four channels share the slot. Prepare a second post in two steps,
 // keep the finished work overnight and publish it manually at no extra cost.
 {
  s=fresh();capture(s);socialAction('social-menu');socialAction('social-new-0');
  socialAction('social-spend-1-10-10');socialAction('social-publish-1');
  capture(s,'onLap');socialAction('social-menu');
  assert.match(popup.html,/明日以降の投稿を準備/);
  socialAction('social-new-2');
  assert.match(popup.html,/投稿は明日から/);assert.match(popup.html,/ニャックトック　完成まで/);
  socialAction('social-time-2');
  assert.match(popup.html,/60分使って下書きを完成/);assert.doesNotMatch(popup.html,/投稿確認へ/);
  assert.equal(workInfo(s).remaining,170);
  socialAction('social-spend-2-30-60');
  assert.match(popup.html,/完成まで <b>30分/);
  socialAction('social-time-2');socialAction('social-spend-2-30-30');
  assert.match(popup.html,/下書きが完成しました/);assert.doesNotMatch(popup.html,/social-publish/);
  assert.equal(workInfo(s).remaining,110);assert(!socialPublish(s,2));
  socialAction('social-edit-2');assert.match(popup.html,/完成した下書きを見る/);
  s=check(s);assert(tomorrow(s,true));assert.equal(s.social.posts.length,1);
  socialAction('social-menu');socialAction('social-edit-2');
  assert.match(popup.html,/投稿確認へ/);assert.doesNotMatch(popup.html,/投稿は明日/);
  socialAction('social-preview-2');socialAction('social-publish-2');
  assert.equal(s.social.posts.length,2);assert.equal(workInfo(s).remaining,180);check(s);
 }
 // Real buttons and financeCommit, with a simulated failed durable write.
 {
  s=fresh();capture(s);socialAction('social-menu');socialAction('social-new-0');
  assert.match(popup.html,/残り/);socialAction('social-spend-1-10-10');
  assert.match(popup.html,/投稿確認/);assert.equal(s.social.posts.length,0);assert(!s.social.drafts[0].hidden);
  assert.match(popup.html,/✓ 背景を残す/);assert.doesNotMatch(popup.html,/家の周りが写っています/);
  socialAction('social-crop-1');socialAction('social-edit-1');socialAction('social-preview-1');
  assert.match(popup.html,/✓ 猫だけ/);assert(s.social.drafts[0].hidden);
  socialAction('social-original-1');assert(!s.social.drafts[0].hidden);
  socialAction('social-crop-1');assert.match(popup.html,/ゲーム内に投稿/);const before=copy(s);
  failSave=true;socialAction('social-publish-1');assert.equal(menu,'financeError');assert.deepEqual(s,before);
  failSave=false;socialAction('social-menu');socialAction('social-edit-1');socialAction('social-preview-1');
  socialAction('social-publish-1');socialAction('social-publish-1');assert.equal(s.social.posts.length,1);check(s);
  for(const bad of [
   a=>a.extra=1,a=>a.utc=-1,a=>a.date='2027-02-29',a=>a.drafts.push(null),a=>a.channels.pop(),
   a=>a.posts[0].paid=999,a=>a.posts[0].edition=2027,a=>a.posts[0].day+=1,a=>a.posts[0].refs=['w0'],
   a=>a.posts[0].text='あ'.repeat(41),a=>a.posts[0].plan[1]=-1,a=>a.channels[0].awards.push(null)
  ]){
   const w=copy(s);bad(w.social);assert(!validSocial(w));
  }
 }
 console.log('Social: 4 media, shooting, drafts, carry-over, steps, rollback, privacy, followers, awards and receipts OK');
}
vm.runInNewContext([...modules.map(read),helpers,harness,'('+verify.toString()+')()'].join('\n'),{assert,console});
