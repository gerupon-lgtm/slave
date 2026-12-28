// The installed shortcut can keep its original start_url for months.
if((typeof morningTrial==='undefined'||!morningTrial)&&location.protocol!=='file:'&&'serviceWorker' in navigator){
 const workers=navigator.serviceWorker;
 const version='@VER@';
 let checking=false,reconnected=false,ready='',leaving=false;
 function apply(){
  // Do not interrupt naming, trials, play, imports or active recordings.
  if(!ready||leaving||document.hidden||trial||blocked||problem||recording)return;
  if(menu!=='title'&&menu!=='resume')return;
  if(menu==='resume'&&!save())return;
  const url=new URL(location.href);
  url.searchParams.set('v',ready);
  leaving=true;
  location.replace(url.href);
 }
 function ask(){
  workers.controller?.postMessage('cat-days-version');
 }
 workers.addEventListener('message',event=>{
  if(event.source!==workers.controller||event.data?.type!=='cat-days-version')return;
  const next=event.data.version;
  ready=newer(next,version)?next:'';
  apply();
 });
 workers.addEventListener('controllerchange',ask);
 function newer(a,b){
  if(!/^\d+\.\d+\.\d+$/.test(a))return false;
  const parts=b.split('.');
  return a.split('.').map((n,i)=>Number(n)-Number(parts[i])).find(n=>n!==0)>0;
 }
 async function check(){
  if(checking||document.hidden||leaving)return;
  ask();
  checking=true;
  try{
   // Do not rely on the browser's periodic check of an old versioned SW URL.
   let target=version;
   try{
    const response=await fetch('./manifest.webmanifest?check='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(8000)});
    const manifest=await response.json();
    const latest=new URL(manifest.start_url,location.href).searchParams.get('v');
    if(newer(latest,target))target=latest;
   }catch{} // Still register the current build if the probe failed.
   if(leaving||newer(ready,target))return;
   const reg=await workers.register('./sw.js?v='+target,{scope:'./',updateViaCache:'none'});
   if(reg.active&&!reg.installing)await reg.update();
   ask();
  }catch{} // Keep the installed build usable and retry on reconnect.
  finally{
   checking=false;
   // Online can fire while an offline startup probe is still in flight.
   if(reconnected){reconnected=false;check()}
  }
 }
 window.addEventListener('online',()=>{if(checking)reconnected=true;else check()});
 setInterval(check,15*60*1000);
 window.addEventListener('pageshow',e=>{if(e.persisted)check()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 // The title may open after the worker has already activated.
 new MutationObserver(apply).observe(popup,{childList:true});
 check();
}
