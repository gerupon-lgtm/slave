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
const ledgerKinds={salary:'給与',extra:'手当',bonus:'賞与',rent:'家賃',buy:'買い物',move:'転居費',repair:'修繕費',put:'預け入れ',take:'引き出し'};
const payTypes=['salary','extra','bonus'];
const pocketNames=['put','take'];
const billTypes=['rent','buy','move','repair'];
const ledgerInfo=v=>v.finance??{last:0,next:1,pockets:[],rules:[],rows:[],months:[]};
function editLedger(v){return v.finance??=ledgerInfo(v)}
function coinsOnHand(v){
 return coinValue(ledgerInfo(v).pockets.reduce((n,p)=>n+BigInt(p.coins),BigInt(wallet(v).coins)));
}
function unreserved(v){return coinValue(BigInt(wallet(v).coins)>BigInt(dwelling(v).rent)?BigInt(wallet(v).coins)-BigInt(dwelling(v).rent):0n)}
function financeDate(ms=Date.now()){
 let tz;
 try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone}catch{}
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:tz||'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(ms);
 const part=k=>parts.find(p=>p.type===k).value;
 return [part('year'),part('month'),part('day')].join('-');
}
function ledgerEntry(v,kind,amount,label,id=0,date=financeDate()){
 if(!amount)return;
 const f=editLedger(v);
 f.rows.push([++f.last,v.day,date,kind,amount,label,id]);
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
 if(!isCoins(cost)||!billTypes.includes(kind)||BigInt(wallet(v).coins)<BigInt(cost))return false;
 if(cost){
  v.budget={...wallet(v),coins:coinDifference(wallet(v).coins,cost)};
  ledgerEntry(v,kind,cost,label,0,date);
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
 for(const r of f.rules){
  const original=amounts[r.source];
  if(!r.active||!original)continue;
  const p=f.pockets.find(x=>x.id===r.id);
  const requested=r.percent?Math.floor(original*r.value/100):r.value;
  let n=Math.min(requested,left[r.source],Number(unreserved(v)));
  if(r.stop&&p.goal)n=Math.min(n,Math.max(0,Number(BigInt(p.goal)-BigInt(p.coins))));
  if(n&&transferCoins(v,p.id,n,true,date))left[r.source]-=n;
 }
}
function settlePayday(v,info,date=financeDate()){
 const amounts={salary:info.salary,extra:info.extra,bonus:info.bonus};
 const b=wallet(v),rent=dwelling(v).rent;
 const pay=amounts.salary+amounts.extra+amounts.bonus;
 if(BigInt(b.coins)+BigInt(pay)<BigInt(rent))return false;
 v.budget={...b,coins:coinValue(BigInt(b.coins)+BigInt(pay)),lastRent:rent};
 for(const [kind,n] of Object.entries(amounts))ledgerEntry(v,kind,n,ledgerKinds[kind],0,date);
 payCoins(v,rent,'家賃', 'rent',date);
 allocatePay(v,amounts,date);
 archiveLedger(v,date);
 return true;
}
function validFinance(v){
 if(v.freeBonus!==undefined&&![0,10,20,30].includes(v.freeBonus))return false;
 const f=v.finance;
 if(f===undefined)return true;
 const nat=n=>Number.isSafeInteger(n)&&n>=0,positive=n=>nat(n)&&n>0;
 if(!f||!nat(f.last)||!positive(f.next)||!Array.isArray(f.pockets)||f.pockets.length>3||
    !Array.isArray(f.rules)||f.rules.length>9||!Array.isArray(f.rows)||!Array.isArray(f.months))return false;
 if(!f.pockets.every(p=>p&&positive(p.id)&&p.id<f.next&&pocketLabel(p.name)&&isCoins(p.goal)&&isCoins(p.coins))||
    new Set(f.pockets.map(p=>p.id)).size!==f.pockets.length||!f.rules.every(r=>validRule(f,r))||
    new Set(f.rules.map(r=>r.id+r.source)).size!==f.rules.length)return false;
 const keyOK=(kind,id,amount,label)=>typeof kind==='string'&&Object.hasOwn(ledgerKinds,kind)&&
  (pocketNames.includes(kind)?positive(id)&&id<f.next:id===0)&&isCoins(amount)&&!!amount&&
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
