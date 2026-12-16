const music=makePlayer({dojo:2171077,room:2257920,search:2321053,pet:2565818,toy:2565816},'@VER@',@EMBED@);
let lastCare='',handoffUntil=0;
function effectsEnabled(){return settings.sound&&settings.effects!==false}
function syncMusic(){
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
