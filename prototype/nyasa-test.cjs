// Finance and notices are real modules. The test supplies a household and
// advances one game day at a time, independently of the device clock.
const fs=require('node:fs'),assert=require('node:assert/strict');
const source=['finance','calendar','nyasa','nyasa-ui'].map(name=>fs.readFileSync(__dirname+'/src/'+name+'.js','utf8')).join('\n');
function tests(){
 const wallet=v=>v.budget,dwelling=v=>({rent:v.rent}),workInfo=()=>({salary:8});
 const copy=v=>JSON.parse(JSON.stringify(v)),date='2026-12-07';
 function state(coins=1000,day=1){
  const v={day,name:'わたげ',budget:{coins},rent:2};
  assert(validNyasa(v));nyasaCalendar(v,date);v.nyasa.seed=42;
  assert(validNyasa(copy(v)));return v;
 }
 function morning(v,when=date,draw){
  v.day++;
  const dividend=nyasaMarket(v,when,draw);
  allocatePay(v,{dividend},when);
  assert(nyasaMorning(v,when));
  assert(validNyasa(v),'invalid day '+v.day);
  return dividend;
 }
 function trade(v,i,kind,n){
  assert(nyConfirm(v,nyQuote(v,i,kind,n),date));assert(validNyasa(copy(v)));
 }
 function buy(v,i,n){trade(v,i,'buy',BigInt(n))}
 function sell(v,i,n){trade(v,i,'sell',BigInt(n)*nyUnit)}
 // T245–249, T333–335. Preserve all rounding residues through a complete exit.
 assert.deepEqual(nyFunds.map(x=>x.week),[[102,99,95],[105,97,85],[110,94,70],[108,92,75],[115,88,60]]);
 for(const [i,price,amount] of [[3,'10800000',2],[3,'10100000',1],[3,'10000000',0],[3,'9200000',0],[0,'10200000',1]]){
  const v=state(100);buy(v,i,100);const f=v.nyasa.funds[i];f.price=price;
  assert.equal(nyDividend(v,i,date),BigInt(amount));assert(validNyasa(v));
  assert.equal(wallet(v).coins,amount);
  assert.equal(nyasaValue(v)+BigInt(amount)*nyScale,10n*nyUnit*BigInt(price));
 }
 let v=state(100);buy(v,3,100);
 let f=v.nyasa.funds[3];f.reinvest=true;f.price='10800000';
 assert.equal(nyDividend(v,3,date),0n);
 assert.equal(f.price,'10600000');assert.equal(nyFmt(f.units,8),'10.18867924');
 assert.equal(nyFmt(f.carry),'0.000000056');assert.equal(nyProfit(v),8n*nyScale);
 const same=copy(v);
 trade(v,3,'sell',BigInt(f.units));assert.equal(wallet(v).coins,108);
 assert.equal(f.units,'0');assert.equal(f.cost,'0');assert.equal(nyasaValue(v),0n);assert.equal(nyProfit(v),8n*nyScale);
 sell(same,3,3);trade(same,3,'sell',BigInt(same.nyasa.funds[3].units));assert.equal(wallet(same).coins,108);
 v=state(40);buy(v,1,40);f=v.nyasa.funds[1];
 const quote=nyQuote(v,1,'sell',nyUnit);f.price='7000000';
 assert(!nyConfirm(v,quote,date));sell(v,1,2);assert.equal(f.realized,String(-6n*nyScale));
 sell(v,1,2);assert.equal(wallet(v).coins,28);assert.equal(nyProfit(v),-12n*nyScale);
 v=state(11);buy(v,0,10);trade(v,0,'sell',3000000n);
 assert.equal(nyRequired(v,0,1),7000000n);
 trade(v,0,'sell',8000000n);assert.equal(wallet(v).coins,2);assert.equal(nyFmt(v.nyasa.dust),'0.1');
 v=state('1000000000000000000000123');buy(v,2,'1000000000000000000000000');
 sell(v,2,'100000000000000000000000');assert.equal(wallet(v).coins,'1000000000000000000000123');
 // T250–261. Only the existing position receives a distribution.
 v=state(200);buy(v,3,100);nySet(v,3,10n);
 for(let i=1;i<=6;i++)morning(v,date,()=>.5);
 v.nyasa.funds[3].price='10800000';
 assert.equal(morning(v,date,()=>.5),2);assert.equal(v.budget.coins,92);
 assert.deepEqual(v.nyasa.trades.map(r=>r[2]),['buy','dividend','auto']);
 const locked=copy(v);
 assert.equal(nyasaMarket(v,date),0);assert(!nyasaMorning(v,date));assert.deepEqual(v,locked);
 // T263–274, T336–339. Price movement is independent of holdings, desks and reading.
 assert(Math.abs(nyRate(1,1,.5,.5)-.18)<1e-10);
 assert(Math.abs(nyRate(1,-1,.5,.5)+.17)<1e-10);
 assert.equal(nyRate(1,-2,.5,1),-12.5);
 v=state();const a=v.nyasa;
 a.climate=1;a.left=4;nyClimate(a,()=>0);assert.equal(a.climate,-2);assert.equal(a.left,0);
 for(let i=1;i<=30;i++){nyClimate(a,()=>0);assert.notEqual(a.climate,-2)}
 nyClimate(a,()=>0);assert.equal(a.climate,-2);
 v=state();const invested=copy(v);
 for(let i=0;i<5;i++)buy(invested,i,100);
 invested.nyasa.news[0].read=true;invested.nyasa.broker=2;
 for(let day=0;day<20;day++){morning(v);morning(invested)}
 assert.equal(v.nyasa.news[0].steps,3);
 assert.deepEqual(v.nyasa.funds.map(x=>x.price),invested.nyasa.funds.map(x=>x.price));
 const frozen=copy(v);nyasaCalendar(v,'2027-06-14');
 assert.equal(v.nyasa.news.length,2);assert.deepEqual(v.nyasa.funds,frozen.nyasa.funds);
 assert(!nyasaCalendar(v,'2026-12-14'));
 for(let i=1;i<=20;i++)nyasaCalendar(v,new Date(Date.UTC(2027,5,14+7*i)).toISOString().slice(0,10));
 assert.equal(v.nyasa.news.length,13);assert(v.nyasa.news.every(x=>!x.steps&&x.outcome===null));
 v=state(1000,7);v.nyasa.news[0].story=3;
 morning(v,date,()=>.5);assert.equal(v.nyasa.news[0].outcome,1);
 assert.equal(v.nyasa.funds[3].price,'10000000');
 morning(v,date,()=>0);assert.equal(v.nyasa.news[0].outcome,1);
 // T313–332: priority, residual budget, pause, skipped contributions and one bell per streak.
 v=state(6,10);nySet(v,1,3n);nySet(v,0,2n);nySet(v,3,1n);
 assert.equal(nyNext(v),17);assert.equal(nyScheduled(v),6n);
 for(let k=1;k<=4;k++){
  v.budget.coins=6;
  for(let i=0;i<7;i++)morning(v);
  assert.equal(v.budget.coins,2);assert.equal(v.nyasa.plans[1].missed,k);
  assert.equal(v.notices?.list.length??0,k>=3?1:0);
 }
 assert(nyPlan(v,0,'up'));v.budget.coins=6;
 for(let i=0;i<7;i++)morning(v);
 assert.equal(v.budget.coins,3);assert.equal(v.nyasa.plans[0].missed,0);
 assert(!v.notices.list[0].active);
 v=state(2);nySet(v,4,7n);nySet(v,0,7n);
 for(let i=0;i<21;i++)morning(v);
 assert.equal(v.notices.list.length,1);assert.equal(v.notices.list[0].key,'nyasa-04');
 assert(nyPlan(v,0,'remove'));assert(v.notices.list[0].active);
 assert(nyPlan(v,4,'remove'));assert(!v.notices.list[0].active);
 v=state(1000,10);nySet(v,1,3n);
 for(let i=0;i<12;i++)morning(v);
 assert.equal(v.day,22);nySet(v,0,2n,true);assert.equal(nyScheduled(v),3n);assert.equal(nyScheduled(v,31),5n);
 nyPlan(v,1,'pause');nyPlan(v,0,'pause');const days=v.nyasa.active;
 for(let i=0;i<4;i++)morning(v);
 assert.equal(v.nyasa.active,days);assert.equal(nyNext(v),31);
 nyPlan(v,0,'resume');assert.equal(nyScheduled(v),2n);
 nyPlan(v,1,'remove');nyPlan(v,0,'remove');assert.equal(nyNext(v),33);
 // T327. Rent pending on the evening of day 23. Preserve the schedule
 // through reordering, a new amount, an extra fund and a save roundtrip.
 v=state(100,10);nySet(v,1,3n);nySet(v,0,2n);
 for(let k=0;k<13;k++)morning(v);
 assert(nyHold(v));assert.equal(nyNext(v),31);assert(!nyHold(v));
 nyPlan(v,0,'up');nySet(v,1,1n);nySet(v,2,4n,true);
 assert.equal(v.nyasa.plans[2].start,38);
 assert(validNyasa(v));const corrupt=copy(v);corrupt.nyasa.hold.orders[1][0]=1;
 assert(!validNyasa(corrupt));const removed=copy(v);
 v=copy(v);v.budget.coins=5;morning(v);
 assert.equal(v.budget.coins,2);assert(!v.nyasa.hold);assert(!nyasaMorning(v,date));
 assert.deepEqual(v.nyasa.trades.slice(-2).map(t=>t.slice(1,3)),[[1,'auto'],[0,'miss']]);
 for(let k=0;k<7;k++){v.budget.coins=5;morning(v)}
 assert.deepEqual(v.nyasa.trades.slice(-2).map(t=>t.slice(1,3)),[[0,'auto'],[1,'auto']]);
 assert.equal(v.budget.coins,2);
 nyPlan(removed,1,'remove');nyPlan(removed,0,'remove');nyPlan(removed,2,'remove');
 nySet(removed,1,2n);assert.equal(nyNext(removed),30);
 removed.budget.coins=4;morning(removed);
 assert.equal(removed.nyasa.plans[0].missed,0);assert.equal(removed.budget.coins,2);
 // 365-day accounting and stale/malformed saves.
 v=state(9000);nySet(v,1,10n);
 for(let i=1;i<=366;i++){
  morning(v);
  if([30,100,365].includes(i))assert.equal(v.nyasa.count,Math.floor(i/7));
 }
 assert.equal(v.nyasa.total,'520');assert.equal(v.nyasa.days.length,365);assert.equal(nyPeriod(v,365).rent,730);
 assert.equal(nyPeriod(v,365).profit,nyProfit(v));
 assert.equal(v.nyasa.marks.filter(m=>m[2]&2).length,1);
 const saved=copy(v);
 for(const change of [x=>x.funds[0].cost='15',x=>x.dust='-1',x=>x.plans[0].start=0,x=>x.news[0].week='2026-02-31',
  x=>x.seed=-1,x=>x.days.pop(),x=>x.unknown=0,x=>x.paid='3',x=>x.trades[0][2]='transfer']){
  const changed=copy(saved);change(changed.nyasa);assert(!validNyasa(changed));
 }
 assert.equal(nyReadNumber('１２．３４５',8),1234500000n);assert.equal(nyReadNumber('0.000000001',8),null);
 assert.equal(nyReadNumber('-12'),null);assert.equal(nyReadNumber('1e6'),null);
 // Splitting an exit into two orders at a fixed price never costs an extra coin.
 for(let n=1;n<=100;n++){
  v=state(n);const pos=v.nyasa.funds[n%5];pos.price=String(7123456+n*234567);
  buy(v,n%5,n);trade(v,n%5,'sell',BigInt(pos.units)/3n);trade(v,n%5,'sell',BigInt(pos.units));
  assert.equal(wallet(v).coins,n);assert.equal(nyasaValue(v),0n);assert.equal(nyProfit(v),0n);
 }
 // Salary and rent milestones must be exceeded, not merely matched.
 v=state(10);for(let i=0;i<365;i++)morning(v);
 ledgerEntry(v,'salary',8,'給料',0,'2026-11-28');
 ledgerEntry(v,'bonus',16,'賞与',0,'2026-11-29');
 f=v.nyasa.funds[1];f.price='10000000';buy(v,1,10);
 for(const [price,bits] of [[34,0],[35,8],[740,8],[741,24],[20,24],[741,24]]){
  f.price=String(price*1000000);nyMilestones(v,date);
  assert.equal(v.nyasa.marks.reduce((b,m)=>b|m[2],0)&24,bits);
 }
 assert.equal(v.nyasa.marks.filter(m=>m[2]&16).length,1);
 // Exercise the actual view actions, cancel, stale confirmation and failed save.
 let s=state(),html='',fail=false;
 const input={value:'100'},document={getElementById:id=>id==='nyAmount'?input:null},popup={scrollTop:0};
 const btn=(id,label)=>'<button data-act="'+id+'">'+label+'</button>',row=(...items)=>items.join('');
 const esc=x=>String(x).replaceAll('<','&lt;'),heading=x=>'<h2>'+x+'</h2>';
 function financeCommit(change){
  const d=copy(s);
  if(change(d)===false||fail)return false;
  assert(validNyasa(d));s=copy(d);return true;
 }
 function display(id,body){assert.equal(id,'nyasa');html=body}
 function click(...keys){
  for(const key of keys){
   assert(html.includes('data-act="nyasa-'+key+'"'),key);nyasaAction('nyasa-'+key);
  }
 }
 s.calendar={date};nyasaAction('nyasa-menu');
 const first=copy(s);
 click('guide','guide-2','demo-2-1');
 const sheet=html;click('warning','return');assert.equal(html,sheet);
 function preview(){click('funds','fund-3','buy-3','preview-buy-3','confirm','broker-1')}
 preview();click('assets');nyasaAction('nyasa-execute');assert.deepEqual(s,first);
 preview();fail=true;click('execute');assert.deepEqual(s,first);
 fail=false;click('execute');assert.equal(wallet(s).coins,900);
 assert.equal(s.nyasa.broker,1);assert(!nyChooseBroker(s,3));assert(html.includes('楽猫印の段ボール'));
 const bought=copy(s);nyasaAction('nyasa-execute');assert.deepEqual(s,bought);
 nyasaAction('nyasa-menu');assert(html.includes('運用中の資産'));
 nyasaAction('nyasa-broker-3');assert.deepEqual(s,bought);
 s.legacyDates={news:copy(s.nyasa.news)};const prior=copy(s);
 click('news','archive','oldstory-5-'+s.legacyDates.news[0].week);
 assert(html.includes('NYANKEI')&&!html.includes('Rakuneko'));assert.deepEqual(s,prior);delete s.legacyDates;
 // Public mentions can disappear for privacy. Nothing read or removed affects prices.
 s.social={posts:[{id:11,status:'public',campaign:'house1',catName:'<前作>'},
  {id:12,status:'private',campaign:'house2',catName:'ひみつ'}]};
 let monday;
 for(let n=1;n<=10;n++){
  monday=new Date(Date.parse(date)+n*6048e5).toISOString().slice(0,10);
  nyasaCalendar(s,monday);if(s.nyasa.news[0].story===8)break;
 }
 assert.deepEqual(s.nyasa.news[0].mentions,[11]);s.calendar.date=monday;
 const unread=copy(s),read=copy(s);read.nyasa.news[0].read=true;
 click('news','story-5-'+monday);assert.deepEqual(s,read);
 assert(html.includes('&lt;前作'));assert(!html.includes('ひみつ'));
 const article=html;click('story-5-close','story-5-'+monday);
 assert.equal(html,article);assert.deepEqual(s,read);
 s.social.posts[0].status='private';s.social.posts[1].status='public';
 click('story-5-close','story-5-'+monday);assert(!html.includes('前作&gt;')&&!html.includes('ひみつ')&&!html.includes('&lt;前作'));
 for(let n=0;n<7;n++){morning(s,monday);morning(unread,monday)}
 const result=copy(s);click('story-5-close','story-5-'+monday);assert.deepEqual(s,result);
 assert.deepEqual(s.nyasa.funds,unread.nyasa.funds);assert.equal(nyProfit(s),nyProfit(unread));
 assert.equal(wallet(s).coins,wallet(unread).coins);
 console.log('NYASA　価格・端数・分配・全売却・積立・ベル・週刊記事と365日分の照合 OK');
}
new Function('assert',source+'\n'+tests.toString().slice('function tests(){'.length,-1))(assert);
