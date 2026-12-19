function finishedKitchen(k){
 return k.mode==='room'&&!busyKitchen(k)&&(k.phase==='safe'||k.phase==='tidy');
}
function kitchenResult(k){
 if(k.phase==='tidy')return '猫も床もきれいに。片付け完了！';
 return k.dishes?'運動会はおしまい。台所も片付いた。':'ホットケーキが完成！\n小麦粉も無事に片付いた。';
}
function kitchenSummary(k){
 if(k.pausedRun)return k.alone?'食事中。運動会は食後に再開できます。':'「運動会を再開」で続きから。';
 if(k.alone)return s.name+'は部屋にいます。';
 if(k.run)return '大運動会の途中。'+k.run.lap+'周目、棚の上に注目！';
 if(k.wiping)return '前足を拭いているところ。';
 if(k.mode!=='room')return {dry:'タオルで水滴を拭こう。',rinse:'お風呂の途中。白いところをなぞって洗おう。',wipe:'白い前足を拭こう。',sweep:'床の粉や足跡を拭こう。'}[k.mode];
 if(debris(k))return '落ちた物があと'+dropCount(k)+'個。タップして拾おう。';
 if(finishedKitchen(k))return kitchenResult(k);
 if(k.wet)return '猫がまだ濡れているよ。「乾かす」で続きを。';
 if(k.phase==='floor'){
  if(k.dirt)return k.dirt===1?'前足に小麦粉が。拭いてあげよう。':'毛に小麦粉が。「お風呂」で洗おう。';
  if(kitchenDirty(k))return '床に小麦粉が残っているよ。「床を拭く」で掃除しよう。';
 }
 if(roomDirty(k))return '部屋にも足跡が。「部屋を拭く」で掃除しよう。';
 return ({idle:'ホットケーキを焼いてみよう。',mix:'ホットケーキを作っているところ。',reach:'小麦粉の袋が開いたまま。しまうなら今！',paw:'前足が袋の中に！　まだ袋をしまえるよ。',fall:'小麦粉がこぼれた！　猫の様子を見よう。'})[k.phase]||'猫の様子を見てみよう。';
}
function raceHint(n,k=s.kitchen){
 if(n.plate==='empty'&&n.t<4.3)return 'まだ走るの……？';
 if(n.t<1.8)return n.lap>1?'ご好評につき、追加公演決定！':'タタタタッ……！';
 if(n.t<4.3)return n.plate==='fall'?'あっ、お皿！':n.plate==='saved'?'セーフ……！':'ガシャーン！';
 if(n.t<6.4)return '窓辺から、じーっ……';
 if(n.lap===n.laps)return raceLines[raceOutcome(k)];
 return n.lap<n.laps?'……まだ、走るの？':'これにて、千秋楽。';
}
function kitchenHint(k){
 if(k.alone&&k.mode==='room'&&s.meal==='pause')return 'ごはんの途中で、じっとしている。\n部屋に戻って、視線を変えてみよう。';
 if(k.pausedRun)return kitchenSummary(k);
 if(k.alone&&k.mode==='room'){
  if(finishedKitchen(k))return kitchenResult(k);
  if(k.phase==='mix')return '調理中。猫は部屋でごはんの時間。';
  return kitchenSummary(k)+(s.meal==='done'?'食べ終わったようです。':s.meal==='call'?'入口から鳴き声がする。':'ごはんの時間。');
 }
 if(k.run){
  const hint=raceHint(k.run,k);
  return currentCheck?.id==='encore'?hint+'\n試算　残り '+testBalance(k)+' 円':hint;
 }
 if(k.fan>0)return s.diary.bath.air?'ふわわわ……':'風は苦手。タオルの下へ、もぞもぞ。';
 if(k.mode==='sweep')return '柄を動かして、粉と足跡を拭こう。\nあと '+(k.floor.toString(2).replaceAll('0','').length+(k.extra?.length||0))+' か所';
 if(k.mode==='rinse')return !s.diary.bath.water&&k.tool<1.3?'……イヤそうな顔。':'白くなったところをなぞって洗おう。';
 if(k.wiping)return k.tool<.85?'きゅっ、きゅっ。':'前足、きれいになった。';
 if(k.mode==='dry')return '手を動かして、タオルで水滴を拭こう。';
 if(k.mode==='wipe')return '手を動かして、白い前足を拭こう。';
 if(debris(k))return '落ちた物を１つずつタップ。あと'+dropCount(k)+'個\n'+(pickupHints.has(k)?'黄色い丸が目印。':'見つからないときは「目印」。');
 if(finishedKitchen(k)){
  if(k.phase==='safe'&&!k.dishes&&k.t<1.8)return '下僕「危ない、危ない。」';
  if(k.phase==='tidy'&&k.washed&&k.t<4.1)return 'ふわふわ。さっそく毛づくろい。';
  return kitchenResult(k);
 }
 if(k.phase==='floor'){
  if(!k.dirt&&!k.wet&&!kitchenDirty(k)&&roomDirty(k))return '部屋にも白い足跡が残っている。';
  if(k.closed)return k.outside?'猫は扉の向こう。会うには「扉を開ける」。':'扉を閉めた。まだ台所にいる。';
  if(k.wet)return 'まだ、毛がぺったんこ。';
  if(k.dirt===1)return '前足に、白い粉。';
  if(!k.dirt)return '下僕「もうそこには行かないでね……」';
  return '下僕「うちの子、こんなに白かった？」';
 }
 if(k.phase==='mix'){
  const t=k.t;
  if(t<1.36)return 'ホットケーキの生地を、とろ〜り。';
  if(t<bake.flip)return 'ふつふつ……。';
  if(t<bake.off)return 'くるっ！　いい焼き色。';
  if(t<bake.butter)return '火を消して、フライパンを片付け中。';
  if(t<bake.serve)return 'バターをのせて、できあがり！';
  return '下僕「よし、焼けた！」';
 }
 return ({idle:'ホットケーキを焼こう。',reach:k.t<1.8?'あっ、小麦粉の袋が開いたまま。':'「袋をしまう」なら今！',paw:'前足が入った！　まだ袋をしまえるよ。',fall:'ぼふっ！'})[k.phase]||kitchenSummary(k);
}
function kitchenPanel(k){
 const action=(id,label,enabled=true,style='')=>'<button data-act="kit-'+id+'" class="'+style+'"'+(enabled?'':' disabled')+'>'+label+'</button>';
 const n=k.run,m=k.mode,room=m==='room',phase=k.phase;
 if(finishedKitchen(k))return row(action('back','部屋に戻る',true,'sun'));
 const back=action('back',room?'部屋に戻る':'あとで続ける');
 if(k.pausedRun)return k.alone?row(back):row(action('resume','運動会を再開',true,'sun'))+row(back);
 if(n&&raceTrials.has(n))return row(back);
 // Keep the hit areas fixed during the race. Only a falling plate can be caught.
 if(n){
  const plate={shelf:'皿は棚の上',fall:'皿を受ける',saved:'皿を救出済み',broken:'皿が割れた',empty:'皿はもうない'};
  return row(action('plate',plate[n.plate],n.plate==='fall',n.plate==='fall'?'sun':''),
   action('vase',n.vase==='shelf'?'花瓶をよける':n.vase==='saved'?'花瓶は無事':'花瓶が倒れた',n.vase==='shelf'),
   action('bag',phase==='reach'?'袋をしまう':phase==='safe'?'袋は無事':'粉がこぼれた',phase==='reach'))+row(back);
 }
 if(k.wiping)return row(action('tool','前足を拭いています',false));
 if(!room)return (m==='dry'?row(action('fan',k.fan?'風を当てています':'風を当てる',!k.fan,'mint')):'')+row(gripButton(),back);
 const floor=phase==='floor',paw=phase==='paw',items=[];
 if(phase==='idle')items.push(action('cook','ホットケーキを焼く',true,'mint'));
 if(phase==='reach'||paw)items.push(action('bag','袋をしまう',true,'mint'));
 if(debris(k))items.push(action('pick',pickupHints.has(k)?'目印を消す':'目印',true,'sun'));
 if(floor)items.push(action('door',k.closed?'扉を開ける':'扉を閉める'));
 if(kitchenCareReady(k))items.push(action('cat',k.dirt===1&&!k.wet?'前足を拭く':k.wet&&!k.dirt?'乾かす':'お風呂',true,'mint'));
 if(floor&&kitchenDirty(k))items.push(action('floor','床を拭く',true,'mint'));
 else if(roomDirty(k))items.push(action('mop','部屋を拭く',true,'mint'));
 return (items.length?row(...items.slice(0,2)):'')+(items.length>2?row(...items.slice(2)):'')+row(back);
}
function kitchenPanelKey(k){
 if(!k)return '';
 const n=k.run;
 return [k.phase,k.mode,!!k.alone,!!k.pausedRun,!!k.outside,!!k.wiping,k.closed,k.dirt,k.wet,kitchenDirty(k),roomDirty(k),dropCount(k),pickupHints.has(k),!!k.fan,k.fallen,n?.lap,n?.plate,n?.vase,n?.jump,n&&n.t>=4.3&&n.t<6.4].join('/');
}
function kitchenAction(id){
 if(id==='kitchen'&&!popup.open){
  if(!enterKitchen(s)){flash('ひと段落してから、台所へ。');return true}
  press=null;until=0;keys.clear();save();return true;
 }
 if(s.scene!=='kitchen'||popup.open)return false;
 if(!id.startsWith('kit-')&&id!=='leave')return false;
 const k=s.kitchen,op=id.slice(4);
 if(k.wiping)return true;
 if(k.pausedRun&&op!=='back'&&id!=='leave'){
  if(op==='resume'&&!k.alone){k.run=k.pausedRun;delete k.pausedRun;save()}
  return true;
 }
 press=null;until=0;
 if(op==='back'||id==='leave'){
  if(k.mode!=='room'){k.fan=0;kitchenTool(k,'room')}
  else leaveKitchen(s);
 }else if(op==='bag')putFlourAway(s);
 else if(k.run)catchDish(s,op);
 else if(op==='pick'&&debris(k)){
  if(pickupHints.has(k))pickupHints.delete(k);else pickupHints.add(k);
 }
 else if(op==='mop'&&roomDirty(k)){leaveKitchen(s);beginMop(s)}
 else if(op==='cook')cook(s);
 else if(op==='door')kitchenDoor(s);
 else if(op==='cat')careForCat(s);
 else if(op==='floor'&&kitchenDirty(k)&&k.phase==='floor')kitchenTool(k,'sweep');
 else if(op==='fan')kitchenFan(s);
 save();return true;
}
function towelReach(x){
 const dx=handleX(x,towelGrip.x)-x;
 return Math.sqrt(towelGrip.x**2+towelGrip.y**2-dx**2);
}
function towelHandle(p){return shiftedGrip()?gripPoint(p):{x:handleX(p.x,towelGrip.x),y:p.y+towelReach(p.x)}}
function guideTowel(pt,k){
 if(gripMode()!=='classic'){
  if(!press.grip){
   const mask=k.mode==='dry'?k.wet:k.dirt;
   const near=p=>Math.min(...bathSpots.map((q,i)=>mask&1<<i?dist(q,p):Infinity));
   press.direct=dist(pt,towelHandle(k.hand||towelRest))>20&&near(pt)<=bathRadius&&near(pt)<near(gripPoint(pt,gripMode(),true));
   if(press.direct)press.grip={x:0,y:0};
  }
  return press.direct?pt:guideGrip(pt,k.hand||towelRest);
 }
 // Direct strokes and dragging the visible wrist both work.
 if(!press.grip){
  const mask=k.mode==='dry'?k.wet:k.dirt;
  const nearest=at=>Math.min(...bathSpots.map((p,i)=>mask&1<<i?dist(at,p):Infinity));
  const target=toolX(pt.x,towelGrip.x),held=nearest({x:target,y:pt.y-towelReach(target)});
  const hand=towelHandle(towelRest),direct=nearest(pt);
  const onCloth=Math.abs(pt.x-towelRest.x)<=27&&Math.abs(pt.y-towelRest.y)<=18;
  if(direct<=bathRadius&&direct<held)press.grip={x:0,y:0,direct:true};
  else if(onCloth)press.grip={x:towelRest.x-pt.x,y:towelRest.y-pt.y,direct:true};
  else if(sweepHit(towelRest,hand,pt,20))press.grip={x:hand.x-pt.x,y:hand.y-pt.y};
  else press.grip={x:0,y:0};
 }
 const grip=press.grip,px=pt.x+grip.x,x=clamp(grip.direct?px:toolX(px,towelGrip.x),25,335);
 return {x,y:clamp(pt.y+grip.y-(grip.direct?0:towelReach(x)),16,344)};
}
function collectDrop(bit){
 const k=s.kitchen;
 if(!pickUp(s,bit))return;
 if(!pickupTimes.has(k))pickupTimes.set(k,new Map());
 pickupTimes.get(k).set(bit,performance.now());
 touchSound('touch',0);until=0;
 if(!debris(k))flash(kitchenDirty(k)?'全部拾った。粉と足跡は「床を拭く」で。':'全部拾った。');
 save();hud();
}
function kitchenPress(pt){
 const k=s.kitchen;
 if(k.pausedRun||k.wiping){press=null;return}
 if(k.mode!=='room'){
  const mode=k.mode;
  if(mode==='rinse'&&shiftedGrip()){
   if(!press.grip){
    press.direct=dist(pt,gripPoint(k.hand||brushRest))>20&&bathSpots.some((p,i)=>k.dirt&1<<i&&dist(p,pt)<25);
    if(press.direct)press.grip={x:0,y:0};
   }
   if(!press.direct)pt=guideGrip(pt,k.hand||brushRest);
  }
  if(mode==='sweep')pt=guideTool(pt,k.hand||{x:179,y:242});
  if(mode==='dry'||mode==='wipe')pt=guideTowel(pt,k);
  if(scrubKitchen(s,pt,press.tool)){
   touchSound(mode==='rinse'?'nuzzle':'brush',.05);
   if(k.mode!==mode||k.wiping)press=null;
   save();
  }
  if(press)press.tool=pt;
  return;
 }
 if(press.moved)return;
 press.moved=true;
 const pickup=!k.run&&debrisHit(k,pt),radius=pickup?15:21;
 if(pickup&&(pickupHints.has(k)||dist(pt,pickup)<=12)){press.drop=pickup.bit;return}
 if(!k.run&&debris(k)&&pickupHints.has(k))return;
 if(k.run&&raceTrials.has(k.run))return;
 const n=k.run;
 const dish=n&&(n.plate==='fall'||lateDish(n))?dist(pt,fallingDish(n)):Infinity;
 const vase=n?.vase==='shelf'&&pt.y>24&&pt.y<116&&Math.abs(pt.x-shelfVase)<=24;
 if(vase&&dist(pt,{x:shelfVase,y:82})<dish)activate('kit-vase');
 // A late tap on the canvas can show a missed reach, never a rescue.
 else if(dish<45&&lateDish(n))recordCatch(n,'miss',182,257);
 else if(dish<45)activate('kit-plate');
 else if(pt.x<148&&pt.y<190&&['paw','reach'].includes(k.phase))activate('kit-bag');
 else if(k.phase==='idle'&&pt.x>=119&&pt.x<=257&&pt.y>=78&&pt.y<=144)activate('kit-cook');
 // White tracks are painted on top of the debris and remain a separate job.
 else if(!k.run&&k.phase==='floor'&&(flourSpots.some((p,i)=>(k.floor&1<<i)&&dist(pt,p)<(i?radius:21))||k.extra?.some(p=>dist(pt,p)<radius)))activate('kit-floor');
 else if(pickup)press.drop=pickup.bit;
 else if(!k.run&&k.phase==='floor'&&pt.x>252&&pt.y<206)activate('kit-door');
 else if(kitchenCareReady(k)){
  const {x,y}=kitchenCatPose(k);
  if(!debris(k)||dist(pt,{x,y:y-32})<38)activate('kit-cat');
 }
}
