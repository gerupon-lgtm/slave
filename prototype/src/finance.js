// The legacy wallet remains the everyday balance, including a real zero.
// Never turn a decimal outside the exact Number range into a rounded Number.
const maxCoinNumber=BigInt(Number.MAX_SAFE_INTEGER);
function coinValue(n){
 const exact=BigInt(n);
 if(exact<0n)throw RangeError('残高不足');
 return exact<=maxCoinNumber?Number(exact):exact.toString();
}
function isCoins(n){
 return Number.isSafeInteger(n)?n>=0:
  typeof n==='string'&&/^[1-9][0-9]{15,}$/.test(n)&&BigInt(n)>maxCoinNumber;
}
function coinDifference(a,b){
 const d=BigInt(a)-BigInt(b);
 return d>=0n?coinValue(d):'-'+String(-d);
}
const ledgerKinds={social:'ビュー報酬',offer:'案件の謝礼',dividend:'分配金',invest:'投信購入',sell:'投信売却',reserve:'転居費の確保',salary:'給与',extra:'手当',bonus:'賞与',rent:'家賃',buy:'買い物',move:'転居費',repair:'修繕費',put:'預け入れ',take:'引き出し'};
const wages=['salary','extra','bonus'];
const payTypes=[...wages,'social','offer','dividend'];
const investments=['invest','sell','dividend'];
const pocketNames=['put','take','reserve'];
const billTypes=['rent','buy','move','repair'];
const ledgerInfo=v=>v.finance??{last:0,next:1,pockets:[],rules:[],rows:[],months:[]};
function editLedger(v){return v.finance??=ledgerInfo(v)}
function coinsOnHand(v){
 return coinValue(ledgerInfo(v).pockets.reduce((n,p)=>n+BigInt(p.coins),BigInt(wallet(v).coins)+BigInt(moveReserve(v))));
}
function unreserved(v){return coinValue(BigInt(wallet(v).coins)>BigInt(dwelling(v).rent)?BigInt(wallet(v).coins)-BigInt(dwelling(v).rent):0n)}
function financeDate(ms=Date.now()){
 let tz;
 try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone}catch{}
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:tz||'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(ms);
 const part=k=>parts.find(p=>p.type===k).value;
 return [part('year'),part('month'),part('day')].join('-');
}
function ledgerEntry(v,kind,amount,label,id=0,date=v.gameStart?gameDate(v):financeDate()){
 if(!amount)return;
 const f=editLedger(v);
 const day=v.gameStart&&v.day>1&&date===gameDate(v,v.day-1)?v.day-1:v.day;
 f.rows.push([++f.last,day,date,kind,amount,label,id]);
}
function ledgerAggregate(groups,row){
 const [,,date,kind,amount,label,id]=row;
 const month=date.slice(0,7);
 let total=groups.find(r=>r[0]===month&&r[1]===kind&&r[2]===id);
 if(!total){total=[month,kind,id,0,0,id?label:ledgerKinds[kind]];groups.push(total)}
 total[3]=coinValue(BigInt(total[3])+BigInt(amount));
 total[4]++;
}
function ledgerMonths(v){
 const f=ledgerInfo(v),out=f.months.map(x=>x.slice());
 for(const r of f.rows)ledgerAggregate(out,r);
 return out.sort((a,b)=>b[0].localeCompare(a[0]));
}
function archiveLedger(v,today){
 const f=editLedger(v);
 const cutoff=new Date(Date.parse(today+'T00:00:00Z')-89*86400000).toISOString().slice(0,10);
 f.rows=f.rows.filter(r=>{
  if(r[1]>v.day-365||r[2]>=cutoff)return true;
  ledgerAggregate(f.months,r);
  return false;
 });
}
function payCoins(v,cost,label,kind='buy',date){
 if(!isCoins(cost)||!(billTypes.includes(kind)||kind==='invest')||BigInt(wallet(v).coins)<BigInt(cost))return false;
 if(cost){
  v.budget={...wallet(v),coins:coinDifference(wallet(v).coins,cost)};
  ledgerEntry(v,kind,cost,label,0,date);
  if(v.finance.unused)v.finance.unused=availableSocial(v);
 }
 return true;
}
function pocketLabel(str){return typeof str==='string'&&str.trim()===str&&str.length>0&&Array.from(str).length<=20&&!/[\x00-\x1f\x7f]/.test(str)}
function stopAtGoal(f,p){
 if(p.goal&&BigInt(p.coins)>=BigInt(p.goal))for(const r of f.rules)if(r.id===p.id&&r.stop)r.active=false;
}
function savePocket(v,id,name,goal){
 if(!pocketLabel(name)||!isCoins(goal))return false;
 const f=editLedger(v);
 let p=f.pockets.find(t=>t.id===id);
 if(!p){
  if(id||f.pockets.length>=3)return false;
  p={id:f.next++,coins:0};f.pockets.push(p);
 }
 Object.assign(p,{name,goal});stopAtGoal(f,p);return true;
}
function transferCoins(v,id,amount,put,date){
 const p=ledgerInfo(v).pockets.find(t=>t.id===id),b=wallet(v);
 if(!p||!amount||!isCoins(amount)||BigInt(put?b.coins:p.coins)<BigInt(amount))return false;
 const change=BigInt(amount)*(put?1n:-1n);
 p.coins=coinValue(BigInt(p.coins)+change);
 v.budget={...b,coins:coinValue(BigInt(b.coins)-change)};
 ledgerEntry(v,put?'put':'take',amount,p.name,id,date);
 stopAtGoal(v.finance,p);
 return true;
}
function closePocket(v,id){
 const f=ledgerInfo(v),p=f.pockets.find(t=>t.id===id);
 if(!p)return false;
 if(p.coins&&!transferCoins(v,id,p.coins,false))return false;
 f.rules=f.rules.filter(x=>x.id!==id);
 f.pockets.splice(f.pockets.indexOf(p),1);
 return true;
}
function validRule(f,r){
 return !!r&&payTypes.includes(r.source)&&f.pockets.some(p=>p.id===r.id)&&
  typeof r.percent==='boolean'&&Number.isSafeInteger(r.value)&&r.value>0&&(!r.percent||r.value<=100)&&
  typeof r.active==='boolean'&&typeof r.stop==='boolean';
}
function configureRule(v,rule){
 const f=ledgerInfo(v);
 if(!validRule(f,rule))return false;
 const i=f.rules.findIndex(r=>r.source===rule.source&&r.id===rule.id);
 f.rules[i<0?f.rules.length:i]={...rule};
 stopAtGoal(f,f.pockets.find(x=>x.id===rule.id));
 return true;
}
function allocatePay(v,amounts,date){
 const f=ledgerInfo(v),left={...amounts};
 let allocated=0n;
 for(const r of f.rules){
  const original=amounts[r.source];
  if(!r.active||!original)continue;
  const p=f.pockets.find(x=>x.id===r.id);
  const requested=r.percent?BigInt(original)*BigInt(r.value)/100n:BigInt(r.value);
  let n=[requested,BigInt(left[r.source]),BigInt(unreserved(v))].reduce((a,b)=>a<b?a:b);
  if(r.stop&&p.goal){
   const space=BigInt(p.goal)-BigInt(p.coins);
   if(space<n)n=space;
  }
  if(n>0n&&transferCoins(v,p.id,coinValue(n),true,date)){
   left[r.source]=coinValue(BigInt(left[r.source])-n);allocated+=n;
   if(r.source==='social'&&v.gameStart&&f.reports?.at(-1)?.start===date)f.reports.at(-1).saved+=Number(n);
  }
 }
 return coinValue(allocated);
}
function settlePayday(v,info,date=v.gameStart?gameDate(v):financeDate(),socialPay=0){
 const amounts={salary:info.salary,extra:info.extra,bonus:info.bonus};
 const b=wallet(v),rent=dwelling(v).rent-(info.relief||0);
 const pay=amounts.salary+amounts.extra+amounts.bonus;
 if(BigInt(b.coins)+BigInt(pay)<BigInt(rent))return false;
 v.budget={...b,coins:coinValue(BigInt(b.coins)+BigInt(pay)),lastRent:rent};
 for(const [kind,n] of Object.entries(amounts)){
  let label=ledgerKinds[kind];
  if(kind==='salary'&&info.deduction){
   const {late,caught}=info.desk;
   label+='（'+[late?'遅刻'+Math.ceil(late/60)+'分':'',caught?'私用'+Math.ceil(caught/60)+'分':''].filter(Boolean).join('・')+' −'+info.deduction+'）';
  }
  ledgerEntry(v,kind,n,label,0,date);
 }
 payCoins(v,rent,'家賃', 'rent',date);
 if(typeof nyasaMarket==='function')amounts.dividend=nyasaMarket(v,date);
 if(v.gameStart&&v.social?.report?.date===date){
  amounts.social=socialPay;
  const list=editLedger(v).reports??=[];
  list.push({start:date,end:gameDate(v),views:v.social.report.views,coins:socialPay,saved:0});
  if(list.length>30)list.shift();
 }
 allocatePay(v,amounts,date);
 if(typeof nyasaMorning==='function')nyasaMorning(v,date);
 archiveLedger(v,date);
 return true;
}
function validFinance(v){
 if(v.freeBonus!==undefined&&![0,10,20,30].includes(v.freeBonus))return false;
 const f=v.finance;
 if(f===undefined)return true;
 const nat=n=>Number.isSafeInteger(n)&&n>=0,positive=n=>nat(n)&&n>0;
 if(!f||!nat(f.last)||!positive(f.next)||!Array.isArray(f.pockets)||f.pockets.length>3||
    !Array.isArray(f.rules)||f.rules.length>3*payTypes.length||!Array.isArray(f.rows)||!Array.isArray(f.months))return false;
 if(!validIncome(v,f))return false;
 if(!f.pockets.every(p=>p&&positive(p.id)&&p.id<f.next&&pocketLabel(p.name)&&isCoins(p.goal)&&isCoins(p.coins))||
    new Set(f.pockets.map(p=>p.id)).size!==f.pockets.length||!f.rules.every(r=>validRule(f,r))||
    new Set(f.rules.map(r=>r.id+r.source)).size!==f.rules.length)return false;
 const keyOK=(kind,id,amount,label)=>typeof kind==='string'&&Object.hasOwn(ledgerKinds,kind)&&
  (pocketNames.includes(kind)?nat(id)&&id<f.next&&(id>0||kind==='reserve'):id===0)&&isCoins(amount)&&!!amount&&
  typeof label==='string'&&label.length>0&&label.length<=100;
 const month=/^\d{4}-(?:0[1-9]|1[0-2])$/;
 let last=0;
 for(const r of f.rows){
  if(!Array.isArray(r)||r.length!==7)return false;
  const [seq,day,date,kind,amount,label,id]=r;
  if(!positive(seq)||seq<=last||seq>f.last||!positive(day)||day>v.day||typeof date!=='string'||
     !month.test(date.slice(0,7))||!/^.{7}-(?:0[1-9]|[12]\d|3[01])$/.test(date)||!keyOK(kind,id,amount,label))return false;
  last=seq;
 }
 return f.months.every(a=>Array.isArray(a)&&a.length===6&&typeof a[0]==='string'&&month.test(a[0])&&
  keyOK(a[1],a[2],a[3],a[5])&&positive(a[4]));
}

// The earmark is part of the cash balance. Marking a transfer or an
// unspent receipt never creates a second spendable copy of those coins.
function moveReserve(v){return v.finance?.reserve?.amount??0}
function availableSocial(v){
 const n=BigInt(v.finance?.unused??0),liquid=BigInt(coinsOnHand(v))-BigInt(moveReserve(v));
 return coinValue(n<liquid?n:liquid);
}
function reserveMove(v,n,sources){
 if(!Number.isSafeInteger(n)||n<=0||moveReserve(v)+n>100)return false;
 const free=availableSocial(v),social=BigInt(free)>=BigInt(n)?n:Number(free);
 if(!sources){
  if(social!==n)return false;
  sources=[{id:0,amount:n}];
 }
 if(!Array.isArray(sources)||!sources.length||sources.length>4||
   new Set(sources.map(x=>x?.id)).size!==sources.length)return false;
 const b=wallet(v),pockets=ledgerInfo(v).pockets;
 let confirm=0;
 for(const x of sources){
  if(!x||!Number.isSafeInteger(x.amount)||x.amount<=0)return false;
  const p=x.id===0?b:pockets.find(y=>y.id===x.id);
  if(!p||BigInt(p.coins)<BigInt(x.amount))return false;
  confirm+=x.amount;
 }
 if(confirm!==n)return false;
 const f=editLedger(v),r=f.reserve??={amount:0,social:0,sources:[]};
 r.amount+=n;r.social+=social;f.unused=coinDifference(free,social);
 v.budget={...b,offer:0};
 delete v.budget.branch;
 for(const {id,amount} of sources){
  const p=id?pockets.find(x=>x.id===id):v.budget;
  p.coins=coinDifference(p.coins,amount);
  r.sources.push({id,amount});
  ledgerEntry(v,'reserve',amount,p.name||'ふだんの財布',id);
 }
 return true;
}
function payReservedMove(v,n){
 if(!n||moveReserve(v)!==n)return false;
 delete v.finance.reserve;
 ledgerEntry(v,'move',n,'身バレによる転居費');
 return true;
}
function receiveIncome(v,kind,amount,label,date,catId){
 if(!isCoins(amount)||!amount)return false;
 const b=wallet(v),f=editLedger(v);
 v.budget={...b,coins:coinValue(BigInt(b.coins)+BigInt(amount))};
 f.unused=coinValue(BigInt(f.unused??0)+BigInt(amount));
 const month=date.slice(0,7),cats=f.cats??=[];
 const id=catId??0;
 let row=cats.find(x=>x.date===month&&x.id===id);
 if(!row){
  row={date:month,id,name:id?(id===(v.catId??1)?v.name:'猫 '+id):'共演（主役なし）',social:0,offer:0};
  cats.push(row);
 }
 row[kind]=coinValue(BigInt(row[kind])+BigInt(amount));
 ledgerEntry(v,kind,amount,label,0,date);
 return true;
}
function creditOffer(v,amount,label,date=v.gameStart?gameDate(v):financeDate(),catId){
 if(!receiveIncome(v,'offer',amount,label,date,catId))return false;
 allocatePay(v,{offer:amount},date);
 return true;
}
function creditSocial(v,amount,label,date,catId){
 return receiveIncome(v,'social',amount,label,date,catId);
}
function monthlyIncome(v,month,rows=ledgerMonths(v)){
 const salary=rows.filter(r=>r[0]===month&&wages.includes(r[1])).reduce((n,r)=>n+BigInt(r[3]),0n);
 const days=rows.find(r=>r[0]===month&&r[1]==='salary')?.[4]??0;
 const cats=(v.finance?.cats||[]).filter(x=>x.date===month).map(x=>{
  const total=BigInt(x.social)+BigInt(x.offer);
  return {...x,total:coinValue(total),ahead:!!x.id&&salary>0n&&total>salary,difference:coinDifference(total,salary)};
 });
 return {salary:coinValue(salary),days,cats};
}
function settleMonths(v,date){
 const f=v.finance,month=date.slice(0,7);
 if(!f?.cats?.length||f.compared>=month)return false;
 const rows=ledgerMonths(v);
 for(const m of [...new Set(f.cats.map(x=>x.date))].sort()){
  if(m>=month||m<f.compared)continue;
  for(const x of monthlyIncome(v,m,rows).cats){
   if(!x.ahead||f.first?.some(a=>a.id===x.id))continue;
   (f.first??=[]).push({id:x.id,date:m});
   note(v,'月収　'+m+'、'+x.name+'が初めて下僕の月収を超えた！');
  }
 }
 f.compared=month;
 return true;
}
function finishSocial(v,report,date){
 const f=editLedger(v),list=f.reports??=[];
 if(list.at(-1)?.end>=date)return;
 const saved=report.coins?allocatePay(v,{social:report.coins},date):0;
 list.push({start:report.date,end:date,coins:report.coins,views:report.views,saved});
 if(list.length>30)list.shift();
 settleMonths(v,date);
 archiveLedger(v,date);
}
function validIncome(v,f){
 const id=n=>Number.isSafeInteger(n)&&n>=0;
 const month=x=>typeof x==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(x);
 const day=x=>typeof x==='string'&&/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(x);
 const r=f.reserve;
 if(r!==undefined&&(!r||!id(r.amount)||!r.amount||r.amount>100||!id(r.social)||r.social>r.amount||
  !Array.isArray(r.sources)||r.sources.length>8||!r.sources.every(x=>x&&id(x.id)&&x.id<f.next&&id(x.amount)&&x.amount>0)||
  r.amount!==r.sources.reduce((n,x)=>n+x.amount,0)))return false;
 if(f.unused!==undefined&&(!isCoins(f.unused)||!isCoins(wallet(v).coins)||
  f.pockets.some(x=>!x||!isCoins(x.coins))||availableSocial(v)!==f.unused))return false;
 if(f.cats!==undefined&&(!Array.isArray(f.cats)||!f.cats.every(x=>x&&month(x.date)&&id(x.id)&&
  typeof x.name==='string'&&x.name.length<=40&&isCoins(x.social)&&isCoins(x.offer))||
  new Set(f.cats.map(x=>x.date+'-'+x.id)).size!==f.cats.length))return false;
 if(f.closings!==undefined&&(!v.gameStart||!Array.isArray(f.closings)||f.closings.length>30||
  !f.closings.every((x,i)=>x&&id(x.day)&&x.day>0&&x.day<v.day&&x.date===gameDate(v,x.day)&&
   isCoins(x.before)&&isCoins(x.after)&&id(x.from)&&id(x.to)&&x.from<=x.to&&x.to<=f.last&&
   (!i||x.day>f.closings[i-1].day&&x.from>=f.closings[i-1].to))))return false;
 if(f.compared!==undefined&&!month(f.compared))return false;
 if(f.first!==undefined&&(!Array.isArray(f.first)||!f.first.every(x=>x&&id(x.id)&&month(x.date))||
  new Set(f.first.map(x=>x.id)).size!==f.first.length))return false;
 return f.reports===undefined||Array.isArray(f.reports)&&f.reports.length<=30&&f.reports.every((x,i)=>
  x&&day(x.start)&&day(x.end)&&x.start<x.end&&(!i||f.reports[i-1].end<x.end)&&id(x.views)&&
  isCoins(x.coins)&&isCoins(x.saved)&&BigInt(x.saved)<=BigInt(x.coins));
}
