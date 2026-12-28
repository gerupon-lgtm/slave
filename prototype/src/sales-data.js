// One assignment belongs to one game day. The week, puzzle seed and any linked
// order are part of the home save, so moving the desk never rerolls a job.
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
function salesWeek(random=Math.random){
 const roll=random(),count=roll<.2?2:roll<.8?3:4;
 const choices=[];
 for(let mask=0;mask<32;mask++){
  if(mask&(mask>>1)&(mask>>2))continue;
  if(mask.toString(2).split('1').length-1===count)choices.push(mask);
 }
 return choices[Math.floor(random()*choices.length)];
}
function salesInit(v,random=Math.random){
 const w=v.work;
 return w.sales??={week:salesWeek(random),manager:false,recent:[],chain:null,job:null,speed:1,warned:false};
}
function nextSales(v){
 const w=v.work,p=w?.sales;
 if(!p)return;
 const reset=w.slot===6||['return','off'].includes(v.fire?.mode);
 return {...p,job:null,lap:false,special:false,plannedDay:0,week:reset?salesWeek():p.week,manager:reset?false:p.manager,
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
function salesPick(recent,random){
 const last=recent.at(-1);
 const groups=salesGroups.map(([weight,kinds])=>({
  weight,same:kinds.includes(last),choices:kinds.filter(id=>!recent.includes(id))
 })).filter(g=>g.choices.length);
 const options=groups.some(g=>!g.same)?groups.filter(g=>!g.same):groups;
 let pick=random()*options.reduce((sum,g)=>sum+g.weight,0);
 const kinds=(options.find(g=>(pick-=g.weight)<0)||options.at(-1)).choices;
 return kinds[Math.floor(random()*kinds.length)];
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
 const follow=!!p.chain&&random()<.2;
 const id=follow?salesChains[p.chain.step]:salesPick(p.recent,random);
 const at=(random()<.5?570:810)+15*Math.floor(random()*7);
 const home=!w.desk.office;
 const special=p.special;
 return p.job={id,at,seed:1+Math.floor(random()*2147483646),follow,special,
  cameo:home&&(special||random()<.3),status:'planned',start:0,saved:null};
}
function salesAttention(v){
 const c=careerInfo(v);
 return !v.work.sales.warned&&c.count>=3&&!c.handled;
}
function salesOffer(v){
 const job=v.work?.sales?.job;
 if(job?.status!=='planned')return false;
 job.status='offered';
 if(salesAttention(v)){v.work.sales.warned=true;job.warning=true}
 return true;
}
function salesBegin(v){
 const w=v.work,j=w?.sales?.job;
 if(!j||j.status!=='offered'||w.desk.watching||workLunch(v))return false;
 j.status='active';j.start=workClock(v);
 return true;
}
function salesResolve(v,result=null){
 const w=v.work,p=w?.sales,j=p?.job;
 if(!j||j.status!==(result?'active':'offered'))return false;
 if(!careerRecord(v,j.id,result?result.score:0,!result))return false;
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
 }else if(j.id==='sales'&&(!result||result.qty>0)){
  const qty=result?.qty||2000,price=result?.price||2;
  if([1000,1500,2000].includes(qty)&&[2,3].includes(price)){
   p.chain={qty,price,step:0,day:v.day};
  }
 }
 p.recent=[...p.recent.slice(-4),j.id];
 j.status='done';j.saved=null;
 const points=result?.score;
 note(v,'営業部　'+salesTitles[j.id]+'　'+(result?(points>0?'成功 ＋'+points:points<0?'失敗 '+points:'中立 ０')+'点':'下僕が対応'));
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
 const c=p.chain,j=p.job;
 if(c!==null&&(!plain(c)||!range(c.step,0,2)||!range(c.day,1,v.day)||
   ![1000,1500,2000].includes(c.qty)||![2,3].includes(c.price)))return false;
 if(j===null)return true;
 if(!plain(j)||!kind(j.id)||!(p.week&(1<<w.slot))||!w.engaged||!w.desk||
  !range(j.at,540,1049)||!range(j.seed,1,2147483647)||
  ![j.special,j.cameo,j.follow,j.warning??false].every(bool)||
  !['planned','offered','active','done'].includes(j.status)||!range(j.start,0,1079))return false;
 if(j.status==='done')return j.saved===null&&w.career?.jobs?.at(-1)?.day===v.day;
 if(j.follow&&(!c||salesChains[c.step]!==j.id))return false;
 if(j.status==='active'&&(!['shift','reply'].includes(w.phase)||j.start<540||w.desk.watching))return false;
 if(j.saved===null)return true;
 const b=j.saved;
 return j.status==='active'&&plain(b)&&b.v===1&&b.id===j.id&&range(b.speed,0,2)&&
  bool(b.visited)&&(b.visitMs===null||Number.isFinite(b.visitMs)&&b.visitMs>=0)&&
  Number.isFinite(b.elapsed)&&b.elapsed>=0&&b.elapsed<=60&&Array.isArray(b.actions)&&b.actions.length<=800&&
  b.actions.every(a=>Array.isArray(a)&&Number.isFinite(a[0])&&a[0]>=0&&a[0]<=b.elapsed&&typeof a[1]==='string'&&a[1].length<=96)&&
  JSON.stringify(b).length<=40960;
}
