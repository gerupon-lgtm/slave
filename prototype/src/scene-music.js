const music=makePlayer({dojo:2171077,room:2257920,search:2321053,pet:2565818,toy:2565816},'@VER@',@EMBED@);
let lastCare='',handoffUntil=0;
function effectsEnabled(){return settings.sound&&settings.effects!==false}
// The album and live scene share one non-looping cue. A late fetch
// must never start a second copy or leak into the next screen.
let thrillCue=null,impactSource=null;
const heardImpact=new WeakSet();
function stopThriller(){
 thrillCue?.source?.stop();thrillCue=null;
 impactSource?.stop();impactSource=null;
}
function syncThriller(owner){
 const at=owner.t-thrillImpact;
 if(at<0)return;
 if(!heardImpact.has(owner)){
  heardImpact.add(owner);
  music.stop();
  const kind=owner.e?.thrill?.kind||owner.kind;
  if(at<.16)impactSource=touchSound({race:'lid',toy:'swat',nap:'touch'}[kind],0,!!owner.e);
 }
 if(!settings.sound||settings.bgm===false||document.hidden||!audio?.decodeAudioData||owner.t>=thrillMusicEnd){
  thrillCue?.source?.stop();thrillCue=null;return;
 }
 // Decode in the gap but never start the cue before the reflex is visible.
 const preview=typeof currentCheck!=='undefined'&&currentCheck?.id==='thriller-step';
 const track=preview||settings.catStep?'Smooth-Steps':'thriller';
 if(at<thrillPause){music.voice(track).catch(()=>{});return}
 if(thrillCue?.owner===owner)return;
 thrillCue?.source?.stop();
 const cue=thrillCue={owner};
 music.voice(track).then(buffer=>{
  const offset=owner.t-thrillPause-(track==="Smooth-Steps"?thrillImpact:0);
  if(thrillCue!==cue||offset>=buffer.duration)return;
  const src=cue.source=audio.createBufferSource(),gain=audio.createGain();
  gain.gain.value=.66;src.buffer=buffer;src.connect(gain);gain.connect(gameOutput());
  src.start(0,offset);
 }).catch(()=>{});
}
function syncMusic(){
 if(s.thrill?.t>=thrillImpact&&!popup.open)return syncThriller(s.thrill);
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
