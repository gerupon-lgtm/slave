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
 for(const k of ['catch','miss','pass']){
  let s=fresh();s.scene='toy';s.sleepy=k==='pass';touchFeather(s,106,292);run(s,2);
  if(k==='miss')touchFeather(s,300,186);run(s,1);assert.equal(s.toy.result,k);
  s.toy=toy();touchFeather(s,100,220);run(s,2);if(k==='miss')touchFeather(s,300,299);run(s,1);
  assert(s.played);assert.equal(s.log.length,1)
 }
 const v=fresh();let b=v.clock;v.lead=20;v.saved=1000;resume(v,11000);assert.equal(v.clock,b+5);
 resume(v,11000);resume(v,5);assert.equal(v.clock,b+5);
 for(let o of [{schema:0},{cat:null},{meal:'bad'},{log:['x'.repeat(300)]},{remaining:-1},{name:' '},{day:3}])assert(!valid({...v,...o}));
 console.log('9 preferences, 3 toy outcomes, save guards and clock OK')
}.toString()+')()',{assert,console});
