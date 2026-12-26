// Privacy warnings are driven by a game day and background metadata.
// These checks run on drafts in memory and never publish a real post.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const files=['fire','nyasa','calendar','company','finance','work','watch','living','claws','jigsaw','cat-appearance','match','housing','goods',
 'room-stories','quiz','guests','moments','daily','model','kitchen','offer','social','fan-mail','privacy','privacy-ui'];
const source=files.map(f=>fs.readFileSync(__dirname+'/src/'+f+'.js','utf8')).join('\n');
function verify(){
 const copy=v=>JSON.parse(JSON.stringify(v)),roll=()=>.6;
 const start=+new Date('2027-01-06T10:00:00'),date=financeDate(start);
 function game(){
  const v=fresh();v.catId=1;socialState(v,start,date);return v;
 }
 function check(v){
  const x=copy(v);
  assert(validPrivacy(x));assert(validFinance(x));assert(validSocial(x));assert(validFan(x));assert(validWatch(x));assert(valid(x));
 }
 function next(v){
  v.day++;v.diary.mornings++;privacyMorning(v);
 }
 function draft(v,channel=0){
  v.catTime+=5;
  assert(watchRecord(v,watchHome(v,'hand'),'video'));
  const id=socialCreate(v,channel),d=socialDraft(v,id);
  assert(socialSpend(v,id,d.left,d.left));
  return d;
 }
 function post(v,channel=0,choice='full'){
  const d=draft(v,channel);
  assert(socialPublish(v,d.id,roll,choice));
  const p=socialPost(v,d.id);socialGain(v,p,12000,date);
  return p;
 }
 function denied(v,fn){
  const before=copy(v);assert(!fn());assert.deepEqual(v,before);
 }
 const v=game();
 assert(validPrivacy(v));
 // T233, T377. One hit cannot force a move, nor can the three works
 // that qualify an account for certification count retroactively.
 for(let i=0;i<3;i++){
  const p=post(v);
  if(!i)socialGain(v,p,11000000,date);
  next(v);assert(!v.privacy);
 }
 assert(v.social.channels[0].certified);check(v);
 const first=post(v);next(v);
 assert.equal(v.privacy.stage,'quiet');
 const tooLate=copy(v);for(let k=0;k<6;k++)next(tooLate);post(tooLate);next(tooLate);
 assert.equal(tooLate.privacy.stage,'quiet');
 const second=post(v,2);assert.equal(privacyPair(v,[first.id,first.id]).length,0);
 const hidden=copy(v);
 assert(socialVisibility(hidden,second.id,'crop'));next(hidden);assert.equal(hidden.privacy.stage,'quiet');
 const removed=copy(v);assert(socialVisibility(removed,second.id,'private'));next(removed);
 assert.equal(removed.privacy.stage,'quiet');
 const moved=copy(v);moved.budget={...wallet(moved),count:1};privacyMove(moved);
 assert(!privacyBackground(moved,socialSource(moved,first.refs[0])));
 const duplicate=copy(v);socialPost(duplicate,second.id).refs=first.refs.slice();
 assert.deepEqual(privacyPair(duplicate,[first.id,second.id]),[]);
 next(v);assert.equal(v.privacy.stage,'unread');check(v);
 // T234. Real elapsed time and unread days do not start the three mornings.
 const away=copy(v);
 socialAdvance(away,start+180*socialMs,financeDate(start+180*socialMs));
 assert.equal(away.privacy.stage,'unread');assert.equal(away.day,v.day);
 next(v);next(v);assert.equal(v.privacy.stage,'unread');
 const d=draft(v);assert.equal(privacyPreview(v,d).kind,'read');
 denied(v,()=>socialPublish(v,d.id,roll));
 assert(privacyRead(v));assert.equal(privacyPreview(v,d).kind,'confirm');
 const calm=copy(v);
 assert(socialPublish(calm,d.id,roll,'crop'));assert(socialPost(calm,d.id).hidden);
 for(let i=0;i<2;i++){next(calm);assert.equal(calm.privacy.stage,'read')}
 next(calm);assert.equal(calm.privacy.stage,'calm');assert(privacyRead(calm));next(calm);
 assert.equal(calm.privacy.stage,'quiet');assert.equal(moveReserve(calm),0);check(calm);
 // T235,T378. Only a successful, explicit publication can reserve four.
 // Three unused SNS coins and one other coin. The other wallet is untouched.
 v.budget={...wallet(v),coins:20};
 editLedger(v).unused=3;
 assert(savePocket(v,0,'猫用品',0));assert(transferCoins(v,1,2,true,date));
 const choice={confirm:true,sns:3,sources:[{id:0,amount:4}]};
 denied(v,()=>socialPublish(v,d.id,roll));
 denied(v,()=>socialPublish(v,d.id,roll,{...choice,sns:4}));
 denied(v,()=>socialPublish(v,d.id,roll,{...choice,sources:[{id:1,amount:4}]}));
 assert(socialAvailable(v));assert.equal(moveReserve(v),0);
 assert(socialPublish(v,d.id,roll,choice));assert(privacyRequired(v));assert(!privacyDue(v));
 assert.equal(moveReserve(v),4);assert.equal(v.finance.reserve.social,3);
 assert.equal(wallet(v).coins,14);assert.equal(v.finance.pockets[0].coins,2);assert.equal(coinsOnHand(v),20);
 assert(!socialAvailable(v));assert(socialVisibility(v,d.id,'deleted'));check(v);
 const natural=copy(v);
 assert(tomorrow(natural,true));assert(privacyDue(natural));assert.equal(moveReserve(natural),4);check(natural);
 assert(!tomorrow(natural,true));
 next(v);assert(privacyDue(v));assert.equal(moveReserve(v),4);check(v);
 const bad=copy(v);bad.finance.reserve.amount=3;assert(!validPrivacy(bad));
 // T236–238. Only the difference is held at departure. Settlement
 // occurs at arrival and must leave the next rent at the full price.
 for(const home of homeIds){
  const x=copy(v),cost=residences[home].fee;
  if(cost>4)assert(reserveMove(x,cost-4,[{id:0,amount:cost-4}]));
  assert.equal(coinsOnHand(x),20);
  assert(!beginRelocation(x,'one','own'));assert(!beginRelocation(x,home,'transfer'));
  assert(beginRelocation(x,home,'privacy'));check(x);
  assert(!housingChoice(x,'cancel'));
  const progress=stage=>{
   for(let i=0;i<1500&&x.relocation?.stage!==stage;i++)tickHousing(x,.05);
   assert.equal(x.relocation?.stage,stage);check(x);
  };
  const act=id=>{assert(housingChoice(x,id),id);check(x)};
  for(let i=0;i<22;i++)tickHousing(x,.05);act('pack');
  for(let i=0;i<22;i++)tickHousing(x,.05);act('seal');
  progress('lure');act('force');progress('ready');act('leave');
  assert.equal(coinsOnHand(x),20);progress('unpack');assert.equal(moveReserve(x),0);
  assert.equal(homeId(x),home);assert(!payReservedMove(x,cost));
  for(let i=0;i<22;i++)tickHousing(x,.05);act('open');act('find');
  progress('shy');progress('settled');act('home');progress(undefined);
  assert.equal(coinsOnHand(x),20-cost);assert.equal(dwelling(x).rent,residences[home].rent);
  assert(!privacyRequired(x));assert.equal(x.privacy.stage,'moved');check(x);
  post(x);next(x);post(x);next(x);assert.equal(x.privacy.stage,'moved');check(x);
 }
 console.log('Privacy: distinct public backgrounds, clocks, warning, free crop, reserve, move once and restore OK');
}
vm.runInNewContext(source+'\n('+verify+')()',{assert,console});
