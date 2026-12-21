// A stable slot identifies each visitor. Names and addresses can change independently.
const guestNames=['友達','親友','幼なじみ','大将','お嬢','ご近所さん','せんせい','はかせ','マダム','シロネコ急便','YouberEats','ニャマゾン'];
const guestKeys=['friend','best','childhood','chef','lady','neighbor','teacher','inventor','madam','parcel','food','box'];
const guestHomes={
 studio:['ジャージの若者','実家のみかん、食べる？','もう自分でむいてる。'],
 one:['パン作りが趣味の人','パン、焼きすぎちゃって。','部屋が焼きたての香り。'],
 two:['世話焼きの人','卵の特売、あと１時間よ！','今からなら間に合うか。'],
 garden:['地元の大先輩','漬物をどうぞ。昔ここはね……','お茶をもう一杯いれよう。'],
 loft:['夜更かしの自由人','これ、何かに使えると思って。','で、どっちが上？'],
 house:['家庭菜園が趣味の人','今朝も採れたてのきゅうり！','昨日の分、まだあるよ。']
};
const guestOutcomes={apart:'離れたまま見送った。',near:'猫の方から寄ってきた。',flee:'手を伸ばすと逃げた。',slip:'抱っこから抜け出した。',hug:'抱っこでくつろいだ。',drop:'玄関先で受け取った。'};
function guestRecord(type){
 return {type,name:'',gifts:Math.random()<.5,count:0,bond:0,history:[]};
}
function ensureGuests(v){
 if(v.guests)return v.guests;
 const pool=[0,1,2,3,4,5];
 const people=guestNames.map((_,i)=>guestRecord(i<6?pool.splice(Math.floor(Math.random()*pool.length),1)[0]:i));
 return v.guests={people,past:[],next:0,seed:Math.floor(Math.random()*100000),seen:0};
}
function guestName(v,i){return v.guests?.people[i]?.name||guestNames[i]}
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
 note(v,'引っ越し前日、ご近所さんが立派な包みを持って猫にお別れに来た。');
}
// The doorbell is stable for the game day, including after a reload.
function atDoor(v){
 const b=v.guests;
 if(!b||v.day<2||b.seen===v.day)return -1;
 const options=[0,0,1,1,1,1,2,2,3,3,4,4,5,5,5,5,6,7,8,9,9,10,10,11,11,-1,-1,-1];
 if(b.next===v.day)return 5;
 const i=options[(b.seed+v.day*11)%options.length];
 return i===5&&b.next>v.day?-1:i;
}
function startGuest(v,i,random=Math.random){
 if(!Number.isInteger(i)||!guestNames[i]||!canVisit(v))return false;
 const b=ensureGuests(v),p=b.people[i];
 if(i===5&&b.next>v.day)return false;
 stopActivity(v);v.holding=0;v.target=null;delete v.house.dodge;
 v.scene='care';b.seen=v.day;p.count++;
 const turn=p.count,rare=random()<.14;
 v.visit={kind:'guest',i,phase:'arrive',t:0,spot:Math.floor(random()*3),miss:-1,
  gift:p.gifts||random()<.24,rare,door:i>=9||i===5&&turn>1&&random()<.35/turn,
  absent:i===11&&random()<.65,variant:(turn-1)%4,trust:p.bond,
  roll:random(),approach:random(),result:i>=9?'drop':'apart',held:0};
 return true;
}
function guestPhase(a,phase){a.phase=phase;a.t=0}
function recordGuest(v){
 const a=v.visit,p=v.guests.people[a.i];
 const entry={day:v.day,result:a.result,approached:!!a.approached,held:Math.round(a.held*10)/10};
 p.history.push(entry);
 if(p.history.length>24)p.history.shift();
 p.bond=Math.min(10,p.bond+(a.result==='flee'?0:1));
 note(v,'来客　'+guestName(v,a.i)+'　'+(entry.approached&&a.result!=='near'?'自分から寄ってきた。':'')+guestOutcomes[a.result]+(entry.held?'（'+entry.held+'秒）':''));
}
function endGuest(v){
 delete v.visit;v.scene='room';restCat(v,3);settle(v);
}
function guestStep(v,id){
 const a=v.visit;
 if(a?.kind!=='guest')return false;
 const {phase:m,i}=a,p=v.guests.people[i],type=p.type;
 const go=phase=>guestPhase(a,phase);
 if(m==='name'){
  if(id!=='later')return false;
  endGuest(v);
 }else if(id==='bye'){
  if(i>=9&&m!=='delivered')return false;
  if(m==='hold')a.result=a.t>=2?'hug':'slip';
  recordGuest(v);
  if(i<3&&!p.name)go('name');else endGuest(v);
 }else if(m==='arrive'&&id==='open'){
  go(i>=9?'delivery':i>=3||a.gift?'special':'hide');
 }else if(m==='delivery'&&id==='receive')go('delivered');
 else if(m==='special'&&id==='act'){
  if(i===3&&a.variant===3)v.guests.specialMeal=v.day+1;
  if(i===5&&homeId(v)==='garden'&&v.house.paper)v.guests.paper=v.day+1;
  go('after');
 }
 else if(m==='after'&&id==='back'&&i===6)go('return');
 else if(['after','return'].includes(m)&&id==='find'&&!a.door)go('hide');
 else if(m==='hide'&&['0','1','2'].includes(id)){
  if(+id===a.spot)go('meet');else a.miss=+id;
 }else if(m==='meet'&&id==='hold'){
  const chance=[.94,.18,.78,.54,.82,.09,.86,.43,.74][type]+a.trust*.025-(v.nature==='sensitive'?.07:0);
  if(a.roll>chance){a.result='flee';go('away')}
  else go('hold');
 }else if(m==='hold'&&id==='release'){
  a.result=a.t>=2?'hug':'slip';go('away');
 }else if(['meet','away'].includes(m)&&id==='wait')go('watch');
 else if(m==='near'&&id==='hold'){
  go('hold');
 }else return false;
 return true;
}
function tickGuest(v,dt){
 const a=v.visit,p=v.guests.people[a.i];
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
const guestPhases=['arrive','special','after','return','hide','meet','watch','away','near','quiet','hold','happy','name','delivery','delivered'];
function validGuests(v){
 const b=v.guests,a=v.visit?.kind==='guest'?v.visit:null;
 if(b===undefined)return !a;
 const int=n=>Number.isSafeInteger(n)&&n>=0;
 const person=(p,i)=>p&&guestNameOK(p.name)&&(i<3||!p.name)&&int(p.type)&&(i<6?p.type<6:p.type===i)&&
  typeof p.gifts==='boolean'&&int(p.count)&&int(p.bond)&&p.bond<=10&&Array.isArray(p.history)&&p.history.length<=24&&
  p.history.every(h=>h&&int(h.day)&&Object.hasOwn(guestOutcomes,h.result)&&Number.isFinite(h.held)&&h.held>=0&&h.held<=60);
 if(!b||!int(b.next)||!int(b.seed)||!int(b.seen)||!Array.isArray(b.people)||b.people.length!==12||
  !b.people.every(person)||new Set(b.people.map(p=>p.type)).size!==12||!Array.isArray(b.past)||
  !b.past.every(h=>h&&int(h.day)&&homeIds.includes(h.home)&&person(h.person,5)))return false;
 if(![b.specialMeal,b.paper].every(n=>n===undefined||int(n)))return false;
 if(!a)return true;
 if(a.approached!==undefined&&a.approached!==true)return false;
 return int(a.i)&&a.i<12&&guestPhases.includes(a.phase)&&
  (a.i>=9?['arrive','delivery','delivered'].includes(a.phase):!['delivery','delivered'].includes(a.phase))&&
  (a.phase!=='name'||a.i<3)&&int(a.spot)&&a.spot<3&&[-1,0,1,2].includes(a.miss)&&
  ['rare','door','absent','gift'].every(k=>typeof a[k]==='boolean')&&int(a.variant)&&a.variant<4&&
  int(a.trust)&&a.trust<=10&&Object.hasOwn(guestOutcomes,a.result)&&
  [a.roll,a.approach].every(n=>Number.isFinite(n)&&n>=0&&n<=1)&&
  [a.t,a.held].every(n=>Number.isFinite(n)&&n>=0&&n<=60);
}
