// Standalone tests for the game-camera model and the office / home actions.
// No generated page, real-time clock, device or browser storage needed.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const files=['company','calendar','social','offer','fan-mail','privacy','nyasa','fire','finance','living','work','claws','jigsaw','cat-appearance','match','housing','goods','room-stories',
 'quiz','guests','moments','daily','model','kitchen','watch','finance-ui','watch-ui'];
const sources=files.map(f=>fs.readFileSync(__dirname+'/src/'+f+'.js','utf8')).join('\n');
function test(){
 const copy=v=>JSON.parse(JSON.stringify(v));
 function freshOffice(coins=500){
  const v=fresh();
  v.budget={...wallet(v),coins};
  assert(workChange(v,'change'));
  return v;
 }
 function check(v){
  const saved=copy(v);
  assert(validWatch(saved));assert(validWork(saved));assert(validFinance(saved));
  assert(validLiving(saved));assert(valid(saved));
 }
 function start(v,seed=3331){
  const random=Math.random;
  try{Math.random=()=>(seed+.01)/6000;assert(workChange(v,'start'))}
  finally{Math.random=random}
  assert.equal(v.watch.shift.seed,seed);
 }
 function denied(v,fn){
  const before=copy(v);assert.equal(fn(),false);assert.deepEqual(v,before);
 }
 function malformed(v,bad){const x=copy(v);bad(x.watch);assert(!validWatch(x))}
 const legacy=fresh();assert(validWatch(legacy));watchNight(legacy);watchMove(legacy);assert(!legacy.watch);
 // No camera: every clue comes from today's shift, including after reload.
 const clues=new Set();
 for(let seed=0;seed<18;seed++){
  const v=freshOffice();start(v,seed);assert(!homeTrace(v));assert(workChange(v,'finish'));
  const clue=watchHomeClue(copy(v));
  assert.equal(watchEvents[homeTrace(copy(v))][2],clue);
  assert(watchPlan(seed).some(id=>watchEvents[id][2]===clue));
  assert.equal(v.log.at(-1),'1日目　ただいま。'+clue);
  assert(watchLinks(v).includes(clue));
  clues.add(clue);
  if(seed===0){
   v.log[v.log.length-1]='1日目　ただいま。'+watchEvents.roll[2];
   assert(watchLinks(copy(v)).includes(watchEvents.roll[2]));
   assert.equal(homeTrace(copy(v)),'roll');
  }
  assert(tomorrow(v,true));assert.equal(homeTrace(v),'');
 }
 assert.equal(clues.size,6);
 // A greeting belongs at the door. An unfinished activity retains its position.
 for(const busy of [true,false]){
  const v=freshOffice();start(v,12);
  if(busy)v.life.phase='wash';
  const before=copy(v.cat);
  assert(workEnd(v));assert.equal(homeTrace(v),'wait');
  if(busy)assert.deepEqual(v.cat,before);
  else assert(v.life.right&&dist(v.cat,doorAt)<60&&dist(v.cat,v.p)>42);
  check(v);
 }
 const oldWait=freshOffice();start(oldWait,0);assert(workEnd(oldWait));
 oldWait.log[oldWait.log.length-1]='1日目　ただいま。鍵を回す前から、ドアの向こうでひと声。';
 assert.equal(homeTrace(copy(oldWait)),'wait');
 // T164–167. Same result with no camera and after changing cameras or
 // resuming, always at the same game day and cost in all six residences.
 for(const home of homeIds){
  const bare=freshOffice();bare.residence=home;
  const v=copy(bare);
  assert(watchBuy(v,'basic','bed'));assert(watchBuy(v,'auto','table'));
  start(bare);start(v);assert(workChange(bare,'finish'));
  const a=v.watch;
  assert.equal(watchNow(a.shift).event,'roll');assert.equal(a.media.length,0);
  assert(watchOpen(v,1,true));assert(watchOpen(v,2));
  assert.equal(watchLive(v,watchUnit(v,2)).event,'');assert.equal(a.shift.visits,1);
  denied(v,()=>watchBuy(v,'auto','bed'));denied(v,()=>watchChange(v,1,'store'));
  assert.equal(a.found.join(),'roll');assert(watchOpen(v,1));assert.equal(a.found.length,1);
  check(v);
  const restored=copy(v);assert(workChange(restored,'finish'));
  assert.deepEqual(restored.log.at(-1),bare.log.at(-1));assert.equal(restored.day,1);
  assert.equal(workInfo(restored).remaining,180);assert.equal(wallet(restored).coins,440);
  assert.equal(restored.watch.media.length,1);assert.equal(restored.watch.media[0].event,'nap');
  assert(!restored.watch.found.includes('nap'));watchDiscover(restored,restored.watch.media[0]);
  watchDiscover(restored,restored.watch.media[0]);assert.equal(restored.watch.found.length,2);
  watchNight(restored);assert(!restored.watch.shift);check(restored);
 }
 // T168. A single serving cannot be spent twice, including after a reload.
 {
  const v=freshOffice();assert(watchBuy(v,'fixed','table'));assert(watchBuy(v,'toy','on'));
  assert(watchBuy(v,'speaker','on'));assert(livingBuy(v,'feeder'));assert(livingBuy(v,'remote'));
  const funded=copy(v);
  start(v);denied(v,()=>watchRemote(v,'feed'));
  assert(livingBuy(funded,'feast'));start(funded);assert.equal(livingBonus(funded),10);
  for(const chance of [0,.999]){
   const w=copy(funded),random=Math.random;
   try{
    Math.random=()=>chance;
    assert(watchRemote(w,'feed'));assert.equal(w.living.stock.feast,0);
    const x=copy(w);if(chance)assert(watchRemote(x,'feed'));
    denied(x,()=>watchRemote(x,'feed'));assert.equal(x.living.stock.feast,0);
    assert(watchRemote(x,'call'));assert(watchRemote(x,'start'));assert(x.watch.shift.toy);
    assert(watchRemote(x,'stop'));assert(!x.watch.shift.toy);check(x);
   }finally{Math.random=random}
  }
 }
 // T169. Opening the camera does not prompt for overtime. Cost applies only at work.
 for(const minutes of [0,60,120]){
  const v=freshOffice();watchBuy(v,'auto','bed');start(v);
  let calls=0;
  for(let i=1;i<=5;i++){
   assert(watchOpen(v,1,true,()=>{calls++;return .12}));
   assert(watchOpen(v,1,false));assert.equal(calls,0);
  }
  assert.equal(v.watch.shift.request,'');assert(!watchRemote(v,minutes?'yes':'no'));
  assert(workChange(v,minutes?'tick-overtime-'+minutes:'finish'));
  assert(!v.watch.shift.active);assert.equal(workInfo(v).remaining,180-minutes);
  assert.equal(workInfo(v).extra,minutes/60);check(v);
 }
 // T172–174. Shared source, newest ten, retention, removal, safe restore.
 {
  const v=freshOffice();watchBuy(v,'auto','bed');start(v);
  const m=v.watch.media[0],scene=watchLive(v,watchUnit(v,1));
  assert.equal(watchRecord(v,scene,'photo'),m.id);assert.equal(watchRecord(v,scene,'video'),m.id);
  assert(m.photo&&m.auto&&m.video);assert.equal(v.watch.media.length,1);
  for(let day=2;day<=15;day++){
   assert(workChange(v,'finish'));watchNight(v);v.day++;v.diary.mornings=v.day-1;v.work=freshWork();v.work.slot=1;start(v);
   const item=v.watch.media.at(-1);
   if(day===2)item.lock=true;
   if(day===3)assert(watchUse(v,item.id,'draft',true));
  }
  const media=v.watch.media;
  assert.equal(media.filter(x=>x.auto).length,10);assert.equal(media.length,13);assert(media.every(x=>x.video||x.auto));
  denied(v,()=>watchRemove(v,media[1].id));denied(v,()=>watchRemove(v,media[2].id));
  const used=media[2].id;watchUse(v,used,'draft',false);assert(watchRemove(v,used));check(v);
  assert(watchMediaSize(v)>0);
  malformed(v,a=>a.media[0].id=a.gear[0].id);
  malformed(v,a=>a.media[0].uses.push('fake'));
  malformed(v,a=>a.media[0].day=16);
  malformed(v,a=>a.media[0].event='__proto__');
  malformed(v,a=>a.media[0].auto=true);
  malformed(v,a=>a.shift.visits=4);malformed(v,a=>a.shift.seed=-1);
  malformed(v,a=>a.gear[0].site='on');
 }
 // T408. Actual amount paid, default to keep, custom or oversized wallet.
 {
  const v=freshOffice('10000000000000000000000');
  assert(watchBuy(v,'basic','bed'));assert(watchChange(v,1,'lock'));
  denied(v,()=>watchBuy(v,'auto','bed',1));assert(watchChange(v,1,'lock'));
  assert(watchBuy(v,'auto','bed',1));assert.equal(watchUnit(v,2).paid,30);
  start(v);assert(workChange(v,'finish'));assert(watchBuy(v,'fixed','bed',2));
  assert.equal(v.watch.gear[0].paid,85);assert.equal(wallet(v).coins,'9999999999999999999865');
  assert.equal(v.watch.media.length,1);assert(watchBuy(v,'basic','bed'));assert.equal(v.watch.gear[0].site,'store');
  assert(watchBuy(v,'auto','box'));denied(v,()=>watchBuy(v,'basic','bed',v.watch.gear.at(-1).id));watchMove(v);
  assert.equal(watchCameras(v).length,0);assert.equal(v.watch.gear.at(-1).site,'box');check(v);
  const poor=freshOffice(19);denied(poor,()=>watchBuy(poor,'basic','bed'));
 }
 // Only the discounted payment is moved from a selected savings pocket.
 {
  const x=freshOffice(61);assert(savePocket(x,0,'見守り用',60));
  assert(transferCoins(x,1,60,true));denied(x,()=>watchBuy(x,'basic','bed',0,9));
  assert(watchBuy(x,'basic','bed',0,1));assert.equal(x.finance.pockets[0].coins,40);
  assert(watchBuy(x,'auto','bed',1,1));assert.equal(x.finance.pockets[0].coins,10);
  assert.equal(wallet(x).coins,1);assert.equal(coinsOnHand(x),11);
  assert.deepEqual(x.finance.rows.slice(-2).map(r=>[r[3],r[4]]),[['take',30],['buy',30]]);
  denied(x,()=>watchBuy(x,'fixed','bed',2,1));check(x);
  assert.equal(watchStorageSize(x),0);
  const scene=watchHome(x,'hand');
  assert(watchRecord(x,scene,'photo'));
  const extra=[{name:'重複しない素材'}];
  assert.equal(watchStorageSize({...x,social:{photos:extra}}),watchMediaSize(x)+2*JSON.stringify(extra).length);
 }
 // T414–415. Actual home frames remain after moving. A dirty or tipped
 // camera cannot reconstruct missing events. Repaired at no charge.
 {
  const v=freshOffice();assert(watchHome(v,'hand'));assert(!watchHome(v,'fixed',1));
  assert(watchBuy(v,'fixed','bed'));
  for(const id of ['stand','light','mic','phone','reflex','pc'])assert(watchBuy(v,id,'on'));
  for(const mode of Object.keys(watchModes)){
   const scene=watchHome(v,mode,1);assert(scene);assert.deepEqual(scene.frames.at(-1),pose(v));
   const source=watchRecord(v,scene,'video');assert(source);
   assert.equal(watchRecord(v,watchHome(v,mode,1),'photo'),source);
  }
  check(v);
  malformed(v,a=>a.media[0].house=5);
  malformed(v,a=>a.media[0].frames[0][2]=567);
  malformed(v,a=>a.media[0].frames[0][0]='other');
  for(const seed of [1,7]){
   const w=copy(v),count=w.watch.media.length,money=wallet(w).coins;
   start(w,seed);assert.equal(watchUnit(w,1).fault,seed===1?'ceiling':'nose');
   denied(w,()=>watchChange(w,1,'fix'));assert(workChange(w,'finish'));
   assert(!watchHome(w,'fixed',1));assert(watchChange(w,1,'fix'));assert(watchHome(w,'fixed',1));
   assert.equal(w.watch.media.length,count);assert.equal(wallet(w).coins,money);check(w);
  }
 }
 console.log('Watch: coverage, remote play, overtime, trade-in, home frames, archive and restore OK');
}
// T425. Supply only the serialized length of a large SNS photo library.
// The camera still serializes its own array and computes the real joint limit.
function storage(){
 const threshold=p=>Math.ceil(watchLimit/2*p/100);
 for(const [chars,warn,actions] of [[threshold(80)-1,false,false],[threshold(80),true,false],
  [threshold(90)-1,true,false],[threshold(90),true,true],[threshold(100),true,true]]){
  setLength(chars);
  const notice=watchSpace();
  assert.equal(!!notice,warn);
  assert.equal(notice.includes('整理する')&&notice.includes('書き出す'),actions);
  assert(validWatch(s));
 }
 setLength(threshold(100)+1);assert(!validWatch(s));
 setLength(threshold(100));
 assert(!watchRecord(s,{mode:'hand',frames:[]},'video'));assert(s.watch.full);
 assert.equal(s.watch.media.length,0);assert.equal(s.watch.next,1);
}
const photos=[{}],text=(...args)=>args.join(' ');
let length=0;
vm.runInNewContext(sources+'\n('+storage+')()',{s:{social:{photos}},assert,row:text,btn:text,
 JSON:{stringify:x=>x===photos?{length}:JSON.stringify(x)},setLength:n=>{length=n}});
vm.runInNewContext(sources+'\n('+test+')()',{assert,console});
