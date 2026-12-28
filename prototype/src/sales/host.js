// One ordinary assignment, embedded in both the PWA and the offline HTML.
// The frame shares only already-loaded game art and explicit callbacks.
const SalesGames=(()=>{
 const data=/*desk-data*/;
 let frame=null;
 function close(){
  if(!frame)return;
  const old=frame;
  frame=null;
  old.contentWindow?.stopSales?.();
  old.remove();
 }
 function open(options){
  close();
  const view=frame=document.createElement('iframe');
  view.id='salesGames';
  view.title='営業部の仕事';
  view.style.cssText='position:fixed;inset:0;width:100%;height:100%;background:#151425;border:0;z-index:2147483600;display:block';
  view.desk={
   options,room:data.room,tracks:data.tracks,styles:data.styles,
   drawEmployee,drawOffice,drawVisitor,drawWFH,drawCaller,
   people:peopleSheet,atlas:coatSheet(coatFor(s.coatId)),coat:coatFor(s.coatId),
   samples:id=>['stamp','touch','tap','meow'].includes(id)?touchSamples(id==='tap'?'land':id):effectSamples(id),
   send:(type,payload)=>{if(view===frame)options[type]?.(payload)}
  };
  // No save, username, or other player-controlled text is interpolated into srcdoc.
  view.srcdoc='<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>営業部</title><style id="base">'+data.style+'</style><style>'+data.shared+'</style></head><body><div id="shell"><main id="main"></main></div><script type="text/javascript">'+data.code+'<\/script></body></html>';
  document.body.appendChild(view);
  view.focus();
 }
 return {open,close,pause(){frame?.contentWindow?.pauseSales?.()}};
})();
