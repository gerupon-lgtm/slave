// All positions live on one 360 x 220 sheet, even in the magnifier.
let marks=[],judged=null,keyboardPoint=null,drag=null;
const sheet=()=>main.querySelector('.poster[data-copy="proof"]');
const clip=(x,a,b)=>Math.min(b,Math.max(a,x));
function toPaper(p,clientX,clientY){
 const r=p.getBoundingClientRect();
 return {x:clip((clientX-r.left)*360/r.width,0,360),y:clip((clientY-r.top)*220/r.height,0,220)}
}
function wordBox(p,el,word){
 const node=el.firstChild,start=node.textContent.indexOf(word);
 const range=document.createRange();
 range.setStart(node,start);range.setEnd(node,start+word.length);
 const r=range.getBoundingClientRect(),box=el.getBoundingClientRect();
 const l=toPaper(p,r.left,box.top),u=toPaper(p,r.right,box.bottom);
 return {x:(l.x+u.x)/2,y:(l.y+u.y)/2,w:u.x-l.x,h:u.y-l.y};
}
// Do not consult the answer key before submission. A date and its weekday,
// for example, are two separate printed words, even on an unchanged row.
function repeatedWord(pt,except=-1){
 if(!marks.length)return false;
 const p=sheet();
 for(const el of p.querySelectorAll('.field[data-item] span')){
  const i=Number(el.closest('.field').dataset.item);
  for(const word of printedWords(job,i,el.textContent)){
   const box=wordBox(p,el,word);
   const inside=m=>Math.abs(m.x-box.x)<=box.w/2&&Math.abs(m.y-box.y)<=box.h/2;
   if(inside(pt)&&marks.some((m,k)=>k!==except&&inside(m)))return true;
  }
 }
 return false;
}
// The correction slip already identifies the whole word (e.g. 小麦館).
// Measure that word in the displayed font. Keep unrelated words in long
// captions and the unchanged parts of the artwork outside the hit area.
function targets(){
 const p=sheet();
 if(!p)return judged?.targets||[];
 return wrong().map(i=>{
  const f=p.querySelector('.f'+i);
  if(i===6){
   const r=f.getBoundingClientRect();
   const [x,y,w,h]=[[66,13,15,21],[61,29,24,42],[38,22,16,9]][job];
   const pt=toPaper(p,r.left+r.width*x/80,r.top+r.height*y/58);
   return {i,...pt,w:w*1.9,h:h*1.9}
  }
  return {i,...wordBox(p,f.querySelector('span'),correctionPair(job,i)[0])};
 })
}
function distanceToAnswer(m,t){
 const dx=Math.abs(m.x-t.x),dy=Math.abs(m.y-t.y);
 // The nearby pencil and the day and time rows must stay distinct.
 if(t.i===6&&job===1){
  const by=clip(m.y-t.y,-36,36);
  return Math.hypot((m.x-t.x+by*.45)/22,(m.y-t.y-by)/17)
 }
 if(t.i===6)return Math.hypot(dx/Math.max(22,t.w/2+9),dy/(t.h/2+11));
 return Math.max(dx/(t.w/2+10),dy/Math.min(18,t.h/2+7))
}
function grade(){
 // Each mark can earn one place only, even if two circles touch one letter.
 const current=targets(),used=new Set();
 let best={hits:[],cost:Infinity};
 function match(index,hits,cost){
  if(index===marks.length){
   if(hits.length>best.hits.length||(hits.length===best.hits.length&&cost<best.cost))best={hits:[...hits],cost};
   return
  }
  match(index+1,hits,cost);
  for(const t of current){
   const d=distanceToAnswer(marks[index],t);
   if(d>1||used.has(t.i))continue;
   used.add(t.i);hits.push({index,i:t.i});
   match(index+1,hits,cost+d);
   hits.pop();used.delete(t.i)
  }
 }
 match(0,[],0);
 // Existing saves, artwork and taps in the tolerance margin can still overlap.
 const duplicates=marks.map((m,k)=>!best.hits.some(h=>h.index===k)&&current.some(t=>distanceToAnswer(m,t)<=1));
 return {targets:current,hits:best.hits,duplicates}
}
function submitProof(expired=false){
 if(mode!=='check'||judged)return;
 workTime.stop();timeUp=expired;
 judged=grade();marked=judged.hits.map(h=>h.i);
 zoom=-1;drag=null;keyboardPoint=null;
 draw('list');workSound.fx(marked.length===3?'accept':'flip')
}
function inkCircle(pt,type,w=46,h=37){
 const symbol=({right:'✓',error:'×',missing:'!',duplicate:'＝'})[type];
 const x=pt.x-2,y=pt.y-2;
 return '<div class="stroke '+type+'" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px">'+
  '<svg viewBox="0 0 50 40" preserveAspectRatio="none"><path d="M37 3 C18 -1 1 8 2 22 S26 42 41 33 S44 1 31 3 Q25 3 21 5"/></svg>'+
  (symbol?'<i style="left:'+(w/2+clip(x+w*.39,11,345)-x)+'px;top:'+(h/2+clip(y-h*.4,11,205)-y)+'px">'+symbol+'</i>':'')+'</div>'
}
function paintInk(){
 const p=sheet();
 if(p){
  let drawing='';
  if(!judged){
   drawing=marks.map(m=>inkCircle(m,'pencil')).join('');
   if(keyboardPoint)drawing+=inkCircle(keyboardPoint,'cursor',29,29);
  }else{
   drawing=marks.map((m,index)=>inkCircle(m,judged.duplicates[index]?'duplicate':judged.hits.some(hit=>hit.index===index)?'right':'error')).join('');
   drawing+=judged.targets.filter(t=>!marked.includes(t.i)).map(t=>inkCircle(t,'missing',Math.max(41,t.w+11),Math.max(34,t.h+9))).join('');
  }
  p.querySelector('.ink').innerHTML=drawing
 }
 const fixed=main.querySelector('[data-copy="fixed"] .ink');
 if(fixed&&mode==='recheck')fixed.innerHTML=judged.targets.map(t=>inkCircle(t,'fixed',Math.max(42,t.w+12),Math.max(35,t.h+11))).join('');
}
// Match taps to the printed row, never to the hidden answers. A circle
// touching the next row must not erase when that row is tapped.
function closestMark(pt,forDrag=false){
 const p=sheet();
 if(!p||!marks.length)return -1;
 const fields=p.querySelectorAll('.field');
 const fieldAt=point=>{
  const x=point.x-p.clientLeft,y=point.y-p.clientTop;
  for(const f of fields){
   if(x>=f.offsetLeft&&x<f.offsetLeft+f.offsetWidth&&y>=f.offsetTop&&y<f.offsetTop+f.offsetHeight)return f
  }
  return null
 };
 const field=fieldAt(pt);
 let index=-1,nearest=1;
 marks.forEach((m,k)=>{
  // Keep the rim for dragging, but only a tap in the centre removes a mark.
  const d=Math.hypot((m.x-pt.x)/(forDrag?23:16),(m.y-pt.y)/(forDrag?18:12));
  if(d>=nearest)return;
  const markField=fieldAt(m);
  if(field&&markField&&markField!==field)return;
  nearest=d;index=k
 });
 return index
}
function putMark(pt,index=closestMark(pt)){
 if(mode!=='check'||paused||visiting||!workTime.tick())return;
 hint=null;last=null;
 if(index!==-1){marks.splice(index,1);last='undo'}
 else if(repeatedWord(pt))last='duplicate';
 else if(marks.length<3)marks.push({...pt});
 else last='full';
 workSound.fx('tick');
 paintInk();markInfo();progress()
}
function bindSheet(){
 const p=sheet();
 if(!p||mode!=='check')return;
 const origin=main.querySelector('[data-copy="original"]');
 origin.onclick=()=>{
  if(mode!=='check'||paused||visiting||!workTime.tick())return;
  hint=null;last='top';markInfo()
 };
 p.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||paused||visiting||mode!=='check'||!workTime.tick())return;
  keyboardPoint=null;
  const pt=toPaper(p,e.clientX,e.clientY),index=closestMark(pt,true);
  drag={id:e.pointerId,pt,index,first:marks[index],moving:false,px:e.clientX,py:e.clientY};
  p.setPointerCapture(e.pointerId);
 };
 p.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId||paused||visiting||mode!=='check')return;
  if(!drag.moving&&Math.hypot(e.clientX-drag.px,e.clientY-drag.py)>6)drag.moving=true;
  if(!drag.moving||drag.index<0)return;
  const point=toPaper(p,e.clientX,e.clientY);
  marks[drag.index]={x:clip(drag.first.x+point.x-drag.pt.x,0,360),y:clip(drag.first.y+point.y-drag.pt.y,0,220)};
  paintInk()
 };
 p.onpointercancel=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(drag.index>=0)marks[drag.index]=drag.first;
  drag=null;paintInk()
 };
 p.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId||paused||visiting||mode!=='check'||!workTime.tick())return;
  const d=drag;drag=null;
  if(d.moving&&d.index>=0){
    last=null;
    if(repeatedWord(marks[d.index],d.index)){marks[d.index]=d.first;last='duplicate'}
    workSound.fx('tick');hint=null;paintInk();markInfo();progress()
  }else putMark(toPaper(p,e.clientX,e.clientY))
 };
 p.onkeydown=e=>{
  if(paused||mode!=='check'||!workTime.tick())return;
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' ','Backspace','Delete'].includes(e.key))return;
  e.preventDefault();
  const r=p.parentElement.getBoundingClientRect();
  keyboardPoint??=toPaper(p,r.left+r.width/2,r.top+r.height/2);
  if(e.key==='Enter'||e.key===' '){putMark(keyboardPoint);return}
  if(e.key==='Backspace'||e.key==='Delete'){
   if(marks.length)putMark(marks.at(-1),marks.length-1);return
  }
  const step=e.shiftKey?2:10,lo=toPaper(p,r.left,r.top),hi=toPaper(p,r.right,r.bottom);
  keyboardPoint.x=clip(keyboardPoint.x+step*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),lo.x,hi.x);
  keyboardPoint.y=clip(keyboardPoint.y+step*((e.key==='ArrowDown')-(e.key==='ArrowUp')),lo.y,hi.y);
  paintInk()
 }
}
