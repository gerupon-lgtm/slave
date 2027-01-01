// A stable slot identifies each visitor. Names and addresses can change independently.
const guestNames=['友達','親友','幼なじみ','大将','お嬢','ご近所さん','せんせい','はかせ','マダム','シロネコ急便','YouberEats','ニャマゾン'];
const guestKeys=['friend','best','childhood','chef','lady','neighbor','teacher','inventor','madam','parcel','food','box'];
const guestHomes={
 studio:['ジャージの若者','実家のみかん、食べる？','もう自分でむいてる。'],
 one:['パン作りが趣味の人','パン、焼きすぎちゃって。','部屋が焼きたての香り。'],
 two:['世話焼きの人','卵の特売、あと１時間よ！','今からなら間に合うか。'],
 garden:['地元の大先輩','漬物をどうぞ。昔ここはね……','お茶をもう一杯いれよう。'],
 loft:['夜更かしの自由人','これ、何かに使えると思って。','で、どっちが上？'],
 house:['家庭菜園が趣味の人','今朝採れたきゅうり、どうぞ！','今夜はきゅうり尽くしだ。']
};
const guestOutcomes={slipNote:'玄関先の不在票を取った。',apart:'離れたまま見送った。',near:'猫の方から寄ってきた。',flee:'手を伸ばすと逃げた。',slip:'抱っこから抜け出した。',hug:'抱っこでくつろいだ。',drop:'玄関先で受け取った。'};
function guestRecord(type){
 return {type,name:'',gifts:Math.random()<.5,count:0,bond:0,history:[]};
}
function ensureGuests(v){
 if(v.guests)return v.guests;
 const pool=[0,1,2,3,4,5];
 const people=guestNames.map((_,i)=>guestRecord(i<6?pool.splice(Math.floor(Math.random()*pool.length),1)[0]:i));
 return v.guests={people,past:[],next:0,seed:Math.floor(Math.random()*100000),seen:0};
}
// The existing uniform 0..99999 seed gives each of the eight casts equal weight.
// No changes to saved identities, names, behavior types or the random stream.
function visitPerson(v,a){return a.colleague?v.guests.colleague:v.guests.people[a.i]}
function guestFemale(v,i){
 if(v.visit?.colleague&&i===v.visit.i&&companyGender(v))return companyGender(v)==='female';
 return !!((v.guests.seed>>i)&1)}
function guestName(v,i){return v.visit?.colleague&&i===v.visit.i?companyPeer(v):v.guests?.people[i]?.name||guestNames[i]}
function changeGuest(v,i,value){
 if(!Number.isInteger(i)||i<0||i>=3||typeof value!=='string')return false;
 const name=value.trim();
 if(!guestNameOK(name))return false;
 ensureGuests(v).people[i].name=name;
 return true;
}
const guestNameOK=n=>typeof n==='string'&&n.length<=12&&!/[<>\u0000-\u001f]/.test(n);
function guestMove(v){
 const book=ensureGuests(v),old=book.people[5];
 book.past.push({home:homeId(v),day:v.day,person:old});
 book.people[5]=guestRecord(old.type);
 book.next=v.day+3;delete book.paper;
 // The replacement neighbor cannot greet us at the old address.
 if(book.bell?.i===5){delete book.bell;book.seen=v.day}
 note(v,'来客　出発前、ご近所さんが立派な包みを持って猫にお別れに来た。');
}
// The doorbell is stable for the game day, including after a reload.
function atDoor(v){
 const bell=v.guests?.bell;
 return bell?.day===v.day?bell.i:scheduledVisitor(v);
}
function scheduledVisitor(v){
 const b=v.guests;
 if(!b||v.day<2||b.seen===v.day)return -1;
 // Restore the two parcel days without moving the nine visitors or the quiet days.
 const options=[0,0,1,1,1,1,2,2,3,3,4,4,5,5,5,5,6,7,8,9,9];
 if(b.next===v.day)return 5;
 const i=options[(b.seed+v.day*11)%28]??-1;
 // In the mountains, fewer drop-ins. Keep promised visits and deliveries.
 if(v.budget?.rural&&i<9&&(v.day+b.seed)%3===0)return -1;
 // Only thin unscheduled visitors after a holiday when someone actually
 // came. Use a separate stable bit so a reload cannot reroll the door.
 if(i>=0&&i<9&&b.lastHolidayGuest===v.day-1&&guestDayOff(v)&&
    Math.imul(b.seed^Math.imul(v.day,7919),0x9e3779b1)<0)return -1;
 return i===5&&b.next>v.day?-1:i;
}
function guestDayOff(v){
 return !!v.work&&workRest(v.work)&&!['off','return'].includes(v.fire?.mode);
}
function rememberHolidayGuest(v,i){
 if(i<9&&v.guests.next!==v.day&&guestDayOff(v))v.guests.lastHolidayGuest=v.day;
}
// Use the saved household and day, not the frame count or a fresh random
// draw. Changing work plans can move the visit, never change the visitor.
const guestHours=[
 [[600,710],[840,990],[1020,1140]], // friends
 [[660,715],[1020,1100]],          // chef, before a meal
 [[570,695],[960,1070]],           // neighbour
 [[630,705],[810,955],[990,1100]]  // other callers
];
const deliveryWindows=[[540,720,'午前中（9〜12時）'],[840,960,'午後（14〜16時）'],[960,1080,'夕方（16〜18時）']];
function guestArrivalAt(v,i){
 const key=v.guests.seed+Math.imul(v.day,7919);
 const draw=(Math.imul(key^(key>>>16),0x9e3779b1)>>>0)/4294967296;
 // A courier keeps the same route even if the owner changes workplaces.
 if(i===9){
  const pick=draw*deliveryWindows.length,index=Math.floor(pick),[from,to]=deliveryWindows[index];
  return from+Math.floor((pick-index)*(to-from));
 }
 const w=v.work;
 if(w&&(w.phase==='done'?w.engaged:workInfo(v).duty)){
  // Let the owner get home and read the notices, even after overtime.
  const home=1080+(workPlace(w)==='出社'?30:0)+(w.job==='overtime'?w.minutes:0);
  return home+5+Math.floor(draw*21);
 }
 const bands=guestHours[i<=2?0:i===3?1:i===5?2:3];
 const pick=draw*bands.length,slot=Math.floor(pick),[from,to]=bands[slot];
 return from+Math.floor((pick-slot)*(to-from+1));
}
function parcelForecast(v){
 if(scheduledVisitor(v)!==9||v.guests.bell?.i===9)return '';
 const time=guestArrivalAt(v,9);
 return deliveryWindows.find(([start,end])=>time>=start&&time<end)[2];
}
function slipAtDoor(v){
 return v.guests?.leftAtDoor===9||!!v.guests?.queue?.includes(9);
}
function courierNotices(v){
 if(!v.gameStart)return false;
 const changed=setNotice(v,'courier',!!parcelForecast(v));
 return setNotice(v,'slip',slipAtDoor(v))||changed;
}
// v0.107.0 also allowed a manually requested courier. A pending order from
// that version can still be received without cancelling an unrelated visitor.
function finishDoorstep(v,i){
 rememberHolidayGuest(v,i);
 if(i<9||i===9&&scheduledVisitor(v)===9)v.guests.seen=v.day;
 delete v.guests.bell;
 if(i===9)courierNotices(v);
}
function leaveAtDoor(b,i){
 if(b.leftAtDoor>=9)(b.queue??=[]).push(i);
 else b.leftAtDoor=i;
}
// The family parcel is signed for in person. Crossing the delivery time
// while away leaves the existing slip, never a second bell after work.
function missFamilyParcel(v){
 const b=v.guests;
 if(scheduledVisitor(v)!==9&&b?.bell?.i!==9)return false;
 leaveAtDoor(b,9);
 if(b.bell?.i===9)finishDoorstep(v,9);
 else{b.seen=v.day;courierNotices(v)}
 return true;
}
// Work advances the clock separately from the room. The 20 seconds at
// the door count only when the player can answer, never during a job.
function deskCourier(v,dt){
 const b=v.guests,d=v.work.desk,q=b?.bell;
 if(q?.i!==9&&(scheduledVisitor(v)!==9||workClock(v)<guestArrivalAt(v,9)))return false;
 if(d.office){missFamilyParcel(v);return false}
 if(v.work.sales?.job?.status==='active'||!canVisit(v)||q&&q.i!==9||hasPackage(v,'bell'))return false;
 if(q){
  q.left-=dt;
  if(q.left<=0){missFamilyParcel(v);return false}
 }else{
  d.watching=false;
  b.bell={day:v.day,i:9,left:waitAtDoor(9),absent:false};
  courierNotices(v);
 }
 return true;
}
// The doorstep offer is always the same brush. The existing delivery
// receipts also cover households saved before this purchase limit.
function brushStatus(v){
 const b=v.guests;
 if(b?.bell?.i===11)return '配達中';
 if(b?.leftAtDoor===11||b?.queue?.includes(11))return '玄関に置き配';
 return b?.people[11].history.some(h=>h.result==='drop')?'受け取り済み':'';
}
function orderDelivery(v,i,random=Math.random){
 if(![10,11].includes(i)||!canVisit(v)||v.guests?.bell||i===11&&brushStatus(v))return false;
 const b=ensureGuests(v);
 delete b.gone;
 b.bell={day:v.day,i,left:waitAtDoor(i),absent:i===11&&random()<.65};
 return true;
}
// Ringing is independent of collection. Only useObject or the confirmation
// screen opens the front door. Neither a menu nor a reload rerolls a visitor.
function waitAtDoor(i){return i===11?10:i>=9?20:30}
const walkInChance={1:.5,2:.7,4:.8};
function walksIn(i,random){return Object.hasOwn(walkInChance,i)&&random()<walkInChance[i]}
// Returning from the notebook should give the player a moment in the room.
// Never defer an existing bell, a delivery, or an invitation already accepted.
const guestArrivalDelay=new WeakMap();
function pauseGuestArrival(v){
 if(v.day>=2&&!v.visit&&!v.guests?.bell)guestArrivalDelay.set(v,{day:v.day,left:3});
}
function clearDoorstep(v){
 const b=v.guests;
 if(!b)return;
 missFamilyParcel(v);
 if(b.bell)rememberHolidayGuest(v,b.bell.i);
 delete b.bell;delete b.gone;delete b.revealed;
 if(b.leftAtDoor===-1)delete b.leftAtDoor;
}
function doorPrompt(v){
 const q=v.guests?.bell;
 if(!q||q.day!==v.day||!canVisit(v))return '';
 return '玄関へ'+(q.left<=5?'\nあと'+Math.ceil(q.left)+'秒':'');
}
function doorNotice(v){
 const b=v.guests,q=b?.bell;
 if(!canVisit(v))return '';
 if(b?.gone)return '足音が遠ざかっていった。もう誰もいないみたい。';
 if(!q||q.day!==v.day)return '';
 const total=waitAtDoor(q.i),elapsed=total-q.left;
 if(elapsed<3&&q.i===9)return 'ピンポーン！　「お届けものです！」';
 if(elapsed<3)return q.i<9?'ピンポーン！　誰か来たみたい。':'ピンポーン！　注文したものが届いた。';
 if(elapsed>=total/2&&elapsed<total/2+3)return 'ピンポーン！　もう一度、チャイムが鳴った。';
 return '';
}
function tickDoorstep(v,dt,random=Math.random){
 const b=v.guests;
 const grace=guestArrivalDelay.get(v);
 if(grace&&(grace.day!==v.day||(grace.left-=dt)<=0))guestArrivalDelay.delete(v);
 if(!b||!canVisit(v))return;
 if(b.revealed&&v.life.phase==='rest'&&!v.target)return revealDoorstep(v);
 if(b.gone&&!v.diary.stamp){
  b.gone-=dt;
  if(b.gone<=0)delete b.gone;
 }
 if(!b.bell){
  if(b.gone)return;
  const i=atDoor(v);
  if(i<0||v.age<=8||v.life.phase!=='rest'||v.target||v.diary.stamp)return;
  if(i<9&&(guestArrivalDelay.has(v)||workDesk(v)||workClock(v)<guestArrivalAt(v,i)))return;
  if(i===9&&(workDesk(v)||workClock(v)<guestArrivalAt(v,i)||hasPackage(v,'bell')))return;
  if(walksIn(i,random))return startGuest(v,i,random,{self:true});
  b.bell={day:v.day,i,left:waitAtDoor(i),absent:false};
  if(i===9)courierNotices(v);
  return;
 }
 const q=b.bell;
 q.left-=dt;
 if(q.left>1e-8)return;
 // A later caller must not replace an earlier, uncollected delivery.
 if(q.i>=9)leaveAtDoor(b,q.i);
 else b.leftAtDoor??=-1;
 b.gone=4;
 finishDoorstep(v,q.i);
}
function revealDoorstep(v){
 const b=v.guests;
 if(b?.leftAtDoor===undefined)return false;
 const i=b.leftAtDoor;
 if(i===-1){delete b.leftAtDoor;b.gone=4;return false}
 const action=v.action;
 if(action==='door')v.action='';
 if(!startGuest(v,i,Math.random,{missed:true})){
  v.action=action;b.revealed=true;return false;
 }
 delete b.leftAtDoor;delete b.revealed;
 if(b.queue?.length)b.leftAtDoor=b.queue.shift();
 if(!b.queue?.length)delete b.queue;
 if(i===9)courierNotices(v);
 guestStep(v,'open');
 return true;
}
function startGuest(v,i,random=Math.random,arrival=null){
 if(!Number.isInteger(i)||!guestNames[i]||!canVisit(v))return false;
 const b=ensureGuests(v),colleague=!!arrival?.colleague;
 if(colleague&&(i!==0||b.bell||!companyInvite(v)))return false;
 const p=colleague?(b.colleague??={...guestRecord(0),gifts:false}):b.people[i];
 if(i===5&&b.next>v.day)return false;
 stopActivity(v);v.holding=0;v.target=null;delete v.house.dodge;
 v.scene='care';p.count++;
 if(!arrival&&b.bell?.i===i)arrival=b.bell;
 if(!colleague&&!arrival?.missed&&(!b.bell||b.bell.i===i))finishDoorstep(v,i);
 delete b.gone;
 const turn=p.count,rare=random()<.14;
 v.visit={kind:'guest',i,phase:'arrive',t:0,spot:Math.floor(random()*3),miss:-1,
  gift:p.gifts||random()<.24,rare,door:i>=9||i===5&&turn>1&&random()<.35/turn,
  absent:!!arrival?.missed||(arrival?.absent??(i===11&&random()<.65)),variant:(turn-1)%4,trust:p.bond,
  arrivalRoll:random(),roll:random(),approach:random(),result:i>=9?'drop':'apart',held:0};
 if(colleague){v.visit.colleague=true;v.visit.gift=false}
 if(arrival?.missed)v.visit.missed=true;
 if(arrival?arrival.self:walksIn(i,random))v.visit.self=true;
 if(!colleague)fanGuest(v);
 return true;
}
// One saved draw at the door. Remember only indoor visits, including
// people we saw off without looking for the cat. Never change the later
// approach or cuddle rolls to make an entrance come true.
const guestGreetings=['hide','welcome','sniff','ignore'];
function guestGreeting(v,a){
 const p=visitPerson(v,a),type=p.type;
 const last=v.guests.lastGreeting,previous=p.history.findLast(h=>h.greeting)?.greeting;
 const repeat=kind=>kind===last ? .4 : kind===previous ? .65 : 1;
 const shy=[.13,.74,.16,.35,.2,.72,.18,.46,.24][type];
 const chance=Math.max(.04,Math.min(.66,shy+(v.nature==='sensitive'?.15:0)-Math.min(.22,a.trust*.045)))*repeat('hide');
 if(a.arrivalRoll<chance)return 'hide';
 const welcome=([4,1,4,2,4,1,3,2,3][type]+Math.min(3,a.trust)*.5)*repeat('welcome');
 const sniff=(v.nature==='playful'?5:3)*repeat('sniff');
 const ignore=(type===1||type===5?4:2)*repeat('ignore');
 const roll=(a.arrivalRoll-chance)/(1-chance)*(welcome+sniff+ignore);
 return roll<welcome?'welcome':roll<welcome+sniff?'sniff':'ignore';
}
function guestIndoor(a){
 if(a.i>=9)return 'delivery';
 return a.i>=3||a.gift?'special':'meet';
}
// Use the saved visit variant so reopening the door never changes the contents.
const familyParcels=[
 ['みかん','「箱は猫ちゃんに」って書いてある。'],
 ['お米','宛名は猫。下僕は「ほか１名」。'],
 ['タオル','手紙が３枚。ぜんぶ猫宛てだ。'],
 ['お菓子','追伸「ところで、あなたも元気？」']
];
const chefDishes=['だし巻き卵','豚の角煮','おでん','猫用のゆでささみ'];
function neighborItem(v,a){
 const n=v.guests.people[5].count;
 return {studio:'みかん',one:'焼きたてのパン',two:'特売のチラシ',garden:'自家製のお漬物',loft:'星形の置物',house:n%3?'きゅうり':'ナス'}[homeId(v)];
}
// Both the caption and the drawing read the same object throughout the visit.
function guestItem(v,a){
 const {i,phase:m,variant:k}=a;
 if(['arrive','hide','name'].includes(m))return null;
 const open=m!=='special'&&m!=='delivery';
 if(i<3)return a.gift?{kind:'snack',label:'猫用のおやつ',open}:null;
 if(i===3)return {kind:'dish',label:chefDishes[k],open};
 if(i===5)return {kind:'neighbor',label:neighborItem(v,a),open};
 if(i===8)return {kind:'basket',label:k%2||a.rare?'高級猫缶とお惣菜':'猫缶・お惣菜・おそろいの毛布',open};
 if(i===11)return {kind:'parcel',label:'猫用のブラシ',open};
 return null;
}
function guestPhase(a,phase){a.phase=phase;a.t=0}
function recordGuest(v){
 const a=v.visit,p=visitPerson(v,a);
 const entry={day:v.day,result:a.result,approached:!!a.approached,held:Math.round(a.held*10)/10};
 if(a.greeting){
  entry.greeting=a.greeting;
  v.guests.lastGreeting=a.greeting;
 }
 p.history.push(entry);
 if(p.history.length>24)p.history.shift();
 p.bond=Math.min(10,p.bond+(a.result==='flee'?0:1));
 if(a.colleague)return;
 if(a.i===9){
  const line=a.missed?'実家からの荷物の不在票を取った。':'実家から'+familyParcels[a.variant][0]+'が届いた。';
  note(v,'来客　'+guestName(v,9)+'　'+line);return;
 }
 note(v,'来客　'+guestName(v,a.i)+'　'+(entry.approached&&a.result!=='near'?'自分から寄ってきた。':'')+guestOutcomes[a.result]+(entry.held?'（'+entry.held+'秒）':''));
}
function endGuest(v){
 if(v.visit?.colleague)companyVisited(v);
 delete v.visit;v.scene='room';restCat(v,3);settle(v);
}
function guestStep(v,id){
 const a=v.visit;
 if(a?.kind!=='guest')return false;
 const {phase:m,i}=a,p=visitPerson(v,a),type=p.type;
 const go=phase=>{delete a.entering;guestPhase(a,phase)};
 if(m==='name'){
  if(id!=='later')return false;
  endGuest(v);
 }else if(id==='bye'){
  if(m==='arrive'||i===6&&m==='after'||i>=9&&m!=='delivered')return false;
  if(m==='hold')a.result=a.t>=2?'hug':'slip';
  recordGuest(v);
  if(!a.colleague&&i<3&&!p.name)go('name');else endGuest(v);
 }else if(m==='arrive'&&id==='open'){
  if(i<9&&!a.door&&a.arrivalRoll!==undefined)a.greeting=guestGreeting(v,a);
  go(a.greeting==='hide'?'hide':guestIndoor(a));
  if(!a.door)a.entering=1.35;
 }else if(m==='delivery'&&id==='receive'){
  if(i===9&&a.missed)a.result='slipNote';
  if(i===10)v.guests.dish={day:v.day,i,label:'ユーバーイーツの料理'};
  go('delivered');
 }
 else if(m==='special'&&id==='act'){
  if(i===8||i===3&&a.variant!==3)v.guests.dish={day:v.day,i,label:i===8?'マダムのお惣菜':chefDishes[a.variant]};
  if(i===3&&a.variant===3)v.guests.specialMeal=v.day+1;
  if(i===5&&homeId(v)==='garden'&&v.house.paper)v.guests.paper=v.day+1;
  go('after');
 }
 else if(m==='after'&&id==='back'&&i===6)go('return');
 else if(m==='after'&&i===8&&id==='photo'&&(a.rare||a.variant%2))go('photo');
 else if((m==='after'&&i!==6&&!(i===8&&(a.rare||a.variant%2))||m==='return'||m==='photo')&&id==='meet'&&!a.door)go('meet');
 else if(m==='hide'&&['0','1','2'].includes(id)){
  if(+id===a.spot){
   // Old saves entered the search after the guest's special action.
   a.found=true;go(a.arrivalRoll===undefined?'meet':guestIndoor(a));
  }else a.miss=+id;
 }else if(m==='meet'&&id==='hold'){
  const chance=[.94,.18,.78,.54,.82,.09,.86,.43,.74][type]+a.trust*.025-(v.nature==='sensitive'?.07:0);
  if(a.roll>chance){a.result='flee';go('away')}
  else go('hold');
 }else if(m==='hold'&&id==='release'){
  a.result=a.t>=2?'hug':'slip';go('away');
 }else if(['meet','away'].includes(m)&&id==='wait'){
  // A cat may return after slipping out of someone's arms. Keep the
  // original approach roll; vary the exchange, not the chance of a hug.
  a.waitTurn=a.waitTurn===2?3:(a.waitTurn||a.approached)?2:1;
  go('watch');
 }else if(m==='near'&&id==='hold'){
  go('hold');
 }else return false;
 return true;
}
function sniffDelivery(a){
 return a?.kind==='guest'&&a.phase==='delivered'&&(a.i===11||a.i===9&&!a.missed);
}
function tickGuest(v,dt){
 const a=v.visit,p=visitPerson(v,a);
 if(sniffDelivery(a)&&a.t>=2.9&&a.t-dt<2.9){
  note(v,diaryLines.room.inspect);witness(v,'inspection');
 }
 if(a.phase==='arrive'&&a.self&&a.t>=1.8)return guestStep(v,'open');
 if(a.entering){
  a.entering-=dt;
  if(a.entering<=0){
   delete a.entering;a.t=0;
   if(v.house.door!=='shut')shutDoor(v);
  }
  return;
 }
 if(a.phase==='hide'&&a.t>=16+8*a.roll)return guestStep(v,String(a.spot));
 if(a.phase==='hold'){
  a.held=a.t;
  const slips=a.roll>.39+a.trust*.025||[1,5].includes(p.type);
  if(slips&&a.t>=1.25){a.result='slip';guestPhase(a,'away')}
  else if(a.t>=3){a.result='hug';guestPhase(a,'happy')}
 }else if(a.phase==='watch'&&a.t>=1.7){
  const close=a.approach<[.98,.15,.83,.5,.99,.06,.8,.35,.72][p.type]+a.trust*.03;
  if(close){a.result='near';a.approached=true}
  guestPhase(a,close?'near':'quiet');
 }
}
const guestPhases=['photo','arrive','special','after','return','hide','meet','watch','away','near','quiet','hold','happy','name','delivery','delivered'];
function validGuests(v){
 const b=v.guests,a=v.visit?.kind==='guest'?v.visit:null;
 if(b===undefined)return !a;
 const int=n=>Number.isSafeInteger(n)&&n>=0;
 const greeting=g=>g===undefined||guestGreetings.includes(g);
 const person=(p,i)=>p&&guestNameOK(p.name)&&(i<3||!p.name)&&int(p.type)&&(i<6?p.type<6:p.type===i)&&
  typeof p.gifts==='boolean'&&int(p.count)&&int(p.bond)&&p.bond<=10&&Array.isArray(p.history)&&p.history.length<=24&&
  p.history.every(h=>h&&int(h.day)&&greeting(h.greeting)&&Object.hasOwn(guestOutcomes,h.result)&&Number.isFinite(h.held)&&h.held>=0&&h.held<=60);
 if(!b||!greeting(b.lastGreeting)||!int(b.next)||!int(b.seed)||!int(b.seen)||!Array.isArray(b.people)||b.people.length!==12||
  !b.people.every(person)||new Set(b.people.map(p=>p.type)).size!==12||!Array.isArray(b.past)||
  !b.past.every(h=>h&&int(h.day)&&homeIds.includes(h.home)&&person(h.person,5)))return false;
 if(b.lastHolidayGuest!==undefined&&(!int(b.lastHolidayGuest)||!b.lastHolidayGuest||b.lastHolidayGuest>v.day))return false;
 if(![b.specialMeal,b.paper].every(n=>n===undefined||int(n)))return false;
 const q=b.bell;
 if(q!==undefined&&(!q||q.day!==v.day||q.day<1||!int(q.i)||q.i>11||q.i<9&&(q.day===1||b.seen===v.day)||
   !Number.isFinite(q.left)||q.left<=0||q.left>waitAtDoor(q.i)||typeof q.absent!=='boolean'||q.absent&&q.i!==11))return false;
 if(b.gone!==undefined&&(!Number.isFinite(b.gone)||b.gone<=0||b.gone>4))return false;
 if(b.leftAtDoor!==undefined&&![-1,9,10,11].includes(b.leftAtDoor))return false;
 if(b.revealed!==undefined&&(b.revealed!==true||!(b.leftAtDoor>=9)))return false;
 if(b.queue!==undefined&&(!(b.leftAtDoor>=9)||!Array.isArray(b.queue)||!b.queue.every(n=>[9,10,11].includes(n))))return false;
 const dish=b.dish;
 if(dish!==undefined&&(!dish||!int(dish.day)||dish.day<1||dish.day>v.day||!int(dish.i)||
  !({3:chefDishes.slice(0,3),8:['マダムのお惣菜'],10:['ユーバーイーツの料理']})[dish.i]?.includes(dish.label)))return false;
 if(b.colleague!==undefined&&(!person(b.colleague,0)||b.colleague.type!==0||b.colleague.name||b.colleague.gifts))return false;
 if(!a)return true;
 if(a.colleague!==undefined&&(a.colleague!==true||a.i!==0||!b.colleague||!companyInvite(v)||a.self||a.gift||a.phase==='name'))return false;
 if(a.self!==undefined&&(a.self!==true||!Object.hasOwn(walkInChance,a.i)))return false;
 if(a.missed!==undefined&&(a.missed!==true||!a.absent||!a.door||a.i<9||a.phase==='arrive'))return false;
 if(a.result==='slipNote'&&(!a.missed||a.i!==9||a.phase!=='delivered'))return false;
 if(a.entering!==undefined&&(!Number.isFinite(a.entering)||a.entering<=0||a.entering>1.35||a.door||!['hide','meet','special'].includes(a.phase)))return false;
 if(a.approached!==undefined&&a.approached!==true)return false;
 if(a.waitTurn!==undefined&&![1,2,3].includes(a.waitTurn))return false;
 return int(a.i)&&a.i<12&&guestPhases.includes(a.phase)&&greeting(a.greeting)&&
  (a.greeting===undefined||!a.door&&a.i<9&&a.phase!=='arrive')&&
  (a.i>=9?['arrive','delivery','delivered'].includes(a.phase):!['delivery','delivered'].includes(a.phase))&&
  (a.phase!=='photo'||a.i===8)&&(a.phase!=='name'||a.i<3)&&
  (a.arrivalRoll===undefined||Number.isFinite(a.arrivalRoll)&&a.arrivalRoll>=0&&a.arrivalRoll<=1)&&
  (a.found===undefined||a.found===true)&&int(a.spot)&&a.spot<3&&[-1,0,1,2].includes(a.miss)&&
  ['rare','door','absent','gift'].every(k=>typeof a[k]==='boolean')&&int(a.variant)&&a.variant<4&&
  int(a.trust)&&a.trust<=10&&Object.hasOwn(guestOutcomes,a.result)&&
  [a.roll,a.approach].every(n=>Number.isFinite(n)&&n>=0&&n<=1)&&
  [a.t,a.held].every(n=>Number.isFinite(n)&&n>=0&&n<=60);
}
