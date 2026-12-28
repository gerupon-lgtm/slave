// Each supplier quotes a price per box and a single delivery charge per order.
const makeCost=(()=>{
 const suppliers=['青空文具','こまち屋','緑の商会'];
 const goods=['コピー用紙','封筒','ボールペン','付せん','クリップ','伝票'];
 const choose=items=>items[Math.floor(drawRandom()*items.length)];
 const options=[1,2,3,4].map(qty=>{
  const group=[[],[]];
  const cap=qty>2?9:6;
  for(let a=0;a<=cap;a++)for(let b=0;b<=cap;b++)for(let c=0;c<=cap;c++){
   const shipping=[a,b,c],total=shipping.map((s,i)=>s+i*qty);
   if(new Set(total).size!==3)continue;
   // Half the examples reward rechecking a tempting low unit price.
   group[total[0]===Math.min(...total)?0:1].push(shipping)
  }
  return group;
 });
 const perms=[[0,1,2],[1,2,0],[2,0,1],[0,2,1],[2,1,0],[1,0,2]];
 function store(i){
  const [roof,shade]=[['#559ed7','#2f5e98'],['#f78766','#b94742'],['#62bfa4','#148477']][i];
  return '<svg aria-hidden="true" width="36" height="32" viewBox="0 0 18 16" shape-rendering="crispEdges">'+
   '<path fill="#38243f" d="M3 1h12v2h1v2h1v1h1v3h-2v6h1v1H1v-1h1V9H0V6h1V5h1V3h1z"/>'+
   '<path fill="#ffd896" d="M3 9h12v6H3z"/><path fill="#634153" d="M4 10h4v5H4zm5 0h5v4H9z"/>'+
   '<path fill="#bee5e1" d="M5 11h2v3H5zm5 0h3v2h-3z"/>'+
   '<path fill="#fff3cf" d="M4 2h10v1h1v2h1v1h1v2H1V6h1V5h1V3h1z"/>'+
   '<path fill="'+roof+'" d="M4 2h2v3H5v3H1V6h1V5h1V3h1zm4 0h2v3h1v3H7V5h1zm4 0h2v1h1v2h1v1h1v2h-4V5h-1z"/>'+
   '<path fill="'+shade+'" d="M1 7h4v1H1zm6 0h4v1H7zm6 0h4v1h-4z"/></svg>'
 }
 const shops=suppliers.map((_,i)=>store(i));
 let last=[];
 return function makeCost(){
  const reverse=choose([0,1]),rounds=[];
  for(const i of [0,1]){
   const qty=i+(opts.legacy?1:taskLevel===2?3:2);
   const product=choose(goods.filter(g=>g!==last[i]&&g!==rounds[0]?.product));
   const base=choose([3,4,5,6,7,8]);
   const fees=choose(options[qty-1][i^reverse]);
   const rows=choose(perms).map(k=>({unit:base+k,ship:fees[k],total:(base+k)*qty+fees[k]}));
   const winner=rows.findIndex(r=>r.total===Math.min(...rows.map(x=>x.total)));
   rounds.push({qty,product,rows,winner})
  }
  last=rounds.map(q=>q.product);
  const chosen=[];
  let selected=-1;
  const current=()=>rounds[Math.min(1,chosen.length)];
  return {
   view(){
    const {qty,product,rows}=current();
    const buttons=rows.map(({unit,ship},i)=>
      '<button type="button" data-pick="'+i+'" aria-pressed="'+(selected===i)+'" aria-label="'+suppliers[i]+'、１箱'+unit+'コイン、送料'+ship+'コイン">'+
      '<span>'+shops[i]+suppliers[i]+'</span><b>'+unit+'</b><b>'+(ship||'無料')+'</b></button>').join('');
    return {speaker:'上司',say:'今回は'+qty+'箱まとめて頼むよ。<br>送料は１回分だけだよ。',
     html:'<div class="cost"><div class="cost-job"><b>'+product+'　'+qty+'箱</b><span>'+(chosen.length+1)+' / 2</span></div>'+
      '<div class="cost-units">単位　コイン</div><div class="cost-columns"><span>仕入れ先</span><span>１箱の値段</span><span>送料</span></div>'+buttons+'</div>',
     action:!chosen.length?'次の注文へ':'この２件を発注',ready:selected!==-1&&chosen.length<2}
   },
   pick(id){if(chosen.length<2&&/^[012]$/.test(id))selected=Number(id)},
   commit(){if(selected>=0&&chosen.length<2){chosen.push(selected);selected=-1}return chosen.length===2},
   solution(){return [String(current().winner)]},
   result(){
    const score=chosen.filter((answer,i)=>rounds[i].rows[answer].total===rounds[i].rows[rounds[i].winner].total).length;
    const lines=rounds.map(({qty,winner,rows},i)=>{
     const best=rows[winner];
     const expression=best.unit+(qty>1?'×'+qty:'')+'＋'+best.ship+'＝'+best.total;
     const check=chosen[i]==null?'―':rows[chosen[i]].total===best.total?'○':'×';
     return qty+'箱 '+check+'　'+suppliers[winner]+'　'+expression
    });
    return {score,headline:score===2?'２件とも最安値！':'最安の仕入れ先　'+score+' / 2',
     detail:lines.join('<br>'),tip:score===2?'まとめて頼むと、１箱あたりの<br>送料を抑えられるね。':'１箱の値段に箱数をかけて、<br>最後に送料を１回足そう。'}
   }
  }
 }
})();
