// One ordinary assignment, embedded in both the PWA and the offline HTML.
// The frame shares only already-loaded game art and explicit callbacks.
const SalesGames=(()=>{
 const data=/*desk-data*/;
 let frame=null,watchdog;
 // Reuse the player's actual home, cat, and desk, including after a transfer.
 function drawHomeDesk(ctx,time,visiting){
  const old=g;
  try{
   g=ctx;
   const v={...s,clock:s.clock-workSeconds(s)+time*60};
   withCatStyle(v.coatId,()=>drawRemoteDesk(v,time,false,visiting));
  }finally{g=old}
 }
 function close(){
  if(!frame)return;
  const old=frame;
  frame=null;
  clearTimeout(watchdog);
  try{old.contentWindow?.stopSales?.()}catch{}
  old.remove();
 }
 function open(options){
  close();
  const view=frame=document.createElement('iframe');
  view.id='salesGames';
  view.title='営業部の仕事';
  view.style.cssText='position:fixed;inset:0;width:100%;height:100%;background:#151425;border:0;z-index:2147483600;display:block';
  view.desk={
   options:{...options,max:careerPoints[options.id],tune:salesTrack(options.id)},drawHomeDesk,tracks:data.tracks,styles:data.styles,
   drawEmployee,drawOffice,drawVisitor,drawWFH,drawCaller,
   people:peopleSheet,atlas:coatSheet(coatFor(s.coatId)),coat:coatFor(s.coatId),
   samples:id=>['stamp','touch','tap','meow'].includes(id)?touchSamples(id==='tap'?'land':id):effectSamples(id),
   send:(type,payload)=>{
    if(view!==frame)return;
    if(type==='onReady')clearTimeout(watchdog);
    else options[type]?.(payload);
   }
  };
  // No save, username, or other player-controlled text is interpolated into srcdoc.
  view.srcdoc='<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>営業部</title><style id="base">'+data.style+'</style><style>'+data.shared+'</style></head><body><div id="shell"><main id="main"></main></div><script type="text/javascript">'+data.code+'<\/script></body></html>';
  // Recover if srcdoc was blocked or the initial desk could not render.
  watchdog=setTimeout(()=>{if(view===frame)options.onError?.()},5000);
  document.body.appendChild(view);
  view.focus();
 }
 return {open,close,pause(){frame?.contentWindow?.pauseSales?.()}};
})();
