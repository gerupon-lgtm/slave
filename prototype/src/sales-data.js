// One assignment belongs to one game day. The week, puzzle seed and any linked
// order are part of the home save, so moving the desk never rerolls a job.
// The assignment decides the music, independently of workplace and job title.
const salesTrack=id=>['sales','call','memo','meet','demo','pitch'].includes(id)?'sales':'proof';
const salesTitles={
 sales:'商談・価格交渉',proof:'間違い探し',call:'クレーム対応',flow:'業務改善',
 route:'納品ルート',order:'ぴったり発注',memo:'電話メモ',ink:'版ずれ直し',
 meet:'日程調整',cost:'仕入れ比べ',load:'荷台パズル',photo:'カタログ撮影',
 inspect:'出荷前の検品',demo:'展示会の実演',pitch:'プレゼン'
};
const managerTitles={sales:'見積もりの承認',proof:'最終校正',call:'部下からの引き継ぎ',
 flow:'営業所の業務改善',meet:'部下の日程調整',pitch:'本社への業績発表'};
const salesGroups=[
 [25,['sales','call','memo']],[25,['proof','ink','inspect']],
 [20,['route','order','cost','load']],[10,['flow','meet']],[20,['photo','demo','pitch']]
];
const salesChains=['proof','inspect','route'];
const salesBakeries=['小麦堂','麦の家','麦日和'];
// Stable cases, shared with makeCall. Never take free-form customer names from saves.
const salesCallers=['青空文具','小麦堂','港町珈琲','みなと企画','若葉教室','駅前書店','はな工房','朝日商会',
 '桃山商店','虹色雑貨','西口薬局','緑川青果','北町百貨店','風見食堂','おひさま堂'];
const printCalls=[1,5,8,11,13];
function salesWeek(random=Math.random,previous=31,firstSlots=0){
 const roll=random(),count=roll<.2?2:roll<.8?3:4;
 const choices=[];
 for(let mask=0;mask<32;mask++){
  if(mask&(mask>>1)&(mask>>2))continue;
  // Slots 3 and 4 precede next Monday. Reject three empty weekdays
  // before choosing a layout, without redrawing the week's job count.
  const quiet=~((mask<<2)|(previous>>3))&127;
  if(quiet&(quiet>>1)&(quiet>>2))continue;
  if(mask.toString(2).split('1').length-1===count)choices.push(mask);
 }
 // The first request uses an existing slot. Keep the same weekly count
 // even in a partial legacy week with no compatible introductory slot.
 const early=firstSlots?choices.filter(mask=>mask&firstSlots):[];
 const pool=early.length?early:choices;
 return pool[Math.floor(random()*pool.length)];
}
function salesInit(v,random=Math.random){
 const w=v.work;
 if(w.sales)return w.sales;
 // Only the initial draw sees this constraint. A booked day off doesn't
 // count as a shift. Never move an assignment after the week was saved.
 let firstSlots=0;
 for(let i=w.slot,left=2-w.service;i<5&&left>0;i++){
  const day=v.day+i-w.slot;
  if(i===w.slot?w.reason:workBooking(w,day)||workRest(workDay(v,day)))continue;
  firstSlots|=1<<i;
  left--;
 }
 return w.sales={week:salesWeek(random,31,firstSlots),manager:false,recent:[],chain:null,job:null,speed:1,warned:false};
}
function nextSales(v){
 const w=v.work,p=w?.sales;
 if(!p)return;
 const reset=workDay(v,v.day+1).slot===0||['return','off'].includes(v.fire?.mode);
 return {...p,job:null,lap:false,special:false,plannedDay:0,week:reset?salesWeek(Math.random,w.slot===6?p.week:31):p.week,manager:reset?false:p.manager,
  warned:w.engaged&&w.service%10===9?false:p.warned};
}
function salesReplan(w,p,manager,random){
 if(p.manager===manager)return;
 // Keep completed slots. A partial week can have fewer than four jobs.
 const past=(1<<w.slot)-1,target=manager?27:salesWeek(random);
 let mask=p.week&past;
 for(let i=w.slot;i<5;i++){
  const next=mask|(1<<i);
  if((target&(1<<i))&&!(next&(next>>1)&(next>>2)))mask=next;
 }
 p.manager=manager;p.week=mask;
}
function salesPick(recent,random,preferred){
 const last=recent.at(-1);
 const groups=salesGroups.map(([weight,kinds])=>({
  weight,same:kinds.includes(last),choices:kinds.filter(id=>!recent.includes(id))
 })).filter(g=>g.choices.length);
 const options=groups.some(g=>!g.same)?groups.filter(g=>!g.same):groups;
 let pick=random()*options.reduce((sum,g)=>sum+g.weight,0);
 const kinds=(options.find(g=>(pick-=g.weight)<0)||options.at(-1)).choices;
 const choice=kinds[Math.floor(random()*kinds.length)];
 // Do not add slots or bypass category and recent-job exclusions.
 return kinds.includes(preferred)?preferred:choice;
}
function salesPlan(v,random=Math.random){
 const w=v.work;
 if(!w?.engaged||!['shift','reply'].includes(w.phase)||!w.desk)return null;
 if(w.sales?.job)return w.sales.job;
 if(workClock(v)>1049)return null;
 if(w.career?.jobs.at(-1)?.day===v.day)return null;
 const p=salesInit(v,random);
 if(p.plannedDay!==v.day){
  p.plannedDay=v.day;
  p.lap=!w.desk.office&&random()<.5;
  p.special=!w.desk.office&&random()<.05;
 }
 salesReplan(w,p,careerManaging(w),random);
 if(!(p.week&(1<<w.slot)))return null;
 // Postpone the next print stage if the same puzzle just came up as a
 // routine assignment. Keep the order, without taking another work slot.
 const follow=!!p.chain&&random()<.2&&!p.recent.includes(salesChains[p.chain.step]);
 // A repeat phone order leaves an ongoing printing job intact. A returning
 // bakery can negotiate a new deal when the previous delivery is complete.
 const repeat=p.reorder&&(salesBakeries.includes(p.reorder)&&!p.chain?'sales':'memo');
 const id=follow?salesChains[p.chain.step]:salesPick(p.recent,random,repeat||(p.inquiry?'call':null));
 const at=(random()<.5?570:810)+15*Math.floor(random()*7);
 const home=!w.desk.office;
 const special=p.special;
 const level=p.practice?.[id]?.level??0;
 const j=p.job={id,at,level,seed:1+Math.floor(random()*2147483646),follow,special,
  cameo:home&&(special||random()<.3),status:'planned',start:0,saved:null};
 if(id===repeat)j.reorder=p.reorder;
 return j;
}
function quietShift(v){
 const w=v.work,p=w?.sales;
 // Delegated and completed requests still count. Don't guess on old saves
 // which never generated a plan for this day.
 return w?.phase==='done'&&p?.plannedDay===v.day&&!p.job&&!(p.week&(1<<w.slot))&&
  w.career?.jobs.at(-1)?.day!==v.day;
}
function salesCall(p,j){
 // A caller cannot have received damaged or misprinted goods before delivery.
 const available=ids=>ids.filter(id=>!p.calls?.includes(id));
 const linked=p.inquiry&&available(p.chain?[5,13]:printCalls);
 const pool=linked?.length?linked:available(salesCallers.map((_,i)=>i));
 j.caseId=pool[j.seed%pool.length];
 if(linked?.length)j.client=p.inquiry;
}
function salesAttention(v){
 const c=careerInfo(v);
 return !v.work.sales.warned&&c.count>=3&&!c.handled;
}
function salesOffer(v){
 const job=v.work?.sales?.job;
 if(job?.status!=='planned')return false;
 if(job.id==='call')salesCall(v.work.sales,job);
 job.status='offered';
 if(salesAttention(v)){v.work.sales.warned=true;job.warning=true}
 return true;
}
function salesBegin(v){
 const w=v.work,j=w?.sales?.job;
 if(!j||j.status!=='offered'||w.desk.watching||workLunch(v))return false;
 // Planned requests from 0.115 start with today's puzzles. Only an already
 // active legacy request must replay the old generation rules after loading.
 j.level??=0;
 j.status='active';j.start=workClock(v);
 return true;
}
function salesResolve(v,result=null){
 const w=v.work,p=w?.sales,j=p?.job;
 if(!j||j.status!==(result?'active':'offered'))return false;
 const points=result?result.score:-1;
 if(!careerRecord(v,j.id,points,!result))return false;
 const outcome=result?.outcome??(!result?'delegate':points===careerPoints[j.id]?'win':points>0?'partial':points===0?'neutral':'loss');
 if(result){
  p.practice??={};
  const level=j.level??0;
  const record=p.practice[j.id]??={level,streak:0,best:[0,0,0]};
  if(outcome==='win'){
   record.level=Math.min(level+1,2);record.streak++;
   const time=result.tenths;
   if(Number.isInteger(time)&&time>0&&time<=600)record.best[level]=Math.min(record.best[level]||time,time);
  }else{
   record.streak=0;
   if(outcome==='loss'||outcome==='timeout')record.level=Math.max(0,level-1);
  }
 }
 if(result){
  const delta=Math.max(0,Math.min(30,Math.ceil(Number(result.minutes)||0)));
  const end=Math.min(j.start+delta,j.start<720?720:1080);
  workTimer(v,Math.max(0,end*60-workSeconds(v)));
  workAdvance(v,end);
  if([0,1,2].includes(result.speed))p.speed=result.speed;
  if(result.cameo&&!w.desk.office&&typeof salesCameo==='function')salesCameo(v);
 }
 // A delegate may complete a routine order. A declined quotation cannot
 // create a delivery. Later stages carry the same quantity and quote.
 if(j.follow&&p.chain){
  if(++p.chain.step===salesChains.length)p.chain=null;
 }else if(j.id==='sales'&&result?.qty>0){
  // Follow up only on the player's actual contract, never on an assumed order.
  const {qty,price}=result;
  if([1000,1500,2000].includes(qty)&&[2,3].includes(price)){
   p.chain={qty,price,step:0,day:v.day,shop:result?.shop??0};
   p.inquiry=salesBakeries[p.chain.shop];
  }
 }
 if(j.id==='call'&&j.caseId!==undefined){
  p.calls=[...(p.calls||[]).slice(-2),j.caseId];
  if(j.client)delete p.inquiry;
  if(outcome==='win'&&points===careerPoints.call)p.reorder=j.client||salesCallers[j.caseId];
 }
 if(j.reorder)delete p.reorder;
 p.recent=[...p.recent.slice(-4),j.id];
 j.status='done';j.saved=null;
 const label={win:'成功',partial:'部分正解',neutral:'見送り',timeout:'時間切れ',loss:'失敗',delegate:'自動対応'}[outcome];
 const client=j.reorder?j.reorder+'から再注文　':j.client?j.client+'のチラシ　':
  j.caseId!==undefined?salesCallers[j.caseId]+'　':'';
 note(v,'営業部　'+client+salesTitles[j.id]+'　'+label+' '+(points>0?'＋':'')+points+'点');
 return true;
}
function validSales(v){
 const w=v.work,p=w.sales,kind=id=>typeof id==='string'&&Object.hasOwn(salesTitles,id);
 const plain=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
 const range=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
 const bool=x=>typeof x==='boolean';
 if(!plain(p)||!range(p.week,0,31)||(p.week&(p.week>>1)&(p.week>>2))||
  p.plannedDay!==undefined&&(!range(p.plannedDay,0,v.day)||!bool(p.lap)||!bool(p.special))||
  !bool(p.manager)||!bool(p.warned)||!range(p.speed,0,2)||!Array.isArray(p.recent)||
  p.recent.length>5||!p.recent.every(kind))return false;
 // This field is absent in pre-0.116 saves, even in the middle of a task.
 if(p.practice!==undefined&&(!plain(p.practice)||!Object.entries(p.practice).every(([id,r])=>
   kind(id)&&plain(r)&&range(r.level,0,2)&&range(r.streak,0,v.day)&&
   Array.isArray(r.best)&&r.best.length===3&&r.best.every(t=>range(t,0,600)))))return false;
 const isCase=n=>range(n,0,salesCallers.length-1);
 const known=name=>salesCallers.includes(name)||salesBakeries.includes(name);
 if(p.calls!==undefined&&(!Array.isArray(p.calls)||p.calls.length>3||!p.calls.every(isCase)||
   new Set(p.calls).size!==p.calls.length))return false;
 if(p.inquiry!==undefined&&!salesBakeries.includes(p.inquiry)||p.reorder!==undefined&&!known(p.reorder))return false;
 const c=p.chain,j=p.job;
 if(c!==null&&(!plain(c)||!range(c.shop??0,0,2)||!range(c.step,0,2)||!range(c.day,1,v.day)||
   ![1000,1500,2000].includes(c.qty)||![2,3].includes(c.price)))return false;
 if(j===null)return true;
 if(!plain(j)||!kind(j.id)||!range(j.level??0,0,2)||!(p.week&(1<<w.slot))||!w.engaged||!w.desk||
  !range(j.at,540,1049)||!range(j.seed,1,2147483647)||
  ![j.special,j.cameo,j.follow,j.warning??false].every(bool)||
  !['planned','offered','active','done'].includes(j.status)||!range(j.start,0,1079))return false;
 if(j.caseId!==undefined&&(j.id!=='call'||!isCase(j.caseId)))return false;
 if(j.client!==undefined&&(!salesBakeries.includes(j.client)||!printCalls.includes(j.caseId)))return false;
 if(j.reorder!==undefined&&!(j.id==='memo'&&known(j.reorder)||j.id==='sales'&&salesBakeries.includes(j.reorder)))return false;
 if(j.status==='done')return j.saved===null&&w.career?.jobs?.at(-1)?.day===v.day;
 if(j.caseId!==undefined&&p.calls?.includes(j.caseId)||j.client!==undefined&&j.client!==p.inquiry||
   j.reorder!==undefined&&j.reorder!==p.reorder)return false;
 if(j.follow&&(!c||salesChains[c.step]!==j.id))return false;
 if(j.status==='active'&&(!['shift','reply'].includes(w.phase)||j.start<540||w.desk.watching))return false;
 if(j.saved===null)return true;
 const b=j.saved;
 return j.status==='active'&&plain(b)&&b.v===1&&b.id===j.id&&range(b.speed,0,2)&&
  (b.played===undefined||Number.isFinite(b.played)&&b.played>=0&&b.played<=121+6*studyLevel(v,0))&&bool(b.visited)&&(b.visitMs===null||Number.isFinite(b.visitMs)&&b.visitMs>=0)&&
  Number.isFinite(b.elapsed)&&b.elapsed>=0&&b.elapsed<=60&&Array.isArray(b.actions)&&b.actions.length<=800&&
  b.actions.every(a=>Array.isArray(a)&&Number.isFinite(a[0])&&a[0]>=0&&a[0]<=b.elapsed&&typeof a[1]==='string'&&a[1].length<=96)&&
  JSON.stringify(b).length<=40960;
}

// Awards belong to the settled history. Only the two desk choices need saving.
function careerCollection(v){
 const count={mug:0,pen:0,shield:0},history=v.work?.career?.history||[];
 let best=0;
 for(const [i,h] of history.entries()){
  const award=careerHonors(history,i,best);
  if(award)for(const gift of award.gifts)count[gift]++;
  best=Math.max(best,h.score);
 }
 return count;
}
function careerDisplay(v,place){
 return v.awardDesks?.[place]||null;
}
function validAwardDesks(v){
 const desks=v.awardDesks;
 if(!desks||typeof desks!=='object'||Array.isArray(desks))return false;
 const left=careerCollection(v);
 for(const [place,gift] of Object.entries(desks)){
  if(!['home','office'].includes(place)||typeof gift!=='string'||!Object.hasOwn(left,gift)||--left[gift]<0)return false;
 }
 return true;
}
function careerPlace(v,place,gift){
 if(!['home','office'].includes(place)||!Object.hasOwn(careerSouvenirs,gift))return false;
 const count=careerCollection(v)[gift];
 if(!count)return false;
 const desks=v.awardDesks??={},other=place==='home'?'office':'home';
 if(desks[place]===gift)delete desks[place];
 else{
  if(count===1&&desks[other]===gift)delete desks[other];
  desks[place]=gift;
 }
 if(!Object.keys(desks).length)delete v.awardDesks;
 return true;
}
