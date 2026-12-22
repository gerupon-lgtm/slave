// Except for direct starts, loop MP3s have 200 ms of cyclic padding on both sides of the musical loop.
// Durations are sample counts at the original 44.1 kHz, independent of device rate.
function makePlayer(lengths,version,embedded){
 const directStart=id=>['welcome','mole','my-tsurugi'].includes(id);
 const cache=new Map(),tails=new Set();
 let current=null,wanted='',pending=false,retryAt=0,saved=null,volume=0;
 function fetchTrack(id){
  if(cache.has(id))return cache.get(id);
  const bytes=embedded
   ? Promise.resolve(Uint8Array.from(atob(embedded[id]),c=>c.charCodeAt(0)).buffer)
   : fetch('./music/'+id+'.mp3?v='+version).then(r=>{
      if(!r.ok)throw Error('BGM '+r.status);
      return r.arrayBuffer();
     });
  const task=bytes.then(data=>audio.decodeAudioData(data)).then(buffer=>{
   if(id in lengths&&buffer.duration<lengths[id]/44100+(directStart(id)?-.001:.19))throw Error('Incomplete track');
   return buffer;
  });
  cache.set(id,task);
  if(cache.size>6)cache.delete(cache.keys().next().value);
  task.catch(()=>{if(cache.get(id)===task)cache.delete(id)});
  return task;
 }
 function retire(at,seconds){
  if(!current)return;
  tails.add(current);
  fadeMusic(current,at,seconds);
  current=null;
 }
 let quietAt=0;
 function stop(remember=true,seconds=musicRelease){
  if(!remember)saved=null;
  wanted='';pending=false;
  if(!current)return quietAt;
  const now=audio.currentTime;
  // Cancel only the pending downbeat. The audible track still needs its release.
  const pendingBeat=current.begin>now;
  quietAt=now;
  for(const track of [...tails,current]){
   if(track.begin>now)track.source.stop(now);
   else quietAt=Math.max(quietAt,fadeMusic(track,now,seconds));
  }
  tails.clear();
  if(remember)saved={id:current.id,pos:pendingBeat?0:(now+seconds-current.origin)%current.period};
  current=null;
  return quietAt;
 }
 function play(id,level,earliest=0){
  if(!id||!audio?.decodeAudioData){stop();return}
  volume=level;
  const now=audio.currentTime;
  if(id!==wanted){wanted=id;pending=false;retryAt=0}
  if(current?.id===id){
   if(current.level!==level){
    current.gain.gain.setTargetAtTime(level,Math.max(now,current.attackEnd),.10);
    current.level=level;
   }
   return;
  }
  if(pending||now<retryAt)return;
  pending=true;
  fetchTrack(id).then(buffer=>{
   if(id!==wanted||!pending||document.hidden)return;
   const source=audio.createBufferSource(),gain=audio.createGain();
   source.buffer=buffer;source.loop=true;
   const period=lengths[id]/44100;
   // Some masters start directly on the downbeat.
   const offset=directStart(id)?0:.2;
   source.loopStart=offset;source.loopEnd=offset+period;
   source.connect(gain);gain.connect(gameOutput());
   const track={id,source,gain,period};
   source.onended=()=>{tails.delete(track);source.disconnect();gain.disconnect()};
   const now=audio.currentTime;
   let begin=Math.max(now+.012,earliest);
   const paired=(current?.id==='toy'&&id==='pet')||(current?.id==='pet'&&id==='toy');
   // Use the shared 132 BPM pulse for a direct handoff, even during a verse.
   if(paired){
    const beat=60/132,first=current.origin+.045;
    const down=first+Math.ceil((begin+.045-first)/beat)*beat;
    begin=down-.045;
   }
   const pos=saved?.id===id?saved.pos:0;
   gain.gain.setValueAtTime(0,begin);
   // Preserve the downbeat. Only a mid-phrase resume needs a long fade.
   // Toy and pet have 45 ms before the first beat, including paired switches.
   const attack=pos>0&&id!=='dojo'&&id!=='mole' ? .2 : paired ? .045 : .01;
   const attackEnd=begin+attack;
   gain.gain.linearRampToValueAtTime(volume,attackEnd);
   source.start(begin,offset+pos);if(typeof markHeard==='function')markHeard(id,source,begin);
   // Fade the previous track as the new one comes in.
   retire(begin,paired?.045:Math.max(musicRelease,attack));
   current=Object.assign(track,{begin,attackEnd,origin:begin-pos,level:volume});
   pending=false;saved=null;
  }).catch(()=>{
   if(id===wanted){pending=false;retryAt=audio.currentTime+5;retire(audio.currentTime,.2)}
  });
 }
 return {play,stop,voice:fetchTrack,get track(){return current?.id||''},
  get origin(){return current?.origin??null}};
}

const musicRelease=.15;
function fadeMusic(track,at=audio.currentTime,seconds=musicRelease){
 const p=track.gain.gain;
 // Anchor the ramp at the button press, even after a long steady note.
 if(at>audio.currentTime&&p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(at);
 else{
  const level=p.value;
  p.cancelScheduledValues(at);
  p.setValueAtTime(level,at);
 }
 p.linearRampToValueAtTime(0,at+seconds);
 const end=at+seconds+.005;
 track.source.stop(end);
 return end;
}

// One output for both the speakers and the optional game's audio track.
// Muting a source therefore also mutes it in the captured movie.
let mixOut=null;
function gameOutput(){
 if(!mixOut||mixOut.context!==audio){
  mixOut=audio.createGain();mixOut.connect(audio.destination);
 }
 return mixOut;
}
