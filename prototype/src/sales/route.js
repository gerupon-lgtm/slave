// A road network with six or eight links. Each row is a metric with a unique
// shortest open tour. Rotate its assignment to the actual shops every round.
const makeRoute=(()=>{
 const patterns=[
  [3,6,6,7,8,9],[4,6,5,5,8,7],[4,5,5,3,6,5],[4,6,6,6,8,7],
  [2,4,5,3,5,3],[3,5,6,3,7,8],[2,6,6,5,7,7],[5,5,6,8,9,7],
  [5,3,6,4,9,6],[4,3,5,3,7,5],[4,3,6,5,8,4],[3,2,5,3,7,5]
 ];
 const places=orderQty?['会社','駅前店',orderQty>singleQty?'本店':'文具店','カフェ']:['会社','パン屋','文具店','カフェ'];
 places.push('花屋');
 const fourPatterns=[
  [4,3,4,5,4,4,4,6],[5,4,5,4,6,7,6,4],[3,5,3,5,6,6,6,7],
  [5,4,3,3,6,7,4,4],[5,5,4,5,7,6,7,6],[5,4,4,5,7,5,5,4],[3,4,3,3,6,4,4,4]
 ];
 const paths=[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]];
 const ring=[1,2,3,4];
 // Rotate or mirror the square so the eight visible links stay on the map.
 const layouts=ring.flatMap((_,i)=>{
  const row=[...ring.slice(i),...ring.slice(0,i)];
  return [row,row.slice().reverse()];
 });
 const fourPaths=paths.flatMap(path=>ring.map((_,i)=>[...path.slice(0,i),4,...path.slice(i)]));
 const pickOne=a=>a[Math.floor(drawRandom()*a.length)];
 let previous;
 // Integer-pixel shop fronts. The shop silhouettes remain in place on selection.
 function icon(i){
  const color=['','#c14e38','#2779a6','#927048','#397460'][i],light=['','#ff9960','#81d0e2','#ffd693','#88e6ab'][i];
  const accent=['','#fdebc3','#cceff8','#ffe5b7','#fff1eb'][i];
  const badge=[
   '',
   '<path fill="#af5421" d="M7 12h7v1h1v2H6v-2h1z"/><path fill="#ffe382" d="M8 12h1v2H8zm3 0h1v2h-1z"/>',
   '<path fill="#d94932" d="M6 11h2v4H6z"/><path fill="#298267" d="M8 12h2v3H8z"/><path fill="#d39320" d="M11 11h2v4h-2z"/>',
   '<path fill="#723b29" d="M7 11h8v3h-2v1H8v-1H7zm6 1v1h1v-1z" fill-rule="evenodd"/>',
   '<path fill="#267953" d="M9 12h2v3H9z"/><path fill="#dd4d82" d="M8 10h3v1h2v2H7v-2h1z"/>'
  ][i];
  return '<svg viewBox="0 0 26 20" width="31" height="23" aria-hidden="true" shape-rendering="crispEdges">'+
   '<path fill="#362e43" d="M4 1h18v2h1v2h1v2h1v3h-2v8h2v1H1v-1h2v-8H1V7h1V5h1V3h1z"/>'+
   '<path fill="'+accent+'" d="M4 9h18v9H4z"/><path fill="#423344" d="M16 10h5v8h-5zM5 15h10v1H5z"/>'+
   '<path fill="'+light+'" d="M17 11h3v7h-3z"/><path fill="#fff6d4" d="M17 11h3v3h-3z"/>'+
   '<path fill="'+color+'" d="M5 2h16v2h1v2h1v2h1v1H2V8h1V6h1V4h1z"/>'+
   '<path fill="'+light+'" d="M5 2h16v1H5z"/><path fill="#fffcde" d="M8 3h2v3H9v3H6V7h1V5h1zm4 0h2v6h-2zm4 0h2v2h1v2h1v2h-3V6h-1z"/>'+badge+'</svg>';
 }
 function scenery(){
  const trees=[[6,31],[17,35],[147,31],[154,35],[29,95],[127,94],[10,52],[150,53],[37,58],[119,56],[64,78],[91,77],[43,93],[108,92]];
  const tree=([x,y])=>'<g transform="translate('+x+' '+y+')"><path fill="#9db982" d="M0 8h8v2H0z"/><path fill="#76533e" d="M3 6h2v4H3z"/><path fill="#3f8660" d="M3 0h2v1h1v2h1v2h1v2H0V5h1V3h1V1h2z"/><path fill="#75bd68" d="M3 0h2v2h1v2H5v1H1V3h1V1h1z"/><path fill="#c8e686" d="M3 1h1v2H3z"/></g>';
  return '<svg class="route-land" viewBox="0 0 165 105" preserveAspectRatio="none" aria-hidden="true" shape-rendering="crispEdges">'+
   '<path fill="#b5db98" d="M0 0h38v29H28v7H0zM126 0h39v39h-20v-6h-19zM29 83h112v22H29z"/>'+
   '<path fill="#edebc7" d="M0 39h29v2H0zm24-14h2v37h-2zm113 2h2v36h-2zm0 17h28v2h-28zM56 73h53v2H56z"/>'+
   '<path fill="#8bcdd5" d="M0 79V58h12v2h7v4h2v9h-4v4H8v2zm165 6V54h-6v6h-8v3h-6v8h5v8h7v6z"/>'+
   '<path fill="#cff6ea" d="M1 64h7v1H1zm8 5h6v1H9zm141-2h6v1h-6zm9 4h5v1h-5z"/>'+trees.map(tree).join('')+'</svg>';
 }
 const landscape=scenery(),icons=places.map((_,i)=>i?icon(orderQty>singleQty&&i===2?1:i):'');
 return function makeRoute(home){
  const four=taskLevel===2,shops=four?ring:[1,2,3];
  const tours=four?fourPaths:paths;
  const points=four?[[165,112],[44,34],[286,34],[286,175],[44,175]]:[[165,112],[165,33],[44,175],[286,175]];
  const edges=four?[[0,1],[0,2],[0,3],[0,4],[1,2],[2,3],[3,4],[4,1]]:[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
  const weights=pickOne(four?fourPatterns:patterns),perm=pickOne((four?layouts:paths).filter(p=>p!==previous));
  previous=perm;
  const order=[],cost=points.map(()=>points.map(()=>0)),map=[0,...perm];
  edges.forEach(([a,b],i)=>{cost[map[a]][map[b]]=cost[map[b]][map[a]]=weights[i]});
  // There is no direct road between opposite corners. The company is
  // the shortest connection for these pairs in every four-shop layout.
  if(four)for(const i of [1,2])cost[i][i+2]=cost[i+2][i]=cost[0][i]+cost[0][i+2];
  const dist=seq=>seq.reduce((sum,shop,i)=>sum+cost[seq[i-1]||0][shop],0);
  const best=tours.reduce((a,b)=>dist(a)<dist(b)?a:b),goal=dist(best);
  function view(){
   const complete=order.length===shops.length,km=dist(order);
   const route=[0];
   order.forEach((shop,i)=>{
    if(four&&i&&Math.abs(shop-order[i-1])===2)route.push(0);
    route.push(shop);
   });
   const chosen=(a,b)=>route.some((v,i)=>i&&((v===a&&route[i-1]===b)||(v===b&&route[i-1]===a)));
   const roads=edges.map(([a,b])=>{
    const [x,y]=points[a],[u,v]=points[b];
    const on=chosen(a,b);
    const line=' x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'"';
    return '<line'+line+' stroke="'+(on?'#114641':'#b5a582')+'" stroke-width="14"/><line'+line+
     ' stroke="'+(on?'#187367':'#fff5d8')+'" stroke-width="10"/><line'+line+
     ' stroke="'+(on?'#edffbc':'#ceb997')+'" stroke-width="2" stroke-dasharray="6 6"/>';
   }).join('');
   const distances=edges.map(([a,b])=>{
    const [x,y]=points[a],[u,v]=points[b];
    // Pull the lower labels inward so the stop numbers have room.
    const inset=!four&&a===0&&b!==1;
    const left=(x+u)/2+(inset?(b===2?7:-7):0);
    const top=(y+v)/2+(inset?-3.5:a===0?2:0);
    return '<span class="route-km'+(chosen(a,b)?' route-on':'')+'" style="left:'+left+'px;top:'+top+'px" aria-label="'+places[a]+'から'+places[b]+'まで'+cost[a][b]+'キロ">'+cost[a][b]+'<small>km</small></span>';
   }).join('');
   const stops=shops.map(i=>{
    const [x,y]=points[i],num=order.indexOf(i)+1;
    return '<button class="route-shop" type="button" data-pick="'+i+'" aria-pressed="'+!!num+'" style="left:'+(x-36)+'px;top:'+(y-26)+'px">'+
     icons[i]+places[i]+(num?'<b>'+num+'</b>':'')+'</button>';
   }).join('');
   const chosenNames=four?'<span>目標 <b>'+goal+' km</b></span><span>合計 <b>'+km+' km</b></span>':[0,1,2].map(n=>'<span>'+(order[n]?places[order[n]]:'―')+'</span>').join('<i>→</i>');
   return {
    speaker:'上司',say:four?'会社から４店を回ってね。<br>斜め向かいへは会社を通るよ。':'会社から回る順に３店をタップ。<br>'+(home?'最短ルートを配送係に教えよう！':'目標の距離で届けよう！'),
    html:'<div class="route"><div class="route-map">'+landscape+
     '<svg class="route-roads" viewBox="0 0 330 210" aria-hidden="true">'+roads+'</svg>'+distances+
     '<span class="route-origin">会社</span>'+(four?'':'<span class="route-target">目標<b>'+goal+' km</b></span>'+
     '<span class="route-total">合計<b>'+km+' km</b></span>')+stops+
     '</div><div class="route-order'+(four?' route-four':'')+'" aria-live="polite">'+chosenNames+'</div><button type="button" data-pick="undo" class="route-undo" '+(order.length?'':'disabled')+'>１つ戻す</button></div>',
    action:home?'配送係に送る':'この順で出発',ready:complete
   }
  }
  function pick(id){
   if(id==='undo'){order.pop();return}
   const shop=Number(id);
   if(!shops.includes(shop))return;
   const found=order.indexOf(shop);
   if(found===-1)order.push(shop);else order.splice(found,1)
  }
  function result(){
   const complete=order.length===shops.length,km=dist(order),exact=complete&&km===goal;
   return {score:exact?2:(complete?km-goal<=2:order.length===shops.length-1)?1:0,
    headline:exact?(home?'最短ルートを提案！':'最短ルートでお届け！'):complete?(home?'配送係に送信！':shops.length+'店にお届け！'):'上司がルートを決定',
    detail:(complete?'合計 '+km+' km':order.length+'店を選択')+'　最短 '+goal+' km'+
     (exact?'':'<br>最短順　'+best.map(i=>places[i]).join(four?'→':' → ')),
    tip:places[best[0]]+'から回ると最短だね。<br>'+(cost[0][best[0]]>Math.min(...cost[0].slice(1))?'近い店が先とは限らないよ。':'最後の道の長さも比べよう。')
   }
  }
  return {view,pick,solution:()=>best.map(String),commit:()=>order.length===shops.length,result}
 }
})();
