// The warehouse camera is the same live feed for a desk and a remote shift.
const makeInspect=(()=>{
 const count=12, gap=127;
 // Speed in logical pixels / game second. Constant acceleration preserves spacing.
 const offset=t=>68+53*t+.8*t*t;
 const center=(i,t)=>offset(t)-gap*i;
 const types=['見本どおり','箱の傷み','逆さラベル','品物違い','数量違い'];
 const goods=['ノート','のり'];
 const numberOf=n=>Math.floor(drawRandom()*n);
 const mix=items=>{
  for(let i=items.length-1;i>0;i--){
   const j=numberOf(i+1);
   [items[i],items[j]]=[items[j],items[i]]
  }
  return items;
 };
 const productIcons=[
  '<path fill="#203251" d="M0 0h12v14H0z"/><path fill="#57c3e7" d="M1 1h10v11H1z"/><path fill="#2074ba" d="M1 1h2v11H1z"/><path fill="#fff7da" d="M4 3h6v4H4zM1 12h10v1H1z"/><path fill="#626d98" d="M5 4h4v1H5z"/><path fill="#ffad52" d="M8 9h3v2H8z"/>',
  '<path fill="#442337" d="M4 0h4v3h1v2h2v8h-1v1H2v-1H1V5h2V3h1z"/><path fill="#fb693c" d="M5 1h2v2h1v1H4V3h1zM2 6h8v7H2z"/><path fill="#ffe198" d="M4 4h4v1H4zM2 8h8v4H2z"/><path fill="#c93644" d="M5 9h2v2H5z"/><path fill="#fffbeb" d="M3 6h1v2H3zM3 9h1v2H3z"/>'
 ];
 function box(item,qty,error){
  const dent=error===1;
  const shell=dent?'M0 13h5v-3h5V7h3V1h36v37H0z':'M0 1h49v37H0z';
  const label=error===2?'translate(49 42) rotate(180)':'';
  return '<g shape-rendering="crispEdges">'+
   '<path fill="#352038" d="'+shell+'"/>'+
   '<path fill="#e7984f" d="'+(dent?'M1 14h5v-3h5V8h3V2h34v35H1z':'M1 2h47v35H1z')+'"/>'+
   '<path fill="#ffcc79" d="M'+(dent?14:1)+' 2H48V5H'+(dent?14:1)+'ZM1 32h47v2H1z"/>'+
   '<path fill="#89472d" d="M1 35h47v2H1zM46 5h2v30h-2z"/>'+
   '<path fill="#ffe7a6" d="M21 2h7v7h-7zM21 31h7v6h-7z"/>'+
   (dent?'<path fill="#69382b" d="M1 14h5v-3h5V8h3V2h1v8h-2v3H8v3H1z"/><path fill="#ff633c" d="M0 11V5h3v3h2v3zm5-6V2h4v3z"/>':
    '<path fill="#91462d" d="M2 7h17v1H2zm28 0h16v1H30zM2 9h2v22H2z"/>')+
   '<g transform="'+label+'"><path fill="#773f2a" d="M6 10h37v22H6z"/><path fill="#fff9e3" d="M7 11h35v20H7z"/>'+
   '<g transform="translate(9 14)">'+productIcons[error===3?1-item:item]+'</g>'+
   '<path fill="#776059" d="M23 15h1v12h-1z"/><text x="32" y="27" fill="#26223d" text-anchor="middle" font-size="17" font-family="sans-serif" font-weight="900">'+(error===4?qty===3?5:3:qty)+'</text></g>'+
   (dent?'<path fill="#5a3135" d="M5 15h9v2h-3v1h3v2h-4v3h-2v-4h2v-1H7v-1H5z"/>':'')+'</g>';
 }
 // Camera surround, rollers, and painted safety stripes stay fixed.
 const room='<path fill="#b5d3d7" d="M0 0h330v154H0z"/>'+
  Array.from({length:6},(_,i)=>'<g transform="translate('+i*62+' 0)"><path fill="#92b3bf" d="M1 0h4v96H1z"/><path fill="#d6ecdd" d="M9 0h48v18H9z"/><path fill="#abd1d5" d="M10 2h44v13H10z"/><path fill="#f5ffed" d="M12 2h17L16 15h-4zM36 2h5L28 15h-5z"/></g>').join('')+
  '<path fill="#799aab" d="M0 20h330v3H0zM0 76h330v8H0z"/><path fill="#292438" d="M0 90h330v64H0z"/><path fill="#766680" d="M0 94h330v11H0z"/>'+
  Array.from({length:14},(_,i)=>'<g transform="translate('+i*25+' 112)"><path fill="#706e96" d="M3 0h17v2h2v16h-2v2H3v-2H1V2h2z"/><path fill="#bab6d3" d="M4 1h15v2h2v12H2V3h2z"/><path fill="#514865" d="M8 5h8v8H8z"/><path fill="#e8ded0" d="M10 6h4v4h-4z"/></g>').join('')+
  '<path fill="#4b4d67" d="M0 134h330v16H0z"/>'+
  Array.from({length:24},(_,i)=>'<path fill="#ffca6b" d="M'+i*16+' 138h9l-6 8h-9z"/>').join('');
 const belt=Array.from({length:18},(_,i)=>'<path fill="#a69db6" d="M'+(i*21-21)+' 94h3v11h-3z"/>').join('');
 let prev='';
 return function makeInspect(remote){
  const item=orderQty?0:numberOf(2),qty=numberOf(2)?5:3;
  if(orderQty){
   productIcons[0]='<path fill="#502c2d" d="M0 0h13v14H0z"/><path fill="#fff9dc" d="M1 1h11v12H1z"/><path fill="#b34234" d="M1 1h11v3H1z"/><path fill="#eb8725" d="M3 6h2V5h4v1h2v4H3z"/><path fill="#aa4d21" d="M3 10h8v1H3z"/>';
  }
  const bad=5+numberOf(2),trouble=mix([1,2,3,4,...mix([1,2,3,4]).slice(0,bad-4)]);
  const errors=[0,...mix([...trouble,...Array(count-bad-1).fill(0)])];
  if(errors.slice(-3).every(v=>!v)){
   const early=errors.findIndex(e=>e!==0);
   const late=count-1-numberOf(3);
   [errors[early],errors[late]]=[0,errors[early]]
  }
  if(errors.join()===prev){
   const a=errors.findIndex(e=>e!==0),b=errors.findIndex(e=>e!==0&&e!==errors[a]);
   [errors[a],errors[b]]=[errors[b],errors[a]]
  }
  prev=errors.join();
  const stopped=new Set();
  const description=orderQty?'チラシ '+qty+'束':goods[item]+' '+qty+(item?'本':'冊');
  const cartons=Array.from({length:5},(_,e)=>box(item,qty,e));
  const buttons=errors.map((e,i)=>'<button type="button" aria-label="'+(i+1)+'箱目　'+types[e]+'" data-pick="box'+i+'" hidden></button>').join('');
  const shapes=errors.map(e=>'<g><path fill="#53425d" d="M-43 100h86l11 6h-108z"/><g transform="translate(-49 25) scale(2)">'+cartons[e]+'</g></g>').join('');
  const html='<div class="qc"><div class="qc-top"><svg viewBox="0 0 49 39" width="91" height="72" aria-hidden="true">'+cartons[0]+'</svg>'+
    '<div><small>見本</small><b>'+description+'</b></div><div class="qc-count"><small>残り</small><strong></strong></div></div>'+
    '<div class="qc-feed"><svg width="330" height="154" viewBox="0 0 330 154" shape-rendering="crispEdges" aria-hidden="true">'+room+
    '<g class="qc-belt">'+belt+'</g><g class="qc-art">'+shapes+'</g></svg>'+buttons+'</div>'+
    '<div class="qc-log"><span class="qc-msg"></span><b></b></div></div>';
  const view=t=>({speaker:'倉庫の検品カメラ',say:'見本と違う箱だけタップ。<br>箱の傷みやラベルを見てね。',action:'違う箱をタップして止めよう',ready:false,html});
  const passed=(i,t)=>center(i,t)>379;
  // Removing the last box may still leave an earlier box visible on the belt.
  const ended=t=>errors.every((_,i)=>stopped.has(i)||passed(i,t));
  let feedback='',lastTime=-5,verdict=false;
  function pick(id,t){
   if(!/^box\d+$/.test(id))return;
   const i=Number(id.slice(3)),x=center(i,t);
   if(i>=count||x<=-49||x>=379||stopped.has(i)||t-lastTime<.20)return;
   stopped.add(i);lastTime=t;verdict=!!errors[i];
   feedback=verdict?'✓ '+types[errors[i]]+'を発見！':'× 良品を止めたよ';return verdict?'hit':'miss';
  }
  function suggest(t){
   const i=errors.findIndex((e,k)=>e&&!stopped.has(k)&&center(k,t)>=104&&center(k,t)<231);
   return i<0?null:'box'+i;
  }
  let dom;
  function paint(panel,t){
   if(dom?.root!==panel.firstElementChild||!dom){
    const root=panel.firstElementChild;
    dom={root,buttons:root.querySelectorAll('button'),shapes:root.querySelector('.qc-art').children,belt:root.querySelector('.qc-belt'),msg:root.querySelector('.qc-msg'),count:root.querySelector('.qc-count strong'),progress:root.querySelector('.qc-log b')}
   }
   dom.belt.setAttribute('transform','translate('+offset(t)%21+' 0)');
   let left=0,hits=0;const marks=panel.parentElement.querySelector('.qc-trace')?.children;
   errors.forEach((e,i)=>{
    const shape=dom.shapes[i],button=dom.buttons[i];
    const x=center(i,t),a=Math.max(0,x-53),b=Math.min(330,x+53);
    if(stopped.has(i)){if(e)hits++}
    else if(!passed(i,t))left++;
    if(marks){
     const v=stopped.has(i)?(e?'○':'×'):passed(i,t)?(e?'×':'○'):'';
     if(marks[i].textContent!==v){
      marks[i].textContent=v;marks[i].className=v==='○'?'ok':'ng'
     }
    }
    const hidden=stopped.has(i)||x<=-49||x>=379;
    if(!hidden){
     shape.setAttribute('transform','translate('+x+' 0)');
     button.style.left=a+'px';button.style.width=(b-a)+'px';
    }
    shape.style.display=hidden?'none':'';
    button.hidden=hidden;
   });
   function text(el,s){if(el.textContent!==s)el.textContent=s}
   text(dom.count,left+'箱');
   text(dom.progress,'発見 '+hits+' / '+bad);
   const recent=t-lastTime<1.45;
   text(dom.msg,recent?feedback:t>=13?'少しスピードアップ！':'傷み・向き・品物・数');
   dom.msg.classList.toggle('qc-fail',recent&&!verdict);
  }
  function result(){
   const hits=errors.filter((e,i)=>e&&stopped.has(i)).length;
   const missed=bad-hits,wrong=stopped.size-hits;
   const score=missed+wrong===0?2:hits>wrong&&missed+wrong<=2?1:0;
   return {score,headline:score===2?'出荷前に全て発見！':score?'あと少しで完璧！':missed?missed+'箱を見逃した':'良品を'+wrong+'箱止めた',
    detail:'発見 '+hits+' / '+bad+'箱<br>見逃し '+missed+'箱　良品の取り除き '+wrong+'箱',
    tip:wrong?'良品も止めたね。次は見本と<br>箱の角やラベルを見比べよう。':missed?'次は角、ラベル、品物、数の順に。<br>毎回同じ順で見るのがコツだよ。':'出荷前のひと手間で、<br>返品や再配送を減らせたね。'}
  }
  return {duration:.45+(Math.sqrt(53*53+3.2*(379-68+gap*(count-1)))-53)/1.6,view,pick,paint,ended,result,suggest,commit:()=>false}
 }
})();
