// The preference survives a system release. Only hold a sentinel while visible.
const screenLight=(()=>{
 let active=null,pending=false,away=false,retryAt=0;
 const supported=()=>typeof navigator.wakeLock?.request==='function';
 const wanted=()=>settings.keepScreen&&menu!=='suspended'&&!away&&!document.hidden&&supported();
 function status(){
  if(!supported())return 'この環境では自動消灯を防げません。';
  if(!settings.keepScreen)return '端末の自動消灯設定に従います。';
  if(active)return '自動消灯を防いでいます。電池の消費が増えます。';
  return pending?'端末に確認中です。':'現在は自動消灯を防げません。省電力設定などをご確認ください。';
 }
 function show(){
  const label=$('screenStatus');
  if(label)label.textContent=status();
 }
 async function sync(){
  if(!wanted()){
   const old=active;
   active=null;
   show();
   if(old)await old.release().catch(()=>{});
   return;
  }
  if(active&&!active.released||pending)return;
  active=null;
  pending=true;
  show();
  try{
   const lock=await navigator.wakeLock.request('screen');
   if(!wanted()){lock.release().catch(()=>{});return}
   if(lock.released)return;
   active=lock;
   lock.addEventListener('release',()=>{
    if(active!==lock)return;
    active=null;
    show();
   },{once:true});
  }catch{
   // A device can deny requests while power saving. Avoid a busy retry loop.
   retryAt=Date.now()+15000;
  }finally{pending=false;show()}
 }
 function start(){
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',()=>{away=true;sync()});
  window.addEventListener('pageshow',()=>{away=false;sync()});
  sync();
 }
 function retry(){if(!active&&wanted()&&Date.now()>=retryAt)sync()}
 return {start,sync,status,retry};
})();
