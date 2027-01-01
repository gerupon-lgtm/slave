// Run the validation-only entry points without a browser, filesystem writes,
// settings, or a storage API. The models, menu builders and transactions are real.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const files=['company','watch','calendar','social','offer','fan-mail','privacy','nyasa','fire','finance',
 'work','living','cat-appearance','jigsaw','claws','match','housing','goods','room-stories','quiz','guests',
 'moments','daily','model','kitchen','clinic','finance-ui','work-ui','company-ui','calendar-ui','social-ui',
 'offer-ui','watch-ui','privacy-ui','nyasa-ui','fire-ui','economy-checks'];
const read=f=>fs.readFileSync(__dirname+'/src/'+f+'.js','utf8');
const ui=read('ui'),helpers=ui.slice(ui.indexOf('const esc='),ui.indexOf('function stopShortSounds'));
const harness=`
let s=fresh('お留守番'),normal=s,currentCheck=null,trial=null,menu='',testEdition=true;
const blocked=false,settings=Object.freeze({sound:true}),popup={open:false,html:'',querySelectorAll(){
 return [...this.html.matchAll(/data-act="([^"]+)"/g)].map(m=>({dataset:{act:m[1]}}));
}};
function display(type,html){menu=type;popup.open=true;popup.html=html}
function $(id){return null}
function save(){throw Error('A validation event tried to save')}
`;
function verify(){
 const list=[],copy=v=>JSON.parse(JSON.stringify(v)),original=copy(normal);
 const expect={
  wallet:['finance','自動振り分け'],earnings:['finance','初めて下僕の月収を超えた'],
  leave:['work','勤務予定・有休'],study:['work','受験できます'],promotion:['work','課長'],watch:['watch','仕事に戻る'],
  camera:['watch','写真と動画'],video:['social','残り <b>120分'],awards:['social','段ボールの盾'],
  house:['offer','第２号の開発'],meeting:['offer','この日の有休を申請'],cm:['offer','監督と確認'],
  warning:['privacy','連絡を読む'],move:['social','費用を確認する'],
  nyasa:['nyasa','連続見送り 3回'],sell:['nyasa','全世界猫式'],
  retire:['fire','退職して初めての朝'],crash:['fire','投信 240 → 168'],fire:['fire','復職で不足分を免除する']
 };
 addEconomyChecks((id,name,hint,setup)=>list.push({id,name,hint,setup}));
 assert.deepEqual(list.map(x=>x.id),Object.keys(expect).map(x=>'eco-'+x));
 assert(!openEconomyCheck('eco-wallet'));
 s=fresh('もなか');
 assert(chooseStart(s,'2027-01-02')); // Saturday
 assert.match(overnightSummary(),/翌朝の差引　＋6コイン.*基本給（休日も満額） ＋8　家賃 −2/);
 assert(tomorrow(s,true));cashMornings();
 assert.match(popup.html,/01\/02（土） 1日目　＋6コイン/);
 cashMornings(1);
 assert.match(popup.html,/16 → 22コイン/);
 assert.match(popup.html,/給与（1日分）<\/span><b class="income">＋8コイン/);
 assert.match(cashRows([[1,1,'2026-12-31','salary',7,'給与（遅刻15分 −1）',0]]),/給与（遅刻15分 −1）.*＋7コイン/);
 s=normal;
 for(const item of list){
  try{
   const key=item.id.slice(4),[target,label]=expect[key];
   assert(item.name&&item.hint);
   const v=fresh('もなか');v.life.pause=30;v.life.birdIn=-1;
   v.cat={x:168,y:238};v.p={x:211,y:232};item.setup(v);
   assert.equal(v.scene,'room');assert(valid(copy(v)),'bad initial snapshot');
   currentCheck=item;trial=JSON.stringify(v);s=normal;
   assert(!openEconomyCheck(item.id));s=copy(v);testEdition=false;
   assert(!openEconomyCheck(item.id));testEdition=true;
   assert(!openEconomyCheck('eco-unknown'));assert(!openEconomyCheck('eco-other'));
   assert(openEconomyCheck(item.id));assert.equal(menu,target);
   assert(popup.html.includes(label),label);assert.deepEqual(s,copy(v));
   if(key==='wallet'){
    assert.match(popup.html,/家賃 2コインを残すと 6コイン/);
    assert.equal(coinsOnHand(s),38);assert(tomorrow(s,true));
    assert.equal(s.finance.pockets[0].coins,24);assert(!s.finance.rules[0].active);
    cashHistory();
    assert.match(popup.html,/給与（1日分）<\/span><b class="income">＋8コイン/);
    assert.match(popup.html,/家賃<\/span><b class="bill">−2コイン/);
   }
   if(key==='earnings'){
    const x=monthlyIncome(s,s.finance.first[0].date);assert.equal(x.salary,8);assert.equal(x.cats[0].total,16);
   }
   if(key==='leave'){
    assert.equal(workInfo(s).leave,1);assert(planLeave(s,s.day+1,'cat'));assert.equal(workInfo(s).tomorrow,'有休');assert(tomorrow(s,true));assert.equal(workInfo(s).tomorrow,'休日');
   }
   if(key==='promotion'){
    assert.equal(workInfo(s).bonus,24);assert(tomorrow(s,true));assert.equal(workInfo(s).rank,'課長');
   }
   if(key==='watch'){
    assert.equal(s.watch.shift.request,'');assert.equal(watchNow(s.watch.shift).event,'roll');
    assert(!watchRemote(s,'no'));assert(workChange(s,'finish'));assert.equal(s.watch.media.length,2);
   }
   if(key==='camera'){
    assert(watchHas(s,'pc'));assert.equal(s.watch.media.length,2);
    assert(s.watch.media.every(m=>m.video&&m.frames.length>1));
   }
   if(key==='video'){
    const id=s.social.drafts[0].id;socialAction('social-time-'+id);socialAction('social-spend-'+id+'-120-120');
    assert.equal(s.social.drafts[0].left,0);assert.equal(workInfo(s).remaining,60);
   }
   if(key==='awards'){
    assert(fanUnread(s)>=2);assert(s.social.channels[3].certified);
    socialAction('social-gift-3-0-receive');assert.equal(s.social.channels[3].awards[0].state,'kept');
   }
   if(key==='house'){assert.equal(s.offer.current.outcome,'broken');assert(offerStop(s))}
   if(key==='meeting'){
    assert(!offerLastChance(s));assert(!offerSchedule(s,'accept'));
    assert(planLeave(s,s.day+1));assert(tomorrow(s,true));assert(offerLastChance(s));assert(offerSchedule(s,'accept'));
   }
   if(key==='cm'){
    assert(offerTry(s,'finish'));assert(offerApprove(s));
    for(let n=0;n<3;n++)assert(tomorrow(s,true));
    assert.equal(s.offer.history[0].reason,'released');
   }
   if(key==='warning'){assert(privacyRead(s));assert.equal(s.privacy.pair.length,2)}
   if(key==='move'){
    assert.equal(availableSocial(s),3);const d=s.social.drafts[0];
    assert.equal(privacyPreview(s,d).kind,'confirm');assert.equal(d.left,0);
    const other=copy(s);
    assert(!socialPublish(other,d.id,()=>.3,'full'));assert.deepEqual(other,s);
    assert(socialPublish(other,d.id,()=>.3,{confirm:true,sns:3,sources:[{id:0,amount:4}]}));
    assert.equal(moveReserve(other),4);assert.equal(other.finance.reserve.social,3);
    assert(tomorrow(other,true));assert(privacyDue(other));assert(valid(copy(other)));
    assert(socialPublish(s,d.id,()=>.3,'crop'));assert(!privacyRequired(s));
   }
   if(key==='nyasa'){
    assert.equal(s.nyasa.count,6);assert.equal(s.nyasa.total,'12');
    assert.equal(wallet(s).coins,dwelling(s).rent);assert.equal(s.finance.pockets[0].coins,0);
    assert(s.notices.list.some(n=>n.key==='nyasa-0'));assert(nyPlan(s,0,'up'));
   }
   if(key==='sell'){
    const q=fireProjection(s);assert.equal(q.cashDays,30n);assert.equal(q.totalDays,90n);
    assert(nyConfirm(s,nyQuote(s,1,'sell',12n*nyUnit)));assert.equal(wallet(s).coins,180);
   }
   // Q44 / T429–431. All three start with the same household and career.
   if(['retire','crash','fire'].includes(key)){
    assert.equal(s.name,'もなか');assert.equal(s.coatId,defaultCoat);assert.equal(s.nature,'patient');
    assert.equal(homeId(s),'studio');assert.equal(dwelling(s).rent,2);assert.equal(workInfo(s).salary,0);
    assert.equal(workInfo(s).service,23);assert.equal(workInfo(s).rank,'主任');assert.equal(livingBonus(s),0);
    assert.equal(workInfo(s).remaining,480);assert.equal(s.nyasa.plans.length,0);
   }
   if(key==='retire'){
    assert.equal(s.day,s.fire.since);assert.equal(fireProjection(s).totalDays,180n);
    for(const [n,part] of [[1,'靴を履かない私'],[3,'枕をたたく'],[10,'ひなたを分け合う'],[30,'机の横']]){
     while(s.day<s.fire.since+n-1)assert(tomorrow(s,true));
     const entry=s.log.find(x=>x.startsWith(s.day+'日目　')&&x.includes(part));
     assert(entry);assert(popup.html.includes(entry.slice(entry.indexOf('　')+1)));
     assert.equal(workInfo(s).remaining,480);assert(valid(copy(s)));
    }
    assert.equal(JSON.parse(trial).day,s.fire.since);
   }
   if(key==='crash'){
    const q=fireProjection(s);
    assert.equal(q.cash,120n);assert.equal(q.cashDays,60n);assert.equal(q.totalDays,144n);
    assert.equal(q.invested,168n*nyScale);assert.equal(nyProfit(s),-72n*nyScale);
    assert.equal(s.nyasa.funds[2].change,-3000);assert.equal(s.nyasa.days.at(-1)[0],String(q.invested));
    assert.match(popup.html,/現金 104　合計 272/);assert.match(popup.html,/52 日、売却込みで 136 日分/);
    const held=copy(s);
    for(let i=0;i<7;i++)assert(payCoins(held,dwelling(held).rent,'家賃','rent'));
    assert(livingBuy(held,'fish'));assert.equal(wallet(held).coins,104);assert(valid(held));
    assert.equal(fireProjection(held).cashDays,52n);assert.equal(fireProjection(held).totalDays,136n);
    nyasaAction('nyasa-assets');assert.equal(menu,'nyasa');assert.match(popup.html,/ニャスダック100/);
    assert(nyConfirm(s,nyQuote(s,2,'sell',24n*nyUnit)));assert.equal(wallet(s).coins,288);
    assert.equal(nyasaValue(s),0n);
   }
   if(key==='fire'){
    assert(fireNeedsHelp(s));assert.equal(wallet(s).coins,0);assert.equal(nyasaValue(s),0n);
    assert(!tomorrow(s,true));fireAction('fire-help-2');assert(tomorrow(s,true));
    assert.equal(s.fire.help,2);assert.equal(workInfo(s).remaining,360);
    assert.equal(wallet(s).coins,0);assert(valid(copy(s)));
    s=JSON.parse(trial);assert(openEconomyCheck(item.id));
    fireAction('fire-return');assert.match(popup.html,/主任に復職/);
    fireAction('fire-book-2');assert(tomorrow(s,true));
    assert.equal(workInfo(s).rank,'主任');assert.equal(workInfo(s).place,'在宅');
    assert.equal(workInfo(s).remaining,180);assert.equal(wallet(s).coins,0);
    assert(workChange(s,'start'));assert(workChange(s,'finish'));assert(tomorrow(s,true));
    assert.equal(wallet(s).coins,8);assert.equal(workInfo(s).service,24);
   }
   assert(valid(copy(s)),'bad restored snapshot after first action');
   assert.deepEqual(normal,original);assert.equal(settings.sound,true);
   s=normal;trial=currentCheck=null;
  }catch(error){console.error(item.id);throw error}
 }
 console.log('Economy checks: 18 isolated rooms, direct menus, Q44 retirement, actions, validation and restore OK');
}
vm.runInNewContext([...files.map(read),helpers,harness,'('+verify.toString()+')()'].join('\n'),{assert,console});
