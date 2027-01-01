// Run after build.py. Includes the generated handlers, saved JSON and
// real render paths. A separate canvas is used by replay in the browser.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||__dirname+'/dist/index.html','utf8');
const src=html.split('<script>')[1].split('</script>')[0];
const nodes={},events={},store=new Map(),starts=[];
const ctx=new Proxy({measureText:()=>({width:42})},{get:(o,k)=>o[k]??(()=>{})});
const element=()=>({style:{},dataset:{},open:false,getContext:()=>ctx,showModal(){this.open=true},close(){this.open=false},
 getBoundingClientRect:()=>({left:0,top:0,width:360,height:360}),setPointerCapture(){},setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},toDataURL:()=>''});
const window={addEventListener(k,fn){events[k]=fn}};
const document={...window,createElement:element,getElementById:k=>nodes[k]??=element()};
const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
class AudioContext{
 currentTime=2;
 resume(){return Promise.resolve()}
 createGain(){return {connect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}}}}
 createBuffer(_,n,rate){return {duration:n/rate,copyToChannel(v){this.samples=v}}}
 createBufferSource(){return {playbackRate:{},connect(){},start(t,offset){starts.push([this.buffer.duration,t,offset])},stop(){}}}
}
const env=vm.createContext({console,clearTimeout,assert,window,document,localStorage,events,starts,atob,AudioContext,Image:class{decode(){}},
 navigator:{},location:{protocol:'file:'},performance:{now:()=>100},requestAnimationFrame(){}});
vm.runInContext(src,env);
setImmediate(()=>vm.runInContext('('+function verify(){
 catGrade=()=>0;
 // Keep the original outcomes deterministic. Dedicated checks exercise the alternative.
 const standardFlehmen={...flehmenDefaults};
 Object.assign(flehmenDefaults,{finger:0,food:0,tray:0,groom:0});
 const copy=v=>JSON.parse(JSON.stringify(v));
 // A fast swipe is safe when the cat is distracted. The same movement
 // while watched starts a theft. The in-flight hand never enters a save.
 {
  const v=fresh();jigStart(v);let a=v.jigsaw;
  const step=seconds=>{for(let i=0;i<Math.round(seconds*100);i++)tickJigsaw(v,.01)};
  const originalSleeve=sleeve;
  sleeve=()=>assert.fail("Unexpected player arm in jigsaw");
  const slide=(i,ms)=>{jigDown(a,jigHome(i,a),0);draw(v);jigUp(v,jigCell(a.order[i],a),ms)};
  step(2);assert.equal(a.left,30);jigPhase(a,'countdown');
  step(.55);assert.equal(jigDigit(a),0);
  for(const digit of [3,2,1]){
   step(digit===3 ? .1 : 1);assert.equal(jigDigit(a),digit);assert(valid(copy(v)));
   jigDown(a,jigHome(0,a),0);assert(!jigHands.has(a));draw(v);assert.equal(a.left,30);
  }
  step(.95);assert.equal(a.phase,'watch');assert.equal(a.left,30);step(.8);
  slide(0,2000);assert.deepEqual(a.done,[0]);
  jigPhase(a,'away');slide(1,25);assert.deepEqual(a.done,[0,1]);
  jigPhase(a,'sleep');slide(2,25);assert.equal(a.done.length,3);
  jigPhase(a,'watch');step(1);
  jigDown(a,jigHome(3,a),0);jigMove(a,{x:170,y:90},40);
  assert.equal(a.phase,'lunge');step(1.3);assert.equal(a.phase,'carry');
  assert(valid(copy(v)));draw(v);
  let m=jigPose(a);jigDown(a,m,0);draw(v);jigMove(a,{x:m.x+45,y:m.y},400);
  step(.8);assert.equal(a.stolen,-1);assert.equal(a.done.length,3);
  function theft(){
   jigPhase(a,'watch');step(.8);
   jigDown(a,jigHome(3,a),0);jigUp(v,{x:155,y:95},20);
   step(1.3);assert.equal(a.phase,'carry');
  }
  theft();step(5.7);assert.equal(a.stolen,-1);
  jigStart(v,16);a=v.jigsaw;
  theft();
  function catchCat(){
   const m=jigPose(a),body={x:m.x-35,y:m.y};
   jigDown(a,body,0,()=>1);jigMove(a,{x:body.x,y:body.y+40},300);
  }
  catchCat();
  const kicks=[];
  for(let i=0;i<8;i++){
   step(.05);draw(v);kicks.push(jigStruggle(jigHands.get(a).held).kick);
  }
  assert(Math.min(...kicks)<-.5&&Math.max(...kicks)>.5);
  jigUp(v,null,450);assert.equal(a.phase,'carry');assert(!jigHands.has(a));
  catchCat();step(.95);assert.equal(a.phase,'rage');draw(v);
  step(.7);draw(v);step(.5);assert.equal(a.phase,'scatter');draw(v);
  step(1.6);assert.equal(a.done.length,0);assert.equal(a.stolen,-1);
  assert.equal(a.phase,'spectate');step(3.5);draw(v);assert(valid(copy(v)));
  slide(0,20);assert.deepEqual(a.done,[0]);assert.equal(a.phase,'spectate');
  step(.6);assert.equal(a.phase,'watch');
  jigPhase(a,'away');for(let i=1;i<16;i++)slide(i,20);
  const time=a.left;assert.equal(a.phase,'inspect');step(3);
  assert.equal(a.phase,'won');assert.equal(a.left,time);
  for(const verdict of jigVerdicts){
   a.verdict=verdict;draw(v);assert(valid(copy(v)));
  }
  const bad=copy(v);bad.jigsaw.order[0]=bad.jigsaw.order[1];assert(!valid(bad));
  jigStart(v);a=v.jigsaw;jigBegin(a);step(30);
  assert.equal(a.phase,'lost');assert(valid(copy(v)));
  for(const count of [9,16,25]){
   const n=Math.sqrt(count),edges=Array.from({length:count},(_,i)=>jigEdges(i,n));
   assert.equal(new Set(edges.map(e=>e.join())).size,count);
   for(let i=0;i<count;i++){
    if(i%n<n-1)assert.equal(edges[i][1],-edges[i+1][3]);
    if(i+n<count)assert.equal(edges[i][2],-edges[i+n][0]);
   }
   for(const picture of Object.keys(jigPictures)){
    jigStart(v,count,picture);a=v.jigsaw;
    step(1);draw(v);assert.equal(a.left,count===9?30:count===16?60:90);
    assert(valid(copy(v)));jigBegin(a);step(5);
    assert.equal(a.phase,['treat','bird','fish','street','bento'].includes(picture)?'watch':'away');
    jigPhase(a,'away');
    const sample={x:39,y:280};
    jigDown(a,jigHome(0,a),0);jigUp(v,jigHome(0,a),100);
    jigDown(a,sample,200);const previous=copy(a);
    assert.equal(jigHands.get(a).kind,'sample');
    step(2);draw(v);assert.deepEqual(copy(a),previous);assert(valid(copy(v)));
    jigUp(v,jigCell(a.order[0],a),2200);
    assert.equal(jigSelections.get(a).slot,0);assert(!jigHands.has(a));
    for(let i=count-1;i>=0;i--){
     slide(i,20);assert.equal(a.done.length,count-i);assert(valid(copy(v)));
    }
    assert.equal(a.phase,'inspect');step(2.4);draw(v);assert.equal(a.phase,'won');
    const votes=jigVerdicts.map(key=>Array.from({length:100},(_,k)=>jigVerdict(a,'playful',(k+.5)/100)).filter(x=>x===key).length);
    assert.equal(jigVerdicts[votes.indexOf(Math.max(...votes))],{treat:'rub',lake:'ignore',bird:'paw',vacuum:'sand',fish:'paw',street:'paw',bento:'rub',bed:'ignore',welcome:'rub'}[picture]);
    assert(votes.every(x=>x>0));
   }
  }
  assert.equal(jigVerdict({picture:'vacuum'},'sensitive',.8),'sand');
  assert.equal(jigVerdict({picture:'vacuum'},'patient',.8),'ignore');
  jigStart(v,16,'bird');a=v.jigsaw;jigBegin(a);step(59.99);
  assert(a.left>0);step(.01);assert.equal(a.phase,'lost');
  delete a.picture;assert(!valid(copy(v)));
  jigStart(v);a=v.jigsaw;a.left=55;assert(!valid(copy(v)));
  delete a.limit;a.left=15;assert(valid(copy(v)));assert.equal(jigSeconds(a),15);
  delete a.picture;a.left=55;assert(valid(copy(v)));draw(v);
  if(testEdition){
   settings.jigTimes={9:12,16:75};
   assert.equal(jigLimit(9),30);assert.equal(jigLimit(16),60);
   trial='model';
   jigStart(v);a=v.jigsaw;assert.equal(a.left,12);jigBegin(a);step(3);
   settings.jigTimes[9]=5;assert.equal(jigSeconds(a),12);assert(Math.abs(a.left-9)<1e-8);
   assert(valid(copy(v)));step(9);assert.equal(a.phase,'lost');
   jigStart(v,16);a=v.jigsaw;assert.equal(a.left,75);
   trial=null;assert.equal(jigLimit(16),60);assert.equal(jigSeconds(a),75);delete settings.jigTimes;
   assert(valid(copy(v)));a.limit=301;assert(!valid(copy(v)));a.limit=75;
  }
  a.picture='bogus';a.left=15;assert(!valid(copy(v)));
  sleeve=originalSleeve;
  console.log('Jigsaw speed, rescue, escape, scatter, inspection and timeout OK');
 }
 // A parked game is independent of a new day, another picture's preview,
 // and the cat's next invitation. Verify every tap target at 25 pieces.
 {
  let v=fresh();jigPrepare(v,25,'fish');
  let a=v.jigsaw;assert.equal(a.left,90);jigPhase(a,'away');
  function tap(point,ms){jigDown(a,point,ms);jigUp(v,point,ms+10)}
  tap(jigHome(0,a),0);tap(jigCell((a.order[0]+5)%25,a),2000);
  assert.equal(a.done.length,0);
  tap(jigHome(0,a),3000);tap(jigCell(a.order[0],a),5000);
  assert.deepEqual(a.done,[0]);a.left=1;
  jigPark(v);delete v.jigsaw;v.scene='room';
  assert(tomorrow(v,true));v=copy(v);assert(valid(v));
  const parked=copy(v.puzzleResume);assert.equal(parked.left,1);
  assert(!valid({...v,puzzleResume:{...parked,done:[0,0]}}));
  jigPrepare(v,9,'bird');assert.equal(v.jigsaw.picture,'bird');
  tickJigsaw(v,40);jigPark(v);delete v.jigsaw;v.scene='room';
  assert.deepEqual(v.puzzleResume,parked);
  jigInvite(v,'street');assert.equal(v.jigsaw.picture,'fish');
  jigPhase(v.jigsaw,'countdown');v=copy(v);assert(valid(v));
  tickJigsaw(v,jigCountdown);a=v.jigsaw;assert.deepEqual(a,parked);assert(!v.puzzleResume);
  for(let i=1;i<25;i++){
   tap(jigHome(i,a),6000*i);tap(jigCell(a.order[i],a),6000*i+3000);
   assert.equal(a.done.length,i+1);
  }
  assert.equal(a.phase,'inspect');assert.equal(v.buildTimes['fish-25'],890);
  assert(valid(copy(v)));
 }
 // The item, including its lower corners, can be held or pulled briefly.
 for(const start of [jigStart,cartonStart,v=>{installGoods(v,'small','welcome');towerStart(v)}]){
  const v=fresh();start(v);const a=v.jigsaw;
  a.stolen=0;jigPhase(a,'carry');
  const m=jigPose(a),q=jigCargo(a,m),point={x:q.x+q.w*.44,y:q.y+q.h*.42};
  jigDown(a,point,0);assert.equal(jigHands.get(a).kind,'mouth');
  tickJigsaw(v,.2);draw(v);jigUp(v,point,200);assert.equal(a.phase,'carry');
  jigDown(a,point,300);tickJigsaw(v,.39);assert.equal(a.phase,'carry');
  tickJigsaw(v,.02);assert.equal(a.phase,'return');assert(!jigHands.has(a));
  tickJigsaw(v,.7);assert.equal(a.stolen,-1);assert(valid(copy(v)));
  a.stolen=0;jigPhase(a,'carry');jigDown(a,m,0);jigMove(a,{x:m.x+18,y:m.y},10);
  assert.equal(a.phase,'return');assert(valid(copy(v)));
 }
 // From pickup through retreat the near edge stays pinned to the mouth.
 for(const [picture,count] of [['plane',8],['carton',5],['tower',5],['lake',9],['bird',16]]){
  const v=fresh();jigStart(v,count,picture);const a=v.jigsaw;
  for(let slot=0;slot<count;slot++){
   a.stolen=slot;a.origin={x:224,y:162};jigPhase(a,'lunge');
   const initial=jigCargo(a,jigPose(a));
   for(const t of [.42,.55,.86,1.21]){
    a.t=t;const m=jigPose(a),q=jigCargo(a,m),bite=jigBite(a,m);
    assert.equal(q.z,initial.z);
    assert(Math.abs(q.x-q.dx*Math.cos(q.angle)+q.dy*Math.sin(q.angle)-bite.x)<1e-6);
    assert(Math.abs(q.y-q.dx*Math.sin(q.angle)-q.dy*Math.cos(q.angle)-bite.y)<1e-6);
   }
  }
 }
 // Atlas mouth centres in frames 0 and 11 must stay on the gripped corner.
 for(const picture of ['carton','lake']){
  const v=fresh();jigStart(v,picture==='carton'?5:9,picture);
  const a=v.jigsaw;a.stolen=a.order.indexOf(0);
  for(const phase of ['carry','rage']){
   jigPhase(a,phase);
   for(let i=0;i<50;i++){
    a.t=i/100;
    const h=phase==='carry'&&i>20?{kind:'cat',held:i/60}:null;
    if(h)jigHands.set(a,h);else jigHands.delete(a);
    const m=jigPose(a),b=jigBite(a,m,h),q=jigCargo(a,m,h);
    const arched=!!h||phase==='rage';
    assert(jigGripping(a));
    assert.equal(b.dx,(arched?30.5:29.5)*jigCatSize);
    assert.equal(b.dy,(arched?36:33)*jigCatSize);
    assert(Math.abs(q.x-q.dx*Math.cos(q.angle)+q.dy*Math.sin(q.angle)-b.x)<1e-6);
    assert(Math.abs(q.y-q.dx*Math.sin(q.angle)-q.dy*Math.cos(q.angle)-b.y)<1e-6);
   }
  }
  a.t=.58;assert(!jigGripping(a));
 }
 // The far end of a tilted board is recoverable. The same reach misses a sign.
 {
  const v=fresh();cartonStart(v);const a=v.jigsaw;
  jigPhase(a,'carry');a.stolen=a.order.indexOf(0);
  const m=jigPose(a),q=jigCargo(a,m);
  const edge={x:q.x+q.w*.48*Math.cos(q.angle),y:q.y+q.w*.48*Math.sin(q.angle)};
  assert(jigCargoHit(a,m,edge));jigDown(a,edge,0);
  assert.equal(jigHands.get(a).kind,'mouth');
  jigMove(a,{x:edge.x+20,y:edge.y},100);assert.equal(a.phase,'return');
  tickJigsaw(v,.7);assert.equal(a.stolen,-1);
  jigPhase(a,'carry');a.stolen=a.order.indexOf(4);assert(!jigCargoHit(a,m,edge));
  assert(jigCargoHit(a,m,{x:m.x+31,y:m.y+13}));
  for(const count of [9,16]){
   jigStart(v,count);const b=v.jigsaw;b.stolen=0;jigPhase(b,'carry');
   const piece=jigCargo(b,m);
   assert.equal(jigCargoHit(b,m,{x:piece.x+22*Math.cos(piece.angle),y:piece.y+22*Math.sin(piece.angle)}),count===9);
  }
 }
 // Exactly one draw per grab. Dropping early never releases the cat for the player.
 for(const outcome of ['early','timed','lucky','late','held','resume','timeout']){
  const v=fresh();jigStart(v);let a=v.jigsaw;
  a.done=[0,1];a.stolen=2;jigPhase(a,'carry');
  const m=jigPose(a),body={x:m.x-36,y:m.y},pull={x:body.x,y:body.y+38};
  let rolls=0;
  const lucky=!['early','timed','late'].includes(outcome);
  jigDown(a,body,0,()=>{rolls++;return lucky ? .249 : .25});
  jigMove(a,pull,10);tickJigsaw(v,.24);draw(v);
  assert.equal(!!a.drop,lucky);assert.equal(rolls,1);assert(valid(copy(v)));
  if(outcome==='resume'){
   a=v.jigsaw=copy(a);tickJigsaw(v,.02);
  }else if(outcome==='timeout'){
   a.left=.01;tickJigsaw(v,.02);assert.equal(a.phase,'lost');assert(!a.drop);assert(valid(copy(v)));continue;
  }else if(outcome==='held'||outcome==='late'){
   jigMove(a,body,350);tickJigsaw(v,.62);assert.equal(a.phase,'rage');assert(valid(copy(v)));draw(v);
   tickJigsaw(v,1.2);assert.equal(a.phase,'scatter');assert(!a.drop);
   tickJigsaw(v,1.6);assert(!a.done.length);assert(valid(copy(v)));continue;
  }else{
   if(outcome==='timed'){tickJigsaw(v,.23);assert(jigCaption(a).includes('今！'))}
   jigUp(v,pull,500);
   if(outcome==='early'){assert.equal(a.phase,'carry');assert(!a.drop);continue}
  }
  assert.equal(a.phase,'return');assert(a.drop);assert(valid(copy(v)));
  tickJigsaw(v,.22);draw(v);tickJigsaw(v,.5);
  assert(!a.drop);assert.equal(a.stolen,-1);assert.deepEqual(a.done,[0,1]);assert(valid(copy(v)));
 }
 // The tenant occupies the roof opening until distracted or settled.
 for(const distract of [false,true]){
  const v=fresh();cartonStart(v);let a=v.jigsaw;
  const place=id=>{
   jigDown(a,jigHome(a.order.indexOf(id),a),0);
   jigUp(v,jigCell(id,a),2000);
  };
  assert.equal(a.left,30);draw(v);jigBegin(a);
  place(1);assert.equal(a.done.length,0);
  for(let i=0;i<3;i++){place(i);draw(v);assert(valid(copy(v)))}
  assert.equal(a.phase,'inside');tickJigsaw(v,1.2);draw(v);
  place(3);assert.equal(a.done.length,3);assert(a.notice);
  assert(v.log.some(line=>line.endsWith(diaryLines.play.cartonIn)));
  a=v.jigsaw=copy(a);assert(valid(v));assert(roofBlocked(a));
  if(distract){
   jigDown(a,paperBall,0,()=>.25);assert(!jigHands.has(a));
   tickJigsaw(v,.35);draw(v);tickJigsaw(v,.4);
  }else tickJigsaw(v,2.7);
  assert.equal(rolledPaper.has(a),distract);
  assert(!roofBlocked(a));place(3);assert.equal(a.done.length,4);draw(v);
  place(4);assert.equal(a.phase,'inspect');const time=a.left;
  assert.equal(v.buildTimes.carton,jigElapsed(a));
  const normalBubble=bubble,lines=[];
  bubble=(...args)=>{lines.push(args);normalBubble(...args)};
  draw(v);tickJigsaw(v,2.5);draw(v);bubble=normalBubble;
  assert.deepEqual(lines.map(line=>line[0]),['ここ、すき','すぅ…']);
  for(const [,x,y,tail] of lines)assert(tail==='right'&&x>190&&x<216&&y>155&&y<188);
  assert.equal(a.phase,'won');assert.equal(a.left,time);
  assert(valid(copy(v)));assert(v.log.some(line=>line.endsWith(diaryLines.play.cartonBuilt)));
  cartonStart(v);a=v.jigsaw;jigBegin(a);place(0);place(1);place(2);
  tickJigsaw(v,30);assert.equal(a.phase,'lost');draw(v);assert(valid(copy(v)));
  jigStart(v);v.jigsaw.phase='inside';assert(!valid(copy(v)));
 }
 console.log('Cardboard house, early move-in, blocked roof, distraction, wait, save, timeout and completion OK');
 // A replacement needs an explicit order, a new day and an unpacked kit.
 {
  const v=fresh();
  function checkBox(phase){
   assert.equal(v.boxHome.phase,phase);draw(v);assert(valid(copy(v)),phase);
   if(phase!=='phone'){
    const before=copy(v);
    assert(!boxChoice(v,'box-order'),phase);assert.deepEqual(v,before);
   }
  }
  function build(){
   cartonStart(v);const a=v.jigsaw;jigBegin(a);
   for(let i=0;i<5;i++){
    if(i===3)tickJigsaw(v,4);
    jigDown(a,jigHome(a.order.indexOf(i),a),0);jigUp(v,cartonKit[i],2000);
   }
   tickJigsaw(v,2.5);assert.equal(a.phase,'won');delete v.jigsaw;boxFinish(v);
  }
  build();checkBox('install');tick(v,4);checkBox('placed');
  const best=v.buildTimes.carton;
  assert(!boxAvailable(v));
  const bad=copy(v);bad.boxHome.wear=4;assert(!valid(bad));
  for(let i=0;i<3;i++){
   assert.equal(v.boxHome.wear,i);
   if(i===0)tick(v,60);else assert(boxBegin(v));
   tick(v,2);checkBox('visit');tick(v,4);checkBox('placed');
  }
  assert(boxBegin(v));tick(v,2);checkBox('ruin');tick(v,8);checkBox('ask');
  assert(v.log.some(line=>line.endsWith(diaryLines.room.boxCrushed)));
  assert(!boxChoice(v,'box-order'));assert(boxChoice(v,'box-phone'));
  assert(!boxCaption(v.boxHome).includes('もう一つ'));
  tick(v,60);checkBox('phone');assert(boxChoice(v,'box-later'));checkBox('gone');
  assert(boxBegin(v));assert(boxChoice(v,'box-order'));checkBox('receipt');
  assert(!boxChoice(v,'box-order'));assert(boxChoice(v,'box-return'));checkBox('ordered');
  assert(!boxBegin(v));assert(tomorrow(v,true));tick(v,.02);checkBox('delivery');
  tick(v,6.5);checkBox('kit');assert(boxAvailable(v));assert.equal(v.jigsaw.picture,'carton');
  delete v.jigsaw;v.scene='room';checkBox('kit');
  build();tick(v,5);checkBox('nap');tick(v,3);checkBox('placed');
  assert.equal(v.boxHome.wear,0);assert.equal(v.buildTimes.carton,best);
  const demo=checkState('stayed');checks.find(c=>c.id==='carton-order').setup(demo);
  assert.equal(demo.boxHome.phase,'phone');
  assert(demo.log.some(line=>line.endsWith(diaryLines.room.boxCrushed)));
 }
 console.log('House wear, disposal, order, delivery, rebuild and shipping box nap OK');
 // The claw that exhausts patience is already short when the sofa is hit.
 for(let clipped=1;clipped<=18;clipped++){
  const v=fresh();
  assert(clawStart(v,'ready',(clipped-.5)/20));
  const hit=(id)=>{assert(clawAction(v,id),id);assert(valid(copy(v)))};
  for(let i=0;i<clipped;i++){
   assert.equal(v.clip.paw,clawPaw(i));
   hit('toe'+i);hit('cut');assert(!clawAction(v,'cut'));
   tick(v,.34);assert.equal(clawCount(v),i+1);assert(valid(copy(v)));
   tick(v,1.2);draw(v);
  }
  assert.equal(v.clip.phase,'rage');assert(valid(copy(v)));
  tick(v,1.3);assert.equal(v.clip.phase,'dash');draw(v);
  tick(v,1.01);assert.equal(v.clip.phase,'shred');draw(v);
  const saved=copy(v);tick(saved,3.9);assert(valid(saved));
  assert.equal(saved.clip.damage,18-clipped);
  const price=Math.ceil((18-clipped)/3);
  assert.equal(clawCost(saved),price);assert.equal(wallet(saved).coins,16);
  tick(saved,5);assert.equal(clawCost(saved),price);
  assert.equal(clawRepair(saved),!!price);assert(!clawRepair(saved));
  assert.equal(wallet(saved).coins,16-price);assert.equal(clawCost(saved),0);
  if(price)tick(saved,3);else assert(clawAction(saved,'leave'));
  assert(!clawStart(saved));assert(valid(saved));assert(tomorrow(saved,true));
  assert.equal(clawCount(saved),clipped);assert.equal(clawBlocked(saved),clipped===18);
 }
 // A later repair and the immediate bill share the same one-time roll.
 for(const roll of [.32,1/3,.95]){
  const v=fresh();v.house.tears=7;v.house.sofaThreads=true;
  assert(clawStart(v,'bill'));
  let rolls=0;
  const random=()=>{rolls++;return roll};
  assert(clawRepair(v,random));assert(!clawRepair(v,random));assert.equal(rolls,1);
  assert.equal(v.clip.pat,roll<1/3);assert(!v.house.sofaThreads);
  tick(v,.62);draw(v);
  const resumed=copy(v);assert(valid(resumed));
  const legacy=copy(v);delete legacy.clip.pat;assert(valid(legacy));
  legacy.clip.pat=1;assert(!valid(legacy));
  tick(resumed,1.38);draw(resumed);assert.equal(resumed.clip.pat,roll<1/3);
  tick(resumed,1);assert.equal(resumed.scene,'room');assert(!resumed.clip);
  assert.equal(clawCost(resumed),0);assert.equal(wallet(resumed).coins,13);
 }
 {
  const v=fresh();assert(clawStart(v,'ready',.99));
  for(let i=0;i<18;i++){
   assert(clawAction(v,'toe'+i));assert(clawAction(v,'toe'+i));
   tick(v,.4);tick(v,1.2);
   if(i===3){
    assert(clawAction(v,'leave'));assert(clawStart(v,'ready',0));assert.equal(v.clip.limit,16);
    assert(!clawAction(v,'toe0'));
   }
  }
  assert.equal(v.clip.phase,'done');assert(!clawSnags(v));assert(clawAction(v,'leave'));
  for(let d=0;d<4;d++)assert(tomorrow(v,true));
  assert.equal(clawCount(v),17);assert(!v.nails.cut.includes(0));
  v.house.tears=7;assert(clawStart(v,'ready',0));assert(clawAction(v,'toe0'));assert(clawAction(v,'cut'));
  for(const t of [.4,1.2,1.3,1.1,4])tick(v,t);
  assert.equal(v.clip.damage,0);assert.equal(v.house.tears,7);
  assert(clawAction(v,'leave'));assert(tomorrow(v,true));assert.equal(clawCost(v),3);
  v.budget.coins=2;assert(clawStart(v,'bill'));assert(!clawRepair(v));assert.equal(wallet(v).coins,2);
  const bad=copy(v);bad.nails.cut.push(bad.nails.cut[0]);assert(!valid(bad));
 }
 console.log('All 18 tolerance levels, daily carry, old tears, repair cost, clean finish and regrowth OK');
 // Calling during the raised-leg groom keeps the seat, pauses, then releases.
 for(const at of [.16,2,6.8]){
  const v=fresh();roomPhase(v.life,'legWash');v.life.time=at;
  const pos=copy(v.cat);draw(v);assert(nameCall(v));assert.equal(v.life.phase,'legLook');
  tick(v,2);draw(v);assert(legCamera(v));assert.deepEqual(v.cat,pos);
  const resumed=copy(v);assert(valid(resumed));assert(nameCall(resumed));
  assert.equal(resumed.life.time,v.life.time);tick(resumed,3.5);draw(resumed);
  assert(!legCamera(resumed));tick(resumed,2);assert.equal(resumed.life.phase,'returnBowl');
  assert(valid(resumed));assert.equal(v.log.filter(x=>x.endsWith(diaryLines.touch.legLook)).length,1);
 }
 {
  const v=fresh();planeStart(v);let a=v.jigsaw;
  assert.equal(jigIntroBit(a,255),256);assert.equal(jigIntroBit(a,511),0);
  const place=id=>{
   jigDown(a,jigHome(a.order.indexOf(id),a),0);
   jigUp(v,planeKit[id],3000);assert(valid(copy(v)));
  };
  jigPhase(a,'countdown');tickJigsaw(v,jigCountdown);assert.equal(a.left,30);
  const old=copy(v);old.jigsaw.limit=45;old.jigsaw.left=37;assert(valid(old));
  tickJigsaw(old,1);assert.equal(old.jigsaw.left,36);planeStart(old);assert.equal(old.jigsaw.left,30);
  place(1);assert.equal(a.done.length,0);place(0);tickJigsaw(v,1.5);
  assert.equal(a.phase,'manual');draw(v);
  assert.match(jigCaption(a),/今、そこ読んでたんだけど/);
  const wing=jigHome(a.order.indexOf(2),a);
  jigDown(a,wing,0);jigUp(v,wing,200);tickJigsaw(v,1);
  assert.doesNotMatch(jigCaption(a),/そこ読んで/);
  v.jigsaw=a=copy(a);place(2);assert.equal(jigCaption(a),'金色の部品を付けよう！');
  place(4);place(6);place(7);assert.equal(a.done.length,2);
  place(5);tickJigsaw(v,3.6);assert.equal(a.phase,'watch');
  tickJigsaw(v,.6);jigDown(a,jigHome(a.order.indexOf(1),a),0);
  jigMove(a,planeKit[1],100);tickJigsaw(v,1.3);assert.equal(a.phase,'carry');draw(v);
  place(3);assert.equal(a.done.length,4);tickJigsaw(v,5);tickJigsaw(v,.7);
  place(1);place(6);place(4);place(7);assert.equal(a.phase,'inspect');
  tickJigsaw(v,2.4);assert.equal(a.phase,'won');draw(v);
  const bad=copy(v);bad.jigsaw.done.reverse();assert(!valid(bad));
  planeStart(v);a=v.jigsaw;jigBegin(a);place(0);tickJigsaw(v,30);assert.equal(a.phase,'lost');
 }
 // Old saves, separate first visits, repeat visits and the chase shortcut.
 {
  const v=fresh();cartonStart(v);
  assert.equal(jigIntroBit(v.jigsaw,31),32);
  v.lessonFlags=63;assert(valid(copy(v)));assert.equal(jigIntroBit(v.jigsaw,v.lessonFlags),128);
  assert.equal(jigIntroBit(v.jigsaw,191),0);
  chasePreview.add(v.jigsaw);assert.equal(jigIntroBit(v.jigsaw,0),0);
  assert.equal(jigIntroBit({picture:'tower',phase:'ready',done:[]},191),64);
  // The welcome diagram includes both choices. Choosing the demo or
  // returning to the board must not force the optional second lesson.
  assert.equal(jigIntroBit({picture:'tower',phase:'ready',done:[]},towerPlan),0);
  assert.equal(jigIntroBit({picture:'tower',phase:'watch'},0),0);
  jigStart(v);assert.equal(jigIntroBit(v.jigsaw,31),128);assert.equal(jigIntroBit(v.jigsaw,191),0);
  v.lessonFlags=255;assert(valid(copy(v)));v.lessonFlags=511;assert(valid(copy(v)));v.lessonFlags=512;assert(!valid(copy(v)));
 }
 // The guide uses a private board even during a live drag.
 for(const [picture,n] of [['carton',5],['tower',5],['bird',9],['lake',16]]){
  const v=fresh();jigStart(v,n,picture);const a=v.jigsaw;
  jigBegin(a);jigDown(a,jigHome(0,a),0);
  const before=copy(a),hand=jigHands.get(a),demo={...a};
  for(const step of jigGuideSteps(demo)){
   for(const t of [0,.9,1.3,1.8,step.duration-.1])jigGuideFrame(demo,step,t);
  }
  assert.deepEqual(copy(a),before);assert.equal(jigHands.get(a),hand);
  assert.equal(demo.done.length,jigKit(a)?n:3);
 }
 // The first missing required part gets three seconds at most. Neither
 // resuming mid-theft nor waiting for a second theft resets the allowance.
 {
  const v=fresh();cartonStart(v);let a=v.jigsaw;jigBegin(a);
  const take=id=>{
   jigPhase(a,'watch');tickJigsaw(v,.6);
   jigDown(a,jigHome(a.order.indexOf(id),a),0);jigMove(a,{x:180,y:90},30);
   assert.equal(a.phase,'lunge');
  };
  take(1);tickJigsaw(v,1);assert.equal(a.left,28.4);
  const back=()=>{jigReturn(a);tickJigsaw(v,.7);assert.equal(a.phase,'away')};
  tickJigsaw(v,.3);back();take(0);const before=a.left;
  tickJigsaw(v,1.3);assert.equal(a.left,before);assert(valid(copy(v)));
  a=v.jigsaw=copy(a);tickJigsaw(v,2.2);assert(Math.abs(a.left-(before-.5))<1e-6);
  back();take(0);const again=a.left;tickJigsaw(v,.7);assert.equal(a.left,again-.7);
  a.theftGrace=4;assert(!valid(v));
 }
 // Paper chase resets the house only once, even across save and reload.
 {
  const v=fresh();cartonStart(v);let a=v.jigsaw;
  jigBegin(a);
  function walls(){
   for(let id=0;id<3;id++){
    jigDown(a,jigHome(a.order.indexOf(id),a),0);
    jigUp(v,cartonKit[id],2000);
   }
   tickJigsaw(v,1.1);
  }
  walls();jigDown(a,paperBall,0,()=>.249);
  assert.equal(a.phase,'chase');assert(!jigCanMove(a));
  tickJigsaw(v,.8);draw(v);assert(valid(copy(v)));a=v.jigsaw=copy(a);
  const expired=copy(v);expired.jigsaw.left=.1;tickJigsaw(expired,1.7);assert.equal(expired.jigsaw.phase,'lost');assert(valid(expired));
  tickJigsaw(v,1.7);assert.equal(a.phase,'spectate');assert(!a.done.length);assert(valid(copy(v)));assert(v.log.some(line=>line.endsWith(diaryLines.play.cartonChase)));
  walls();jigDown(a,paperBall,0,()=>0);assert.equal(a.phase,'inside');tickJigsaw(v,.8);assert(!roofBlocked(a));
  cartonStart(v);a=v.jigsaw;chasePreview.add(a);jigBegin(a);tickJigsaw(v,1.3);jigDown(a,paperBall,0,()=>1);assert.equal(a.phase,'chase');
 }
 // Records follow the household and never include the countdown or inspection.
 {
  let v=fresh();
  const build=(id,count,seconds)=>{
   jigStart(v,count,id);const a=v.jigsaw;
   jigPhase(a,'countdown');tickJigsaw(v,jigCountdown);tickJigsaw(v,seconds);
   if(a.phase==='lost')return;
   jigPhase(a,'away');
   for(let i=0;i<count;i++){
    const slot=a.order.indexOf(i);
    jigDown(a,jigHome(slot,a),0);jigUp(v,jigCell(i,a),3000);
   }
   assert.equal(a.phase,'inspect');assert(valid(copy(v)));
   tickJigsaw(v,3);assert.equal(a.phase,'won');draw(v);
  };
  build('plane',8,22.4);assert.equal(v.buildTimes.plane,224);assert(v.jigsaw.newBest);
  v=copy(v);build('plane',8,27);assert.equal(v.buildTimes.plane,224);assert(!v.jigsaw.newBest);
  build('plane',8,13);build('plane',8,30);assert.equal(v.buildTimes.plane,130);
  build('lake',9,12);build('bird',9,11);build('lake',16,43);
  assert.equal(v.buildTimes['lake-9'],120);assert.equal(v.buildTimes['bird-9'],110);
  assert.equal(v.buildTimes['lake-16'],430);assert(valid(copy(v)));
  for(const bad of [null,[],{plane:-1},{plane:451},{tower:1.5},{'bird-8':30},{other:10}]){
   assert(!valid({...v,buildTimes:bad}));
  }
  const paid=fresh();assert(!towerStart(paid));
  assert(installGoods(paid,'small'));paid.deliveries[0].assemble=true;
  assert(valid(copy(paid)));advanceParcel(paid,10);assert(valid(copy(paid)));
  assert.equal(paid.jigsaw.picture,'tower');towerFinish(paid);delete paid.jigsaw;paid.scene='room';
  assert(!towerStart(paid));assert(!paid.buildTimes);assert(!installGoods(paid,'small'));assert(valid(copy(paid)));
 }
 // Auto-install at adoption skips the delivery animation, not the cat's inspection.
 for(const box of [false,true]){
  const v=adoptKitten('うみ','yarn','');
  assert(installGoods(v,'small','welcome',()=>box?0:.99));
  assert(towerStart(v,true));
  if(box){jigBegin(v.jigsaw);tickJigsaw(v,30);assert.equal(v.jigsaw.phase,'lost')}
  towerFinish(v);delete v.jigsaw;v.scene='room';
  assert.equal(v.flow.kind,'dawn');assert(!v.buildTimes);
  assert.equal(displayedGoods(v).tower,'small');assert(!watchingParcel(v));
  const x=copy(v);assert(valid(x));draw(x);
  tickFlow(x,flowLength.dawn);enterRoom(x);
  assert(goToFixture(x,'water'));
  for(let i=0;i<250&&!x.house.water;i++)tick(x,.02);
  assert(x.house.water);assert.equal(displayedGoods(x).tower,'small');
  assert.equal(activeParcel(x).box,box);assert.equal(activeParcel(x).watch,unboxTime.done);
  for(let i=0;i<500&&x.life.phase!=='inspection';i++)tick(x,.02);
  assert.equal(x.life.phase,'inspection');assert(valid(copy(x)));
  for(let i=0;i<500&&x.life.phase==='inspection';i++)tick(x,.02);
  assert.equal(x.life.phase==='goods-box',box);
  if(!box)assert.equal(goodsEvents[x.life.phase].item,'small');
  for(let i=0;i<550&&activeParcel(x);i++)tick(x,.02);
  assert(!activeParcel(x));assert.equal(displayedGoods(x).tower,'small');
  assert(valid(copy(x)));assert.deepEqual(x.claimedBonuses,['welcome']);
 }
 // Free welcome tower: one receipt across retries, save and dawn.
 {
  const v=adoptKitten('うみ','yarn','');
  assert(installGoods(v,'small','welcome'));
  towerStart(v,true);
  const play=(a,id,ms=2000)=>{
   jigDown(a,jigHome(a.order.indexOf(id),a),0);jigUp(v,jigCell(id,a),ms);
  };
  let a=v.jigsaw;
  assert(valid(copy(v)));jigBegin(a);tickJigsaw(v,30);assert.equal(a.phase,'lost');
  towerStart(v,a.dawn);a=v.jigsaw;jigBegin(a);tickJigsaw(v,1);
  play(a,2);assert(!a.done.length);
  play(a,0,40);assert.equal(a.phase,'lunge');tickJigsaw(v,1.3);
  assert.equal(a.phase,'carry');draw(v);assert(valid(copy(v)));
  const m=jigPose(a);jigDown(a,m,0);jigMove(a,{x:m.x+45,y:m.y},400);
  tickJigsaw(v,.8);
  for(let i=0;i<5;i++){
   play(a,i);assert.equal(a.done.length,i+1);draw(v);assert(valid(copy(v)));
  }
  assert.equal(a.phase,'inspect');tickJigsaw(v,2.5);draw(v);assert.equal(a.phase,'won');
  assert.equal(v.buildTimes.tower,31);assert(!towerStart(v));
  towerFinish(v);delete v.jigsaw;v.scene='room';
  assert(!towerStart(v));assert(!installGoods(v,'small'));assert.equal(v.buildTimes.tower,31);
  assert(valid(copy(v)));assert.equal(v.flow.kind,'dawn');assert(v.intro);
  assert.equal(displayedGoods(v).tower,'small');assert.equal(wallet(v).coins,16);
  assert.deepEqual(v.claimedBonuses,['welcome']);assert.equal(activeParcel(v).watch,unboxTime.done);
  const later=fresh();installGoods(later,'small','welcome');later.deliveries[0].assemble=true;
  for(let i=0;i<1000&&!later.jigsaw;i++)tick(later,.02);
  assert.equal(later.jigsaw.picture,'tower');assert(!later.jigsaw.dawn);assert(valid(copy(later)));
  towerFinish(later);delete later.jigsaw;later.scene='room';
  for(let i=0;i<200;i++)tick(later,.02);
  assert(!later.jigsaw&&valid(copy(later)));assert.equal(displayedGoods(later).tower,'small');
  console.log('Welcome tower, theft, retry, installation, dawn and deferred gift OK');
 }
 // Direction is measured per drag, independent of the number of move events.
 for(const stride of [2,50]){
  const v=fresh();beginPet(v,'more');
  const pass=(start,sign)=>{
   const pointer={};
   for(let d=0;d<50;d+=stride){
    const x=start+sign*d;
    backStroke(v,pointer,{x,y:218},{x:x+stride*sign,y:218});
   }
  };
  pass(258,-1);assert.equal(v.touch.bristle,1);tickPet(v,1.4);
  pass(160,1);assert(!v.touch.bristle);
  pass(258,-1);tickPet(v,1.4);tickPet(v,5);assert(!v.touch.bristle);
  for(let i=1;i<=3;i++){pass(258,-1);tickPet(v,1.4)}
  tickPet(v,4.8);pass(160,1);
  assert.equal(v.touch.bristle,2);assert.equal(v.touch.settle,5);
  assert.equal(v.touch.puff,1);
  tickPet(v,.5);assert.equal(v.touch.bristle,2);
  const cooling=v.touch.puff;assert(cooling>0&&cooling<1&&valid(copy(v)));
  pass(258,-1);assert.equal(v.touch.bristle,3);assert.equal(v.touch.puff,cooling);
  tickPet(v,.15);assert(v.touch.puff>cooling);
  tickPet(v,.3);assert.equal(tailPuff(v.touch,3,v.touch.timer,true),1);tickPet(v,.95);
  tickPet(v,5.25);assert.equal(v.touch.bristle,2);assert.equal(v.touch.settle,4.75);
  assert(valid(copy(v)));
  assert.equal(v.touch.puff,1);tickPet(v,.6);assert(Math.abs(v.touch.puff-.5)<.001);
  tickPet(v,4.15);assert.equal(v.touch.bristle,1);assert(!v.touch.puff);
  tickPet(v,5);assert(!v.touch.bristle&&!v.touch.settle);
  for(let i=1;i<=4;i++){
   pass(258,-1);assert.equal(v.touch.bristle,i);assert(valid(copy(v)));
   for(let n=0;n<(i===4?280:70);n++)tickPet(v,.02);
  }
  assert.equal(v.scene,'pet');assert.equal(v.touch.bristle,4);
  tickPet(v,1);assert.equal(v.scene,'pet');assert(valid(copy(v)));
  tickPet(v,.6);assert.equal(v.scene,'room');assert(!v.touch.bristle);
  assert.equal(v.diary.album[0].id,'sakanade');assert(valid(copy(v)));
  for(const f of v.diary.album[0].frames)drawContact(frameState(f,1));
 }
 for(const i of [9,11]){
  const v=fresh();assert(startGuest(v,i,()=>.05));guestStep(v,'open');guestStep(v,'receive');
  for(let n=0;n<160;n++)tick(v,.02);
  assert(valid(copy(v)));assert.equal(v.diary.album[0].id,'inspection');
  assert(v.diary.discovery&&!canAnnounce(v));
  const frames=v.diary.album[0].frames;
  assert(frameState(frames.at(-1),1).visit.t>=3.85);
  for(const f of frames)drawGuest(frameState(f,1));
  assert(guestStep(v,'bye'));assert(v.diary.discovery&&canAnnounce(v));
 }
 for(const result of inspectionResults){
  const v=fresh();installGoods(v,'mat','welcome',()=>result==='carton'?0:.9);
  advanceParcel(v,unboxTime.done);assert(tryGoods(v));v.deliveries[0].verdict=result;
  for(let n=0;n<480&&v.life.phase==='inspection';n++){
   tick(v,.02);
   if(n%10===0){assert(valid(copy(v)));draw(v)}
  }
  assert.equal(v.diary.album[0].id,'inspection');
  assert.equal(frameState(v.diary.album[0].frames.at(-1),1).previewVerdict,result);
 }
 console.log('Reverse strokes, cooldown, parcel inspection, deliveries and replays OK');
 const step=n=>{
  for(let i=0;i<Math.round(n*50);i++){
   tick(s,.02);
   if(i%10===0){draw(s);hud();assert(valid(s),JSON.stringify([s.scene,s.life.phase,s.house,s.diary.jobs]))}
  }
  draw(s);hud();assert(valid(s));
 };
 // The same room must be used by live events, trials and album playback.
 {
  const old=s;
  for(const [id,homes] of Object.entries(storyHomes)){
   const v=fresh();checks.find(c=>c.id===id).setup(v);
   assert(homes.includes(v.residence),id);
  }
  for(const home of homeIds)for(const age of Object.keys(growth))for(const furnished of [false,true]){
   s=fresh();s.residence=home;s.previewAge=age;
   if(furnished)s.goods={tower:'pole',bed:'dome',toy:'auto'};
   const layout=layoutFor(s);
   for(const phase of ['rain-drop','night-glass','window-cat','chatter']){
    s.life.phase=phase;s.life.time=2;
    drawRoom(s);
    const frame=copy(pose(s)),v=frameState(frame,s.day);
    assert.equal(v.residence,home);assert.deepEqual(v.goods,s.goods);
    drawRoom({...v,previewAge:age});
    if(furnished){
     assert(layout.tower-33>=curtainX(s)+26);
     if(home==='loft')assert(layout.tower-33>=layout.rail.right);
    }
   }
   for(let i=0;i<100;i++){
    const y=rainY(i/20,layout.window);
    assert(y>=layout.window.top+3&&y<=layout.window.sill-3);
   }
   if(['house','loft'].includes(home)){
    for(let x=360;x<720;x+=3)for(const y of [143,224,284]){
     const feet=y-floorLift(dwelling(s),{x,y});
     assert(feet>=110&&feet<=284);
    }
   }
  }
  s=fresh();s.goods={tower:'small',bed:'dome',toy:'mouse'};
  s.diary.reel=[pose(s)];assert(valid(copy(s)));
  s.goods.tower='pole';
  assert.equal(frameState(s.diary.reel[0],1).goods.tower,'small');
  s.diary.reel[0][36].tower='dome';assert(!valid(copy(s)));
  s=fresh();checks.find(c=>c.id==='furnished-balcony-watch').setup(s);
  prepareUntil(s,()=>s.life.time>2);
  assert(catHit({x:s.cat.x-15,y:layoutFor(s).rail.y-26}));
  assert(!catHit({x:s.cat.x,y:s.cat.y+6}));
  s=old;
  console.log('Six homes, three growth stages, furniture, clips, stairs and raised touch targets OK');
 }
 // Legacy homes have no receipt. Claiming, buying and moving are independent.
 {
  const legacy=fresh(),v=copy(legacy);
  assert(valid(v));assert.deepEqual(pendingBonuses(v),['welcome']);
  assert.equal(availableGrant(v,'mat'),'welcome');assert.equal(availableGrant(v,'medium'),'');
  for(const id of bonusCatalog.welcome.choices){
   const home=adoptKitten('うみ','yarn','');
   assert(installGoods(home,id,'welcome',()=>.9));assert(valid(copy(home)));
   assert.equal(availableGrant(home,id),'');assert.equal(wallet(home).coins,16);assert.equal(pendingBonuses(home).length,0);
   assert.equal(home.goods[goodsCatalog[id][0]],id);
  }
  assert(!installGoods(v,'pole','welcome'));
  assert(!installGoods(v,'pole'));
  assert.deepEqual(v,legacy);
  assert(installGoods(v,'small','welcome',()=>0));assert(valid(copy(v)));
  assert(!tryGoods(v));assert(!displayedGoods(v).tower);
  advanceParcel(v,unboxTime.done);assert(tryGoods(v));assert.equal(v.life.phase,'inspection');
  for(let i=0;i<800;i++){tick(v,.02);if(i%10===0){draw(v);assert(valid(v))}}
  assert(v.log.some(x=>x.includes(goodsStories['goods-box'][5])));
  restCat(v,3);
  assert(installGoods(v,'medium','',()=>.8));assert.equal(wallet(v).coins,4);
  assert(!installGoods(v,'mouse','welcome'));assert(!installGoods(v,'medium'));
  assert(installGoods(v,'mouse','',()=>.9));assert.equal(wallet(v).coins,1);
  assert(!installGoods(v,'mat'));assert.equal(v.goods.tower,'medium');
  assert(tomorrow(v,true));assert.equal(wallet(v).coins,7);
  assert(installGoods(v,'mat'));assert(valid(copy(v)));
  assert.deepEqual(v.goods,{tower:'medium',toy:'mouse',bed:'mat'});
  assert(!valid({...v,goods:{bed:'small'}}));assert(!valid({...v,claimedBonuses:['welcome','welcome']}));
  assert(!valid({...v,delivery:{id:'garbage',box:false}}));
  const another={name:'別のお祝い',choices:['dome'],eligible:home=>home.day>=2};
  bonusCatalog.second=another;
  try{
   assert(!pendingBonuses({...v,day:1}).length);
   assert.deepEqual(pendingBonuses(v),['second']);
   assert(installGoods(v,'dome','second'));assert(!pendingBonuses(v).length);
  }
  finally{delete bonusCatalog.second}
  for(const to of homeIds){
   const home=copy(v);home.budget.coins=50;
   if(homeId(home)!==to){
    assert(beginRelocation(home,to,'own'));home.relocation.stage='depart';arriveHome(home);
    assert.equal(homeId(home),to);assert.deepEqual(home.goods,v.goods);assert(!pendingBonuses(home).length);
   }
  }
  assert.equal(Object.keys(goodsCatalog).length,10);
  // Both the item on display and its replacement are reserved until unboxing.
  for(const [id,[slot]] of Object.entries(goodsCatalog)){
   const x=fresh();x.goods={[slot]:id};x.budget={...wallet(x),coins:100};
   const other=Object.keys(goodsCatalog).find(key=>key!==id&&goodsCatalog[key][0]===slot);
   assert.equal(goodsReason(x,id),'設置中');assert(!installGoods(x,id));
   assert(installGoods(x,other));const saved=copy(x);assert(valid(saved));
   assert.equal(goodsReason(x,id),'入れ替え中');assert.equal(goodsReason(x,other),'配送中');
   assert(!installGoods(x,id));assert(!installGoods(x,id,availableGrant(x,id)));
   assert(!installGoods(x,other));assert.deepEqual(copy(x),saved);
   x.deliveries[0].watch=unboxTime.done;x.deliveries[0].elapsed=unpack.ready;
   assert.equal(displayedGoods(x)[slot],other);assert.equal(goodsReason(x,id),'');
  }
  for(const [id,event] of Object.entries(goodsEvents)){
   const x=fresh();x.goods={[event.slot]:event.item||'small'};
   startStory(x,id);
   for(let i=0;i<550&&x.life.phase===id;i++){
    tick(x,.02);
    if(i%25===0){assert(valid(copy(x)),id);draw(x)}
   }
   assert(x.log.some(line=>line.includes(goodsStories[id][5])),id);
   assert(checks.some(c=>c.id===id&&c.group==='猫グッズ'),id);
  }
  for(const id of Object.keys(goodsCatalog)){
   const x=fresh();x.budget={...wallet(x),coins:100};x.life.pause=0;
   assert(installGoods(x,id,availableGrant(x,id),()=>0));
   const advance=n=>{for(let i=0;i<n;i++)tick(x,.02)};
   const slot=goodsCatalog[id][0];
   advance(20);assert(activeParcel(x).elapsed<unpack.open);assert(!displayedGoods(x)[slot]);
   advance(130);assert.equal(dist(x.p,cartonStand),0);assert(activeParcel(x).elapsed<unpack.open);assert.equal(x.cat.x,207);
   advance(65);assert(activeParcel(x).elapsed>unpack.open);assert(!displayedGoods(x)[slot]);
   advance(55);assert(x.cat.x<180);assert(!displayedGoods(x)[slot]);
   const restored=copy(x);assert(valid(restored));upgradeDiary(restored);
   assert.equal(watchingParcel(restored).watch,watchingParcel(x).watch);
   for(let n=0;n<125;n++)tick(restored,.02);
   assert.equal(displayedGoods(restored)[slot],id);assert(valid(copy(restored)));
   assert(valid(copy(x)));draw(x);
   advance(125);assert.equal(displayedGoods(x)[slot],id);assert.equal(x.life.phase,'rest');
   if(slot==='toy')assert(x.cat.x>240);
   assert.equal(x.p.x,restored.p.x);assert.equal(x.p.y,restored.p.y);
   for(let n=0;n<180&&x.life.phase==='rest';n++)advance(1);
   assert.equal(x.life.phase,'inspection');
   for(let n=0;n<500&&x.life.phase==='inspection';n++)advance(1);
   const entry=x.diary.album.find(e=>e.id==='inspection');
   assert(entry.frames.some(f=>Array.isArray(f[37])&&f[37][1]<50));
   assert(entry.frames.some(f=>Array.isArray(f[37])&&f[37][1]>500&&f[37][1]<600));
   assert.equal(x.life.phase,'goods-box');advance(3);
   {
    stopActivity(x);advance(1);assert(x.life.cartonLeft>1);
    advance(85);assert.equal(x.life.cartonLeft,undefined);assert(activeParcel(x));
    assert(valid(copy(x)));assert.equal(x.deliveries[0].story,'goods-box');
   }
   advance(200);assert.equal(x.life.phase,'goods-box');
   advance(365);assert.equal(x.life.phase,'rest');assert(x.life.cartonLeft>0);
   assert(!pendingDeliveries(x).length);advance(85);assert(!x.life.cartonLeft);
   assert.equal(x.life.openCarton,'plain');assert(valid(copy(x)));
   assert.equal(frameState(pose(x),x.day).life.openCarton,'plain');
  }
  {
   const x=fresh();x.budget={...wallet(x),coins:100};
   installGoods(x,'small','welcome',()=>.9);
   installGoods(x,'mouse','',()=>0);installGoods(x,'mat','',()=>.9);
   installGoods(x,'medium','',()=>.9);
   assert.deepEqual(x.deliveries.map(p=>p.id),['mouse','mat','medium']);
   assert(!valid({...x,deliveries:[x.deliveries[0],x.deliveries[0]]}));
   assert(!valid({...x,deliveries:[{id:'mat',box:false,story:'tower-up'}]}));
   const sequence=[];
   for(let i=0;i<4000&&pendingDeliveries(x).length;i++){
    const before=x.life.phase;tick(x,.02);
    if(x.life.phase!=='inspection'&&before==='inspection'&&goodsEvents[x.life.phase])sequence.push(x.life.phase);
   }
   assert.equal(sequence.length,3);assert.equal(sequence[0],'goods-box');
   assert.equal(goodsEvents[sequence[1]].item,'mat');assert.equal(sequence[2],'tower-step');
   const legacy=copy(x);legacy.delivery={id:'medium',box:false};assert(valid(legacy));
   assert(tryGoods(legacy));stopActivity(legacy);assert(tryGoods(legacy));
   assert.equal(legacy.life.phase,'tower-step');
  }
  console.log('Welcome awards, old saves, costs, replacement, relocation and all goods stories OK');
 }
 // The neck must overlap the head and the chest must reach the hiding edge,
 // even just after a snack takes calm past 100.
 for(const id of homeIds){
  const v=fresh();v.residence=id;
  dwelling(v).rooms.forEach((name,hide)=>{
   v.relocation={hide};
   const spot=homeSpot(v);
   Object.assign(v.relocation,{cat:spot,owner:v.p,target:v.p,stage:'shy',calm:96,reply:'snack',t:.4});draw(v);
   for(let n=0;n<=150;n++)for(const reply of [0,3,6]){
    const {edge,head,chest}=hidingPose(spot,n/100,reply);
    assert(chest-20<head+9&&chest+20>=edge);
    assert(head-16>=edge-64);
   }
  });
 }
 // Tool overlays share the room, but the scoop, lap and close-ups change view.
 {
  const v=fresh();
  for(const chore of ['vacuum','mop','scoop']){
   v.chore=chore;assert.equal(cameraView(v),chore==='scoop'?'tray':'room');
  }
  delete v.chore;
  for(const m of sitting){v.life.phase=m;assert.equal(cameraView(v),'lap')}
  v.scene='kitchen';
  for(const mode of kitchenModes){
   v.kitchen={...newKitchen(),mode};
   assert.equal(cameraView(v),['room','sweep'].includes(mode)?'kitchen':mode);
  }
  v.scene='pet';assert.equal(cameraView(v),'pet');v.finger=1;assert.equal(cameraView(v),'finger');
  v.napTouch={};assert.equal(cameraView(v),'nap-close');delete v.napTouch;
  v.scene='room';v.quiz={topic:'yesterday',phase:'act'};assert.equal(cameraView(v),'memory');
  delete v.quiz;v.relocation={stage:'tour'};assert.equal(cameraView(v),'relocation');
 }
 // Compare the final transform on the cat, ignoring the hand and props.
 {
  const state=fresh(),oldScale=g.scale,oldImage=g.drawImage;
  let scale,pose;
  g.scale=(x,y)=>{scale=[x,y]};
  g.drawImage=(image,...args)=>{
   if(image===sheet||image===groomSheet||image===pounceSheet)pose={scale,anchor:args.length===2?args:args.slice(4,6)};
  };
  try{
   for(const right of [true,false]){
    state.life.right=right;
    for(const phase of ['rest','wash','afterPetWash','swat']){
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
 // A raised rump must travel across the braced paws. One hind foot
 // carries the weight on each side. Neither the gaze nor the target drifts.
 {
  const oldOval=oval,oldPaw=paw,oldFace=face;
  let hip,toes,head;
  oval=(x,y,w,h,...rest)=>{if(w===25&&h===24)hip=x;oldOval(x,y,w,h,...rest)};
  paw=(x,y)=>toes.push([x,y]);
  face=(x,y)=>head=x;
  try{
   for(const right of [true,false])for(const n of [0,1]){
    const v=fresh();v.scene='toy';moveGrip(v,right?245:93,300);
    const a=v.toy;a.catches=n;
    const duration=wiggleTime(a),target=[a.x,a.y];
    prepareUntil(v,()=>a.phase==='wiggle');
    const swings=[];
    for(const f of [.25,.75,...(n?[]:[1.25,1.75])]){
     a.timer=duration*(.07+.78*f/(n?1:2));toes=[];hip=head=null;
     drawToy(v);
     assert.equal(head,-27);assert.deepEqual(toes.slice(2),[[-39,-7],[-11,-3]]);
     assert.equal(toes[hip>23?1:0][1],hip>23?-15:-21);
     swings.push(hip);
    }
    assert.deepEqual(swings,n?[36,10]:[36,10,36,10]);
    assert.deepEqual([a.x,a.y],target);
    prepareUntil(v,()=>a.phase==='jump');assert.deepEqual([a.target,a.land],target);
   }
  }finally{oval=oldOval;paw=oldPaw;face=oldFace}
 }
 // The face must rotate towards the chest on the left. During contact
 // the body crops cannot carry another face from the standing sprite.
 {
  const oldImage=g.drawImage,oldRotate=g.rotate,paintHead=careHead;
  let angle,heads;
  const drawn=[];
  careHead=(...args)=>{drawn.push(angle);paintHead(...args)};
  g.rotate=v=>angle=v;
  g.drawImage=(img,x,y,w,h,dx,dy)=>{
   if(img!==sheet)return;
   if(dx===-50&&dy===-83)heads.push(angle);
   else assert(x>=81||(x>=70&&y>=97)||y>=109,'standing crop overlaps the head or collar');
  };
  try{
   const v=extraState('rollOver');v.life.time=2;heads=[];lapPose(v);
   assert.equal(heads.length,0);assert.equal(drawn.length,1);assert(Math.abs(drawn[0]+Math.PI/2)<.04);
   for(const shift of [0,-3,-8]){
    heads=[];drawn.length=0;standingCloseup(shift,-1,true,-.15);assert.deepEqual(heads,[]);assert.deepEqual(drawn,[-.15]);
   }
   heads=[];drawn.length=0;underCouch(.1);assert.equal(heads.length,0);assert.equal(drawn.length,1);
  }finally{g.drawImage=oldImage;g.rotate=oldRotate;careHead=paintHead}
 }
 // Even when the hands miss or separate, neither wrist flips over.
 {
  const scale=g.scale,paint=cradleHand;
  let palms,mirrors;
  g.scale=(x,y)=>{if(Math.abs(x)===1.6)mirrors.push([x,y])};
  cradleHand=(...args)=>{palms.push(args);paint(...args)};
  function gap(result,t){
   palms=[];mirrors=[];
   drawHug({diary:{hug:{result,t}}});
   assert.deepEqual(mirrors,[[-1.6,1.6],[1.6,1.6]]);
   const [left,right]=palms;
   assert(left[0]<right[0]);assert.equal(left[1],right[1]);
   assert.equal(left[3],right[3]);return right[0]-left[0];
  }
  try{
   assert(gap('duck',.72)>gap('cuddle',.72));
   const middle=slipPose(2.85),flat=slipPose(3.97);
   assert(middle.hip>.9&&middle.chest<.3&&middle.head<.05);
   assert(flat.hy>230&&flat.px-flat.hx>120&&flat.run===0);
   assert(slipPose(4.95).run===1);
   assert(gap('slipOut',2.5)>gap('slipOut',1.8));
   assert.equal(gap('cuddle',2.5),gap('slipOut',1.8));
  }finally{g.scale=scale;cradleHand=paint}
 }
 // The resting arm is replaced, even when "look away" was selected.
 {
  const scale=g.scale,oldBlock=block,v=fresh();
  let turns,lowered;
  g.scale=(x,y)=>turns.push(x);
  block=(x,y,...args)=>{if(x===-10&&y===-19)lowered++;oldBlock(x,y,...args)};
  try{
   turns=[];seatedOwner(180,220,false);assert.deepEqual(turns,[-1,1]);
   for(const right of [false,true])for(const phase of Object.keys(touchNotes)){
    Object.assign(v.life,{phase,right,time:.4});v.cat=atSide(v.p,right);v.look=false;
    turns=[];lowered=0;human(v);roomHand(v);
    const facing=right?-1:1;
    assert.deepEqual(turns.slice(0,2),[facing,facing]);assert.equal(lowered,0);
   }
  }finally{g.scale=scale;block=oldBlock}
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
 // The paw rises above the wrist, while the elbow stays beside the ribs.
 for(let frame=0;frame<=60;frame++){
  const lift=frame/60;
  const left=clawPose(159,239,1,lift),right=clawPose(273,239,-1,lift);
  for(const key of ['u','wristX','elbowX'])assert(Math.abs(left[key]+right[key]-432)<1e-6);
  for(const a of [left,right]){
   assert(a.elbowY>=a.wristY&&a.wristY>a.v);
   assert(Math.abs(a.elbowX-216)>44);
   if(lift>.9)assert(a.elbowY-a.v>40);
  }
  assert(left.elbowX<=171&&right.elbowX>=261);
 }
 // Both paws swing outwards and return without following the recoiling player.
 for(const k of ['push','tuck','slap'])for(let i=0;i<=160;i++){
  const t=i/60,r=smooth(t,.96,scentHit)-smooth(t,1.52,1.91);
  const left=scentArm(159,239,1,k,t,false,r,0),right=scentArm(273,239,-1,k,t,false,r,0);
  for(const key of ['u','wristX','elbowX'])assert(Math.abs(left[key]+right[key]-432)<1e-6);
  assert(left.angle===-right.angle);
  if(t>=1.08&&t<1.12)assert(k==='tuck'?left.u>159:left.u<159);
  if(t>=2)assert(left.u===159&&left.v===239);
  const slap=scentArm(159,239,1,'slap',t,true,0,0);
  assert(Math.hypot(slap.wristX-slap.elbowX,slap.wristY-slap.elbowY)<65);
 }
 // Free sniff, including repeat taps and saved reactions, with and without a ticket.
 {
  const home=s;
  for(const [part,p,result] of [['nose',.69,'chomp'],['nose',.7,'sniffBack'],['nose',.99,'turn'],
   ['left',.1,'claw'],['right',.4,'push'],['left',.6,'tuck'],['left',.9,'pads']]){
   s=fresh('もなか');beginPet(s,'quiet');assert(startScent(s));
   assert.equal(progress(s.diary).available,0);
   assert(tryScent(s,part,p));assert.equal(s.scent.result,result);
   assert(!tryScent(s,part,p));tickScent(s,.9);s=JSON.parse(JSON.stringify(s));assert(valid(s));
   tickScent(s,.24);draw(s);assert.equal(topicFor(scentResponses[result][2]),'touch');assert.equal(progress(s.diary).happy,1);
   s=JSON.parse(JSON.stringify(s));tickScent(s,2);assert(valid(s));assert.equal(progress(s.diary).happy,1);
   assert.equal(s.diary.album.length,1);
   const first=s.diary.album[0];assert.equal(first.id,scentId(result));assert.equal(first.frames.length,28);
   assert.equal(frameState(first.frames[11],s.day).scent.part,part);
   assert(tryScent(s,part,.1));assert.equal(s.scent.result,'slap');
   tickScent(s,3);assert.equal(progress(s.diary).happy,2);assert.equal(s.diary.attempts.length,0);
   s.catTime+=11;assert(tryScent(s,part,p));assert.equal(s.scent.result,result);
   tickScent(s,3);assert.equal(s.diary.album.length,2);assert.equal(s.diary.album[0],first);
   s.scent.result='bad';assert(!valid(s));
  }
  s=fresh('もなか');beginPet(s,'quiet');startScent(s);
  tryScent(s,'right',0);tickScent(s,3);s.catTime+=12;tryScent(s,'nose',0);tickScent(s,3);
  assert.deepEqual(s.diary.album.map(e=>e.id),['scent-claw','scent-chomp']);
  assert(valid(JSON.parse(JSON.stringify(s))));
  s=home;
 }
 const seen=id=>s.diary.album.find(e=>e.id===id);
 function watchAll(){
  const before=JSON.stringify(s);
  activate('book');activate('album');
  for(let i=0;i<s.diary.album.length;i++){
   activate('view-'+i);
   assert.equal(menu,'view');
   for(let t=100;t<=Math.max(5000,viewing.e.frames.length*100+100);t+=100)playEntry(t);
   assert.equal(viewing.index,viewing.e.frames.length-1);
   activate('album');
  }
  if(s.diary.album.length){
   activate('view-0');activate('back');assert(!popup.open);assert(!viewing);
  }else activate('back');
  assert.equal(JSON.stringify(s),before);
 }
 activate('meet');activate('choose-shelf');$('playerGender').value='female';
 $('catname').value='そら';activate('begin');
 assert.equal(s.coatId,'tuxedo');assert.equal(s.adoption.gender,'female');assert(!popup.open);assert.equal(s.flow.kind,'dawn');step(5);activate('skip');
 {
  const home=s;
  s=copy(home);s.name='<そら>';s.log=['1日目　'+diaryLines.touch.punch];
  const before=JSON.stringify(s);
  book(true,'1');assert.match(popup.innerHTML,/data-act="catProfile"/);
  activate('catProfile');assert.equal(menu,'catProfile');
  assert.match(popup.innerHTML,/&lt;そら&gt;.*子猫.*1日目の朝.*棚の下/);
  assert(popup.innerHTML.includes(catSexLabel(s.adoption.catSex)));
  assert.match(popup.innerHTML,/黒白/);assert.doesNotMatch(popup.innerHTML,/<input|<select|空腹|性格|traits|experience/);
  activate('profileBack');assert.equal(menu,'book');assert(journalView.byKind);
  assert.match(popup.innerHTML,/value="1" selected/);assert.equal(JSON.stringify(s),before);
  delete s.adoption.catSex;
  activate('catProfile');assert.match(popup.innerHTML,/記録なし/);activate('back');assert.equal(menu,'book');close();
  s=fresh();book();assert.doesNotMatch(popup.innerHTML,/catProfile/);close();s=home;
 }
 assert.equal(s.house.box,'none');s.house.box='sealed'; // legacy opened-cushion fixture
 s.house.doorPlan='pass';s.house.boxPlan='nest';s.life.birdIn=-1;
 point(309,51);point(313,49);step(1.63);assert.equal(s.house.door,'open');
 assert.equal(progress(s.diary).points,1);restart();step(6);assert(seen('pass'));
 point(315,58);step(.2);assert.equal(s.house.door,'shut');assert.equal(s.diary.jobs.length,1);
 point(40,245);step(1.7);assert.equal(s.house.box,'unpacked');assert.equal(s.diary.jobs.length,1);
 restart();point(35,228);step(.26);assert.equal(s.house.box,'placed');
 assert.equal(progress(s.diary).available,1);assert(!s.diary.stamp.up);
 const houseBefore=s;s=fresh();seedPrints(s,119);complete(s,'food');assert(s.diary.stamp.up);
 currentStamp=null;starts.length=0;stampAudio(0);stampAudio(0);
 assert.deepEqual(Array.from(starts,row=>[...row]),[[2.85,audio.currentTime+rankBeat(s.diary),0]]);
 // The first frame after eating must play the attack even at low frame rates.
 for(const dt of [1/60,1/30,.1]){
  const v=fresh();seedPrints(v,37);v.scene='food';assert(serve(v));
  watchDiary(v,3);v.house.water=true;assert(complete(v,'water',1));s=v;
  watchDiary(s,10);const d=s.diary,beat=rankBeat(d);
  assert.equal(d.stamp.t,beat);starts.length=0;stampAudio(beat);assert.equal(starts.length,0);
  Object.assign(s,{meal:'done',outcome:'stayed',remaining:0});
  watchDiary(s,dt);assert.equal(d.stamp.t,beat+dt);
  stampAudio(beat);stampAudio(d.stamp.t);
  assert.deepEqual(Array.from(starts,row=>[...row]),[[2.85,audio.currentTime,0]]);
  currentStamp=null;starts.length=0;d.stamp.t=beat+.5;
  stampAudio(beat+.4);assert(Math.abs(starts[0][2]-.5)<1e-6);
 }
 s=houseBefore;
 restart();step(2);assert(!seen('nest'));assert.equal(s.house.box,'placed');
 activate('desk');step(2.5);assert(seen('nest'));assert.equal(s.diary.jobs.length,2);
 const first=JSON.stringify(seen('nest'));
 activate('card');assert.match(popup.innerHTML,/あと 17 個/);
 assert.match(popup.innerHTML,/data-act="sheet-info"/);activate('sheet-info');
 assert.match(popup.innerHTML,/data-act="sheet-role"/);activate('sheet-role');
 $('role').value='mother';$('role').onchange();assert.equal(s.diary.role,'mother');
 activate('sheet-info');assert.match(popup.innerHTML,/お母さん/);
 activate('back');watchAll();
 activate('pet');step(2);assert.match($('panel').innerHTML,/猫吸い/);
 {
  activate('scent');assert(s.scent);point(10,10);assert(!s.scent.part);
  for(const [part,x,y] of [['left',180,245],['right',253,245],['nose',216,185]]){
   const [cx,cy]=scentSpots[part];assert(Math.hypot(x-cx,y-cy)<1);
   for(const [other,[ox,oy]] of Object.entries(scentSpots))if(other!==part)assert(Math.hypot(cx-ox,cy-oy)>68);
  }
  point(253,245);assert.equal(s.scent.part,'right');point(216,185);assert.equal(s.scent.part,'right');
  step(3);assert.equal(progress(s.diary).available,1);assert.equal(progress(s.diary).happy,1);
  activate('scent-back');assert(!s.scent);restart();hud();
 }
 s.diary.ticket='escape';activate('sniff');step(1.5);activate('leave');
 assert.equal(progress(s.diary).available,1);assert.equal(s.scene,'room');
 activate('pet');step(2);activate('sniff');activate('lean');assert(!s.diary.sniff.tried);
 step(1.4);activate('lean');activate('lean');activate('leave');
 assert.equal(s.scene,'sniff');assert.equal(progress(s.diary).available,0);
 restart();step(2.1);assert(seen('escape'));activate('leave');step(1.3);assert.equal(s.diary.attempts.length,1);
 assert.equal(progress(s.diary).happy,1);assert.equal(progress(s.diary).points,5);
 console.log('Room taps, interrupted stamp, C7-B once, name, waiting, sniff withdrawal/refusal and replay OK');
 activate('food');step(5);activate('serve');step(4.4);assert.equal(progress(s.diary).points,6);
 assert.equal(s.house.door,'shut');step(14);assert.equal(s.meal,'done');assert(seen('stayed'));
 assert(s.diary.jobs.includes("1"+albumJob(5)));assert(tomorrow(s));assert.equal(progress(s.diary).points,8);assert.equal(s.house.box,'none');s.house.box='sealed'; // explicitly exercise a legacy save
 // Keep the day-two hallway test independent of unsolicited walk-in guests.
 s.guests.seed=3;assert.equal(atDoor(s),-1);
 step(9);s.house.doorPlan='through';s.house.boxPlan='nest';
 activate('door');step(12);assert(seen('through'));assert.equal(progress(s.diary).level,1);
 activate('box');step(2);activate('box');step(1.1);activate('desk');step(5);
 assert.equal(JSON.stringify(seen('nest')),first);assert.equal(s.diary.album.filter(e=>e.id==='nest').length,1);
 step(5);assert(!s.diary.discovery);restart();watchAll();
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
  if(id.startsWith('door')){point(310,53);step(12)}
  if(id.startsWith('box')){point(32,246);step(1.7);point(32,246);step(.7);activate('desk');step(6)}
  if(id.startsWith('smell')){step(1.4);activate('lean');step(.46);s=copy(s);step(2.1);activate('leave')}
  if(id.startsWith('hug')){step(1.05);s=copy(s);step(id==='hugResist'?3.05:2.65);activate('leave')}
  if(id==='sky'||id==='silentName')step(4.65);
  const expected={doorPass:'pass',doorThrough:'through',boxNest:'nest',boxIgnore:'ignore',smellBliss:'bliss',
   smellEscape:'escape',smellZen:'zen',hugDuck:'duck',hugRest:'cuddle',hugBelly:'bellyHug',hugResist:'resist',hugSlip:'slipOut',silentName:'silent',sky:'stare'}[id];
  assert(seen(expected),id);assert(seen(expected).frames.length>=10,id);
  if(expected==='stare')assert(seen(expected).frames.some(f=>f[8]==='dash'));
  if(expected==='zen')assert.equal(progress(s.diary).happy,2);
  watchAll();activate('retry');assert(!s.diary.album.length);activate('exit');
  assert.equal(localStorage.getItem(key),checkpoint);
 }
 console.log('All 14 daily trials, replay to end, retry and save isolation OK');
 const b={dataset:{act:'call'},closest(k){return k==='header'?null:b}};
 events.pointerdown({target:b,timeStamp:100});events.click({target:b,timeStamp:780});assert.equal(banner,'おいで〜。');
 events.pointerdown({target:b,timeStamp:900});events.click({target:b,timeStamp:920});assert.match(banner,/そら、/);
 events.pointerdown({target:b,timeStamp:970});events.click({target:b,timeStamp:990});assert.equal(banner,'おいでおいでおいで！');
 console.log('Short, held and repeated call dispatch OK');
 // Real input routes for the certificate, extended days and room episodes.
 let homeSave;
 const open=id=>{activate('lab');activate(id);homeSave=localStorage.getItem(key);assert(trial);assert(valid(s),id)};
 const done=()=>{assert(valid(s));watchAll();activate('exit');assert.equal(localStorage.getItem(key),homeSave)};
 const resumeCopy=()=>{
  const before=JSON.stringify(s);s=JSON.parse(before);
  assert(valid(s));resume(s,s.saved||1);assert(valid(s));draw(s);hud();
 };
 // Bound every 20 ms step, including animation boundaries and a save round trip.
 const followCat=(frames,maxStep)=>{
  for(let j=0;j<frames;j++){
   const before={...s.cat};tick(s,.02);
   assert(dist(before,s.cat)<=maxStep+1e-6,JSON.stringify([s.life.phase,before,s.cat]));
   if(j===Math.floor(frames/2)){
    const here={...s.cat};resumeCopy();assert.equal(dist(here,s.cat),0);
   }
  }
 };
 open('stampFood');assert.equal(menu,'card');assert.match(popup.innerHTML,/Lv.5 見習い下僕　19 \/ 20/);
 assert.match(popup.innerHTML,/あと 1 個で 一人前の下僕/);
 activate('back');activate('food');step(3);activate('serve');step(4.60);
 assert.equal($('badge').dataset.rankLabel,'見習い下僕 19/20');
 step(.84);assert.equal(stampFrame(s.diary,progress(s.diary)).filled,20);
 assert.equal($('badge').dataset.rankLabel,'一人前の下僕 0/20');
 let r=progress(s.diary);assert.equal(r.filled,0);assert.equal(r.level,6);assert.equal(r.points,120);
 assert(s.diary.stamp.up);assert.equal(s.diary.stamp.kind,'food');resumeCopy();step(1);
 assert(!complete(s,'food'));assert.equal(progress(s.diary).points,120);
 activate('card');activate('sheet-info');activate('sheet-6');
 activate('sheet-5');assert.match(popup.innerHTML,/20 \/ 20/);activate('sheet-6');
 assert.match(popup.innerHTML,/0 \/ 20/);activate('back');step(3);assert.equal($('badge').dataset.rankLabel,'一人前の下僕 0/20');done();
 open('stampBox');activate('back');point(42,249);step(1.91);
 assert.equal(progress(s.diary).points,121);assert.equal(progress(s.diary).filled,1);assert(s.diary.stamp.up);
 resumeCopy();step(4);assert.equal(progress(s.diary).level,6);done();
 for(const [jobs,expected,level] of [[['1food'],2,1],[['1food','1door'],3,2],[['1food','1door','1box','2door'],6,5],[['1food','1door','1box','2door','2food','2box'],10,6]]){
  const old=fresh();old.day=2;old.diary.jobs=jobs;
  if(jobs.includes('2door'))old.house.door='through';
  if(jobs.includes('2box'))old.house.box='nest';
  delete old.diary.mornings;delete old.diary.legacy;
  for(const k of ['water','tray','scuffs','sand'])delete old.house[k];
  assert(valid(old));resume(old,10);assert(valid(old));
  assert.equal(progress(old.diary).points,expected);assert.equal(progress(old.diary).level,level);
  resume(old,30);assert.equal(progress(old.diary).points,expected);
 }
 open('stayed');step(5);activate('food');step(4.9);activate('serve');step(18);
 function openDayReview(){
  // The harness ticks the simulation but keeps the browser clock frozen.
  const now=performance.now;performance.now=()=>now()+500;
  try{
   hud();assert(dayEnabled());
   if(workInfo(s).place==='休日'&&workClock(s)<1020){
    assert.match($('panel').innerHTML,/data-act="day"[^>]*>時間を進める/);
    activate('day');assert.equal(menu,'holiday');activate('holiday-review');
   }else{
    assert.match($('panel').innerHTML,/data-act="day"[^>]*>今日のまとめ/);
    activate('day');
   }
   assert.equal(menu,'day');assert(popup.innerHTML.includes(s.day+'日目　今日のまとめ'));
  }finally{performance.now=now}
 }
 assert.equal(s.meal,'done');openDayReview();
 assert(!popup.innerHTML.includes('昨日'));assert(popup.innerHTML.includes(records.stayed));
 assert.match(popup.innerHTML,/3日目の朝/);
 assert(!popup.innerHTML.includes('迎えに来た'));
 activate('next');step(11);assert.equal(s.day,3);assert.equal(s.diary.mornings,2);assert.equal(s.prior,'stayed');
 for(let day=3;day<=30;day++){
  assert.equal(s.day,day);s.p={...side};s.scene='food';assert(serve(s));step(15);assert.equal(s.meal,'done');
  openDayReview();assert(popup.innerHTML.includes((day+1)+'日目の朝'));
  activate('back');assert.equal(s.day,day);assert(!s.flow);
  if(day!==30)assert(tomorrow(s,true));
 }
 resumeCopy();assert(s.diary.jobs.includes('10food'));assert.equal(progress(s.diary).points,87);
 activate('book');assert.match(popup.innerHTML,/30日目/);assert(!popup.innerHTML.includes('目　器にご飯'));activate('back');done();
 console.log('Legacy ranks, meal credit, 19/20, overflow across sheets, real day 3 and 30 days OK');
 open('lapTest');step(1.5);assert(seen('lap'));point(150,173);assert.equal(menu,'rise');
 stepVisualOnly();
 function stepVisualOnly(){const before=JSON.stringify(s);hud();draw(s);assert.equal(JSON.stringify(s),before)}
 activate('riseNo');assert(inLap(s));s.saved=1000;resume(s,1001);assert(inLap(s));
 point(150,173);
 const lapStart={...s.cat},seat={...s.p};activate('riseYes');
 assert.equal(s.life.phase,'lapDown');assert.equal(dist(lapStart,s.cat),0);
 followCat(12,2);assert(lapLift(s.life.time)>30);assert.equal(dist(seat,s.p),0);
 followCat(11,2);assert.equal(s.life.phase,'rest');assert(dist(s.cat,s.life.goal)<1e-6);
 step(1.52);assert(!inLap(s));assert.equal(s.p.x,150);done();
 open('topLap');step(.8);assert(!roomActions().includes('data-act="book"'));
 activate('book');assert.equal(menu,'book');assert(inLap(s));close();step(.4);activate('standUp');assert.match(popup.innerHTML,/▶　いいえ/);activate('riseNo');assert(inLap(s));
 activate('standUp');activate('riseYes');assert(!inLap(s));done();
 open('rollOver');step(2.1);assert(seen('belly'));done();
 open('lightKnees');point(160,200);step(1.6);assert(!popup.open);assert.equal(s.p.x,160);done();
 // An ordinary refusal keeps the idle coat and feet, even at full retreat.
 {
  open('cross');stroke(s,100);assert.equal(s.touch.phase,'refuse');
  const originalCat=cat,originalShadow=shadow;
  let pose,floor;
  try{
   cat=(...args)=>{pose=args};shadow=x=>{floor=x};
   for(const [travel,t,back] of [[0,0,0],[31,0,6],[100,.8,12],[100,1.09,6],[100,1.38,0]]){
    for(let frame=0;frame<8;frame++){
     const view={...s,catTime:frame/3,touch:{...s.touch,travel,timer:t}};
     pose=floor=undefined;drawContact(view);
     assert.deepEqual(pose,[204+back,291,frame,1.85]);
     assert.equal(floor,194+back);
    }
   }
  }finally{cat=originalCat;shadow=originalShadow}
  done();
 }
 // The jaw follows the sprite, never the hand, across the whole bite.
 for(const id of ['bite','nip']){
  open(id);stroke(s,s.touch.limit);assert.equal(s.touch.phase,id);
  const originalCat=cat,originalFace=biteFace;
  let head,jaw;
  try{
   cat=x=>{head=x};biteFace=x=>{jaw=x};
   for(const t of [0,.08,.16,.25,.4,.52]){
    s.touch.timer=t;head=jaw=undefined;drawContact(s);
    assert.equal(jaw,head-(id==='nip'?58:55));
    if(id==='nip')assert.equal(jaw,146);
   }
  }finally{cat=originalCat;biteFace=originalFace}
  done();
 }
 open('topBite');assert.equal(biteThought(progress(s.diary).level),'ありがとうございます');done();
 // The caption and the first footfall share a frame. Redraws do not replay it.
 {
  const savedEffects=settings.effects;
  for(const enabled of [true,false]){
   open('hugDuck');settings.effects=enabled;starts.length=0;
   s.diary.hug.t=.559;hud();assert.equal($('say').textContent,'そっと両手を伸ばした。');
   assert.equal(starts.length,0);
   s.diary.hug.t=.56;hud();assert.equal($('say').textContent,s.name+'は にげだした！');
   assert.equal(starts.length,+enabled);
   if(enabled){
    const data=touchBuffers.get('escapeA').samples;
    assert.equal(data.length,14400);
    for(const t of [0,.158,.316,.474]){
     const i=Math.round(t*24000);
     assert(data.slice(i,i+240).some(v=>Math.abs(v)>.1));
     assert(data.slice(i+2880,i+3020).every(v=>Math.abs(v)<.01));
    }
   }
   hud();step(.65);activate('round');hud();assert.equal(starts.filter(([duration])=>duration===.6).length,+enabled);
   done();
   open('hugSlip');starts.length=0;
   s.diary.hug.t=2.119;hud();assert.equal($('say').textContent,'……ん？');
   assert.equal(starts.length,0);
   s.diary.hug.t=2.12;hud();assert.equal($('say').textContent,s.name+'は えきたいになった！');
   assert.equal(starts.length,+enabled);
   if(enabled){
    const data=touchBuffers.get('toroC').samples;
    assert.equal(data.length,44400);
    assert(data.slice(0,480).some(v=>Math.abs(v)>.05));
    assert.equal(starts[0][0],1.85);
   }
   hud();step(1.9);assert.equal(starts.filter(([duration])=>duration===1.85).length,+enabled);
   done();
  }
  settings.effects=savedEffects;
 }
 for(const x of [26,335]){
  open('hugRound');s.p.x=x;s.look=false;step(1.25);
  s.cat.x=x===26?60:300;s.cat.y=168;
  const escapeStart={...s.cat};activate('round');assert.equal(dist(s.cat,escapeStart),0);
  followCat(15,6);assert(dist(escapeStart,s.cat)>80);hud();assert.equal($('say').textContent,s.name+'は にげだした！');
  step(1.2);assert.equal($('say').textContent,'');assert(!seen('around'));
  step(1.1);assert.equal($('say').textContent,'しかし、まわりこまれてしまった！');
  assert.equal(s.life.right,s.p.x>s.cat.x);assert.equal(s.p.y,s.cat.y);
  assert.equal(Math.abs(s.p.x-s.cat.x),48);
  step(2.4);assert(seen('around'));assert.equal(s.cat.x,x<180?43:313);done();
 }
 open('hugRound');step(1.25);
 const nearStop={...s.cat};activate('round');
 assert.equal(dist(nearStop,s.cat),0);assert(dist(nearStop,detourStop(s.life))>=55);
 followCat(20,6);step(1.05);
 point(175,254);step(4);assert(!seen('around'));done();
 for(const id of ['leftPaw','rightPaw']){
  open(id);step(.28);assert.equal(s.life.phase,'checkpoint');resumeCopy();step(1.68);assert(seen('checkpoint'));assert(!s.target);done();
 }
 // Accept on release at the actual ball, including as it is pulled away.
 // A drag, a cancellation or an invitation which just elapsed is a miss.
 {
  const ballTap=()=>{const {x,y}=rollBallPose(s);return {clientX:x,clientY:y,pointerId:6,timeStamp:80,preventDefault(){}}};
  activate('jump-ball-invite');step(2);
  const p=ballTap();stage.onpointerdown(p);stage.onpointercancel(p);
  stage.onpointerdown(p);stage.onpointermove({...p,clientX:p.clientX+22});stage.onpointerup(p);
  assert.equal(dojoOffer(s),'rollBall');assert(!s.match);
  step(challengeDuration-2.3);const take=ballTap();
  stage.onpointerdown(take);stage.onpointerup(take);assert(s.match?.receive);
  activate('check-retry');step(challengeDuration-.1);
  const late=ballTap();stage.onpointerdown(late);step(.2);stage.onpointerup(late);
  assert(!s.match&&!dojoOffer(s));activate('exit');
 }
 for(const [id,phase] of [['dojo-gate','gateDuel'],['dojo-chase','chaseDuel'],['dojo-again','againDuel'],['dojo-kick','kickDuel']]){
  activate('jump-'+id);assert.equal(currentCheck.id,id);resumeCopy();
  prepareUntil(s,()=>dojoOffer(s));assert.equal(dojoOffer(s),phase);
  resumeCopy();assert.match($('panel').innerHTML,/勝負を受ける/);
  const start={...s.p},cat={...s.cat},jobs=s.diary.jobs.length;
  activate('acceptDuel');assert.equal(s.match.phase,'ready');resumeCopy();
  activate('leave');assert.equal(s.scene,'room');assert.equal(dist(s.cat,cat)+dist(s.p,start),0);
  assert.equal(s.diary.jobs.length,jobs);assert(!s.match);
  activate('check-retry');prepareUntil(s,()=>dojoOffer(s));
  activate('passDuel');assert(!dojoOffer(s)&&!s.match);assert(valid(s));
  if(id==='dojo-gate'){step(1);assert.equal(s.p.y,284)}
  activate('check-retry');prepareUntil(s,()=>dojoOffer(s));step(challengeDuration+.1);
  assert(!dojoOffer(s)&&!s.match);assert(valid(s));activate('exit');
 }
 open('againTest');point(195,262);step(3);assert(seen('again'));done();
 {
  const random=Math.random;
  try{
   for(const [pick,roll,expected] of [[.54,.54,'underSofa'],[.54,.55,'watchFeet'],[.55,.1,'']]){
    const v=fresh(); v.p={x:234,y:212};
    Object.assign(v.life,{round:3,pause:.03,birdIn:-1});
    Math.random=()=>pick;
    tick(v,.02);assert(!v.house.hiddenOnce);
    tick(v,.02);assert(v.house.hiddenOnce);
    assert.equal(v.life.phase==='chaseStart',!!expected);
    if(expected){
     Math.random=()=>roll;
     for(let i=0;i<100&&!isHidden(v);i++)tick(v,.02);
     assert.equal(v.life.phase,expected);assert(valid(v));
    }
    restCat(v,.01);Math.random=()=>.1;tick(v,.02);
    assert.notEqual(v.life.phase,'chaseStart');
   }
  }finally{Math.random=random}
 }

 {
  // Tap the sofa, not just the scripted approach. The two endings must stay exclusive.
  open('scratchTest');s.house.scuffs=true;point(32,85);step(1.44);
  assert.equal(s.life.phase,'scratch');assert(s.p.x>97);
  assert.equal(scratchStroke(.15),0);assert.equal(scratchStroke(.26),1);
  assert.equal(scratchStroke(1.39),-1);assert.equal(scratchStroke(1.80),0);
  step(1);assert(seen('caught')&&!seen('clue'));assert(!showClue(s));
  assert.equal($('albumToast').dataset.sofa,'yes');
  assert(s.house.scuffs);watchAll();step(2.4);assert(!isHidden(s));done();
  open('scratchTest');step(5.3);followCat(18,2.25);assert.equal(s.life.phase,'sofaExit');
  assert(s.cat.x>54&&s.cat.x<128);assert(!showClue(s));
  point(32,85);step(1.12);assert(showClue(s));assert(s.p.y>190);
  assert.match($('say').textContent,/ソファに爪の跡/);
  assert(seen('clue')&&!seen('caught'));watchAll();
  step(discoverySeconds);assert(!showClue(s)&&s.house.scuffs);done();
  open('tailTest');step(6.96);followCat(6,2);assert.equal(s.life.phase,'sideJump');
  assert(!isHidden(s));assert(s.cat.y>99&&s.cat.y<120);followCat(12,2);assert.equal(s.cat.y,124);
  watchAll();done();
 }
 open('tailTest');step(1.42);assert(seen('tail'));point(48,92);step(3.4);assert(seen('sideJump'));done();
 open('scratchTest');step(1.1);assert(isHidden(s));point(56,92);step(2.9);assert(seen('caught'));assert(!seen('clue'));done();
 open('scratchTest');step(5.65);assert(s.house.scuffs);assert(!seen('clue'));point(64,92);step(1.8);assert(seen('clue'));assert(!seen('caught'));done();
 console.log('Lap choice, away/roll, top rank, hugging, ankle on both sides, encore, seen vs inferred scratching OK');
 open('waterTest');step(3);assert(s.house.water);assert.equal(progress(s.diary).points,1);activate('water');step(.4);assert.equal(progress(s.diary).points,1);done();
 {
  open('trayClean');step(1.6);
  const grip=(x,y)=>{const p=scoopHandle({x,y});return {clientX:p.x+8,clientY:p.y-5,pointerId:71,preventDefault(){}}};
  stage.onpointerdown(grip(57,222));assert(press.grip);assert.equal(s.house.bits,7);
  // Passing a clump with the finger alone must not collect it.
  stage.onpointermove(grip(111,135));assert.equal(s.house.bits,6);
  stage.onpointermove(grip(111,148));assert.equal(s.house.bits,6);
  stage.onpointercancel({pointerId:71});assert(!press);
  stage.onpointerdown(grip(111,148));assert(press.grip);
  stage.onpointermove(grip(247,183));assert.equal(s.house.bits,4);
  stage.onpointermove(grip(147,224));assert.equal(s.house.bits,0);
  stage.onpointerup(grip(147,224));assert(!s.house.raked);
  stage.onpointerdown(grip(147,224));assert(press.grip);
  stage.onpointermove(grip(60,179));assert(!s.house.tray);
  stage.onpointerup(grip(286,179));assert(s.house.tray);assert(!s.chore&&!press);
  assert.equal(progress(s.diary).points,2);resumeCopy();done();
 }
 {
  const fed=()=>{
   const m=fresh('あん','','either');m.scene='food';m.p={...side};serve(m);tick(m,.02);
   assert(m.diary.stamp&&m.meal==='eat');return m;
  };
  for(const id of ['door','box','seat','water']){
   const m=fed();if(id==='box')m.house.box='sealed'; // preserved legacy parcel
   assert(['box','door'].includes(id)?inspect(m,id):goToFixture(m,id));
   assert(valid(copy(m)));prepareUntil(m,()=>!m.action);
   if(id==='box'){assert(inspect(m,id));prepareUntil(m,()=>!m.action)}
   assert.equal(m.house[id==='seat'?'seated':id],({door:'open',box:'placed'})[id]??true);
   assert(valid(copy(m)));assert.equal(m.life.phase,'rest');
   prepareUntil(m,()=>m.meal==='done');assert(valid(copy(m)));
  }
  const m=fed();m.nature='playful';newFeeling(m,'open');
  assert(nameCall(m,.4));assert.equal(m.house.reply.kind,'approach');assert(valid(copy(m)));
  tick(m,.1);assert(dist(m.cat,bowl)>0);prepareUntil(m,()=>m.meal==='eat');assert.deepEqual(m.cat,bowl);
  newFeeling(m,'cross');nameCall(m,.4);assert.equal(m.house.reply.kind,'look');
  m.nature='sensitive';mealReply(m,'hey',.4);assert.equal(m.house.reply.kind,'startle');
  prepareUntil(m,()=>m.meal==='eat');nameCall(m,.98);assert(!m.house.reply);
  const v=fed();v.house.sand=[{x:210,y:220}];assert(goToFixture(v,'tray'));
  assert.equal(v.chore,'vacuum');assert(valid(copy(v)));
  prepareUntil(v,()=>v.meal==='done');assert(valid(copy(v)));cleanAt(v,{x:210,y:220});assert(valid(copy(v)));
  const k=fed(),stamp=k.diary.stamp.t;assert(enterKitchen(k));cook(k);
  assert(k.kitchen.alone&&valid(copy(k)));assert(replayKitchen(kitchenPose(k.kitchen)).alone);
  prepareUntil(k,()=>k.kitchen.phase==='safe');assert(k.remaining<7);assert(valid(copy(k)));
  prepareUntil(k,()=>k.meal==='done');assert(valid(copy(k)));assert.equal(k.diary.stamp.t,stamp);
  leaveKitchen(k);assert.deepEqual(k.cat,bowl);tick(k,.1);assert(k.diary.stamp.t>stamp);
  assert(beginRelocation(k,homeId(k),'tour'));assert(!canStamp(k));assert(valid(copy(k)));
  const waiting=fed();waiting.look=false;waiting.gaze='look';enterKitchen(waiting);tick(waiting,.1);
  assert.equal(waiting.meal,'pause');leaveKitchen(waiting);assert.match(housingBlock(waiting),/視線/);
  const joining=fed();assert.match(housingBlock(joining),/ごはん/);
  enterKitchen(joining);prepareUntil(joining,()=>!joining.kitchen.alone);
  assert.equal(joining.meal,'done');assert(valid(copy(joining)));
  const record=fresh();complete(record,'food',0);record.day++;complete(record,'food',-1);
  assert.match(sniffGuide(progress(record.diary)),/ごはん」以外/);
  const today=careFront(record.diary,progress(record.diary),record.day);
  assert.match(today,/ごはん　完了.*0個/);
  assert.doesNotMatch(today,/ごはんを出した|＋1/);
  complete(record,'water',0);assert.equal(progress(record.diary).available,1);
  complete(record,'door',0);assert.equal(progress(record.diary).sniffNeeded,2);
  const race=fed();race.kitchen=newKitchen();race.kitchen.phase='reach';beginRace(race.kitchen,2);
  assert(enterKitchen(race));tick(race,.1);assert(race.kitchen.pausedRun&&valid(copy(race)));
  const paused=copy(race);prepareUntil(paused,()=>!paused.kitchen.alone);
  assert(valid(copy(paused)));assert.match(kitchenPanel(paused.kitchen),/運動会を再開/);
  tick(paused,.1);assert.equal(paused.kitchen.pausedRun.t,0);
  leaveKitchen(race);assert.equal(race.kitchen.run.t,0);assert(valid(copy(race)));
  const a=fed();assert(enterKitchen(a));leaveKitchen(a);
  Object.assign(a.kitchen,{phase:'floor',prints:[{x:169,y:210}]});beginMop(a);
  assert.equal(a.chore,'mop');assert(valid(copy(a)));cleanAt(a,{x:169,y:210});assert(valid(copy(a)));
  a.residence='garden';a.house.paper=true;storyAction(a);assert(!a.house.paper);assert.equal(a.life.phase,'rest');
  console.log('Owner actions during meals, temperament, kitchen, delayed stamps and tour OK');
 }
 {
  flehmenDefaults.tray=100;
  const v=fresh();v.cat={...bowl};v.meal='done';v.remaining=0;v.outcome='stayed';
  arrive(v,'tray');assert.equal(v.chore,'scoop');assert(!v.house.flehmen);assert.deepEqual(v.cat,bowl);
  for(const range of ['near','far','either']){
   const m=fresh('あん', '',range);m.scene='food';m.p={...side};serve(m);
   assert(goToFixture(copy(m),'seat'));assert(goToFixture(m,'tray'));assert(valid(copy(m)));
   prepareUntil(m,()=>!!m.chore);assert.equal(m.chore,'scoop');assert(!m.house.flehmen);
   const left=m.remaining;
   for(let i=0;i<60;i++)tick(m,.02);
   if(range==='near')assert.equal(m.meal,'watch');else assert(m.remaining<left);
   cleanAt(m,clumps[0]);assert(valid(copy(m)));
   const w=copy(m);resume(w,w.saved||1);assert.equal(w.house.bits,6);
   for(const q of clumps)cleanAt(w,q);
   cleanAt(w,{x:299,y:179},{x:55,y:179});
   assert(cleanTrayView(w)&&valid(copy(w)));assert(!w.house.flehmen);
   for(let i=0;i<100;i++)tick(w,.02);
   assert(!cleanTrayView(w));assert.notEqual(w.life.phase,'toTray');
   assert(valid(copy(w)));
   for(let i=0;i<1600&&w.meal!=='done';i++)tick(w,.02);
   assert.equal(w.meal,'done',range);
   assert.equal(w.life.phase,'toTray');assert(!cleanTrayView(w));assert.deepEqual(w.cat,bowl);
   assert(valid(w));prepareUntil(w,()=>w.life.phase==='relief');
   assert.equal(w.diary.jobs.filter(j=>j==='1tray').length,1);
  }
  const slow=fresh();slow.meal='eat';slow.remaining=.3;slow.range='either';slow.cat={x:301,y:245};
  arrive(slow,'tray');assert(!slow.house.flehmen);
  prepareUntil(slow,()=>slow.meal==='done');assert.equal(slow.chore,'scoop');assert(valid(slow));
  const near=fresh();near.intro=false;near.cat={x:308,y:230};
  arrive(near,'tray');assert.equal(near.house.flehmen.kind,'tray');
  flehmenDefaults.tray=0;
 }
 for(const id of ['trayMess','trayClean']){
  open(id);step(1.6);assert.equal(s.chore,'scoop');point(111,135);assert.equal(s.house.bits,6);hud();assert.match(stage.getAttribute('aria-label'),/残り 2/);
  activate('putAway');resumeCopy();point(324,239);step(.3);assert.equal(s.chore,'scoop');
  point(247,183);point(147,224);assert.equal(s.house.bits,0);resumeCopy();assert.match(stage.getAttribute('aria-label'),/ならそう/);
  drawLive(100);assert.equal(lastView,'tray');
  stage.onpointerdown({clientX:55,clientY:179,pointerId:6,preventDefault(){}});
  stage.onpointermove({clientX:299,clientY:179,pointerId:6});
  assert(!s.chore);assert(s.house.tray);assert.equal(progress(s.diary).points,2);
  drawLive(120);assert.equal(lastView,'tray');assert.equal(s.diary.stamp.t,0);
  step(1.2);assert(cleanTrayView(s));assert.match($('say').textContent,/砂をならした。.*肉球 ＋2/);
  assert.equal($('badge').dataset.rankLabel,'飼い主 2/20');
  assert.match($('badge').getAttribute('aria-label'),/20個中2個/);
  stage.onpointerdown({clientX:55,clientY:179,pointerId:7,preventDefault(){}});assert(!press);
  step(.16);drawLive(1480);assert.equal(lastView,'room');assert.equal(blend.start,1480);
  drawLive(2100);assert(blend);drawLive(2350);assert(!blend);
  assert(s.diary.stamp.t>=1.3);assert.equal(progress(s.diary).points,2);
  prepareUntil(s,()=>s.life.phase==='relief');step(3);resumeCopy();
  assert.equal(s.house.highSeat,id==='trayMess');assert.equal(s.house.sand.length,0);
  prepareUntil(s,()=>s.life.phase==='digging');assert(!s.diary.stamp);step(2.6);
  assert.equal(s.house.sand.length,0);assert(!offerVacuum());resumeCopy();step(1.7);
  assert.equal(s.house.sand.length,id==='trayMess'?spray.filter(q=>q.land<=s.life.time).length:0);
  assert.equal(offerVacuum(),id==='trayMess');
  if(id==='trayMess'){
   const early=copy(s);
   assert(early.house.sand.length>0&&early.house.sand.length<spray.length);
   assert(goToFixture(early,'tray'));assert.equal(early.chore,'vacuum');
   assert.equal(early.house.sand.length,spray.length);assert(valid(copy(early)));
   const work=s.work;
   s.work={phase:'shift',desk:{office:false}};assert(!offerVacuum());
   s.work.desk.office=true;assert(!offerVacuum());s.work=work;
  }
  resumeCopy();
  step(3.3);assert(seen('dashOut'));assert.equal(s.house.sand.length,id==='trayMess'?30:0);
  if(id==='trayMess'){
   resumeCopy();
   assert.equal(new Set(s.house.sand.map(p=>p.x+','+p.y)).size,30);
   assert.equal(frameState(pose(s),s.day).house.sand.length,30);
   hud();assert(offerVacuum());assert(!$('roomTools').hidden);
   assert.match($('panel').innerHTML,/data-act="visit-menu"/);
   activate('tray');assert.equal(s.chore,'vacuum');
   for(const q of spray)if(s.chore)point(floorHandle(q).x,q.y-96);
   assert(!s.chore);assert.equal(s.house.sand.length,0);
   hud();assert(!offerVacuum());assert(!$('panel').innerHTML.includes('data-act="tray"'));
  }
  done();
 }
 // Route thresholds, both approaches, and interrupted sleep are independent
 // of the tray posture and the presence of scattered sand.
 assert.deepEqual([.1,.35,.65,.85].map(afterTrayRoute),trayRoutes);
 for(const route of ['direct','viaDash']){
  let v=extraState('trayClean');
  checkTray(v);v.house.trayRoute=route;v.house.bowlNap=true;
  prepareUntil(v,()=>v.life.phase==='bowlScratch');
  v=JSON.parse(JSON.stringify(v));assert(valid(v));
  prepareUntil(v,()=>v.life.phase==='bowlSleep'&&v.life.time>4);
  assert(valid(v)&&v.diary.album.some(e=>e.id==='bowlNap'));
  v=JSON.parse(JSON.stringify(v));resume(v,Date.now());
  prepareUntil(v,()=>v.life.phase==='rest');
  assert(valid(v)&&dist(v.cat,scratchBowl)>45);
 }
 // Exercise the real idle choice, including a prior tray outcome.
 {
  const random=Math.random;
  try{
   {
    const v=fresh();v.life.birdIn=-1;v.life.pause=0;
    v.cat={x:180,y:234};v.p={x:278,y:282};
    const rolls=[.7,.05];Math.random=()=>rolls.shift()??.5;
    tick(v,.02);assert.equal(v.life.phase,'wormRoll');
    for(const [i,t] of [1.9,3.7,5.6].entries()){
     const sign=i%2?-1:1;
     assert.equal(wormTurn(t-.85),sign);
     assert(Math.abs(wormTurn(t))<.001);
     assert.equal(wormTurn(t+.85),-sign);
    }
    const dir=v.life.right?1:-1;
    for(const [until,dx] of [[1,0],[2.7,5],[4.5,9],[6.4,15]]){
     prepareUntil(v,()=>v.life.time>=until||v.life.phase!=='wormRoll');
     assert(Math.abs(v.cat.x-180-dir*dx)<.001&&valid(v));
    }
    prepareUntil(v,()=>v.life.phase==='rest');
    assert(Math.abs(v.cat.x-180-dir*15)<.001);
    const clip=v.diary.album.find(e=>e.id==='wormRoll');
    assert(valid(v)&&clip&&!v.diary.jobs.length);
    assert(clip.frames[0][9]<20&&clip.frames.at(-1)[9]>=720);
    assert.equal(clip.frames.at(-1)[2]-clip.frames[0][2],dir*15);
   }
   for(const [roll,visit] of [[.1,'claws'],[.6,'curl'],[.9,'nap']]){
    let v=fresh();v.life.birdIn=-1;v.life.pause=0;
    if(visit==='claws'){v.house.tray=true;v.house.bowlNap=true;v.diary.jobs.push('1tray')}
    const rolls=[.05,roll];Math.random=()=>rolls.shift()??.5;
    tick(v,.02);assert.equal(v.life.bowlVisit,visit);
    prepareUntil(v,()=>['bowlSleep','bowlScratch'].includes(v.life.phase));
    assert(valid(v));v=JSON.parse(JSON.stringify(v));
    prepareUntil(v,()=>v.life.phase==='rest');
    assert(valid(v)&&!v.life.bowlVisit&&!v.house.scuffs);
    assert.equal(v.diary.album.some(e=>e.id==='bowlNap'),visit==='curl');
    assert(!v.diary.album.some(e=>e.id==='bowlClaws'));
    Math.random=()=>0;assert(!tryIdleBowl(v));
    v.catTime+=61;assert(tryIdleBowl(v));move(v,80,152,'food');
    assert(!v.life.bowlVisit&&valid(v));
   }
  }finally{Math.random=random}
 }
 {
  const check=id=>{
   activate('lab');runCheck(checks.find(c=>c.id===id));homeSave=localStorage.getItem(key);
  };
  const random=Math.random;
  try{
   Math.random=()=>.1;
   for(const residence of [undefined,'studio','garden']){
    const v=fresh();v.residence=residence;v.house.looked=true;
    Object.assign(v.life,{round:2,birdIn:-1,pause:0});
    tick(v,.02);assert.equal(v.life.phase,residence==='garden'?'toTatami':'toSlide');
    assert(valid(v));
   }
  }finally{Math.random=random}
  const meow=touchSamples('meow');
  assert(meow.every(Number.isFinite)&&meow.some(n=>n>.05));
  // Check contact in both sizes, including the mirrored checkpoint pose.
  for(const age of ['kitten','adult']){
   check('door-ask');s.previewAge=age;
   prepareUntil(s,()=>s.life.phase==='doorWait');step(1.86);
   assert(dist(s.cat,doorStand(s))<.01);
   assert(Math.abs((s.cat.y-59)/lifeSize(s)-61)<.01);done();
   for(const id of ['shoji-poke','shoji-head','rain-drop','tatami-edge','fusuma','moving-start','left','right']){
    check(id);s.previewAge=age;
    const gate=id==='left'||id==='right',tape=id==='moving-start';
    if(tape){step(1.5);activate('estate-pack');step(.8);assert.equal(s.relocation.stage,'tape')}
    else if(gate){prepareUntil(s,()=>s.life.phase==='checkpoint');step(.32)}
    else prepareUntil(s,()=>s.life.time>=({'rain-drop':.62,'shoji-poke':2.35,'shoji-head':2.25,fusuma:3.6}[id]||1.1));
    const paint=reachPose,line=limb,arms=[];
    let pose;
    reachPose=(...args)=>{
     pose=args;
     limb=(a,b,c,d,w,...rest)=>{
      arms.push([c,d,Math.hypot(c-a,d-b)]);
      line(a,b,c,d,w,...rest);
     };
     try{paint(...args)}finally{limb=line}
    };
    try{draw(s)}finally{reachPose=paint}
    assert(pose&&arms.length>=2,id);
    assert(arms.slice(-2).every(a=>a[2]<16),id);
    const [x,y,,right]=pose,[px,py]=arms.at(-1);
    const tip={x:x+(right?-1:1)*px*lifeSize(s),y:y+py*lifeSize(s)};
    if(id.startsWith('shoji'))assert(dist(tip,{x:100,y:72})<2,id);
    if(id==='fusuma')assert(dist(tip,{x:150,y:98})<2);
    if(gate){assert.equal(right,id==='left');assert(Math.abs(tip.x-s.p.x)<12)}
    done();
   }
  }
  console.log('Kitten and adult reach, door stance, paper, sliding panel and both checkpoints OK');
  check('floor-slide');prepareUntil(s,()=>s.life.phase==='floorSlide');
  const x=s.cat.x;followCat(25,5.2);const mid=s.cat.x;
  followCat(25,2.6);assert(mid-x>s.cat.x-mid);assert.equal(Math.round(s.cat.x),296);
  step(.6);assert.equal(s.life.phase,'wash');done();
  check('furnished-curtain-climb');prepareUntil(s,()=>storyControl(s)==='猫を下ろす');
  assert.equal(s.cat.x,curtainX(s));assert(s.cat.x+26<layoutFor(s).window.right);
  point(s.cat.x,s.cat.y);assert(s.house.helping);assert.deepEqual(s.target,rescuePoint(s));
  prepareUntil(s,()=>s.life.time>7.18);assert(dist(s.p,rescuePoint(s))<3);done();
  check('kitten-stairs');assert.equal(s.residence,'house');
  prepareUntil(s,()=>s.life.time>1.8);assert.deepEqual(s.cat,layoutFor(s).stairs.at(-1));
  prepareUntil(s,()=>s.life.phase==='rest');assert.deepEqual(s.cat,layoutFor(s).stairs[0]);done();
  check('tatami-scratch');prepareUntil(s,()=>s.life.phase==='tatamiScratch');
  step(.42);assert(s.house.tatamiMarks);assert(!valid({...s,residence:'studio'}));
  activate('hey');assert.equal(s.life.phase,'tatamiLook');resumeCopy();
  step(1.3);assert.equal(s.life.phase,'tatamiScratch');try{Math.random=()=>.8;step(3.4)}finally{Math.random=random}
  assert.equal(s.life.phase,'rest');done();
  for(const plan of ['pass','through']){
   check('door-ask');assert(!s.house.doorPlan);
   prepareUntil(s,()=>s.life.phase==='doorWait');step(1.9);resumeCopy();
   assert.equal(s.house.door,'shut');s.house.doorPlan=plan;
   assert.equal(doorControl(s),'扉を開ける');
   point(338,59);step(12);assert.equal(s.house.door,plan);
   assert.equal(doorControl(s),'','No lingering button after '+plan);
   const count=s.diary.jobs.length;
   point(338,59);step(2);resumeCopy();assert.equal(s.house.door,'shut');assert.equal(doorControl(s),'');
   activate('door');step(2);assert.equal(s.house.door,'open');
   assert.equal(s.diary.jobs.length,count);done();
  }
  check('door-return');point(338,59);
  prepareUntil(s,()=>storyControl(s)==='扉を閉める');
  step(5);assert(canCloseHall(s.life));
  assert(seen('through').frames.some(f=>f[8]==='doorWait'));
  const jobs=copy(s.diary.jobs);point(338,59);assert.equal(s.life.phase,'hallClosed');
  step(.65);resumeCopy();assert.equal(storyControl(s),'扉を開け直す');
  point(338,59);step(1);assert.equal(s.life.phase,'hallAgain');assert(s.cat.y<100);
  step(3);assert(s.cat.y>120);assert.equal(doorControl(s),'');assert.deepEqual(s.diary.jobs,jobs);assert(seen('through'));done();
  check('door-return');activate('door');
  prepareUntil(s,()=>s.life.phase==='inHall');activate('story-action');resumeCopy();
  step(.8);assert.equal(s.life.phase,'hallClosed');step(.5);
  activate('story-action');step(.8);activate('story-action');
  assert.equal(s.life.phase,'hallClosed');step(.6);point(338,59);step(3.2);
  activate('story-action');step(.6);assert.equal(s.house.door,'shut');resumeCopy();done();
  for(const id of ['shoji-poke','sofa-tease']){
   check(id);prepareUntil(s,()=>s.life.time>1);assert(!s.house.paper&&!s.house.sofaThreads);
   activate('hey');assert.equal(s.house.invitation,'wait');step(1);resumeCopy();
   startStory(s,id);step(2.6);assert(!s.house.paper&&!s.house.sofaThreads);
   activate('toy');assert.equal(s.house.invitation,'play');done();
  }
  // The red feeding mat touches the sofa. Only the dish itself still serves.
  for(const [x,y,late] of [[45,120,false],[70,134,true],[86,101,false],[24,87,true]]){
   check('sofa-tease');prepareUntil(s,()=>s.life.time>(late?2.5:1));
   point(x,y);assert.equal(s.life.phase,'lookBack');assert(!s.action);
   assert.equal(!!s.house.sofaThreads,late);step(.55);assert.equal(s.scene,'room');done();
  }
  check('sofa-tease');prepareUntil(s,()=>s.life.time>1);point(54,149);assert.equal(s.action,'food');done();
  // Four distal pads on every paw. Only the forepaws have a lower, mirrored dewclaw.
  check('claw-sofa');activate('clip-start');
  assert.equal(toeSpot(4).x+toeSpot(9).x,360);
  for(let paw=0;paw<4;paw++){
   activate('clip-paw'+paw);
   const first=clawStarts[paw],end=clawStarts[paw+1];
   assert.equal(end-first,paw<2?5:4);
   for(let i=first;i<end;i++){
    const pad=toeSpot(i);
    assert.equal(pad.y>270,i===first+4);
    clawPointer(pad);assert.equal(s.clip.toe,i);
   }
   activate('clip-paw'+paw);
   clawPointer({x:180,y:274});
   clawPointer({x:paw?197:163,y:342});
   assert.equal(s.clip.phase,'ready');
  }
  s.clip.limit=5;
  for(const i of [4,9]){
   activate('clip-paw'+clawPaw(i));
   const pad=toeSpot(i);
   clawPointer(pad);clawPointer(clawTip(pad,42));step(.45);
   assert(s.nails.cut.includes(i));step(1.3);
  }
  assert.equal(clawCount(s),2);done();
  // Play from the first scratch, including the 13th cut, the estimate
  // and both ways to pay. Only the patience roll is deterministic.
  for(const later of [false,true]){
   try{Math.random=()=>.625;check('claw-sofa')}finally{Math.random=random}
   step(1.7);assert.equal(s.clip.phase,'sofa');activate('clip-start');
   for(let i=0;i<13;i++){
    assert.equal(s.clip.phase,'ready');assert.equal(s.clip.paw,clawPaw(i));
    clawPointer(toeSpot(i));activate('clip-cut');step(1.6);
   }
   assert.equal(s.clip.phase,'rage');assert.equal(clawCount(s),13);
   for(const phase of ['dash','shred','bill'])prepareUntil(s,()=>s.clip.phase===phase);
   assert.equal(s.clip.damage,5);assert.equal(clawCost(s),2);
   if(later){
    activate('clip-leave');assert.equal(s.scene,'room');
    activate('visit-menu');activate('clip-mend');
   }
   assert.equal(s.clip.phase,'bill');assert.equal(wallet(s).coins,16);resumeCopy();
   activate('clip-repair');assert.equal(s.clip.phase,'fixed');assert.equal(s.clip.paid,2);
   step(3);assert.equal(s.scene,'room');assert.equal(clawCost(s),0);
   assert.equal(wallet(s).coins,14);done();
  }
  check('claw-mend');assert.equal(s.clip.phase,'bill');
  activate('clip-repair');step(.6);resumeCopy();step(1.4);
  assert.equal(s.clip.phase,'fixed');assert(s.clip.pat);assert.equal(s.clip.paid,3);
  step(1);assert.equal(s.scene,'room');assert.equal(clawCost(s),0);done();
  for(const id of ['sofa-tease','caught']){
   check(id);prepareUntil(s,()=>clawOffer());
   hud();assert(roomActions().includes('clip-open'));
   activate('clip-open');assert.equal(s.scene,'clipping');assert(valid(s));
   s.clip.limit=3;clawPointer(toeSpot(0));step(.2);assert.equal(s.clip.phase,'press');
   activate('clip-cut');step(.5);assert.equal(clawCount(s),1);resumeCopy();step(1.3);
   activate('clip-leave');assert.equal(s.scene,'room');assert.equal(s.nails.remaining,2);
   activate('visit-menu');activate('clip-open');assert.equal(s.clip.limit,2);
   activate('clip-leave');done();
  }
  check('caught');prepareUntil(s,()=>s.life.phase==='scratch'&&s.life.time>1);
  point(51,126);assert.equal(s.life.phase,'lookBack');assert(s.house.scuffs&&!s.action);done();
  check('shoji-poke');prepareUntil(s,()=>s.life.time>1);point(100,72);
  assert.equal(s.life.phase,'lookBack');assert(!s.house.paper);done();
  // A rear view with planted toes, swaying hips and alternating forepaws.
  check('sofa-tease');s.house.invitation='wait';
  prepareUntil(s,()=>s.life.time>1);
  {
   const feet=copy(s.cat),fore=scratchArm,hind=scratchHeel;
   const limbsAt=t=>{
    const heels=[],paws=[];let pose;
    s.life.time=t;
    scratchHeel=(side,hip)=>{heels.push(side);hind(side,hip)};
    scratchArm=(paw,m)=>{pose=m;paws.push(paw);fore(paw,m)};
    try{storyCat(s)}finally{scratchArm=fore;scratchHeel=hind}
    assert.deepEqual(heels,[-1,1]);
    assert.deepEqual(paws.map(p=>p.side),[-1,1]);
    const spread=paws[1].x-paws[0].x;
    assert(spread>=25&&spread<=28);
    for(const {x,y} of paws)assert(Math.abs(x)>11&&Math.abs(x)<15&&y>=34&&y<=41);
    return pose;
   };
   const at=teaseAt(s),hold=limbsAt(1),left=limbsAt(at+.22),right=limbsAt(at+.47);
   assert.equal(hold.turn,1);assert.equal(left.turn,0);assert.equal(right.turn,0);
   assert(Math.abs(left.hip-right.hip)>4);
   assert(left.paws[0].y<right.paws[0].y&&left.paws[1].y>right.paws[1].y);
   for(let i=0;i<240;i++){
    const clock=scratchClock('sofa',i/100);
    if(scratchStroke(clock)>=0)assert.equal(scratchGlance(clock),0);
   }
   assert.equal(scratchGlance(scratchClock('sofa',1.75)),1);
   s.life.time=at-.01;step(1.5);assert(s.house.sofaThreads);
   assert.equal(s.life.phase,'sofa-tease');assert.deepEqual(s.cat,feet);
   step(.6);assert.equal(s.life.phase,'rest');
  }
  done();
  check('shoji-poke');prepareUntil(s,()=>s.life.time>1);resumeCopy();
  step(1.55);assert.equal(s.house.paper,1);step(3.6);assert.equal(storyControl(s),'障子を補修');
  point(100,72);assert(!s.house.paper);assert.equal(s.life.phase,'shoji-poke');done();
  check('shoji-head');step(4);assert.equal(s.house.paper,2);done();
  check('curtain-climb');prepareUntil(s,()=>storyControl(s)==='猫を下ろす');
  s.life.time=6.84;activate('story-action');step(.04);
  assert(s.life.time<6.85&&s.house.helping);
  prepareUntil(s,()=>s.life.time>7.18);assert(dist(s.p,curtainCatch)<3);
  move(s,80,265);step(.4);assert(!s.house.helping);done();
  check('curtain-climb');prepareUntil(s,()=>storyControl(s)==='猫を下ろす');
  point(241,50);step(.3);resumeCopy();step(2.7);assert(s.log.some(line=>line.includes(diaryLines.room.rescue)));done();
  check('tatami-scratch');prepareUntil(s,()=>s.life.phase==='tatamiScratch');
  try{Math.random=()=>.1;step(3.5)}finally{Math.random=random}
  assert.equal(s.life.phase,'tatami-bits');followCat(175,3.1);done();
  check('door-ask');step(5.4);assert.equal(s.house.door,'shut');done();
 }
 {
  activate('lab');
  runCheck(checks.find(c=>c.id==='worm-roll'));homeSave=localStorage.getItem(key);
  const startPos=s.p;s.p={x:252,y:244};
  assert(!catchBelly(s,{x:s.cat.x,y:s.cat.y-20}));
  step(1.9);
  s.p=startPos;assert(!canReachBelly(s));s.p={x:252,y:244};
  assert(!catchBelly(s,{x:s.cat.x-24,y:s.cat.y-20}));
  for(const side of [-1,1])for(const [dx,dy] of [[46,0],[0,46],[33,32]]){
   const v=copy(s);
   v.p={x:v.cat.x+2+side*(dx+9),y:v.cat.y+7+dy};
   assert.equal(canReachBelly(v),Math.hypot(dx,dy)<=46);
   v.p.x+=side;v.p.y++;
   assert(!catchBelly(v,{x:v.cat.x,y:v.cat.y-20}));
  }
  s.p={x:38,y:151};
  assert(!catchBelly(s,{x:s.cat.x,y:s.cat.y-20}));
  point(s.cat.x,s.cat.y-20);assert(s.target&&!pendingTap&&!press);
  step(.14);point(s.cat.x,s.cat.y-20);
  assert.equal(s.scene,'room');assert(s.target&&!pendingTap&&!press);
  step(1.66);assert.equal(s.life.phase,'wormRoll');assert(!s.target&&canReachBelly(s));
  assert(!seen('wormTrap'));
  for(const roll of [.2,.8]){
   const oldRandom=Math.random;
   try{
    Math.random=()=>roll;
    const v=copy(s);
    assert(catchBelly(v,{x:v.cat.x,y:v.cat.y-20}));
    assert.equal(v.life.alternateKick,roll<.5);
    assert.equal(frameState(pose(v),v.day).life.alternateKick,roll<.5);
    const pet=fresh();beginPet(pet,'wrestle');stroke(pet,pet.touch.limit);
    prepareUntil(pet,()=>pet.touch.phase==='handKick');
    assert.equal(pet.touch.alternateKick,roll<.5);
    tickPet(pet,.15);assert.equal(pet.touch.alternateKick,roll<.5);
   }finally{Math.random=oldRandom}
  }
  point(s.cat.x,s.cat.y-20);assert.equal(s.life.phase,'wormTrap');
  assert(!trapClose(s));step(.3);assert(!trapClose(s));step(.15);assert(trapClose(s));assert(s.log.at(-1).includes(diaryLines.touch.grab));
  step(.5);assert(s.log.at(-1).includes(diaryLines.touch.handKick));resumeCopy();assert(trapClose(s));
  step(2);assert(s.log.at(-1).includes(diaryLines.touch.bite));assert(trapClose(s));
  step(1.2);assert(seen('wormTrap'));assert(!trapClose(s));assert(seen('wormTrap').frames.some(f=>f[0]==='room'&&trapClose(frameState(f,s.day))));done();
 }
 open('stepSand');step(1.6);assert(seen('grit'));assert(s.house.sand.length<5);done();
 // Both ends of a fast sweep can be well clear of the cat.
 open('vacuumTest');s.cat={x:150,y:180};
 const sweepEvent=x=>({clientX:floorHandle({x,y:180}).x,clientY:84,pointerId:7,preventDefault(){}});
 stage.onpointerdown(sweepEvent(28));assert(!s.house.dodge);
 stage.onpointerup(sweepEvent(282));
 assert(s.house.dodge.jump);step(.28);
 const airborne=s.house.dodge;
 assert(dodgeFrame(airborne).lift>43);
 cleanAt(s,{...s.cat});assert.equal(s.house.dodge,airborne);
 resumeCopy();step(.32);assert.equal(dodgeFrame(s.house.dodge).lift,0);
 assert.equal(dist(s.cat,s.house.dodge.goal),0);
 cleanAt(s,{...s.cat});assert(s.house.dodge.t>.59);
 step(.8);assert(!s.house.dodge);done();
 for(const watch of [false,true]){
  open('vacuumTest');s.cat={x:50,y:148};
  const start=copy(s.cat);
  avoidTool(s,{x:150,y:148});assert(!s.house.dodge);
  step(.2);avoidTool(s,{x:135,y:148},{x:150,y:148},()=>watch?0:1);
  const d=s.house.dodge;assert(!d.jump&&d.goal.x>=45&&d.goal.y>=140);
  step(.22);assert.equal(dist(start,s.cat)===0,watch);
  if(watch)assert(d.right&&!d.moving);
  step(.86);assert.equal(dist(s.cat,d.goal),0);done();
 }
 open('vacuumTest');point(297,273);assert.equal(s.house.sand.length,3);point(326,177);resumeCopy();assert.equal(s.house.sand.length,3);
 for(const q of grains)if(s.chore)point(floorHandle(q).x,q.y-96);
 assert.equal(s.house.sand.length,0);assert(!s.chore);assert(!seen('grit'));assert.equal(progress(s.diary).points,5);done();
 {
  const previous=settings.grips,pointer=lastPointer;
  lastPointer='touch';
  const touch=p=>({clientX:p.x+10,clientY:p.y-3,pointerId:72,preventDefault(){}});
  settings.grips={};
  open('vacuumTest');s.cat={x:50,y:145};
  s.house.sand=[{x:346,y:281},{x:257,y:261}];draw(s);
  const start=cleaningSteps.get(s.house);
  point(346,281);draw(s);
  assert.deepEqual(s.house.sand,[{x:257,y:261}]);
  assert.equal(s.house.head.x,337);assert.equal(cleaningSteps.get(s.house).fx,start.fx);
  step(.65);draw(s);assert(cleaningSteps.get(s.house).fx>start.fx);
  point(257,261);assert(!s.chore);done();
  for(const mode of ['bottom','side','top','right','left']){
   settings.grips={tall:mode};
   open('vacuumTest');s.cat={x:50,y:145};
   let lastX=0;
   for(let x=23;x<=337;x++){
    const p={x,y:281},h=floorHandle(p);
    assert(h.x>lastX&&h.x<=306&&dist(litterGrip(h,mode,true),p)<.001,mode+' vacuum');
    lastX=h.x;
   }
   // Drag off-centre to the last grain. Another grain 20px from the
   // stroke must stay put: the 18px cleaning radius has not grown.
   s.house.sand=[{x:346,y:281},{x:257,y:261}];s.house.head={x:224,y:281};
   stage.onpointerdown(touch(floorHandle(s.house.head)));
   stage.onpointerup(touch(floorHandle({x:337,y:281})));
   assert.deepEqual(s.house.sand,[{x:257,y:261}]);assert.equal(s.chore,'vacuum');
   done();
   open('trayClean');step(1.6);
   const at=p=>touch(scoopHandle(p));
   stage.onpointerdown(at(scoopRest));assert(press.grip);
   for(const p of clumps)stage.onpointermove(at(p));
   assert.equal(s.house.bits,0);
   stage.onpointermove(at({x:60,y:179}));
   const far=at({x:315,y:179});assert(far.clientX<=316);
   stage.onpointerup(far);assert(s.house.tray&&!s.chore);done();
  }
  settings.grips=previous;lastPointer=pointer;
 }
 console.log('Water, scoop, interrupted rake, dash, clean wall, scattered sand, stepping, vacuum and no re-credit OK');
 open('quiet');activate('dojo');assert.equal(s.scene,'match');activate('speed-0');assert.equal(s.match.speed,0);
 activate('beginMatch');step(3.22);assert.equal(s.match.phase,'invite');
 handDown('space');step(.34);activate('menu');assert.equal(s.match.phase,'invite');activate('back');
 stage.onpointerdown({clientX:180,clientY:120,pointerId:16,preventDefault(){}});
 assert(s.match.held);stage.onpointercancel({pointerId:16});assert(!s.match.held);assert.equal(s.match.phase,'invite');
 step(12.82);assert.equal(s.scene,'room');assert(!s.diary.catWins&&!s.diary.myWins);done();
 open('trialMatch');activate('beginMatch');
 const pad=$('handPad');
 step(2.3);handDown(1);assert(!pad.disabled&&s.match.held&&s.match.open===0);assert.match(pad.textContent,/受付済み/);handUp(1);assert(!s.match.held);
 step(.02);assert.equal(matchCaption(s.match),'Fight!');assert(!pad.disabled);
 handDown(1);assert(s.match.held);step(.8);assert.equal(s.match.phase,'stalk');
 while(s.match.phase!=='pounce')tick(s,.02);
 handUp(1);assert(s.match.miss);handDown(2);assert(s.match.held);
 assert.match(pad.textContent,/受付済み/);assert.match(pad.className,/mint/);
 step(.4);assert.equal(s.match.me,1);assert.match(pad.textContent,/次の一本まで/);
 step(.72);assert.equal(s.match.phase,'stalk');assert(s.match.held);
 handUp(2);assert.equal(s.match.phase,'hop');handDown(3);assert(s.match.held);
 handUp(3);assert(!s.match.held);step(2.1);assert.equal(s.match.phase,'invite');
 for(const dodge of [false,true]){
  const a=newMatch();a.phase=dodge?'pounce':'hop';a.miss=dodge;
  a[dodge?'me':'cat']=2;updateHandPad(a);
  assert(pad.disabled);assert(!holdHand(a));assert(matchLocked(a));
 }
 activate('leave');done();
 console.log('Dojo Fight cue, immediate re-hold, carry, cancel and final lock OK');
 const exchange=(dodge=false)=>{
  assert.equal(s.match.phase,'invite');handDown(9);
  for(let i=0;i<250&&s.match.phase!=='pounce';i++)tick(s,.02);
  assert.equal(s.match.phase,'pounce');draw(s);if(dodge)handUp(9);
  step(.62);if(!dodge)handUp(9);assert.equal(s.match.phase,'point');step(1.6);
 };
 for(const dodge of [true,false]){
  open('trialMatch');activate('beginMatch');step(3.21);
  exchange(dodge);resumeCopy();exchange(dodge);exchange(dodge);
  assert.equal(s.match.phase,'end');assert(matchLocked(s.match));activate('leave');assert(s.match);
  assert.equal(s.diary[dodge?'myWins':'catWins'],1);assert.equal(progress(s.diary).happy,dodge?0:1);
  assert.equal(s.diary.sulks,dodge?3:0);resumeCopy();
  step(.95-s.match.t);activate('beginMatch');assert.equal(s.match.phase,'end');
  step(.1);activate('beginMatch');
  assert.equal(s.match.phase,'intro');assert.equal(s.diary[dodge?'myWins':'catWins'],1);
  step(3.2);handDown(9);handUp(9);step(.66);assert.equal(s.match.cat,1);assert(s.match.early);
  activate('leave');assert.equal(s.scene,'room');assert(!s.match);done();
 }
 for(const action of ['acceptPoint','objectPoint','timeout']){
  activate('jump-dojo-review');assert.equal(s.match.phase,'reviewDive');
  resumeCopy();step(1);assert.equal(s.match.phase,'review');assert(!holdHand(s.match));
  activate('leave');activate('objectPoint');assert.equal(s.match.phase,'review');
  resumeCopy();step(2.1);assert.equal(s.match.phase,'verdict');
  assert.match($('panel').innerHTML,/異議あり/);assert.match(matchCaption(s.match),new RegExp(s.name));
  handUp(9);assert.equal(s.match.phase,'verdict');
  assert.equal(s.match.me,2);assert.equal(s.match.cat,2);assert(!s.diary.myWins&&!s.diary.catWins);
  resumeCopy();
  if(action==='timeout')step(5);
  else {activate(action);activate(action)}
  if(action==='objectPoint'){
   step(1.6);assert.equal(s.match.phase,'objection');assert(!s.diary.catWins);
   resumeCopy();step(.7);
  }
  assert.equal(s.match.phase,'award');assert.equal(s.match.cat,3);assert.equal(s.match.me,2);
  resumeCopy();step(5);assert.equal(s.match.phase,'end');
  assert.equal(s.diary.catWins,1);assert(!s.diary.myWins);assert.equal(progress(s.diary).happy,1);
  activate('beginMatch');assert(!s.match.reviewed);activate('check-exit');
 }
 activate('jump-dojo-clean');step(2);assert.equal(s.diary.myWins,1);activate('check-exit');
 {
  const v=fresh();beginPet(v,'quiet');enterMatch(v);
  const a=v.match;
  const dodge=roll=>{matchPhase(a,'pounce');a.held=true;a.miss=false;pullHand(a,()=>roll)};
  assert.equal(dwelling({}).name,'1K');assert.equal(dwelling({residence:'studio'}).name,'1K');
  assert.equal(reviewChance,.005);
  dodge(.005);assert.equal(a.phase,'pounce');tickMatch(v,.4);assert.equal(a.me,1);
  dodge(.00499);tickMatch(v,.4);tickMatch(v,2.7);judgeHand(v);assert.equal(a.cat,1);
  a.plan='finish';assert(holdHand(a));tickMatch(v,1.5);assert.equal(a.phase,'stalk');
  dodge(0);assert.equal(a.phase,'pounce');tickMatch(v,.4);assert.equal(a.me,2);
 }
 console.log('Dojo review, objection, pass, timeout, restore, ordinary win and once per match OK');
 // Answers are picked once and the real story plays irrespective of the guess.
 {
  const v=fresh('こはく');v.nature='sensitive';v.life.time=1;
  const options=['dish-ask','curtain-hide','drift'];
  assert.equal(quizAnswer(v,options,.32),'curtain-hide');
  v.hearty=true;assert.equal(quizAnswer(v,options,.32),'dish-ask');
  assert(!offerQuiz(v,()=>0));assert(tomorrow(v));v.life.time=1;assert(!offerQuiz(v,()=>0));v.age=36;v.target={x:21,y:122};assert(!offerQuiz(v));
  v.target=null;assert(offerQuiz(v,()=>0));assert(!v.quiz);assert(joinQuiz(v,()=>0));assert(valid(v));assert(quizCaption(v).includes('こはく'));
  const bad=copy(v);bad.quiz.options[0]=bad.quiz.options[1];assert(!valid(bad));
  const bad2=copy(v);bad2.quiz.answer='bogus';assert(!valid(bad2));
  for(const home of ['studio','garden']){
   const base=fresh('みけ');base.residence=home;
   for(const id of quizPool(base)){
    const a=copy(base);startQuiz(a,id);assert(valid(a));
    assert(pickQuiz(a,a.quiz.options.indexOf(id)));assert(!pickQuiz(a,0));
    prepareUntil(a,()=>a.quiz.phase==='result');assert(valid(a));assert.equal(a.life.phase,'rest');
    assert(a.log.some(x=>x.includes(roomStories[id][5])),id);
    assert.equal(a.diary.jobs.length,0);
   }
  }
 }
 for(const win of [true,false]){
  activate('jump-quiz-scratch');hud();assert.equal(s.quiz.phase,'clue');step(3.6);assert.equal(s.quiz.phase,'ask');
  const order=s.quiz.options.join();assert.equal(new Set(s.quiz.options).size,3);
  assert.match($('panel').innerHTML,/quiz-2/);resumeCopy();assert.equal(s.quiz.options.join(),order);
  const correct=s.quiz.options.indexOf('sofa-tease'),pick=win?correct:(correct+1)%3;
  activate('quiz-'+pick);activate('quiz-'+correct);assert.equal(s.quiz.pick,pick);
  step(.4);assert.equal(s.quiz.phase,'reveal');resumeCopy();
  step(1);assert.equal(s.life.phase,'sofa-tease');
  activate('hey');activate('pet');activate('kitchen');move(s,80,100);assert(!s.target);
  resumeCopy();prepareUntil(s,()=>s.house.sofaThreads);resumeCopy();
  prepareUntil(s,()=>s.quiz.phase==='result');hud();assert.equal(s.quiz.pick===correct,win);
  assert.equal(s.log.filter(line=>line.includes(roomStories['sofa-tease'][5])).length,1);
  assert.equal(insight(s),win?1:0);prepareUntil(s,()=>!s.quiz);assert(s.house.sofaThreads);activate('check-exit');
 }
 console.log('Named quiz: weighted answer, automatic timing, all room actions, restore and unavoidable scratches OK');
 {
  const preview=(topic,id)=>{
   const v=fresh('こはく');v.nature='sensitive';v.previewAge='kitten';
   if(topic==='yesterday'){
    note(v,id==='plate'?kitchenLines.broken:roomStories[id==='paper'?'shoji-poke':'sofa-tease'][5]);
    assert(tomorrow(v));assert.equal(yesterdayDamage(v),id);
   }
   assert(startQuiz(v,id,()=>.23,topic));return v;
  };
  for(const [topic,[,,labels]] of Object.entries(quizTopics)){
   for(const [i,id] of Object.keys(labels).entries()){
    let v=preview(topic,id);
    const before=copy(v),index=v.quiz.options.indexOf(id);
    assert.equal(new Set(v.quiz.options).size,3);assert(valid(v));
    assert(quizCaption(v).startsWith('こはく'));assert(quizPanel(v).includes(labels[id]));
    assert(pickQuiz(v,(index+i)%3,()=>.1));assert(!pickQuiz(v,index));
    const calls=new Set();
    for(let n=0;n<650&&v.quiz.phase!=='result';n++){
     tick(v,.02);
     if(quizCall(v.quiz))calls.add(quizCall(v.quiz));
     if(n%9===0){draw(v);assert(valid(v),topic+' '+id);v=copy(v)}
    }
    assert.equal(v.quiz.phase,'result');assert.equal(v.quiz.answer,id);
    assert.equal(calls.size,quizCalls(v.quiz),JSON.stringify(v.quiz));assert(quizPanel(v).includes(labels[id]));
    assert.deepEqual(v.log,before.log);assert.deepEqual(v.diary,before.diary);
    assert.deepEqual(v.house,before.house);assert.deepEqual(v.kitchen,before.kitchen);
    if(topic==='yesterday'){assert.deepEqual(v.cat,before.cat);assert.deepEqual(v.budget,before.budget)}
    assert.equal(insight(v),i===0?1:0);tick(v,3);assert(!v.quiz);assert(valid(v));
   }
   checkQuizLink(topic);
  }
  function checkQuizLink(topic){
   activate('jump-quiz-'+topic);assert.equal(s.quiz.topic,topic);hud();resumeCopy();
   prepareUntil(s,()=>s.quiz.phase==='ask');activate('quiz-1');step(1.74);resumeCopy();
   prepareUntil(s,()=>s.quiz.phase==='result');resumeCopy();activate('check-exit');
  }
  const v=fresh();v.nature='patient';v.hearty=true;
  assert(!startQuiz(v,'',Math.random,'yesterday'));
  assert.equal(topicAnswer(v,'taste',.3),'paste');
  note(v,kitchenLines.saved);note(v,kitchenLines.broken);note(v,roomStories['sofa-tease'][5]);assert(tomorrow(v));
  assert.equal(topicAnswer(v,'taste',.98),'paste');assert.equal(yesterdayDamage(v),'plate');
  v.life.time=1;v.house.quizAt=0;assert(offerQuiz(v));assert(joinQuiz(v));assert.equal(v.quiz.topic,'yesterday');
  pickQuiz(v,0);prepareUntil(v,()=>!v.quiz);assert(!quizEligible(v,'yesterday'));
  v.house.quizAt=0;v.life.time=1;assert(offerQuiz(v));assert(joinQuiz(v));assert.notEqual(v.quiz.topic,'yesterday');
  const bad=copy(v);bad.quiz.topic='unknown';assert(!valid(bad));
  const saved=preview('jump','ball');saved.quiz.options[0]='meal';assert(!valid(saved));
  console.log('Six quiz topics: all 18 actions, calls, history isolation, save and direct checks OK');
 }
 {
  const v=fresh('みけ');v.nature='patient';v.hearty=true;
  const win=(roll)=>{
   assert(startQuiz(v,'',()=>.5,'taste'));
   const right=v.quiz.options.indexOf(v.quiz.answer);
   assert(pickQuiz(v,right,()=>roll));assert(!pickQuiz(v,right));
   prepareUntil(v,()=>v.quiz.phase==='result');assert(valid(v));
  };
  assert.equal(insight(v),0);
  win(.1);assert.equal(insight(v),1);assert(!v.quiz.cuddle);
  assert.equal(v.diary.jobs.length,0);
  const snapshot=copy(v);tick(snapshot,3);assert(!snapshot.quiz);assert.equal(insight(snapshot),1);
  tick(v,3);v.name='あずき';assert.equal(insight(v),1);
  assert(tomorrow(v));assert.equal(insight(v),1);v.name='みけ';
  v.catId=2;v.nature='sensitive';v.hearty=false;
  assert.equal(insight(v),0);win(.09999);assert(v.quiz.cuddle);
  assert.equal(insight(v,1),1);assert.equal(insight(v,2),1);
  assert.equal(v.catGuides[1].nature,'patient');assert.equal(v.catGuides[2].nature,'sensitive');
  assert(!valid({...v,catId:1}));assert(!valid({...v,catGuides:{2:{correct:-1}}}));
  const fromResult=copy(v);prepareUntil(fromResult,()=>fromResult.life.phase==='headRub');
  assert(valid(fromResult));assert.equal(fromResult.quiz.phase,'affection');
  const resumed=copy(fromResult);resume(resumed,500);
  prepareUntil(resumed,()=>!resumed.quiz);
  assert.equal(insight(resumed),1);assert.equal(resumed.life.phase,'rest');
  assert.equal(resumed.diary.jobs.length,0);assert(valid(resumed));
  activate('jump-quiz-cuddle');assert.equal(insight(s),30);assert(s.quiz.cuddle);
  const savedHome=localStorage.getItem(key);
  hud();assert(quizPanel(s).includes('猫心の理解者'));resumeCopy();
  prepareUntil(s,()=>s.life.phase==='headRub');step(.56);resumeCopy();
  activate('book');activate('catGuide');assert.equal(menu,'catGuide');
  assert(popup.innerHTML.includes('7 / 7'));assert(popup.innerHTML.includes('猫心の理解者'));
  for(const [at] of insightTitles){
   s.catGuides[1].correct=at;s.name='こはく';catGuide();
   assert(popup.innerHTML.includes(insightTitle(s.name,insightTitles.find(([n])=>n===at))));
  }
  activate('book');activate('back');step(2);assert(!s.quiz);activate('check-exit');
  assert.equal(localStorage.getItem(key),savedHome);
  console.log('Per-cat understanding, ranks, manual, 10% boundary, affectionate return, restore and trial isolation OK');
 }
 // The head and chest both use the vertical offset even before the first pop.
 for(const phase of ['ready','watchHoles']){
  const a=newMole();
  const rest=moleMotion(a,180,0,0,false);
  assert.equal(rest.extra,0);assert.equal(rest.headX,180);
 }
 // Edge targets must be reached by stepping over, including both-paw attacks.
 for(const target of moleSlots)for(const reserved of moleSlots)if(target!==reserved){
  const race=newMole();
  Object.assign(race.mole,{kind:'carry',target,reserved,delay:.85});
  const before=moleMotion(race,180,moleLimit(race),0,true);
  race.mole.result='carry';
  const after=moleMotion(race,180,moleLimit(race),0,true);
  for(const key of ['headX','amount','side','lean','press'])assert.equal(after[key],before[key]);
  assert.equal(after.drop,34);
  const grasp=moleMotion(race,180,1.24,.39,true);
  assert.equal(grasp.headX,moleX[target]);assert.equal(grasp.grip,1);
  for(const kind of ['mouse','block','pin','double','chase']){
   const a=newMole(1);
   a.mole={target,reserved,kind:['double','chase'].includes(kind)?'mouse':kind,
    double:kind==='double',chase:kind==='chase',delay:.8,result:'',tap:-1};
   for(let i=0;i<=100;i++){
    const t=i*.02,limit=moleLimit(a),hit=kind==='pin'?.22:kind==='chase'?.5:limit;
    const contact=Math.max(0,t-hit);
    a.phase=t<hit?'pop':'moleHit';a.t=t<hit?t:contact;
    if(t>=hit)Object.assign(a.mole,{at:hit,result:kind==='pin'?'pin':kind==='chase'?'first':'late'});
    const motion=moleMotion(a,moleX[target]*.6+72,t,contact,true);
    if(!motion.amount)continue;
    for(const side of a.mole.double?[-1,1]:[motion.side]){
     const {sx,sy,ex,ey,x,y}=moleArm(motion,side,a.mole.double);
     assert(Math.hypot(sx-ex,sy-ey)+Math.hypot(ex-x,ey-y)<65);
     if(motion.amount===1)assert(Math.abs(x-moleX[target])<=14);
    }
   }
  }
 }
 // Dojo and mouse race share the rally delay. Only legacy catch keeps its old timing.
 for(const newGame of [newMole,newMatch,newBall]){
  const a=newGame();a.me=3;matchPhase(a,'end');
  a.t=.999;assert(matchLocked(a));assert.doesNotMatch(matchPanel(a),/beginMatch/);
  a.t=1;assert.equal(matchLocked(a),!!a.ball);
  if(!a.ball)assert.match(matchPanel(a),/beginMatch/);
 }
 // Three holes, special encounters, review and one-time scoring.
 open('quiet');hud();assert.doesNotMatch($('panel').innerHTML,/ネズミ争奪戦/);
 activate('moleGame');assert.equal(s.match.speed,1);resumeCopy();activate('speed-0');activate('beginMatch');
 assert.equal(s.match.phase,'watchHoles');activate('leave');done();
 activate('jump-mole-play');assert.equal(s.match.speed,1);activate('check-exit');
 activate('jump-mole-sulk');step(2.2);resumeCopy();
 assert.equal(s.match.phase,'end');assert.equal(s.match.me,3);assert.equal(s.diary.moleWins,1);
 const speech=new Map(),paintText=g.fillText;
 try{
  g.fillText=(line,x,y)=>{if(['むすっ！','ぷいっ！','……ふんっ'].includes(line))speech.set(line,[x,y])};
  draw(s);step(1.1);draw(s);step(1.4);draw(s);
 }finally{g.fillText=paintText}
 assert.equal(speech.get('むすっ！')[0],164-31);
 assert.equal(speech.get('ぷいっ！')[0],206+31);
 assert.equal(speech.get('……ふんっ')[0],206+31);
 assert([...speech.values()].every(([,y])=>y-16>118&&y+22<175));
 assert.equal(s.diary.moleWins,1);activate('check-exit');
 // Only a visibly raised decoy changes the pre-pop penalty.
 for(const tap of [false,true]){
  activate('jump-mole-echo');step(1);resumeCopy();
  assert(decoyUp(s.match));assert.equal(moleHint(s.match),-1);
  if(tap){activate('hole-1');assert.equal(s.match.mole.result,'decoy')}
  else{
   step(.51);assert.equal(s.match.phase,'pop');assert.equal(moleHint(s.match),1);
   activate('hole-1');assert.equal(s.match.mole.result,'first')
  }
  resumeCopy();step(.55);resumeCopy();
  assert.deepEqual([s.match.me,s.match.cat],tap?[0,2]:[1,0]);
  nextMole(s.match,'',()=>.96);assert(!s.match.mole.echo);activate('check-exit')
 }
 for(const chance of [.00499,.005]){
  activate('jump-mole-mouse');const a=s.match;
  a.plan='';a.cat=1;matchPhase(a,'pop');hitMole(a,1,()=>1);judgeHand(s,()=>chance);
  assert.equal(!!a.napNext,chance<.005);resumeCopy();step(1.6);
  if(chance<.005){
   assert.equal(s.match.phase,'occupy');assert(matchLocked(s.match));resumeCopy();
   activate('hole-1');step(2.5);resumeCopy();
   assert.equal(s.match.phase,'end');assert(matchLocked(s.match));
   assert.deepEqual([s.match.me,s.match.cat,s.diary.moleCatWins],[1,1,1]);
   step(1.1);activate('beginMatch');assert.equal(s.match.phase,'watchHoles');
   assert.equal(s.diary.moleCatWins,1);assert(!matchFinal(s.match))
  }else assert.equal(s.match.phase,'watchHoles');
  activate('check-exit')
 }
 activate('jump-dojo-claws');resumeCopy();assert(s.match.polished);
 assert(dojoEntry(s).polished);s.catTime+=21;assert(!dojoEntry(s).polished);
 activate('beginMatch');assert(s.match.polished&&!s.life.lastClaws);resumeCopy();
 assert(holdHand(s.match));step(firstServe+.04);assert.equal(s.match.phase,'stalk');
 assert(!s.match.polished);activate('check-exit');
 console.log('Decoy, board occupation, fresh scratch entrance, scoring and resume OK');
 // All three holes score equally before the pop, including a hidden paw.
 for(const speed of [0,1,2])for(const kind of moleKinds)for(const i of moleSlots){
  const a=newMole(speed,'review');hitMole(a,i);assert.equal(a.phase,'ready');
  nextMole(a,kind,()=>.1);a.t=a.wait-.001;hitMole(a,i);
  assert.equal(a.mole.result,'early');assert.equal(a.phase,'moleHit');assert(validMole(a));
  assert(!a.reviewed);assert.equal(moleHint(a),-1);
  hitMole(a,(i+1)%3);assert.equal(a.mole.tap,i);
  const v={match:a,diary:{}};tickMatch(v,.51);hitMole(a,i);tickMatch(v,.1);
  assert.equal(a.cat,1);assert.equal(a.me,0);assert(validMole(a));
 }
 for(const [roll,expected] of [[.00499,'inquiry'],[.005,'plain'],[.04999,'plain'],[.05,undefined]]){
  const a=newMole();nextMole(a,'',()=>roll);assert.equal(a.mole.falseStart,expected);
  hitMole(a,0);assert(validMole(a));assert.equal(a.mole.result,'early');
 }
 for(const kind of ['cat-early','cat-inquiry']){
  activate('jump-mole-'+kind);s.match.me=s.match.cat=s.match.streak=2;resumeCopy();
  step(1.2);assert.equal(s.match.phase,'catEarly');resumeCopy();
  activate('hole-0');point(180,225);assert.equal(s.match.mole.tap,-1);
  step(3.4);
  if(kind==='cat-inquiry'){
   assert.equal(s.match.phase,'catInquiry');resumeCopy();step(2);
   assert.equal(s.match.phase,'catClear');resumeCopy();step(2.5);
  }
  const a=s.match;assert.equal(a.phase,'watchHoles');assert(!a.reviewed&&!a.mole.falseStart);
  assert.deepEqual([a.me,a.cat,a.streak],[2,2,2]);resumeCopy();activate('check-exit');
 }
 activate('jump-mole-early');resumeCopy();assert.equal(s.match.phase,'watchHoles');
 point(180,225);assert.equal(s.match.mole.result,'early');resumeCopy();
 step(.6);assert.equal(s.match.cat,1);resumeCopy();step(1.6);
 assert.equal(s.match.phase,'watchHoles');s.match.cat=2;activate('hole-0');resumeCopy();
 step(.6);assert.equal(s.match.cat,3);resumeCopy();step(1.6);
 assert.equal(s.match.phase,'end');assert.equal(s.diary.moleCatWins,1);resumeCopy();
 activate('check-retry');assert.equal(s.match.cat,0);step(2.1);assert.equal(s.match.phase,'pop');
 activate('hole-1');step(.6);assert.equal(s.match.me,1);activate('check-exit');
 for(const kind of ['mouse','block','paw','face','wait','carry','pin','tie']){
  activate('jump-mole-'+kind);resumeCopy();
  if(s.match.phase==='watchHoles'){
   prepareUntil(s,()=>s.match.phase==='pop');resumeCopy();
   if(kind==='face'){
    step(1.6);assert.equal(s.match.phase,'faceReturn');resumeCopy();
    activate('hole-0');assert.equal(s.match.phase,'faceReturn');step(.6);
    assert.equal(s.match.phase,'watchHoles');assert.equal(s.match.cat,0);assert.equal(s.match.me,0);
    activate('check-exit');continue;
   }
   if(kind==='wait'){assert.equal(moleHint(s.match),-1);step(.64)}
   assert.equal(moleHint(s.match),1);hud();assert.equal($('molePad1').textContent,'中央！');
   if(kind==='paw'){s.match.cat=2;activate('hole-0')}
   else point(180,225);
   activate('hole-2');assert.equal(s.match.phase,'moleHit');resumeCopy();
  }
  step(.61);resumeCopy();
  const win=['mouse','block','wait'].includes(kind);
  assert.equal(s.match.me,win?1:0);assert.equal(s.match.cat,win?0:kind==='paw'?4:1);
  if(kind==='paw')assert.equal(s.diary.moleCatWins,1);
  activate('check-exit');
 }
 for(const kind of ['review','objection']){
  activate('jump-mole-'+kind);resumeCopy();
  if(kind==='review'){step(2.7);assert.equal(s.match.phase,'verdict');step(5)}
  else {activate('objectPoint');assert.equal(s.match.phase,'objection');resumeCopy();step(2.3)}
  assert.equal(s.match.phase,'award');resumeCopy();step(5.3);resumeCopy();
  assert.equal(s.match.phase,'end');assert.equal(s.diary.moleCatWins,1);
  assert(!s.diary.catWins&&!s.diary.ballCatWins);activate('beginMatch');
  assert(s.match.mole&&!s.match.reviewed&&!s.match.cat);activate('check-exit');
 }
 {
  const v=fresh();beginPet(v,'quiet');enterMatch(v);const a=v.match=newMole();
  const hit=chance=>{nextMole(a,'mouse');matchPhase(a,'pop');hitMole(a,a.mole.target,()=>chance)};
  hit(.005);assert.equal(a.phase,'moleHit');tickMatch(v,.51);
  hit(.00499);assert.equal(a.phase,'review');tickMatch(v,2.61);tickMatch(v,5);
  hit(0);assert.equal(a.phase,'moleHit');tickMatch(v,.51);hit(0);tickMatch(v,.51);
  assert.equal(v.diary.moleWins,1);assert(validMatch(v));
  a.mole.target=a.mole.reserved;assert(!validMatch(v));
 }
 // The lap shortcut must stay on its requested path even on a bed invitation roll.
 {
  const original=Math.random;
  try{
   for(let retry=0;retry<2;retry++){
    if(!retry){
     for(const id of ['chase','dojo-chase']){
      Math.random=()=>.05;activate('jump-'+id);assert.equal(currentCheck.id,id);
      assert.equal(s.life.phase,'playTag');activate('check-exit');
     }
    }
    activate(retry?'check-retry':'jump-lap');
    Math.random=()=>.05;
    step(3);assert(inLap(s));assert(!dojoOffer(s));
    Math.random=original;
   }
  }finally{Math.random=original}
  activate('check-exit');
 }
 // The upper end of a tilted handle crosses the edge of the grip strip.
 {
  const pointer=(x,y)=>({clientX:x,clientY:y,pointerId:71,preventDefault(){}});
  for(const mode of ['offer','pass','timeout','quick']){
   activate('jump-mole-wand');
   if(mode==='pass')activate('passDuel');
   if(mode==='timeout')step(challengeDuration+.1);
   const start=pointer(66,245),end=pointer(175,300);
   stage.onpointerdown(start);assert(press);assert(s.toy.x<56);
   if(mode!=='quick')stage.onpointermove(end);
   stage.onpointerup(end);
   assert(!press&&!s.toy.offer&&s.toy.x>155);resumeCopy();
   assert.equal(s.toy.phase,'wiggle');
   prepareUntil(s,()=>s.toy.phase==='hold');
   moveGrip(s,265,320);step(.24);assert.equal(s.toy.phase,'kick');resumeCopy();
   activate('check-exit');
  }
  console.log('Wand above strip, offer drag, pass, timeout, fast release and kick OK');
 }
 // Sample the full reach in both directions, including the little hook.
 for(const side of [-1,1]){
  for(const size of [.81,.91,1])for(let i=0;i<=165;i++){
   const {dx,dy}=boxReach(side>0,i/100,size);
   assert(dx*side>0&&Math.hypot(dx,dy)<=7*size);
  }
  for(const wave of [-1,0,1])assert(sockPeek(side,1,wave)<=11);
  assert.equal(sockPeek(side,0,0),7);
 }
 // Entry trials never replace the player's home. Passing also restores play.
 for(const id of ['move','box','sofa','bed','wand']){
  for(const choice of ['pass','timeout','accept']){
   activate('jump-mole-'+id);resumeCopy();
   if(['box','move'].includes(id)){
    const sign=id==='box'?1:-1;
    assert.equal(s.life.right,sign===1);
    const out=boxReach(s.life.right,.6),back=boxReach(s.life.right,1.5);
    assert(out.hole*sign>0&&out.dx*sign>back.dx*sign&&back.dx*sign>0);
   }
   assert.equal(dojoOffer(s),id+'Mole');assert.match($('panel').innerHTML,/下僕、そこ/);
   if(choice==='timeout')step(challengeDuration+.1);
   else activate(choice+'Duel');
   assert(!dojoOffer(s));resumeCopy();
   if(choice==='accept'){
    assert(s.match.mole);assert.equal(s.match.speed,1);activate('beginMatch');assert.equal(s.match.phase,'watchHoles');
   }else if(id==='wand')assert.equal(s.toy.phase,'wiggle');
   else if(id==='bed'){assert.equal(s.life.phase,'lapHop');step(1.5);assert(inLap(s));resumeCopy()}
   else if(id==='box')assert.equal(s.life.phase,'boxOut');
   activate('check-exit');
  }
 }
 for(const id of ['swing','chase','double','miss','slow','normal','fast']){
  activate('jump-mole-'+id);resumeCopy();
  if(['swing','chase'].includes(id)){
   assert.equal(s.match.mole.chase,id==='chase');step(.6);assert.equal(s.match.me,1);
  }else{
   prepareUntil(s,()=>s.match.phase==='pop');const a=s.match;
   const limit=moleStrike(a);assert.equal(a.mole.delay,moleRanges[a.speed][1]);
   assert.equal(a.mole.double,id==='double');tickMatch(s,limit-.01);assert.equal(a.phase,'pop');
   tickMatch(s,.011);assert.equal(a.phase,id==='miss'?'pop':'moleHit');
   if(id==='miss'){hitMole(a,1);assert(a.miss)}
   resumeCopy();
  }
  activate('check-exit');
 }
 for(let speed=0;speed<3;speed++){
  const a=newMole(speed),b=newMole(speed);
  nextMole(a,'mouse',()=>.15,'playful');nextMole(b,'mouse',()=>.15,'sensitive');
  const [lo,hi]=[[1.05,1.55],[.64,1.03],[.42,.74]][speed];
  assert.deepEqual(moleRanges[speed],[lo,hi]);
  // Bracket the tie window at both ends of the normal reaction range.
  for(const roll of [0,.999999]){
   for(const margin of [.04,.03]){
    const round=newMole(speed,'finish');
    nextMole(round,'carry',()=>roll);
    const edge=roll?hi:lo;assert(Math.abs(moleStrike(round)-(edge-Math.min(.12,edge*.2)))<1e-6);
    matchPhase(round,'pop');round.t=moleStrike(round)-margin;
    hitMole(round,round.mole.target);
    assert.equal(round.mole.result,margin>.033?'first':'tie');
   }
  }
  assert(a.mole.delay>=lo&&b.mole.delay<=hi);
  const old=JSON.parse(JSON.stringify(a));old.mole.delay=[.9,.55,.35][speed];assert(validMole(old));
  old.mole.delay=[1.95,1.4,.95][speed];assert(validMole(old));
  old.mole.delay+=.01;assert(!validMole(old));
  assert(a.mole.delay<b.mole.delay&&a.mole.fumble&&!b.mole.fumble);
  a.me=a.streak=2;nextMole(a,'',()=>.32);assert(a.mole.double);
 }
 // Regression: at 755 ms the old 835 ms centre deadline still allowed a steal.
 {
  const a=newMole(1,'finish');nextMole(a,'mouse',()=>.5);
  matchPhase(a,'pop');tickMatch({match:a},.755);hitMole(a,a.mole.target);
  assert.equal(a.mole.result,'late');assert.equal(a.mole.tap,-1);
 }
 // At the last winning instant there must be daylight above the ears.
 // Test both paws and every hole, including the second swing after a miss.
 for(const speed of [0,1,2])for(const target of moleSlots)for(const kind of ['mouse','double','block','carry','pin','burst']){
  if(kind==='burst'&&!speed)continue;
  for(const slip of [false,true]){
   if(slip&&!['mouse','double'].includes(kind))continue;
   const a=newMole(speed,'finish');
   nextMole(a,kind==='double'?'mouse':kind,()=>0);
   const b=a.mole;Object.assign(b,{target,reserved:(target+1)%3,double:kind==='double',fumble:slip});
   matchPhase(a,'pop');
   const v={match:a},end=moleLimit(a);
   for(let t=0;t<end;t+=.004){
    const p=moleMotion(a,180,t,0,true);
    if(!p.amount)continue;
    for(const side of b.double?[-1,1]:[p.side]){
     const arm=moleArm(p,side,b.double);
     if(arm.y+11>=195)assert(Math.abs(arm.x-moleX[target])>49,kind+' at '+t);
    }
   }
   a.t=moleTapEnd(a)-.001;hitMole(a,target);
   assert.equal(b.result,'first');
   assert(moleTake(.18)>.75);
   const start=moleMotion(a,180,b.at,0,true);
   assert.equal(moleMotion(a,180,b.at+.17,.17,true).amount,start.amount);
   b.tap=-1;b.result='';delete b.at;a.miss=false;matchPhase(a,'pop');
   tickMatch(v,end);assert.equal(a.phase,'moleHit');
   const p=moleMotion(a,180,end,0,true);
   assert.equal(moleArm(p,p.side,b.double).y,190);
   hitMole(a,target);assert.equal(b.tap,-1);
  }
 }
 // Only one quick snatch per match. Count the actual spawn, not its preview.
 for(const speed of [0,1,2])for(const streak of [0,2]){
  const a=newMole(speed);a.me=a.streak=streak;
  let count=0;
  for(let i=0;i<100;i++){
   nextMole(a,'',()=>(i+.5)/100);
   if(a.mole.burst){count++;assert(validMole(a));assert.equal(a.mole.kind,'carry')}
  }
  assert.equal(count,(streak?[0,30,36]:[0,18,24])[speed]);
 }
 for(const speed of [1,2]){
  const a=newMole(speed),v={match:a};
  nextMole(a,'',()=>.7);hitMole(a,0);assert(!a.burstUsed&&validMole(a));
  nextMole(a,'',()=>.7);tickMatch(v,a.wait);
  assert(a.burstUsed&&validMole(a));a.t=moleLimit(a)-.01;hitMole(a,a.mole.target);
  assert(moleCarrying(a.mole)&&validMole(a));
  nextMole(a,'',()=>.7);assert(!a.mole.burst);
 }
 activate('jump-mole-burst');resumeCopy();prepareUntil(s,()=>s.match.phase==='pop');
 resumeCopy();step(.15);activate('hole-1');step(.6);assert.equal(s.match.me,1);resumeCopy();
 activate('check-retry');prepareUntil(s,()=>s.match.phase==='pop');step(.32);
 assert.equal(s.match.mole.result,'carry');resumeCopy();activate('hole-1');step(.6);
 assert.equal(s.match.cat,1);assert.equal(s.match.me,0);resumeCopy();activate('check-exit');
 console.log('Mole races, personality, five invitations, timeout and restore OK');
 // Ball timing, fake-outs, isolated scores, replay and review recovery.
 open('quiet');hud();assert.doesNotMatch($('panel').innerHTML,/猫と下僕とラリーと/);
 activate('ballGame');assert(s.match.receive);resumeCopy();s.match=newBall();activate('speed-0');activate('beginMatch');
 assert.equal(s.match.phase,'serveBall');assert.equal(s.match.speed,0);
 handDown('space');assert.equal(s.match.phase,'toss');handUp('space');
 activate('ballInput');assert(s.match.early);step(.5);assert.equal(s.match.cat,1);
 step(1.4);assert.equal(s.match.phase,'serveBall');activate('leave');done();
 for(const id of ['roll','drive','delay']){
  activate('jump-ball-'+id);prepareUntil(s,()=>canCatch(s.match));resumeCopy();
  assert(canCatch(s.match));assert.match($('ballPad').textContent,/いま/);
  activate('ballInput');activate('ballInput');assert.equal(s.match.phase,'caught');
  step(.5);assert.equal(s.match.me,1);assert.equal(s.match.cat,0);step(1.4);
  for(let i=0;i<2;i++){
   throwBall(s.match,'roll');prepareUntil(s,()=>canCatch(s.match));handDown('space');step(2);
  }
  resumeCopy();assert.equal(s.match.phase,'end');assert.equal(s.diary.ballWins,1);
  assert(!s.diary.myWins&&!s.diary.catWins);step(3.6);activate('beginMatch');
  assert(s.match.ball&&!s.match.reviewed&&!s.match.cat);activate('check-exit');
 }
 for(const kind of ['skip','keep']){
  activate('jump-ball-'+kind);step(3.6);assert.equal(s.match.phase,'serveBall');
  assert.equal(s.match.me+s.match.cat,0);throwBall(s.match,kind);
  prepareUntil(s,()=>['passBall','claim'].includes(s.match.phase));
  handDown(6);step(.5);assert.equal(s.match.cat,1);activate('check-exit');
 }
 for(const id of ['draw','leave']){
  activate('jump-ball-'+id);step(4);resumeCopy();assert.equal(s.match.phase,'retired');
  assert.equal(s.diary.ballCatWins||0,id==='leave'?1:0);activate('check-exit');
 }
 for(const action of ['acceptPoint','objectPoint','timeout']){
  activate('jump-ball-review');resumeCopy();step(1);assert.equal(s.match.phase,'review');
  step(2.2);resumeCopy();assert.equal(s.match.phase,'verdict');assert(!s.diary.ballCatWins);
  handUp(8);assert.equal(s.match.phase,'verdict');
  if(action==='timeout')step(5);else {activate(action);activate(action)}
  resumeCopy();step(4);assert.equal(s.match.phase,'end');assert.equal(s.match.cat,3);
  assert.equal(s.match.me,2);assert.equal(s.diary.ballCatWins,1);assert(!s.diary.catWins);
  resumeCopy();assert.equal(s.diary.ballCatWins,1);activate('check-exit');
 }
 {
  const v=fresh();beginPet(v,'quiet');enterMatch(v);const a=v.match=newBall();
  const send=()=>{matchPhase(a,'serveBall');throwBall(a,'roll');prepareUntil(v,()=>canCatch(a))};
  send();reachBall(a,()=>.005);assert.equal(a.phase,'caught');tickMatch(v,.5);
  send();reachBall(a,()=>.00499);assert.equal(a.phase,'checkCatch');
  tickMatch(v,.5);tickMatch(v,2.7);tickMatch(v,5.1);assert.equal(a.cat,1);
  send();reachBall(a,()=>0);assert.equal(a.phase,'caught');tickMatch(v,.5);
  send();tickMatch(v,1);assert(!a.early);tickMatch(v,.5);assert.equal(a.cat,2);
  send();tickMatch(v,1);tickMatch(v,.5);assert.equal(v.diary.ballCatWins,1);
  assert(valid(v));a.ball.contact=4;assert(!valid(v));
 }
 console.log('Bounce catch: entry, 3 returns, early/late, skip, claim, departure, all reviews, 0.5% and restore OK');
 open('trialBored');activate('beginMatch');step(3.21);exchange(true);exchange();assert.equal(s.match.phase,'leave');
 step(2.51);assert.equal(s.scene,'room');assert(!s.diary.catWins);assert(s.house.encore);point(165,220);step(3.4);assert(seen('again'));done();
 console.log('Dojo entry, cancel, 10s idle, both winners, restart, early release, two-point departure and encore OK');
 // An expired invitation is a memory, not a score. A deliberate pass,
 // interruption or acceptance must not produce a belated memory.
 {
  const v=fresh('もなか');
  const lines=()=>indexJournal(v).kinds.get('whim')||[];
  assert.deepEqual(Object.keys(diaryLines.whim).sort(),[...roomChallenges,'kickDuel','wandMole','quiz'].sort());
  inviteDuel(v,'rollBall');passDuel(v);assert.equal(lines().length,0);
  for(const side of [-1,1]){
   const far=copy(v);far.cat={x:180+side*150,y:110};far.p={x:180-side*150,y:295};
   inviteDuel(far,'rollBall');momentTick(far,rollReach);
   assert(dist(far.cat,rollGoal(far))<1);
   const pose=reachPose,grip=[];
   try{
    reachPose=(x,y,t,right,dx,dy,effort,glance)=>grip.push({dx,effort,glance});
    momentTick(far,.35);drawRollBall(far);
    momentTick(far,1.1);drawRollBall(far);
   }finally{reachPose=pose}
   assert.equal(grip[0].effort,1);assert(!grip[0].glance);
   assert(grip[1].glance&&grip[1].dx<grip[0].dx);
   assert.equal(dojoOffer(far),'rollBall');
  }
  inviteDuel(v,'rollBall');momentTick(v,challengeDuration-.1);
  assert.equal(lines().length,0);
  const restored=copy(v);momentTick(restored,.2);
  assert.equal(indexJournal(restored).kinds.get('whim')[0].text,diaryLines.whim.rollBall);
  momentTick(v,.2);inviteDuel(v,'rollBall');momentTick(v,challengeDuration+.1);
  assert.equal(lines().length,1);
  assert.equal(v.diary.jobs.length,0);
  assert.equal(journalGroups(indexJournal(v),false,'whim').length,1);
  v.day++;v.diary.mornings++;v.clock+=86400;
  inviteDuel(v,'rollBall');momentTick(v,challengeDuration+.1);
  assert.deepEqual(lines().map(x=>x.day),[2,1]);
  restCat(v,12);v.quizInvite=v.catTime+.03;
  v.target={x:100,y:215};settleQuizInvite(v);v.target=null;
  assert(!v.quizInvite);assert.equal(lines().length,2);
  v.quizInvite=v.catTime+.03;advanceHome(v,.04);
  assert.equal(lines().length,3);assert(!v.quizInvite);
  assert.equal(lines()[1].text,diaryLines.whim.quiz);
  v.quizInvite=v.catTime+9;assert(joinQuiz(v));assert(!v.quizInvite);
  assert.equal(lines().length,3);
  assert(valid(copy(v)));
 }
 // The old format stores one sentence per observation. Make sure grouping
 // and filtering reuse every row and cannot change the underlying save.
 {
  const sample=fresh('もなか');checkJournal(sample);
  const originalText=JSON.stringify(sample),index=indexJournal(sample);
  assert.equal(index.kinds.size,9);assert.equal(index.days.size,30);
  const flatten=groups=>groups.flatMap(g=>g.rows.map(x=>x.day+'日目　'+x.text)).sort();
  for(const v of [true,false])assert.deepEqual(flatten(journalGroups(index,v,'')),sample.log.slice().sort());
  const food=journalGroups(index,false,'food');
  assert.equal(food.length,30);assert(food.every(g=>g.rows.length===3));
  assert.equal(journalGroups(index,true,'29').reduce((n,g)=>n+g.rows.length,0),5);
  assert.equal(index.kinds.get('food')[0].day,30);assert.equal(index.kinds.get('food').at(-1).day,1);
  assert.equal(index.days.get(30)[0].text,diaryLines.food.serve);
  assert.equal(JSON.stringify(sample),originalText);
  const old=fresh('いまの名前','stayed');
  old.log=['1日目　器にご飯を出した。','2日目　むかしの猫の勝ち。……もう一回。','1日目　<初めての観察>　続き','古い本文','2日目　なでると目を細めた。'];
  const prev=indexJournal(old);
  assert.equal(prev.kinds.get('food').length,1);assert.equal(prev.kinds.get('dojo').length,1);
  assert.equal(prev.kinds.get('other').length,2);assert.equal(prev.days.get(0)[0].text,'古い本文');
  assert.deepEqual(prev.ordered,[2,1,0]);
  const long={day:10000000,log:Array.from({length:3000},(_,i)=>(i+1)+'日目　'+diaryLines.food.serve)};
  const sparse=indexJournal(long);assert.equal(sparse.days.size,3002);assert.equal(sparse.kinds.get('food').length,3000);
  assert.equal(sparse.ordered.at(-1),1);
  assert.equal(indexJournal(fresh()).used.length,0);
  for(const [name,lines] of Object.entries(diaryLines)){
   assert(Object.hasOwn(topics,name));
   for(const line of Object.values(lines)){assert.equal(topicFor(line),name);assert(line.length>0)}
  }
  startTrial(old);homeSave=localStorage.getItem(key);activate('book');
  assert.match(popup.innerHTML,/&lt;初めての観察&gt;　続き/);assert(!popup.innerHTML.includes('<初めての観察>'));
  activate('journal-topics');assert.match(popup.innerHTML,/その他/);activate('back');done();
  console.log('Diary index, both filters, earlier saves, 3000 days, sparse dates and unchanged records OK');
 }
 // Keep the cat near the square through the entire stroke on all four rows.
 for(let i=0;i<cardSize;i++){
  const p=tile(i,49,167,39);
  for(let frame=-25;frame<=47;frame++){
   const {x,y,ax,ay}=stampPose(p.x,p.y,frame/60);
   assert(Math.hypot(ax,ay)<62,'long reach at '+i);
   if(!frame){assert.equal(x+ax,p.x);assert.equal(y+ay,p.y)}
   if(frame>=22)assert(Math.hypot(x+ax-p.x,y+ay-p.y)>30,'covered print at '+i);
  }
 }
 // Follow a moving cat without shifting the card on every frame.
 {
  const v=fresh();complete(v,'food');
  for(const scale of [1,1/1.16]){
   const top=Math.ceil((1-scale)*360*.59),view={top,scale};
   for(const title of [false,true]){
    for(const x of [35,180,325])for(let y=60;y<350;y+=5){
     v.cat={x,y};
     const b=stampPlace(v,view,title);
     assert(b.x>=0&&b.x+b.w<=360&&b.y>=top&&b.y+b.h<=top+360*scale);
     assert(b.x+b.w<=x-55||b.x>=x+55||b.y+b.h<=y-96||b.y>=y+12);
     assert.equal(stampPlace(v,view,title),b);
    }
   }
  }
  const view={top:0,scale:1};
  v.diary.stamp=copy(v.diary.stamp);v.cat={x:60,y:75};
  const sheet=stampPlace(v,view);
  assert(!sheet.compact);v.cat.x+=5;assert.equal(stampPlace(v,view),sheet);
  v.cat.y=220;const strip=stampPlace(v,view);assert(strip.compact);
  v.cat.y=305;assert(stampPlace(v,view).compact);
  v.life.phase='hop';v.life.time=.39;
  const jump=stampPlace(v,view);assert(jump.y+jump.h<=v.cat.y-hopHeight(.39)-96);
  for(const phase of ['lapHop','boxJump','boxOut','sideJump']){
   v.life.phase=phase;v.cat.y=238;
   const b=stampPlace(v,{top:30,scale:1/1.16});
   assert(b.y+b.h<=v.cat.y-35-96||b.y>=v.cat.y+12);
  }
  v.life.phase='hop';
  const before=JSON.stringify(v);drawStamp(v);assert.equal(JSON.stringify(v),before);
  const prior=s;s=v;hud();assert.match($('say').textContent,/肉球.*\nぴょんっ。/);s=prior;
  console.log('Stamp placement, rotation, compact grid, jump and action caption OK');
 }
 // The caption lights once per new line, including the promotion text.
 // Neither the two impacts nor a silent beat should flash the empty area.
 {
  const say=$('say'),pulses=[];
  const oldNow=performance.now;let mockTime=10000;performance.now=()=>mockTime;lastLight=-Infinity;lastLightText="";
  let reduced=false;
  globalThis.matchMedia=query=>({matches:reduced&&query==='(prefers-reduced-motion: reduce)'});
  say.animate=(frames,timing)=>{
   assert.equal(timing.duration,680);
   assert.equal(frames[1].offset,.2);
   assert.equal(frames[1].backgroundColor,frames[0].backgroundColor);
   assert.notEqual(frames[0].boxShadow,frames.at(-1).boxShadow);
   assert.notEqual(frames[0].backgroundColor,frames.at(-1).backgroundColor);
   assert.notEqual(frames[0].color,frames.at(-1).color);
   pulses.push(say.textContent);
   return {cancel(){}};
  };
  open('hugRound');step(1.25);activate('round');step(.3);
  pulses.length=0;mockTime+=2000;
  step(1.2);assert.equal(say.textContent,'');assert.equal(sayPulse,null);assert(!pulses.length);
  step(1.1);assert.deepEqual(pulses,['しかし、まわりこまれてしまった！']);
  done();
  const roll=fresh();seedPrints(roll,119);complete(roll,'box');roll.house.box='nest';
  startTrial(roll);homeSave=localStorage.getItem(key);pulses.length=0;mockTime+=2000;
  step(3.5);assert.deepEqual(pulses,['空き箱を置いた。　肉球 ＋2']);
  mockTime+=4000;step(4);hud();assert.equal(pulses.length,2);assert.match(pulses[1],/繰り越した/);
  reduced=true;mockTime+=6000;step(6);assert.equal(pulses.length,2);assert.equal(sayPulse,null);
  done();delete say.animate;delete globalThis.matchMedia;performance.now=oldNow;lastLight=-Infinity;
  console.log('Caption pulse, quiet pause, rollover, promotion and reduced motion OK');
 }
 // A separate activity must not inherit the previous caption or cover the claw count.
 {
  const caption=()=>$('say').textContent;
  startTrial(fresh());homeSave=localStorage.getItem(key);
  assert(startVisit(s,'snack',0));assert(visitAction(s,'offer'));step(2.5);
  assert(visitAction(s,'leave'));step(.4);assert.match(caption(),/おやつ.*肉球 ＋1/);
  witness(s,'selfReturn');assert(clawStart(s,'ready',.99));step(20);
  assert(!$('albumToast').innerHTML);assert.equal(s.diary.discovery.t,0);
  activate('clip-toe0');activate('clip-cut');step(1.6);activate('clip-leave');
  assert.match(caption(),/爪切り.*あと17本/);assert.equal(progress(s.diary).points,1);
  assert($('albumToast').innerHTML.includes(endings.selfReturn));
  until=0;step(.2);assert.doesNotMatch(caption(),/おやつ/);assert(!s.diary.stamp);
  step(discoverySeconds);assert(!s.diary.discovery);done();
  startTrial(fresh());homeSave=localStorage.getItem(key);
  complete(s,'service',0);step(.4);assert.match(caption(),/ごはん.*肉球 ＋2/);
  activate('toy');complete(s,'toy',-1);activate('leave');hud();
  assert.match(caption(),/猫じゃらし/);assert.equal($('badge').dataset.zero,'yes');
  assert.equal(progress(s.diary).points,2);done();
 }
 // Meals leave the caption to the cat after the opening line. No stale
 // time range, and a player action can interrupt the meal at any point.
 {
  const v=fresh(),at=18*3600;
  v.clock=at;v.house.remembered=true;
  const plan=mealPlan(v);plan.supper=at;plan.lunch=null;
  const old=trial;trial=null;
  try{
   trackClock(v);
   assert.match(roomNotice(v),/^晩ごはんはおにぎり。$/);
   for(const minute of [1,2,3,4]){
    v.clock=at+minute*60;trackClock(v);
    assert.equal(roomNotice(v),'');assert(clockViewState.get(v).meal);
   }
   v.clock=at+300;trackClock(v);assert.equal(roomNotice(v),'ごちそうさま。');
   v.clock+=61;trackClock(v);assert.equal(roomNotice(v),'');
   assert.equal(v.log.filter(line=>line.includes('晩ごはん')).length,1);
  }finally{trial=old}
 }
 {
  startTrial(fresh());homeSave=localStorage.getItem(key);
  for(const phase of ['bowlSleep','pillow-nap']){
   roomPhase(s.life,phase);
   for(const [hour,word] of [[5,'ひと眠り中'],[6,'お昼寝中'],[17.99,'お昼寝中'],[18,'ひと眠り中'],[21.5,'ひと眠り中']]){
    s.clock=hour*3600;assert(resumeCaption('すぅ……。').includes(word));
   }
  }
  done();
 }
 // A shift notice holds the receipt, not the reward, the clock or future discoveries.
 {
  startTrial(fresh());homeSave=localStorage.getItem(key);
  assert(workBegin(s,true));$('albumToast').hidden=true;
  assert(workEnd(s));showShiftEnd();
  for(const id of ['alone','stayed','early','called','selfReturn'])witness(s,id);
  const time=s.clock;
  for(let i=0;i<80;i++)tick(s,.04,false,stampCaptionBusy(performance.now()));
  hud();assert.match($('say').textContent,/終業報告/);
  assert(s.clock>time);assert.equal(s.diary.stamp.t,0);assert.equal(progress(s.diary).points,2);
  until=0;step(.2);assert.match($('say').textContent,/図鑑が5件.*肉球 ＋2/);
  step(2);assert(!s.diary.stamp);assert.equal(progress(s.diary).points,2);
  assert(!$('albumToast').hidden&&$('albumToast').innerHTML.includes(endings.alone));done();
 }
 // A normal award uses the overlay even if an older save requested paper.
 {
  for(const [grade,n] of [[-1,0],[0,1],[1,2],[5,6]]){
   const v=fresh(),d=v.diary;complete(v,'toy',grade);d.stamp.small=false;
   assert(!fullStamp(d));assert.equal(progress(d).points,n);
   for(let i=0;i<n;i++){
    d.stamp.t=pawArrival(i)-.01;assert.equal(stampFrame(d,progress(d)).filled,i);
    d.stamp.t+=.02;assert.equal(stampFrame(d,progress(d)).filled,i+1);
    assert(valid(copy(v)));
   }
   const origin=pawOrigin(v,{top:0,scale:1},n);
   assert(dist(v.cat,origin)>70);
   v.cat={...origin};assert.notEqual(pawOrigin(v,{top:0,scale:1},n),origin);
   watchDiary(v,stampDuration(d)+.01);assert(!d.stamp);assert.equal(progress(d).points,n);
  }
  const v=fresh();seedPrints(v,99);complete(v,'toy',0);
  assert(fullStamp(v.diary)&&!v.diary.stamp.up);
 }
 // Opening a card during the flight must show the same committed count.
 {
  const v=fresh();seedPrints(v,3);complete(v,'clean',0);
  startTrial(v);homeSave=localStorage.getItem(key);step(.2);
  const badge=$('badge');
  assert.equal(badge.dataset.rankLabel,'飼い主 5/20');
  assert.equal(badge.dataset.receipt,'トイレの神様 ＋2');
  assert.match(badge.getAttribute('aria-label'),/20個中5個.*トイレの神様 ＋2/);
  assert.equal(stampReceipt(null,performance.now()+4700),'トイレの神様 ＋2');
  assert.equal(stampReceipt(null,performance.now()+4900),'');
  activate('card');assert.match(popup.innerHTML,/スタンプ　<strong>5<\/strong> \/ 20/);
  activate('back');step(.1);assert.equal(badge.dataset.rankLabel,'飼い主 5/20');done();
 }
 // The card may fill while the cat eats, but the title and its one-off
 // unlock wait until the cat is done. Keep overflow and queued awards.
 for(const bonus of [0,1]){
  const v=fresh();seedPrints(v,19);v.scene='food';assert(serve(v));
  const d=v.diary;
  if(bonus){
   d.grades[v.day+'food'].value+=bonus;
   d.stamp=stampFor(d,stampIndex(d));
  }
  watchDiary(v,stampBeat(d.stamp)-.01);
  assert(!stampFrame(d,progress(d)).promoted);
  watchDiary(v,.02);
  assert(stampFrame(d,progress(d)).promoted);
  assert(mealInProgress(v));
  watchDiary(v,stampDuration(d)+3);
  assert.equal(d.stamp.t,rankBeat(d));assert(!canStamp(v));assert(valid(copy(v)));
  const w=copy(v);resume(w,10);w.meal='pause';
  watchDiary(w,12);assert(!canStamp(w));assert.equal(w.diary.stamp.t,rankBeat(d));
  Object.assign(w,{meal:'done',outcome:'stayed',remaining:0});
  complete(w,'service',0);
  assert(canStamp(w));assert.equal(w.diary.stamp.kind,'food');
  const frame=stampFrame(w.diary,progress(w.diary));
  assert(frame.finished&&frame.rank.level===2);assert.equal(frame.rank.filled,bonus);
  watchDiary(w,rankHold+2*rankFade+.1);
  assert.equal(w.diary.stamp.kind,'service');assert.equal(progress(w.diary).points,22+bonus);
 }
 // A +2 water bonus crossing the *second* threshold while eating shows
 // 20 on the badge even as the certificate is printing its 19th paw.
 // A caller after the meal gets the first three seconds of the caption.
 for(const answer of [false,true]){
  const v=fresh();seedPrints(v,37);v.scene='food';assert(serve(v));
  const d=v.diary;watchDiary(v,3);v.house.water=true;
  assert(complete(v,'water',1));assert.equal(progress(d).points,40);
  startTrial(v);homeSave=localStorage.getItem(key);until=0;
  watchDiary(s,1.3);hud();
  assert.match($('say').textContent,/水を替えた。.*＋2/);
  assert.equal($('badge').dataset.rankLabel,'お世話係 20/20');
  const labels=[],oldText=g.fillText;g.fillText=t=>labels.push(t);drawStamp(s);g.fillText=oldText;
  assert(labels.includes('20 / 20')&&!labels.includes('あと1個で昇格！'));
  watchDiary(s,1.3);hud();assert(mealInProgress(s));
  assert.equal($('badge').dataset.rankLabel,'専属お世話係 0/20');
  labels.length=0;g.fillText=t=>labels.push(t);drawStamp(s);g.fillText=oldText;
  assert(labels.includes('Lv.3 に昇格！'));
  watchDiary(s,10);assert(!canStamp(s));assert.equal(d.stamp.t,rankBeat(d));
  assert(valid(copy(s)));
  Object.assign(s,{meal:'done',outcome:'stayed',remaining:0});
  ensureGuests(s).bell={day:s.day,i:0,left:waitAtDoor(0),absent:false};
  hud();assert.match($('say').textContent,/ピンポーン/);
  tickDoorstep(s,2.9);watchDiary(s,2.9);assert.equal(d.stamp.t,rankBeat(d));
  if(answer){
   assert(startGuest(s,0));watchDiary(s,10);assert.equal(d.stamp.t,rankBeat(d));
   endGuest(s);
  }else tickDoorstep(s,.2);
  watchDiary(s,1);hud();assert.match($('say').textContent,/次は何なりと/);
  assert.equal($('badge').dataset.rankLabel,'専属お世話係 0/20');
  watchDiary(s,6);hud();assert(!d.stamp);assert(!/ピンポーン/.test($('say').textContent));
  done();
 }
 // A snack earned after the promotion appeared must not rewind the count
 // or restart the promotion on return. An unseen promotion still plays.
 for(const seen of [true,false]){
  const v=fresh();seedPrints(v,16);v.house.tray=true;complete(v,'tray',2);
  if(seen)v.diary.stamp.t=rankBeat(v.diary)+1;
  startTrial(v);homeSave=localStorage.getItem(key);
  activate('visit-menu');activate('visit-snack');s.visit.result='eat';
  activate('visit-offer');step(2.5);
  const badge=$('badge'),label=badge.dataset.rankLabel;
  assert.equal(label,progress(s.diary).title+' 1/20');
  activate('visit-leave');step(.1);resumeCopy();
  assert.equal(badge.dataset.rankLabel,label);
  assert.match(badge.getAttribute('aria-label'),/20個中1個/);
  if(!seen){
   assert(s.diary.stamp.up);step(rankBeat(s.diary));
   assert.match($('say').textContent,/ゆっくりまばたき/);
   assert.equal(badge.dataset.rankLabel,label);
   step(stampDuration(s.diary)-s.diary.stamp.t+.1);
  }
  assert.equal(s.diary.stamp.kind,'snack');
  assert.match($('say').textContent,/手からおやつを食べた。.*肉球 ＋1/);
  assert.equal(badge.dataset.rankLabel,label);
  step(2);assert(!s.diary.stamp);assert.equal(progress(s.diary).points,21);done();
 }
 // Stamp times and the queue use the same ledger.
 {
  const pair=fresh();complete(pair,'sand',0);complete(pair,'clean',0);
  const at=rankBeat(pair.diary);
  assert.equal(cardOpacity(0,at),0);assert(cardOpacity(.3,at)>.1&&cardOpacity(.3,at)<.9);
  assert.equal(cardOpacity(1,at),1);assert.equal(cardOpacity(at-.3,at),0);
  watchDiary(pair,stampDuration(pair.diary)+.01);assert(!fullStamp(pair.diary));
  const v=fresh();seedPrints(v,119);complete(v,'food');complete(v,'toy');
  startTrial(v);homeSave=localStorage.getItem(key);
  assert.equal(v.diary.stamp.kind,'food');
  const beat=stampBeat(v.diary.stamp);
  assert(Math.abs(rankBeat(v.diary)-beat-1.1)<1e-6);
  step(beat+.08);
  const marks=[],originalText=g.fillText;g.fillText=t=>marks.push(t);drawStamp(s);g.fillText=originalText;
  assert(marks.includes('Lv.6 に昇格！')&&marks.includes('20 / 20'));
  assert.equal(stampFrame(s.diary,progress(s.diary)).filled,20);
  assert.equal($('badge').dataset.rankLabel,'一人前の下僕 1/20');
  resumeCopy();step(2.2);assert.equal($('badge').dataset.rankLabel,'一人前の下僕 1/20');
  step(stampDuration(s.diary)-s.diary.stamp.t-1);assert(s.diary.stamp.up);assert.equal($('badge').dataset.rankLabel,'一人前の下僕 1/20');
  step(1.45);assert(!fullStamp(s.diary));assert.equal(s.diary.stamp.kind,'toy');
  assert.equal($('say').textContent,'ひと遊びした。　肉球 ＋1');
  assert(!$('albumToast').innerHTML);
  const savedPrint=g.fillText,labels=[];
  g.fillText=v=>labels.push(v);drawStamp(s);g.fillText=savedPrint;assert.equal(labels.length,0);
  step(4);assert(!s.diary.stamp);assert.equal(progress(s.diary).points,121);done();
  const legacy=fresh();complete(legacy,'food');delete legacy.diary.stamp.index;
  assert(valid(legacy));complete(legacy,'toy');assert.equal(stampIndex(legacy.diary),0);
  legacy.diary.stamp.index=1;assert(!valid(legacy));
  const roll=fresh();seedPrints(roll,119);complete(roll,'box');roll.house.box='nest';
  roll.diary.stamp.t=stampBeat(roll.diary.stamp,1)-.55;assert.equal(stampFrame(roll.diary,progress(roll.diary)).filled,20);
  roll.diary.stamp.t=stampBeat(roll.diary.stamp,1)+.05;assert.equal(stampFrame(roll.diary,progress(roll.diary)).filled,1);
  roll.diary.stamp.t=stampDuration(roll.diary)-.05;assert(valid(roll));
  console.log('Paw flight, queued stamps, full card, rollover, title hold and legacy save OK');
 }
 {
  const kitchenTrial=id=>{
   const v=fresh();v.life.birdIn=-1;
   if(id)setupCheck(v,state=>kitchenCheck(state,id));
   startTrial(v);homeSave=localStorage.getItem(key);hud();assert(valid(s));
  };
  // From the kitchen floor to the bag and back. Check both timing windows
  // and resume midway through the jump with the same visible coordinates.
  for(const delay of [.1,3.9,5.1]){
   kitchenTrial();activate('kitchen');activate('kit-cook');
   step(6.6);
   let prev=kitchenCatPose(s.kitchen);
   const follow=n=>{
    for(let i=0;i<n;i++){
     tick(s,.02);const here=kitchenCatPose(s.kitchen);
     assert(dist(prev,here)<14,JSON.stringify({delay,prev,here}));
     prev=here;
    }
   };
   follow(Math.round((bake.done-6.6+delay)*50));
   activate('kit-bag');assert.equal(dist(prev,kitchenCatPose(s.kitchen)),0);
   follow(12);resumeCopy();assert.equal(dist(prev,kitchenCatPose(s.kitchen)),0);
   assert.equal(dist(prev,kitchenCatPose(replayKitchen(kitchenPose(s.kitchen)))),0);
   follow(24);assert(!s.kitchen.dodge);assert.equal(s.kitchen.phase,delay>4.8?'floor':'safe');done();
  }
  const rub=spots=>{for(const p of spots)if(s.kitchen.mode==='sweep')point(floorHandle(p).x,p.y-96);else point(p.x,p.y)};
  kitchenTrial();point(161,317);assert.equal(s.scene,'kitchen');point(173,104);
  step(2.6);assert.equal(s.kitchen.phase,'mix');resumeCopy();
  step(bake.done-2.7);assert.equal(s.kitchen.phase,'mix');assert(!s.kitchen.run);
  step(.3);assert.equal(s.kitchen.phase,'reach');point(58,114);step(11);assert.equal(s.kitchen.phase,'safe');
  resumeCopy();
  assert.match(kitchenHint(s.kitchen),/ホットケーキが完成/);
  assert.match(resumePanel(),/台所.*ホットケーキが完成！\n小麦粉も無事/);
  assert.match(kitchenPanel(s.kitchen),/kit-back" class="sun"/);
  assert(!kitchenPanel(s.kitchen).includes('disabled'));
  const savedKitchen=JSON.stringify(s);
  activate('help');assert.match(popup.innerHTML,/片付けは終わりました/);
  activate('lesson');assert.match(popup.innerHTML,/スキップして台所に戻る/);
  for(let page=1;page<firstSteps.length;page++)activate('lesson-next');
  assert.match(popup.innerHTML,/>台所に戻る</);activate('lesson-end');
  assert(!popup.open);assert.equal(JSON.stringify(s),savedKitchen);
  assert(s.diary.jobs.includes('1safe'));activate('kit-back');assert.equal(s.scene,'room');done();
  for(const reach of [29,35,52]){
   let prev=0;
   for(let x=25;x<=337;x++){
    const grip=handleX(x,reach);
    assert(grip>prev&&grip>=14&&grip<=346);
    assert(Math.abs(toolX(grip,reach)-x)<.001);
    assert.equal(Math.sign(grip-x),Math.sign(x-180));prev=grip;
   }
  }
  function pickupAll(){
   const drops=dropTargets(s.kitchen);
   assert.equal(drops.length,dropCount(s.kitchen));
   assert(drops.length>0);
   for(const item of drops){
    const count=dropCount(s.kitchen);
    assert(!s.diary.jobs.includes(s.day+'pickup'));
    const beforePickup=kitchenCatPose(s.kitchen);
    point(item.x,item.y);
    assert.equal(dist(beforePickup,kitchenCatPose(s.kitchen)),0);
    assert.equal(dropCount(s.kitchen),count-1,'one tap for '+item.bit);
    assert(!(remainingDrops(s.kitchen)&item.bit));assert(valid(s));
   }
   assert.equal(s.diary.jobs.filter(x=>x===s.day+'pickup').length,1);
  }
  for(const mode of ['top','bottom','side','left','right']){
   for(let x=24;x<340;x+=5)for(let y=30;y<350;y+=7){
    const p={x,y},h=gripPoint(p,mode);
    assert(dist(gripPoint(h,mode,true),p)<.001,mode+' grip');
    assert(h.x>=10&&h.x<=350&&h.y>=10&&h.y<=350);
   }
  }
  for(const mode of ['top','side','left','right','direct']){
   for(const x of [75,107,180,245,285])for(const y of [266,306,333]){
    const tip=tipFor(x,y),handle=wandPoint(tip,mode);
    assert(dist(tip,wandPoint(handle,mode,true))<.001);
   }
  }
  for(let i=0;i<=840;i++){
   const lid=lidPose(i/100,0);
   const edge=Math.hypot(17*Math.sin(lid.angle),6*Math.cos(lid.angle));
   assert(Math.abs(lid.y+edge-sillY)<.001);
  }
  assert.equal(lidPose(6.4,thrillImpact-1).x,lidShelf.x);
  assert.equal(lidPose(6.4,thrillImpact).y,lidRest.y);
  assert.equal(lidPose(6.4,4).x,lidRest.x);
  kitchenTrial('night');thrillRaces.add(s.kitchen.run);
  prepareUntil(s,()=>!!s.thrill);prepareUntil(s,()=>!s.thrill);
  assert(s.kitchen.fallen&loose.lid);assert(debrisHit(s.kitchen,lidRest));
  resumeCopy();assert(replayKitchen(kitchenPose(s.kitchen)).fallen&loose.lid);
  point(lidRest.x,lidRest.y);assert(debris(s.kitchen));assert(!debrisHit(s.kitchen,lidRest));
  assert.equal(s.kitchen.picked,looseBit*loose.lid);
  pickupAll();assert(!debris(s.kitchen));assert(kitchenDirty(s.kitchen));done();
  // The towel can follow the wrist, or start directly over a wet spot.
  kitchenTrial('paw');activate('kit-cat');point(66,287);assert(s.kitchen.wiping);step(.72);resumeCopy();step(.9);
  assert.equal(s.kitchen.phase,'tidy');done();
  kitchenTrial('dryer');
  const drag=(x,y)=>stage.onpointermove({clientX:x,clientY:y,pointerId:9});
  stage.onpointerdown({clientX:286,clientY:322,pointerId:9,preventDefault(){}});
  assert.deepEqual(s.kitchen.hand,towelRest);assert.equal(s.kitchen.wet,31);
  for(const [i,wet] of [[0,30],[1,28],[3,20],[2,16],[4,0]]){
   const q=bathSpots[i];drag(towelHandle(q).x,towelHandle(q).y);assert.equal(s.kitchen.wet,wet);
   if(wet)assert.deepEqual(s.kitchen.hand,q);
  }
  assert.equal(s.kitchen.mode,'room');assert(!press);done();
  kitchenTrial('dryer');
  stage.onpointerdown({clientX:286,clientY:322,pointerId:9,preventDefault(){}});
  drag(66,287);stage.onpointercancel({pointerId:9});
  assert(!s.kitchen.hand&&!press);point(towelHandle(bathSpots[3]).x,towelHandle(bathSpots[3]).y);assert.equal(s.kitchen.wet,22);
  rub(bathSpots);assert.equal(s.kitchen.mode,'room');done();
  kitchenTrial('paw');activate('kit-cat');assert.equal(s.kitchen.mode,'wipe');
  point(118,257);assert(s.kitchen.wiping);step(.85);assert.equal(s.kitchen.mode,'wipe');step(.75);assert.equal(s.kitchen.phase,'tidy');assert(!s.kitchen.floor);
  activate('kit-back');step(4);assert.equal(progress(s.diary).points,1);done();
  kitchenTrial('room-prints');step(1.7);beginMop(s);
  s.cat={x:310,y:288};cleanAt(s,{...s.cat});
  assert(s.house.dodge.jump&&s.house.dodge.goal.x<310);
  step(.28);assert(s.cat.x<310);assert(dodgeFrame(s.house.dodge).lift>43);done();
  // Clean paws, heading back to the powder. Erasing it changes only the goal.
  kitchenTrial('dryer');rub(bathSpots);step(4);activate('kit-floor');
  const washed=kitchenCatPose(s.kitchen);
  assert(washed.moving&&washed.x<180);rub([flourSpots[0]]);
  assert.equal(dist(washed,kitchenCatPose(s.kitchen)),0);
  resumeCopy();assert.equal(dist(washed,kitchenCatPose(s.kitchen)),0);
  rub(flourSpots.slice(1));assert.equal(s.kitchen.phase,'tidy');
  let prior=washed;
  for(let i=0;i<110;i++){
   step(.02);
   const k=s.kitchen,p=k.dodge?kitchenCatPose(k):{x:195,y:272};
   assert(dist(prior,p)<6);prior=p;
  }
  assert(!s.kitchen.dodge);done();
  kitchenTrial('floor');
  const feet=kitchenCatPose(s.kitchen);
  scrubKitchen(s,{x:335,y:feet.y},{x:130,y:feet.y});
  assert(s.kitchen.dodge.jump);step(.28);resumeCopy();
  const still=kitchenPose(s.kitchen);
  assert(dodgeFrame(replayKitchen(still).dodge).lift>43);
  step(.6);assert(dodgeFrame(replayKitchen(still).dodge).lift>43);done();
  // The last print sits directly under the cat at the end of the route.
  kitchenTrial('floor');rub(flourSpots.slice(0,5));
  const atEnd=kitchenCatPose(s.kitchen);
  rub(flourSpots.slice(5));assert.equal(s.kitchen.mode,'room');
  assert.equal(dist(atEnd,kitchenCatPose(s.kitchen)),0);
  let prevPose=atEnd;
  for(let i=0;i<160&&!s.kitchen.floor;i++){
   step(.02);const pose=kitchenCatPose(s.kitchen);
   assert(dist(prevPose,pose)<8);prevPose=pose;
   if(i===8){
    resumeCopy();assert.equal(dist(prevPose,kitchenCatPose(s.kitchen)),0);
    assert(dist(prevPose,kitchenCatPose(replayKitchen(kitchenPose(s.kitchen))))<2);
   }
  }
  assert.equal(s.kitchen.floor,2);done();
  kitchenTrial('powder-door');activate('kit-door');activate('kit-back');activate('kitchen');activate('kit-door');step(.1);
  assert(s.kitchen.closed&&s.kitchen.outside);assert(!kitchenPanel(s.kitchen).includes('kit-cat'));
  activate('kit-cat');assert.equal(s.kitchen.mode,'room');
  activate('kit-door');activate('kit-cat');assert.equal(s.kitchen.mode,'rinse');done();
  kitchenTrial('powder-door');activate('kit-door');step(1.15);
  const midWalk=kitchenCatPose(s.kitchen);assert(midWalk.moving);
  activate('kit-floor');rub(flourSpots.slice(0,3));
  assert.equal(dist(kitchenCatPose(s.kitchen),midWalk),0);
  for(let i=0;i<120&&!s.kitchen.floor;i++)step(.02);
  assert.equal(s.kitchen.floor,8);done();
  kitchenTrial('floor');activate('kit-back');activate('kit-back');activate('kitchen');
  assert(s.kitchen.outside);s.kitchen.floor=33;
  let priorDoor=kitchenCatPose(s.kitchen);
  for(let i=0;i<130;i++){
   tick(s,.02);const here=kitchenCatPose(s.kitchen);
   assert(dist(here,priorDoor)<4);priorDoor=here;
  }
  assert.equal(s.kitchen.floor,33);assert.equal(s.kitchen.step,5);done();
  kitchenTrial('flour');step(9);assert(seen('whiteCat'));step(8);
  assert.equal(s.kitchen.floor,63);activate('kit-floor');point(68,152);assert.equal(s.kitchen.floor,62);
  activate('kit-back');activate('kit-back');assert(tomorrow(s));resumeCopy();point(159,317);
  const atDoor=kitchenCatPose(s.kitchen);
  assert.equal(s.kitchen.floor,62);activate('kit-floor');rub(flourSpots.slice(1));assert(!s.kitchen.floor);
  assert.equal(dist(atDoor,kitchenCatPose(s.kitchen)),0);
  step(1.8);assert.equal(s.kitchen.floor,2);activate('kit-door');activate('kit-floor');point(floorHandle(flourSpots[1]).x,181);step(3);
  assert(!s.kitchen.floor);activate('kit-cat');point(118,257);resumeCopy();
  assert.equal(s.kitchen.dirt,30);assert.equal(s.kitchen.wet,1);rub(bathSpots.slice(1));
  assert.equal(s.kitchen.mode,'dry');s.diary.bath.air=true;activate('kit-fan');step(1.6);
  assert.equal(s.kitchen.phase,'tidy');assert.equal(s.diary.jobs.length,2);done();
  kitchenTrial('dryer');activate('kit-fan');step(1.6);assert.equal(s.kitchen.wet,31);rub(bathSpots);
  assert.equal(s.kitchen.floor,63);resumeCopy();assert(!s.kitchen.dirt&&!s.kitchen.wet);
  step(5.2);assert.equal(s.kitchen.dirt,1);assert(seen('whiteAgain'));
  activate('kit-cat');point(118,257);step(1.6);activate('kit-door');step(8);assert.equal(s.kitchen.dirt,0);
  activate('kit-floor');rub(flourSpots);assert.equal(s.diary.jobs.length,2);
  finishKitchen(s);assert.equal(s.diary.jobs.length,2);done();
  kitchenTrial('bath');point(143,154);assert.equal(s.kitchen.dirt,23);assert.equal(s.kitchen.wet,8);
  point(277,136);assert.equal(s.kitchen.dirt,7);assert.equal(s.kitchen.wet,24);
  assert(!s.kitchen.hand);resumeCopy();rub(bathSpots.slice(0,3));assert.equal(s.kitchen.mode,'dry');
  // A clean-looking, still-wet spot cannot be found by the player.
  // Record the real renderer's markers and use those to finish drying.
  const originalDrop=waterDrop,drawn=[];
  try{
   waterDrop=(x,y,t)=>{drawn.push({x,y});originalDrop(x,y,t)};
   draw(s);assert.equal(drawn.length,5);assert.deepEqual(drawn,bathSpots);
   rub(drawn.slice(0,3));drawn.length=0;draw(s);
   assert.deepEqual(drawn,bathSpots.slice(3));rub(drawn.slice());
   assert.equal(s.kitchen.wet,0);assert.equal(s.kitchen.mode,'room');
  }finally{waterDrop=originalDrop}
  done();
  const earlier=fresh();kitchenCheck(earlier,'flour');knockFlour(earlier);
  earlier.kitchen.dirt=7;assert(valid(earlier));tick(earlier,.1);assert(valid(earlier));
  kitchenTrial('bath');s.saved=100000;s.clock=20.5*3600;s.lead=25*60;
  point(118,257);const partial=copy(s.kitchen);
  resume(s,100000+6*3600000);resume(s,100000+655*60000);assert.deepEqual(copy(s.kitchen),partial);
  assert.equal(s.clock,20.5*3600);assert.equal(s.deferred,0);
  for(let i=0;i<300;i++)tick(s,1);
  rub(bathSpots.slice(1));rub(bathSpots);activate('kit-back');
  assert.equal(s.clock,20.5*3600+300*wallRate);assert(!s.deferred);assert.equal(s.kitchen.floor,63);
  const before=s.clock;point(160,319);activate('kit-back');assert.equal(s.clock,before);done();
  kitchenTrial('bath');point(118,257);pause();assert.match(popup.innerHTML,/お風呂の途中/);
  activate('deferKitchen');assert.equal(s.scene,'room');step(4);point(159,317);
  assert.equal(s.kitchen.mode,'rinse');assert.equal(s.kitchen.dirt,30);
  for(const bad of [{wet:32},{floor:64},{step:-1},{mode:'missing'},{dirt:1,wet:1},{t:Infinity},{phase:'idle'}]){
   const v=copy(s);Object.assign(v.kitchen,bad);assert(!valid(v));
  }
  done();
  for(const [hour,min,ok] of [[23,59,false],[0,0,true],[3,59,true],[4,0,false]]){
   const v=fresh();kitchenCheck(v,'flour');v.clock=3600;
   const now=new Date(2026,11,17,hour,min).getTime();tryNight(v,now,()=>0);
   assert.equal(!!v.kitchen.run,ok);assert(valid(v));
   if(ok){delete v.kitchen.run;tryNight(v,now,()=>0);assert(!v.kitchen.run)}
  }
  // Legacy leap and dodge saves now share the floor landing, with and without flour, and the next-lap handoff.
  for(const jump of ['leap','dodge'])for(const dirty of [false,true])for(const encore of [false,true]){
   const k=newKitchen();beginRace(k,encore?2:1);
   Object.assign(k,{night:true,phase:dirty?'fall':'safe',t:dirty?2.45:0,dirt:dirty?31:0,floor:dirty?1:0});
   Object.assign(k.run,{t:6.82,jump});
   let prev=raceExitPose(k);
   assert.equal(prev.x,171);assert.equal(prev.y,292);
   for(let i=683;i<=840;i++){
    k.run.t=i/100;
    const next=raceExitPose(k);
    assert(Math.hypot(next.x-prev.x,next.y-prev.y)<5);
    prev=next;
   }
   delete k.run;
   const target=encore?{x:18,y:122}:kitchenCatPose(k);
   assert.equal(prev.x,target.x);assert.equal(prev.y,target.y);
   if(dirty&&!encore){
    kitchenPhase(k,'floor');
    assert.equal(prev.x,kitchenCatPose(k).x);assert.equal(prev.y,kitchenCatPose(k).y);
   }
  }
  // Exercise the ordinary exit without the random thriller (forced above).
  settings.thriller={race:0};
  kitchenTrial('night');const time=s.clock;activate('kit-vase');step(2);
  const dish=fallingDish(s.kitchen.run);point(dish.x,dish.y);step(2.5);resumeCopy();step(2);
  assert.equal(raceOutcome(s.kitchen),'partial');
  assert.equal(raceHint(s.kitchen.run),raceLines.partial);step(1.9);
  assert.equal(s.clock,time);assert.equal(s.kitchen.phase,'fall');step(3);
  assert(!s.kitchen.run);assert.equal(s.kitchen.vase,'saved');assert(seen('whiteCat'));done();
  for(const caught of [false,true]){
   kitchenTrial('encore');assert.equal(s.kitchen.run.lap,2);assert.equal(testBalance(s.kitchen),1000);
   const balance=caught?1000:700;
   assert.equal(s.kitchen.fallen,loose.bag);assert.equal(s.kitchen.vase,'tipped');
   step(2);
   if(caught){const p=fallingDish(s.kitchen.run);point(p.x,p.y)}
   step(1.6);
   if(!caught){
    const n=s.kitchen.run;
    assert(!raceHands.has(n));assert(lateDish(n));
    assert.match(kitchenPanel(s.kitchen),/disabled>皿が割れた/);
    activate('kit-plate');assert(!raceHands.has(n));
    const p=fallingDish(n);point(p.x,p.y);point(p.x,p.y);
    assert.deepEqual(raceHands.get(n).map(h=>h.kind),['miss']);
    assert(!lateDish(n));assert.equal(n.plate,'broken');
   }
   step(.4);resumeCopy();assert.equal(testBalance(s.kitchen),balance);
   assert.equal(s.kitchen.fallen,loose.bag|loose.spoon);
   step(2.6);
   assert(debris(s.kitchen));assert.equal(brokenPlates(s.kitchen),caught?0:1);
   activate('kit-back');resumeCopy();activate('kitchen');step(2.4);
   assert.equal(s.kitchen.run.plate,'empty');assert.equal(s.kitchen.fallen,7);
   step(8);assert(!s.kitchen.run);assert.equal(testBalance(s.kitchen),balance);
   assert.equal(s.kitchen.phase,'floor');assert(s.kitchen.floor&1);assert(!s.diary.album.length);
   step(8);assert.equal(s.kitchen.floor,63);
   for(const q of flourSpots){
    point(q.x,q.y);assert.equal(s.kitchen.mode,'sweep');assert(debris(s.kitchen));activate('kit-back');
   }
   const frame=kitchenPose(s.kitchen);
   assert.equal(replayKitchen(frame).fallen,7);
   assert.equal(replayKitchen(frame.slice(0,17)).fallen,0);
   const bad=copy(s);bad.kitchen.fallen=16;assert(!valid(bad));
   activate('kit-back');assert(tomorrow(s));resumeCopy();activate('kitchen');
   assert.equal(s.kitchen.fallen,7);assert(debris(s.kitchen));
   const beforePick=dropCount(s.kitchen);
   if(caught)point(94,326);else point(145,324);
   assert.equal(dropCount(s.kitchen),beforePick-1);
   resumeCopy();assert.equal(dropCount(replayKitchen(kitchenPose(s.kitchen))),beforePick-1);
   pickupAll();
   assert(!debris(s.kitchen));assert.equal(s.kitchen.floor,63);
   assert.equal(testBalance(s.kitchen),balance);resumeCopy();assert(!debris(s.kitchen));done();
  }
  // A perfect three-lap run must not manufacture any mess.
  kitchenTrial('night');s.kitchen.run.laps=3;activate('kit-vase');activate('kit-bag');
  for(let i=0;i<2;i++){step(2);activate('kit-plate');step(6.44)}
  step(8.5);assert(!s.kitchen.run);assert(!debris(s.kitchen));assert.equal(s.kitchen.phase,'safe');
  assert.match(kitchenHint(s.kitchen),/運動会/);
  assert.equal(testBalance(s.kitchen),1000);assert(!s.kitchen.floor);done();
  kitchenTrial('powder-door');resumeCopy();step(4);
  assert(!s.kitchen.outside&&s.kitchen.closed);assert.equal(s.kitchen.step,2);
  activate('kit-door');step(2);assert.equal(s.kitchen.step,3);done();
  settings.thriller={race:100};kitchenTrial('shards');
  assert(!s.thrill&&!s.kitchen.run);assert(s.kitchen.fallen&loose.lid);
  assert.equal(brokenPlates(s.kitchen),2);done();
  settings.thriller={race:0};kitchenTrial('shards');delete settings.thriller;assert(debris(s.kitchen));assert.equal(brokenPlates(s.kitchen),2);
  assert.match(resumePanel(),/落ちた物/);assert.match(kitchenPanel(s.kitchen),/kit-pick/);
  activate('kit-back');assert(tomorrow(s));resumeCopy();activate('kitchen');
  assert(debris(s.kitchen));activate('kit-pick');assert.equal(dropCount(s.kitchen),23);
  stage.onpointerdown({clientX:125,clientY:224,pointerId:9,preventDefault(){}});
  drag(145,324);stage.onpointerup({pointerId:9});assert.equal(dropCount(s.kitchen),23);
  point(125,224);assert.equal(dropCount(s.kitchen),22);
  assert(!pickUp(s,1));assert(!pickUp(s,6));
  const partialDrops=remainingDrops(s.kitchen);
  activate('kit-back');resumeCopy();activate('kitchen');
  assert.equal(remainingDrops(s.kitchen),partialDrops);pickupAll();assert(!debris(s.kitchen));
  assert.equal(brokenPlates(s.kitchen),2);done();
  kitchenTrial('room-prints');step(1.7);resumeCopy();
  assert(s.kitchen.extra.length>=2&&s.kitchen.prints.length>=4);
  const home=copy(s.kitchen.prints),first=home[0];
  // Pad toes point up at zero rotation. Check the actual travel vector.
  const aligned=(angle,dx,dy)=>assert(Math.abs(Math.sin(angle)*dx-Math.cos(angle)*dy-Math.hypot(dx,dy))<1e-7);
  for(let lane=0;lane<=3;lane++)for(let i=1;i<=5;i++){
   const a=trackSpot({lane},i-1),b=trackSpot({lane},i);
   aligned(kitchenAngles.get(b.x+','+b.y),b.x-a.x,b.y-a.y);
  }
  for(const p of home)aligned(p.angle,69,-109);
  const turn=copy(s);
  turn.cat={x:160,y:180};roomTracks(turn,{x:165,y:180});
  aligned(turn.kitchen.prints.at(-1).angle,-5,0);
  const frame=pose(turn);
  assert.deepEqual(frameState(copy(frame),turn.day).kitchen.prints,turn.kitchen.prints);
  frame[31]=packSpots(home);
  assert.deepEqual(frameState(frame,turn.day).kitchen.prints,home.map(({x,y})=>({x,y})));
  const oldPrints=copy(s);for(const p of oldPrints.kitchen.prints)delete p.angle;
  assert(valid(oldPrints));oldPrints.kitchen.prints[0].angle=4;assert(!valid(oldPrints));
  point(first.x,first.y);assert.equal(s.chore,'mop');
  point(floorHandle(first).x,first.y-96);resumeCopy();assert(s.kitchen.prints.length>0&&s.kitchen.prints.length<home.length);assert(!s.kitchen.prints.some(p=>dist(first,p)<20));
  for(const p of s.kitchen.prints)assert(home.some(q=>q.x===p.x&&q.y===p.y&&q.angle===p.angle));
  activate('putAway');activate('kitchen');assert.equal(s.kitchen.floor,63);
  activate('kit-cat');point(118,257);step(1.6);activate('kit-door');activate('kit-floor');
  rub([...flourSpots,...s.kitchen.extra]);assert(!kitchenDirty(s.kitchen));
  assert(!s.diary.jobs.length);activate('kit-mop');assert.equal(s.chore,'mop');
  for(const p of copy(s.kitchen.prints))if(s.chore==='mop')point(floorHandle(p).x,p.y-96);
  assert.equal(s.kitchen.phase,'tidy');assert.equal(s.diary.jobs.length,3);done();
  console.log('Door, persistent shards, renewed tracks, room mop and completion OK');
  console.log('Kitchen, paw, both cleaning orders, saved masks, T61 clock, night boundaries, dish ledger and isolation OK');
 }
 // Exercise event links and buttons through the generated dispatch, then
 // let the same model, HUD and draw functions as normal play run the scene.
 assert.equal(new Set(checks.map(c=>c.id)).size,checks.length);
 assert.deepEqual([...new Set(checks.map(c=>c.entry).filter(Boolean))].sort(),Object.keys(endings).sort());
 for(const [gift,id,prop,log] of [[undefined,'awardCat','awardPaper','賞状を置いたら'],['shield','awardBox','awardBox','化粧箱にすっぽり']]){
  const v=fresh('もなか','called');awardCatMorning(v,gift);
  assert(valid(v));tick(v,.04);
  const entry=v.diary.album.find(e=>e.id===id);
  assert(entry.frames.length>1&&entry.frames.every(f=>{
   const replay=frameState(f,v.day);
   return awardCatHere(replay)&&replay.house[prop];
  }));
  const restored=copy(v);assert(valid(restored));
  assert(!valid({...restored,house:{...restored.house,awardPaper:true,awardBox:true}}));
  for(let i=0;i<150;i++)tick(restored,.04);
  assert(!restored.house.awardPaper&&!restored.house.awardBox&&valid(restored));
  assert.equal(restored.log.filter(m=>m.includes(log)).length,1);
  assert.deepEqual(restored.diary.album,[entry]);
 }
 // Keep explicit breaks at phrase boundaries even with two notifications.
 const captions=new Set();
 function checkCaption(){
  const msg=$('say').textContent;
  if(!msg||captions.has(msg))return;
  captions.add(msg);
  // 310px play area with 12px horizontal padding at 13px per full-width character.
  const lines=msg.split('\n');
  assert(lines.every(line=>line==='！'||!/[「『（]$|^[。、！？）」』]/u.test(line)),msg);
  assert(lines.reduce((n,line)=>n+Math.ceil(Array.from(line).length/22),0)<=3,msg);
 }
 const original=s;
 const priorName=s.name;
 activate('menu');assert.doesNotMatch(popup.innerHTML,/data-act="(?:checks|lab)"/);
 activate('lab');activate('lab-events');assert.match(popup.innerHTML,/data-act="checks"/);
 activate('checks');assert.equal(menu,'checks');
 assert.equal(checkShown.length,checks.length);
 assert.equal(normalizeCheck('探索BGM'),normalizeCheck('捜索BGM'));
 {
  const v=checkState('');napCheck(v);v.life.time=4;
  const choices=Array.from({length:100},(_,i)=>thrillTrack(undefined,()=>i/100));
  assert.equal(choices.filter(track=>track==='classic').length,10);
  assert.equal(choices.filter(track=>track==='step').length,90);
  for(const track of ['classic','step']){
   assert.equal(thrillTrack(track,()=>{throw Error('fixed track rolled')}),track);
   const test=copy(v);settings.thrillMusic=track;
   assert(tryThrill(test,'nap',Math.random,true));assert.equal(test.thrill.track,track);
   assert(validThrill({...test.thrill,track:undefined}));assert(!validThrill({...test.thrill,track:'bad'}));
   delete settings.thrillMusic;
   const back=JSON.parse(JSON.stringify(test));
   prepareUntil(back,()=>back.diary.album.some(e=>e.id==='thriller'));
   assert.equal(back.diary.album.find(e=>e.id==='thriller').thrill.track,track);
  }
  settings.thriller={nap:0,toy:32,race:100};
  assert.deepEqual(Object.keys(thrillDefaults).map(k=>thrillRate(k)),[5,5,5]);
  trial='model';
  assert.deepEqual(Object.keys(thrillDefaults).map(k=>thrillRate(k)),[0,32,100]);
  assert(!tryThrill(v,'nap',()=>0));assert(!v.house.thrillTried);
  settings.thriller.nap=37;
  assert(!tryThrill(v,'nap',()=>.37));
  settings.thriller.nap=100;v.house.thrillSeen=true;assert(tryThrill(v,'nap'));
  trial=null;
  settings.thriller={nap:0,toy:0,race:0};
  for(const c of checks.filter(c=>c.entry==='thriller')){
   runCheck(c);
   if(s.kitchen?.run){
    assert(!s.thrill);
    prepareUntil(s,()=>!!s.thrill);
    assert.equal(s.thrill.kind,'race');
    if(c.id.startsWith('kitchen-'))assert.equal(raceOutcome(s.kitchen),c.id.slice(8));
   }
   assert(s.thrill,c.id);endTrial();
  }
  delete settings.thriller;
 }
 // No idle, shallow sleep, slow feather, near miss or repeat rolls.
 {
  const v=checkState('');napCheck(v);
  assert(!tryThrill(v,'nap',()=>0));v.life.time=4;
  assert(!tryThrill(v,'nap',()=>.05));assert(!tryThrill(copy(v),'nap',()=>0));
  const w=checkState('awake');checkToy(w,'miss');prepareUntil(w,()=>w.toy.phase==='miss');
  const a=w.toy,y=a.origin.y-43,x=a.origin.x+28;
  a.x=x+22;a.y=y;
  assert(!fastFeather(w,{x:x-22,y},95,()=>0));
  assert(!fastFeather(w,{x:x+23,y:y+55},40,()=>0));
  assert(fastFeather(w,{x:x-22,y},40,()=>.049));
  prepareUntil(w,()=>!!w.diary.album.find(e=>e.id==='thriller'));
  const saved=copy(w);assert(valid(saved));
  prepareUntil(saved,()=>!saved.thrill);napCheck(saved);saved.life.time=5;
  assert(!tryThrill(saved,'nap',()=>0));assert(valid(saved));
  assert(tomorrow(saved,true));napCheck(saved);saved.life.time=5;
  assert(tryThrill(saved,'nap',()=>0));
  prepareUntil(saved,()=>!saved.thrill);
  assert.equal(saved.diary.album.filter(e=>e.id==='thriller').length,1);
  assert.equal(saved.diary.album.find(e=>e.id==='thriller').thrill.kind,'toy');
 }
 // Normal play rolls once per opportunity. Trial overrides must never
 // change the saved rates or award additional points.
 {
  const v=fresh(),off={finger:0,food:0,tray:0,groom:0};
  Object.assign(flehmenDefaults,standardFlehmen);
  settings.flehmen=off;
  assert.deepEqual(Object.keys(off).map(k=>flehmenRate(k)),[10,15,20,5]);
  trial='model';
  v.diary.flehmenWait=60;
  for(const kind of Object.keys(off)){
   assert(!chooseFlehmen(v,kind));
   settings.flehmen={[kind]:100};assert(chooseFlehmen(v,kind));
   settings.flehmen=off;assert(!chooseFlehmen(v,kind));
  }
  settings.flehmen={...off,groom:100};
  v.life.birdIn=-1;roomPhase(v.life,'wash');
  prepareUntil(v,()=>!!v.house.flehmen);
  for(let i=0;i<12;i++)tick(v,.02);
  assert.equal(v.life.time,1.5);assert.equal(flehmenCaption(v.house.flehmen),'ぴたっ。');
  prepareUntil(v,()=>!v.house.flehmen);
  assert(valid(copy(v))&&v.diary.flehmenWait>55);
  const frames=v.diary.album.find(e=>e.id==='flehmen').frames;
  assert.equal(frames[0][0],'room');assert.equal(frames.at(-1)[0],'flehmen');
  assert(!v.diary.jobs.length);trial=null;delete settings.flehmen;
  Object.assign(flehmenDefaults,off);
 }
 // Check the pause independently of the screen refresh rate. The tray has
 // an extra second of sniffing before the same motionless beat.
 for(const fps of [25,60])for(const kind of ['groom','finger','food','tray']){
  const c=checks.find(e=>e.id==='flehmen-'+kind);
  let v=checkState(c.base);
  flehmenTrials.set(v,kind);c.setup(v);
  prepareUntil(v,()=>!!v.house.flehmen);
  const start=kind==='tray'?1:0;
  const gesture=()=>kind==='finger'?noseTime(v):kind==='food'?v.flow.t:kind==='groom'?groomTime(v):v.house.bits;
  const held=gesture();
  function checkLens(state,expected){
   const arc=g.arc;
   let lens=false;
   g.arc=function(x,y,r,...args){
    if(x===0&&y===0&&r>=20&&r<60)lens=true;
    return arc.call(this,x,y,r,...args);
   };
   try{draw(state)}finally{g.arc=arc}
   assert.equal(lens,expected,kind+' lens at '+state.house.flehmen.t);
  }
  let restored=false;
  for(let i=0;i<7*fps&&v.house.flehmen;i++){
   const a=v.house.flehmen,t=a.t-start;
   assert.equal(gesture(),held);
   const {lift,jaw,zoom,withdraw}=flehmenMotion(t);
   if(fps===25)checkLens(v,kind==='groom'&&zoom>0);
   if(t<1.85)assert(!lift&&!withdraw&&!jaw&&!zoom);
   if(t<2.1)assert.equal(jaw,0);
   if(t<2.64)assert.equal(zoom,0);
   if(t>2.65&&t<2.8)assert(jaw>zoom&&jaw<1);
   if(t>=3.1&&t<5.3)assert(jaw===1&&zoom===1&&lift===1);
   if(t<2.84)assert(!v.diary.flehmenWait);
   if(t>2.86)assert(v.diary.flehmenWait>55);
   if(!restored&&t>.7){v=copy(v);restored=true}
   assert(valid(v),kind+' '+t);
   tick(v,1/fps);
  }
  assert(restored&&!v.house.flehmen);
  const album=v.diary.album.find(e=>e.id==='flehmen');
  const reaction=album.frames.filter(f=>f[0]==='flehmen'&&f[2]>=100*start);
  checkLens(frameState(reaction.at(-1),album.day),kind==='groom');
  assert.equal(reaction.length,53,kind+' '+fps+'fps');
  assert(reaction[18][2]-100*start<=185&&reaction[29][2]-100*start>=285);
  assert(valid(copy(v)));
 }
 console.log('Flehmen: closed-mouth pause, jaw before zoom, restored play and album timing OK');
 // Lifting, slamming and tucking must preserve each segment of the sleeping tail.
 for(let f=0;f<=480;f++){
  const path=sleepTail.slice();swingNapTail(path,f/120);
  const lengthAt=(p,i)=>Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1]);
  for(let i=2;i<path.length;i+=2)assert(Math.abs(lengthAt(path,i)-lengthAt(sleepTail,i))<1e-8);
 }
 // Use the actual pointer path, then cancel before spending and try again.
 activate('jump-nap-touch');point(s.cat.x,s.cat.y-15);
 assert(s.napTouch&&s.life.phase==='bowlSleep'&&s.scene==='pet');
 const drag=x=>({pointerId:4,clientX:x,clientY:182,preventDefault(){}});
 stage.onpointerdown(drag(139));stage.onpointermove(drag(202));stage.onpointerup(drag(202));
 assert.equal(s.napTouch.total,63);resumeCopy();
 activate('sniff');step(1.3);activate('leave');
 assert.equal(s.scene,'room');assert.equal(s.life.phase,'bowlSleep');
 assert.equal(progress(s.diary).available,1);
 activate('pet');assert(s.napTouch);activate('sniff');step(1.3);activate('lean');
 const outcome=s.diary.sniff.nap;
 assert.equal(progress(s.diary).available,0);step(1.6);resumeCopy();
 activate('leave');assert.equal(s.scene,'sniff');step(2.1);activate('leave');
 assert.equal(s.life.phase,outcome==='swat'?'leaveBowl':'bowlSleep');assert(!s.napTouch);
 assert.equal(s.diary.attempts.length,1);
 activate('checks');
 for(const fromTray of [true,false])for(const right of [true,false]){
  const v=fresh();napCheck(v);v.life.right=right;
  if(fromTray){delete v.life.bowlVisit;v.house.tray=true;complete(v,'tray');v.diary.stamp=null}
  assert(enterNap(v));assert(napStroke(v,70,{x:174,y:162},.2));assert(isPurring(v));assert(valid(v));
  newFeeling(v,'cross');assert(!isPurring(v));
  newFeeling(v,'quiet');assert(!isPurring(v));
  newFeeling(v,'more');assert(isPurring(v));
  assert(startSniff(v,'tail'));tick(v,1.26);assert(leanIn(v));
  for(let n=0;n<91;n++)tick(v,.04);
  assert(valid(v));const clip=v.diary.album.find(e=>e.id==='napTail');
  assert(clip.frames.every(f=>f[4]==='tail'&&f[5]===+right));
  assert(finishSniff(v));v.scene='room';assert(valid(v));assert.equal(v.life.phase,'bowlSleep');
  assert(enterNap(v));assert(!startSniff(v));napStroke(v,650);
  assert(['leave','bite'].includes(v.napTouch.pet));
 }
 const runGroups=new Set(checks.map(c=>c.group));
 activate('check-clear');
 assert($('checkPrev').disabled);
 assert.equal($('checkList').innerHTML.match(/class="startCheck"/g).length,5);
 activate('check-next-page');
 assert.equal(checkIndex,5);
 assert($('checkList').innerHTML.includes('data-act="jump-'+checks[5].id+'"'));
 activate('info-'+checks[5].id);activate('checks');
 assert.equal(checkIndex,5);
 activate('check-prev-page');assert.equal(checkIndex,0);
 // The VM has no iframe. Verify each trial handoff here, then run the
 // actual controls and callbacks in sales-games-test and check-sales.
 $('say').classList??={remove(){},toggle(){}};
 const launchDesk=openSales;
 openSales=()=>{assert(salesAvailable(s)&&valid(s))};
 for(const c of checks){
  activate('info-'+c.id);assert.equal(menu,'checkInfo');
  activate('jump-'+c.id);assert.equal(currentCheck?.id,c.id,c.id);
  const advice=currentHelp();
  assert(advice&&!advice.includes('undefined'),c.id);
  const expectedHelp={scoop:/スコップ/,vacuum:/掃除機/,mop:/モップ/}[s.chore]||
   ({'top-lap':/膝/,'flehmen-finger':/指を引く/,'nap-purr':/寝姿/,'scent-claw':/匂い/,'moving-start':/準備/,'top-up':/器に足す/})[c.id];
  if(expectedHelp)assert.match(advice,expectedHelp,c.id);
  const [place,hint]=playContext();assert(place&&hint,c.id);assert.match(resumePanel(),/つづきから/);
  if(c.id==='diary'){
   assert.equal(menu,'book');assert.match(popup.innerHTML,/30日目　今日/);
   assert.equal(s.log.length,150);assert.equal(journalView.groups.length,30);
   const diaryBefore=JSON.stringify(s);
   assert.equal((popup.innerHTML.match(/<details name="journal" open>/g)||[]).length,1);
   assert.match(popup.innerHTML,/もっと前の日を見る/);
   activate('journal-topics');assert.equal(journalView.groups.length,9);
   assert.match(popup.innerHTML,/ごはん・水<small>90件/);
   assert(!popup.innerHTML.includes('<details name="journal" open>'));
   $('journalFilter').onchange({target:{value:'30'}});assert.match(popup.innerHTML,/該当 5 件/);
   assert.equal(journalView.groups.length,2);
   activate('journal-daily');$('journalFilter').onchange({target:{value:'play'}});
   assert.match(popup.innerHTML,/該当 6 件/);assert.equal(journalView.groups.length,3);
   assert.match(popup.innerHTML,/猫じゃらしをくわえてきて、<\/span><span class="phrase">足元に置いた。/);
   for(const sentence of topicByText.keys())assert.equal(journalSentence(sentence).replace(/<[^>]+>/g,''),sentence);
   assert(!popup.innerHTML.includes('器にご飯を出した。'));
   assert.equal(JSON.stringify(s),diaryBefore);activate('back');
  }
  if(c.id==='card'){assert.equal(menu,'card');assert.match(popup.innerHTML,/19 \/ 20/);activate('back')}
  if(c.id.startsWith('job-')&&popup.open){
   assert(['work','estate'].includes(menu),c.id);
   close();
  }
  if(/^(clinic|eco)-/.test(c.id)){
   assert(popup.open&&menu!=='checkInfo'&&menu!=='checks',c.id);
   assert.match(popup.innerHTML,/data-act="check-result"/,c.id);
   const before=JSON.stringify(s);
   activate('check-result');assert.equal(menu,'judgement',c.id);assert(popup.innerHTML.includes(c.id));
   assert.equal(JSON.stringify(s),before,c.id);
   activate('check-retry');assert.equal(JSON.stringify(s),before,c.id);
   close(); // Render the underlying room for the common animation checks below.
  }
  assert(!popup.open&&!$('checkBar').hidden&&trial&&valid(s),c.id);
  if(c.id==='more')assert(voice?.src);
  if(c.id==='quiet')assert(!voice);
  if(c.entry)assert(!seen(c.entry),'prerecorded '+c.id);
  const initial=trial;
  if(c===checks[0])homeSave=localStorage.getItem(key);
  assert(!checkUrl(c).includes(priorName));
  if(c.id==='top-up'||c.id==='seconds'){
   const meal=s.meal,was=s.remaining,jobs=s.diary.jobs.slice(),trust=s.contact.trust;
   if(c.id==='seconds'){activate('food');step(2.7)}
   assert.equal(s.scene,'food');activate('serve');step(3.2);
   assert.equal(s.house.extraFood,1);assert.equal(s.meal,meal);assert.equal(s.remaining,was);
   assert.match(flowCaption(s.flow),/器に/);
   assert.equal(s.contact.trust,trust);assert.deepEqual(s.diary.jobs,jobs);
   assert.equal(frameState(pose(s),s.day).house.extraFood,1);
   step(1.2);assert.equal(s.scene,'room');assert(!s.flow);
   assert(!s.diary.stamp);if(c.id==='seconds'){
    const now=performance.now;performance.now=()=>now()+500;
    try{assert(dayEnabled())}finally{performance.now=now}
   }
  }
  const track=new Set();let notified=false,pawTicks=0;
  // The white cat notification can precede the thriller by one notification interval after the dance.
  const frames=['sakanade','inspection'].includes(c.entry)?500:c.entry==='thriller'?(s.kitchen?.run?550:230):
   c.id.startsWith('tray-')?850:c.id.startsWith('bowl-')?650:c.id.startsWith('idle-')?330:c.entry==='flehmen'?260:200;
  for(let n=0;n<frames;n++){
   if(c.id==='sakanade'&&[70,120,170,220].includes(n)){
    assert.equal(s.touch.phase,'idle');
    assert.equal(s.touch.bristle||0,(n-70)/50);
    assert(backStroke(s,{}, {x:258,y:210},{x:170,y:204}));
   }
   tick(s,.04);
   if(c.entry==='pawPause'&&pawStops.some(k=>s.life.phase==='heldPaw'+k))pawTicks++;
   track.add(s.life.phase);track.add(s.toy.phase);track.add(s.meal);
   track.add(s.touch.phase);track.add(s.match?.phase);
   if(n%10===0){
    draw(s);hud();checkCaption();assert(valid(s),c.id+' at '+n);
    if(c.entry&&$('albumToast').innerHTML?.includes(endings[c.entry]))notified=true;
   }
  }
  for(const line of s.log){
   assert(!line.includes('undefined'),c.id);
   assert.notEqual(topicFor(line.slice(line.indexOf('　')+1)),'other',line);
  }
  if(c.id==='flehmen-tray'){
   assert(!notified&&s.diary.discovery?.id==='flehmen');
   activate('putAway');hud();notified=$('albumToast').innerHTML.includes(endings.flehmen);
  }
  // A longer stamp or an earlier discovery may still be ahead of this notice.
  for(let n=0;c.entry&&seen(c.entry)&&!notified&&s.diary.discovery&&n<500;n++){
   tick(s,.04);hud();notified=$('albumToast').innerHTML.includes(endings[c.entry]);
  }
  if(c.entry){assert(seen(c.entry),c.id+' did not produce '+c.entry);assert(notified,c.id+' missing toast')}
  if(c.entry==='flehmen'){
   const e=s.diary.album.find(e=>e.id===c.entry),kind=c.id.slice(8);
   assert.equal(e.frames.at(-1)[1],kind);assert(s.diary.flehmenWait>0);
   if(kind==='finger')assert(!seen('nose'));
   if(kind==='food')assert(e.frames[0][2]<0&&s.house.extraFood===1);
   if(kind==='tray')assert.equal(s.house.bits,7);
   for(const f of e.frames)if(f[0]==='flehmen')draw(frameState(f,e.day));
  }
  const expectPhase={
   wash:'wash','toy-groom':'groom',soft:'softStroke',nuzzle:'headRub','room-nip':'roomNip',knee:'stand',
   flee:'lookBack',fetch:'carry',more:'ask',quiet:'ask',cross:'refuse',nip:'nip',bite:'bite',topBite:'bite',
   wrestle:'handKick',sudden:'ask','toy-wiggle':'jump','toy-miss':'miss','toy-sleep':'sleep','toy-hold':'hold',
   'toy-walk':'walk','toy-kick':'kick','toy-slip':'slip',pour:'eat',avert:'pause','dojo-play':'invite','dojo-idle':'leave','dojo-bored':'leave'
  }[c.id];
  if(expectPhase)assert(track.has(expectPhase),c.id+' missed '+expectPhase);
  if(c.id==='promotion'||c.id==='rollover'){
   assert.equal(progress(s.diary).level,6);
   assert.equal(progress(s.diary).filled,c.id==='promotion'?0:1);
  }
  if(c.id==='search'){assert(s.searchMusic);assert(!isHidden(s));assert(!s.house.hiddenOnce)}
  if(c.id==='water')assert(s.house.water);
  if(c.id.startsWith('tray-')){
   assert.equal(s.house.sand.length,['tray-dash','tray-low'].includes(c.id)?30:0);
   assert.equal(s.house.highSeat,['tray-high','tray-dash','tray-sniff'].includes(c.id));
   assert.equal(s.diary.flehmenWait>0,c.id==='tray-sniff');
   if(c.id==='tray-sniff'){
    const clip=s.diary.album.find(e=>e.id==='flehmen');
    assert(clip.frames.some(f=>f[8]==='relief'&&f[9]<inspectAt*100));
    const end=frameState(clip.frames.at(-1),s.day);
    assert(end.house.afterSniff&&end.house.highSeat&&end.life.time>=sniffStop+5);
    draw(end);
   }
   for(const phase of ['relief','digging','dashOut'])assert(track.has(phase));
  }
  if(c.entry==='pawPause'){
   const kind=c.id.split('-').at(-1),phase='heldPaw'+kind[0].toUpperCase()+kind.slice(1);
   assert(track.has(phase),c.id);
   const clip=seen('pawPause');
   assert(clip.frames.some(f=>f[8]===phase));
   if(c.id.startsWith('paw-foot')){
    assert(track.has('towardPawFoot')&&track.has('heldPawFoot'));
    assert.deepEqual(s.p,JSON.parse(initial).p);
    if(c.id!=='paw-foot')assert.equal(clip.frames.at(-1)[8],phase);
   }
   const held=clip.frames.filter(f=>pawStops.some(k=>f[8]==='heldPaw'+k));
   assert(held[0][9]<=10,c.id+' missing paw lift');
   const seconds=pawTicks*.04-pawRaiseTime;
   assert(Math.abs(seconds-3.5)<=.04,c.id+' held '+seconds);
   // Each recorded frame is displayed for 100 ms including the last held frame.
   assert(Math.abs(held.length*.1-pawRaiseTime-seconds)<=.101,c.id+' replay length');
   assert.equal(s.diary.album.filter(e=>e.id==='pawPause').length,1);
  }
  if(c.id==='sakanade'||c.id==='inspection'){
   const index=s.diary.album.findIndex(e=>e.id===c.id),entry=s.diary.album[index];
   const before=JSON.stringify(entry);
   viewEntry(index);
   if(c.id==='sakanade')assert.equal(viewing.e.frames.length,Math.ceil(reverseDuration*10));
   else assert(viewing.e.frames.some(f=>Array.isArray(f[37])));
   for(let t=100;t<=viewing.e.frames.length*100+100;t+=100)playEntry(t);
   assert.equal(viewing.index,viewing.e.frames.length-1);
   assert.equal(JSON.stringify(entry),before);close();
  }
  if(c.id==='slipOut'){
   const index=s.diary.album.findIndex(e=>e.id==='slipOut'),entry=s.diary.album[index];
   const len=entry.frames.length;
   viewEntry(index);assert.equal(viewing.e.frames.at(-1)[1],500);close();
   assert.equal(entry.frames.length,len);
  }
  if(c.id==='worm-roll'){
   const i=s.diary.album.findIndex(e=>e.id==='wormRoll'),entry=s.diary.album[i];
   const original=entry.frames,legacy=original.filter(f=>f[8]==='wormRoll'&&f[9]<440);
   entry.frames=legacy;viewEntry(i);
   assert.equal(viewing.e.frames.at(-1)[9],720);
   assert.equal(Math.abs(viewing.e.frames.at(-1)[2]-viewing.e.frames[0][2]),15);
   assert.equal(entry.frames,legacy);close();entry.frames=original;
  }
  if(c.id.startsWith('idle-')){
   assert(!s.house.tray&&!s.house.scuffs&&!s.diary.jobs.length);
   assert(track.has('toScratchBowl')&&!track.has('dashOut'));
   assert.equal(track.has('bowlScratch'),c.id!=='idle-nap');
   assert.equal(track.has('bowlSleep'),c.id!=='idle-claws');
   assert(!seen('bowlClaws'));
  }
  if(c.id.startsWith('bowl-')){
   assert(track.has('toScratchBowl')&&track.has('bowlScratch'));
   assert.equal(track.has('dashOut'),c.id==='bowl-dash');
   assert.equal(track.has('bowlSleep'),c.id==='bowl-nap');
   assert.equal(!!seen('bowlNap'),c.id==='bowl-nap');
   assert.equal(s.house.sand.length,c.id==='bowl-dash'?30:0);
   assert.equal(progress(s.diary).points,2);
   assert(!s.house.scuffs);
  }
  if(c.id==='after-tray-groom')assert(track.has('wash')&&!track.has('dashOut'));
  if(c.id==='dojo-cat')assert.equal(s.diary.catWins,1);
  if(c.id==='dojo-dodge')assert.equal(s.diary.myWins,1);
  if(c.id==='dusk')assert.equal(s.day,2);
  save();activate('check-retry');
  if(c.id==='night'){
   // A new random audition may change only the selected song.
   const prior=JSON.parse(initial);
   assert(['A','B'].includes(prior.kitchen.run.track));
   assert(['A','B'].includes(s.kitchen.run.track));
   prior.kitchen.run.track=s.kitchen.run.track;
   assert.equal(JSON.stringify(s),JSON.stringify(prior),c.id);
  }else if(['worm-trap','dojo-kick'].includes(c.id)){
   const prior=JSON.parse(initial),key=c.id==='worm-trap'?'life':'touch';
   assert.equal(typeof s[key].alternateKick,'boolean');
   prior[key].alternateKick=s[key].alternateKick;
   assert.deepEqual(copy(s),prior,c.id);
  }else assert.equal(JSON.stringify(s),initial,c.id);
  if(c.id==='card'||c.id==='diary')activate('back');
  activate('checks');assert.equal(menu,'checks');
  assert($('checkList').innerHTML.includes('data-act="jump-'+c.id+'"'),c.id);
  assert.equal(localStorage.getItem(key),homeSave);
 }
 openSales=launchDesk;
 activate('jump-promotion');prepareUntil(s,()=>stampFrame(s.diary,progress(s.diary)).finished);
 hud();assert.match($('badge').dataset.rankLabel,/一人前の下僕 0\/20/);
 assert(mealInProgress(s)&&!canStamp(s));assert(!/次は何なりと/.test($('say').textContent));
 prepareUntil(s,()=>!mealInProgress(s));hud();
 assert.equal(s.diary.grades[s.day+'service'].value,2);
 assert.match($('badge').dataset.rankLabel,/一人前の下僕 2\/20/);
 assert.match($('say').textContent,/次は何なりと。/);assert(!$('say').textContent.includes('一人前'));checkCaption();
 activate('check-next');assert.equal(currentCheck.id,'rollover');
 prepareUntil(s,()=>stampFrame(s.diary,progress(s.diary)).finished);
 hud();assert.match($('badge').dataset.rankLabel,/一人前の下僕 1\/20/);
 assert.match($('say').textContent,/次は何なりと。」\n次のカード/);checkCaption();
 // The meal instruction remains intact while the first-sighting notice is on top.
 const toast=()=>$('albumToast').innerHTML||'';
 activate('jump-pour');prepareUntil(s,()=>s.meal==='eat'&&!s.diary.stamp);
 hud();const mealHint=$('say').textContent;assert.equal(mealHint.split('\n').length,2);
 assert.match(roomActions(),/data-act="day" disabled>今日のまとめ<small>食事中/);
 for(const id of Object.keys(endings)){
  witness(s,id);hud();checkCaption();
  if(s.diary.stamp){
   assert(!toast());
   for(let n=0;n<400&&s.diary.stamp;n++)watchDiary(s,.04);
   // This exercise freezes the meal while collecting the entire album.
   // A promotion waits there. Give the stamp its after-meal slot, then
   // return to the same bite to check the next discovery overlay.
   if(s.diary.stamp){
    assert(mealPromotion(s)&&!canStamp(s));assert(!toast());
    const finished={...s,meal:'done',outcome:'stayed',remaining:0};
    for(let n=0;n<400&&s.diary.stamp;n++)watchDiary(finished,.04);
    assert(!s.diary.stamp);
   }
   hud();checkCaption()
  }
  assert.equal($('say').textContent,mealHint);
  assert(toast().includes(endings[id]));
  assert(toast().includes('>'+s.diary.album.length+' <small>/ '+albumSize+'</small>'));
  assert.equal(toast().includes('完成！'),s.diary.album.length===albumSize);
  for(let n=0;n<=discoverySeconds/.04;n++)watchDiary(s,.04);
  hud();assert(!toast());witness(s,id);hud();assert(!toast(),'duplicate '+id);
 }
 assert.equal(s.diary.album.length,albumSize);assert(valid(s));
 activate('book');activate('album');assert.match(popup.innerHTML,/全種類、集めました/);activate('back');
 // Two naturally triggered events must get separate intervals, including after a reload.
 activate('jump-again');step(2.95);assert(seen('again')&&seen('sideJump'));
 assert(toast().includes(endings.again));assert(!toast().includes(endings.sideJump));
 assert(toast().includes('>1 <small>/ '+albumSize));
 resumeCopy();const firstNotice=s.diary.discovery.t;
 press={catTap:true};tick(s,.2,true);hud();assert(!toast());assert.equal(s.diary.discovery.t,firstNotice);
 press=null;step(3.8-firstNotice);assert(!toast());assert.equal(s.diary.discovery.id,'again');
 step(.5);assert(toast().includes(endings.sideJump));assert(toast().includes('>2 <small>/ '+albumSize));
 activate('book');activate('album');assert(popup.innerHTML.includes('あと '+(albumSize-2)+' 種類'));activate('back');
 step(4.3);assert(!toast());assert(!s.diary.discovery);
 activate('check-retry');hud();assert(!toast());assert.equal(s.diary.album.length,0);
 // Stamps and the level-up card have priority. A notice never costs an entry.
 activate('jump-promotion');witness(s,'silent');step(2.5);assert(!toast());assert.equal(s.diary.discovery.t,0);
 prepareUntil(s,()=>!s.diary.stamp);hud();assert(toast().includes(endings.silent));
 for(const kind of ['walk','jump','watch']){
  activate('jump-avoid-'+kind);
  for(const fps of [25,60,120]){
   if(fps!==25)activate('check-retry');
   assert(toolTrials.has(s));assert.equal(s.house.head.x,40);
   const origin=copy(s.cat);
   for(let i=0;i<fps*2&&!s.house.dodge;i++)tick(s,1/fps);
   const d=s.house.dodge;
   assert(d&&!toolTrials.has(s));assert.equal(d.jump,kind==='jump');
   assert.equal(d.wait>0,kind==='watch');
   step(.22);assert.equal(dist(origin,s.cat)===0,kind==='watch');
   assert.equal(d.right,kind!=='watch');
   assert.equal(dodgeFrame(d).lift>0,kind==='jump');
   step(.9);assert.equal(dist(d.goal,s.cat),0);assert.equal(s.house.sand.length,5);
  }
 }
 activate('jump-vacuum');assert(!toolTrials.has(s));hud();assert.match($('say').textContent,/。\nあと5粒/);assert(!toast());
 console.log(captions.size+' captions, album notice for every ending, counts, completion, queue, lens, stamp, replay and retry OK');
 // Daily care keeps the chosen response and consumes only an accepted snack.
 for(const id of ['snack-eat','snack-refuse','vine-pass','vine-roll','vine-sniff','quilt-sleep','quilt-again']){
  activate('jump-'+id);assert.equal(s.visit.kind+'-'+s.visit.result,id);
  activate('visit-offer');step(.6);resumeCopy();activate('visit-offer');step(.65);
  assert(s.visit.recorded);resumeCopy();step(5.5);
  if(id==='quilt-again'){
   assert(s.visit.repeat&&s.visit.phase==='wait');activate('visit-offer');step(2.5);
  }
  assert.equal(s.visit.phase,'done');activate('visit-leave');assert.equal(s.scene,'room');
  if(id.startsWith('snack'))assert.equal(startVisit(s,'snack',0),id==='snack-refuse');
 }
 activate('jump-scratch-hunt');
 const quiet=scratchCue(s).gain;
 for(let i=0;i<4&&s.life.phase==='watchFeet';i++){activate('story-action');step(.65)}
 assert.equal(s.life.phase,'scratch');assert(scratchCue(s).gain>quiet);
 activate('hey');assert(!s.house.scuffs);assert.notEqual(s.life.phase,'scratch');
 activate('jump-scratch-hunt');step(5.6);assert(s.house.scuffs&&s.house.unseen);
 for(const kind of ['block','bat']){
  activate('jump-vacuum-'+kind);step(1.9);assert.equal(s.house.dodge.reaction,kind);
  resumeCopy();
  if(kind==='block'){
   const h=s.house,from=h.head;
   cleanAt(s,{x:2*h.dodge.x-from.x,y:2*h.dodge.y-from.y},from);
   assert.equal(h.head,from);
  }
  step(2);assert(!s.house.dodge);assert.equal(s.house.sand.length,5);
 }
 activate('check-exit');assert.equal(s,original);assert(!trial&&$('checkBar').hidden);
 const saveBefore=localStorage.getItem(key);
// The bell, answer, timeout and item retrieval are distinct save points.
{
 // The same draw in the same household must survive a reload. A change
 // of workplace only moves the visit to a time when we can answer.
 const minutes=new Set(),offHours=new Set();
 let quiet=0,parcels=0,visitors=0;
 for(let seed=0;seed<28;seed++){
  const v=adoptKitten('ごま','shelf','female','male');enterRoom(v);
  v.guests.seed=seed;assert(tomorrow(v,true));
  const i=scheduledVisitor(v);
  if(i<0){quiet++;continue}
  if(i===9){parcels++;continue}
  visitors++;
  v.age=9;workAdvance(v,424);tickDoorstep(v,.05,()=>.99);
  assert(!v.guests.bell&&!v.visit);
  const office=guestArrivalAt(v,i);
  minutes.add(office);
  assert(office>=1115&&office<=1135);
  assert.equal(guestArrivalAt(copy(v),i),office);
  const home=copy(v);
  assert(workChange(home,'change'));
  assert.equal(scheduledVisitor(home),i);
  assert.equal(guestArrivalAt(home,i),office-30);
  for(const x of [v,home]){
   const start=guestArrivalAt(x,i);
   assert(workBegin(x,true));
   workAdvance(x,1078);tickDoorstep(x,.01,()=>.99);
   assert(!x.guests.bell&&!x.visit);
   x.work.desk.extra=x===home?'yes':'no';
   assert(workEnd(x));
   const at=guestArrivalAt(x,i);
   assert.equal(at,start+(x===home?120:0));
   workAdvance(x,at-1);tickDoorstep(x,.01,()=>.99);
   assert(!x.guests.bell&&!x.visit);
   const resume=copy(x);
   workAdvance(resume,at);tickDoorstep(resume,.01,()=>.99);
   assert.equal(resume.guests.bell.i,i);
  }
 }
 assert.deepEqual([visitors,parcels,quiet],[19,2,7]);assert(minutes.size>=10);
 for(let seed=0;seed<560;seed++){
  const v=fresh('ごま','stayed');ensureGuests(v).seed=seed;
  v.work={...freshWork(),slot:5};v.age=10;
  const i=scheduledVisitor(v);
  if(i<0||i>=9)continue;
  const at=guestArrivalAt(v,i);
  if(i===3)assert(at>=660&&at<=715||at>=1020&&at<=1100);
  if(i===5)assert(at>=570&&at<=695||at>=960&&at<=1070);
  assert(at>=570&&at<=1140);offHours.add(Math.floor(at/60));
  workAdvance(v,at);tickDoorstep(v,.01,()=>.99);
  assert.equal(v.guests.bell.i,i);
 }
 assert(offHours.has(10)&&offHours.has(14)&&offHours.has(17));
 console.log('Guest timing: 28 schedules, switched shifts, overtime, reload and weekend windows OK');
}
{
 function ring(i,roll=.99){
  const v=fresh('もなか','alone'),b=ensureGuests(v);v.age=12;
  if(i>=10){
   b.seed=3;assert.equal(atDoor(v),-1);assert(orderDelivery(v,i,()=>roll));
  }else{
   for(let n=0;n<28;n++){b.seed=n;if(atDoor(v)===i)break}
   assert.equal(atDoor(v),i);
   workAdvance(v,guestArrivalAt(v,i));
   tickDoorstep(v,.01,()=>roll);
  }
  assert(valid(v));return v;
 }
 for(const [i,wait] of [[3,30],[9,20],[10,20],[11,10]]){
  const v=ring(i);assert.equal(doorPrompt(v),'玄関へ');
  startVisit(v,'quilt');tickDoorstep(v,50);assert.equal(v.guests.bell.left,wait);
  delete v.visit;v.scene='room';tickDoorstep(v,wait/2);assert.match(doorNotice(v),/もう一度/);
  tickDoorstep(v,wait/2-5);assert.match(doorPrompt(v),/あと5秒/);
  const w=copy(v);resume(w,1);assert(valid(w)&&doorPrompt(w));
  assert(startGuest(v,i));tick(v,35);assert.equal(v.visit.phase,'arrive');
  assert(!doorPrompt(v)&&!guestCaption(v,v.visit).includes(guestName(v,i)));draw(v);
  tickDoorstep(w,5);assert(!doorPrompt(w)&&!w.guests.dish);assert.equal(atDoor(w),-1);
  assert.equal(doorNotice(w),'足音が遠ざかっていった。もう誰もいないみたい。');
  useObject(w,'door');assert(valid(w));draw(w);
  if(i===3)assert(!w.visit);
  else{
   assert(w.visit.absent&&w.visit.missed&&!w.guests.dish);
   assert(guestPanel(w.visit).includes(['不在票を取る','袋を受け取る','箱を開ける'][i-9]));
   assert(guestStep(w,'receive'));assert.equal(w.guests.dish?.i,i===10?10:undefined);
   assert(guestStep(w,'bye'));assert(valid(w));useObject(w,'door');
   assert.equal(doorControl(w),'');useObject(w,'door');
   assert(!w.visit);
  }
 }
 for(const [i,cut] of [[1,.5],[2,.7],[4,.8]]){
  const v=ring(i,cut-.001);assert(v.visit.self&&!doorPrompt(v));
  assert(guestCaption(v,v.visit).includes(guestName(v,i)));
  tick(v,1);assert.equal(v.visit.phase,'arrive');tick(v,1);
  assert(v.visit.entering);tick(v,2);assert(valid(v)&&!v.visit.entering);
  assert(doorPrompt(ring(i,cut)));
 }
 // Visitors come on their own. Explicit orders don't use up the day's visit.
 const old=fresh('もなか','stayed');resumeDoorstep(old);
 assert(valid(old)&&old.guests);
 const slots=new Set();
 for(let n=0;n<28;n++){old.guests.seed=n;slots.add(atDoor(old))}
 assert.deepEqual([...slots].sort(),[-1,0,1,2,3,4,5,6,7,8,9]);
 const first=fresh();
 assert(!orderDelivery(first,0)&&!orderDelivery(first,9)&&orderDelivery(first,11)&&valid(first));
 assert(!orderDelivery(first,9)&&first.guests.bell.i===11);
 const order=fresh('もなか','stayed'),book=ensureGuests(order);
 book.seed=14;order.age=12;assert.equal(atDoor(order),3);
 assert(orderDelivery(order,11));assert(startGuest(order,11));
 assert(guestStep(order,'open')&&guestStep(order,'receive')&&guestStep(order,'bye'));
 assert.equal(atDoor(order),3);
 // Existing brush receipts, a parcel on the doorstep and a queued parcel
 // must all block a second order, even through an old button after a reload.
 assert.equal(brushStatus(order),'受け取り済み');
 const left=ring(11);tickDoorstep(left,10);assert.equal(brushStatus(left),'玄関に置き配');
 const queued=copy(left);queued.guests.leftAtDoor=9;queued.guests.queue=[11];
 for(const v of [copy(order),left,queued]){
  const before=copy(v);assert(valid(before)&&brushStatus(v));
  assert(!orderDelivery(v,11));assert.deepEqual(copy(v),before);
  assert(orderDelivery(v,10));
 }
 workAdvance(order,guestArrivalAt(order,3));
 tickDoorstep(order,.01);assert.equal(book.bell.i,3);
 assert(!orderDelivery(order,11));tickDoorstep(order,30);
 assert.equal(atDoor(order),-1);assert(orderDelivery(order,10)&&valid(order));
 tickDoorstep(order,20);assert.equal(book.leftAtDoor,10);assert.equal(atDoor(order),-1);
 const check=checkState('stayed');checks.find(c=>c.id==='doorbell').setup(check);
 assert(valid(check)&&doorPrompt(check));
 const parcel=checkState('stayed');checks.find(c=>c.id==='home-parcel').setup(parcel);
 assert.equal(parcel.guests.bell.i,9);assert.match(doorNotice(parcel),/お届けもの/);
 assert(!orderDelivery(parcel,11));
 const w=copy(parcel);resume(w,1);
 assert(valid(w)&&startGuest(w,9,()=>.5));assert(guestStep(w,'open'));
 assert.match(guestCaption(w,w.visit),/実家/);assert(guestStep(w,'receive'));w.visit.t=4;
 assert.match(guestCaption(w,w.visit),/実家からみかん/);assert(guestStep(w,'bye'));
 tickDoorstep(w,.01);assert.equal(atDoor(w),-1);
 assert(w.log.some(line=>line.includes('実家からみかん')));
 // A manual courier already at the door in v0.107.0 cannot cancel today's visitor.
 const legacy=fresh('もなか','stayed');ensureGuests(legacy).seed=14;legacy.age=12;
 legacy.guests.bell={i:9,day:legacy.day,left:13,absent:false};
 assert(valid(legacy));tickDoorstep(legacy,13);assert.equal(atDoor(legacy),3);
 console.log('U6/V7 automatic visits, independent orders, timeout, discovery, once-only pickup and self-entry OK');
}

 // The relationship remains visible after the short entrance. The player
 // can already act and still sees the correct hint for each first visit.
 for(const [i,phase,hint] of [[0,'special','赤い袋'],[1,'meet'],[2,'hide','もぞもぞ']]){
  const v=fresh(),intro=guestNames[i]+'が遊びに来た。';
  assert(startGuest(v,i,()=>.99));
  const a=v.visit;
  a.gift=i===0;a.arrivalRoll=i===2?0:1;
  assert(guestStep(v,'open'));assert.equal(guestCaption(v,a),intro);
  tick(v,1.4);assert(!a.entering&&a.phase===phase);
  assert(guestPanel(a).includes('見送る'));
  tick(v,2);const w=copy(v),line=guestCaption(w,w.visit);
  assert(line.startsWith(intro));
  assert(line.includes(hint||meetingLines[v.guests.people[i].type][0]));
  assert(guestStep(v,['act','wait','2'][i]));
  assert(!guestCaption(v,a).includes(intro));
  assert(guestStep(v,'bye'));assert.equal(guestCaption(v,a),guestNames[i]+'の呼び名は？');
 }

 // The entrance is drawn once, independent of the later cuddle. Check
 // each reaction without relying on random assignments in a fresh save.
 {
  const base=fresh();base.nature='patient';
  const book=ensureGuests(base),i=book.people.findIndex(p=>p.type===1);
  assert(startGuest(base,i,()=>.56));
  const weights=v=>{
   const result={hide:0,welcome:0,sniff:0,ignore:0};
   for(let j=0;j<1000;j++){
    const key=guestGreeting(v,{...v.visit,arrivalRoll:(j+.5)/1000});
    result[key]++;
   }
   return result;
  };
  const original=weights(base);
  assert(original.hide<700&&original.hide>500);
  const painted=v=>{
   const save=g.fillText,labels=new Map();
   try{g.fillText=(text,x,y)=>labels.set(text,{x,y});drawGuest(v)}
   finally{g.fillText=save}
   return labels;
  };
  for(const [key,line] of Object.entries({hide:'',welcome:'お出迎え',sniff:'くんくん',ignore:'ぷいっ'})){
   const v=copy(base),a=v.visit;
   let j=0;
   while(j<100&&guestGreeting(v,a)!==key)a.arrivalRoll=++j/100;
   assert(guestStep(v,'open'));assert.equal(a.greeting,key);
   assert.equal(a.phase==='hide',key==='hide');
   tickVisit(v,.8);draw(v);assert(guestCaption(v,a).includes(line));
   const w=copy(v);resume(w,w.saved||1);assert(valid(w));
   assert.equal(w.visit.greeting,key);assert.equal(w.visit.approach,base.visit.approach);
   tickVisit(w,.65);assert(!w.visit.entering);
   const next=copy(w),label=line||'隠れた！';
   tickVisit(next,5);assert(painted(next).has(label));
   const action=key==='hide'?String((next.visit.spot+1)%3):next.visit.phase==='special'?'act':'wait';
   assert(guestStep(next,action));assert(!painted(next).has(label));
   if(key==='hide'){
    assert(guestStep(next,String(next.visit.spot)));
    assert(!painted(next).has(label));
   }else if(action==='act'){
    assert(guestStep(next,'meet'));assert(!painted(next).has(label));
   }
   assert(guestStep(w,'bye'));
   assert.equal(w.guests.people[i].history.at(-1).greeting,key);
   assert.equal(w.guests.lastGreeting,key);
   const repeat=copy(base);repeat.guests.lastGreeting=key;
   const adjacent=weights(repeat)[key];
   assert(adjacent>0&&adjacent<original[key]);
   delete repeat.guests.lastGreeting;
   repeat.guests.people[i].history=w.guests.people[i].history;
   const samePerson=weights(repeat)[key];
   assert(samePerson>0&&samePerson<original[key]);
   repeat.guests.lastGreeting='invalid';assert(!valid(repeat));
  }
  const v=fresh();ensureGuests(v).lastGreeting='hide';
  assert(startGuest(v,9,()=>.01));assert(guestStep(v,'open'));
  assert.equal(v.visit.greeting,undefined);assert(guestStep(v,'receive')&&guestStep(v,'bye'));
  assert.equal(v.guests.lastGreeting,'hide');assert(valid(v));
  const best=checkState('stayed'),nickname='あいうえおかきくけこさし';
  checks.find(c=>c.id==='guest-best').setup(best);
  assert(changeGuest(best,1,nickname));assert(guestStep(best,'open'));tickVisit(best,2);
  const band=painted(best);
  assert(band.has(nickname)&&band.has('1回目')&&band.has('ぷいっ'));
  assert(guestStep(best,'wait'));
  const wait=painted(best);
  assert(!wait.has('ぷいっ')&&wait.get('……').y+19<212-76);
  tickVisit(best,2);
  assert(painted(best).get('た、助けて…').y+19<224-76);
  const originalApproach=best.visit.approach,lines=new Set([guestCaption(best,best.visit)]);
  for(const label of ['もう少し見守る','そっと待つ']){
   assert(guestStep(best,'hold'));assert(guestStep(best,'release'));
   assert(guestPanel(best.visit).includes(label));
   assert(guestStep(best,'wait'));assert(valid(copy(best)));
   tickVisit(best,2);assert.equal(best.visit.phase,'near');assert.equal(best.visit.approach,originalApproach);
   lines.add(guestCaption(best,best.visit));
  }
  assert.equal(lines.size,3);
 }

 // The first six roles draw distinct personalities. A different visitor's
 // history must never turn someone's first visit into a reunion.
 {
  const v=fresh(),people=ensureGuests(v).people;
  for(let i=0;i<9;i++)for(let type=i<6?0:i;type<(i<6?6:i+1);type++){
   const p=people[i],a={i,phase:'near',t:2,miss:-1};
   Object.assign(p,{type,count:1,history:[]});
   const first=guestCaption(v,a);
   if(!type)assert.match(first,/初めて見た/);
   p.count=2;
   for(const [result,expected] of [['near',/今日も/],['flee',/逃げた/],['slip',/腕を抜けた/],['hug',/抱っこ/],['apart',/遠く/]]){
    p.history=[{day:1,result,held:0}];
    const line=guestCaption(v,a);
    assert.match(line,expected);assert.doesNotMatch(line,/初めて|undefined/);
    assert.equal(line,guestCaption(v,a));
    assert.notEqual(line,first);
    const hug=guestCaption(v,{...a,phase:'happy',held:3});
    assert(hug.includes('3.0 秒'));assert.equal(hug.includes('今日も'),result==='hug');
   }
   p.history=[{day:1,result:'near',held:0}];
   for(const phase of ['meet','near','happy']){
    const again={...a,phase,held:3};
    const second=guestCaption(v,again);
    assert.doesNotMatch(second,/初めて|undefined/);
    if(phase!=='happy'){
     p.count=3;assert.notEqual(second,guestCaption(v,again));p.count=2;
    }
   }
  }
  v.guests.colleague={...guestRecord(0),count:2,history:[{day:1,result:'near',held:0}]};
  for(const phase of ['near','meet'])assert.doesNotMatch(guestCaption(v,{i:0,colleague:true,phase}),/会議のとき|初めて/);
  v.residence='house';
  for(const n of [1,2,5]){
   people[5].count=people[7].count=n;
   assert.doesNotMatch(guestScene(v,{i:5,phase:'special'}).join(''),/昨日の分/);
   assert.equal(guestScene(v,{i:7,phase:'special',variant:(n-1)%4})[0].includes('改良版'),n>4);
  }
 }

 // Appendix J. Use independent homes so no trial can inherit a guest from the previous one.
 {
  const v=fresh();assert(valid(v)&&!v.guests);
  const b=ensureGuests(v),types=b.people.map(p=>p.type);
  const seed=b.seed,casts=new Set();
  for(let mask=0;mask<8;mask++){
   b.seed=mask;
   const ids=[0,1,2].map(i=>guestColumn(v,i,0));
   casts.add(ids.join());
   assert.deepEqual(ids,[mask&1?22:19,mask&2?23:20,mask&4?21:24]);
   const restored=copy(v);changeGuest(restored,1,'ユキ');
   assert.deepEqual([0,1,2].map(i=>guestColumn(restored,i,3)),ids);
  }
  b.seed=seed;assert.equal(casts.size,8);
  assert.deepEqual([0,1,2,3].map(k=>guestColumn(v,4,k)),[1,16,17,18]);
  assert.deepEqual(homeIds.map(residence=>guestColumn({...v,residence},5,0)),[8,9,10,11,12,13]);
  assert.equal([...types.slice(0,6)].sort().join(''),'012345');
  const replay=()=>{assert(valid(v));const w=JSON.parse(JSON.stringify(v));resume(w,w.saved||1);assert(valid(w));draw(w);assert.deepEqual(w.guests.people.map(p=>p.type),types)};
  const act=id=>{assert(guestStep(v,id),id);replay()};
  const invite=(i,roll=.48)=>{assert(startGuest(v,i,()=>roll));replay();act('open')};
  const meet=()=>{
   // Exercise the indoor path even when the visitor happens to be the neighbor.
   v.visit.door=false;
   if(v.visit.phase==='hide'){
    act(String((v.visit.spot+1)%3));assert.equal(v.visit.phase,'hide');act(String(v.visit.spot));
   }
   if(v.visit.phase==='special'){
    act('act');if(v.visit.i===6)act('back');
    if(v.visit.i===8&&(v.visit.rare||v.visit.variant%2))act('photo');
    act('meet');
   }
   assert.equal(v.visit.phase,'meet');
  };
  const go=n=>{for(let i=0;i<n*50;i++)tick(v,.02);replay()};
  for(let i=0;i<3;i++){invite(0);act('bye');assert.equal(v.visit.phase,'name');if(i===2)assert(changeGuest(v,0,'ゆう'));act('later')}
  const original=JSON.stringify(b.people[0].history);
  assert(changeGuest(v,0,'あお'));assert.equal(JSON.stringify(b.people[0].history),original);
  invite(0);assert.equal(guestCaption(v,v.visit),'あおが遊びに来た。');act('bye');assert(!v.visit);changeGuest(v,0,'');invite(0);act('bye');act('later');
  assert.equal(b.people[1].name,'');assert(!changeGuest(v,3,'だれ'));
  for(let i=0;i<6;i++){
   invite(i);meet();act('wait');go(2);act('bye');if(v.visit)act('later');
  }
  const friend=types.indexOf(0),heavy=types.indexOf(1);
  for(const [who,roll,result] of [[friend,.1,'hug'],[heavy,.1,'slip'],[heavy,.99,'flee']]){
   invite(who,roll);meet();act('hold');go(3.2);assert.equal(v.visit.result,result);act('bye');if(v.visit)act('later');
  }
  invite(friend,.2);meet();act('wait');go(2);assert.equal(v.visit.result,'near');act('bye');if(v.visit)act('later');
  for(const i of [3,4,5,6,7,8,9,10,11]){
   for(let n=0;n<4;n++){
    invite(i,n%2?.8:.08);
    if(v.visit.phase==='hide')act(String(v.visit.spot));
    if(i<9){
     assert(guestScene(v,v.visit)[0]);act('act');if(i===6)act('back');
    }else{assert(!guestStep(v,'bye'));act('receive');assert.equal(v.visit.result,'drop')}
    assert(!guestCaption(v,v.visit).includes('undefined'));act('bye');assert(!v.visit);
   }
  }
  // Arrival is the sole search decision. Opening a gift cannot start another search.
  for(const home of homeIds)for(const i of [0,3,4,5,6,7,8,11]){
   for(const hidden of [true,false]){
    const w=fresh();w.residence=home;
    assert(startGuest(w,i,()=>.44));const a=w.visit;
    a.arrivalRoll=hidden?0:1;a.gift=true;
    assert(guestStep(w,'open'));
    if(i<9&&hidden){
     assert.equal(a.phase,'hide');assert.equal(guestItem(w,a),null);
     assert(guestStep(w,String(a.spot)));assert(a.found);
    }
    assert.equal(a.phase,i===11?'delivery':'special');
    const before=guestItem(w,a);
    assert(guestStep(w,i===11?'receive':'act'));
    if(before){
     const after=guestItem(w,a);
     assert(!before.open&&after.open);assert.equal(after.label,before.label);
     assert(guestCaption(w,a).includes(after.label)||i===8||i===11);
    }
    assert(!guestStep(w,'find'));assert(!guestPanel(a).includes('猫を探す'));
    if(i===6)assert(guestStep(w,'back'));
    if(i!==11){assert(guestStep(w,'meet'));assert.equal(a.phase,'meet')}
    if(before)assert.deepEqual(guestItem(w,a),{...before,open:true});
    assert(valid(w));draw(w);
   }
  }
  const broken=copy(v);broken.guests.people[0].type=types[1];assert(!valid(broken));
  for(const home of homeIds){
   const w=fresh();w.residence=home==='studio'?'one':'studio';
   const book=ensureGuests(w),prev=book.people[5];w.budget={...wallet(w),coins:99,offer:1};
   assert(declineTransfer(w));assert.equal(book.people[5],prev);
   w.relocation={stage:'depart',to:home};arriveHome(w);
   assert.equal(book.past[0].person,prev);assert.notEqual(book.people[5],prev);
   assert.equal(book.people[5].type,prev.type);assert.equal(book.next,w.day+3);
  }
  console.log('T88–93: six personalities, renaming, visit outcomes, moves and deliveries OK');
 }
 title();location.hash='#events';events.hashchange();assert.equal(menu,'checks');
 $('checkQuery').value='疑わしきは罰せず';$('checkQuery').oninput();assert.equal(checkShown[0].id,'clue');
 $('checkQuery').value='対象外の検索';$('checkQuery').oninput();assert.equal(checkShown.length,0);
 for(const q of ['スタンプ0個','スタンプ０個','スタンプゼロ','すたんぷ ぜろ','スタンプ ０個']){
  $('checkQuery').value=q;$('checkQuery').oninput();assert.equal(checkShown[0]?.id,'stamp-zero',q);
 }
 $('checkQuery').value='けづくろい';$('checkQuery').oninput();assert.equal(checkShown.length,7);
 activate('jump-groom');activate('check-next');assert.equal(currentCheck.id,'wash');
 activate('check-next');assert.equal(s.toy.phase,'groom');activate('check-next');assert.equal(currentCheck.id,'flehmen-groom');
 activate('check-next');assert.equal(currentCheck.id,'after-tray-groom');
 activate('check-next');assert.equal(currentCheck.id,'ball-skip');
 activate('check-next');assert.equal(currentCheck.id,'leg-wash');
 activate('check-next');assert.equal(currentCheck.id,'groom');
 for(const [id,kind] of [['tail','tail'],['blink','blink'],['ear','ear'],['still','still'],['lap','tail']]){
  activate('jump-sleep-'+id);const origin=copy(s.cat),phase=s.life.phase;
  assert.equal(s.life.napReply.kind,kind);step(.85);resumeCopy();
  activate('nameCall');assert(!popup.open);assert.equal(s.life.napReply.kind,kind);
  step(napDurations[kind]-.8);assert(!s.life.napReply);assert.equal(s.life.phase,phase);assert.deepEqual(s.cat,origin);
  if(kind==='blink'){
   const replay=s.diary.album.find(e=>e.id==='silent');assert(replay);
   const picture=frameState(replay.frames.at(-1),s.day);
   assert.equal(picture.life.napReply.kind,'blink');drawRoom(picture);
  }
 }
 for(const m of ['mat-curl','bed-chin','onLap','bellyUp','pillow-nap','new-pillow','sun-patch','veranda']){
  for(const roll of [0,.4,.7,.96]){
   const v=fresh();v.nature='patient';newFeeling(v,'quiet');
   if(m==='veranda')v.residence='garden';
   if(pillowStory(m)){v.house.sofaPillow=true;v.cat={...pillowSeat}}
   if(goodsEvents[m])v.goods={bed:goodsEvents[m].item};
   roomPhase(v.life,m);v.life.time=2;
   assert(nameCall(v,roll));assert(v.life.napReply);
   const pos=copy(v.cat);
   for(let i=0;i<125&&v.life.napReply;i++){tick(v,.04);if(i%10===0){draw(v);assert(valid(copy(v)),m)}}
   assert.equal(v.life.phase,m);assert.deepEqual(pos,v.cat);
  }
 }
 {
  const v=fresh('すず');assert(chooseStart(v,'2026-12-31'));assert(tomorrow(v,true));
  v.prior='selfReturn';beginFlow(v,'dawn');tickFlow(v,3.7);
  const wake=holidayWake(v);assert(['yawn','stretch'].includes(wake));draw(v);
  tickFlow(v,1);tick(v,1.2);assert.equal(morningPose(v),'glance');assert(!holidayWake(v));
  v.age=4;const second=holidayWake(v);assert(['yawn','stretch'].includes(second)&&second!==wake);
  move(v,100,160,'food');assert(!holidayWake(v));assert.equal(v.action,'food');
  assert.equal(replyBlink(.95,true),1);assert.equal(replyBlink(2.3,true),1);
  assert.equal(replyBlink(1.46,true),0);
 }
 for(const accept of [false,true]){
  const v=fresh();v.cat=doorStand(v);roomPhase(v.life,'doorWait');
  v.life.time=doorReach.glance;tick(v,.8);
  assert.equal(v.life.phase,'doorWait');assert(!v.life.right);draw(v);
  if(accept)assert(inspect(v,'door'));
  for(let i=0;i<65;i++)tick(v,.04);
  assert.equal(v.house.door==='shut',!accept);
  if(!accept)assert.notEqual(v.life.phase,'doorWait');
 }
 for(const [id,phase] of [['slow-blink','slowBlink'],['blink-meow','blinkMeow']]){
  activate('jump-'+id);step(.85);assert.equal(s.life.phase,phase);resumeCopy();
  step(1.25);assert.equal(s.life.phase,phase);step(1);
  assert.equal(s.life.phase==='silent',phase==='blinkMeow');
  step(1.4);assert.equal(s.diary.album.some(e=>e.id==='silent'),phase==='blinkMeow');
  assert(s.log.some(line=>line.includes('二度まばたき')));
 }
 for(const [id,[,item,grant,story]] of Object.entries(deliveryChecks)){
  activate('jump-'+id);
  for(let attempt=0;attempt<2;attempt++){
   if(attempt)activate('check-retry');
   tickDeliveryCheck(s,1);assert.equal(s.goods?.tower,id==='goods-upgrade'?'small':undefined);
   tickDeliveryCheck(s,.61);tickDeliveryCheck(s,2);
   assert.equal(wallet(s).coins,16-(grant?0:goodsCatalog[item][2]));
   assert.equal(s.deliveries[0].story,story);assert(valid(s));
   const slot=goodsCatalog[item][0];
   assert.equal(displayedGoods(s)[slot],id==='goods-upgrade'?'small':undefined);
   step(1);assert(valid(copy(s)));assert(activeParcel(s).elapsed<unpack.reveal);
   // The carton trial includes the walk from the rug to the entrance.
   if(id==='goods-carton'){assert(activeParcel(s).ship);assert(activeParcel(s).watch<unboxTime.arrive);step(1.8)}
   step(6.6);assert.equal(displayedGoods(s)[slot],item);assert(activeParcel(s));
   prepareUntil(s,()=>s.life.phase===story);assert(valid(s));
   prepareUntil(s,()=>!pendingDeliveries(s).length);assert(s.life.cartonLeft>0);
   step(1.8);assert(!s.life.cartonLeft);
   if(id==='goods-carton')assert.equal(s.life.openCarton,'ship');
  }
 }
 activate('jump-groom');
 activate('checks');$('checkQuery').value='すたんぷ';$('checkQuery').oninput();assert(checkShown.some(c=>c.id==='promotion'));
 $('checkGroup').value='膝の上・足元';$('checkGroup').onchange();assert(!checkShown.length);
 activate('check-clear');assert.equal(checkShown.length,checks.length);
 activate('check-exit');assert.equal(menu,'title');assert.equal(s,original);
 location.hash='#event=exit';events.hashchange();assert.equal(menu,'checks');assert(!trial);
 location.hash='#event=promotion';events.hashchange();assert.equal(menu,'checkInfo');assert(!trial);
 activate('jump-promotion');assert(trial&&s.diary.stamp.up);step(1.2);save();
 pause();assert.equal(menu,'resume');activate('continue');assert(fromTitle&&trial);
 activate('check-retry');assert.equal(s.diary.stamp.t,0);
 activate('checks');activate('info-groom');activate('manual-groom');assert.equal(s.scene,'pet');assert(!currentCheck);
 activate('exit');assert.equal(menu,'title');assert.equal(s,original);assert.equal(localStorage.getItem(key),saveBefore);
 console.log(checks.length+' shortcuts in '+runGroups.size+' groups, all '+Object.keys(endings).length+' album results, filter, direct links, retries and isolation OK');
}.toString()+')()',env));
