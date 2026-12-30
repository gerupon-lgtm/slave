// Validate real in-game flows. No device clock, market feed or social account.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const modules=['diary','company','watch','calendar','social','offer','fan-mail','privacy','nyasa','fire','clinic',
 'finance','work','sales-data','living','cat-appearance','jigsaw','claws','match','housing','branch','goods',
 'room-stories','quiz','guests','moments','daily','model','kitchen','inbox','bulletins','inbox-ui','company-ui','bulletins-ui'];
const read=name=>fs.readFileSync(__dirname+'/src/'+name+'.js','utf8');
function check(){
 const copy=x=>JSON.parse(JSON.stringify(x));
 function start(date='2027-01-01',coins=40){
  const v=fresh('もなか');
  v.catId=1;v.budget={...wallet(v),coins};
  assert(chooseStart(v,date));assert(valid(v));
  v.nyasa.seed=2048;
  return v;
 }
 const get=(v,kind)=>v.inbox?.items.filter(m=>m.data?.kind===kind)??[];
 // A reply survives a save, never lands on send and is delivered once.
 {
  const v=start();
  assert(sendCat(v,4,()=>.23));assert(!v.inbox.pending);
  assert(sendCat(v,4,()=>.5));assert(!syncCatLetter(v));
  const restored=copy(v);assert(valid(restored));
  assert(!sendCat(restored,0));assert(!syncCatLetter(restored));
  restored.inbox.pending.due=Date.now()-1;
  assert(syncCatLetter(restored));assert(!syncCatLetter(restored));
  assert.equal(get(restored,'paw').filter(m=>!m.mine).length,1);
  delete v.inbox.pending.due;
  assert(syncCatLetter(v));assert(valid(v));
 }
 // Vary only the minute, inside the scene that leaves the home trace.
 // Check every office seed, plus many eligible days of the same home.
 {
  const v=start('2027-01-04');
  assert(workChange(v,'change'));assert(workBegin(v,true));
  const q=v.watch.shift,slots=[new Set(),new Set(),new Set()];
  for(let seed=0;seed<6000;seed++){
   q.seed=seed;
   const event=watchHomeEvent(v),slot=watchPlan(seed).indexOf(event);
   q.step=slot;
   const at=catSelfieAt(v);
   assert(at>=[570,730,event==='wait'?990:910][slot]&&at<[690,880,1050][slot]);
   slots[slot].add(at);
   if(seed%53!==0)continue;
   const restored=copy(v);
   assert.equal(catSelfieAt(restored),at);
   workAdvance(restored,at-1);assert(!syncCatLetter(restored));
   workAdvance(restored,at);assert(syncCatLetter(restored));assert(!syncCatLetter(restored));
   assert.equal(get(restored,'photo')[0].data.scene.event,event);
   assert.equal(restored.work.desk.risk,0);
  }
  assert(slots.every(set=>set.size>60));
 }
 {
  const home=start('2027-01-04');
  assert(workBegin(home,true));salesPlan(home);
  const minutes=new Set();
  for(let day=1;day<=160;day++){
   const v=copy(home);v.day=day;v.work.sales.lap=day%8===2;
   const at=catSelfieAt(v);
   assert.equal(catSelfieAt(copy(v)),at);
   if(v.work.sales.lap)assert(workCatOnLap(v,at));
   else assert(at>=600&&at<700||at>=795&&at<1005);
   workAdvance(v,at-1);assert(!syncCatLetter(v));
   workAdvance(v,at);assert.equal(syncCatLetter(v),day%4===2);
   if(day%4===2){
    minutes.add(at);
    assert.equal(get(v,'photo')[0].at,at);assert(!syncCatLetter(copy(v)));
    v.inbox.lastAuto=day-1;assert(!syncCatLetter(v));
   }
  }
  assert(minutes.size>=25);
  console.log('PASS selfie timing for 6000 office seeds, 160 home days, unchanged eligibility and resume');
 }
 function sleep(v,n=1){
  for(let i=0;i<n;i++){
   assert(tomorrow(v,true));
   assert(valid(copy(v)),'invalid save at day '+v.day);
   const before=copy(v);
   assert.equal(syncBulletins(v),false);
   assert.deepEqual(copy(v),before);
  }
 }
 // Only the selected item enters a draft. Avoid mutating the financial record
 // by replaying letters or the same threshold when a tab is restored.
 function snap(v,action='rest'){
  v.catTime+=5;
  const scene=watchHome(v,'hand');
  scene.frames[0][8]=action;
  const id=watchRecord(v,scene,'video');
  assert(id);return 'w'+id;
 }
 for(const i of [0,1,2,3]){
  const v=start('2027-01-02');
  socialState(v,Date.UTC(2027,0,2));
  const ref=snap(v);snap(v,'rest');
  const id=socialCreate(v,i,ref,true),d=socialDraft(v,id);
  assert.deepEqual(d.refs,[ref]);
  if(i===1)assert(socialChangeSource(v,id,'w2',1));
  if(i===3){
   const free=workInfo(v).remaining;
   assert.equal(free,360);
   assert(socialSpend(v,id,30,180));assert.equal(d.left,150);assert.equal(workInfo(v).remaining,330);
   sleep(v);assert.equal(socialDraft(v,id).left,150);
  }
  assert(socialSpend(v,id,d.left,d.left));assert(socialPublish(v,id,()=>.4));
  const p=socialPost(v,id);
  socialGain(v,p,10000-p.views,v.social.date);
  if(v.day===1){
   assert.equal(get(v,'post').length,0);
   sleep(v);
   arrivalReaction(v);
  }
  const items=get(v,'post');
  assert.equal(items.length,1);assert.equal(items[0].source,bulletinMedia[i]);
  socialGain(v,p,1,v.social.date);assert.equal(get(v,'post').length,1);
  const old=copy([p,v.nyasa,v.budget,v.finance]);
  readThread(v,items[0].thread,items[0].seq);
  assert.deepEqual(copy([p,v.nyasa,v.budget,v.finance]),old);
  if(i===3){
   const known=copy(v);
   known.company={peer:{spoken:1,mode:'on',gender:'female'}};
   assert(holidayTelecast(known,p));assert(!holidayTelecast(known,p));
   assert.equal(get(known,'tv')[0].data.peer,true);
   assert.equal(get(known,'tv')[0].title,'後輩');
   assert(holidayTelecast(v,p));assert(!holidayTelecast(v,p));
   assert(socialVisibility(v,id,'private'));assert(!holidayTelecast(v,p));
   assert(socialVisibility(v,id,'deleted'));assert(!holidayTelecast(v,p));
  }
  assert(valid(copy(v)),i+' social '+validSocial(v)+' watch '+validWatch(v)+' inbox '+validInbox(v)+' work '+validWork(v)+' priv '+validPrivacy(v)+' fan '+validFan(v)+' bull '+validBulletins(v));
 }
 // The person who actually saw a private clip can mention it once. Their
 // message has no attachment. Opening it cannot create a public draft.
 {
  const v=start('2027-01-04');
  const ref=snap(v),id='clip'+ref.slice(1);
  v.company={peer:{spoken:1,mode:'on',gender:'male'}};
  assert(nyainSend(v,0,id));
  assert(validBulletins(v));
  const paused=copy(v);paused.company.peer.mode='pause';paused.day++;
  assert(!bulletinPeerTrend(paused));
  v.day++;
  assert(bulletinPeerTrend(v));assert(!bulletinPeerTrend(v));
  assert(!bulletinTrend(v,true));
  const q=get(v,'trend')[0];
  assert(q.data.peer&&!q.data.ref&&!v.social);
  assert.equal(q.title,'後輩');
  assert(validInbox(copy(v)));
  // Follow the same button identifiers as a tap on the ordinary NYAIN home.
  globalThis.s=v;
  nyainHome();assert(screen.body.includes('data-act="office-mail"'));assert(screen.body.includes('未読 1'));
  companyAction('office-mail');assert(screen.body.includes('data-act="inbox-open-'+q.seq+'"'));assert(!q.read);
  inboxAction('inbox-open-'+q.seq);assert(q.read);assert.equal(screen.name,'bulletin');
  assert(screen.body.includes('data-act="bulletin-pick-3-0"')&&screen.body.includes('data-act="office-photo"'));
  assert(!v.social);assert(validInbox(copy(v)));
  delete globalThis.s;
 }
 // Reject malformed imported receipts before routing them, including
 // wrong senders, leaked private attachments and an inconsistent balance.
 {
  const v=start('2027-01-04');
  assert(bulletinTrend(v,true));
  assert(bulletinDirect(v,'miss-1','見送り',{kind:'miss',ids:'02'},'nyasa-02'));
  assert(bulletinDirect(v,'move-1','値動き',{kind:'move',changes:[[1,500],[4,-225]]}));
  assert(bulletinDirect(v,'month-2026-12','月報',{kind:'month',month:'2026-12',initial:'0',
   end:'199999999999999',put:'2',back:'0',profit:'-1'}));
  assert(pushLetter(v,{id:'peer-2027-01-04',thread:'peer',source:'peer',title:'後輩',text:'こんにちは',bell:'nyain'}));
  assert(valid(copy(v)));assert(validInbox(copy(v)));
  function reject(i,change){
   const bad=copy(v);change(bad.inbox.items[i]);
   assert.equal(validInbox(bad),false);assert.equal(valid(bad),false);
  }
  reject(0,m=>m.data=null);
  reject(0,m=>m.data.tag=6);
  reject(0,m=>m.data.ref='w1');
  reject(0,m=>m.source='nyasa');
  reject(1,m=>m.bell='nyasa-12');
  reject(1,m=>{m.data.ids='22';m.bell='nyasa-22'});
  reject(2,m=>m.data.changes[0]=[5,250]);
  reject(2,m=>m.data.changes[0][0]=4);
  reject(2,m=>m.data.changes[0][1]='500');
  reject(3,m=>m.data.profit='0');
  reject(3,m=>m.data.month='2026-13');
  reject(3,m=>m.data.end='1e20');
  reject(3,m=>m.data.initial={});
  reject(4,m=>m.data={kind:'post',post:1});
  assert(valid(copy(v)));
 }
 // The three publishers share a game-week allowance; a TV repeat or an
 // already ordered product must not generate another prompt.
 {
  const v=start();assert(!v.inbox?.items.length);
  sleep(v,60);
  const counts=new Map();
  for(const m of v.inbox.items.filter(x=>x.source==='official')){
   const week=socialWeek(gameDate(v,m.day));
   counts.set(week,(counts.get(week)||0)+1);
  }
  assert([...counts.values()].every(n=>n<=2));
  for(const k of ['press','trend','goods'])assert(get(v,k).length>0,k);
  const paper=get(v,'press').at(-1);
  readThread(v,paper.thread,paper.seq);
  assert(v.nyasa.news.some(x=>x.week===paper.data.week&&x.read));
  assert(!get(v,'month').length);
  v.closet={items:[{id:'small',state:'packed',ship:'road'}]};
  assert(!bulletinStock(v,'small'));assert(!bulletinStock(v,'__proto__'));
 }
 // A grouped third miss and its bell share one read. The fourth week and a
 // reordered plan must remain quiet. The first successful order has its own receipt.
 {
  const v=start();nyChooseBroker(v,2);
  for(const i of [0,2])assert(nySet(v,i,10000n));
  sleep(v,14);assert(!get(v,'miss').length);
  nyPlan(v,0,'down');
  sleep(v,7);
  const misses=get(v,'miss');assert.equal(misses.length,1);
  assert.equal(misses[0].data.ids,'02');assert.equal(misses[0].bell,'nyasa-02');
  readThread(v,misses[0].thread,misses[0].seq);
  assert(v.notices.list.find(n=>n.key==='nyasa-02').read);
  sleep(v,7);assert.equal(get(v,'miss').length,1);
  for(const i of [0,2])assert(nySet(v,i,1n));
  assert(!get(v,'auto').length);sleep(v,7);
  assert.equal(get(v,'auto').length,1);
  assert.equal(v.nyasa.plans[0].missed,0);
  sleep(v,7);assert.equal(get(v,'auto').length,1);
 }
 // Same cash and market history across all three desks. The month closes on
 // Jan 31, determined solely by gameStart and day, including manual trades.
 for(const broker of [1,2,3]){
  const v=start('2027-01-28',300);
  nyChooseBroker(v,broker);
  assert(nyConfirm(v,nyQuote(v,2,'buy',100n)));
  sleep(v,2);
  assert(!get(v,'auto').length);
  assert(nyConfirm(v,nyQuote(v,2,'sell',3n*nyUnit)));
  sleep(v,2);
  assert.equal(gameDate(v),'2027-02-01');
  const m=get(v,'month');
  assert.equal(m.length,1);
  const q=m[0].data;
  assert.equal(q.month,'2027-01');
  assert.equal(BigInt(q.profit),nyProfit(v));
  assert.equal(q.put,'100');assert.equal(q.initial,'0');
  const before=copy(q);
  sleep(v);assert.deepEqual(q,before);
  assert.equal(get(v,'month').length,1);
 }
 {
  const v=start('2027-03-03',359);
  nyChooseBroker(v,1);
  assert(nyConfirm(v,nyQuote(v,2,'buy',240n)));
  assert.equal(bulletinRentTier(v),1);
  v.budget.coins=120;assert.equal(bulletinRentTier(v),2);
  v.nyasa.funds[2].price='9999999';assert.equal(bulletinRentTier(v),1);
  v.nyasa.funds[2].price='10000000';
  const change=n=>{v.nyasa.funds[2].change=n;v.nyasa.funds[3].change=n;bulletinMarket(v,gameDate(v))};
  change(1200);change(1200);assert.equal(get(v,'move').length,1);
  assert.deepEqual(get(v,'move')[0].data.changes,[[2,1200]]);
  v.day++;v.nyasa.day=v.nyasa.settled=v.day;change(-900);assert.equal(get(v,'move').length,2);
  assert.equal(get(v,'rent').length,1);
  const old=copy(v);
  delete old.bulletins;delete old.inbox;
  assert(restoreBulletins(old));assert(!syncBulletins(old));assert(!old.inbox);
  old.bulletins.move=[null];assert(!validBulletins(old));
 }
 console.log('PASS　SNS４媒体・素材選択・反響・テレビ・週刊便り・積立・変動・月報・FIRE・復元');
}
const screen={};
const context={assert,console,screen,started:true,fromTitle:false,trial:false,phoneSheet:null,phoneTrail:[],popup:{},
 esc:String,heading:String,btn:(id,label)=>'<button data-act="'+id+'">'+label+'</button>',
 display:(name,body)=>Object.assign(screen,{name,body})};
context.financeCommit=fn=>fn(context.s)!==false;
vm.runInNewContext([...modules.map(read),'('+check.toString()+')()'].join('\n'),context);
