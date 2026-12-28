const clockText=mins=>String(Math.floor(mins/60)).padStart(2,'0')+':'+String(mins%60).padStart(2,'0');
// Pace only affects future action. A 60-second game at normal pace is 30 in-game minutes.
function shiftClock(start,expire,onHide){
 const speeds=[['ゆっくり',.5],['ふつう',1],['速い',2]];
 const preferred=saved?.speed??opts.speed;
 let pace=[0,1,2].includes(preferred)?preferred:1,active=false,held=false,spent=0,played=saved?.played??0,period=60,previous=0,redraw,shown,lastCount;
 const now=()=>start+Math.floor(spent/(actionGame?2:1)),seconds=()=>Math.ceil((period-spent)/speeds[pace][1]);
 function settings(){
  return '<div class="paces" role="group" aria-label="時間の速さ"><span>速さ<small>'+(!game?.duration?'制限時間':'所要時間')+'</small></span>'+
   speeds.map(([label,f],i)=>btn('pace-'+i,label+'<small>'+Math.ceil(period/f)+'秒</small>','','aria-pressed="'+(i===pace)+'"')).join('')+'</div>'
 }
 function plan(len){period=len||(actionGame?60:30)}
 function select(i){
  if(!speeds[i]||(active&&!held))return;
  pace=i;
  for(const el of document.querySelectorAll('.paces button'))el.setAttribute('aria-pressed',el.dataset.action==='pace-'+i);
  paint()
 }
 function paint(){
  if(!active)return;
  const counter=main.querySelector('.timeLeft');if(!counter)return;
  const left=seconds(),mins=now();
  if(lastCount!==left){
   lastCount=left;
   counter.querySelector('strong').textContent=left+'秒';
   counter.classList.toggle('urgent',left<=5)
  }
  counter.querySelector('i').style.transform='scaleX('+(1-spent/period)+')';
  const readout=main.querySelector('.pauseTime');if(readout)readout.textContent='残り '+left+'秒';
  if(shown!==mins){main.querySelector('.clock').textContent=clockText(mins);shown=mins;if(redraw)redraw(mins)}
 }
 function mount(draw){
  if(!active)return;
  main.querySelector('header .who').outerHTML='<div class="timeLeft" role="timer"><span>残り <strong></strong></span><div><i></i></div></div>';
  redraw=draw;shown=now();lastCount=-1;paint()
 }
 function stop(){active=false;held=false;redraw=null}
 function tick(){
  if(!active||held)return true;
  const t=performance.now();
  const rate=speeds[pace][1],dt=Math.min((period-spent)/rate,Math.max(0,t-previous)/1000);
  played+=dt;
  spent=Math.min(period,spent+dt*rate);
  previous=t;
  if(period-spent<1e-8){spent=period;stop();expire();return false}
  paint();return true
 }
 function begin(seconds=0){stop();spent=Math.min(period,Math.max(0,+seconds||0));previous=performance.now();active=true}
 function hold(){if(active)held=true}
 function resume(){if(active&&held){previous=performance.now();held=false}}
 function away(){if(active)onHide()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)away()});
 window.addEventListener('pagehide',away);
 return {get speed(){return pace},get period(){return period},begin,stop,hold,resume,settings,select,tick,mount,now,plan,
  get active(){return active},get holding(){return held},get elapsed(){return spent},get played(){return played},get remaining(){return seconds()},
  options:()=>active?'<div class="pauseTime">残り '+seconds()+'秒</div>'+settings()+'<small>速さを変えても、進んだ時間はそのままです。</small>':''}
}
