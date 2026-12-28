// All steps process the same sheets. Completion is limited by the slowest one.
const makeFlow=(()=>{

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
 const cut=icon('<path fill="#352c4b" d="M1 4h18v14H1z"/><path fill="#88cbc0" d="M2 5h16v12H2z"/><path fill="#fff6d9" d="M4 6h9v9H4z"/><path fill="#e2b942" d="M12 5h2v12h-2z"/><path fill="#752e28" d="M13 1h3v15h-3z"/><path fill="#ec744b" d="M14 2h1v10h-1z"/>');
 const person=icon('<path fill="#34253f" d="M5 1h10v1h2v2h1v8h-2v2h-2v1h2v1h1v3H3v-3h1v-1h2v-1H4v-2H2V4h1V2h2z"/><path fill="#844636" d="M5 2h10v1h1v2h1v3H3V5h1V3h1z"/><path fill="#ffd09a" d="M7 5h2v1h3v1h4v5h-2v1H6v-1H4V7h2V6h1z"/><path fill="#37283d" d="M7 8h1v2H7zm5 0h1v2h-1zm-3 3h2v1H9z"/><path fill="#9cd9ef" d="M6 15h8v1h2v2H4v-2h2z"/><path fill="#db4a49" d="M9 15h2v3H9z"/>');
 return function makeFlow(){
  const labels=taskLevel?['印刷','裁断','検品','梱包']:['印刷','検品','梱包'];
  const art=taskLevel?[pictures[0],cut,...pictures.slice(1)]:pictures;
  // A plan is a multiset of helpers. Require exactly that many at each shortfall.
  const plans=taskLevel?['001','002','003','110','112','113','220','221','223','330','331','332','012','013','023','123']:['00','11','22','01','12','02'];
  const plan=choose(plans.filter(p=>p!==lastPlan));
  const staff=plan.length;
  lastPlan=plan;
  const goal=choose([60,70,80,90]),job=choose(jobs);
  const needed=labels.map((_,i)=>[...plan].filter(n=>+n===i).length);
  const base=needed.map((n,i)=>{
   if(!n)return goal+choose([0,10,20]);
   // Old jobs replay the same random draws, including a possible ten-sheet shortage.
   if(!taskLevel)return n===2||i===+plan[0]?goal-n*bonus:goal-choose([bonus,10]);
   return goal-n*bonus+choose(taskLevel===2?[0,5,10,15]:[0,10]);
  });
  const start=Math.min(...base),sent=[];
  const count=i=>sent.filter(x=>x===i).length;
  const rates=()=>base.map((v,i)=>v+count(i)*bonus);
  const output=()=>Math.min(...rates());
  const workers=n=>n===0?(sent.length===staff?'—':'＋1人'):person.repeat(n)+(sent.length<staff?'＋':'');
  function view(){
   const full=sent.length===staff;
   const row=(v,i)=>{
    const n=count(i),limit=goal+staff*bonus+20;
    const desc=labels[i]+' 毎時'+v+'枚、応援'+n+'人'+(full?'':'。タップで１人追加');
    return '<button type="button" aria-label="'+desc+'" data-pick="'+i+'" aria-pressed="'+!!n+'" '+(full?'disabled ':'')+'class="fl-step">'+
     art[i]+'<span>'+labels[i]+'</span>'+
     '<span class="fl-bar"><i style="width:'+100*v/limit+'%"></i><b style="left:'+100*goal/limit+'%"></b></span>'+
     '<span class="fl-rate">'+v+'<small>枚</small></span><span class="fl-team">'+workers(n)+'</span></button>';
   };
   return {
    speaker:opts.manager?'後輩':'上司',
    say:full?'この割り振りでいいかな？<br>「１人戻す」で変更できるよ。':'応援１人で毎時＋20枚。<br>手伝ってほしい工程をタップ！',
    html:'<div class="flow'+(taskLevel?' fl-four':'')+'"><div class="fl-top"><b>'+job+'の印刷</b><span>１時間の目標　'+goal+'枚</span></div>'+
     rates().map(row).join('')+
     '<div class="fl-foot"><span>１人 ＋20枚</span><span>応援 あと'+(staff-sent.length)+'人</span>'+
     '<button type="button" data-pick="undo" '+(sent.length?'':'disabled')+'>１人戻す</button></div></div>',
    action:'この配置で進める',ready:full
   }
  }
  function pick(id){
   if(id==='undo')sent.pop();
   else if(sent.length<staff&&/^[0-3]$/.test(id)&&+id<labels.length)sent.push(Number(id))
  }
  function result(){
   const value=output(),score=value>=goal?2:value>start?1:0;
   const best=labels.map((name,i)=>needed[i]?name+needed[i]+'人':'').filter(Boolean).join('・');
   return {score,headline:score===2?'生産目標を達成！':score?'あと少しで目標！':'配置を見直そう',
    detail:'毎時 '+start+'枚 → '+value+'枚　目標 '+goal+'枚',
    tip:score===2?'一番遅い工程がボトルネック。<br>そこに応援を送ろう。':best+'なら達成！<br>最も遅い工程が仕上がりを決めるよ。'}
  }
  return {view,pick,commit:()=>sent.length===staff,result,
   catTip(){
    const row=needed.findIndex((n,i)=>count(i)<n);
    return row<0?'応援の人たちを見守っている。':labels[row]+'の欄を前足でちょいっ。';
   }};
 }
})();
