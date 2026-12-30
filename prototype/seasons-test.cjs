// The same snapshot is embedded by build.py. No wall clock or network dependency.
const fs=require('node:fs'),assert=require('node:assert/strict');
const files=['diary','company','watch','calendar','social','offer','fan-mail','privacy','nyasa','fire','clinic','finance','work','sales-data','living','cat-appearance','jigsaw','claws','match','housing','branch','goods','room-stories','quiz','guests','moments','daily','model','kitchen','holiday-play','seasons'];
const source=files.map(f=>fs.readFileSync(__dirname+'/src/'+f+'.js','utf8')).join('\n');
new Function('assert','jpHolidays',source+'\n('+function verify(){
 const copy=v=>JSON.parse(JSON.stringify(v));
 function morning(iso){
  const v=adoptKitten('もなか','yarn','male','female');
  enterRoom(v);assert(chooseStart(v,iso));assert(tomorrow(v,true));v.prior='stayed';
  assert(valid(copy(v)));return v;
 }
 const step=(v,n)=>{for(let i=0;i<n*25;i++)seasonTick(v,.04);assert(valid(copy(v)),gameDate(v)+' '+v.house.season?.scene)};
 const remembered=(v,id)=>v.diary.album.some(e=>e.id===id);
 for(const [iso,kind] of [['2026-10-31','heater'],['2027-03-31',''],['2026-05-31','fan'],['2026-09-30','']]){
  const v=morning(iso);
  assert.equal(seasonalAppliance(v),kind);
  assert.equal(seasonalState(v).power,'off');
  if(kind==='')assert(!seasonTap(v,39,217));
  if(iso==='2027-03-31')assert.equal(v.house.season.scene,'absent');
 }
 const v=morning('2026-12-11'),a=v.house.season;
 assert.equal(a.scene,'bed');
 for(let i=0;i<32;i++)tick(v,.04);
 assert.equal(morningPose(v),'gaze');assert(v.log.some(x=>x.includes(diaryLines.food.gaze)));
 for(let i=0;i<14;i++)tick(v,.04);
 step(v,5);assert.equal(a.scene,'ask');
 step(v,1);const x=v.cat.x;step(v,2);assert.notEqual(v.cat.x,x);
 // Passing on the invitation must also make room for another holiday morning.
 const skipped=copy(v);step(skipped,16);
 assert.equal(skipped.house.season.scene,'');assert(!remembered(skipped,'wakeHeat'));
 assert(tomorrow(skipped,true));assert.notEqual(skipped.house.season.wakePlan,'ask');
 skipped.prior='';step(skipped,50);assert.notEqual(skipped.house.season.scene,'ask');
 assert.equal(a.power,'off');assert(!seasonTap(v,355,214));assert(seasonTap(v,39,217));
 step(v,5);assert.equal(a.scene,'warm');assert(remembered(v,'wakeHeat'));
 assert(!remembered(v,'heaterTop'));
 const nap=copy(v);step(nap,19);assert.equal(nap.house.season.scene,'warm');
 step(nap,18);assert.equal(nap.house.season.scene,'');
 for(const [roll,stay] of [[.59,false],[.69,true]]){
  const warm=morning('2026-12-11');warm.prior='';
  assert(switchSeason(warm,roll));step(warm,15);
  assert.equal(warm.house.season.scene==='warm',stay);
 }
 const next=copy(v);assert(tomorrow(next,true));assert.notEqual(next.house.season.plan,'ask');
 next.prior='';seasonMorning(next,'piece');step(next,7);
 assert(seasonTap(next,140,262));assert.equal(next.scene,'jigsaw');assert(valid(copy(next)));
 assert(seasonTap(v,39,217));assert.equal(a.power,'off');
 assert(switchSeason(v,0));step(v,5.8);assert.equal(a.scene,'warm');
 step(v,2.2);assert.equal(a.scene,'top');assert(remembered(v,'heaterTop'));
 assert(!seasonTap(v,v.cat.x,v.cat.y));assert.equal(a.power,'on');
 const loaf=copy(v);step(loaf,8);assert.equal(loaf.house.season.scene,'top');
 step(loaf,12);assert.equal(loaf.house.season.scene,'');
 const shot=seasonalShot(v);assert(seasonSnapshotValid(shot));assert.equal(seasonReplay(shot).seasonFilm.scene,'top');
 assert(seasonTap(v,39,217));step(v,1);assert.equal(a.scene,'');assert.equal(a.power,'off');
 v.house.box='cushion';assert(!seasonTap(v,39,217));assert(seasonTap(v,117,200));
 const f=morning('2026-07-10');
 assert(seasonTap(f,39,189));step(f,7);assert.equal(f.house.season.power,'off');assert(remembered(f,'fanOff'));
 for(const [roll,power] of [[.5,'high'],[.7,'fixed'],[.8,'timer']]){
  assert(switchSeason(f,roll));step(f,7);assert.equal(f.house.season.power,power);
  if(power==='timer')step(f,13);else assert(switchSeason(f));
  assert.equal(f.house.season.power,'off');
 }
 // Heater on during a meal: no interruption, no second tap needed,
 // and no guaranteed return. A pause or a reload must not reroll it.
 for(const [roll,result] of [[.08,'top'],[.45,'warm'],[.92,'']]){
  const d=morning('2026-12-11');d.prior='';d.meal='eat';d.cat={...bowl};d.p={...bowl};
  assert(switchSeason(d,.4));step(d,2);
  assert.equal(d.house.season.scene,'');assert.deepEqual(d.cat,bowl);
  d.remaining=.02;
  const old=Math.random;
  try{Math.random=()=>roll;tick(d,.04)}finally{Math.random=old}
  assert.equal(d.meal,'done');assert.equal(d.house.season.plan,result);
  const restored=copy(d);step(restored,8);
  assert.equal(restored.house.season.scene,result);
  assert(switchSeason(d));step(d,8);assert.equal(d.house.season.power,'off');assert.equal(d.house.season.scene,'');
 }
 const busy=morning('2026-12-11');busy.prior='';roomPhase(busy.life,'dish-ask');
 assert(switchSeason(busy,.4));step(busy,1);assert.equal(busy.life.phase,'dish-ask');
 restCat(busy,3);step(busy,6);assert.equal(busy.house.season.scene,'warm');
 const idle=morning('2026-12-11');idle.prior='';step(idle,23);
 assert.equal(idle.house.season.scene,'');assert.equal(idle.house.season.power,'off');
 console.log('Game calendar, wake-up, pacing, nap, warm-only loaf, snapshots, fan buttons, box and opt-out OK');
}.toString()+')()')(assert,require('./src/holidays.json').holidays);
