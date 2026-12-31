// The morning trial needs the running clock (unlike the paused event viewer).
// Use a disposable store in this tab. Nested opaque sandbox frames cannot
// talk to the assignment frame, even when both pages use srcdoc.
const morningTrial=(()=>{
 if(typeof testEdition!=='undefined'&&!testEdition)return null;
 if(typeof location==='undefined'||!location.search)return null;
 const params=new URLSearchParams(location.search),mode=params.get('morning');
 const holiday=mode==='holiday',hobby=params.get('hobby');
 if(!holiday&&mode!=='office'&&mode!=='home')return null;
 const camera=params.get('camera'),values=new Map(),trace=params.get('trace');
 const scene=mode==='office'&&['pillow','roll','nap','hide','dash','wait'].includes(trace)?trace:'';
 return {office:mode==='office',scene,holiday,hobby,season:params.get('season'),sample:mode==='home'||(mode==='office'&&params.get('sample')==='nyain')?params.get('sample'):null,cameras:mode!=='office'||camera==='none'?0:camera==='one'?1:2,
  storage:{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k)}};
})();
function prepareMorning(goToOffice,count){
 // Morning links use tab-local storage. Import only the three validation
 // choices, never the player's home, audio preferences or backup.
 try{
  const options=JSON.parse(localStorage.getItem(config));
  for(const k of ['flehmen','thriller','jigTimes'])if(options?.[k])settings[k]=options[k];
 }catch{} // A blocked or unreadable store leaves the default conditions.
  const diagram=morningTrial.sample==='spec';
  s=diagram?diagramHome(new URLSearchParams(location.search)):adoptKitten('もなか','yarn','male','female');
  enterRoom(s);
  const homePhoto=!goToOffice&&morningTrial.sample==='nyain';
  // The second game day is eligible for an at-home photo. Let the live
  // work clock deliver it, just as it does for the office sample.
  const restMorning=morningTrial.holiday&&morningTrial.hobby==='morning';
  const tvMail=morningTrial.holiday&&morningTrial.hobby==='tv'&&new URLSearchParams(location.search).get('sample')==='tv';
  if(homePhoto||restMorning||tvMail){s.day=2;s.clock+=86400;s.diary.mornings=1}
  if(restMorning){s.cat={...bowl};s.prior='stayed';roomFeed().morning=true}
  const preset=restMorning&&({winter:'2026-12-11',summer:'2026-07-10',spring:'2027-03-31',top:'2026-12-11'})[morningTrial.season];
  if(!chooseStart(s,preset||(morningTrial.holiday?'2026-04-11':homePhoto?'2026-04-05':'2026-04-06')))throw Error('date');
  if(restMorning){
   seasonMorning(s,morningTrial.season==='summer'?'ask':'');
   if(morningTrial.season==='top')seasonPhase(seasonalState(s),'ask');
  }
  if(!morningTrial.holiday)s.work=freshWork();
  if(goToOffice&&!workChange(s,'change'))throw Error('work');
  s.budget={...wallet(s),coins:wallet(s).coins+count*watchGear.basic[1]};
  for(const site of ['bed','table'].slice(0,count)){
    if(!watchBuy(s,'basic',site))throw Error('camera');
  }
  // The same cat can be found on the bed in the morning and on the table
  // at lunch. Leave the boss, timer and all other events up to the game.
  const shift=watchShift,scene=morningTrial.scene;
  const seed=scene?[3330,3331,3332,3333,3334,3335].find(n=>watchPlan(n)[0]===scene):3331;
  watchShift=(v,action)=>shift(v,action,()=>(seed+.01)/6000);
  // A dedicated return sample starts just before closing on a quiet day.
  // Ordinary 7am links still have an assignment on day one.
  const selfie=morningTrial.sample==='nyain'&&!scene;
  salesInit(s).week=scene||selfie?0b01010:0b10101;
  if(selfie){
   if(!workBegin(s,true))throw Error('shift');
   salesPlan(s,()=>.25);
   workAdvance(s,catSelfieAt(s)-4);
   roomFeed().morning=true;
  }
  if(scene){
   if(!workBegin(s,true))throw Error('office');
   salesPlan(s);
   workAdvance(s,17*60+15);
  }
  const now=Date.now();
  observeDay(s,now);
  calendarTick(s,now);
  dailyNotice(s,true);
  started=true;fromTitle=false;
  if(morningTrial.holiday&&!restMorning){
   Object.assign(s,{age:20,greeting:4,meal:'done',outcome:'stayed',remaining:0});
   roomFeed().morning=true;restCat(s,100);
   if(tvMail)ensureGuests(s).seed=28; // Quiet day for this temporary TV sample.
   const a=holidayChoose(s,()=>0);
   if(['read','tv','puzzle','plane','sketch','stretch','song','photo'].includes(morningTrial.hobby))a.hobby=morningTrial.hobby;
   // A fixed page for testing the round-trip without changing the random books.
   a.book=a.hobby==='read'&&new URLSearchParams(location.search).get('book')==='rent'?3:4;
   a.mess=a.hobby==='read'&&a.book===4;
   if(holidayAdvance(s)!=='noon')throw Error('holiday');
   if(a.hobby==='tv'){
    const show=new URLSearchParams(location.search).get('sample');
    if(show==='ekiden'){
     const view=holidayView(a);
     view.tvOffset=tvRelaySlot(s,a,view,0)*9;
    }
    if(show==='nekokichi'){
     const deck=s.tvDeck=tvShuffle(),i=deck.order.indexOf(tvFilms.findIndex(f=>f[0]==='ねずみ小僧 猫吉'));
     [deck.order[0],deck.order[i]]=[deck.order[i],deck.order[0]];
     holidayView(a).tvOffset=9;
    }
   }
   if(tvMail){workAdvance(s,1014);mealPlan(s).next=s.clock+540;tvCompanion(holidayView(a)).quiet=24}
  }
  // The navigation sample uses this tab's temporary home, never a real save.
  const sample=morningTrial.sample==='journal';
  if(sample){
   installGoods(s,'mat','welcome',Math.random,0,'stored');
   nyChooseBroker(s,1);
   nyBuy(s,0,1n,true,gameDate(s));
   nyMilestones(s,gameDate(s));
   diaryCapture(s,stage);
  }
  if(!save(true))throw Error('temporary save');
  const label=document.querySelector('footer bdi');
  label.style.display='inline';
  label.innerHTML='試遊<span>・'+(morningTrial.holiday?'休日':goToOffice?'出社':'在宅')+'</span>';
  updateSoundSwitch();draw(s);hud();
  if(sample||diagram)book();
  if(diagram){catGuide();showGuideSpec()}
}

// A separate tab-local fixture for comparing a real encounter and the current
// coat. A white cat illustrates a change made later in the game's settings.
function diagramHome(params){
 const coat=knownCoat(params.get('coat'))?params.get('coat'):defaultCoat;
 const [id,name,sex]={
  monaka:['lace','もなか','female'],silver:['yarn','そら','male'],
  tuxedo:['shelf','おはぎ','female'],snow:['yarn','しらたま','female']
 }[coat];
 const v=adoptKitten(name,id,'male',sex);
 const age=params.get('age');
 const day=age==='kitten'?3:age==='young'?12:36;
 for(const morning of [youngMorning,day]){
  if(morning>day)continue;
  v.day=morning;
  v.clock=((morning-1)*24+7)*3600;
  v.diary.mornings=morning-1;
  growOvernight(v);
 }
 if(coat!==v.coatId)v.adoption.chosenCoat=v.coatId=coat;
 v.nails={cut:[0,1,2],last:day,angry:0};
 return v;
}
