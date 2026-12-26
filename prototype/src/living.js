// Optional household data. A read (including a quote) never upgrades an old save.
const livingMachines={
 water:{name:'自動給水器',cost:12,minutes:10,about:'水を循環させます。いつもの水皿も使えます。'},
 feeder:{name:'自動給餌器',cost:18,minutes:10,about:'お腹がすく頃にいつものごはんを出します。'},
 robot:{name:'ロボット掃除機',cost:24,minutes:20,about:'床に散った猫砂を少しずつ吸い取ります。'},
 tray:{name:'全自動トイレ',cost:36,minutes:20,about:'猫が使ったあとの砂を片付けます。普通のトイレも残ります。'}
};
const livingFood={
 chicken:{name:'高級猫缶・ささみ',cost:1},
 fish:{name:'高級猫缶・お魚',cost:2},
 feast:{name:'記念日のごちそう',cost:3}
};
const livingGuards={
 cover:{name:'ソファの保護カバー',cost:6,about:'新しい裂け傷だけを半分に。端数は切り上げます。'},
 scratcher:{name:'爪とぎ器',cost:4,about:'障子やカーテンに爪を出しそうなとき、一度だけ誘えます。'},
 mat:{name:'滑り止め',cost:2,about:'飾り皿か花瓶のどちらか１点。落ちる確率が半分に。'}
};
const livingRepairs={
 sofa:{name:'ソファの修繕'},paper:{name:'障子の張り替え',cost:2},curtain:{name:'カーテンの縫い直し',cost:2},
 plate:{name:'飾り皿の買い直し',cost:1},vase:{name:'花瓶の買い直し',cost:3}
};
const livingRemote={name:'給餌器の遠隔機能',cost:15};
const livingDock={x:268,y:174};
function livingState(v){
 return v.living??={
  machines:[],remote:false,cover:'none',scratcher:'none',mat:'none',
  curtain:false,plate:false,vase:false,lured:false,
  stock:{fish:0,chicken:0,feast:0},opened:[],tastes:[],
  pumped:false,cleaned:false,robot:{...livingDock,at:0}
 };
}
function validLiving(v){
 const a=v?.living;
 if(a===undefined)return !!v;
 const fields=(o,names)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&
  Object.keys(o).length===names.length&&names.every(k=>Object.hasOwn(o,k));
 const list=xs=>Array.isArray(xs)&&Object.keys(xs).length===xs.length;
 const nat=n=>Number.isSafeInteger(n)&&n>=0;
 const food=id=>typeof id==='string'&&Object.hasOwn(livingFood,id);
 if(!fields(a,Object.keys(livingState({})))||!nat(v.day)||!v.day||
  !['remote','curtain','plate','vase','pumped','cleaned'].every(k=>typeof a[k]==='boolean')||
  !(typeof a.lured==='boolean'||fields(a.lured,['at'])&&Number.isFinite(a.lured.at)&&a.lured.at>=0&&a.lured.at<=1e12)||
  !['none','stored','on'].includes(a.cover)||!['none','stored','on'].includes(a.scratcher)||
  !['none','stored','plate','vase'].includes(a.mat)||!fields(a.robot,['x','y','at'])||
  !Number.isFinite(a.robot.at)||a.robot.at<0||a.robot.at>1e12||
  ![a.robot.x,a.robot.y].every(n=>Number.isFinite(n)&&n>=0&&n<=360)||
  !list(a.machines)||!list(a.opened)||!list(a.tastes)||!fields(a.stock,Object.keys(livingFood))||!Object.values(a.stock).every(nat))return false;
 const installed=new Set();
 for(const m of a.machines){
  if(!fields(m,['id','paid','status','protected'])||typeof m.id!=='string'||!Object.hasOwn(livingMachines,m.id)||
     !nat(m.paid)||m.paid>livingMachines[m.id].cost||m.paid<Math.ceil(livingMachines[m.id].cost/2)||
     typeof m.protected!=='boolean'||!['on','off','stored','boxed'].includes(m.status))return false;
  if(m.status==='on'||m.status==='off'){
   if(installed.has(m.id))return false;
   installed.add(m.id);
  }
 }
 if(a.remote&&!a.machines.some(m=>m.id==='feeder'))return false;
 const days=new Set();
 for(const o of a.opened){
  if(!fields(o,['id','day','count'])||!food(o.id)||!nat(o.day)||!o.day||o.day>v.day||o.day<v.day-1||
   !nat(o.count)||!o.count||days.has(o.id+o.day))return false;
  days.add(o.id+o.day);
 }
 const seen=new Set();
 for(const t of a.tastes){
  if(!fields(t,['cat','id','recent'])||!nat(t.cat)||!t.cat||!food(t.id)||seen.has(t.id+t.cat)||
     !list(t.recent)||!t.recent.length||t.recent.length>3)return false;
  seen.add(t.id+t.cat);
  let prev=0;
  for(const day of t.recent){
   if(!Number.isSafeInteger(day)||Math.abs(day)<=prev||Math.abs(day)>v.day)return false;
   prev=Math.abs(day);
  }
 }
 return true;
}
function livingActive(v,id){
 return !!v.living?.machines.some(m=>m.id===id&&m.status==='on');
}
function livingBonus(v){
 if(!v.living)return 0;
 return Math.min(30,Object.entries(livingMachines).reduce((n,[id,m])=>n+(livingActive(v,id)?m.minutes:0),0));
}
function livingExpiry(v){
 const items=v.living?.opened.filter(o=>o.day<v.day).map(o=>livingFood[o.id].name+' ×'+o.count);
 return items?.length?'今夜片付ける取り置き　'+items.join('、'):'';
}
function livingMorning(v){
 if(!v.living)return;
 const a=v.living;
 a.opened=a.opened.filter(o=>o.day>=v.day-1);
 a.pumped=a.cleaned=a.lured=false;a.robot={...livingDock,at:0};
}
function livingMove(v){
 if(!v.living)return;
 const a=v.living;
 a.plate=a.vase=a.curtain=a.lured=false;a.robot={...livingDock,at:0};
}
function livingTrade(v,id,index){
 const m=v.living?.machines[index];
 if(!m||m.id!==id||m.status!=='stored'||m.protected)return 0;
 return Math.floor(m.paid/2);
}
function livingRepairCost(v,id){
 if(id==='sofa')return clawCost(v);
 if(!Object.hasOwn(livingRepairs,id))return 0;
 return (id==='paper'?v.house.paper:v.living?.[id])?livingRepairs[id].cost:0;
}
function livingQuote(v,id,trade=-1){
 if(Object.hasOwn(livingMachines,id)){
  const m=livingMachines[id],discount=livingTrade(v,id,trade);
  if(trade!==-1&&!discount)return null;
  return {name:m.name,cost:m.cost-discount,discount};
 }
 if(trade!==-1)return null;
 if(Object.hasOwn(livingFood,id))return livingFood[id];
 if(Object.hasOwn(livingGuards,id)&&(!v.living||v.living[id]==='none'))return livingGuards[id];
 if(id==='remote'&&!v.living?.remote&&v.living?.machines.some(m=>m.id==='feeder'&&m.status!=='boxed'))return livingRemote;
 const cost=livingRepairCost(v,id);
 return cost?{name:livingRepairs[id].name,cost}:null;
}
function livingMachine(v,index,command){
 const a=v.living,m=a?.machines[index];
 if(!m)return false;
 if(command==='protect')m.protected=!m.protected;
 else if(command==='on'){
  if(m.status==='on')return false;
  for(const other of a.machines)if(other.id===m.id&&['off','on'].includes(other.status))other.status='stored';
  m.status='on';
 }else if(command==='off'&&m.status==='on')m.status='off';
 else if(command==='store'&&m.status!=='stored')m.status='stored';
 else return false;
 return true;
}
function livingReceive(v,id){
 if(!Object.hasOwn(livingFood,id)||(v.living?.stock[id]??0)>=Number.MAX_SAFE_INTEGER)return false;
 livingState(v).stock[id]++;return true;
}
function livingBuy(v,id,trade=-1,place='on',source=null){
 const q=livingQuote(v,id,trade);
 if(!q||Object.hasOwn(livingFood,id)&&v.living?.stock[id]===Number.MAX_SAFE_INTEGER||
    Object.hasOwn(livingMachines,id)&&!['on','boxed'].includes(place)||
    id==='mat'&&!['plate','vase'].includes(place)||!payPurchase(v,q.cost,q.name,source,Object.hasOwn(livingRepairs,id)?'repair':'buy'))return false;
 if(Object.hasOwn(livingFood,id))return livingReceive(v,id);
 const a=livingState(v);
 if(Object.hasOwn(livingMachines,id)){
  if(trade!==-1)a.machines.splice(trade,1);
  a.machines.push({id,paid:q.cost,status:'boxed',protected:false});
  if(place==='on')livingMachine(v,a.machines.length-1,'on');
 }else if(Object.hasOwn(livingGuards,id))a[id]=id==='mat'?place:'on';
 else if(id==='remote')a.remote=true;
 else if(id==='sofa'){
  Object.assign(v.house,{tears:0,scuffs:false,sofaThreads:false,unseen:false});
  note(v,diaryLines.room.mend);
 }else{
  if(id==='paper')delete v.house.paper;else a[id]=false;
  note(v,q.name+'を頼んだ。');
 }
 return true;
}
function livingInstall(v,id,place){
 if(!Object.hasOwn(livingGuards,id)||!v.living||v.living[id]==='none'||place===v.living[id]||
   !(id==='mat'?['plate','vase','stored']:['on','stored']).includes(place))return false;
 v.living[id]=place;return true;
}
function livingMend(v,id){
 if(!livingRepairCost(v,id))return false;
 if(id==='curtain'){v.living.curtain=false;note(v,'カーテンのほつれを繕った。')}
 else if(id==='paper'){delete v.house.paper;note(v,diaryLines.room.patch)}
 else return false;
 return true;
}
const livingTears=(v,newTears)=>v.living?.cover==='on'?Math.ceil(newTears/2):newTears;
function livingGrip(v,id,random=Math.random){
 if(!['plate','vase'].includes(id)||v.living?.mat!==id||random()>=.5)return false;
 note(v,'滑り止めの上で'+(id==='plate'?'飾り皿':'花瓶')+'が少し揺れて、止まった。');
 return true;
}
function livingBreak(v,id){
 if(!['curtain','plate','vase'].includes(id))return;
 livingState(v)[id]=true;
}
function livingLureReady(v){
 if(v.living?.scratcher!=='on'||v.living.lured||!canVisit(v))return false;
 const {phase,time}=v.life;
 return time>0&&(phase==='shoji-poke'&&time<teaseAt(v)||phase==='curtain-climb'&&time<1.8);
}
function livingLure(v,random=Math.random){
 if(!livingLureReady(v))return false;
 const moved=random()<(v.nature==='playful'?.8:v.nature==='sensitive'?.45:.6);
 // A refusal blocks a repeated invitation for this gesture. On acceptance
 // keep the walk in the save so loading it never rolls a second response.
 v.living.lured=moved?{at:v.catTime}:true;
 if(moved){
  if(v.life.phase==='curtain-climb')v.cat.y=121;
  stopActivity(v);v.target=null;
  note(v,'爪とぎ器に移って、前足をぐっと伸ばした。');
 }else note(v,'爪とぎ器を見て、すぐに向き直った。');
 return true;
}

// A negative game day means 'only smelled it'. Once tasted that day it stays
// positive, even when a later offer of the same flavour was declined.
const livingTaste=(v,id)=>v.living?.tastes.find(t=>t.id===id&&t.cat===residentId(v));
const livingFavourite=(v,id)=>(livingTaste(v,id)?.recent.filter(n=>n>0).length??0)>=2;
function livingTasteDay(v,id,ate){
 let entry=livingTaste(v,id);
 if(!entry){
  entry={cat:residentId(v),id,recent:[]};
  livingState(v).tastes.push(entry);
 }
 const days=entry.recent;
 if(Math.abs(days.at(-1))!==v.day)days.push(ate?v.day:-v.day);
 else if(ate)days[days.length-1]=v.day;
 if(days.length>3)days.shift();
}
function livingFoodBlock(v,id,remote=false){
 const work=remote&&workInfo(v);
 const office=work&&work.place==='出社'&&['shift','reply'].includes(work.phase);
 if(!office&&(!canVisit(v)||v.target||traySequence(v)))return '部屋でひと息ついてから出そう。';
 if(remote&&(!v.living?.remote||!livingActive(v,'feeder')||id!=='feast'))return '遠隔機能付きの給餌器を動かそう。';
 if(id==='feast'&&v.diary.jobs.includes(v.day+'snack'))return '今日のおやつは食べました。';
 if(v.meal!=='empty'&&!v.house.pace?.asking)return '今はお腹がいっぱい。お腹がすいたら出そう。';
 return '';
}
function livingDiscard(v,id,day){
 const a=v.living,index=a?.opened.findIndex(o=>o.id===id&&o.day===day)??-1;
 if(index===-1)return false;
 if(--a.opened[index].count===0)a.opened.splice(index,1);
 return true;
}
function livingOffer(v,id,day=0,remote=false,random=Math.random){
 const a=v.living;
 if(!a||!Object.hasOwn(livingFood,id)||livingFoodBlock(v,id,remote))return false;
 if(day){
  if(day<v.day-1||!livingDiscard(v,id,day))return false;
 }else{
  if(!a.stock[id])return false;
  a.stock[id]--;
 }
 const favourite=livingFavourite(v,id);
 const chance=(v.hearty?.84:v.nature==='sensitive'?.46:.65)+(favourite?.1:0);
 const ate=random()<chance;
 livingTasteDay(v,id,ate);
 const food=livingFood[id].name;
 if(!ate){
  note(v,food+'をひと嗅ぎ。いつもの器を見ている。');
  if(day)return 'finished';
  // Keep the untouched portion safe across a close before the player chooses.
  const saved=a.opened.find(o=>o.id===id&&o.day===v.day);
  if(saved)saved.count++;
  else a.opened.push({id,day:v.day,count:1});
  return 'keep';
 }
 if(id==='feast'){
  note(v,remote?'給餌器から出た記念日のごちそうを、ひと口。':'記念日のごちそうに、舌がぺろり。');
  complete(v,'snack');
 }else{
  // One mouthful consumes the can. Keep the usual approach / call / pause
  // and completion logic for the rest of the meal, including the first days.
  note(v,food+'をひと口。もう一度、器に顔を寄せた。');
  const first=v.meal==='empty';
  anotherMeal(v);v.remaining=12;
  if(first)complete(v,'food');
 }
 return 'ate';
}

// Called from the safe idle window of tickPace. Never run a chore on resume
// for elapsed real time. The ordinary water bowl and litter tray stay usable.
function livingHousework(v,p){
 const a=v.living,h=v.house;
 if(!a||v.chore||v.life.phase!=='rest')return false;
 if(a.lured?.at!==undefined&&a.scratcher==='on'&&v.life.time<3){
  const goal={x:104,y:134},dt=clamp(v.catTime-a.lured.at,0,.08);
  a.lured.at=v.catTime;v.life.right=v.cat.x<goal.x;
  walk(v.cat,goal,130,dt);
  if(dist(v.cat,goal)>1)return true;
  v.life.right=false;
 }
 a.lured=false;
 if(livingActive(v,'water')&&!a.pumped&&dist(v.cat,{x:128,y:138})<48){
  a.pumped=true;
  note(v,v.nature==='sensitive'?'給水器の音に耳を伏せ、いつもの水皿へ。':'給水器の流れる水に前足をちょん。');
 }
 if(livingActive(v,'tray')){
  // Remove clumps without claiming a hand-raking stamp or a day of work.
  // A player who already started raking keeps their exact progress.
  if(!h.tray&&h.bits===undefined&&v.meal==='done'){h.bits=0;h.raked=0}
  if(!a.cleaned&&h.tray&&h.scatter!==undefined){
   a.cleaned=true;
   note(v,'猫が離れたあと、全自動トイレが砂をならした。');
  }
 }
 if(livingActive(v,'robot')){
  const bot=a.robot;
  if(h.sand.length||dist(bot,livingDock)>0){
   const next=h.sand.reduce((near,q)=>!near||dist(q,bot)<dist(near,bot)?q:near,null);
   const dt=clamp(v.catTime-bot.at,0,.08);bot.at=v.catTime;
   walk(bot,next||livingDock,69,dt);
   if(next&&dist(bot,next)<=13){
    h.sand.splice(h.sand.indexOf(next),1);
    if(!h.sand.length)note(v,'ロボット掃除機が床の猫砂を吸い取った。');
   }
  }
 }
 if(!livingActive(v,'feeder')||h.extraFood||v.clock<p.next)return false;
 anotherMeal(v);
 note(v,'給餌器から、いつものごはんが出てきた。');
 return true;
}
