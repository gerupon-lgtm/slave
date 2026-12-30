const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=['company','watch','calendar','social','offer','fan-mail','privacy','nyasa','fire','finance','living','work'].map(name=>fs.readFileSync(__dirname+'/src/'+name+'.js','utf8')).join('\n')+'\n'+fs.readFileSync(__dirname+'/src/claws.js','utf8')+'\n'+fs.readFileSync(__dirname+'/src/jigsaw.js','utf8')+'\n'+fs.readFileSync(__dirname+'/src/cat-appearance.js','utf8')+'\n'+fs.readFileSync(__dirname+'/src/match.js','utf8')+'\n'+fs.readFileSync(__dirname+'/src/housing.js','utf8')+'\n'+fs.readFileSync(__dirname+'/src/goods.js','utf8')+'\n'+fs.readFileSync(__dirname+'/src/room-stories.js','utf8')+'\n'+fs.readFileSync(__dirname+'/src/quiz.js','utf8')+'\n'+fs.readFileSync(__dirname+'/src/guests.js','utf8')+'\n'+fs.readFileSync(__dirname+'/src/moments.js','utf8')+'\n'+fs.readFileSync(__dirname+'/src/daily.js','utf8')+'\n'+fs.readFileSync(__dirname+'/src/model.js','utf8')+'\n'+fs.readFileSync(__dirname+'/src/kitchen.js','utf8');
vm.runInNewContext(code+'\n('+function tests(){
 // Keep the unrelated scenarios deterministic without relying on test UI settings.
 Object.assign(flehmenDefaults,{finger:0,food:0,tray:0,groom:0});
 // Only new discoveries today count. A miss stays a miss after a reload.
 {
  const v=fresh('すず','stayed'),d=v.diary;
  const discover=id=>{witness(v,id);d.discovery=null;d.stamp=null};
  const ids=Object.keys(endings).slice(0,12);
  ids.slice(0,5).forEach(discover);
  d.album.forEach(entry=>entry.day=1);
  ids.slice(5,9).forEach(discover);discover(ids[5]);
  let calls=0;
  const hit=()=>{calls++;return .09999};
  Object.assign(v,{meal:'done',outcome:'stayed',remaining:0,age:10});
  assert(!tryKaruta(v,hit));assert.equal(calls,0);
  discover(ids[9]);v.meal='empty';
  assert(!tryKaruta(v,hit));assert.equal(calls,0);
  v.meal='done';
  const miss=JSON.parse(JSON.stringify(v));
  assert(!tryKaruta(miss,()=>.10));assert(valid(miss));
  assert(!tryKaruta(JSON.parse(JSON.stringify(miss)),hit));assert.equal(calls,0);
  const late=JSON.parse(JSON.stringify(miss));
  Object.keys(endings).slice(10,50).forEach(id=>witness(late,id));
  late.diary.stamp=late.diary.discovery=null;
  assert(!tryKaruta(late,hit));
  witness(late,Object.keys(endings)[50]);late.diary.stamp=late.diary.discovery=null;
  assert(tryKaruta(late,hit));assert.equal(calls,0);
  for(let i=0;i<250&&!dojoOffer(late);i++)tick(late,.02);
  assert.equal(dojoOffer(late),'karuta');assert(late.diary.karutaFound);passDuel(late);
  assert(!tryKaruta(late,hit));assert.equal(calls,0);
  assert(tryKaruta(v,hit));assert.equal(calls,1);
  for(let i=0;i<250&&!dojoOffer(v);i++)tick(v,.02);
  assert.equal(dojoOffer(v),'karuta');assert(valid(v));assert(!enterMatch(v));
  passDuel(v);assert(!tryKaruta(v,hit));assert.equal(calls,1);
  assert(!experiencedGames(v).includes('karuta'));
  d.games=['ball','dojo','mole'];
  recordKaruta(v,4,5);recordKaruta(v,7,2);
  assert.equal(d.karutaWins,1);assert.equal(d.karutaCatWins,1);
  assert.equal(d.jobs.filter(j=>j==='2karuta').length,1);
  assert.equal(experiencedGames(v).length,4);assert(valid(v));
  console.log('Karuta: first sightings, day, meal, single draw, invite, replay and save OK');
 }
 // A held paw must survive saving without rolling the duration or response again.
 for(const [index,kind] of ['Walk','Blank','Foot','Toy','Food'].entries()){
  const v=fresh();v.cat={x:207,y:207};v.p={x:43,y:278};v.life.round=3;v.life.birdIn=-1;
  const rolls=[.02,(index+.5)/5,.82];
  assert(tryPawPause(v,()=>rolls.shift()));assert.equal(v.life.phase,'towardPaw'+kind);
  for(let i=0;i<400&&!v.life.phase.startsWith('heldPaw');i++)tick(v,.02);
  assert.equal(v.life.phase,'heldPaw'+kind);
  const w=JSON.parse(JSON.stringify(v));assert(valid(w));
  assert(w.life.pause-pawRaiseTime>=3&&w.life.pause-pawRaiseTime<=4);
  for(let i=0;i<160;i++)tick(w,.02);
  assert.equal(w.life.phase,'heldPaw'+kind);
  assert.deepEqual(w.cat,v.cat);assert.equal(w.life.pause,v.life.pause);
  for(let i=0;i<400&&w.life.phase!=='rest';i++)tick(w,.02);
  assert.equal(w.life.phase,'rest');assert(valid(w));
  const clip=w.diary.album.find(e=>e.id==='pawPause');assert(clip);
  assert(clip.frames.some(f=>f[8]==='heldPaw'+kind));
  if(kind==='Food'){assert.deepEqual(w.cat,bowl);assert.equal(w.meal,'empty');assert.equal(clip.frames.at(-1)[8],'pawRun')}
  if(kind==='Walk'||kind==='Toy')assert.equal(clip.frames.at(-1)[8],'pawSteps');
  assert(!tryPawPause(w,()=>0));
  move(v,105,151,'food');assert.equal(v.life.phase,'rest');
 }
 for(const [roll,response] of [[.1,'Punch'],[.42,'Lower'],[.69,'Lick'],[.93,'Watch']]){
  const v=fresh();v.cat={x:162,y:222};v.p={x:124,y:220};
  assert.equal(pawResponse(v,roll),response);
  v.nature='playful';assert.equal(pawResponse(v,.35),'Punch');
  v.nature='patient';assert.equal(pawResponse(v,.7),'Watch');
 }
 // Natural approaches from either side must leave even a kitten in reach.
 for(const age of ['kitten','young','adult'])for(const x of [95,250]){
  for(const [nature,tone,roll,end,away] of [
   ['playful','',.35,'Punch'],['','',.35,'Lower'],['','cross',.35,'Punch'],
   ['sensitive','',.59,'Lower'],['','',.7,'Lick'],['patient','',.7,'Watch'],
   ['playful','',.1,'Lower',true]
  ]){
   const v=fresh();v.previewAge=age;v.cat={x:345-x,y:220};v.p={x,y:217};
   v.life.birdIn=-1;v.nature=nature;
   startPawPause(v,'Foot',3.5);
   for(let i=0;i<200&&v.life.phase==='towardPawFoot';i++)tick(v,.02);
   assert.equal(v.life.phase,'heldPawFoot');assert.equal(v.life.right,x>v.cat.x);
   for(let i=0;i<175;i++)tick(v,.02);
   assert.equal(v.life.phase,'heldPawFoot');assert.equal(v.p.x,x);
   if(away)v.p.x=345-x;
   v.contact.tone=tone;
   const random=Math.random;
   try{Math.random=()=>roll;for(let i=0;i<15;i++)tick(v,.02)}finally{Math.random=random}
   assert.equal(v.life.phase,'heldPaw'+end,age+' '+nature+' '+tone);
  }
 }
 // A passing foot is not a target three seconds later.
 for(const stays of [false,true]){
  const v=fresh();v.cat={x:170,y:211};v.p={x:134,y:211};
  startPawPause(v,'Blank',3.5);tick(v,.02);
  for(let i=0;i<175;i++)tick(v,.02);
  assert.equal(v.life.phase,'heldPawBlank');
  if(!stays)v.p={x:60,y:211};
  const random=Math.random;
  try{
   Math.random=()=>.01;
   for(let i=0;i<13;i++)tick(v,.02);
  }finally{Math.random=random}
  assert.equal(v.life.phase,stays?'heldPawPunch':'heldPawLower');
 }
 // The approach point is part of the simulation, including without Canvas.
 for(const age of ['kitten','young','adult']){
  const v=fresh();v.previewAge=age;
  roomPhase(v.life,'toDoor');
  for(let i=0;i<200&&v.life.phase==='toDoor';i++)tick(v,.02);
  assert.equal(v.life.phase,'doorWait');
  assert(dist(v.cat,doorStand(v))<.01);
 }
 // One roll at the start of the kick. A saved hand release cannot roll again.
 for(const roll of [.099,.1]){
  const v=fresh();beginPet(v,'wrestle');stroke(v,v.touch.limit);tickPet(v,.47);
  const savedRandom=Math.random;let calls=0;
  try{
   Math.random=()=>{calls++;return roll};
   tickPet(v,.46);assert.equal(v.touch.phase,'handKick');assert(valid(v));
   const w=JSON.parse(JSON.stringify(v));tickPet(w,trapEnd-grabTime+.01);tickPet(w,.64);
   assert.equal(!!dojoOffer(w),roll<.1);assert.equal(calls,1);assert(valid(w));
  }finally{Math.random=savedRandom}
 }
 // Sofa wear belongs to the room. The parcel cushion belongs to the household.
 {
  const v=fresh();v.goods={bed:'mat'};
  assert.equal(v.house.box,'none');v.house.box='sealed';
  useObject(v,'box');useObject(v,'box');assert(floorPillow(v.house));
  Object.assign(v.house,{scuffs:true,sofaThreads:true});
  assert(tomorrow(v));assert(v.house.sofaPillow&&v.house.scuffs&&v.house.sofaThreads);
  for(const msg of [diaryLines.room.caught,diaryLines.room.clue]){
   const old=JSON.parse(JSON.stringify(v));old.house.scuffs=false;
   old.log.push('1日目　'+msg);resume(old,100);assert(old.house.scuffs);
   old.house.scuffs=false;old.residence='garden';note(old,arrivalLine('garden'));
   resume(old,101);assert(!old.house.scuffs);
  }
  const copy=JSON.parse(JSON.stringify(v));delete copy.house.sofaPillow;resume(copy,100);
  for(const h of [copy.house,frameState(pose(v),v.day).house])assert(h.sofaPillow&&h.scuffs&&h.sofaThreads);
  useObject(v,'box');useObject(v,'box');assert(!floorPillow(v.house));assert.equal(v.goods.bed,'mat');
  assert(valid(v));startStory(v,'pillow-nap');
  let slept=false;
  for(let i=0;i<300&&v.life.phase==='pillow-nap';i++){
   const prev={...v.cat};tick(v,.04);assert(dist(prev,v.cat)<11,JSON.stringify([prev,v.cat,v.life.phase,v.life.time]));assert(valid(v));
   if(asleep(v.life)){assert(dist(v.cat,pillowSeat)<.01);slept=true}
  }
  assert(slept&&v.life.phase!=='pillow-nap');
 }
 // Resume at each step, including both sides of the only point where rent or a move can change the wallet.
 {
  const copy=v=>JSON.parse(JSON.stringify(v));
  let v=fresh();
  const advance=(seconds)=>{
   for(let k=0;k<Math.round(seconds*25);k++){
    tick(v,.04);assert(valid(v),JSON.stringify([v.relocation,v.budget,v.house]));
   }
   v=copy(v);resume(v,100);assert(valid(v));
  };
  const choose=id=>assert(housingChoice(v,id),id+' in '+v.relocation.stage);
  const awaitStage=stage=>{
   for(let k=0;k<150&&v.relocation?.stage!==stage;k++)advance(.2);
   assert.equal(v.relocation?.stage,stage);
  };
  for(const nature of ['playful','patient','sensitive']){
   const cat=fresh();cat.nature=nature;beginRelocation(cat,'one','own');
   const rates=['wand','food','paste','silvervine'].map(id=>carrierChance(cat,id));
   assert(rates.every((x,i)=>!i||x>rates[i-1]));
   const eater=copy(cat);eater.hearty=true;
   for(let day=1;day<=3;day++){
    eater.day=day;note(eater,diaryLines.food.extra);assert.equal(foodInterest(eater),6+2*(day-1));
    note(eater,diaryLines.food.left);note(eater,diaryLines.food.empty);
   }
   assert.equal(foodInterest(copy(eater)),12);
   for(const id of Object.keys(carrierTools)){
    assert.equal(carrierChance(eater,id)-carrierChance(cat,id),['food','paste','snack'].includes(id)?12:0);
   }
   assert(carrierChance(eater,'paste')<carrierChance(eater,'silvervine'));
   eater.day++;assert.equal(foodInterest(eater),10);
   for(const id of Object.keys(carrierTools)){
    const test=copy(cat);relocatePhase(test.relocation,'lure');
    const rate=carrierChance(test,id);
    assert(tryCarrier(test,id,()=>(rate-.01)/100));assert(test.relocation.attempt.won);
    assert(valid(test));test.relocation.attempt.won='yes';assert(!valid(test));
    if(id==='force')continue;
    const fail=copy(cat);relocatePhase(fail.relocation,'lure');
    assert(tryCarrier(fail,id,()=>rate/100));assert(!fail.relocation.attempt.won,id);
   }
  }
  assert.equal(carrierChance({nature:'playful'},'finger'),75);
  assert.equal(carrierChance({nature:'sensitive'},'finger'),30);
  assert.equal(homeIds.length,6);
  assert(tomorrow(v,true));assert.equal(v.budget.coins,22);
  assert(tomorrow(v,true));assert.equal(v.budget.offer,3);assert.equal(v.budget.coins,28);
  const before=wallet(v).coins;
  assert(declineTransfer(v));assert(!declineTransfer(v));assert.equal(wallet(v).coins,before);
  assert(!beginRelocation(v,'loft','transfer'));assert(!v.budget.offer);
  // T179: ten days after declining on day 3 falls on a weekend.
  for(let day=4;day<=14;day++){assert(tomorrow(v,true));assert.equal(v.budget.offer,0)}
  assert(tomorrow(v,true));assert.equal(v.budget.offer,15);
  const offers=properties(v,true);assert.equal(new Set(offers).size,2);
  assert(beginRelocation(v,offers[0],'transfer'));
  const savings=wallet(v).coins;
  choose('cancel');advance(1);assert.equal(wallet(v).coins,savings);assert.equal(homeId(v),'studio');
  assert(beginRelocation(v,offers[1],'transfer'));
  advance(1.2);choose('pack');advance(1.2);choose('seal');
  awaitStage('lure');choose('force');awaitStage('ready');choose('leave');advance(1.2);assert.equal(homeId(v),'studio');
  advance(.4);assert.equal(homeId(v),offers[1]);assert.equal(wallet(v).offer,0);
  assert.equal(wallet(v).coins,savings-Math.ceil(residences[offers[1]].fee/2));
  for(const id of homeIds){
   v=fresh();v.residence=id==='garden'?'studio':'garden';
   if(v.residence==='garden')v.house.paper=2;
   v.contact.trust=.87;v.house.sofaThreads=true;v.house.sand=[{x:220,y:240}];
   v.nature='sensitive';
   for(const kind of ['water','tray','box','door'])complete(v,kind);
   Object.assign(v.house,{water:true,tray:true,scuffs:true,box:'nest',boxPlan:'nest',door:'pass',doorPlan:'pass'});
   v.diary.stamp=null;
   const jobs=copy(v.diary.jobs);
   assert(valid(v));assert(beginRelocation(v,id,'own'));
   assert(!tomorrow(v,true));assert(!beginRelocation(v,id,'own'));
   advance(1.2);choose('pack');advance(1.2);choose('seal');
   awaitStage('lure');
   assert(tryCarrier(v,'wand',()=>.99));assert(!tryCarrier(v,'food'));
   awaitStage('bait');advance(.4);assert.equal(v.relocation.attempt.won,false);
   awaitStage('miss');assert.equal(v.carrierRecords.wand.tries,1);assert.equal(v.carrierRecords.wand.entered,0);
   awaitStage('lure');assert(tryCarrier(v,'finger',()=>.2));
   awaitStage('ready');choose('leave');advance(1.32);
   assert.equal(wallet(v).coins,16);assert(!housingChoice(v,'cancel'));
   advance(.16);assert.equal(homeId(v),id);assert.equal(wallet(v).coins,16-residences[id].fee);
   assert.equal(v.carrierRecords.finger.entered,1);assert.equal(frameState(pose(v),v.day).residence,id);
   assert.equal(wallet(v).count,1);arriveHome(v);assert.equal(wallet(v).count,1);
   assert.deepEqual(v.diary.jobs,jobs);assert.equal(v.contact.trust,.87);assert(v.house.sofaPillow&&!v.house.scuffs);assert(!v.house.paper&&!v.house.sofaThreads&&!v.house.sand.length);
   advance(1.2);choose('open');
   assert.equal(v.relocation.cat.x,184);assert(!reachedHidingSpot(v));
   advance(5);assert(reachedHidingSpot(v));
   if(v.relocation.stage==='search')choose('find');
   awaitStage('shy');assert.equal(v.relocation.treats,2);
   choose('snack');assert(!housingChoice(v,'snack'));advance(1.2);choose('snack');advance(1.3);assert(!v.relocation.treats);
   if(v.relocation.stage==='shy'){choose('blanket');advance(1.3);assert(!housingChoice(v,'blanket'))}
   awaitStage('settled');choose('home');advance(1);assert.equal(v.life.phase,'new-pillow');
   assert(!v.relocation);assert.equal(v.contact.trust,.87);assert(valid(v));
   assert(tomorrow(v,true));assert.equal(v.carrierRecords.finger.tries,1);assert.equal(homeId(v),id);assert.equal(v.budget.coins,24-residences[id].fee-residences[id].rent);
   assert(beginRelocation(v,id,'tour'));moveOwner(v,roomLimit(v)-60,220);advance(3);choose('home');advance(1);assert(!v.relocation);
   assert(beginRelocation(v,id==='studio'?'garden':'studio','own'));
   const corrupt=copy(v);corrupt.relocation.to='missing';assert(!valid(corrupt));
   corrupt.relocation=copy(v.relocation);corrupt.relocation.cat.x=5000;assert(!valid(corrupt));
  }
  v=fresh();v.budget={...wallet(v),coins:0};
  assert(!beginRelocation(v,'house','own'));assert(tomorrow(v));assert.equal(v.budget.coins,6);
  assert(!valid({...v,budget:{...v.budget,coins:-1}}));
  v.kitchen=newKitchen();v.kitchen.phase='mix';assert(!beginRelocation(v,'one','own'));
  console.log('Six homes, offers, refusal, re-entry, arrival, care, no-treat settling, rent and save guards OK');
 }
 // Idle choices must follow the current room and clock, even in an old studio save.
 {
  const random=Math.random;
  try{
   for(const residence of [undefined,'studio','garden'])for(const hour of [3,8,13,22]){
    const v=fresh();v.residence=residence;v.clock=3600*hour;
    const ids=new Set();
    for(let i=0;i<60;i++){
     Math.random=()=>i/60;
     const id=idleStory(v);
     assert(storyFits(v,id));ids.add(id);
     assert(!futureHomes.includes(id)&&!id.startsWith('new-'));
    }
    assert.equal(ids.has('night-glass'),hour===3||hour===22);
    assert.equal(ids.has('sun-patch'),hour===8||hour===13);
    assert.equal(ids.has('cool-floor'),hour===13&&residence!=='garden');
    assert.equal(ids.has('shoji-poke'),residence==='garden');
    assert(!ids.has('shoji-head')&&!ids.has('tatami-bits'));
   }
   const v=fresh();v.residence='garden';v.house.invitation='wait';v.house.paper=1;
   Math.random=()=>0;assert.equal(idleStory(v),'shoji-head');
   assert(tomorrow(v));assert.equal(v.house.paper,1);
   assert.equal(v.house.invitation,'wait');assert(valid(v));
   assert(!valid({...v,residence:'studio'}));
  }finally{Math.random=random}
 }
 const meetings=Array.from({length:6},(_,i)=>litters[drawLitterIndex(()=>(i+.5)/6)]);
 assert.equal(new Set(meetings.map(m=>JSON.stringify(m))).size,6);
 for(const m of meetings)assert.equal(new Set(Object.values(m)).size,2);
 for(const [id,k] of Object.entries(kittens)){
  assert.equal(meetings.filter(m=>m[id]==='female').length,3);
  for(const m of meetings){
   assert.equal(adoptKitten('うみ',id,'male',m[id]).adoption.catSex,m[id]);
   assert(k.suggestion[m[id]]);
  }
  const v=JSON.parse(JSON.stringify(adoptKitten('うみ',id,'female',meetings[0][id])));
  assert(valid(v));assert.equal(v.coatId,k.coat);
  assert.equal(v.adoption.catSex,{lace:'female',yarn:'male',shelf:'female'}[id]);
  assert.equal(v.adoption.gender,'female');
  const legacy=JSON.parse(JSON.stringify(v));delete legacy.adoption.catSex;
  assert(valid(legacy));assert.equal(catSexLabel(legacy.adoption.catSex),'');
  const recolored={...v,coatId:'snow',adoption:{...v.adoption,chosenCoat:'snow'}};
  assert(valid(recolored));assert(!valid({...recolored,coatId:'silver'}));
  assert(!valid({...v,coatId:'snow'}));assert(tomorrow(recolored,true));
  assert(valid(recolored));assert.equal(recolored.coatId,'snow');assert.equal(recolored.adoption.id,id);assert.equal(recolored.adoption.catSex,v.adoption.catSex);
  assert(!valid({...v,residence:'missing'}));
  for(const extra of [{id:'constructor'},{gender:'invalid'},{catSex:'invalid'},{catSex:null},{stage:'invalid'}])
   assert(!valid({...v,adoption:{...v.adoption,...extra}}));
  enterRoom(v);assert(tomorrow(v));assert(valid(v));
  assert.equal(v.adoption.id,id);assert.equal(v.residence,'studio');assert.equal(v.coatId,k.coat);
 }
 // Start with the same kitten, then vary only how its days are spent.
 {
  const copy=v=>JSON.parse(JSON.stringify(v));
  function meet(roll){
   const random=Math.random;
   try{Math.random=()=>roll;return adoptKitten('もなか','lace','male','female')}
   finally{Math.random=random}
  }
  const home=meet(.5);enterRoom(home);
  const initial=copy(home.adoption.traits);
  assert.notDeepEqual(meet(.1).adoption.traits,meet(.9).adoption.traits);
  assert.deepEqual(home.adoption.experience,{company:0,play:0,touch:0});
  for(const key of ['company','play','touch']){
   assert(Number.isInteger(initial[key])&&initial[key]>=0&&initial[key]<=100);
   assert.equal(traitValue(home,key),initial[key]);
  }
  for(const [field,bad] of [['traits',null],['traits',{...initial,touch:101}],
    ['experience',{}],['experience',{...home.adoption.experience,company:'0'}]]){
   const v=copy(home);v.adoption[field]=bad;assert(!valid(v));
  }
  const old=copy(home);delete old.adoption.traits;delete old.adoption.experience;
  const original=copy(old.adoption);
  assert(valid(old));resume(old,1000);assert.deepEqual(old.adoption,original);
  assert(tomorrow(old,true));assert(valid(old));assert.equal(old.adoption.catSex,'female');
  for(const [day,kind,key] of [[1,'toy','play'],[7,'laprest','company'],[30,'hold','touch'],[31,'pet','touch']]){
   const v=copy(home);
   while(v.day<day)assert(tomorrow(v,true));
   const once=copy(v);
   assert(complete(once,kind,0));assert(tomorrow(once,true));
   assert(complete(v,kind,0));assert(!complete(v,kind,0));
   assert.equal(traitValue(v,key),initial[key]);
   const restored=copy(v);resume(restored,8e11);
   assert(tomorrow(restored,true));assert(valid(restored));
   assert(traitValue(restored,key)>initial[key]);
   if(kind==='pet'||kind==='hold')assert(traitValue(restored,'company')>initial.company);
   assert.deepEqual(restored.adoption.experience,once.adoption.experience);
   assert(tomorrow(restored,true));
   assert.deepEqual(restored.adoption.experience,once.adoption.experience);
   assert.deepEqual(restored.adoption.traits,initial);
  }
  const gentle=copy(home),rough=copy(home);
  for(let i=0;i<80;i++){
   complete(gentle,'pet',0);complete(gentle,'toy',0);
   note(rough,diaryLines.touch.punch);
   assert(tomorrow(gentle,true));assert(tomorrow(rough,true));
   assert(traitValue(gentle,'touch')>initial.touch&&traitValue(rough,'touch')<initial.touch);
  }
  for(const v of [gentle,rough]){
   assert(valid(v));assert.deepEqual(v.adoption.traits,initial);
   for(const key of Object.keys(initial))assert(traitValue(v,key)>=0&&traitValue(v,key)<=100);
  }
  const random=Math.random;
  try{
   Math.random=()=>.5;
   beginPet(gentle);beginPet(rough);
   assert(gentle.touch.limit>rough.touch.limit);
   beginPet(gentle,'more');beginPet(rough,'more');
   assert.equal(gentle.touch.limit,rough.touch.limit);
  }finally{Math.random=random}
  // One adult, different routines. The first habit is a memory, not a lock.
  const player=copy(home);
  while(player.day<30){complete(player,'toy',0);assert(tomorrow(player,true))}
  const companion=copy(player);
  for(let i=0;i<16;i++){
   complete(player,'toy',0);complete(companion,'laprest',0);
   assert(tomorrow(player,true));assert(tomorrow(companion,true));
  }
  for(const v of [player,companion]){
   assert.equal(v.adoption.habit,'play');assert.equal(v.adoption.stage,'adult');
   assert.deepEqual(v.adoption.traits,initial);assert.equal(traitValue(v,'touch'),initial.touch);
  }
  assert.equal(pickIdle(player,['rub','fetch'],.5),'fetch');
  assert.equal(pickIdle(companion,['rub','fetch'],.5),'rub');
  assert.equal(idleChoices(companion).filter(x=>x==='rub').length,2);
  companion.life.previous='rub';companion.life.cooldown=1;
  assert(!idleChoices(companion).some(x=>x==='rub'||x==='fetch'));
  assert(complete(old,'toy',0));assert(tomorrow(old,true));
  assert.deepEqual(old.adoption.traits,{company:50,play:50,touch:50});assert.equal(traitValue(old,'play'),54);
 }
 console.log('Adoption traits, daily experiences, duplicate actions, reload and long-term limits OK');
 // Growth uses game mornings, including skipped meals, never elapsed real time.
 for(const kind of ['pet','toy']){
  let v=adoptKitten('そら','shelf','male');enterRoom(v);
  const nature=v.nature;v.contact.trust=.68;
  complete(v,kind);witness(v,'stare');
  assert.equal(v.diary.album[0].stage,'kitten');
  for(let d=2;d<=35;d++){
   assert(tomorrow(v,true));assert(valid(v),'growth day '+d);
   v=JSON.parse(JSON.stringify(v));resume(v,d*86400000);
   assert.equal(v.adoption.stage,d<7?'kitten':d<30?'young':'adult');
   assert.equal(!!birthday(v),d===7||d===30);
   assert.equal(v.contact.trust,.68);assert.equal(v.nature,nature);
   assert.equal(v.diary.album[0].stage,'kitten');
   if(d===7)witness(v,'silent');
  }
  assert.equal(v.diary.album[1].stage,'young');
  assert.equal(v.log.filter(t=>t.includes('になった。')).length,2);
  assert.equal(v.adoption.habit,kind==='toy'?'play':'company');
  assert.equal(idleChoices(v).filter(x=>x===(kind==='toy'?'fetch':'rub')).length,2);
  for(const bad of [{stage:'young'},{habit:'invalid'},{youngDay:90},{youngDay:-1}]){
   assert(!valid({...v,adoption:{...v.adoption,...bad}}));
  }
  v.adoption={id:'shelf',gender:'male',stage:'kitten'}; // pre-growth save on day 35
  assert(valid(v));resume(v,9e11);assert.equal(v.adoption.stage,'kitten');
  for(let d=36;d<=43;d++){
   assert(tomorrow(v,true));assert(valid(v));assert.equal(v.adoption.stage,d<43?'young':'adult');
  }
 }
 {
  const v=adoptKitten('あん','lace','');enterRoom(v);v.p={...fixtures.seat};
  v.cat={x:v.p.x+59,y:v.p.y-3};roomPhase(v.life,'lapHop');v.life.retryLap=true;
  for(let i=0;i<50;i++)tick(v,.02);
  assert.deepEqual(v.cat,{x:v.p.x+59,y:v.p.y-3});assert(valid(v));
  const restored=JSON.parse(JSON.stringify(v));
  for(let i=0;i<50;i++)tick(restored,.02);
  assert.equal(restored.life.phase,'onLap');assert(!restored.life.retryLap);assert(valid(restored));
 }
 console.log('Growth, history, habits, older saves, lap retry and real-time absence OK');
 // IDs are data only. Older homes and records had no coat ID.
 {
  const legacy=fresh();delete legacy.coatId;
  assert(valid(legacy));assert.equal(coatFor(legacy.coatId),baseCoat);
  for(const invalid of ['constructor','__proto__','unknown',{},null]){
   assert(!valid({...legacy,coatId:invalid}));
  }
  for(const id of Object.keys(catCoats)){
   const v=fresh();v.coatId=id;v.meal='done';v.outcome='stayed';
   witness(v,'silent');
   assert.equal(v.diary.album[0].coatId,id);
   assert(tomorrow(v));assert.equal(v.coatId,id);
   const restored=JSON.parse(JSON.stringify(v));assert(valid(restored));
   restored.diary.album[0].coatId='__proto__';assert(!valid(restored));
   delete restored.diary.album[0].coatId;assert(valid(restored));
  }
 }
 function run(s,n){for(let i=0;i<Math.round(n*50);i++)tick(s,.02);assert(valid(s));return s}
 function feed(s){
  move(s,side.x,side.y,'food');run(s,4.8);assert.equal(s.scene,'food');assert(!s.flow);
  assert(serve(s));assert(!serve(s));run(s,.6);
 }
 for(let k of outcomes){
  let s=fresh();feed(s);assert.equal(s.meal,'eat');
  if(k!=='stayed'){
   move(s,desk.x,desk.y);run(s,1.5);assert.equal(s.meal,'watch');
   if(k!=='early'){
    run(s,4);assert.equal(s.meal,'call');
    s=JSON.parse(JSON.stringify(s));s.saved=1000;resume(s,3601000);
    assert.equal(s.meal,'call');assert.equal(s.outcome,'');assert.equal(s.deferred,0);
   }
   if(k!=='selfReturn')move(s,side.x,side.y)
  }
  run(s,29);assert.equal(s.outcome,k);assert.equal(s.meal,'done');assert.equal(s.deferred,0);
  assert.equal(s.log.filter(x=>x.endsWith('器にご飯を出した。')).length,1);
  assert(tomorrow(s));assert(!tomorrow(s));let d=fresh(s.name,k);
  function compare(){
   for(const p of ['prior','near','cat','cue','meal','remaining','visiting','look','p','called'])assert.deepEqual(s[p],d[p]);
   assert.deepEqual(s.log.filter(x=>x.startsWith('2日目')),d.log)
  }
  for(let i=0;i<60;i++){run(s,.1);run(d,.1);compare()}
  feed(s);feed(d);compare();
  for(let a of [s,d]){move(a,desk.x,desk.y);run(a,5.6)}
  compare();assert.equal(s.meal,k==='early'?'watch':'call');
  console.log('day 1 + day 2 / direct',k,'OK')
 }
 for(const range of ['near','either','far'])for(const gaze of ['either','avert','look']){
  let s=fresh('もなか','',range,gaze);feed(s);
  for(let close of [true,false])for(let look of [false,true]){
   s.look=look;s.p={...(close?side:desk)};run(s,.2);
   let ok=(range==='either'||close===(range==='near'))&&(gaze==='either'||look===(gaze==='look'));
   assert.equal(s.meal==='eat',ok,JSON.stringify({range,gaze,look,close}));assert(!s.called)
  }
 }
 // A full sweep, including pointer capture outside the strip, leaves every tip on-screen.
 for(let x=-100;x<=460;x+=5)for(let y=250;y<=400;y+=3){
  const tip=tipFor(x,y),h=gripFor(tip);
  assert(Math.abs(dist(h,tip)-wand.length)<1e-8);
  assert(tip.x>=34&&tip.x<=326&&tip.y>=155&&tip.y<=232);
  assert(Math.abs(h.x-clamp(x,75,285))<1e-8&&Math.abs(h.y-clamp(y,266,333))<1e-8);
  if(y>=252)assert(dist({x,y},tip)>85);
 }
 const legacy={x:76,y:286,start:0,phase:'wait',timer:0,target:76,result:''};
 let loaded=fresh();loaded.scene='toy';loaded.toy=legacy;assert(valid(loaded));
 resume(loaded,111);assert.equal(loaded.toy.wand,1);const tip={...loaded.toy};
 resume(loaded,222);assert.deepEqual(tip,loaded.toy);
 for(const k of outcomes){
  const day=fresh('もなか',k);
  run(day,1.25);
  assert.equal(morningPose(day),{early:'',called:'approach',stayed:'gaze',selfReturn:'glance'}[k]);
  run(day,1.8);
  assert.equal(morningPose(day),{early:'',called:'greet',stayed:'gaze',selfReturn:''}[k]);
  run(day,4);
  assert.equal(morningPose(day),k==='stayed'?'gaze':'');
  feed(day);move(day,desk.x,desk.y);
  for(let t=0;t<520&&day.meal!=='follow';t++)run(day,.02);
  assert.equal(day.meal,'follow');const expected=k==='early'?7:3;
  assert(day.wait>=expected&&day.wait<expected+.03);
 }
 console.log('Grip geometry, legacy save, morning cues and 3/7 second timings OK');
 for(const k of ['catch','miss','pass']){
  let s=fresh();s.scene='toy';s.sleepy=k==='pass';moveGrip(s,145,303);run(s,2);
  if(k==='miss')moveGrip(s,250,310);run(s,1);assert.equal(s.toy.result,k);
  s.toy=toy();moveGrip(s,151,292);run(s,2);if(k==='miss')moveGrip(s,268,290);run(s,1);
  assert(s.played);assert.equal(s.log.length,1)
 }
 // A 36 px grip sweep sends the tip farther than 46 px and must miss.
 for(const dx of [32,36]){
  const w=fresh();w.scene='toy';moveGrip(w,180,300);run(w,2);moveGrip(w,180+dx,300);
  run(w,1);assert.equal(w.toy.result,dx===32?'catch':'miss')
 }
 function untilPhase(w,m){
  for(let i=0;i<800&&w.toy.phase!==m;i++)run(w,.02);
  assert.equal(w.toy.phase,m);return w.toy;
 }
 for(const mode of ['watch','gentle','tug','three','misses','sleep']){
  const w=fresh();w.scene='toy';w.sleepy=mode==='sleep';moveGrip(w,245,300);
  const a=w.toy;
  if(mode==='sleep')untilPhase(w,'sleep');
  else if(mode==='misses'){
   for(let i=0;i<5;i++){
    untilPhase(w,'jump');moveGrip(w,i%2?245:93,300);untilPhase(w,'miss');
   }
   untilPhase(w,'walk');assert.equal(a.catches,0);
  }else{
   untilPhase(w,'hold');assert.equal(a.catches,1);
   if(mode==='gentle')moveGrip(w,231,300);
   if(['tug','three'].includes(mode))moveGrip(w,96,300);
   untilPhase(w,'kick');assert(dist(a.pin,heldTip(a))<=10.0001);
   const copy=JSON.parse(JSON.stringify(w));resume(copy,120000);
   assert.deepEqual(copy.toy,w.toy);
   if(['tug','three'].includes(mode)){
    untilPhase(w,'slip');untilPhase(w,'hold');assert.equal(a.catches,2);
    if(mode==='three'){
     moveGrip(w,258,314);untilPhase(w,'slip');untilPhase(w,'hold');assert.equal(a.catches,3);
    }
   }
   const phase=mode==='three'?'walk':'groom';
   untilPhase(w,phase);
   moveGrip(w,180,333);run(w,1);assert.equal(a.phase,phase);
   assert.equal(w.log.filter(l=>l.includes('両手で')).length,1);
  }
  run(w,5);assert.equal(w.scene,'room');assert.equal(w.toy.phase,'wait');
  assert(w.played);console.log('continuous toy',mode,'OK')
 }
 for(const result of ['catch','miss','pass']){
  const w=fresh();w.scene='toy';
  w.toy={wand:1,x:99,y:185,phase:'end',target:95,land:190,result,timer:30,start:100};
  assert(valid(w));resume(w,1111);
  assert.equal(w.toy.phase,{catch:'hold',miss:'miss',pass:'sleep'}[result]);
  run(w,21);assert.equal(w.scene,'room');
 }
 for(const mood of petCases){
  const w=fresh();beginPet(w,mood);
  run(w,5);assert.equal(w.touch.phase,'idle');
  stroke(w,88);run(w,1);assert.equal(w.touch.phase,'ask');
  stroke(w,55);run(w,.1);
  if(mood==='sudden')assert.equal(w.touch.phase,'bite');
  else assert.equal(w.touch.phase,'stroke');
  if(mood==='more'){
   for(let j=0;j<70;j++){stroke(w,136);run(w,.1)}
   run(w,1);assert.equal(w.touch.phase,'ask');
   run(w,5);assert.equal(w.touch.phase,'idle');
  }else{
   for(let j=0;j<6;j++)stroke(w,101);
   assert.equal(w.touch.phase,mood==='nip'?'nip':'bite');
   if(mood==='wrestle'){
    run(w,.49);assert.equal(w.touch.phase,'grab');run(w,.5);
    assert.equal(w.touch.phase,'handKick');
    const before=JSON.stringify(w.touch);w.saved=100;resume(w,1200100);assert.equal(JSON.stringify(w.touch),before);
   }
   const invited=w.touch.challenge===true;
   run(w,4);
   if(invited){
    assert.equal(w.touch.phase,'kickDuel');assert(!stroke(w,50));passDuel(w);
   }
   assert.equal(w.touch.phase,'idle');assert(stroke(w,50));
  }
  const nature=w.nature;w.scene='room';assert(tomorrow(w));assert.equal(w.nature,nature);
 }
 // Patting the lower back has its own limit. Even a wrestler stops after the bite.
 {
  const waist={x:247,y:207},pat=v=>patWaist(v,waist);
  const restore=v=>{
   const w=JSON.parse(JSON.stringify(v));assert(valid(w));resume(w,12345);
   assert.deepEqual(w.touch,v.touch);return w;
  };
  for(const nature of ['patient','sensitive','playful']){
   let v=fresh();v.nature=nature;beginPet(v,'wrestle');
   assert(!patWaist(v,{x:148,y:207}));
   let count=0;
   do{
    assert(pat(v));count++;assert(valid(v));assert(!isPurring(v));
    if(v.touch.phase==='patBite')break;
    assert.equal(v.touch.phase,'pat');assert.equal(v.touch.pats,count);
    run(v,.18);
    if(count===3)v=restore(v);
   }while(count<10);
   assert(count>=5);assert.equal(v.touch.phase,'patBite');
   assert(!('pats' in v.touch));assert(petLocked(v.touch));assert(!pat(v));assert(!stroke(v,80));
   v=restore(v);run(v,2);
   assert.equal(v.touch.phase,'idle');assert.equal(v.touch.mood,'wrestle');assert(!('biteBow' in v.touch));
  }
  const v=fresh();beginPet(v,'quiet');
  const high={x:247,y:165};
  assert(!patWaist(v,high));assert(pat(v));run(v,.4);
  assert(patWaist(v,high));run(v,2.2);
  const bow=patBow(v.touch);assert(bow>0&&bow<1);
  assert(pat(v));assert(Math.abs(patBow(v.touch)-bow)<1e-9);
  run(v,2.94);assert(!patWaist(v,high));assert(pat(v));
  assert.equal(v.touch.pats,4);assert.equal(v.touch.patTime,0);assert(valid(v));
  beginPet(v,'quiet');
  assert(pat(v));run(v,3.5);assert.equal(v.touch.phase,'idle');assert(!('pats' in v.touch));
  assert(pat(v));assert.equal(v.touch.pats,1);
  assert(stroke(v,54));assert.equal(v.touch.phase,'stroke');assert(!('pats' in v.touch));assert(valid(v));
  beginPet(v,'quiet');assert(pat(v));run(v,.18);assert(pat(v));
  assert(backStroke(v,{},waist,{x:183,y:205}));assert(!('pats' in v.touch));
  run(v,1.5);assert.equal(v.touch.bristle,1);assert(!pat(v));
  beginPet(v,'quiet');assert(offerFinger(v));assert(!pat(v));
  beginPet(v,'quiet');assert(startScent(v));assert(!pat(v));
  const nap=fresh();nap.life.phase='bowlSleep';assert(enterNap(nap));assert(!pat(nap));
  console.log('Waist pats: pause, saved limit, bite, strokes and competing interactions OK');
 }
 // Hold the draw constant across trust levels. Even at full trust, both
 // a quiet acceptance and a refusal remain possible.
 for(const nature of ['patient','sensitive','playful']){
  const v=fresh();v.nature=nature;
  const count=trust=>{
   v.contact.trust=trust;
   const tones=Array.from({length:1000},(_,i)=>feeling(v,(i+.5)/1000));
   assert(tones.includes('cross')&&tones.includes('quiet'));
   return tones.filter(x=>x==='open').length;
  };
  assert(count(1)>count(.2));
 }
 const q=fresh();beginPet(q,'quiet');stroke(q,180);assert(!isPurring(q));run(q,1);
 assert.equal(q.touch.phase,'ask');const initial=q.contact.trust;
 stroke(q,100);assert(q.contact.trust>initial);const learned=q.contact.trust;
 run(q,1);stroke(q,100);assert.equal(q.contact.trust,learned);
 q.scene='room';assert(tomorrow(q));assert.equal(q.contact.trust,learned);assert(!q.contact.tone);
 const shy=fresh();tapCat(shy,.96);run(shy,1);beginPet(shy);
 stroke(shy,70);assert.equal(shy.touch.phase,'refuse');assert(!isPurring(shy));
 run(shy,1.6);assert.equal(shy.touch.phase,'idle');
 beginPet(shy);assert.equal(shy.contact.tone,'cross');stroke(shy,90);stroke(shy,86);
 assert.equal(shy.touch.phase,'nip');assert(!isPurring(shy));
 const willing=fresh();beginPet(willing);Object.assign(willing.contact,{tone:'open',onset:130,until:3});
 stroke(willing,72);assert(!isPurring(willing));stroke(willing,70);assert(isPurring(willing));
 for(const bristle of [1,2,3,4]){
  Object.assign(willing.touch,{bristle,settle:5});assert(!isPurring(willing));
 }
 delete willing.touch.bristle;delete willing.touch.settle;assert(isPurring(willing));
 willing.contact.until=.21;run(willing,.3);assert(!isPurring(willing));
 const badContact=fresh();badContact.contact.trust=1.5;assert(!valid(badContact));
 console.log('Quiet, refusal, delayed purr, trust and overnight transfer OK');
 const pet=fresh('そら');beginPet(pet,'quiet');
 stroke(pet,120);run(pet,1);assert.equal(pet.touch.phase,'ask');
 const mood=pet.touch.mood;assert(offerFinger(pet));assert(!offerFinger(pet));
 run(pet,1.4);assert(!pet.log.some(t=>t.includes('鼻が')));
 assert(!stroke(pet,722));assert.equal(pet.touch.travel,120);
 const saved=JSON.parse(JSON.stringify(pet));resume(saved,150000);
 assert.equal(saved.finger,pet.finger);run(saved,2.4);
 assert.equal(saved.touch.mood,mood);assert(saved.log.some(t=>t.includes('鼻が')));
 stroke(saved,240);run(saved,1.1);assert.equal(saved.touch.phase,'content');
 assert(!stroke(saved,300));assert(!offerFinger(saved));run(saved,9);
 assert.equal(saved.touch.phase,'content');assert(!isPurring(saved));
 const delayed=fresh();delayed.meal='eat';delayed.remaining=11;
 const where={...delayed.cat};roomPhase(delayed.life,'afterPetWash');run(delayed,3.5);
 assert.deepEqual(delayed.cat,where);assert.equal(delayed.remaining,11);
 run(delayed,.21);assert.equal(delayed.life.phase,'rest');
 console.log('Finger preserves petting, delayed completion, unfinished meal and save restoration OK');
 const pre=fresh();delete pre.contact;delete pre.touch;delete pre.nature;pre.scene='pet';pre.pet=-1;
 assert(valid(pre));resume(pre,100);assert(valid(pre));assert.equal(pre.touch.phase,'idle');assert.equal(pre.contact.trust,.2);
 console.log('Pet preferences, requests, bites, hand kicks, interruption and legacy save OK');
 // From the opening with no input, the offer passes without a modal or a failed task.
 const home=firstMorning(),seen=new Set();let offered;
 home.life.birdIn=2.6; // exercise an early bird here; normal play varies
 for(let j=0;j<1350;j++){
  run(home,.04);seen.add(home.life.phase);
  if(home.life.phase==='offer'&&!offered)offered=JSON.stringify(home);
  assert.equal(home.scene,'room');assert.equal(home.meal,'empty');
 }
 for(const phase of ['chatter','carry','offer','swat','pounce','wash'])assert(seen.has(phase),phase);
 assert.deepEqual(home.p,desk);assert.equal(home.outcome,'');
 assert(home.log.some(line=>line.includes('飛びついた')));
 const restored=JSON.parse(offered);restored.saved=100;resume(restored,3600100);
 assert.equal(restored.life.time,JSON.parse(offered).life.time);run(restored,1);assert.equal(restored.life.phase,'offer');
 const stick=floorWand(restored);
 assert(hitsWand(restored,stick.tip));
 assert(hitsWand(restored,{x:stick.tip.x+stick.dx,y:stick.tip.y+stick.dy}));
 assert(!hitsWand(restored,{x:restored.cat.x,y:restored.cat.y-16}));
 // A visitor or a meal does not make a resting toy disappear. Neither
 // can be interrupted by tapping the toy, and carrying never draws a copy.
 for(const state of [{meal:'eat'},{visit:{kind:'guest'}}]){
  const busy={...restored,...state,life:{...restored.life,phase:'rest'}};
  assert(wandOnFloor(busy));assert.deepEqual(floorWand(busy).tip,stick.tip);
  assert(!hitsWand(busy,stick.tip));
  busy.life.phase='carry';assert(!wandOnFloor(busy));
 }
 move(restored,side.x,side.y,'food');run(restored,5);assert.equal(restored.scene,'food');
 assert.equal(restored.life.phase,'rest');assert(serve(restored));run(restored,17);
 assert.equal(restored.outcome,'stayed');
 const fed=fresh();feed(fed);run(fed,14);
 for(let j=0;j<250&&fed.life.phase!=='offer';j++)run(fed,.04);
 assert.equal(fed.life.phase,'offer');takeWand(fed);
 assert.equal(fed.life.phase,'rest');assert.equal(fed.life.cooldown,38);
 for(const x of [26,179,180,335])for(const y of [132,298]){
  const room=fresh();room.p={x,y};room.life.phase='carry';
  run(room,3);assert.equal(room.life.phase,'offer');assert(hitsWand(room,room.life.wand));
  move(room,room.cat.x,room.cat.y,'pet');run(room,1);assert.equal(room.scene,'pet');
 }
 const oldHome=fresh();delete oldHome.life;assert(valid(oldHome));resume(oldHome,123);
 assert.equal(oldHome.life.phase,'rest');oldHome.life.phase='broken';assert(!valid(oldHome));
 // Early, late and no visit must all coexist with ordinary invitations.
 // Keep unrelated idle activities repeatable. Seed 115 includes a scratch and nap.
 for(const seed of [1,115])for(const wait of [-1,38]){
  const random=Math.random;
  let state=seed;
  try{
   Math.random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
   let lifeTest=firstMorning();lifeTest.life.birdIn=wait;
   // Preserve the seeded legacy idle sequence, including its visit to the cushion parcel.
   lifeTest.house.box='sealed';
   // Scratching followed by a nap can delay the offer past 33 seconds.
   // The invitation still has to precede the 38-second bird visit.
   const delivered=()=>lifeTest.log.some(x=>x.includes('足元に置いた'));
   run(lifeTest,33);
   for(let i=0;i<40&&!delivered();i++)run(lifeTest,.1);
   assert(delivered());
   assert(!lifeTest.log.some(x=>x.includes('窓の鳥')));
   const savedDelay=lifeTest.life.birdIn;
   lifeTest=reopen(lifeTest);assert.equal(lifeTest.life.birdIn,savedDelay);
   // The timer can expire during another action. The bird waits for rest,
   // and the journal entry is written only after the walk to the window.
   const visited=()=>lifeTest.log.some(x=>x.includes('窓の鳥'));
   run(lifeTest,49);
   if(wait>0){
    assert(lifeTest.life.birdIn===0||lifeTest.life.previous==='notice'||visited());
    for(let i=0;i<30&&!visited();i++)run(lifeTest,1);
   }else assert.equal(lifeTest.life.birdIn,-1);
   assert.equal(visited(),wait>0);
  }finally{Math.random=random}
 }
 const distracted=fresh();distracted.life.birdIn=7;feed(distracted);
 const birdBefore=distracted.life.birdIn;run(distracted,3);
 assert.equal(distracted.life.birdIn,birdBefore);
 const oldBird=fresh();delete oldBird.life.birdIn;oldBird.life.previous='notice';
 assert(valid(oldBird));resume(oldBird,123);assert(oldBird.life.birdIn>=95);
 oldBird.life.birdIn=-2;assert(!valid(oldBird));
 console.log('Variable bird visits, silent days and saved timings OK');
 console.log('No-input morning, solo play, offers, interruptions, resume and old homes OK');
 // Round-trip the entire state at both sides of every fade, including a
 // long absence. One bowl of food, one new day, no invisible morning cues.
 function reopen(v){
  const copy=JSON.parse(JSON.stringify(v));copy.saved=100;
  assert(valid(copy));resume(copy,3600100);assert.deepEqual(copy.flow,v.flow);return copy;
 }
 for(const x of [29,192,328]){
  let room=fresh();room.p={x,y:238};room.cat={x:x>180?x-40:x+40,y:232};
  tapCat(room,0);run(room,.48);assert.equal(room.life.phase,'stand');
  room=reopen(room);assert.equal(Math.abs(room.cat.x-x),32);
  run(room,2.2);tapCat(room,.68);run(room,.42);assert.equal(room.life.phase,'hop');
  run(room,.5);tapCat(room,.94);run(room,1.22);assert.equal(room.life.phase,'lookBack');
  run(room,2);assert.equal(room.scene,'room');assert.equal(room.life.phase,'rest');
 }
 for(const x of [26,187,335]){
  for(const [roll,phase] of [[.22,'softStroke'],[.41,'headRub'],[.61,'roomNip']]){
   const v=fresh();v.p={x,y:251};tapCat(v,roll);
   for(let i=0;i<180&&v.life.phase!==phase;i++)run(v,.02);
   assert.equal(v.life.phase,phase);assert.equal(v.life.right,x>76);
   const a=reopen(v);run(a,.46);assert(!isPurring(a));assert.equal(a.scene,'room');
   assert(a.log.some(line=>line.includes(touchNotes[phase])));
   run(a,1.9);assert.equal(a.life.phase,'rest');
  }
 }
 for(const end of ['ankle','protest']){
  let b=fresh();b.birdEnding=end;b.life.phase='notice';b.life.previous='notice';b.life.round=1;
  for(const phase of ['window','chatter','watchSky','droop','seekOwner',end,'returnBowl']){
   for(let i=0;i<240&&b.life.phase!==phase;i++)run(b,.02);
   assert.equal(b.life.phase,phase);b=reopen(b);
   if(phase==='watchSky'){run(b,2);assert.equal(b.life.phase,phase)}
   if(phase===end){assert(dist(b.cat,b.p)<42);run(b,.65);assert(b.log.some(x=>x.includes(end==='ankle'?'足をかじ':'長々と鳴')))}
  }
  assert.equal(b.outcome,'');assert(!valid({...b,birdEnding:'bad'}));
 }
 console.log('Top-down touch and both bird departures, including resume OK');
 const eatingCat=fresh();feed(eatingCat);const left=eatingCat.remaining;
 tapCat(eatingCat);run(eatingCat,.8);assert.equal(eatingCat.life.phase,'peek');
 assert.equal(eatingCat.remaining,left);run(eatingCat,.5);assert(eatingCat.remaining<left);
 console.log('Room tap: knee on both sides, hop, retreat and interrupted meal OK');
 for(const prior of outcomes){
  let night=fresh();night.meal='done';night.remaining=0;night.outcome=prior;
  assert(beginFlow(night,'dusk'));assert(!beginFlow(night,'dusk'));
  run(night,2.1);night=reopen(night);assert.equal(night.day,1);
  run(night,1);assert.equal(night.flow.kind,'dusk');night=reopen(night);
  run(night,2);assert.equal(night.day,1);run(night,.16);assert.equal(night.day,2);assert.equal(night.flow.kind,'dawn');
  run(night,3.6);night=reopen(night);assert.equal(night.age,0);
  assert(!night.visiting);assert(!night.log.some(line=>line.startsWith('2日目')));
  run(night,.55);assert(!night.flow);run(night,1.2);
  assert.equal(morningPose(night),{early:'',called:'approach',stayed:'gaze',selfReturn:'glance'}[prior]);
 }
 let meal=fresh();meal.p={...side};move(meal,side.x,side.y,'food');
 run(meal,.82);meal=reopen(meal);assert.equal(meal.scene,'room');
 run(meal,.84);meal=reopen(meal);assert.equal(meal.scene,'food');
 run(meal,.84);assert(!meal.flow);beginFlow(meal,'pour');
 run(meal,2.94);meal=reopen(meal);assert.equal(meal.meal,'empty');
 run(meal,.54);meal=reopen(meal);assert.equal(meal.meal,'return');
 run(meal,.62);assert.equal(meal.remaining,13);run(meal,2);
 assert.equal(meal.log.filter(x=>x.includes('ご飯を出した')).length,1);assert.equal(meal.meal,'eat');
 for(const t of [5.94,6.08]){
  const lateDusk=fresh();lateDusk.flow={kind:'dusk',t};
  assert(valid(lateDusk));
  const nextMorning=run(reopen(lateDusk),.02);
  assert.equal(nextMorning.day,2);assert.equal(nextMorning.flow.kind,'dawn');
 }
 for(const bad of [{kind:'pour',t:1},{kind:'bad',t:0},{kind:'dawn',t:-1},{kind:'dusk',t:66}]){
  assert(!valid({...fresh(),flow:bad}));
 }
 console.log('Fade cuts, resumed meals, one day change and all four visible morning gestures OK');
 // Daily time never advances the input timeouts. These are real seconds.
 {
  const a=fresh(),initial=a.clock;
  advanceWallTime(a,120);assert.equal(a.clock-initial,3600);
  const plan=mealPlan(a);
  assert(plan.next>=a.clock+480&&plan.next<=a.clock+900);
  resetHunger(a);assert(plan.next>=a.clock+14400&&plan.next<=a.clock+21600);
  for(const nature of ['sensitive','patient','playful']){
   const home=fresh();home.nature=nature;home.age=10;home.life.birdIn=-1;
   const p=mealPlan(home);p.next=home.clock;
   tickPace(home);assert.equal(home.life.phase,'dish-ask');
   assert.equal(home.life.i2Quiet,nature!=='playful');
   assert.equal(!!home.life.i2Shy,nature==='sensitive');
   assert(valid(JSON.parse(JSON.stringify(home))));
   restCat(home,5);p.tries=2;p.next=home.clock;tickPace(home);
   assert.equal(home.holding>0,nature==='playful');
  }
  const saved=fresh();saved.meal='done';saved.outcome='stayed';saved.remaining=0;
  saved.house.memory='called';saved.house.extraFood=1;saved.age=60;
  mealPlan(saved).next=saved.clock;tickPace(saved);
  assert.equal(saved.meal,'return');assert.equal(saved.house.extraFood,0);assert(valid(saved));
  saved.p={...side};run(saved,14);
  assert.equal(saved.meal,'done');assert(tomorrow(saved));assert.equal(saved.prior,'called');
  const v=fresh();v.age=70;mealPlan(v).next=v.clock+1000;tickPace(v);
  assert.equal(dojoOffer(v),'rollBall');assert(enterMatch(v)&&v.match.ball);
  trackGames(v);assert(!experiencedGames(v).length);
  assert(v.match.receive);v.match=newBall();matchPhase(v.match,'serveBall');trackGames(v);assert(!experiencedGames(v).length);
  throwBall(v.match,'roll');trackGames(v);assert.deepEqual(experiencedGames(v),['ball']);
  exitMatch(v);trackGames(v);assert.equal(v.playHint,'猫と下僕とラリーと');
  v.catTime+=5;trackGames(v);assert(!v.playHint);assert(valid(v));
  assert(!valid({...v,house:{...v.house,pace:{}}}));
  assert(!valid({...v,diary:{...v.diary,games:['mole','mole']}}));
  assert(!valid({...v,diary:{...v.diary,photos:[{day:1}]}}));
 }
 console.log('Wall clock, hunger by temperament, repeat serving, morning memory and first game unlock OK');
 const v=fresh();let b=v.clock;v.lead=20;v.saved=1000;resume(v,11000);assert.equal(v.clock,b);
 resume(v,11000);resume(v,5);assert.equal(v.clock,b);
 for(let o of [{schema:0},{cat:null},{meal:'bad'},{log:['x'.repeat(300)]},{remaining:-1},{name:' '},{day:3}])assert(!valid({...v,...o}));
 console.log('9 preferences, 3 toy outcomes, save guards and clock OK')
}.toString()+')()',{assert,console});
