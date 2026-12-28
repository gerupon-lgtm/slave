// Local audio only. The 48 kHz loops have 200ms of padding on each side.
const workSound=(()=>{
 const loopLength={"office": 40.0, "sales": 32.0, "proof": 35.5555625};
 const library=new Map(),voices=new Set();
 let context,bus,channel,loop,enabled=false,held=false,desired='quiet',epoch=0,serial=0;
 const audible=()=>enabled&&!held&&!document.hidden;
 const notify=(kind,id)=>document.dispatchEvent(new CustomEvent('workaudio',{detail:{kind,id}}));
 function warn(){
  enabled=false;document.querySelectorAll('.audioToggle').forEach(updateButton);
  if(!document.querySelector('#audioWarn')){
   const node=document.createElement('div');node.id='audioWarn';node.setAttribute('role','status');
   node.textContent='音を再生できません。ブラウザーで開いてください。';document.body.appendChild(node);
   setTimeout(()=>node.remove(),4200)
  }
 }
 function load(id){
  if(library.has(id))return library.get(id);
  const value=tracks[id]?new Promise((yes,no)=>{
   const data=Uint8Array.from(atob(tracks[id]),c=>c.charCodeAt(0));
   context.decodeAudioData(data.buffer,yes,no)
  }):Promise.resolve().then(()=>{
    const pcm=frameElement.desk.samples(id),buf=context.createBuffer(1,pcm.length,24000);
    buf.getChannelData(0).set(pcm);return buf});
  library.set(id,value);value.catch(()=>library.delete(id));
  return value
 }
 function unlock(){
  if(!enabled||held||document.hidden)return;
  try{
   if(!context){
    const AC=window.AudioContext||window.webkitAudioContext;
    context=new AC();bus=context.createGain();bus.gain.value=.93;bus.connect(context.destination);
    channel=context.createGain();channel.connect(bus);
    const seed=context.createBufferSource();seed.buffer=context.createBuffer(1,1,context.sampleRate);
    seed.connect(bus);seed.start();
    for(const id of Object.keys(tracks))load(id).catch(()=>{});
   }
   if(context.state!=='running')context.resume().catch(warn);
  }catch(e){warn()}
 }
 function fadeOut(voice,time=.06){
  const t=context.currentTime,g=voice.g.gain;
  g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+time);
  try{voice.s.stop(t+time+.01)}catch{}
 }
 function clearFx(){
  serial++;if(!context)return;
  for(const v of voices)fadeOut(v,.025);
  voices.clear();
  const t=context.currentTime;channel.gain.cancelScheduledValues(t);
  channel.gain.setTargetAtTime(1,t,.045)
 }
 function scene(next){
  if(desired===next&&(!enabled||loop||next==='quiet'))return;
  const changed=desired!==next;
  desired=next;const turn=++epoch;
  if(changed&&next!=='quiet')clearFx();
  if(loop){fadeOut(loop,next==='quiet'?.11:.18);loop=null}
  if(!enabled||next==='quiet'||opts.bgm===false||!context)return;
  load(next).then(buffer=>{
   if(turn!==epoch||!enabled||desired!==next)return;
   const s=context.createBufferSource(),g=context.createGain(),t=context.currentTime;
   s.buffer=buffer;s.loop=true;s.loopStart=.2;s.loopEnd=.2+loopLength[next];
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(next==='office'?.32:.355,t+.18);
   s.connect(g);g.connect(channel);
   s.onended=()=>{s.disconnect();g.disconnect()};
   loop={s,g};s.start(t,.2);notify('bgm',next)
  }).catch(warn)
 }
 // [source, level, playback speed, start offset]. 'safe' is the game's two-tone notification.
 const sounds={
   cat:[['meow',.34,1,.38]],shutter:[['tap',.86,1.35,0],['stamp',.75,1.7,.064]],
   mail:[['safe',1.23,.88,.025],['swish',.5,1.12,0]],
   idea:[['safe',.95,1.23,0]],plea:[['caught',.97,.8,0]],
   send:[['swish',.86,1,0]],accept:[['quiz-correct',.43,1,.025]],
   reject:[['quiz-incorrect',.35,1,.025]],end:[['early',.95,.86,0]],
   win:[['complete',.51,1,.16]],loss:[['failure',.46,1,.16]],
   flat:[['stamp',.81,.92,.04],['safe',.75,.74,.2]],
   hit:[['safe',.84,1.13,0]],miss:[['early',.65,1.16,0]],stamp:[['stamp',1.23,1,.055]],
   flip:[['swish',.6,1.15,0]],tick:[['touch',.38,1.3,0]]
 };
 function fx(name){
  if(!audible()||!context||!sounds[name]||opts.effects===false)return;
  const soundsHere=sounds[name];
  clearFx();const sequence=serial;
  Promise.all(soundsHere.map(part=>load(part[0]))).then(buffers=>{
   if(!audible()||serial!==sequence)return;
   const t=context.currentTime;
   let duck=0;
   buffers.forEach((b,i)=>{
    const [,level,rate,delay]=soundsHere[i],s=context.createBufferSource(),g=context.createGain();
    s.buffer=b;s.playbackRate.value=rate;g.gain.value=level;
    s.connect(g);g.connect(bus);const v={s,g};voices.add(v);
    s.onended=()=>{voices.delete(v);s.disconnect();g.disconnect()};
    s.start(t+delay);duck=Math.max(duck,delay+b.duration/rate);
   });
   if(name!=='tick'&&name!=='flip'){
    const a=channel.gain;a.cancelScheduledValues(t);a.setTargetAtTime(.29,t,.01);
    a.setTargetAtTime(1,t+duck*.83,.08)
   }
   notify('effect',name)
  }).catch(warn)
 }
 function updateButton(b){b.setAttribute('aria-pressed',String(enabled));b.textContent=enabled?'音 ON':'音 OFF'}
 function toggle(next){
   enabled=!!next;
   if(enabled){unlock();if(context&&enabled)scene(desired)}
   else if(context){epoch++;clearFx();if(loop){fadeOut(loop);loop=null}}
   document.querySelectorAll('.audioToggle').forEach(updateButton)
 }
 function sync(){
   if(!context&&audible())unlock();if(!context)return;
   if(held||document.hidden){context.suspend().catch(()=>{})}
   else if(enabled){unlock();scene(desired)}
 }
 function pause(on){held=on;sync()}
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pagehide',()=>{if(context)context.suspend().catch(()=>{})});
 window.addEventListener('pageshow',sync);
 document.addEventListener('click',unlock,true);
 function destroy(){enabled=false;epoch++;serial++;context?.close().catch(()=>{})}
 return {scene,fx,pause,toggle,destroy,updateButton,get enabled(){return enabled},get current(){return desired}}
})();
