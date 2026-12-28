// All three steps process the same sheets. Completion is limited by the slowest one.
const makeFlow=(()=>{
 const labels=['印刷','検品','梱包'];
 const jobs=['チラシ','ポスター','招待状','クーポン券','封筒','年賀状'];
 const choose=items=>items[Math.floor(drawRandom()*items.length)];
 const bonus=20;
 let lastPlan='';
 // Each illustration uses the same 20 × 20 pixel grid.
 const icon=body=>'<svg aria-hidden="true" viewBox="0 0 20 20" shape-rendering="crispEdges">'+body+'</svg>';
 const pictures=[
  icon('<path fill="#30253f" d="M4 1h12v5h2v1h1v9h-3v3H4v-3H1V7h1V6h2z"/><path fill="#fdf2d7" d="M5 2h10v4H5zm0 11h10v5H5z"/><path fill="#4c8ea5" d="M2 7h16v8h-2v-3H4v3H2z"/><path fill="#a9e1db" d="M2 7h16v2H2z"/><path fill="#ffca65" d="M15 9h2v2h-2z"/><path fill="#73546b" d="M7 4h6v1H7zm0 10h6v1H7zm0 2h4v1H7z"/>'),
  icon('<path fill="#34253f" d="M2 1h11v2h2v14H2z"/><path fill="#fff6dc" d="M3 2h9v2h2v12H3z"/><path fill="#c86e55" d="M4 4h5v1H4zm0 3h7v1H4zm0 3h7v1H4z"/><path fill="#34253f" d="M8 5h6v1h2v2h1v5h-1v1h1v1h1v1h1v2h-1v1h-2v-1h-1v-1h-1v-1h-1v-1H8v-1H6v-2H5V8h1V6h2z"/><path fill="#8cded7" d="M8 6h6v1h1v1h1v4h-1v1h-1v1H8v-1H7v-1H6V8h1V7h1z"/><path fill="#fff" d="M8 8h3v1H9v2H8z"/><path fill="#ff9755" d="M14 14h1v1h1v1h1v1h1v1h-2v-1h-1v-1h-1z"/>'),
  icon('<path fill="#34253f" d="M4 2h12v2h1v2h1v1h1v11H1V7h1V6h1V4h1z"/><path fill="#ec974a" d="M2 8h16v9H2z"/><path fill="#ffcb72" d="M5 3h10v1h1v2h1v1H3V6h1V4h1z"/><path fill="#b95436" d="M8 3h4v4H8zm0 5h4v4H8z"/><path fill="#fff3d0" d="M4 11h5v4H4z"/><path fill="#392b44" d="M5 12h1v2H5zm2 0h1v2H7zm6 1h3v2h-3z"/>')
 ];
 const person=icon('<path fill="#34253f" d="M5 1h10v1h2v2h1v8h-2v2h-2v1h2v1h1v3H3v-3h1v-1h2v-1H4v-2H2V4h1V2h2z"/><path fill="#844636" d="M5 2h10v1h1v2h1v3H3V5h1V3h1z"/><path fill="#ffd09a" d="M7 5h2v1h3v1h4v5h-2v1H6v-1H4V7h2V6h1z"/><path fill="#37283d" d="M7 8h1v2H7zm5 0h1v2h-1zm-3 3h2v1H9z"/><path fill="#9cd9ef" d="M6 15h8v1h2v2H4v-2h2z"/><path fill="#db4a49" d="M9 15h2v3H9z"/>');
 return function makeFlow(){
  // Either split the two helpers, or send both to the same step.
  const plan=choose(['00','11','22','01','12','02'].filter(p=>p!==lastPlan));
  lastPlan=plan;
  const goal=choose([60,70,80,90]),job=choose(jobs);
  const a=Number(plan[0]),b=Number(plan[1]);
  const base=labels.map((_,i)=>i===a&&i===b?goal-2*bonus:i===a?goal-bonus:i===b?goal-choose([bonus,10]):goal+choose([0,10,20]));
  const start=Math.min(...base),sent=[];
  const count=i=>sent.filter(x=>x===i).length;
  const rates=()=>base.map((v,i)=>v+count(i)*bonus);
  const output=()=>Math.min(...rates());
  const workers=n=>n===0?(sent.length===2?'—':'＋1人'):person.repeat(n)+(sent.length<2?'＋':'');
  function view(){
   const full=sent.length===2;
   const row=(v,i)=>{
    const n=count(i),limit=goal+60;
    const desc=labels[i]+' 毎時'+v+'枚、応援'+n+'人'+(full?'':'。タップで１人追加');
    return '<button type="button" aria-label="'+desc+'" data-pick="'+i+'" aria-pressed="'+!!n+'" '+(full?'disabled ':'')+'class="fl-step">'+
     pictures[i]+'<span>'+labels[i]+'</span>'+
     '<span class="fl-bar"><i style="width:'+100*v/limit+'%"></i><b style="left:'+100*goal/limit+'%"></b></span>'+
     '<span class="fl-rate">'+v+'<small>枚</small></span><span class="fl-team">'+workers(n)+'</span></button>';
   };
   return {
    speaker:opts.manager?'後輩':'上司',
    say:full?'いちばん少ない工程が、<br>１時間の仕上がりを決めるよ。':'応援１人で、毎時＋20枚。<br>手伝ってほしい工程をタップ！',
    html:'<div class="flow"><div class="fl-top"><b>'+job+'</b><span>１時間の目標　'+goal+'枚</span></div>'+
     rates().map(row).join('')+
     '<div class="fl-foot"><span>仕上がり<b>'+output()+'枚</b></span><span>応援 あと'+(2-sent.length)+'人</span>'+
     '<button type="button" data-pick="undo" '+(sent.length?'':'disabled')+'>１人戻す</button></div></div>',
    action:'この配置で進める',ready:full
   }
  }
  function pick(id){
   if(id==='undo')sent.pop();
   else if(sent.length<2&&['0','1','2'].includes(id))sent.push(Number(id))
  }
  function result(){
   const value=output(),score=value>=goal?2:value>start?1:0;
   const best=a===b?labels[a]+'に２人':labels[a]+'と'+labels[b]+'に１人ずつ';
   return {score,headline:score===2?'生産目標を達成！':score?'あと少しで目標！':'配置を見直そう',
    detail:'毎時 '+start+'枚 → '+value+'枚　目標 '+goal+'枚',
    tip:score===2?'一番遅い工程がボトルネック。<br>そこに応援を送ろう。':best+'送れば、<br>毎時'+goal+'枚まで仕上げられるよ。'}
  }
  return {view,pick,commit:()=>sent.length===2,result};
 }
})();
