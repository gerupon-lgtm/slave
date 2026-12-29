// A pair of transparent spot colours on the same line drawing.
const makeInk=(()=>{
 const logos=[
 ['港町珈琲','<path d="M7 17h23v9h-2v3h-3v2H12v-2H9v-3H7zm23 2h5v6h-5M4 34h29M13 12V9l2-2V4m6 8V9l2-2V4"/><path fill="currentColor" stroke="none" d="M15 21h2v1h2v-1h2v3h-1v1h-1v1h-2v-1h-1v-1h-1z"/>'],
 ['小麦堂','<path d="M8 19H5v-7h2V9h4V7h5V6h7v1h5v2h4v3h2v7h-3v13H8zM11 19h3m11 0h3M15 25h2v2h5v-2h2M14 7l-2 5m8-6-2 6m8-5-2 5"/>'],
 ['青空文具','<path d="M7 7h24v26H7ZM4 13h6M4 20h6M4 27h6M13 12h12m-12 5h7m-7 11h5M21 28l1-5 10-10 4 4-10 10zM29 16l4 4" />'],
 ['まちかど花店','<path d="M19 23v12M19 32h-5l-4-4v-3h5l4 4m0 1h5l4-4v-3h-5l-4 4M15 7V5h8v4h5v2h2v6h-5v4H13v-4H8v-6h2V9h5zM17 12h4v4h-4z"/>'],
 ['ひだまり写真館','<path d="M4 12h8l3-5h9l3 5h7v19H4zM8 16h4m15 0h3M15 17h8v2h2v6h-2v2h-8v-2h-2v-6h2zM18 20h3"/>']
 ];
 const arrows={up:[0,-1,'上'],left:[-1,0,'左'],right:[1,0,'右'],down:[0,1,'下']};
 const one=arr=>arr[Math.floor(drawRandom()*arr.length)];
 let prev=-1,priorShift='';
 return function makeInk(){
  const rounds=[0,1].map(turn=>{
   const which=one(logos.map((_,i)=>i).filter(i=>i!==prev));prev=which;
   const choices=[];
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(i&&j&&(turn?Math.abs(i)+Math.abs(j)>=3:Math.abs(i)+Math.abs(j)===2)&&[i,j].join()!==priorShift)choices.push([i,j]);
   const [x,y]=one(choices);priorShift=[x,y].join();
   return {which,x,y,touched:false}
  });
  let idx=0;
  const cur=()=>rounds[idx];
  const aligned=r=>r.x===0&&r.y===0;
  const quality=r=>aligned(r)?'ぴったり':'ずれあり';
  function view(){
   const {which,x,y,touched}=cur(),[name,mark]=logos[which],ok=aligned(cur());
   const layer=(colour,x,y)=>'<g transform="translate('+x+' '+y+')" style="color:'+colour+';mix-blend-mode:multiply" stroke="currentColor" stroke-width="2" stroke-linejoin="round" fill="none"><path d="M1 5h8M5 1v8m34-4h8m-4-4v8M1 43h8m-4-4v8m34-4h8m-4-4v8" stroke-width="1.2"/><g transform="translate(5 5)">'+mark+'</g></g>';
   const paper='<svg class="ik-sheet" viewBox="-4 -4 56 56" role="img" aria-label="ピンクの版のずれ　横 '+x+'　縦 '+y+'">'+layer('#118fca',0,0)+layer('#ff3970',x*2.15,y*2.15)+'</svg>';
   const controls=Object.entries(arrows).map(([id,[a,b,t]])=>'<button aria-label="ピンクを'+t+'に動かす" class="ik-'+id+'" data-pick="'+id+'" '+(Math.abs(x+a)>2||Math.abs(y+b)>2?'disabled':'')+'><span></span></button>').join('');
   const say=idx?'１枚目は'+quality(rounds[0])+'。<br>２枚目もピンクを青に重ねよう。':'ピンクの版を動かして、<br>青い絵にぴったり重ねよう。';
   return {speaker:'上司',say,action:idx?'２枚目を仕上げる':'１枚目を仕上げる',ready:touched,
    html:'<div class="ik"><div class="ik-title"><b>'+name+'のロゴ</b><span>'+(idx+1)+' / 2</span></div><div class="ik-grid">'+paper+'<div class="ik-dpad">'+controls+'<i aria-hidden="true"></i></div></div><div class="ik-guide">'+(ok?'✓　ぴったり！':'四隅の十字も合わせよう')+'</div></div>'}
  }
  function pick(id){
   const v=arrows[id];if(!v)return;const c=cur(),a=c.x+v[0],b=c.y+v[1];
   if(Math.abs(a)>2||Math.abs(b)>2)return;
   c.x=a;c.y=b;c.touched=true
  }
  function solution(){
   const {x,y}=cur();return [...Array(Math.abs(x)).fill(x>0?'left':'right'),...Array(Math.abs(y)).fill(y>0?'up':'down')]
  }
  function result(){
   const score=rounds.filter(aligned).length;
   return {score,headline:score===2?'くっきり印刷できた！':score?'１枚は色ずれが残った':'２枚とも色ずれが残った',detail:rounds.map((r,i)=>(i+1)+'枚目　'+quality(r)).join('　／　'),
    tip:score===2?'色の位置合わせに使う印を<br>「トンボ」と呼ぶんだよ。':'絵より先に、端の十字を重ねると<br>ずれが見つけやすいよ。'}
  }
  return {view,pick,solution,result,commit(){if(!cur().touched)return false;if(idx)return true;idx=1;return false}}
 }
})();
