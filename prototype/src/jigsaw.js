// Slot numbers belong to the tray. order[slot] is the cell in the picture.
// Pointer capture is transient. A suspended game keeps every piece, even the stolen one.
const jigHands=new WeakMap(),jigSelections=new WeakMap();
const jigPictures={lake:'湖畔',treat:'にゃーる',bird:'小鳥',vacuum:'掃除機',
 fish:'金魚鉢',street:'夜の商店街',bento:'お昼寝弁当',bed:'いつもの寝床',welcome:'あの日と今'};
const jigDefaults={9:30,16:60,25:90};
function jigValidTime(seconds){return Number.isInteger(seconds)&&seconds>=1&&seconds<=300}
function jigLimit(count,options=trialConditions()){
 const value=options?.jigTimes?.[count];
 return jigValidTime(value)?value:jigDefaults[count];
}
// Freeze the clock for this round. Older saves predate the limit field.
function jigSeconds(a){
 if(a.limit!==undefined)return a.limit;
 return a.picture===undefined?60:a.order.length===16?30:15;
}
function jigInterest(a,nature){
 switch(a.picture){
 case 'bento':case 'treat':return 1;
 case 'fish':case 'street':
 case 'bird':return nature==='playful'?1:.55;
 case 'vacuum':return nature==='sensitive'?-1:-.7;
 default:return 0;
 }
}
function jigVerdict(a,nature,roll=Math.random()){
 // Cumulative probabilities for rubbing, burying, ignoring and pawing.
 const odds=['treat','bento','welcome'].includes(a.picture)?[.72,.75,.8]:
  ['bird','fish','street'].includes(a.picture)?[.18,.23,nature==='playful' ? .27 : .42]:
  a.picture==='vacuum'?[.04,nature==='sensitive' ? .87 : .71,.95]:[.2,.32,.77];
 return jigVerdicts[odds.filter(limit=>roll>=limit).length];
}
const jigVerdicts=['rub','sand','ignore','paw'];
const jigPhases=['ready','countdown','watch','away','sleep','spectate','lunge','carry','return','rage','scatter','inspect','won','lost'];
// The welcome tower shares the cat, pointer capture and timer with the puzzle.
const towerKit=[
 {name:'台座',x:239,y:213,scale:.34},
 {name:'柱',x:239,y:174,scale:.7},
 {name:'天板',x:239,y:137,scale:.37},
 {name:'クッション',x:239,y:123,scale:.36},
 {name:'吊り玉',x:291,y:169,scale:.85}
];
const cartonKit=[
 {name:'床板',x:239,y:215,scale:.32},
 {name:'奥の壁',x:239,y:165,scale:.34},
 {name:'入口',x:239,y:165,scale:.34},
 {name:'屋根',x:239,y:95,scale:.31},
 {name:'表札',x:239,y:102,scale:.62}
];
const planeKit=[
 {name:'胴体',x:246,y:137,scale:.21,needs:[]},
 {name:'左翼',x:194,y:130,scale:.66,needs:[0]},
 {name:'右翼',x:298,y:130,scale:.66,needs:[0]},
 {name:'尾翼',x:246,y:198,scale:.71,needs:[0]},
 {name:'左エンジン',x:191,y:109,scale:.61,needs:[1]},
 {name:'右エンジン',x:301,y:109,scale:.61,needs:[2]},
 {name:'車輪',x:246,y:146,scale:.97,needs:[1,2]},
 {name:'操縦席',x:246,y:94,scale:.92,needs:[0,1,2,3,4,5,6]}
];
function planeStart(v){jigStart(v,planeKit.length,'plane')}
function partFitsOrder(a,id,placed=a.done){
 if(a.picture==='plane')return planeKit[id].needs.every(dep=>placed.includes(a.order.indexOf(dep)));
 return !jigKit(a)||id===placed.length;
}
function jigKit(a){
 if(a?.picture==='plane')return planeKit;
 return a?.picture==='carton'?cartonKit:a?.picture==='tower'?towerKit:null;
}
function cartonStart(v){if(!boxAvailable(v))return false;jigStart(v,cartonKit.length,'carton')}
const paperBall={x:78,y:164};
const rolledPaper=new WeakSet(),chasePreview=new WeakSet(),planeManualRead=new WeakSet();
function roofBlocked(a){return a.phase==='inside'&&a.t<3.8}
// Only a new small tower shipment can open the workbench. Goods are booked
// before delivery, so goods.tower by itself cannot distinguish a kit from furniture.
function towerKitPending(v){
 return v.goods?.tower==='small'&&pendingDeliveries(v).some(p=>p.id==='small'&&
  (p.watch<unboxTime.placed||p.watch===unboxTime.placed&&(p.assemble||v.jigsaw?.picture==='tower')));
}
function towerStart(v,dawn=false){
 if(!towerKitPending(v)||v.jigsaw&&!(v.jigsaw.picture==='tower'&&v.jigsaw.phase==='lost'))return false;
 jigStart(v,towerKit.length,'tower');
 v.jigsaw.dawn=dawn;return true;
}
function towerFinish(v){
 const a=v.jigsaw,p=pendingDeliveries(v).find(item=>item.id==='small');
 if(p&&(a.dawn||a.phase==='won'||a.phase==='inspect')){
  // Both welcome choices start the morning with the tower in place.
  // Keep the open carton and the cat's original inspection and preference.
  p.watch=unboxTime.done;p.elapsed=parcelClock(p.watch);
 }
 if(a.dawn){v.intro=true;beginFlow(v,'dawn')}
}
function jigHome(i,a){
 if(a?.picture==='plane')return {x:48+88*(i%4),y:264+61*Math.floor(i/4)};
 if(jigKit(a))return {x:44+68*i,y:300};
 if(a?.order.length===25)return i<16?{x:92+i%8*35,y:256+Math.floor(i/8)*39}:{x:40+(i-16)*35,y:334};
 if(a?.order.length===16)return {x:103+(i%6)*46+(i>=12?46:0),y:257+Math.floor(i/6)*39};
 return {x:106+(i%5)*55+(i>=5?27:0),y:i<5?274:330};
}
function jigCell(i,a){
 if(jigKit(a))return jigKit(a)[i];
 const n=Math.sqrt(a?.order.length||9),d=162/n;
 return {x:154+(i%n+.5)*d,y:59+(Math.floor(i/n)+.5)*d};
}
function jigStart(v,count=9,picture='lake'){
 enterRoom(v);stopActivity(v);v.target=null;v.action='';v.scene='jigsaw';
 const order=Array.from({length:count},(_,i)=>i);
 for(let i=count-1;i;i--){
  const k=Math.floor(Math.random()*(i+1));
  [order[i],order[k]]=[order[k],order[i]];
 }
 const limit=jigKit({picture})?30:jigLimit(count,trialConditions(v));
 v.jigsaw={phase:'ready',t:0,picture,order,limit,left:limit,done:[],risk:0,stolen:-1,
  origin:{x:0,y:0},notice:0,visits:0,attacks:0,verdict:''};
}
// The shelf holds one in-progress puzzle. Looking at another picture is
// harmless. Only explicitly starting its clock may replace the saved board.
function jigPauses(a){
 return !!a&&!jigKit(a)&&!['ready','countdown','inspect','won','lost'].includes(a.phase);
}
function jigPark(v){
 const a=v.jigsaw;
 if(!jigPauses(a))return;
 jigHands.delete(a);jigSelections.delete(a);
 v.puzzleResume=a;
}
function jigSame(a,b){
 return !!a&&!!b&&(a.picture??'lake')===(b.picture??'lake')&&a.order.length===b.order.length;
}
function jigPrepare(v,count,picture){
 jigStart(v,count,picture);
 const b=v.puzzleResume,a=v.jigsaw;
 if(!jigSame(a,b))return;
 // Preview the parked board without moving its clock or resolving a theft.
 Object.assign(a,{order:b.order.slice(),done:b.done.slice(),left:b.left,limit:jigSeconds(b)});
}
function jigInvite(v,picture='fish'){
 const b=v.puzzleResume;
 jigPrepare(v,b?.order.length??9,b?(b.picture??'lake'):picture);
}
// Store tenths of a second with the household, matching the result clock.
function jigRecordKey(a){
 return jigKit(a)?a.picture:(a.picture??'lake')+'-'+a.order.length;
}
function jigBest(v,a){
 return v.buildTimes?.[jigRecordKey(a)];
}
function jigTimeText(tenths){return (tenths/10).toFixed(1)+'秒'}
function jigElapsed(a){return Math.round((jigSeconds(a)-a.left)*10)}
function recordBuild(v,a){
 const time=jigElapsed(a);
 const prior=jigBest(v,a);
 if(prior!==undefined&&prior<=time)return;
 v.buildTimes={...v.buildTimes,[jigRecordKey(a)]:time};
 a.newBest=true;
}
function validBuildTimes(times){
 if(times===undefined)return true;
 if(!times||typeof times!=='object'||Array.isArray(times))return false;
 return Object.entries(times).every(([id,t])=>{
  const [picture,count]=id.split('-');
  const kit=jigKit({picture:id});
  const limit=kit?(id==='plane'?45:30):
   Object.hasOwn(jigPictures,picture)&&Object.hasOwn(jigDefaults,count)&&id===picture+'-'+count?300:0;
  return limit>0&&Number.isInteger(t)&&t>=0&&t<=limit*10;
 });
}
function validJigsaw(v){
 if(!validBuildTimes(v.buildTimes))return false;
 const parked=v.puzzleResume;
 if(parked!==undefined&&(!jigPauses(parked)||!validJigBoard({scene:'jigsaw',meal:'done',jigsaw:parked})||
    jigPauses(v.jigsaw)))return false;
 return validJigBoard(v);
}
function validJigBoard(v){
 const a=v.jigsaw;
 if(v.scene!=='jigsaw')return a===undefined;
 if(!a)return false;
 const n=(x,max)=>Number.isFinite(x)&&x>=0&&x<=max;
 const count=a?.order?.length;
 const tower=a?.picture==='tower';
 const carton=a?.picture==='carton';
 if(a.newBest!==undefined&&(a.newBest!==true||!['inspect','won'].includes(a.phase)))return false;
 if(a.chased!==undefined&&(!carton||a.chased!==true))return false;
 if(a.theftGrace!==undefined&&(!carton||!n(a.theftGrace,3)||
    a.theftGrace>0&&!['lunge','carry','return'].includes(a.phase)))return false;
 const plane=a.picture==='plane';
 if(plane){
  // A saved v0.98 round retains its original clock until the next attempt.
  if(count!==planeKit.length||![30,45].includes(a.limit)||a.phase==='manual'&&!a.done?.length)return false;
 }else if(carton){
  if(count!==cartonKit.length||a.limit!==30||!Array.isArray(a.done))return false;
  if(a.phase==='inside'&&![3,4].includes(a.done.length))return false;
  if(a.phase==='chase'&&(!a.chased||a.done.length!==3))return false;
  if(a.done.length>=3&&!['chase','inside','inspect','won','lost'].includes(a.phase))return false;
 }else if(tower){
  if(count!==towerKit.length||a.limit!==30||typeof a.dawn!=='boolean'||
    !towerKitPending(v)||(a.dawn&&(v.day!==1||v.meal!=='empty'||!v.claimedBonuses?.includes('welcome'))))return false;
 }else if(![9,16,25].includes(count)||count===25&&a.limit===undefined||!(a.picture===undefined&&count===9||
  typeof a.picture==='string'&&Object.hasOwn(jigPictures,a.picture)))return false;
 if(a.drop!==undefined&&(!['carry','return','rage'].includes(a.phase)||a.stolen<0||
    !n(a.drop?.x,360)||!n(a.drop.y,360)||!n(a.drop.angle,1)||!n(a.drop.t,4)))return false;
 const slots=l=>Array.isArray(l)&&l.length<=count&&new Set(l).size===l.length&&l.every(i=>Number.isInteger(i)&&n(i,count-1));
 return !!a&&['empty','done'].includes(v.meal)&&(jigPhases.includes(a.phase)||plane&&a.phase==='manual'||carton&&['inside','chase'].includes(a.phase))&&
  jigValidTime(jigSeconds(a))&&n(a.t,100)&&n(a.left,jigSeconds(a))&&n(a.notice,3)&&n(a.risk,1)&&
  slots(a.order)&&slots(a.done)&&(!jigKit(a)||a.done.every((slot,i)=>partFitsOrder(a,a.order[slot],a.done.slice(0,i))))&&
  Number.isInteger(a.stolen)&&a.stolen>=-1&&a.stolen<count&&!a.done.includes(a.stolen)&&
  (['ready','countdown'].includes(a.phase)||(a.stolen>=0)===['lunge','carry','return','rage'].includes(a.phase))&&
  n(a.origin?.x,360)&&n(a.origin?.y,360)&&[a.visits,a.attacks].every(i=>Number.isInteger(i)&&n(i,1000))&&
  (['won','inspect'].includes(a.phase)?a.done.length===a.order.length&&jigVerdicts.includes(a.verdict):a.done.length<count&&a.verdict==='');
}
// Keep the karuta lead-in, then count down from three.
const jigLead=.6,jigCountdown=jigLead+3;
function jigDigit(a){
 return a?.phase==='countdown'&&a.t>=jigLead?Math.max(0,Math.ceil(jigCountdown-a.t)):0;
}
function jigBegin(a){
 // The carry preview waits for Start so the player has time to read the controls.
 if(chasePreview.has(a)){
  a.done=[0,1,2].map(id=>a.order.indexOf(id));
  jigPhase(a,'inside');
 }else if(a.stolen>=0)jigPhase(a,'lunge');
 else jigPhase(a,'watch');
}
function jigPhase(a,phase){
 // Only the first theft of the next required part blocks the builder for free.
 // Zero means this round has used its grace, including after a save/resume.
 if(phase==='lunge'&&a.picture==='carton'&&a.theftGrace===undefined&&a.order[a.stolen]===a.done.length)
  a.theftGrace=3;
 if(a.theftGrace&&!['lunge','carry','return'].includes(phase))a.theftGrace=0;
 if(!['watch','away','sleep','spectate'].includes(phase))jigSelections.delete(a);
 if(a.phase==='manual')planeManualRead.add(a);
 a.phase=phase;a.t=0;a.notice=0;a.risk=0;
}
function jigCanMove(a){return ['watch','spectate','sleep','away','carry','inside','manual'].includes(a.phase)}
function jigStruggle(u){
 const beat=2*Math.PI*(3*u+1.1*u*u);
 const lift=smooth(u,0,.12),force=lift*(.62+.38*smooth(u,.15,.72));
 return {lift,sway:9*force*Math.sin(beat),bounce:5*force*Math.sin(beat*2),
  tilt:.24*force*Math.sin(beat+.6),kick:force*Math.sin(beat-1)};
}
// Width, height and grip are expressed in the same 360-unit board as the art.
// A heavy load pivots on its leading edge. The far end scrapes the floor.
const jigLoads={
 plane:[[158,32,.76,7,.2],[96,44,.9,9,.25],[96,44,.9,9,.25],[90,32,.86,9,.23],
  [50,54,.75],[50,54,.75],[62,24,.85],[24,36,.94]],
 carton:[[174,16,.88,6,.19],[156,94,.78,8,.06],[158,94,.78,8,.06],[188,72,.83,10,.17],[84,24,.66]],
 tower:[[156,20,.9,6,.21],[44,62,.84],[140,20,.9,6,.23],[146,18,.73,8,.22],[28,48,.92]]
};
function jigLoad(a,slot=a.stolen){
 const id=a.order[slot],kit=jigKit(a);
 if(!kit){
  // Grip the same upper corner even when this edge has a socket or tab.
  const z=.66,w=162*z/Math.sqrt(a.order.length);
  return {id,z,w,h:w,heavy:false,dx:w/2-3,dy:w/2-3,angle:.66};
 }
 const [w,h,z,inset,angle]=jigLoads[a.picture][id];
 const heavy=inset!==undefined;
 // Grip the wing tips, propeller hubs, axle and canopy rim.
 const rise=a.picture==='plane'?[0,10,-14,7,-21,-21,-4,-13][id]:a.picture==='carton'&&id===3?21:a.picture==='tower'&&id===1?-23:0;
 return {id,z,w:w*z,h:h*z,heavy,angle:angle||0,dx:heavy?(w/2-inset)*z:0,dy:-rise*z};
}
const jigReleaseAt=.42,jigRageAt=.85,jigDropPreview=new WeakMap();
// Mouth centres measured on the two mirrored frames, relative to the feet.
// Carry the part and rotate the sprite around this same point.
const jigCatSize=1.19;
function jigStride(t){
 return t<3.85&&(t<1.55||t>2.1)?Math.sin(t*12):0;
}
function jigBite(a,m,h){
 const struggle=h?.kind==='cat'&&h.held>0;
 const tilt=struggle?jigStruggle(h.held).tilt:0;
 const arched=struggle||a.phase==='rage';
 const dx=(arched?30.5:29.5)*jigCatSize,dy=(arched?36:33)*jigCatSize;
 const drag=a.phase==='carry'&&!a.drop&&!struggle&&jigLoad(a).heavy;
 const x=Math.round(m.x)-36,y=Math.round(m.y);
 return {x:x+dx*Math.cos(tilt)-(41-dy)*Math.sin(tilt),
  y:y+dx*Math.sin(tilt)+(41-dy)*Math.cos(tilt),dx,dy,tilt:drag ? .07+.045*jigStride(a.t) : tilt};
}
function jigPickup(a,q){
 // Keep the complete object in view as the cat approaches its grip point.
 return {x:clamp(a.origin.x,q.dx+60,355-q.w/2),y:clamp(a.origin.y,95+q.dy,322-q.h/2)};
}
function jigCargo(a,m,h){
 const q=jigLoad(a),bite=jigBite(a,m,h);
 if(a.phase==='lunge'&&a.t<.42)return {...q,...jigPickup(a,q),angle:0};
 // Only the angle changes after contact. Rotate around the bite, never the centre.
 const u=a.phase==='lunge'?smooth(a.t,.48,1.22):1;
 const slope=q.heavy&&q.h<70?clamp((211-bite.y-q.h*.10)/(2*q.dx),.04,.46):q.angle;
 const angle=slope*u;
 const x=bite.x+q.dx*Math.cos(angle)-q.dy*Math.sin(angle);
 const y=bite.y+q.dx*Math.sin(angle)+q.dy*Math.cos(angle);
 return {...q,x,y,angle};
}
function jigCargoHit(a,m,pt){
 const q=jigCargo(a,m),dx=pt.x-q.x,dy=pt.y-q.y;
 const x=dx*Math.cos(q.angle)+dy*Math.sin(q.angle),y=dy*Math.cos(q.angle)-dx*Math.sin(q.angle);
 const min=jigKit(a)?24:a.order.length===16?18:21;
 return Math.abs(x)<=Math.max(min,q.w/2+7)&&Math.abs(y)<=Math.max(min,q.h/2+7)||dist(pt,m)<min;
}
function jigDrop(a,h){
 const {x,y,angle}=jigCargo(a,jigPose(a),h);
 a.drop={x,y,angle,t:0};
}
function jigPose(a){
 const t=a.t;
 let x=97,y=161;
 if(a.phase==='lunge'){
  const w=smooth(t,0,.42)*(1-smooth(t,.56,1.22));
  const q=jigLoad(a),at=jigPickup(a,q);
  const mouth=jigBite(a,{x,y});
  x+=(at.x-q.dx-mouth.x)*w;y+=(at.y-q.dy-mouth.y)*w;
  x+=44*smooth(t,.56,1.22);
 }else if(a.phase==='carry'){
  const load=jigLoad(a);
  if(load.heavy){
   // Back up in two pulls, pausing briefly to get a better grip.
   x+=44-25*smooth(t,.12,1.55)-18*smooth(t,2.1,3.85);
   y+=6*smooth(t,0,.32)+2*Math.sin(t*8)-5*Math.sin(Math.PI*smooth(t,1.55,2.1));
  }else{
   const run=smooth(t,.12,load.h>50?2.7:1.9);
   x+=44-34*run;y-=22*run;y+=2*Math.sin(t*6);
  }
  const h=jigHands.get(a);
  if(h?.kind==='cat'&&h.held>0){
   const {lift,sway,bounce}=jigStruggle(h.held);
   x+=lift*(105-x)+sway;y+=lift*(151-y)+bounce;
  }
 }else if(a.phase==='return'){
  const w=1-smooth(t,0,.65);x+=(a.origin.x-x)*w;y+=(a.origin.y-y)*w;
 }else if(a.phase==='rage'){
  const w=smooth(t,0,.25);
  x+=(a.origin.x-x)*(1-w);y+=(a.origin.y-y)*(1-w);
  x+=Math.sin(t*38)*6*smooth(t,.16,.6)+145*smooth(t,.61,1.12);
  y-=46*Math.sin(Math.PI*smooth(t,.6,1.12));
 }else if(a.phase==='scatter'){
  x+=145*(1-smooth(t,.15,1.2));y-=32*Math.sin(Math.PI*smooth(t,.15,1.2));
 }else if(a.phase==='inspect'||a.phase==='won'){
  const w=a.phase==='won'?1:smooth(t,0,.8);
  x+=70*w;y+=w*(-20+5*Math.sin(t*10));
  if(a.phase==='won'){
   x-=(a.verdict==='rub'?22:58)*smooth(t,0,1.1);
   if(a.verdict==='rub')x+=18*Math.sin(t*7)*(1-smooth(t,1,2));
  }
 }
 return {x,y};
}
const jigHoldTime=.4;
function jigReturn(a){
 a.origin=jigPose(a);jigPhase(a,'return');jigHands.delete(a);
}
// A peek lives only as long as the pointer/key. It must not change the
// selected tile or become a permanent pause when a saved game is resumed.
function jigPeek(a){
 if(!jigPauses(a)||jigHands.has(a))return false;
 jigHands.set(a,{kind:'sample'});
 return true;
}
function jigDown(a,pt,ms,random=Math.random){
 // The 25-piece tray has one extra row immediately below the sample.
 if(pt.x>=5&&pt.x<72&&pt.y>=239&&pt.y<(a.order.length===25?311:348)&&jigPeek(a))return;
 if(!jigCanMove(a)||jigHands.has(a))return;
 // After the first reaction, leave the assembly hint in place between moves.
 if(a.phase==='manual')planeManualRead.add(a);
 a.notice=0;
 if(roofBlocked(a)&&a.t>=1&&a.t<3.1&&dist(pt,paperBall)<36){
  // Only rolling the paper can trigger a chase, at most once per round.
  if(!a.chased&&(chasePreview.has(a)||random()<.25)){
   a.chased=true;jigPhase(a,'chase');
  }else{
   rolledPaper.add(a);a.t=3.1;
  }
  return;
 }
 const m=jigPose(a);
 let kind='tile',slot=-1;
 if(a.drop)return;
 if(a.phase==='carry'&&jigCargoHit(a,m,pt))kind='mouth';
 else if(a.phase==='carry'&&Math.hypot((pt.x-m.x+29)/51,(pt.y-m.y-3)/48)<1)kind='cat';
 else{
  if(a.phase==='manual'&&pt.x<138&&pt.y>147&&pt.y<230){
   a.notice=1.25;return;
  }
  const selected=jigSelections.get(a);
  if(selected&&pt.x>=148&&pt.x<=322&&pt.y>=53&&pt.y<=227){
   jigSelections.delete(a);
   // Use the same speed and cat interception rules for a two-tap move.
   jigHands.set(a,{kind,slot:selected.slot,pt:selected.pt,start:selected.pt,ms:selected.ms,held:0,tap:true});
   return;
  }
  let nearest=a.order.length===25?23:a.order.length===16?26:29;
  for(let i=0;i<a.order.length;i++){
   if(i===a.stolen||a.done.includes(i))continue;
   const home=jigHome(i,a);
   const d=a.picture==='plane'?Math.max(Math.abs(pt.x-home.x)*.66,Math.abs(pt.y-home.y)):dist(pt,home);
   if(d<nearest){slot=i;nearest=d}
  }
  if(slot<0)return;
  jigSelections.delete(a);
  if(a.picture==='plane'&&!partFitsOrder(a,a.order[slot])){a.notice=1.25;return}
 }
 const lucky=kind==='cat'&&(jigDropPreview.get(a)??(random()<.25));
 jigHands.set(a,{kind,slot,start:pt,pt,ms,held:0,lucky});
}
function jigMove(a,pt,ms){
 const h=jigHands.get(a);
 if(!h||h.kind==='sample'||!jigCanMove(a))return;
 const d=dist(pt,h.pt),dt=Math.max(8,ms-h.ms);
 const speed=1000*d/dt;
 h.ms=ms;h.pt=pt;
 if(h.kind==='cat')return;
 if(h.kind==='mouth'){
  if(dist(pt,h.start)>=18)jigReturn(a);
  return;
 }
 // Only motion actually seen by the cat contributes. Integrate distance,
 // not the number of pointer events, and allow a short grace on waking.
 if(a.phase==='watch'&&a.t>.45){
  a.risk=clamp(a.risk+d*clamp((speed-205)/245,0,1)/87,0,1);
  if(a.risk>=1){
   a.stolen=h.slot;a.origin={x:clamp(pt.x,36,320),y:clamp(pt.y-14,76,319)};
   a.attacks++;jigHands.delete(a);jigPhase(a,'lunge');
  }
 }
}
function jigFits(pt,target,a){
 return Math.min(dist(pt,target),dist({x:pt.x,y:pt.y-14},target))<=(a.order.length===25?16:a.order.length===16?20:26);
}
function jigUp(v,pt,ms){
 const a=v.jigsaw;
 if(!a)return;
 if(pt)jigMove(a,pt,ms);
 const h=jigHands.get(a);
 if(h?.kind==='cat'&&(a.drop||h.held>=jigReleaseAt)){
  if(!a.drop)jigDrop(a,h);
  jigReturn(a);return;
 }
 jigHands.delete(a);
 if(!h||h.kind!=='tile')return;
 if(!jigKit(a)&&!h.tap&&dist(h.start,h.pt)<10){
  jigSelections.set(a,{slot:h.slot,pt:h.pt,ms});return;
 }
 const target=jigCell(a.order[h.slot],a);
 const fits=h.tap?Math.max(Math.abs(h.pt.x-target.x),Math.abs(h.pt.y-target.y))<=81/Math.sqrt(a.order.length):jigFits(h.pt,target,a);
 if(roofBlocked(a)||!partFitsOrder(a,a.order[h.slot])||!fits){
  a.notice=.95;return;
 }
 a.done.push(h.slot);a.notice=0;
 if(a.picture==='plane'&&a.done.length===1){
  jigPhase(a,'manual');note(v,diaryLines.play.planePaper);
 }
 if(a.picture==='carton'&&a.done.length===3){
  // The cat drops any other part to move in before the roof goes on.
  a.stolen=-1;jigPhase(a,'inside');note(v,diaryLines.play.cartonIn);
 }
 if(a.done.length===a.order.length){
  recordBuild(v,a);
  a.verdict=jigKit(a)?'rub':jigVerdict(a,v.nature);
  jigPhase(a,'inspect');note(v,a.picture==='plane'?diaryLines.play.planeBuilt:a.picture==='carton'?diaryLines.play.cartonBuilt:a.picture==='tower'?diaryLines.play.towerBuilt:diaryLines.play.jigsaw);
 }
}
function tickJigsaw(v,dt){
 const a=v.jigsaw;
 if(a.phase==='ready'||a.phase==='lost'||jigHands.get(a)?.kind==='sample')return;
 a.t=Math.min(90,a.t+dt);a.notice=Math.max(0,a.notice-dt);
 if(a.phase==='countdown'){
  if(a.t>=jigCountdown-1e-8){
   if(jigSame(a,v.puzzleResume)){
    v.jigsaw=v.puzzleResume;delete v.puzzleResume;
   }else jigBegin(a);
  }
  return;
 }
 if(a.phase==='won')return;
 if(a.phase==='inspect'){
  if(a.t>=2.35)jigPhase(a,'won');
  return;
 }
 const h=jigHands.get(a);
 if(a.drop)a.drop.t=Math.min(4,a.drop.t+dt);
 const paused=Math.min(a.theftGrace||0,dt);
 if(paused)a.theftGrace-=paused;
 a.left=Math.max(0,a.left-(dt-paused));
 if(a.left<1e-8)a.left=0;
 if(!a.left&&!['rage','scatter','chase'].includes(a.phase)){
  jigHands.delete(a);delete a.drop;a.stolen=-1;jigPhase(a,'lost');return;
 }
 if(a.phase==='chase'){
  if(a.t>=2.4){
   a.done=[];jigPhase(a,a.left?'spectate':'lost');
   note(v,diaryLines.play.cartonChase);
  }
 }else if(a.phase==='manual'){
  if(a.t>=5)jigPhase(a,'watch');
 }else if(a.phase==='watch'){
  a.risk=Math.max(0,a.risk-.34*dt);
  if(a.t>=4.8+1.2*jigInterest(a,v.nature)){a.visits++;jigPhase(a,a.visits%2?'away':'sleep')}
 }else if(a.phase==='spectate'){
  // The cat watches the scramble without stealing during the recovery window.
  if(a.t>=4)jigPhase(a,'watch');
 }else if(a.phase==='sleep'||a.phase==='away'){
  if(a.t>=(a.phase==='sleep'?4.3:2.8)-.5*jigInterest(a,v.nature))jigPhase(a,'watch');
 }else if(a.phase==='lunge'&&a.t>=1.22){
  jigPhase(a,'carry');note(v,a.picture==='plane'?diaryLines.play.planeTheft:a.picture==='carton'?diaryLines.play.cartonTheft:a.picture==='tower'?diaryLines.play.towerTheft:diaryLines.play.jigTheft);
 }else if(a.phase==='carry'){
  if(a.drop&&!h){jigReturn(a);return}
  if(h?.kind==='mouth'){
   h.held+=dt;
   if(h.held>=jigHoldTime)jigReturn(a);
  }else if(h?.kind==='cat'&&(h.held>0||h.pt.y-h.start.y>24)){
   h.held+=dt;
   if(!a.drop&&h.lucky&&h.held>=.24)jigDrop(a,h);
   if(h.held>=jigRageAt){
    a.origin=jigPose(a);jigHands.delete(a);jigPhase(a,'rage');
   }
  }else{
   if(h)h.held=0;
   if(a.t>=4.8&&!h)jigReturn(a);
  }
 }else if(a.phase==='return'&&a.t>=.68){
  delete a.drop;a.stolen=-1;jigPhase(a,'away');
 }else if(a.phase==='rage'&&a.t>=1.12){
  delete a.drop;a.origin=jigHome(a.stolen,a);a.stolen=-1;jigPhase(a,'scatter');note(v,a.picture==='plane'?diaryLines.play.planeRage:a.picture==='carton'?diaryLines.play.cartonRage:a.picture==='tower'?diaryLines.play.towerRage:diaryLines.play.jigRage);
 }else if(a.phase==='scatter'&&a.t>=1.55){
  a.done=[];jigPhase(a,a.left?'spectate':'lost');
 }
}

// The room house survives a change of day. Only an unpacked kit can replace it.
const boxSpot={x:246,y:219};
const boxScenes={install:3.6,visit:5.2,ruin:9,ask:0,phone:0,receipt:0,delivery:6.35,nap:7.8};
function validBoxHome(v){
 const b=v.boxHome,story=v.scene==='boxStory';
 if(b===undefined)return !story;
 if(!b||!Number.isInteger(b.wear)||b.wear<0||b.wear>3||!Number.isFinite(b.t)||b.t<0)return false;
 if(v.jigsaw?.picture==='carton'&&b.phase!=='kit')return false;
 if(story!==Object.hasOwn(boxScenes,b.phase))return false;
 if(story){
  if(v.jigsaw||v.chore||v.flow||v.visit||v.quiz||v.relocation||!['empty','done'].includes(v.meal)||b.t>boxScenes[b.phase])return false;
 }else if(!['placed','gone','ordered','kit'].includes(b.phase)||b.t>(b.phase==='placed'?60:0))return false;
 if(b.phase==='visit'&&b.wear>=3||b.phase==='ruin'&&b.wear!==3)return false;
 return ['ordered','receipt'].includes(b.phase)?Number.isInteger(b.day)&&b.day>=1&&b.day<=v.day:b.day===undefined;
}
function boxPhase(v,phase,wear=0){
 v.boxHome={phase,wear,t:0};
 v.scene=Object.hasOwn(boxScenes,phase)?'boxStory':'room';
}
function boxAvailable(v){
 return !v.boxHome||v.boxHome.phase==='kit';
}
function boxFinish(v){
 const rebuilt=v.boxHome?.phase==='kit';
 boxPhase(v,rebuilt?'nap':'install');
 note(v,rebuilt?diaryLines.room.boxRebuilt:diaryLines.room.boxInstalled);
}
function boxReady(v){
 return freeRoom(v)&&!v.chore&&!v.quiz&&!v.visit&&!v.relocation&&!v.thrill&&!inLap(v)&&!outside(v.life.phase)&&
  !watchingParcel(v)&&!v.house.flehmen&&v.life.phase!=='wormTrap';
}
function boxBegin(v){
 const b=v.boxHome;
 if(!b||!boxReady(v))return false;
 const next=b.phase==='placed'?(b.wear===3?'ruin':'visit'):b.phase==='gone'?'phone':
  b.phase==='ordered'&&v.day>b.day?'delivery':'';
 if(!next)return false;
 enterRoom(v);stopActivity(v);v.target=null;v.action='';v.holding=0;
 boxPhase(v,next,b.wear);return true;
}
function boxIdle(v,dt){
 const b=v.boxHome;
 if(!b||v.intro||!boxReady(v))return false;
 if(b.phase==='placed')b.t=Math.min(60,b.t+dt);
 if(v.life.phase!=='rest'||v.action||v.target||v.holding||v.house.reply||v.house.dodge||v.diary.stamp||v.diary.discovery)return false;
 if(b.phase==='ordered'&&v.day>b.day||b.phase==='placed'&&b.t>=60)return boxBegin(v);
 return false;
}
function boxChoice(v,id){
 if(v.scene!=='boxStory')return false;
 const b=v.boxHome;
 if(id==='box-phone'&&b.phase==='ask')boxPhase(v,'phone');
 else if(id==='box-later'&&['ask','phone'].includes(b.phase))boxPhase(v,'gone');
 else if(id==='box-order'&&b.phase==='phone'){
  boxPhase(v,'receipt');v.boxHome.day=v.day;
  note(v,diaryLines.room.boxOrdered);
 }else if(id==='box-return'&&b.phase==='receipt'){
  boxPhase(v,'ordered');v.boxHome.day=b.day;
 }else return false;
 return true;
}
function tickBoxStory(v,dt){
 const b=v.boxHome,duration=boxScenes[b.phase];
 if(!duration)return;
 b.t=Math.min(duration,b.t+dt);
 if(b.t<duration)return;
 if(b.phase==='delivery'){
  boxPhase(v,'kit');note(v,diaryLines.room.boxUnboxed);
  cartonStart(v);return;
 }
 if(b.phase==='ruin'){
  v.cat={x:boxSpot.x,y:boxSpot.y};v.p={x:171,y:223};
  note(v,diaryLines.room.boxCrushed);
  boxPhase(v,'ask');return;
 }
 if(b.phase==='nap')note(v,diaryLines.room.boxNap);
 if(b.phase==='visit')note(v,[diaryLines.room.boxRest,diaryLines.room.boxChew,diaryLines.room.boxDent][b.wear]);
 v.p={x:167,y:222};v.cat={x:206,y:229};v.life.right=true;restCat(v,4);
 boxPhase(v,'placed',b.phase==='visit'?b.wear+1:0);
}
