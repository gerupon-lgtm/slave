// News follows the simulated calendar. Keep a cursor, not another ledger:
// opening a letter must never simulate a view, a market tick or a purchase.
const bulletinMedia=['nyatter','nyansta','nyacktok','nyatube'];
const bulletinTags=['箱が本体','寝相選手権','ごはん待ち','とろける休日','ただいまの顔','うちの小さな発見'];
const bulletinProfitSteps=[10,100,500,1000,5000,10000];
function bulletinProfitTier(v){
 const profit=nyProfit(v);
 return bulletinProfitSteps.filter(n=>profit>=BigInt(n)*nyScale).length;
}
function bulletinRentTier(v){
 if(!fireEmployed(v))return 0;
 const x=fireProjection(v);
 return x.cashDays>=60n&&x.totalDays>=180n?2:x.cashDays>=30n&&x.totalDays>=90n?1:0;
}
function validBulletins(v){
 const b=v.bulletins;
 if(b===undefined)return true;
 const count=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 return !!b&&typeof b==='object'&&Object.keys(b).length===(b.videoDay===undefined?8:9)&&
  (b.videoDay===undefined||count(b.videoDay,v.day))&&
  count(b.day,v.day)&&b.day>0&&count(b.week,5000000)&&count(b.sent,2)&&
  count(b.profit,bulletinProfitSteps.length)&&count(b.rent,2)&&typeof b.first==='boolean'&&
  Array.isArray(b.move)&&b.move.length===nyFunds.length&&b.move.every(d=>[-1,0,1].includes(d))&&
  (b.lastGood===''||typeof b.lastGood==='string'&&Object.hasOwn(goodsCatalog,b.lastGood));
}
// Check saved receipts against the format of their sender. A deleted post or
// a back issue older than 12 weeks is still a valid receipt, so these checks
// do not require the original content to be present in today's game.
function validBulletinLetter(m){
 if(!m||m.mine!==false||!Number.isSafeInteger(m.day)||m.day<1||typeof m.id!=='string'||!m.id)return false;
 const d=m.data;
 if(m.source==='peer')return d===null&&m.thread==='peer'&&m.bell==='nyain'&&m.topic===''&&
  m.id.startsWith('peer-')&&companyDate(m.id.slice(5));
 if(!d||typeof d!=='object'||Array.isArray(d)||typeof d.kind!=='string'||m.topic!==m.id||
  d.kind!=='miss'&&m.bell!=='')return false;
 const fields=(...names)=>Object.keys(d).length===names.length+1&&names.every(k=>Object.hasOwn(d,k));
 const positive=n=>Number.isSafeInteger(n)&&n>0;
 const official=m.source==='official',peer=d.peer===true?['peer']:[];
 if(d.kind==='post'){
  if(!bulletinMedia.includes(m.source)||!fields('post')||!positive(d.post)||m.thread!=='post-'+d.post)return false;
  if(m.id===m.thread+'-first')return m.day===2;
  return m.source==='nyacktok'?m.id===m.thread+'-comment':
   m.id.startsWith(m.thread+'-reach')&&/^[1-9]\d*$/.test(m.id.slice(m.thread.length+6));
 }
 if(m.thread!==m.id)return false;
 if(d.kind==='trend')return fields('channel','tag',...peer)&&/^trend-\d+$/.test(m.id)&&
  Number.isInteger(d.tag)&&d.tag>=0&&d.tag<bulletinTags.length&&
  (official?d.channel===3:m.source==='nyatter'&&d.channel===0&&!peer.length);
 if(official){
  if(d.kind==='tv')return fields('post',...peer)&&positive(d.post)&&m.id==='broadcast-'+d.post;
  if(d.kind==='press')return fields('week')&&companyDate(d.week)&&nyMonday(d.week)===d.week&&m.id==='paper-'+d.week;
  if(d.kind==='goods')return fields('product')&&typeof d.product==='string'&&Object.hasOwn(goodsCatalog,d.product)&&/^goods-\d+$/.test(m.id);
  return false;
 }
 if(m.source!=='nyasa')return false;
 const amount=x=>typeof x==='string'&&/^(0|[1-9]\d*)$/.test(x);
 if(d.kind==='auto')return fields()&&m.id==='auto-first';
 if(d.kind==='miss')return fields('ids')&&typeof d.ids==='string'&&/^[0-4]{1,5}$/.test(d.ids)&&
  [...new Set(d.ids)].sort().join('')===d.ids&&m.id==='miss-'+m.day&&m.bell==='nyasa-'+d.ids;
 if(d.kind==='rent')return fields('tier','cash','total')&&[1,2].includes(d.tier)&&m.id==='rent-'+d.tier&&
  amount(d.cash)&&amount(d.total)&&BigInt(d.cash)>=BigInt(30*d.tier)&&
  BigInt(d.total)>=BigInt(90*d.tier)&&BigInt(d.total)>=BigInt(d.cash);
 if(d.kind==='move'){
  const rows=d.changes;
  return fields('changes')&&m.id==='move-'+m.day&&Array.isArray(rows)&&positive(rows.length)&&rows.length<=nyFunds.length&&
   rows.every(x=>Array.isArray(x)&&x.length===2&&Number.isInteger(x[0])&&x[0]>=0&&x[0]<nyFunds.length&&
    Number.isInteger(x[1])&&x[1]!==0&&Math.abs(x[1])<=10000)&&new Set(rows.map(x=>x[0])).size===rows.length;
 }
 if(d.kind==='profit')return fields('profit')&&amount(d.profit)&&BigInt(d.profit)>0n&&
  bulletinProfitSteps.some((_,i)=>m.id==='profit-'+(i+1));
 if(d.kind==='month')return fields('month','initial','end','put','back','profit')&&
  typeof d.month==='string'&&companyDate(d.month+'-01')&&m.id==='month-'+d.month&&
  [d.initial,d.end,d.put,d.back].every(amount)&&typeof d.profit==='string'&&
  d.profit===String(BigInt(d.end)-BigInt(d.initial)+(BigInt(d.back)-BigInt(d.put))*nyScale);
 return false;
}
function restoreBulletins(v){
 if(!validBulletins(v))return false;
 if(!v.gameStart||!v.nyasa||v.bulletins)return true;
 // Existing portfolios and past successes are not a backlog of new messages.
 const a=v.nyasa;
 v.bulletins={day:v.day,week:socialWeek(gameDate(v)),sent:0,profit:bulletinProfitTier(v),
  rent:a.ordered?bulletinRentTier(v):0,first:!!a.count,move:nyFunds.map(()=>0),lastGood:''};
 return true;
}
// A stable subset of that post's viewers. This is display-only, never pay.
function bulletinLikes(views){return Math.floor(views/12)}
function bulletinSocialGain(v,p,before){
 if(!v.gameStart||v.day===1||p.status!=='public'||p.views<=before)return;
 const c=p.channel;
 let badge,text;
 if(c===2){
  if(before||!p.comment)return;
  badge='comment';text='動画に初コメントが届きました！';
 }else{
  const metric=c===1?bulletinLikes:x=>x;
  const levels=c===1?[10,1000,10000,100000]:[1000,10000,100000,1000000,10000000];
  // A spike can cross several thresholds at once. Deliver only the highest.
  const level=levels.filter(n=>metric(before)<n&&metric(p.views)>=n).at(-1);
  if(!level)return;
  const number=level>=10000?level/10000+'万':String(level);
  badge='reach'+level;
  text=c===1?'写真に'+metric(p.views).toLocaleString('ja-JP')+'件のいいね！':
   c===3?'動画が'+number+'回再生を突破！':'投稿が'+number+'ビューに到達！';
 }
 const thread='post-'+p.id,id=thread+'-'+badge;
 pushLetter(v,{id,thread,topic:id,source:bulletinMedia[c],title:socialMedia[c].name,text,data:{kind:'post',post:p.id}});
}
// Defer the welcome post's first receipt until morning. Use actual reactions
// and keep one thread even if the post already crossed a milestone.
function arrivalReaction(v){
 if(v.day!==2)return;
 const p=v.social?.posts.find(x=>x.day===1&&x.status==='public'&&x.views>0);
 if(!p)return;
 const thread='post-'+p.id;
 if(v.inbox?.items.some(m=>m.thread===thread))return;
 bulletinSocialGain(v,p,0);
 if(!p.comment||v.inbox?.items.some(m=>m.thread===thread))return;
 const id=thread+'-first';
 pushLetter(v,{id,thread,topic:id,source:bulletinMedia[p.channel],title:socialMedia[p.channel].name,
  text:'投稿にコメントが届きました。',data:{kind:'post',post:p.id}});
}
function bulletinOfficial(v,id,title,text,data,topic=id){
 const b=v.bulletins;
 if(b.sent>=2)return false;
 // Don't follow an unopened feature with another one next week.
 const last=v.inbox?.items.findLast(m=>m.source==='official'&&m.data?.kind===data.kind);
 if(data.kind!=='tv'&&last&&!last.read&&v.day-last.day<10)return false;
 if(!pushLetter(v,{id,topic,title,text,data,source:'official'}))return false;
 b.sent++;
 return true;
}
function bulletinTrend(v,television=false){
 const b=v.bulletins,tag=socialTrend(gameDate(v)),topic='trend-'+b.week;
 const text='「#'+bulletinTags[tag]+'」が話題です';
 const channel=television||b.week%2===0?3:0;
 const data={kind:'trend',channel,tag};
 if(channel===3)return bulletinOfficial(v,topic,'ニャーチューブ',text,data);
 return pushLetter(v,{id:topic,topic,title:socialMedia[0].name,text,source:'nyatter',data});
}
function bulletinPeerShare(v,a){
 if(!v.bulletins)return;
 // Retain only the timing. Neither the message nor the privately shared
 // video goes into the public composer or its default selection.
 delete v.bulletins.videoDay;
 if(a?.type!=='video')return;
 const ref=a.source==='camera'?'w'+a.m.id:'a'+(v.diary.album.indexOf(a.m)+1);
 if(!v.social?.posts.some(p=>p.status==='public'&&p.refs.includes(ref)))v.bulletins.videoDay=v.day;
}
function bulletinPeerTrend(v){
 const b=v.bulletins,p=v.company?.peer,sent=b.videoDay;
 delete b.videoDay;
 if(sent!==v.day-1||!p?.spoken||p.mode!=='on'||p.share?.type!=='video'||p.pending||
  v.social?.posts.some(post=>post.status==='public'&&post.day>=sent))return false;
 const id='trend-'+b.week,tag=socialTrend(gameDate(v));
 return pushLetter(v,{id,topic:id,source:'official',title:companyPeer(v),
  text:(companyGender(v)?'先輩、':'')+'あの動画、投稿しないんですか？',data:{kind:'trend',channel:3,tag,peer:true}});
}
function holidayTelecast(v,post){
 if(!v.gameStart||!restoreBulletins(v)||!v.bulletins)return false;
 if(!post)return bulletinTrend(v,true);
 const p=socialPost(v,post.id);
 if(!p||p.status!=='public'||p.channel!==3||p.views<1000)return false;
 const id='broadcast-'+p.id;
 const peer=v.company?.peer;
 if(peer?.spoken&&peer.mode==='on'){
  return pushLetter(v,{id,topic:id,source:'official',title:companyPeer(v),
   text:'御殿に出てましたね！ あの動画、見ましたよ。',data:{kind:'tv',post:p.id,peer:true}});
 }
 return bulletinOfficial(v,id,'ニャーチューブ','「ニャーチューブ御殿」で紹介！',{kind:'tv',post:p.id});
}
function bulletinStock(v,id){
 return typeof id==='string'&&Object.hasOwn(goodsCatalog,id)&&!goodsOwned(goodsCloset(v),id)&&
  !pendingDeliveries(v).some(p=>p.id===id);
}
function bulletinShop(v){
 const b=v.bulletins;
 // Rotate a small selection. Don't prompt a player to re-order the one item left.
 const goods=Object.keys(goodsCatalog).filter(id=>id!==b.lastGood&&bulletinStock(v,id));
 if(!goods.length)return;
 const id=goods[b.week%goods.length],name=goodsCatalog[id][1];
 const text=goodsSlot(id)==='tower'?'大きな箱で届く、猫タワー特集':name+'で、うちの子はどう遊ぶ？';
 if(bulletinOfficial(v,'goods-'+b.week,'ニャマゾン',text,{kind:'goods',product:id}))b.lastGood=id;
}
function bulletinPress(v,issue){
 if(!issue||issue.read)return false;
 const id='paper-'+issue.week,i=issue.story%5;
 return bulletinOfficial(v,id,'週刊ニャーサ経済ニュース',nyFunds[i].short+'の今週の話題',
  {kind:'press',week:issue.week});
}
function bulletinDirect(v,id,text,data,bell){
 const letter={id,topic:id,title:'NYASA',source:'nyasa',text,data};
 if(bell)letter.bell=bell;
 return pushLetter(v,letter);
}
function bulletinMonth(v,date){
 const prior=gameDate(v,v.day-1),month=prior.slice(0,7);
 if(month===date.slice(0,7)||!v.nyasa.days.length)return;
 const period=nyPeriod(v,Number(prior.slice(-2)));
 if(!period.initial&&!period.put&&!period.back&&!nyasaValue(v))return;
 // nyasa.days closes the game date just slept through, before the next morning's
 // manual trades. Freeze the exact amounts so that rereading cannot revalue them.
 const data={kind:'month',month,initial:String(period.initial),end:String(nyasaValue(v)),
  put:String(period.put),back:String(period.back),profit:String(period.profit)};
 bulletinDirect(v,'month-'+month,Number(month.slice(-2))+'月の運用レポートが届きました',data);
}
function bulletinMarket(v,date){
 const a=v.nyasa,b=v.bulletins;
 if(!a.ordered||a.settled!==v.day)return;
 if(a.count&&!b.first){
  const row=a.trades.find(x=>x[2]==='auto');
  if(row&&row[0]===v.day)bulletinDirect(v,'auto-first','初めての積立が完了しました！',{kind:'auto'});
  b.first=true;
 }
 const rows=a.trades.slice(-10).filter(t=>t[0]===v.day);
 const ids=a.plans.filter(p=>p.missed===3&&rows.some(x=>x[1]===p.i&&x[2]==='miss')).map(p=>p.i).sort().join('');
 if(ids)bulletinDirect(v,'miss-'+v.day,'積立を３回見送りました',{kind:'miss',ids},'nyasa-'+ids);
 const tier=bulletinProfitTier(v),rent=bulletinRentTier(v);
 if(tier>b.profit){
  b.profit=tier;
  const n=bulletinProfitSteps[tier-1];
  bulletinDirect(v,'profit-'+tier,'通算の運用益が'+n+'コインに到達！',{kind:'profit',profit:String(nyProfit(v))});
 }
 if(rent>b.rent){
  b.rent=rent;
  const q=fireProjection(v);
  bulletinDirect(v,'rent-'+rent,'家賃'+(rent===2?'半年':'３か月')+'分の目安に届きました',
   {kind:'rent',tier:rent,cash:String(q.cashDays),total:String(q.totalDays)});
 }
 bulletinMonth(v,date);
 // The displayed day-over-day change is pre-distribution. Exclude new positions
 // bought at this morning's price. Summarize correlated moves in one letter.
 const changes=[];
 a.funds.forEach((f,i)=>{
  const added=rows.filter(x=>x[1]===i&&['auto','reinvest'].includes(x[2])).reduce((n,x)=>n+BigInt(x[4]),0n);
  const move=BigInt(f.units)>added&&Math.abs(f.change)>=200?Math.sign(f.change):0;
  if(move&&b.move[i]!==move)changes.push([i,f.change]);
  b.move[i]=move;
 });
 if(changes.length){
  changes.sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
  const [i,n]=changes[0];
  bulletinDirect(v,'move-'+v.day,nyFunds[i].short+'が前日比'+bulletinChange(n),{kind:'move',changes});
 }
}
function bulletinChange(n){return (n>0?'＋':'−')+(Math.abs(n)/100).toFixed(2)+'％'}
function syncBulletins(v){
 if(!v.gameStart||!v.nyasa||v.nyasa.settled!==v.day)return false;
 if(!v.bulletins){restoreBulletins(v);return true}
 const b=v.bulletins;
 if(b.day>=v.day)return false;
 const date=gameDate(v),week=socialWeek(date);
 if(b.week!==week){b.week=week;b.sent=0}
 b.day=v.day;
 bulletinMarket(v,date);
 if(bulletinPeerTrend(v))return true;
 // No additional onboarding on arrival day. The first week's invitation can
 // also start midweek. Other days stay quiet unless something really happened.
 const dow=new Date(date+'T00:00:00Z').getUTCDay();
 // On the first morning back, give a real reply priority over a generic tag.
 if(v.day===2&&v.inbox?.items.some(m=>m.data?.kind==='post'))return true;
 if(v.day===2||dow===6)bulletinTrend(v);
 else if(dow===1){
  const issue=v.nyasa.news[0];
  if(issue?.week===date&&!b.move[issue.story%5])bulletinPress(v,issue);
 }else if(dow===4&&week%2!==0)bulletinShop(v);
 return true;
}
