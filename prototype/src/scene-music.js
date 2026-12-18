const music=makePlayer({dojo:2171077,room:2257920,search:2321053,pet:2565818,toy:2565816},'@VER@',@EMBED@);
let lastCare='',handoffUntil=0;
function effectsEnabled(){return settings.sound&&settings.effects!==false}
// The album and live scene share one non-looping cue. A late fetch
// must never start a second copy or leak into the next screen.
let thrillCue=null;
function stopThriller(){
 thrillCue?.source?.stop();thrillCue=null;
}
function syncThriller(owner){
 const time=()=>owner.elapsed===undefined?owner.t:owner.elapsed/1000;
 if(!settings.sound||settings.bgm===false||document.hidden||!audio?.decodeAudioData||time()>=thrillDuration)return stopThriller();
 if(thrillCue?.owner===owner)return;
 stopThriller();music.stop();
 const cue=thrillCue={owner};
 music.voice('thriller').then(buffer=>{
  if(thrillCue!==cue||time()>=buffer.duration)return;
  const src=cue.source=audio.createBufferSource(),gain=audio.createGain();
  gain.gain.value=.66;src.buffer=buffer;src.connect(gain);gain.connect(gameOutput());
  src.start(0,time());
 }).catch(()=>{});
}
function syncMusic(){
 if(s.thrill&&!popup.open)return syncThriller(s.thrill);
 stopThriller();
 if(!settings.sound||settings.bgm===false||document.hidden||popup.open||!audio){
  music.stop();return;
 }
 if(s.match){
  if(['ready','end','leave'].includes(s.match.phase))music.stop(false);
  else music.play('dojo',.42);
  return;
 }
 const flow=s.flow?.kind;
 if(flow==='dusk'||flow==='dawn'){
  lastCare='';music.stop(false);return;
 }
 let id=['sniff','hug'].includes(s.scene)?'pet':s.scene==='toy'||s.scene==='pet'?s.scene:
  (s.scene==='search'||(s.life&&isHidden(s))||(trial&&s.searchMusic&&s.scene==='room'))?'search':'room';
 if(id==='pet'||id==='toy'){
  lastCare=id;handoffUntil=audio.currentTime+1.5;
 }else if(s.scene==='room'&&!flow&&lastCare&&(audio.currentTime<handoffUntil||s.action==='pet')){
  // Allow a quick return via the room without a stray bar of the room music.
  id=lastCare;
 }else lastCare='';
 let level={room:.42,search:.54,toy:.39,pet:.42}[id];
 if(flow||s.diary?.stamp?.up||s.meal==='eat'||isPurring(s))level*=.42;
 music.play(id,level);
}
