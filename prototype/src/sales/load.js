// A full lorry is the starting point. Remove three or four groups of cartons to
// make the puzzle, retaining a valid packing and accepting every other one.
const makeLoad=(()=>{
 const shapes=[[0,1],[0,4],[0,1,2],[0,4,8],[0,1,4],[0,1,5],[0,4,5],[0,1,4,5]];
 const indices=Array.from({length:12},(_,i)=>i);
 const placements=shapes.map(shape=>indices.map(i=>{
   if(shape.some(d=>i+d>=12||i%4+d%4>=4))return 0;
   return shape.reduce((m,d)=>m|1<<(i+d),0)
 }));
 const puzzles=[];
 // Three distinct silhouettes. Leave 2–4 cartons on the truck, and
 // give the first parcel at least two possible starting positions.
 for(let a=0;a<shapes.length;a++)for(let b=0;b<shapes.length;b++)for(let c=0;c<shapes.length;c++){
   if(a===b||a===c||b===c)continue;
   const ids=[a,b,c],total=ids.reduce((n,i)=>n+shapes[i].length,0);
   if(total<8||total>10)continue;
   for(const [i,x] of placements[a].entries()){
     if(!x)continue;
     for(const [j,y] of placements[b].entries()){
       if(!y||(x&y))continue;
       for(const [k,z] of placements[c].entries()){
         if(!z||((x|y)&z))continue;
         const fixed=4095^(x|y|z);
         if(placements[a].some((p,t)=>p&&!(p&fixed)&&t!==i)){
           puzzles.push({ids,answer:[i,j,k],fixed});
         }
       }
     }
   }
 }
 let previous=-1;
 // For a fourth parcel, turn one more part of the fixed cargo into a
 // playable shape. Retain a carton so the starting layout has a reference.
 function expand({ids,answer,fixed}){
   const extras=[];
   placements.forEach((row,id)=>{
     if(ids.includes(id))return;
     row.forEach((mask,i)=>{
       if(mask&&mask!==fixed&&(mask&fixed)===mask){
         extras.push({ids:[...ids,id],answer:[...answer,i],fixed:fixed^mask});
       }
     });
   });
   return extras;
 }
 let larger;
 const paint=['#f4ab51','#6bd2c0','#9db7f7','#e494a8','#ac97c3'];
 function carton(kind,mark=false){
   return '<svg viewBox="0 0 20 20" aria-hidden="true" shape-rendering="crispEdges">'+
   '<path fill="#39293f" d="M0 0h20v20H0z"/><path fill="'+paint[kind]+'" d="M1 1h18v18H1z"/>'+
   '<path fill="#341325" opacity=".24" d="M1 16h18v3H1z"/><path fill="#fff6b8" d="M1 1h18v1H1zM8 2h4v5H8zM8 13h4v4H8z"/>'+
   '<path fill="#674554" d="M1 9h18v1H1z"/>'+
   (mark?'<circle cx="10" cy="10" r="8" stroke="white" stroke-width="4" fill="#c12634"/>':
   '<path fill="#fffbed" d="M2 11h6v4H2z"/><path fill="#594256" d="M3 12h1v2H3zm2 0h2v2H5z"/>')+'</svg>'
 }
 const cartons=paint.map((_,i)=>carton(i));
 const lorry='<svg class="ld-truck" viewBox="0 0 165 102" aria-hidden="true" shape-rendering="crispEdges">'+
 '<path fill="#58566d" d="M0 0h165v102H0z"/><path fill="#858297" d="M0 4h165v1H0zM0 97h165v1H0z"/>'+
 '<path fill="#30283e" d="M14 2h17v98H14zM40 2h17v98H40zM129 12h17v78h-17zM3 7h120v88H3z"/>'+
 '<path fill="#aec8d4" d="M5 9h116v84H5z"/><path fill="#fcac71" d="M3 12h2v10H3zM3 80h2v10H3z"/>'+
 '<path fill="#2a213f" d="M123 17h29v2h4v3h3v5h2v48h-2v5h-3v3h-4v2h-29zM143 10h5v11h-5zM143 81h5v11h-5z"/>'+
 '<path fill="#38b4ad" d="M124 19h27v2h4v3h2v54h-2v3h-4v2h-27z"/><path fill="#8ae1c6" d="M125 19h22v3h-22zM125 24h12v46h-12z"/>'+
 '<path fill="#3e4863" d="M140 26h10v3h2v44h-2v3h-10z"/><path fill="#70acd3" d="M142 29h7v44h-7z"/>'+
 '<path fill="#c0f6ff" d="M142 37h2v-2h2v-2h3v9h-2v2h-2v2h-3zm0 16h2v-2h2v-2h3v3h-2v2h-2v2h-3z"/>'+
 '<path fill="#fcdd7f" d="M157 27h2v8h-2zM157 67h2v8h-2z"/><path fill="#15565c" d="M125 78h12v3h-12zM125 31h2v32h-2z"/></svg>';
 return function makeLoad(){
   if(taskLevel&&!larger)larger=puzzles.flatMap(expand);
   const bank=taskLevel?larger:puzzles;
   let n=Math.floor(drawRandom()*bank.length);
   while(bank[n].fixed===previous)n=(n+1)%bank.length;
   const {ids,answer,fixed}=bank[n];previous=fixed;
   const history=[];
   let warning='';
   const used=()=>history.reduce((a,m)=>a|m,fixed);
   const fits=m=>!!m&&!(m&used());
   function pick(id){
     warning='';
     if(id==='undo'){history.pop();return}
     if(history.length===ids.length||!indices.some(i=>String(i)===id))return;
     const mask=placements[ids[history.length]][+id];
     if(fits(mask))history.push(mask);
     else warning=mask?'そこは別の荷物と重なるよ。':'そこだと荷台からはみ出すよ。';
   }
   function view(){
     const step=history.length,done=step===ids.length,stuck=!done&&!placements[ids[step]].some(fits);
     const say=done?'ぴったり！　全部載ったね。<br>あとは出発の合図だよ。':
       stuck?'次の荷物が入らないね。<br>「１つ戻す」で積み直そう。':
       (warning?warning+'<br>':'')+'赤い印を置くマスをタップ！';
     const preview=ids.map((id,i)=>{
       const active=i===step;
       const shape=shapes[id],vertical=shape.every(d=>d%4===0),horizontal=shape.every(d=>d<4);
       const size=vertical||horizontal?'<small>'+(vertical?'縦':'横')+shape.length+'</small>':'';
       const blocks=shape.map(d=>'<span style="grid-column:'+((d%4)+1)+';grid-row:'+(Math.floor(d/4)+1)+'">'+(active&&!d?carton(i,true):cartons[i])+'</span>').join('');
       return '<div class="ld-shape '+(active?'ld-now':step>i?'ld-ok':'')+(horizontal?' ld-flat':vertical?' ld-tall':'')+'"><b>'+(step>i?'✓':active?'次':i+1)+size+'</b><div>'+blocks+'</div></div>';
     }).join('');
     const bed=indices.map(i=>{
       const bit=1<<i,kind=fixed&bit?4:history.findIndex(m=>m&bit);
       const label=(Math.floor(i/4)+1)+'段目 左から'+(i%4+1)+'マス目';
       return '<button type="button" data-pick="'+i+'" aria-label="'+label+(kind<0?' 空き':' 積載済み')+'" '+(kind<0?'':'disabled')+'>'+(kind<0?'':cartons[kind])+'</button>';
     }).join('');
     return {speaker:'上司',say,html:'<div class="ld-wrap"><div class="ld-row'+(ids.length===4?' ld-four':'')+'">'+preview+'<button data-pick="undo" type="button" '+(step?'':'disabled')+'>１つ戻す</button></div><div class="ld-road">'+lorry+'<div class="ld-bed">'+bed+'</div></div></div>',
        action:'この荷物で出発',ready:done}
   }
   function result(){
     const n=history.length;
     return {score:n===ids.length?2:n===ids.length-1?1:0,headline:n===ids.length?'１台に積み切れた！':'積み込みの途中',
       detail:'積んだ荷物　'+n+' / '+ids.length+' 組',
       tip:'形を組み合わせて、すき間を減らすと<br>１台で運べる荷物が増えるよ。'}
   }
   return {view,pick,result,commit:()=>history.length===ids.length,solution:()=>answer.map(String)}
 }
})();
