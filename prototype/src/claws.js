// Global toe numbers, from the two front paws to the two back paws.
const clawStarts=[0,5,10,14,18],clawNames=['右前足','左前足','右後ろ足','左後ろ足'];
const clawCount=v=>v.nails?.cut.length??0;
const clawCost=v=>Math.ceil((v.house.tears||0)/3);
// Ordinary scratches also get less likely to leave a mark as the claws shorten.
function clawSnags(v){
 const left=clawDamage(v);
 return left===18||left>0&&Math.random()*18<left;
}
const clawPaw=i=>i<5?0:i<10?1:i<14?2:3;
const clawDamage=v=>18-clawCount(v);
const clawBlocked=v=>v.nails?.angry===v.day||clawCount(v)===18;
const clawDurations={sofa:0,ready:0,press:0,snap:.32,pause:1.12,rage:1.25,dash:1,shred:3.8,bill:0,fixed:2.8,done:0};
function clawValid(v){
 const n=v.nails,a=v.clip;
 const int=(x,lo,hi)=>Number.isInteger(x)&&x>=lo&&x<=hi;
 if(v.house?.tears!==undefined&&!int(v.house.tears,0,18))return false;
 if(n!==undefined&&(!n||!Array.isArray(n.cut)||n.cut.some(i=>!int(i,0,17))||
  new Set(n.cut).size!==n.cut.length||!int(n.last,1,v.day)||!int(n.angry,0,v.day)||n.remaining!==undefined&&!int(n.remaining,0,20)))return false;
 if(v.scene!=='clipping')return a===undefined;
 if(!a||!n||!v.house||v.flow||v.quiz||v.jigsaw||v.visit||v.chore||v.thrill||v.relocation||
  !['empty','done'].includes(v.meal)||!Object.hasOwn(clawDurations,a.phase)||
  !Number.isFinite(a.t)||a.t<0||a.t>(clawDurations[a.phase]||60)||
  !int(a.paw,0,3)||!int(a.toe,-1,17)||!int(a.limit,1,20)||!int(a.start,0,n.cut.length)||
  !int(a.damage,0,18)||!int(a.paid,0,6)||a.pat!==undefined&&typeof a.pat!=='boolean')return false;
 if(['press','snap','pause'].includes(a.phase)&&(a.toe<0||clawPaw(a.toe)!==a.paw||
  n.cut.includes(a.toe)!==(a.phase==='pause')))return false;
 return true;
}
function clawMorning(v){
 // Leave three full days to finish a set. The earliest clip grows out first.
 if(!v.nails)return;
 delete v.nails.remaining;
 if(v.day-v.nails.last>3)v.nails.cut.shift();
}
function clawStart(v,phase='ready',roll=Math.random()){
 if(!canVisit(v)||phase==='ready'&&clawBlocked(v))return false;
 finishShownStamp(v.diary);
 stopActivity(v);v.target=null;v.holding=0;v.greeting=20;delete v.house.dodge;
 const n=v.nails??={cut:[],last:v.day,angry:0};
 const next=Array.from({length:18},(_,i)=>i).find(i=>!n.cut.includes(i));
 v.scene='clipping';
 v.clip={phase,t:0,toe:-1,paw:clawPaw(next??0),start:n.cut.length,
  limit:phase==='bill'?20:(n.remaining??=1+Math.floor(roll*20)),damage:0,paid:0};
 return true;
}
function clawPhase(a,phase){a.phase=phase;a.t=0}
function clawExit(v){
 if(['sofa','bill','fixed'].includes(v.clip.phase)){
  v.cat={x:84,y:136};v.life.right=false;
 }
 delete v.clip;v.scene='room';restCat(v,4);
}
function clawRepair(v,random=Math.random){
 const cost=clawCost(v),b=wallet(v);
 if(!cost||b.coins<cost||v.scene!=='clipping'||v.clip.phase!=='bill')return false;
 if(!payCoins(v,cost,'ソファ','repair'))return false;
 const h=v.house;h.tears=0;h.scuffs=false;h.sofaThreads=false;h.unseen=false;
 // Decide once at payment. Resuming a repair must replay the same gesture.
 v.clip.pat??=random()<1/3;
 v.clip.paid=cost;clawPhase(v.clip,'fixed');note(v,diaryLines.room.mend);return true;
}
function clawAction(v,id){
 const a=v.clip;
 if(!a)return false;
 const phase=a.phase,n=v.nails;
 if(id==='start'&&phase==='sofa'&&!clawBlocked(v))clawPhase(a,'ready');
 else if(phase==='sofa'&&(id==='watch'||id==='warn')){
  clawExit(v);roomPhase(v.life,id==='watch'?'scratch':'lookBack');
 }else if(id==='leave'&&['bill','done','ready','press'].includes(phase)){
  if(['ready','press'].includes(phase)&&n.cut.length>a.start)note(v,diaryLines.care.trim);
  clawExit(v);
 }else if(id==='repair')return clawRepair(v);
 else if(['ready','press'].includes(phase)){
  if(/^paw[0-3]$/.test(id)){a.paw=Number(id.slice(3));a.toe=-1;clawPhase(a,'ready')}
  else if(id==='cut'&&phase==='press')clawPhase(a,'snap');
  else if(/^toe([0-9]|1[0-7])$/.test(id)){
   const toe=Number(id.slice(3));
   if(clawPaw(toe)!==a.paw||n.cut.includes(toe))return false;
   if(a.toe===toe)clawPhase(a,'snap');
   else{a.toe=toe;clawPhase(a,'press')}
  }else return false;
 }else return false;
 return true;
}
function tickClaws(v,dt){
 const a=v.clip,n=v.nails,d=clawDurations[a.phase];
 if(!d){a.t=(a.t+dt)%60;return}
 a.t+=dt;
 if(a.t<d)return;
 switch(a.phase){
 case 'snap':
  // Commit the cut before testing patience, even for the very last nail.
  n.cut.push(a.toe);n.last=v.day;n.remaining=Math.max(0,a.limit-(n.cut.length-a.start));clawPhase(a,'pause');break;
 case 'pause':
  if(n.cut.length-a.start>=a.limit){
   n.angry=v.day;clawPhase(a,'rage');
  }else if(n.cut.length===18){
   note(v,diaryLines.care.allClipped);clawPhase(a,'done');
  }else{
   if(!Array.from({length:clawStarts[a.paw+1]-clawStarts[a.paw]},(_,i)=>clawStarts[a.paw]+i).some(i=>!n.cut.includes(i))){
    a.paw=clawPaw(Array.from({length:18},(_,i)=>i).find(i=>!n.cut.includes(i)));
   }
   a.toe=-1;clawPhase(a,'ready');
  }
  break;
 case 'rage':clawPhase(a,'dash');break;
 case 'dash':v.cat={x:54,y:132};clawPhase(a,'shred');break;
 case 'shred':{
  const old=v.house.tears||0;
  a.damage=Math.min(18-old,livingTears(v,clawDamage(v)));
  v.house.tears=old+a.damage;
  note(v,a.damage?diaryLines.room.fury:diaryLines.room.survived);
  clawPhase(a,'bill');break;
 }
 case 'fixed':clawExit(v);break;
 }
}
