// Everything in this module is a saved game scene. Neither live view nor
// playback connects to a device. Camera coverage is resolved when events occur.
const watchSites={bed:'下僕のベッド',table:'テーブル',hall:'廊下',door:'玄関'};
const watchGear={
 basic:['見守りカメラ',20,'出社中に１か所を見て、写真や動画を撮る。'],
 auto:['自動録画付き',40,'見守りと手動撮影に加えて、すぐ退勤した日の出来事も録画。'],
 fixed:['定点カメラ',100,'自動録画付きの機能に加え、在宅中も設置場所を撮れる。'],
 speaker:['スピーカー',5,'見守り画面から名前を呼ぶ。反応は猫次第。'],
 toy:['遠隔おもちゃ',10,'見守り画面から動かしたり、止めたり。'],
 stand:['スタンド',6,'自宅で両手を空けて撮れる固定構図。留守中の録画はできない。'],
 light:['照明',12,'毛並みが見える柔らかい光。いつでも消せる。'],
 mic:['外付けマイク',18,'自宅で猫の寝息や喉の音を動画に残す。'],
 phone:['高性能スマホ',35,'スローで動きを追ったり、最後の瞬間だけ選んだりできる。'],
 reflex:['一眼カメラ',60,'背景をぼかして猫を大きく写せる。いつもの接写は無料。'],
 pc:['編集用パソコン',80,'保存した２本の動画を並べて、動きを見比べる。']
};
const watchCamera=type=>['basic','auto','fixed'].includes(type);
const watchEvents={
 roll:['bed','いもむしごろごろ','朝にはなかった布団のしわ。間に１本、猫の毛。'],
 pillow:['bed','枕に顔をうずめて','枕の真ん中に小さなくぼみ。'],
 nap:['table','テーブルでお昼寝','テーブルに残った、まあるい毛の跡。'],
 hide:['bed','脱いだ服にもぐる','たたんだはずの服が、もっこり。'],
 dash:['hall','廊下をひとっ走り','廊下のマットがずれている。'],
 wait:['door','玄関でお出迎え','鍵の音に、部屋の中からひと声。'],
 ear:['','片耳だけ、ぴくっ。'],search:['','声の主を探して、きょろきょろ。'],sleep:['','すやすや。声は届いたかな。'],
 leap:['','おもちゃに飛びついた！'],bored:['','もう飽きたみたい。'],box:['','なぜか隣の箱へ。'],
 ate:['table','給餌器の音で駆けつけ、ひと口。'],keep:['table','くんくん。おやつは後で。'],finished:['table','ひと嗅ぎして、ぷいっ。']
};
const watchFaults={nose:'画面いっぱいの鼻の跡',ceiling:'映るのは天井だけ'};
const watchModes={hand:'初期スマホ',stand:'固定構図',light:'照明',mic:'マイク',phone:'スロー',end:'最後の瞬間',reflex:'一眼の接写',fixed:'定点'};
const watchUses={post:'投稿',draft:'下書き',journal:'手帳',shield:'盾'};
const watchLimit=64*1024*1024;
function watchMediaSize(v){
 return v.watch?.media?.length?JSON.stringify(v.watch.media).length*2:0;
}
// The game save and the export still contain their sources atomically.
// The two additional media arrays have a separate logical allowance; a
// device's own lower storage quota is enforced by the save transaction.
function watchStorageSize(v){
 return watchMediaSize(v)+(v.social?.photos?.length?JSON.stringify(v.social.photos).length*2:0)+(typeof diaryMediaSize==='function'?diaryMediaSize(v):0);
}
function watchState(v){
 return v.watch??={next:1,gear:[],media:[],found:[],shift:null,full:false};
}
const watchItems=v=>v.watch?.gear??[];
const watchUnit=(v,id)=>watchItems(v).find(x=>x.id===id);
const watchHas=(v,type)=>watchItems(v).some(x=>x.type===type&&x.site==='on');
const watchCameras=v=>watchItems(v).filter(x=>Object.hasOwn(watchSites,x.site));
function watchOffice(v){
 const w=workInfo(v);
 return w.place==='出社'&&['shift','reply'].includes(w.phase);
}
function watchCanSet(type,site){
 return ['box','store'].includes(site)||(watchCamera(type)?Object.hasOwn(watchSites,site):site==='on');
}
function watchPlace(v,unit,site){
 if(!unit||watchOffice(v)||v.relocation||!watchCanSet(unit.type,site)||site==='box'&&unit.site!=='box')return false;
 if(Object.hasOwn(watchSites,site)){
  const old=watchCameras(v).find(x=>x.site===site);
  if(old)old.site='store';
 }
 unit.site=site;
 return true;
}
function watchDiscount(v,type,id){
 const old=watchUnit(v,id);
 if(!old||!watchCamera(type)||!watchCamera(old.type)||old.site==='box'||old.lock||watchOffice(v)||v.relocation)return 0;
 return Math.min(watchGear[type][1],Math.floor(old.paid/2));
}
function watchBuy(v,type,site,trade=0,pocket=0){
 if(watchOffice(v)||v.relocation||!Object.hasOwn(watchGear,type)||!watchCanSet(type,site)||
  !watchCamera(type)&&watchItems(v).some(x=>x.type===type))return false;
 const [name,price]=watchGear[type],discount=watchDiscount(v,type,trade);
 if(trade&&!discount)return false;
 const paid=price-discount;
 if(pocket!==0&&(!Number.isSafeInteger(pocket)||pocket<1||!ledgerInfo(v).pockets.some(p=>p.id===pocket)||
    paid&&!transferCoins(v,pocket,paid,false)))return false;
 if(!payCoins(v,paid,name))return false;
 const a=watchState(v);
 if(trade)a.gear=a.gear.filter(x=>x.id!==trade);
 const unit={id:a.next++,type,paid,site:'box',fault:'',lock:false};
 a.gear.push(unit);
 return watchPlace(v,unit,site);
}
function watchMove(v){
 for(const x of watchCameras(v))x.site='store';
}
function watchChange(v,id,op){
 const unit=watchUnit(v,id);
 if(!unit||watchOffice(v)||v.relocation)return false;
 if(op==='lock')unit.lock=!unit.lock;
 else if(op==='fix'&&unit.fault)unit.fault='';
 else return watchPlace(v,unit,op);
 return true;
}

// A single source for each scene. Rolling out of the automatic list drops
// the auto flag, never an explicit capture, protected item or used source.
function watchRecord(v,scene,kind){
 if(!scene||!['auto','video','photo'].includes(kind))return false;
 const a=watchState(v);
 // Matching camera buttons pressed on the same paused frame share a source.
 const match=a.media.findLast(m=>m.day===v.day&&m.cat===scene.cat&&m.house===scene.house&&
  (scene.key?m.key===scene.key:m.mode===scene.mode&&m.site===scene.site&&m.coat===scene.coat&&
   JSON.stringify(m.frames)===JSON.stringify(scene.frames)));
 if(match){
  match[kind]=true;
  if(kind==='photo'&&typeof observeWatch==='function')observeWatch(v,match);
  return match.id;
 }
 const m={...scene,id:a.next,auto:kind==='auto',video:kind==='video',photo:kind==='photo',lock:false,uses:[]};
 const media=a.media.slice();
 if(m.auto){
  const list=media.filter(x=>x.auto);
  if(list.length>=10){
   const old=list[0],i=media.indexOf(old);
   if(old.lock||old.uses.length||old.photo||old.video)media[i]={...old,auto:false,video:true};
   else media.splice(i,1);
  }
 }
 media.push(m);
 if(watchStorageSize({...v,watch:{media}})>watchLimit){a.full=true;return false}
 a.media=media;a.next++;a.full=false;
 if(kind==='photo'&&typeof observeWatch==='function')observeWatch(v,m);
 return m.id;
}
function watchClip(v,id){return v.watch?.media.find(m=>m.id===id)}
function watchUse(v,id,role,used){
 const m=watchClip(v,id);
 if(!m||!Object.hasOwn(watchUses,role)||typeof used!=='boolean')return false;
 if(used&&!m.uses.includes(role))m.uses.push(role);
 if(!used)m.uses=m.uses.filter(roleId=>roleId!==role);
 return true;
}
function watchRemove(v,id){
 const m=watchClip(v,id);
 if(!m||m.lock||m.uses.length||typeof diaryUsesWatch==='function'&&diaryUsesWatch(v,id))return false;
 v.watch.media=v.watch.media.filter(x=>x!==m);
 v.watch.full=false;
 return true;
}
function watchDiscover(v,scene){
 const id=scene?.event;
 if(!id||!Object.hasOwn(watchEvents,id)||v.watch.found.includes(id))return;
 v.watch.found.push(id);
 note(v,'見守りで初めて見た姿　'+watchEvents[id][1]);
}
function watchScene(v){
 return {day:v.day,cat:residentId(v),trust:v.contact?.trust??0,house:wallet(v).count,home:homeId(v),coat:v.coatId??defaultCoat,stage:ageOf(v)??'adult'};
}
function watchHome(v,mode,unitId=0){
 if(watchOffice(v)||v.scene!=='room'||v.relocation||!Object.hasOwn(watchModes,mode))return null;
 let site='';
 if(mode==='fixed'){
  const camera=watchUnit(v,unitId);
  if(camera?.type!=='fixed'||camera.fault||!Object.hasOwn(watchSites,camera.site))return null;
  site=camera.site;
 }else if(mode!=='hand'&&!watchHas(v,mode==='end'?'phone':mode))return null;
 const frame=pose(v);
 if(frame[0]!=='room')return null;
 const recent=[];
 // A video uses only the continuous room frames that preceded this view.
 for(const f of v.diary.reel.slice(-18).reverse()){
  if(f[0]!=='room'||(f[34]??'studio')!==homeId(v)||f[1]>frame[1]||frame[1]-f[1]>200)break;
  recent.unshift(f);
 }
 const frames=mode==='end'?[frame]:[...recent,frame];
 return {...watchScene(v),site,mode,key:'',event:'',frames};
}

// Choose once at the start of an office shift, even with no equipment.
// Opening a different feed, replaying a video or reloading never advances it.
function watchPlan(seed){
 return [
  ['pillow','roll','wait'],['roll','nap','dash'],['nap','dash','wait'],
  ['hide','pillow','roll'],['dash','nap','hide'],['wait','roll','pillow']
 ][seed%6];
}
function watchNow(shift){
 const event=shift.action||watchPlan(shift.seed)[shift.step];
 return {event,site:watchEvents[event][0]||watchEvents[watchPlan(shift.seed)[shift.step]][0]};
}
function watchLive(v,camera){
 const shift=v.watch?.shift;
 if(!shift?.active||!watchOffice(v)||!camera||!Object.hasOwn(watchSites,camera.site))return null;
 const now=watchNow(shift),site=camera.site;
 const event=camera.fault||(now.site===site?now.event:'');
 return {...watchScene(v),site,event,key:shift.step+'-'+event,mode:'live',frames:[]};
}
function watchEvent(v){
 const a=v.watch,q=a.shift,{event,site}=watchNow(q);
 const cam=watchCameras(v).find(x=>x.site===site);
 if(!cam||cam.fault)return;
 if(!q.action){
  const n=Math.floor(q.seed/6/Math.pow(10,q.step))%10;
  if(n===0||n===1){cam.fault=n?'nose':'ceiling';return}
 }
 if(cam.type!=='basic')watchRecord(v,{...watchScene(v),site,event,key:q.step+'-'+event,mode:'live',frames:[]},'auto');
}
function watchAdvance(v){
 const q=v.watch?.shift;
 if(!q?.active||q.step===2)return false;
 q.step++;q.action='';
 watchEvent(v);
 return true;
}
function watchHomeEvent(v){
 const {seed}=v.watch.shift;
 const events=watchPlan(seed);
 // Keep a clue already written by an older version. For new shifts, all
 // three moments can leave a trace without rerolling the camera timeline.
 const prefix=v.day+'日目　ただいま。';
 return events.find(id=>v.log.includes(prefix+watchEvents[id][2])||
  id==='wait'&&v.log.includes(prefix+'鍵を回す前から、ドアの向こうでひと声。'))||
  events[Math.floor(seed/6)%events.length];
}
function watchHomeClue(v){return watchEvents[watchHomeEvent(v)][2]}
// The completed shift is discarded at bedtime. Cache only the lookup, so
// painting the room never scans years of journal entries on every frame.
const homeEvents=new WeakMap();
function homeTrace(v){
 const q=v.watch?.shift;
 if(!q||q.active||v.work?.phase!=='done')return '';
 if(!homeEvents.has(q))homeEvents.set(q,watchHomeEvent(v));
 return homeEvents.get(q);
}
// Only the changed part of a fixture is interactive. The rest of the bed,
// the computer and the door keep their usual actions.
const homeTraces={
 roll:[72,335,32,24,'……朝、ちゃんと整えたよな？'],
 pillow:[36,321,26,21,'枕の使い方、わかってるなぁ。'],
 hide:[76,323,29,23,'たたみ直す前に、もう一度もぐる？'],
 nap:[221,326,20,24,'ここで、まるくなって寝てたのか。'],
 dash:[294,134,40,21,'……どれだけ助走をつけたの？']
};
function homeTraceAt(v,pt){
 const zone=homeTraces[homeTrace(v)];
 if(!zone)return '';
 const [x,y,w,h,line]=zone;
 return Math.abs(pt.x-x)<=w&&Math.abs(pt.y-y)<=h?line:'';
}
function watchShift(v,action,random=Math.random){
 if(action==='start'){
  if(v.watch?.shift)return false;
  watchState(v).shift={seed:Math.floor(random()*6000),step:0,action:'',visits:0,request:'',active:true,toy:false,food:''};
  watchEvent(v);
 }else if(action==='finish'){
  const q=v.watch?.shift;
  if(!q?.active)return false;
  while(q.step<2)watchAdvance(v);
  q.active=false;q.toy=false;
  if(q.request==='ask')q.request='no';
  note(v,'ただいま。'+watchHomeClue(v));
 }else return false;
 return true;
}
function watchNight(v){
 if(!v.watch)return;
 if(v.watch.shift?.active)watchShift(v,'finish');
 v.watch.shift=null;
}
function watchOpen(v,id,enter=false){
 const q=v.watch?.shift,cam=watchUnit(v,id);
 if(!q?.active||!watchOffice(v)||!cam||!Object.hasOwn(watchSites,cam.site))return false;
 // Legacy visit counts remain readable; opening a camera never triggers overtime.
 if(enter&&q.visits<3)q.visits++;
 watchDiscover(v,watchLive(v,cam));
 return true;
}
function watchRemote(v,action){
 const q=v.watch?.shift;
 if(!q?.active||!watchOffice(v)||!watchCameras(v).length)return false;
 if(['yes','no'].includes(action)&&q.request==='ask'){
  q.request=action;
  return true;
 }
 if(action==='call'&&watchHas(v,'speaker')){
  q.action=['ear','search','sleep'][Math.floor(q.seed/6)%3];
 }else if(action==='start'&&!q.toy&&watchHas(v,'toy')){
  q.toy=true;
  q.action=['leap','bored','box'][Math.floor(q.seed/18)%3];
 }else if(action==='stop'&&q.toy){
  q.toy=false;
  if(['leap','bored','box'].includes(q.action))q.action='';
  return true;
 }else if(action==='feed'&&['','keep'].includes(q.food)){
  const result=livingOffer(v,'feast',q.food==='keep'?v.day:0,true);
  if(!result)return false;
  q.food=q.action=result;
 }else return false;
 watchEvent(v);
 return true;
}

function validWatch(v){
 const a=v.watch;
 if(a===undefined)return watchStorageSize(v)<=watchLimit;
 const shape=(x,fields)=>x&&typeof x==='object'&&!Array.isArray(x)&&
  Object.keys(x).length===fields.length&&fields.every(k=>Object.hasOwn(x,k));
 const whole=(n,lower=0,upper=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=lower&&n<=upper;
 const known=(table,k)=>typeof k==='string'&&Object.hasOwn(table,k);
 const list=(table,arr)=>Array.isArray(arr)&&new Set(arr).size===arr.length&&arr.every(k=>known(table,k));
 const bool=x=>typeof x==='boolean';
 if(!shape(a,['next','gear','media','found','shift','full'])||!whole(a.next,1)||!whole(v.day,1)||
  !bool(a.full)||!Array.isArray(a.gear)||!Array.isArray(a.media)||!list(watchEvents,a.found))return false;
 const ids=new Set(),sites=new Set(),units=new Set(),events=new Set();
 function unique(set,id){if(set.has(id))return false;set.add(id);return true}
 function validId(id){return whole(id,1,a.next-1)&&unique(ids,id)}
 for(const item of a.gear){
  if(!shape(item,['id','type','paid','site','fault','lock']))return false;
  const {id,type,paid,site,fault,lock}=item;
  if(!validId(id)||!known(watchGear,type)||!whole(paid,0,watchGear[type][1])||!bool(lock)||
   typeof site!=='string'||!watchCanSet(type,site)||!watchCamera(type)&&!unique(units,type)||
   known(watchSites,site)&&!unique(sites,site)||fault!==''&&
   (!watchCamera(type)||!known(watchFaults,fault)||site==='box'))return false;
 }
 const q=a.shift;
 if(q!==null){
  if(!shape(q,['seed','step','action','visits','request','active','toy','food'])||
   !whole(q.seed,0,5999)||!whole(q.step,0,2)||!whole(q.visits,0,3)||!bool(q.toy)||!bool(q.active)||
   !['','ask','yes','no'].includes(q.request)||q.request!==''&&q.visits!==3||
   !['','ate','keep','finished'].includes(q.food)||
   !['','ear','search','sleep','leap','bored','box','ate','keep','finished'].includes(q.action)||
   ['ate','keep','finished'].includes(q.action)&&q.action!==q.food||
   q.active!==watchOffice(v)||!q.active&&(q.step!==2||q.toy||q.request==='ask')||
   q.toy&&!watchHas(v,'toy'))return false;
 }
 let autos=0;
 for(const m of a.media){
  if(!shape(m,['day','cat','trust','house','home','coat','stage','site','event','key','mode','frames','id','auto','photo','video','lock','uses'])||
   !validId(m.id)||!whole(m.cat,1)||!whole(m.house,0,wallet(v).count)||!Number.isFinite(m.trust)||m.trust<0||m.trust>1||!whole(m.day,1,v.day)||!homeIds.includes(m.home)||!knownCoat(m.coat)||!known(growth,m.stage)||
   ![m.auto,m.photo,m.video,m.lock].every(bool)||!list(watchUses,m.uses)||!(m.auto||m.photo||m.video)||
   !Array.isArray(m.frames)||m.auto&&++autos>10)return false;
  if(m.mode==='live'){
   if(!known(watchSites,m.site)||!known(watchEvents,m.event)||m.frames.length||
    watchEvents[m.event][0]&&watchEvents[m.event][0]!==m.site||
    ![0,1,2].some(n=>m.key===n+'-'+m.event)||!unique(events,m.day+'-'+m.key))return false;
  }else if(!known(watchModes,m.mode)||m.auto||m.key!==''||m.event!==''||
   (m.mode==='fixed'?!known(watchSites,m.site):m.site!=='')||
   !whole(m.frames.length,1,19)||!m.frames.every(f=>Array.isArray(f)&&f[0]==='room'&&(f[34]??'studio')===m.home)||
   !validRoomFrames(m.frames))return false;
 }
 return watchStorageSize(v)<=watchLimit;
}
