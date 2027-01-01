// Keep the workday and real-time controls separate. Only the parent settles an
// assignment. Replaying the bounded input log restores a game without rewards.
const actionGame=['photo','inspect','demo','pitch'].includes(opts.id);
const special=opts.id==='sales'?trade:opts.id==='proof'?proofSheet:null;
const workTime=shiftClock(start,expire,()=>pauseSales());
let report=null,reported=false,rendered='',lastSave=0,historyLog=[],replyTimer;
let pressAt=-Infinity,speedMark='';
function fit(){
 if(special&&phase!=='ready')return special.size();
 const W=$('shell').clientWidth,H=$('shell').clientHeight,wide=W/H>1.16;
 const w=wide?780:390,h=wide?432:Math.max(680,Math.min(818,H*390/W));
 const k=Math.min(W/w,H/h,wide?1.36:1.2);
 main.classList.toggle('wide',wide);
 Object.assign(main.style,{width:w+'px',height:h+'px',left:(W-w)/2+'px',top:(H-h)/2+'px',transform:'scale('+k+')'})
}
function who(s){return remote&&['上司','後輩'].includes(s)?s+'（通話中）':s}
function frame(speaker,say,content,controls){
 const playing=phase==='active',ready=phase==='ready',done=phase==='result';
 const clock=ready?start:workTime.now();
 const junior=speaker===who('後輩');
 // During a customer's phone call there is no second caller on screen.
 const showCaller=remote&&(junior||speaker===who('上司'));
 const left=ready?'<div class="who">'+btn('cancel','‹ 戻る')+'</div>':whoTag;
 const mood=ready?'arrive':done?(report.score===2?'win':report.score===0?'bad':'normal'):'normal';
 const update=t=>drawFrame($('art'),ready?'desk':'report',t,mood);
 main.className=phase;
 main.innerHTML='<header>'+left+'<b>'+(done?'仕事の結果':current.name)+'</b><div class="headR"><span class="clock">'+clockText(clock)+'</span>'+(playing?btn('pause','中断'):soundKey())+'</div></header>'+
   '<div id="scene" class="'+(ready?'office':'table')+'"><canvas id="art" aria-label="仕事中の下僕"></canvas>'+
   (showCaller?'<div class="liveFace"><div><i></i>'+(junior?'後輩':'上司')+'と通話中</div><canvas id="boss" width="80" height="60"></canvas></div>':ready?'<span class="place">出社　'+(opts.manager?'営業所':'営業部')+'</span>':'')+
  (done?speedMark:'')+'</div><div id="say" aria-live="polite"><strong>'+speaker+'</strong><div>'+say+'</div></div>'+
   '<section><div class="panel">'+content+'</div><div id="controls">'+controls+'</div></section>';
 if(showCaller)drawCaller($('boss').getContext('2d'),people,junior?'junior':'boss',1);
 redrawArt=()=>update(playing?workTime.now():clock);fit();update(clock);if(playing)workTime.mount(update)
}
function prepare(){
 current={...catalog.find(item=>item.id===opts.id)};
 const manager=opts.manager&&managerTasks[current.id];
 if(manager)[current.name,current.ask]=manager;
 if(orderQty&&['proof','inspect','route'].includes(current.id)){
  const next={proof:'印刷前の確認をお願い。',inspect:'箱のチラシの束を確認しよう。',route:'ほかの荷物も一緒に届けよう。'};
  current.ask=bakery+'　'+orderQty.toLocaleString('ja-JP')+'枚<br>'+next[current.id]
 }
 game=current.factory?.(remote);workTime.plan(game?.duration);
 workSound.toggle(!!opts.sound);
 if(saved)return launch();
 const level=opts.level||0;
 const warning=opts.warning?'<span class="warning">担当０件　全件自動対応で査定Ｄ</span>':level?'<span class="familiar">慣れ '+(level+1)+' / 3'+(opts.record?.streak?'　'+opts.record.streak+'回連続成功':'')+'</span>':'<div class="line"></div>';
 const inner='<div class="readycard'+(opts.warning||level?' warn':'')+'">'+icon(current.id)+
  '<b>'+current.name+' <small>最大＋'+opts.max+'点</small></b><div class="rule">'+current.rule+'</div>'+warning+workTime.settings()+
  '<small>'+(opts.study?'業務知識で時間＋'+(opts.study*5)+'％ ・ ':'どの速さでも配点は同じ。')+'記録は「ふつう」換算</small></div>';
 frame(who(manager?'後輩':'上司'),game?.request||(Array.isArray(current.ask)?current.ask[+remote]:current.ask),inner,
  btn('delegate','自動対応 −1点','dim')+btn('begin',workTime.startLabel(),'sun'))
}
function progress(){
 if(closed||reported||phase!=='active')return;
 lastSave=performance.now();
 const data={v:1,id:opts.id,speed:workTime.speed,elapsed:workTime.elapsed,played:workTime.played,visited,
  visitMs:visiting?.ms??null,actions:historyLog,special:special?.save()};
 send('onProgress',JSON.parse(JSON.stringify(data)))
}
function renderAction(){
 if(phase!=='active'||paused||closed)return;
 if(visiting)visitFrame();
 else{
  if(!workTime.tick())return;
  const t=workTime.elapsed;
  game?.paint?.(main.querySelector('.panel'),t);
  if(game?.ended?.(t))return expire();
  if(visitDue()&&!visitAfterAnswer.has(current.id)&&!drag&&!main.querySelector('button:active')&&
    performance.now()-pressAt>240&&
    (current.id!=='pitch'||game.betweenSlides(t)))startVisit()
 }
 if(performance.now()-lastSave>950)progress();
 frameRequest=requestAnimationFrame(renderAction)
}
function launch(){
 phase='active';workTime.begin(saved?.elapsed);workSound.playing(true);
 if(!saved)send('onStart');
 if(special){
  redrawArt=null;
  $('base').textContent=frameElement.desk.styles[opts.id==='sales'?'trade':'proof'];
  special.open(saved?.special)
 }else{
  const v=game.view(0);
  frame(who(v.speaker),v.say,v.html,current.id==='inspect'?'<div class="action-note"><b>検品記録</b><div class="qc-trace">'+('<i></i>'.repeat(12))+'</div></div>':btn('commit',v.action,'sun',v.ready?'':'disabled'));
  rendered=v.html;
  if(Array.isArray(saved?.actions)){
   for(const event of saved.actions.slice(0,800)){
    if(!Array.isArray(event))continue;
    const [t,pick]=event;
    if(!Number.isFinite(t)||t<0||t>workTime.elapsed||typeof pick!=='string')continue;
    if(pick==='!'){
     if(!game.view(t).ready)continue;
     if(game.commit(t))return finish()
    }else{
     const valid=[...main.querySelectorAll('[data-pick]')].some(b=>!b.disabled&&b.dataset.pick===pick);
     if(!valid)continue;
     game.pick?.(pick,t)
    }
    historyLog.push([t,pick]);syncPanel(t)
   }
  }
  syncPanel(workTime.elapsed)
 }
 if(remote&&visited&&Number.isFinite(saved?.visitMs))startVisit(Math.max(0,Math.min(3800,saved.visitMs)));
 lockUntil=performance.now()+180;
 progress();
 if(saved||document.hidden)pauseSales();
 else renderAction()
}
function syncPanel(t){
 const v=game.view(t),panel=main.querySelector('.panel');
 main.querySelector('#say strong').textContent=who(v.speaker);
 main.querySelector('#say div').innerHTML=v.say;
 const face=main.querySelector('.liveFace');
 if(face)face.hidden=!['上司','後輩'].includes(v.speaker);
 if(rendered!==v.html){
  rendered=v.html;
  const focus=document.activeElement?.dataset.pick;
  panel.innerHTML=v.html;
  if(focus!=null)panel.querySelector('[data-pick="'+focus+'"]')?.focus({preventScroll:true})
 }
 const button=main.querySelector('[data-action="commit"]');
 if(button){button.textContent=v.action;button.disabled=!v.ready}
 game.paint?.(panel,t)
}
function playInput(b){
 if(paused||visiting||phase!=='active'||b.disabled||performance.now()<lockUntil||!workTime.tick())return;
 const t=workTime.elapsed;
 const {pick,action}=b.dataset;
 if(pick!==undefined){const fx=game.pick?.(pick,t);workSound.fx(fx||'tick')}
 else if(action==='commit'&&game.view(t).ready){
  const name=b.textContent;
  if(game.commit(t))return finish();
  workSound.fx(name==='シャッター'?'shutter':['名刺を切る','資料をとじる'].includes(name)?'stamp':'flip')
 }else return;
 if(historyLog.length<800)historyLog.push([t,pick??'!']);
 if(game.ended?.(t))return expire();
 syncPanel(t);
 if(action==='commit'&&visitDue()&&visitAfterAnswer.has(current.id)&&
   (!game.betweenRounds||game.betweenRounds()))startVisit();
 else progress()
}
function complete(score,reason,extra={}){
 if(phase!=='active')return;
 cancelAnimationFrame(frameRequest);workTime.stop();phase='result';lockUntil=Math.max(lockUntil,performance.now()+320);
 workSound.playing(false);
 if(reported)return;
 reported=true;
 // Normalize records to standard speed so changing pace never improves a time.
 const tenths=Math.max(1,Math.ceil(workTime.elapsed*10));
 if(extra.outcome==='win'){
  if(workTime.fastThroughout())speedMark='<span class="speedMark" role="status">★ スピードクリア！</span>';
  const level=opts.level||0,best=Math.min(opts.record?.best[level]||tenths,tenths);
  const streak=(opts.record?.streak||0)+1;
  whoTag='<div class="who record">'+(streak===1?'成功！':streak+'回連続成功')+
   '<small>慣れ'+(level+1)+'・ふつう換算 今回'+(tenths/10).toFixed(1)+'秒 ベスト'+(best/10).toFixed(1)+'秒</small></div>';
 }
 send('onResult',{score,reason,tenths,minutes:Math.min(30,workTime.now()-start),speed:workTime.speed,cameo:visited,...extra})
}
function expire(){
 // A last tap aimed at the outgoing controls can land on the result instead.
 lockUntil=performance.now()+750;
 if(special){special.expire();progress();return}
 // Inspection and presentation end on their own. An attempted performance
 // receives its regular grade, an unattended one counts as a timeout.
 finish(!game.duration||!historyLog.length)
}
function finish(timeout=false){
 if(phase!=='active')return;
 report=game.result();
 // A deadline preserves real progress. A deliberate bad decision can cost more.
 const outcome=report.score===2?'win':report.score===1?'partial':timeout?'timeout':'loss';
 const points=outcome==='win'?opts.max:outcome==='partial'?1:outcome==='loss'&&opts.max===3?-2:-1;
 if(outcome==='timeout')report={...report,headline:'時間切れ',reply:''};
 complete(points,report.headline,{outcome});
 const contents='<div class="report"><div class="result-title"><div><span>'+current.name+'</span><h1>'+report.headline+'</h1></div>'+icon(current.id)+'</div><p>'+report.detail+'</p><div class="score"><b>業績評価</b><strong class="'+(points<0?'loss':'')+'">'+signed(points)+'</strong></div></div>';
 workSound.fx(outcome==='timeout'?'end':points>0?'win':points<0?'loss':'flat');
 const back=btn('back','仕事に戻る','sun');
 frame(who('上司'),report.tip,contents,back);
 if(report.reply){
  const line=$('say'),face=main.querySelector('.liveFace');
  if(face)face.hidden=true;
  line.querySelector('strong').textContent=report.replyWho;
  line.querySelector('div').textContent=report.reply;
  replyTimer=setTimeout(()=>{
   if(closed)return;
   if(face)face.hidden=false;
   line.querySelector('strong').textContent=who('上司');
   line.querySelector('div').innerHTML=report.tip
  },2200)
 }
}
function pauseSales(partial=false){
 if(phase!=='active'||paused||closed)return;
 cancelAnimationFrame(frameRequest);paused=true;drag=null;
 workTime.hold();workSound.pause(true);progress();
 const text=partial?'<b>赤丸は '+marks.length+' / 3 個です</b><p>このまま提出しますか？<br>残りは上司が確認します。</p>'+btn('resume','もう少し探す','mint')+btn('help','このまま提出する'):
  '<div class="popTop"><b>中断中</b>'+soundKey()+'</div>'+workTime.options()+btn('resume','つづきから','sun');
 main.insertAdjacentHTML('beforeend','<div class="veil"><div class="pop" role="dialog" aria-modal="true" aria-label="中断中">'+text+'</div></div>');
 for(const el of main.children)if(!el.classList.contains('veil'))el.inert=true;
 main.querySelector('[data-action="resume"]').focus({preventScroll:true})
}
function resume(help){
 main.querySelector('.veil')?.remove();
 syncVisitInput();
 paused=false;if(visiting)visiting.last=performance.now();else workTime.resume();
 workSound.pause(false);
 if(help){submitProof();progress()}
 renderAction()
}
function stopSales(){
 closed=true;clearTimeout(replyTimer);cancelAnimationFrame(frameRequest);workTime.stop();workSound.destroy()
}
const isPlay=b=>b&&(b.dataset.action==='commit'||b.hasAttribute('data-pick'));
main.addEventListener('pointerdown',e=>{
 const b=e.target.closest('button');
 if(e.isPrimary&&e.button===0)pressAt=performance.now();
 if(e.button===0&&e.isPrimary&&isPlay(b)&&actionGame){e.preventDefault();playInput(b)}
});
let lastAction=null;
main.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b||b.disabled||closed)return;
 if(isPlay(b)){if(!actionGame||!e.detail)playInput(b);return}
 const {action}=b.dataset,now=performance.now();
 if(!action)return;
 if(action==='sound'){workSound.toggle(!workSound.enabled);send('onSound',workSound.enabled);return}
 if(action.startsWith('pace-')){workTime.select(+action.slice(-1));progress();return}
 if(paused){if(action==='resume'||action==='help')resume(action==='help');return}
 if(action==='pause')return pauseSales();
 if(visiting||!workTime.tick())return;
 if(phase==='ready'){
  if(action==='cancel')send('onBack');
  if(action==='begin')launch();
  if(action==='delegate')send('onClose');
  return
 }
 if(e.detail&&(now<lockUntil||Number.isFinite(pressAt)&&pressAt<lockUntil))return;
 if(e.detail&&lastAction&&now-lastAction.at<280&&lastAction.action!==action&&
   Math.hypot(e.clientX-lastAction.x,e.clientY-lastAction.y)<30&&
   ['result','back','skip','acceptloss','other'].includes(action))return;
 lastAction={action,x:e.clientX,y:e.clientY,at:now};
 if(phase==='result'&&action==='back')return send('onClose');
 special?.act(action);progress()
});
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||closed)return;
 if(phase==='ready')send('onBack');
 else if(phase==='active')paused?resume():pauseSales()
});
window.addEventListener('resize',()=>{fit();redrawArt?.()});
prepare();send('onReady');
