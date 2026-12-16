// Run after build.py. Includes the generated handlers, saved JSON and
// real render paths. A separate canvas is used by replay in the browser.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||__dirname+'/dist/index.html','utf8');
const src=html.split('<script>')[1].split('</script>')[0];
const nodes={},events={},store=new Map(),starts=[];
const ctx=new Proxy({measureText:()=>({width:42})},{get:(o,k)=>o[k]??(()=>{})});
const element=()=>({style:{},dataset:{},open:false,getContext:()=>ctx,showModal(){this.open=true},close(){this.open=false},
 getBoundingClientRect:()=>({left:0,top:0,width:360,height:360}),setPointerCapture(){},setAttribute(){},toDataURL:()=>''});
const window={addEventListener(k,fn){events[k]=fn}};
const document={...window,createElement:element,getElementById:k=>nodes[k]??=element()};
const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
class AudioContext{
 currentTime=2;
 resume(){return Promise.resolve()}
 createGain(){return {connect(){},gain:{}}}
 createBuffer(_,n,rate){return {duration:n/rate,copyToChannel(v){this.samples=v}}}
 createBufferSource(){return {connect(){},start(t,offset){starts.push([this.buffer.duration,t,offset])},stop(){}}}
}
const env=vm.createContext({console,assert,window,document,localStorage,events,starts,atob,AudioContext,Image:class{decode(){}},
 navigator:{},location:{protocol:'file:'},performance:{now:()=>100},requestAnimationFrame(){}});
vm.runInContext(src,env);
setImmediate(()=>vm.runInContext('('+function verify(){
 const copy=v=>JSON.parse(JSON.stringify(v));
 const step=n=>{
  for(let i=0;i<Math.round(n*50);i++){
   tick(s,.02);
   if(i%10===0){draw(s);hud();assert(valid(s),JSON.stringify([s.scene,s.life.phase,s.house,s.diary.jobs]))}
  }
  draw(s);hud();assert(valid(s));
 };
 // Compare the final transform on the cat, ignoring the hand and props.
 {
  const state=fresh(),oldScale=g.scale,oldImage=g.drawImage;
  let scale,pose;
  g.scale=(x,y)=>{scale=[x,y]};
  g.drawImage=(image,...args)=>{
   if(image===sheet||image===groomSheet)pose={scale,anchor:args.length===2?args:args.slice(4,6)};
  };
  try{
   for(const right of [true,false]){
    state.life.right=right;
    for(const phase of ['rest','wash','afterPetWash']){
     state.life.phase=phase;
     for(const t of [0,.4,1.7,2.19]){
      state.life.time=t;pose=scale=null;drawLivingCat(state);
      assert.deepEqual(pose,{scale:[right?-.54:.54,.54],anchor:[-77,-127]},phase);
     }
    }
    state.toy.origin.x=right?120:240;state.toy.phase='groom';
    pose=scale=null;drawToy(state);
    assert.deepEqual(pose,{scale:[right?-1:1,1],anchor:[-77,-127]});
   }
  }finally{g.scale=oldScale;g.drawImage=oldImage}
 }
 const point=(x,y)=>{
  stage.onpointerdown({clientX:x,clientY:y,pointerId:1,timeStamp:100,preventDefault(){}});
  stage.onpointerup({clientX:x,clientY:y,pointerId:1,timeStamp:120});hud();
 };
 const restart=()=>{
  save();assert(!problem,problem);
  const current=JSON.parse(localStorage.getItem(key));assert(valid(current));s=current;resume(s,s.saved+8000);
  draw(s);hud();assert(valid(s));
 };
 const seen=id=>s.diary.album.find(e=>e.id===id);
 function watchAll(){
  const before=JSON.stringify(s);
  activate('book');activate('album');
  for(let i=0;i<s.diary.album.length;i++){
   activate('view-'+i);
   assert.equal(menu,'view');
   for(let t=100;t<=5000;t+=100)playEntry(t);
   assert.equal(viewing.index,s.diary.album[i].frames.length-1);
   activate('album');
  }
  if(s.diary.album.length){
   activate('view-0');activate('back');assert(!popup.open);assert(!viewing);
  }else activate('back');
  assert.equal(JSON.stringify(s),before);
 }
 $('catname').value='そら';activate('begin');step(5);activate('skip');
 s.house.doorPlan='pass';s.house.boxPlan='nest';s.life.birdIn=-1;
 point(309,51);point(313,49);step(1.63);assert.equal(s.house.door,'open');
 assert.equal(progress(s.diary).points,1);restart();step(6);assert(seen('pass'));
 point(315,58);step(.2);assert.equal(s.diary.jobs.length,1);
 point(40,245);step(1.7);assert.equal(s.house.box,'unpacked');assert.equal(s.diary.jobs.length,1);
 restart();point(35,228);step(.26);assert.equal(s.house.box,'placed');
 assert.equal(progress(s.diary).available,1);assert(s.diary.stamp.up);
 currentStamp=null;starts.length=0;stampAudio();stampAudio();
 assert.equal(starts.filter(([len])=>Math.abs(len-2.85)<.01).length,1);
 restart();step(2);assert(!seen('nest'));assert.equal(s.house.box,'placed');
 activate('desk');step(2.5);assert(seen('nest'));assert.equal(s.diary.jobs.length,2);
 const first=JSON.stringify(seen('nest'));
 activate('card');assert.match(popup.innerHTML,/あと 3 個/);
 $('role').value='mother';$('role').onchange();assert.match(popup.innerHTML,/お母さん/);
 activate('back');watchAll();
 activate('pet');step(2);assert.match($('panel').innerHTML,/猫吸い/);
 s.diary.ticket='escape';activate('sniff');step(1.5);activate('leave');
 assert.equal(progress(s.diary).available,1);assert.equal(s.scene,'room');
 activate('pet');step(2);activate('sniff');activate('lean');assert(!s.diary.sniff.tried);
 step(1.4);activate('lean');activate('lean');activate('leave');
 assert.equal(s.scene,'sniff');assert.equal(progress(s.diary).available,0);
 restart();step(2.1);assert(seen('escape'));activate('leave');step(1.3);assert.equal(s.diary.attempts.length,1);
 assert.equal(progress(s.diary).happy,0);assert.equal(progress(s.diary).points,3);
 console.log('Room taps, interrupted stamp, C7-B once, name, waiting, sniff withdrawal/refusal and replay OK');
 activate('food');step(5);activate('serve');step(4.4);assert.equal(progress(s.diary).points,5);
 assert(!inspect(s,'door'));step(14);assert.equal(s.meal,'done');assert(seen('stayed'));
 assert(tomorrow(s));assert.equal(progress(s.diary).points,5);assert.equal(s.house.box,'sealed');
 step(9);s.house.doorPlan='through';s.house.boxPlan='nest';
 activate('door');step(7.6);assert(seen('through'));assert.equal(progress(s.diary).level,2);
 activate('box');step(2);activate('box');step(1.1);activate('desk');step(5);
 assert.equal(JSON.stringify(seen('nest')),first);assert.equal(s.diary.album.filter(e=>e.id==='nest').length,1);
 assert(!s.diary.discovery);restart();watchAll();
 const validSave=localStorage.getItem(key);
 for(const change of [d=>d.jobs.push(d.jobs[0]),d=>d.attempts.push('bad'),d=>d.album[0].frames[0][2]=-1,d=>d.album.push(d.album[0]),d=>d.stamp={t:0,up:true,kind:'bogus'}]){
  const broken=copy(s);change(broken.diary);assert(!valid(broken));
  preview(JSON.stringify(broken));assert.equal(menu,'error');assert.equal(localStorage.getItem(key),validSave);activate('back');
 }
 const old=copy(s);delete old.house;delete old.diary;roomPhase(old.life,'rest');
 assert(valid(old));resume(old,old.saved+1);assert(valid(old));assert.deepEqual(old.diary.jobs,['1food']);
 assert(!old.diary.album.length);
 const repeated=newDiary();repeated.jobs=['1food','2food'];assert.equal(progress(repeated).available,0);
 repeated.jobs.push('2door','2box');assert.equal(progress(repeated).available,2);
 console.log('Two-day carry, first sighting immutable, alternate ending, corrupt imports and v0.11 migration OK');
 for(const id of Object.keys(dailyTrials)){
  activate('lab');activate(id);assert(trial);assert(valid(s));const checkpoint=localStorage.getItem(key);
  if(id.startsWith('door')){point(310,53);step(8)}
  if(id.startsWith('box')){point(32,246);step(1.7);point(32,246);step(.7);activate('desk');step(6)}
  if(id.startsWith('smell')){step(1.4);activate('lean');step(.46);s=copy(s);step(2.1);activate('leave')}
  if(id.startsWith('hug')){step(1.05);s=copy(s);step(2.65);activate('leave')}
  if(id==='sky'||id==='silentName')step(4.65);
  const expected={doorPass:'pass',doorThrough:'through',boxNest:'nest',boxIgnore:'ignore',smellBliss:'bliss',
   smellEscape:'escape',smellZen:'zen',hugDuck:'duck',hugRest:'cuddle',hugSlip:'slipOut',silentName:'silent',sky:'stare'}[id];
  assert(seen(expected),id);assert(seen(expected).frames.length>=10,id);
  if(expected==='stare')assert(seen(expected).frames.some(f=>f[8]==='dash'));
  if(expected==='zen')assert.equal(progress(s.diary).happy,2);
  watchAll();activate('retry');assert(!s.diary.album.length);activate('exit');
  assert.equal(localStorage.getItem(key),checkpoint);
 }
 console.log('All 12 daily trials, replay to end, retry and save isolation OK');
 const b={dataset:{act:'call'},closest(k){return k==='header'?null:b}};
 events.pointerdown({target:b,timeStamp:100});events.click({target:b,timeStamp:780});assert.equal(banner,'おいで〜。');
 events.pointerdown({target:b,timeStamp:900});events.click({target:b,timeStamp:920});assert.match(banner,/そら、/);
 events.pointerdown({target:b,timeStamp:970});events.click({target:b,timeStamp:990});assert.equal(banner,'おいでおいでおいで！');
 console.log('Short, held and repeated call dispatch OK');
}.toString()+')()',env));
