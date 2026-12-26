// Run from source without generating pages or touching a player's save.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const modules=['calendar','company','fan-mail','privacy','nyasa','fire','finance','work','watch','living','claws','jigsaw','cat-appearance','match',
 'housing','goods','room-stories','quiz','guests','moments','daily','model','kitchen','social','offer','finance-ui','social-ui','watch-ui','offer-ui'];
const read=f=>fs.readFileSync(__dirname+'/src/'+f+'.js','utf8');
const ui=read('ui'),helpers=ui.slice(ui.indexOf('const esc='),ui.indexOf('function stopShortSounds'));
function verify(){
 const copy=v=>JSON.parse(JSON.stringify(v));
 const check=v=>{const w=copy(v);assert(validSocial(w));assert(validOffer(w));assert(valid(w));return w};
 const coins=v=>v.finance?.cats?.reduce((sum,x)=>sum+x.offer,0)||0;
 const play=(v,n=1)=>{for(let i=0;i<n;i++)assert(tomorrow(v,true))};
 const yes=()=>.1,no=()=>.9;
 function home(kind='house1',limited=false){
  const v=fresh();v.catId=1;socialState(v);
  v.catTime=1;
  const scene=watchHome(v,'hand');scene.frames[0][8]='inBox';assert(watchRecord(v,scene,'video'));
  const post=socialCreate(v,0);assert(socialSpend(v,post,10,10));assert(socialPublish(v,post,no));
  const p=socialPost(v,post);socialGain(v,p,11000000,v.social.date);
  const channel=v.social.channels[0];channel.certified=v.social.date;
  offerNew(v,kind,{post:p.id,channel:p.channel,catId:1,catName:p.catName,subject:'箱のほうが好きみたい'},limited);
  return check(v);
 }
 const leaveWork=v=>{assert(workChange(v,'start'));assert(workChange(v,'finish'))};
 // T215, T222–224, T369–371. The regular furniture is untouched. No
 // publication or extra payment is inferred from the manufacturer's report.
 for(const early of [true,false]){
  let v=home();
  const walletBefore=wallet(v).coins;
  assert(offerSchedule(v,'accept'));assert(offerTry(v,'place','window'));
  assert(offerTry(v,'watch',null,early?yes:no));v=check(v);
  if(!early){
   assert(offerTry(v,'watch',null,no));assert.equal(v.offer.current.outcome,'wall');v=check(v);
   assert(offerTry(v,'watch',null,no));assert.equal(v.offer.current.outcome,'broken');
  }
  assert(offerTry(v,'report'));assert(!offerTry(v,'report'));assert.equal(coins(v),2);
  assert.equal(wallet(v).coins,walletBefore+2);assert.equal(workInfo(v).remaining,140);
  assert.equal(v.house.tears,undefined);
  assert(offerStop(v));assert(!offerStop(v));v=check(v);
  for(let d=1;d<=6;d++){play(v);assert(!offerMorning(v));assert(!v.offer.current)}
  play(v);offerMorning(v);
  if(early)assert(!v.offer.current);
  else{
   assert.equal(v.offer.current.kind,'house2');assert(offerSchedule(v,'decline'));check(v);
   play(v,7);assert(!offerMorning(v));assert(!v.offer.current);assert.equal(coins(v),2);
  }
 }
 {
  const v=home();assert(offerSchedule(v,'accept'));assert(offerTry(v,'place','mat'));
  for(let j=0;j<3;j++)assert(offerTry(v,'watch',null,no));
  assert(offerTry(v,'report'));const id=offerDraft(v,1);assert(id);check(v);
  assert(socialSpend(v,id,30,30));assert(!socialPublish(v,id));assert.equal(coins(v),2);
  play(v);assert(socialPublish(v,id,no));assert.equal(coins(v),6);assert(!socialPublish(v,id));
  const p=socialPost(v,id);assert.equal(p.campaign,'house1');assert.equal(p.outcome,'broken');
  assert.equal(v.offer.current,null);assert.match(socialTitles(v,p)[0],/PR/);check(v);
  assert(socialVisibility(v,id,'deleted'));check(v);
 }
 // T216–219. End of interview/shoot and release are different days and
 // different income lines. Calendar time outside the game never releases.
 {
  const v=home('magazine');assert(!offerSchedule(v,'accept'));leaveWork(v);
  assert(offerSchedule(v,'accept'));assert(offerTry(v,'interview','w1'));
  assert.equal(coins(v),4);assert.equal(workInfo(v).remaining,110);
  assert(offerApprove(v));assert(!offerApprove(v));const signature=socialName(v);v.name='あめ';
  socialAdvance(v,v.social.utc+3*socialMs,socialDatePlus(v.social.date,3));
  assert.equal(coins(v),4);play(v);assert(!offerMorning(v));assert.equal(coins(v),4);
  play(v);offerMorning(v);assert.equal(coins(v),8);assert(!offerMorning(v));
  assert.equal(v.offer.history[0].signature,signature);check(v);
 }
 for(const left of [true,false]){
  let v=home('cm');leaveWork(v);
  assert(offerSchedule(v,'accept'));assert(offerTry(v,'prepare','mat'));
  assert.equal(workInfo(v).remaining,110);assert.equal(coins(v),0);assert(!offerTry(v,'finish'));
  play(v);leaveWork(v);assert(offerTry(v,'film',60,left?no:yes));v=check(v);
  assert(offerTry(v,'film',60,left?no:yes));assert.equal(workInfo(v).remaining,60);
  assert(!offerTry(v,'film',10));assert(offerTry(v,'finish'));assert.equal(coins(v),8);
  if(left){assert(!offerApprove(v));assert(offerStop(v));check(v)}
  else{
   assert(offerApprove(v));play(v,2);assert.equal(coins(v),8);play(v);offerMorning(v);
   assert.equal(coins(v),24);assert(!offerMorning(v));assert(socialAvailable(v));check(v);
  }
 }
 // T389–397. A tentative reservation doesn't take leave, make a contract,
 // earn a wage, or silently move the meeting when the office week advances.
 {
  const v=home('cm',true);assert(offerSchedule(v,'dates'));assert(offerSchedule(v,'reserve',2));
  assert.equal(workInfo(v).leave,0);assert(!offerSchedule(v,'accept'));play(v);
  assert(!offerSchedule(v,'accept'));assert(workChange(v,'change'));assert(!offerSchedule(v,'accept'));check(v);
  play(v);assert(offerLastChance(v));assert(workChange(v,'start'));assert(offerFinish(v,'missed'));
  assert(!offerFinish(v,'missed'));assert.equal(coins(v),0);check(v);
 }
 // The displayed times must agree with what acceptance will spend.
 {
  s=home('cm');leaveWork(s);assert(workSpend(s,160));
  assert.match(offerScheduleView(s.offer.current),/あと10分必要/);
  assert.doesNotMatch(offerScheduleView(s.offer.current),/offer-accept/);
  assert(!offerSchedule(s,'accept'));check(s);
  s=home('magazine',true);play(s,3);assert(offerSchedule(s,'dates'));
  play(s,2);assert(workSpend(s,360));
  assert.doesNotMatch(offerScheduleView(s.offer.current),/offer-accept/);
  assert(!offerSchedule(s,'accept'));check(s);
 }
 {
  const v=home('magazine',true);play(v,3);
  assert(offerSchedule(v,'dates'));assert(offerSchedule(v,'reserve',6));
  play(v,2);assert(!workInfo(v).duty);assert(offerSchedule(v,'accept'));assert.equal(workInfo(v).remaining,350);
  assert(offerTry(v,'interview','w1'));assert(offerStop(v));assert.equal(coins(v),4);check(v);
 }
 {
  const v=home('cm',true);assert(offerSchedule(v,'dates'));
  for(const mutate of [x=>x.x=1,x=>x.history=[null],x=>x.current.time=900,x=>x.current.day=2,
   x=>x.current.hold=99,x=>x.current.dates=[2,4],x=>x.current.phase='released',x=>x.current.worked=1,
   x=>x.current.post=99,x=>x.current.kind='constructor']){
   const w=copy(v);mutate(w.offer);assert(!validOffer(w));
  }
  for(const mutate of [a=>a.posts=null,a=>a.posts=[null],a=>a.channels=null,a=>a.channels=[]]){
   const w=copy(v);mutate(w.social);assert(!validOffer(w));assert(!valid(w));
  }
 }
 console.log('Offers: sample, PR, replacement, magazine, CM, schedule, releases, receipts and validation OK');
}
vm.runInNewContext([...modules.map(read),helpers,'let s;','('+verify.toString()+')()'].join('\n'),{assert,console,testEdition:false});
