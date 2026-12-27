// Fictional local market. Store 6-decimal prices and 8-decimal units as
// integer strings. All cash and position arithmetic below is exact (14 places).
const nyScale=10n**14n,nyUnit=10n**8n;
const nyFunds=[
 {name:'のんびり肉球バランス',short:'肉球',about:'猫の国の債券と世界の株式。動きは穏やかでも、金利の上昇には弱い。',cap:1,week:[102,99,95],rates:[.010,.20,.05,-.07,3,5]},
 {name:'全世界猫式インデックス',short:'全世界猫式',about:'世界各地の企業に幅広く投資。１社の不調には強くても、世界同時安には弱い。',cap:0,week:[105,97,85],rates:[.030,.50,.15,-.20,10,15]},
 {name:'ニャスダック100',short:'ニャスダック100',about:'給餌器やカメラを作る成長企業100社。新製品の期待と失望で大きく動く。',cap:0,week:[110,94,70],rates:[.055,1.10,.28,-.36,20,30]},
 {name:'猫缶・ペット用品ファンド',short:'猫缶',about:'フードや猫砂、段ボールの会社。ヒット商品も原料高も業界全体に響く。',cap:2,week:[108,92,75],rates:[.050,1.50,.22,-.32,15,30]},
 {name:'またたび新興国ファンド',short:'またたび',about:'またたびの産地の農園や加工、輸送。輸出で伸びても、不作や通貨安で大きく下がることも。',cap:0,week:[115,88,60],rates:[.070,2.20,.35,-.50,25,40]}
];
const nyBrokers=['あとで','楽猫証券','野良ねこ証券','猫井証券'];
const nySouvenirs=['','楽猫印の段ボール','野良ねこの座布団','肉球貯金箱'];
const nyRecommendations=['','今週の経済記事','初心者向けガイド','積立の見通し'];
// Broker and souvenir are one permanent choice; no second balance or award.
function nyChooseBroker(v,id){
 if(!Number.isInteger(id)||id<1||id>=nyBrokers.length||v.nyasa.broker&&v.nyasa.broker!==id)return false;
 v.nyasa.broker=id;
 return true;
}
const nyMarkLabels=['初めての積立','積立100日','投資資産500','運用益が月給を超えた','１年分の家賃を超えた','FIREが視野に'];
function nyFund(){
 return {price:'10000000',base:'10000000',units:'0',cost:'0',carry:'0',realized:'0',income:'0',change:0,reinvest:false};
}
function nyFresh(day){
 return {start:day,day,settled:day,seed:Math.floor(Math.random()*4294967296),
  climate:0,left:0,cool:0,broker:0,welcome:false,ordered:false,
  funds:nyFunds.map(nyFund),dust:'0',paid:'0',received:'0',anchor:0,plans:[],
  active:0,count:0,total:'0',news:[],days:[],opening:['0','0','0',0],trades:[],marks:[]};
}
const nyMonday=date=>{
 const t=new Date(date+'T00:00:00Z');
 t.setUTCDate(t.getUTCDate()-(t.getUTCDay()+6)%7);
 return t.toISOString().slice(0,10);
};
function nyasaCalendar(v,date){
 if(typeof date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(date)||date<'0001-01-01'||
   !Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)return false;
 const a=v.nyasa??=nyFresh(v.day),week=nyMonday(date);
 if(a.news.length&&week<=a.news[0].week)return false;
 // No missing issues after an absence, no new draw on reading or changing desks.
 const issue=Math.floor(Date.parse(week)/604800000);
 const story=((issue%10)+10)%10,mentions=[];
 // Snapshot just the references that were public at issue time. Never add
 // a later post to an old issue or retain the contents of a deleted post.
 if(story===8){
  for(const kind of ['house1','house2']){
   const post=v.social?.posts.find(p=>p.status==='public'&&p.campaign===kind);
   if(post)mentions.push(post.id);
  }
 }
 a.news.unshift({week,story,steps:0,outcome:null,read:false,mentions});
 if(a.news.length>13)a.news.pop();
 return true;
}
function nyRandom(a){
 a.seed=(Math.imul(a.seed,1664525)+1013904223)>>>0;
 return a.seed/4294967296;
}
function nyClimate(a,draw){
 if(a.cool>0)a.cool--;
 else if(draw()<.002){a.left=0;a.cool=30;a.climate=-2;return}
 if(a.left){a.left--;return}
 const roll=draw();
 a.climate=roll<.02?1:roll<.0325?-1:0;
 if(a.climate===1)a.left=6+Math.floor(draw()*8);
 if(a.climate===-1)a.left=4+Math.floor(draw()*6);
}
// Only rates are sampled as floats. Quantize once, before touching a price.
function nyRate(i,climate,common,individual,bias=0){
 const [mean,spread,up,down,low,high]=nyFunds[i].rates;
 return (climate===-2?-low-(high-low)*common:
  mean+spread*(.6*(common*2-1)+.4*(individual*2-1))+(climate===1?up:climate===-1?down:0))+bias;
}
function nyWorth(f){return BigInt(f.price)*BigInt(f.units)}
function nyasaValue(v){
 return v.nyasa?.funds.reduce((sum,f)=>sum+nyWorth(f)+BigInt(f.carry),BigInt(v.nyasa.dust))??0n;
}
function nyProfit(v){return nyasaValue(v)+(BigInt(v.nyasa.received)-BigInt(v.nyasa.paid))*nyScale}
function nyPeriod(v,n){
 const a=v.nyasa,days=Math.min(n,a.days.length);
 const [initial,paid,received]=days===a.days.length?a.opening:a.days.at(-days-1);
 const put=BigInt(a.paid)-BigInt(paid),back=BigInt(a.received)-BigInt(received);
 return {days,initial:BigInt(initial),put,back,profit:nyasaValue(v)-BigInt(initial)+(back-put)*nyScale,
  rent:a.days.slice(-days).reduce((sum,x)=>sum+x[3],0)};
}
// Compact rows: game day, fund, kind, amount, quantity, price, gain, wallet coins.
// The wallet ledger stores each actual deposit or withdrawal separately.
function nyRow(v,i,kind,amount,units,gain,cash){
 const a=v.nyasa;
 a.trades.push([v.day,i,kind,String(amount),String(units),a.funds[i].price,String(gain),String(cash)]);
}
function nyCredit(v,i,amount,kind,date){
 const a=v.nyasa,all=BigInt(a.dust)+amount,n=all/nyScale;
 a.dust=String(all%nyScale);
 if(n){
  const b=wallet(v);
  v.budget={...b,coins:coinValue(BigInt(b.coins)+n)};
  ledgerEntry(v,kind,coinValue(n),nyFunds[i].short+(kind==='sell'?'の売却':'の分配金'),0,date);
  a.received=String(BigInt(a.received)+n);
 }
 return n;
}
function nyAdd(f,amount){
 const price=BigInt(f.price),all=BigInt(f.carry)+amount,units=all/price;
 f.carry=String(all%price);
 f.units=String(BigInt(f.units)+units);
 f.cost=String(BigInt(f.cost)+units*price);
 return units;
}
function nyBuy(v,i,coins,auto,date){
 const a=v.nyasa;
 if(coins<=0n||!payCoins(v,coinValue(coins),nyFunds[i].short+(auto?'の積立':'の購入'),'invest',date))return false;
 const units=nyAdd(a.funds[i],coins*nyScale);
 a.paid=String(BigInt(a.paid)+coins);
 if(auto){a.count++;a.total=String(BigInt(a.total)+coins)}
 nyRow(v,i,auto?'auto':'buy',coins*nyScale,units,0,coins);
 return true;
}
function nySell(v,i,units,date){
 const f=v.nyasa.funds[i],held=BigInt(f.units);
 if(units<0n||units>held||!units&&(held||f.carry==='0'))return false;
 const amount=units*BigInt(f.price),all=units===held,old=BigInt(f.cost);
 const basis=all?old:old*units/held;
 const cash=nyCredit(v,i,amount+(all?BigInt(f.carry):0n),'sell',date);
 f.units=String(held-units);f.cost=String(old-basis);
 if(all)f.carry='0';
 f.realized=String(BigInt(f.realized)+amount-basis);
 nyRow(v,i,'sell',amount,units,amount-basis,cash);
 return true;
}
function nyRequired(v,i,shortfall){
 const f=v.nyasa.funds[i],price=BigInt(f.price),need=BigInt(shortfall)*nyScale-BigInt(v.nyasa.dust);
 const units=(need+price-1n)/price;
 return units<BigInt(f.units)?units:BigInt(f.units);
}
function nyQuote(v,i,kind,n){
 const a=v.nyasa,f=a.funds[i];
 if(!f||!['sell','buy'].includes(kind)||typeof n!=='bigint'||n<0n)return null;
 const price=BigInt(f.price),held=BigInt(f.units),cash=BigInt(wallet(v).coins),carry=BigInt(f.carry);
 if(kind==='buy'&&(!n||n>cash)||kind==='sell'&&(n>held||!n&&(held||!carry)))return null;
 const units=kind==='buy'?(n*nyScale+carry)/price:n;
 const change=kind==='buy'?-n:(BigInt(a.dust)+price*n+(n===held?carry:0n))/nyScale;
 return {i,kind,n,price,held,cash,carry,dust:a.dust,units,change,after:cash+change,rent:dwelling(v).rent,day:v.day};
}
function nyConfirm(v,q,date=v.gameStart?gameDate(v):financeDate()){
 const now=q&&nyQuote(v,q.i,q.kind,q.n);
 if(!now||Object.keys(now).some(k=>now[k]!==q[k]))return false;
 const ok=q.kind==='buy'?nyBuy(v,q.i,q.n,false,date):nySell(v,q.i,q.n,date);
 if(ok){v.nyasa.ordered=true;nyMilestones(v,date)}
 return ok;
}
function nyDividend(v,i,date){
 const f=v.nyasa.funds[i],base=BigInt(f.base),price=BigInt(f.price),units=BigInt(f.units);
 const cap=base*BigInt(nyFunds[i].cap)/100n;
 const per=price<=base?0n:price-base<cap?price-base:cap;
 f.price=f.base=String(price-per);
 if(!units||!cap)return 0n;
 const amount=units*per;
 f.income=String(BigInt(f.income)+amount);
 const extra=f.reinvest&&amount?nyAdd(f,amount):0n;
 const cash=f.reinvest?0n:nyCredit(v,i,amount,'dividend',date);
 nyRow(v,i,f.reinvest?'reinvest':'dividend',amount,extra,0,cash);
 return cash;
}
// The parent calls this only after paying rent, before allocating savings.
// Its return value is the cash already deposited, never a second credit.
function nyasaMarket(v,date=v.gameStart?gameDate(v):financeDate(),draw){
 const a=v.nyasa??=nyFresh(Math.max(1,v.day-1));
 nyasaCalendar(v,date);
 if(a.day>=v.day)return 0;
 a.day=v.day;
 draw??=()=>nyRandom(a);
 nyClimate(a,draw);
 const common=draw(),issue=a.news[0],target=issue.story%5;
 let cash=0n;
 a.funds.forEach((f,i)=>{
  const bias=i===target&&issue.steps<3?(issue.story<5 ? .1 : -.1):0;
  const rate=nyRate(i,a.climate,common,draw(),bias),old=BigInt(f.price);
  const price=(old*BigInt(100000000+Math.round(rate*1e6))+50000000n)/100000000n||1n;
  f.price=String(price);
  const diff=price-old;
  f.change=Number((diff*10000n+(diff<0n?-1n:1n)*(old/2n))/old);
  if(i===target&&!issue.steps)issue.outcome=Math.sign(f.change);
  if((v.day-1)%7===0&&nyFunds[i].cap)cash+=nyDividend(v,i,date);
 });
 issue.steps=Math.min(3,issue.steps+1);
 return coinValue(cash);
}

// Freeze the eligible instalments at the first rent prompt. The amount of
// available cash and execution price are still determined at settlement.
function nyDue(a,day){
 return a.anchor&&(day-a.anchor)%7===0?
  a.plans.filter(p=>!p.paused&&p.start<=day).map(p=>[p.i,p.amount]):[];
}
function nyShouldHold(v){
 const a=v.nyasa;
 return !!a?.anchor&&!a.hold&&(v.day+1-a.anchor)%7===0;
}
function nyHold(v){
 if(!nyShouldHold(v))return false;
 const a=v.nyasa;
 a.hold={day:v.day+1,anchor:a.anchor,active:a.plans.some(p=>!p.paused),orders:nyDue(a,v.day+1)};
 return true;
}
function nyNext(v){
 const a=v.nyasa,day=a.hold?.day??v.day;
 return a.anchor?a.anchor+7*(Math.floor((day-a.anchor)/7)+1):v.day+7;
}
function nyScheduled(v,day=nyNext(v)){
 return v.nyasa.plans.reduce((sum,p)=>sum+(!p.paused&&p.start<=day?BigInt(p.amount):0n),0n);
}
function nySet(v,i,n,delay=false){
 const a=v.nyasa;
 if(!Number.isInteger(i)||!nyFunds[i]||typeof n!=='bigint'||n<=0n)return false;
 const old=a.plans.find(p=>p.i===i);
 if(old)old.amount=String(n);
 else{
  const start=nyNext(v)+(delay&&a.anchor?7:0);
  a.anchor||=v.day;
  a.plans.push({i,start,amount:String(n),paused:false,missed:0,notice:''});
 }
 a.ordered=true;
 return true;
}
function nyClear(v,p){
 const group=p.notice;p.notice='';p.missed=0;
 if(group&&!v.nyasa.plans.some(q=>q.notice===group))setNotice(v,'nyasa-'+group,false);
}
function nyPlan(v,i,action){
 const a=v.nyasa,k=a.plans.findIndex(p=>p.i===i),p=a.plans[k];
 if(!p)return false;
 if(action==='remove'){
  nyClear(v,p);a.plans.splice(k,1);
  if(!a.plans.length)a.anchor=0;
 }else if(action==='pause'&&!p.paused||action==='resume'&&p.paused)p.paused=!p.paused;
 else if(action==='up'&&k||action==='down'&&k<a.plans.length-1){
  const j=k+(action==='up'?-1:1);
  [a.plans[k],a.plans[j]]=[a.plans[j],p];
 }else return false;
 return true;
}
function nyasaNotice(key){
 const ids=key.replace(/^nyasa-/,'');
 const names=/^[0-4]{1,5}$/.test(ids)?[...ids].map(i=>nyFunds[i].name).join('・')+'の':'';
 return names+'積立が３回続けて見送られました。積立額や優先順位を見直せます。';
}
function nyLastSalary(v,date){
 const last=new Date(date.slice(0,7)+'-01T00:00:00Z');
 last.setUTCDate(0);
 const month=last.toISOString().slice(0,7);
 return ledgerMonths(v).reduce((n,t)=>n+(t[0]===month&&['salary','extra','bonus'].includes(t[1])?BigInt(t[3]):0n),0n);
}
function nyMilestones(v,date){
 const a=v.nyasa,profit=nyProfit(v),cash=BigInt(wallet(v).coins),rent=BigInt(dwelling(v).rent);
 const prior=a.marks.reduce((bits,x)=>bits|x[2],0);
 let newMarks=0;
 if(a.count)newMarks|=1;
 if(a.count&&a.active>=100)newMarks|=2;
 if(a.funds.reduce((n,f)=>n+nyWorth(f),0n)>=500n*nyScale)newMarks|=4;
 if(profit>0n&&!(prior&8)){
  const salary=nyLastSalary(v,date);
  if(salary>0n&&profit>salary*nyScale)newMarks|=8;
 }
 if(a.days.length===365&&!(prior&16)){
  const year=nyPeriod(v,365);
  if(year.profit>BigInt(year.rent)*nyScale)newMarks|=16;
 }
 if(cash>=30n*rent&&cash*nyScale+nyasaValue(v)>=90n*rent*nyScale&&workInfo(v).salary>0)newMarks|=32;
 newMarks&=~prior;
 if(!newMarks)return;
 const entry=a.marks.at(-1);
 if(entry?.[0]===v.day)entry[2]|=newMarks;
 else a.marks.push([v.day,v.name,newMarks]);
}
// The parent has already reserved the next rent and applied saving rules.
// Never borrow from a pocket or reduce an order to fit the remaining balance.
function nyasaMorning(v,date=v.gameStart?gameDate(v):financeDate()){
 const a=v.nyasa;
 if(!a||a.day!==v.day||a.settled>=v.day)return false;
 a.settled=v.day;
 const held=a.hold,orders=held?.orders??nyDue(a,v.day);
 delete a.hold;
 if(held?.active??a.plans.some(p=>!p.paused))a.active++;
 if(orders.length){
  const misses=[];
  for(const [i,amount] of orders){
   // A removed plan can settle once. A re-created plan has its own streak.
   const p=a.plans.find(item=>item.i===i&&item.start<=v.day);
   const coins=BigInt(amount),available=BigInt(unreserved(v));
   if(available>=coins&&nyBuy(v,i,coins,true,date)){
    if(p)nyClear(v,p);
   }else{
    nyRow(v,i,'miss',coins*nyScale,0,0,available);
    if(p&&++p.missed===3)misses.push(p);
   }
  }
  if(misses.length){
   const key=misses.map(p=>p.i).sort().join('');
   for(const p of misses)p.notice=key;
   setNotice(v,'nyasa-'+key,true);
  }
 }
 // Keep the preceding close as well as 365 days, for an exact rolling comparison.
 a.days.push([String(nyasaValue(v)),a.paid,a.received,dwelling(v).rent]);
 if(a.days.length>365)a.opening=a.days.shift();
 nyMilestones(v,date);
 return true;
}
function validNyasa(v){
 const a=v.nyasa;
 if(a===undefined)return true;
 const shape=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
 const nat=(x,max=v.day)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
 const amount=x=>typeof x==='string'&&/^(0|[1-9]\d*)$/.test(x);
 const signed=x=>amount(x)||typeof x==='string'&&/^-[1-9]\d*$/.test(x);
 const pos=x=>amount(x)&&x!=='0';
 if(!shape(a,['start','day','settled','seed','climate','left','cool','broker','welcome','ordered','funds',
   'dust','paid','received','anchor','plans','active','count','total','news','days','opening','trades','marks',...(a.hold?['hold']:[])])||
  !nat(a.start)||!a.start||a.day!==v.day||a.settled!==v.day||!nat(a.seed,4294967295)||
  ![-2,-1,0,1].includes(a.climate)||!nat(a.left,a.climate===1?13:a.climate===-1?9:0)||!nat(a.cool,30)||
  !nat(a.broker,3)||typeof a.welcome!=='boolean'||typeof a.ordered!=='boolean'||
  ![a.dust,a.paid,a.received,a.total].every(amount)||BigInt(a.dust)>=nyScale||
  !nat(a.anchor)||!nat(a.active)||!nat(a.count,5*v.day)||BigInt(a.total)>BigInt(a.paid))return false;
 if(!Array.isArray(a.funds)||a.funds.length!==5||!a.funds.every((f,i)=>
  shape(f,['price','base','units','cost','carry','realized','income','change','reinvest'])&&
  pos(f.price)&&pos(f.base)&&[f.units,f.cost,f.carry,f.income].every(amount)&&signed(f.realized)&&
  (f.units==='0')===(f.cost==='0')&&typeof f.change==='number'&&nat(Math.abs(f.change),10000)&&
  typeof f.reinvest==='boolean'&&(nyFunds[i].cap||!f.reinvest)))return false;
 const check=a.funds.reduce((n,f)=>n+nyWorth(f)-BigInt(f.cost)+BigInt(f.realized)+BigInt(f.income),0n);
 if(check!==nyProfit(v))return false;
 if(a.hold){
  const h=a.hold;
  if(!shape(h,['day','anchor','active','orders'])||h.day!==v.day+1||!nat(h.anchor)||h.anchor<a.start||
   (h.day-h.anchor)%7||typeof h.active!=='boolean'||!Array.isArray(h.orders)||h.orders.length>5||
   (!h.active&&h.orders.length)||!h.orders.every(row=>Array.isArray(row)&&row.length===2&&nat(row[0],4)&&pos(row[1]))||
   new Set(h.orders.map(row=>row[0])).size!==h.orders.length)return false;
 }
 if(!Array.isArray(a.plans)||a.plans.length>5||!!a.plans.length!==!!a.anchor||
  !a.plans.every(p=>shape(p,['i','start','amount','paused','missed','notice'])&&nat(p.i,4)&&
   nat(p.start,(a.hold?.day??v.day)+14)&&p.start>a.anchor&&(p.start-a.anchor)%7===0&&pos(p.amount)&&
   typeof p.paused==='boolean'&&nat(p.missed)&&typeof p.notice==='string'&&
   (p.missed<3?p.notice==='':/^[0-4]{1,5}$/.test(p.notice)&&p.notice.includes(p.i)))||
  new Set(a.plans.map(p=>p.i)).size!==a.plans.length)return false;
 if(!Array.isArray(a.news)||!a.news.length||a.news.length>13||!a.news.every((x,i)=>
  shape(x,['week','story','steps','outcome','read','mentions'])&&typeof x.week==='string'&&/^\d{4}-\d\d-\d\d$/.test(x.week)&&
  Number.isFinite(Date.parse(x.week))&&nyMonday(x.week)===x.week&&(!i||a.news[i-1].week>x.week)&&
  Array.isArray(x.mentions)&&x.mentions.length<=(x.story===8?2:0)&&new Set(x.mentions).size===x.mentions.length&&
  x.mentions.every(id=>nat(id,Number.MAX_SAFE_INTEGER)&&id>0)&&
  nat(x.story,9)&&nat(x.steps,3)&&(x.steps?[-1,0,1].includes(x.outcome):x.outcome===null)&&typeof x.read==='boolean'))return false;
 const close=x=>Array.isArray(x)&&x.length===4&&x.slice(0,3).every(amount)&&nat(x[3],6);
 if(!close(a.opening)||!Array.isArray(a.days)||a.days.length!==Math.min(v.day-a.start,365)||
  !a.days.every(x=>close(x)&&x[3]>0))return false;
 const kinds=['buy','sell','auto','miss','dividend','reinvest'];
 if(!Array.isArray(a.trades)||!a.trades.every((t,i)=>Array.isArray(t)&&t.length===8&&nat(t[0])&&t[0]>=a.start&&
  (!i||a.trades[i-1][0]<=t[0])&&nat(t[1],4)&&kinds.includes(t[2])&&amount(t[3])&&amount(t[4])&&pos(t[5])&&
  signed(t[6])&&amount(t[7])))return false;
 let prior=0;
 if(!Array.isArray(a.marks)||a.marks.length>6)return false;
 for(const mark of a.marks){
  if(!Array.isArray(mark)||mark.length!==3||!nat(mark[0])||mark[0]<a.start||
   typeof mark[1]!=='string'||!mark[1].length||mark[1].length>16||!nat(mark[2],63)||!mark[2]||(prior&mark[2]))return false;
  prior|=mark[2];
 }
 return true;
}
