const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=['company','watch','calendar','social','offer','fan-mail','privacy','nyasa','fire','finance','living','work','cat-appearance','jigsaw','claws','match','housing','goods','room-stories','quiz','guests','moments','daily','model','kitchen'].map(name=>fs.readFileSync(__dirname+'/src/'+name+'.js','utf8')).join('\n');
vm.runInNewContext(src+'\n('+function verify(){
 const counts={};
 for(let i=0;i<100;i++){const key=catGrade(i/100);counts[key]=(counts[key]||0)+1}
 assert.deepEqual(counts,{'-1':5,0:65,1:20,2:8,5:2});
 const thresholds=[0,20,40,60,80,120,160,200,260];
 const d=newDiary();
 for(let i=0;i<=280;i++){
  const p=progress(d),level=thresholds.filter(n=>n<=i).length;
  assert.equal(p.level,level);assert.equal(p.left,level<9?thresholds[level]-i:0);
  d.jobs.push((i+1)+'food');
 }
 const s=fresh();
 for(const k of ['food','toy'])complete(s,k,-1);
 assert.equal(progress(s.diary).available,1);assert.equal(progress(s.diary).points,0);
 assert(!complete(s,'food',5));assert(valid(s));
 const restored=JSON.parse(JSON.stringify(s));resume(restored,1);assert(valid(restored));
 assert.equal(progress(restored.diary).zeros,2);
 s.diary.grades['1food'].appeal='open';s.diary.grades['1toy'].appeal='open';
 assert(appealGrade(s,'1food',.1));assert(!appealGrade(s,'1food',0));
 assert(appealGrade(s,'1toy',0));assert(!appealGrade(s,'1toy',0));
 assert.equal(progress(s.diary).points,1);assert.equal(progress(s.diary).available,1);
 s.diary.grades['1toy'].value=300;assert(!valid(s));
 // A shift only clears everyday presentations. Even a paused, saved
 // appeal must resume once, without replaying the morning's tray award.
 {
  const v=fresh();
  v.house.water=v.house.tray=true;
  complete(v,'water',0);complete(v,'toy',-1);complete(v,'tray',2);
  v.diary.grades['1toy'].appeal='open';
  assert(workBegin(v,true));assert.equal(progress(v.diary).points,5);
  assert.equal(v.diary.stamp.kind,'toy');assert.equal(v.diary.stamp.beforeWork,2);
  const saved=JSON.parse(JSON.stringify(v));
  assert(valid(saved));assert(workEnd(saved));
  complete(saved,'food',0);
  watchDiary(saved,stampDuration(saved.diary)+.01);
  assert.equal(saved.diary.stamp.kind,'food');assert(appealGrade(saved,'1toy',0));
  assert(!appealGrade(saved,'1toy',0));
 }
 {
  const v=fresh();v.day=20;v.diary.mornings=19;
  v.diary.jobs=d.jobs.slice(0,19);complete(v,'food',0);complete(v,'tray',0);
  assert(workBegin(v,true));assert(workEnd(v));
  assert(v.diary.stamp.up);assert.equal(v.diary.stamp.kind,'food');
  watchDiary(v,stampDuration(v.diary)+.01);
  assert.equal(v.diary.stamp,null);assert.equal(progress(v.diary).points,22);
 }
 // A zero already on hold must not swallow a later album receipt. A bonus
 // that was visible before the next shift must not be replayed either.
 {
  const v=fresh();complete(v,'toy',-1);assert(workBegin(v,true));
  complete(v,albumJob(5));assert(workEnd(v));
  const saved=JSON.parse(JSON.stringify(v)),d=saved.diary;
  assert(valid(saved));assert.equal(d.stamp.kind,'toy');
  watchDiary(saved,stampDuration(d)+.01);assert.equal(d.stamp.kind,albumJob(5));
  watchDiary(saved,stampDuration(d)+.01);assert(!d.stamp);assert.equal(progress(d).points,2);
  const prior=fresh();complete(prior,albumJob(5));watchDiary(prior,.5);
  assert(workBegin(prior,true)&&workEnd(prior));assert(!prior.diary.stamp);
 }
 for(const first of [true,false]){
  const v=fresh();standardTrials.add(v);
  dojoCredit(v,first);dojoCredit(v,false);dojoCredit(v,true);dojoCredit(v,true);
  assert.equal(progress(v.diary).points,2);assert.equal(progress(v.diary).available,0);
 }
 for(const start of [97,119,258]){
  const v=fresh();v.day=start+1;v.diary.mornings=start;
  v.diary.jobs=d.jobs.slice(0,start);complete(v,'rescue',5);
  const p=progress(v.diary),a=v.diary.stamp;
  assert.equal(a.up,start!==97);assert.equal(p.points,start+8);
  for(let j=0;j<8;j++){
   a.t=stampBeat(a,j)+.01;
   const f=stampFrame(v.diary,p);
   assert.equal(f.slot,(start+j)%20);assert.equal(f.filled,f.slot+1);assert(valid(v));
  }
 }
 const v=fresh();v.day=161;v.diary.mornings=160;v.diary.jobs=d.jobs.slice(0,160);
 delete v.diary.grades;
 for(const id of Object.keys(endings).slice(0,10))v.diary.album.push({id});
 upgradeDiary(v);upgradeDiary(v);
 assert.equal(progress(v.diary).level,9);assert.equal(progress(v.diary).points,165);
 const u=fresh();for(const k of ['food','toy','pet','hold','laprest'])complete(u,k,5);
 assert.equal(progress(u.diary).points,30);assert(valid(u));
 console.log('Grades, all 8 thresholds, no daily ceiling, appeals, dojo, migration, queued awards and rollover OK');
}.toString()+')()',{assert,console});
