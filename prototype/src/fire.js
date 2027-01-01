// The day of application is still a paid day. Leave and the return to work
// advance only when the player actually sleeps.
function fireEmployed(v){return !v.fire||v.fire.mode==='on'}
function fireRetired(v){return ['off','return'].includes(v.fire?.mode)}
function fireShort(v){
 if(!fireRetired(v))return 0;
 const pending=v.gameStart&&typeof pendingGameIncome==='function'?pendingGameIncome(v):0;
 const gap=BigInt(dwelling(v).rent)-BigInt(wallet(v).coins)-BigInt(pending);
 return gap>0n?Number(gap):0;
}
function fireNeedsHelp(v){
 return v.fire?.mode==='off'&&fireShort(v)>0&&v.fire.choice!==fireShort(v);
}
function fireMovePending(v){
 return v.relocation?.reason==='transfer'&&['pack','tape','hide','lure','approach','bait','miss','carry','ready'].includes(v.relocation.stage);
}
function fireChoice(v,action,expected=0){
 if(action==='apply'||action==='cancel-transfer'){
  if(!fireEmployed(v))return false;
  if(v.relocation){
   if(!fireMovePending(v)||action!=='cancel-transfer')return false;
   delete v.relocation;
  }else if(action==='cancel-transfer')return false;
  v.work??=freshWork();
  // Reserved days are still owned; consolidate them exactly once before the run-out.
  v.work.leave+=v.work.plans?.length||0;
  v.work.plans=[];
  v.fire={mode:'request',since:v.day,returns:v.fire?.returns??0,help:0,choice:0};
  if(wallet(v).offer){
   v.budget={...wallet(v),offer:0};
   delete v.budget.branch;
  }
  return true;
 }
 if(v.fire?.mode!=='off'||v.relocation)return false;
 const shortage=fireShort(v);
 if(expected!==shortage)return false;
 if(action==='return'){v.fire.mode='return';v.fire.choice=0;return true}
 if(action==='help'&&shortage){v.fire.choice=shortage;return true}
 return false;
}
function fireMorning(v,info){
 const f=v.fire,w=v.work;
 if(!f)return;
 const agreed=f.choice;
 f.help=0;f.choice=0;
 if(f.mode==='return'){
  f.mode='on';f.returns++;f.since=v.day;
  if(workRest(w))note(v,'復職　今日は休日。次の勤務日は在宅でスタート。');
 }
 if(f.mode==='on'){
  if(!workFirstBack(v,v.day))return;
  const crash=!!v.nyasa?.cool&&v.nyasa.paid!=='0';
  const text=f.returns>=4?'いつもの席、空けてあるよ。':
   crash&&f.returns===2?'おかえり。また暴落したの？':
   crash&&f.returns===3?'君が戻ってくると、景気が悪いってわかるんだよね。':
   w.seen?'おかえり。'+workCatTitle(w,v.name)+'は元気か？':'おかえり。また一緒に働けるね。';
  note(v,'復職　上司「'+text+'」');
  return;
 }
 if(f.mode==='request'||f.mode==='leave'){
  if(w.leave){f.mode='leave';return}
  f.mode='off';f.since=v.day;
  note(v,'退職　玄関へ走っていった'+v.name+'が、靴を履かない私を振り返った。');
  return;
 }
 if(f.mode!=='off')return;
 f.help=info?.rentHelp===undefined?agreed:info.rentHelp/60;
 if(f.help)note(v,'今朝は管理会社の書類整理を'+f.help+'時間手伝った。');
 const d=v.day-f.since+1;
 if(d===3)note(v,'朝寝坊３日目。'+v.name+'がいつもの時間に枕をたたく。');
 if(d===10)note(v,v.name+'と朝のひなたを分け合うのも、今日で10日目。');
 if(d===30)note(v,'家で過ごす朝が30日。机の横に、'+v.name+'の場所ができた。');
}
function fireSchedule(v){
 const w=eveningInfo(v),days=[];
 const now=v.fire?.mode==='leave';
 let leave=w.leave+w.booked+(now?0:w.grant),i=now?0:1;
 while(leave>0){
  const rest=workRest(i?workDay(v,v.day+i):w);
  days.push(rest?'休日':'有休');
  if(!rest)leave--;
  i++;
 }
 return {days,last:v.day+i-1,first:v.day+i};
}
function fireProjection(v,ids=[],drop=0){
 const rent=BigInt(dwelling(v).rent);
 const cash=ledgerInfo(v).pockets.reduce((n,p)=>n+(ids.includes(p.id)?BigInt(p.coins):0n),BigInt(wallet(v).coins));
 const held=v.nyasa?.funds.reduce((n,f)=>n+nyWorth(f),0n)??0n;
 const invested=nyasaValue(v)-held+held*BigInt(100-drop)/100n;
 return {cash,invested,rent,cashDays:cash/rent,totalDays:(cash*nyScale+invested)/(rent*nyScale)};
}
// Each week starts just after the first morning's settlement and ends
// just after the seventh night's settlement. The final salary is outside
// the first week. Neither reading this report nor a real-world date change
// creates a game day. Both source histories retain at least 365 game days.
function fireWeeks(v){
 const a=v.nyasa,f=v.finance;
 if(!fireRetired(v)||!a||a.settled!==v.day||!f||
  f.rows.length+f.months.reduce((n,r)=>n+r[4],0)!==f.last)return [];
 const since=v.fire.since,periods=[];
 const morning=day=>{
  const i=a.days.length-1-(v.day-day);
  // A new account's placeholder opening is not a historical valuation.
  return i===-1&&a.opening[3]?a.opening:a.days[i];
 };
 for(let week=Math.floor((v.day-since)/7);week>=0&&periods.length<4;week--){
  const start=since+7*week,partial=v.day-start<7,end=partial?v.day:start+7;
  const open=morning(start),close=partial?[nyasaValue(v),a.paid,a.received]:morning(end);
  if(!open||!close)break;
  const sums={rent:0n,buy:0n,repair:0n,move:0n,social:0n,offer:0n,dividend:0n,sell:0n};
  for(const [,day,,kind,amount] of f.rows){
   if(day<start||day>end||!Object.hasOwn(sums,kind))continue;
   const settlement=kind==='rent'||kind==='dividend';
   if(settlement?day===start:!partial&&day===end)continue;
   sums[kind]+=BigInt(amount);
  }
  // The cumulative cash actually paid includes both manual orders and
  // morning instalments. Reinvestment never passes through the wallet.
  const invest=BigInt(close[1])-BigInt(open[1]);
  if(invest<0n||BigInt(close[2])-BigInt(open[2])!==sums.sell+sums.dividend)break;
  const income=sums.social+sums.offer+sums.dividend;
  const spent=sums.rent+sums.buy+sums.repair+sums.move;
  if(start===end&&!income&&!spent&&!invest&&!sums.sell)continue;
  const cash=income+sums.sell-spent-invest;
  const funds=BigInt(close[0])-BigInt(open[0]);
  periods.push({week:week+1,start,end,partial,...sums,invest,income,spent,cash,funds,total:cash*nyScale+funds});
 }
 return periods;
}
function validFire(v){
 const f=v.fire;
 if(f===undefined)return true;
 const w=v.work,integer=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 return !!(w&&f&&Object.keys(f).length===5&&['on','request','leave','off','return'].includes(f.mode)&&
  integer(f.since,v.day)&&f.since>0&&integer(f.returns,v.day)&&integer(f.help,6)&&integer(f.choice,6)&&
  (f.mode==='off'||!f.choice)&&(fireRetired(v)||!f.help)&&(f.mode!=='leave'||w.leave>0)&&
  (!fireRetired(v)||!w.leave)&&(!['leave','off','return'].includes(f.mode)||
   !w.switched&&!w.reason&&w.phase==='ready'&&!w.job&&!w.engaged));
}
