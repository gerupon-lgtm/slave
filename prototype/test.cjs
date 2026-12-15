const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync(__dirname+'/src/model.js','utf8');
vm.runInNewContext(code+'\n('+function tests(){
 function run(s,n){for(let i=0;i<Math.round(n*50);i++)tick(s,.02);assert(valid(s));return s}
 function feed(s){
  move(s,side.x,side.y,'food');run(s,1.5);assert.equal(s.scene,'food');
  assert(serve(s));assert(!serve(s));run(s,.6);
 }
 for(let k of outcomes){
  let s=fresh();feed(s);assert.equal(s.meal,'eat');
  if(k!=='stayed'){
   move(s,desk.x,desk.y);run(s,1.5);assert.equal(s.meal,'watch');
   if(k!=='early'){
    run(s,4);assert.equal(s.meal,'call');
    s=JSON.parse(JSON.stringify(s));s.saved=1000;resume(s,3601000);
    assert.equal(s.meal,'call');assert.equal(s.outcome,'');assert.equal(s.deferred,3600);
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
 const v=fresh();let b=v.clock;v.lead=20;v.saved=1000;resume(v,11000);assert.equal(v.clock,b+5);
 resume(v,11000);resume(v,5);assert.equal(v.clock,b+5);
 for(let o of [{schema:0},{cat:null},{meal:'bad'},{log:['x'.repeat(300)]},{remaining:-1},{name:' '},{day:3}])assert(!valid({...v,...o}));
 console.log('9 preferences, 3 toy outcomes, save guards and clock OK')
}.toString()+')()',{assert,console});
