function reduceMotion(){
 return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}
function revealPage(element){
 if(!reduceMotion())element.animate?.([{opacity:.45},{opacity:1}],{duration:150,easing:'ease-out'});
}
let exitTimer;
function showDialog(){
 clearTimeout(exitTimer);
 popup.classList?.remove('leaving');
 popup.showModal();
}
function hideDialog(){
 if(!popup.open)return;
 if(reduceMotion()||document.hidden||!popup.classList){popup.close();return}
 const rect=popup.getBoundingClientRect();
 popup.style.setProperty('--exit-width',rect.width+'px');
 popup.style.setProperty('--exit-height',rect.height+'px');
 popup.style.setProperty('--from',getComputedStyle(popup).opacity);
 popup.classList.add('leaving');
 popup.close();
 // Also clear on a hidden tab where animationend may never fire.
 exitTimer=setTimeout(()=>popup.classList.remove('leaving'),160);
}
// Do not let a second tap reach the board, even if held beyond the fade.
let blockedPointer=null;
function guardExit(e){
 const leaving=popup.classList?.contains('leaving');
 if(e.type==='pointerdown')blockedPointer=leaving?e.pointerId:null;
 if(!leaving&&!(e.type==='click'&&e.detail&&blockedPointer!=null))return;
 if(e.type==='click')blockedPointer=null;
 if(e.type==='keydown'&&e.key==='Tab')return;
 e.preventDefault();e.stopImmediatePropagation();
}
for(const type of ['pointerdown','click','keydown'])document.addEventListener(type,guardExit,true);
