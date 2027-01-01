const music=makePlayer({'my-tsurugi':2116800,mole:1764000,welcome:1128960,dojo:2171077,room:2257920,search:2321053,pet:2565818,toy:2565816,otetsuki:2540160,
 office:1764000,sales:1411200,proof:1568000,guest:1128960,claws:705600,assembly:1323000,'quiz-clock':441000},'@VER@',@EMBED@);
let lastCare='',handoffUntil=0;
function effectsEnabled(){return settings.sound&&settings.effects!==false}
// Scene selection is shared with the song book, even when the sound is off.
const eventLevels={guest:.42,claws:.52,assembly:.42,complete:.42,failure:.42,rampage:.42,
 'quiz-start':.32,'quiz-clock':.32,'quiz-correct':.32,'quiz-incorrect':.32};
function eventTrackLevel(id){return eventLevels[id]}
// null reserves silence for other effects; '' leaves the ambient score alone.
function eventTrack(v){
 const q=v.quiz,a=v.jigsaw,g=v.visit;
 if(q){
  if(q.phase==='ask')return 'quiz-clock';
  if(q.phase==='result')return q.options[q.pick]===q.answer?'quiz-correct':'quiz-incorrect';
  return null;
 }
 if(a){
  if(a.phase==='ready')return '';
  if(a.phase==='countdown')return null;
  if(['inspect','won'].includes(a.phase))return 'complete';
  if(a.phase==='lost')return 'failure';
  if(['rage','scatter','chase'].includes(a.phase))return 'rampage';
  return 'assembly';
 }
 if(v.clip&&['ready','press','snap','pause'].includes(v.clip.phase))return 'claws';
 if(v.clip&&['rage','dash','shred'].includes(v.clip.phase))return null;
 if(g?.kind==='guest'&&g.i<9&&!['arrive','name'].includes(g.phase))return 'guest';
 return '';
}
let eventCue=null;
const preparedEvents=new WeakSet(),quizOpenings=new WeakSet(),eventResults=new WeakMap();
function stopEventCue(){
 const cue=eventCue;
 eventCue=null;
 for(const part of cue?.parts||[]){
  if(part.begin>audio.currentTime)part.source.stop();
  else fadeMusic(part,audio.currentTime,.025);
 }
}
function startEventPart(cue,id,buffer,begin){
 const source=audio.createBufferSource(),gain=audio.createGain(),loop=music.loopRegion(id);
 source.buffer=buffer;gain.gain.value=eventTrackLevel(id);
 source.connect(gain);gain.connect(gameOutput());
 if(loop){
  source.loop=true;source.loopStart=loop.offset;source.loopEnd=loop.offset+loop.period;
 }
 const part={source,gain,begin};
 cue.parts.add(part);
 source.onended=()=>{cue.parts.delete(part);source.disconnect();gain.disconnect()};
 source.start(begin,loop?.offset??0);
 cue.until=begin+buffer.duration;
}
function playEventCue(owner,id,when){
 const cue=eventCue={owner,id,parts:new Set()};
 const intro=id==='quiz-clock'&&!quizOpenings.has(owner);
 const opening=intro?music.voice('quiz-start').catch(()=>null):null;
 Promise.all([opening,music.voice(id)]).then(([start,buffer])=>{
  if(eventCue!==cue||owner!==(s.quiz||s.jigsaw)||eventTrack(s)!==id||
     !effectsEnabled()||popup.open||document.hidden||readingResume(s))return;
  let at=Math.max(when,audio.currentTime);
  if(start){
   startEventPart(cue,'quiz-start',start,at);
   quizOpenings.add(owner);
   at+=1.1425; // The first woodblock hit follows the approved opening.
  }
  startEventPart(cue,id,buffer,at);
  if(id!=='quiz-clock')eventResults.set(owner,id);
 }).catch(()=>{});
}
function syncEventMusic(){
 const owner=s.quiz||s.jigsaw,id=eventTrack(s);
 const active=audio?.decodeAudioData&&settings.sound&&!popup.open&&!document.hidden;
 if((owner||s.clip||s.visit)&&(!active||readingResume(s))){
  stopEventCue();music.stop();return true;
 }
 const effects=effectsEnabled();
 if(owner&&effects&&!preparedEvents.has(owner)){
  preparedEvents.add(owner);
  const ids=s.quiz?['quiz-start','quiz-clock','quiz-correct','quiz-incorrect']:['complete','failure','rampage'];
  for(const name of ids)music.voice(name).catch(()=>{});
 }
 // The scattering animation can end just before the last note.
 if(eventCue?.id==='rampage'&&eventCue.owner===owner&&id==='assembly'&&effects&&audio.currentTime<eventCue.until)return true;
 if(eventCue&&(!effects||eventCue.owner!==owner||eventCue.id!==id))stopEventCue();
 if(id===null){music.stop(!s.jigsaw);return true}
 if(!id)return false;
 lastCare='';
 if(['guest','claws','assembly'].includes(id)){
  if(owner)eventResults.delete(owner);
  if(settings.bgm===false)music.stop();
  else music.play(id,eventTrackLevel(id));
  return true;
 }
 // Keep the quiz silent during the clue and reveal. A repeated clue or
 // resumed question may restart the clock, but never repeats the sting.
 const quiet=music.stop(!!s.quiz||id==='rampage');
 if(!effects){
  if(id==='quiz-clock')quizOpenings.add(owner);
  else eventResults.set(owner,id);
 }else if(!eventCue&&eventResults.get(owner)!==id){
  // Assembly delay includes the 150 ms release of the previous loop.
  playEventCue(owner,id,s.quiz?quiet:audio.currentTime+.3125);
 }
 return true;
}
// The album and live scene share one non-looping cue. A late fetch
// must never start a second copy or leak into the next screen.
let thrillCue=null,impactSource=null;
const heardImpact=new WeakSet();
function stopThriller(){
 if(thrillCue?.source)fadeMusic(thrillCue);
 thrillCue=null;
 impactSource?.stop();impactSource=null;
}
const thrillSong=event=>event.track==='classic'?'thriller':'Smooth-Steps';
function syncThriller(owner,when=audio?.currentTime??0){
 const at=owner.t-thrillImpact,pause=thrillDelay((owner.e?.thrill||owner).kind);
 if(at<0)return;
 if(!heardImpact.has(owner)){
  heardImpact.add(owner);
  music.stop();
  const kind=owner.e?.thrill?.kind||owner.kind;
  if(at<.16)impactSource=touchSound({race:'lid',toy:'swat',nap:'touch'}[kind],0,!!owner.e,when);
 }
 if(!settings.sound||settings.bgm===false||document.hidden||!audio?.decodeAudioData||owner.t>=thrillMusicEnd+pause-thrillPause){
  if(thrillCue?.source)fadeMusic(thrillCue);
  thrillCue=null;return;
 }
 // Decode in the gap but never start the cue before the reflex is visible.
 const track=thrillSong(owner.e?.thrill||owner);
 if(at<pause){music.voice(track).catch(()=>{});return}
 if(thrillCue?.owner===owner)return;
 if(thrillCue?.source)fadeMusic(thrillCue);
 const cue=thrillCue={owner};
 music.voice(track).then(buffer=>{
  const offset=owner.t-pause-(track==="Smooth-Steps"?thrillImpact:0);
  if(thrillCue!==cue||offset>=buffer.duration)return;
  const src=cue.source=audio.createBufferSource(),gain=cue.gain=audio.createGain();
  gain.gain.value=.66;src.buffer=buffer;src.connect(gain);gain.connect(gameOutput());
  src.start(0,offset);
 }).catch(()=>{});
}
// Both scores cover two 8.4 s laps. Remove or repeat a whole phrase
// at bar lines, keeping the opening and the approved ending intact.
const raceDelays=[0,.16,.36],raceLabels=['ほぼ同時','約0.2秒後','約0.4秒後'];
const raceTiming=()=>[0,1,2].includes(settings.raceTiming)?settings.raceTiming:1;
const raceTime=n=>(n.lap-1)*8.4+n.t;
const raceStarts=new WeakSet();
let raceCue=null;
function stopRaceMusic(when){
 const cue=raceCue;
 raceCue=null;
 for(const part of cue?.sources||[]){
  if(when!==undefined||part.begin>audio.currentTime)part.source.stop(when??audio.currentTime);
  else fadeMusic(part);
 }
}
function syncRaceMusic(n){
 const enabled=settings.sound&&settings.bgm!==false&&!document.hidden&&!popup.open&&audio?.decodeAudioData;
 if(!n||raceCue?.run!==n||!enabled){
  // The last chord lands just after the final lap.
  if(!n&&enabled&&raceCue?.state===s&&s.scene==='kitchen'&&raceCue.until>audio.currentTime)return true;
  stopRaceMusic();
 }
 if(!n)return false;
 const fresh=!raceStarts.has(n);
 if(fresh){
  raceStarts.add(n);
  n.track??=Math.random()<.5?'A':'B';
  n.delay??=raceTiming();
  music.stop();
  if(effectsEnabled()&&raceTime(n)<.18)touchSound('pistol',0);
 }
 if(!enabled)return false;
 if(raceCue)return !raceCue.failed;
 music.stop();
 const cue=raceCue={state:s,run:n,sources:[]};
 const start=audio.currentTime+raceDelays[n.delay]-(fresh&&raceTime(n)<.18?0:raceTime(n));
 music.voice('race-'+n.track).then(buffer=>{
  if(cue!==raceCue||s!==cue.state||s.kitchen?.run!==n||document.hidden||popup.open)return;
  const cut=n.track==='A'?2.8:3.36;
  const shift=(n.laps-2)*8.4;
  const join=cut+Math.max(0,shift);
  const parts=shift?[[0,0,join],[join,join-shift,buffer.duration]]:[[0,0,buffer.duration]];
  for(const [at,offset,end] of parts){
   const when=Math.max(audio.currentTime,start+at);
   const pos=offset+when-(start+at);
   if(pos>=end)continue;
   const source=audio.createBufferSource(),gain=audio.createGain();
   source.buffer=buffer;source.connect(gain);gain.connect(gameOutput());
   const finish=when+end-pos,fade=Math.min(.006,(finish-when)/2);
   gain.gain.setValueAtTime(0,when);
   gain.gain.linearRampToValueAtTime(.59,when+fade);
   gain.gain.setValueAtTime(.59,finish-fade);
   gain.gain.linearRampToValueAtTime(0,finish);
   source.start(when,pos,end-pos);
   cue.sources.push({source,gain,begin:when});
   cue.until=finish;
  }
 }).catch(()=>{if(cue===raceCue)cue.failed=true});
 return true;
}
// Audition room master was 4.3 dB below room.mp3. Welcome already
// includes the approved 1.5 dB cut, so both new masters share this gain.
const titleMusicLevel=.42*10**(4.3/20);
// A transaction cue belongs to the confirmation, never to a saved delivery.
const goodsCues=[];
function stopGoodsCue(){
 for(const cue of goodsCues.splice(0)){
  if(!cue.source)continue;
  if(cue.begin>audio.currentTime)cue.source.stop();
  else fadeMusic(cue);
 }
}
function nextGoodsCue(){
 const cue=goodsCues[0];
 if(!cue?.buffer||cue.source||openingSource)return;
 if(!effectsEnabled()||document.hidden){stopGoodsCue();return}
 try{
  const source=cue.source=audio.createBufferSource(),gain=cue.gain=audio.createGain();
  source.buffer=cue.buffer;gain.gain.value=titleMusicLevel;
  source.connect(gain);gain.connect(gameOutput());
  source.onended=()=>{
   source.disconnect();gain.disconnect();
   if(goodsCues[0]!==cue)return;
   goodsCues.shift();nextGoodsCue();
  };
  // Stop pending loop loads too. Start at sample zero after the last fade.
  const quiet=music.stop(true,.18);
  cue.begin=Math.max(quiet,audio.currentTime)+.015;
  source.start(cue.begin);
 }catch{goodsCues.shift();nextGoodsCue()}
}
async function playGoodsCue(free){
 if(!effectsEnabled()||document.hidden)return;
 unlockScore();
 if(!audio)return;
 // Cancel a scheduled welcome downbeat before the clip is decoded.
 music.stop(true,.18);
 const cue={id:free?'goods-gift':'goods-shop',requested:audio.currentTime};
 goodsCues.push(cue);
 try{
  cue.buffer=await music.voice(free?'goods-gift':'goods-shop');
 }catch{
  const i=goodsCues.indexOf(cue);
  if(i>=0)goodsCues.splice(i,1);
 }
 nextGoodsCue();
}
function welcoming(page){
 return page==='meet'||page==='naming'||(page==='tutorial'&&s.flow?.kind==='dawn');
}
function careSong(v){
 if(typeof workDesk==='function'&&workDesk(v)&&!workLunch(v)&&!homeRoom(v))return 'office';
 return ['sniff','hug'].includes(v.scene)?'pet':v.scene==='toy'||v.scene==='pet'?v.scene:
  (v.scene==='search'||(v.life&&isHidden(v))||(trial&&v.searchMusic&&v.scene==='room'))?'search':'room';
}
const matchSong=a=>a.receive?'my-tsurugi':a.mole?'mole':'dojo';
// Leave room for a bite already playing (up to 0.21 s) to finish.
function promotionAudioWindow(s){
 if(!s.diary?.stamp?.up||!effectsEnabled()||!canStamp(s))return false;
 if(currentStamp?.stamp===s.diary.stamp&&currentStamp.endsAt!=null)return audio.currentTime<currentStamp.endsAt;
 const relative=s.diary.stamp.t-rankBeat(s.diary);
 return relative>=-.24&&relative<2.85;
}
function syncMusic(){
 if(typeof salesPlaying!=='undefined'&&salesPlaying)return;
 if(goodsCues.length){nextGoodsCue();if(goodsCues.length)return}
 if(popup.open&&welcoming(menu)){
  if(!settings.sound||settings.bgm===false||document.hidden||!audio)music.stop(false);
  else if(!openingSource||openingDownbeat)music.play('welcome',titleMusicLevel,openingSource?openingDownbeat:0);
  return;
 }
 if(s.thrill?.t>=thrillImpact){
  // Cut every lap segment on the same audio clock tick as the impact.
  const when=audio?.currentTime??0;
  stopRaceMusic(when);
  if(!popup.open)return syncThriller(s.thrill,when);
 }
 stopThriller();
 if(syncRaceMusic(s.scene==='kitchen'?s.kitchen?.run:null))return;
 if(syncEventMusic())return;
 if(!settings.sound||settings.bgm===false||document.hidden||popup.open||!audio){
  music.stop();return;
 }
 if(s.match){
  if(s.match.receive){
   if(s.match.phase!=='rally')music.stop(false);
   else if(receiveView?.paused)music.stop();
   else music.play(matchSong(s.match),s.match.receive.stage==='hiss'&&effectsEnabled() ? .13 : .35);
  }else if(['ready','end','leave','retired'].includes(s.match.phase))music.stop(false);
  else music.play(matchSong(s.match),.42);
  return;
 }
 const flow=s.flow?.kind;
 if(flow==='dusk'||flow==='dawn'){
  lastCare='';music.stop(false);return;
 }
 if((flow==='focus'||flow==='pour')&&effectsEnabled()){music.stop();return}
 let id=careSong(s);
 if(id==='pet'||id==='toy'){
  lastCare=id;handoffUntil=audio.currentTime+1.5;
 }else if(s.scene==='room'&&!flow&&lastCare&&(audio.currentTime<handoffUntil||s.action==='pet')){
  // Allow a quick return via the room without a stray bar of the room music.
  id=lastCare;
 }else lastCare='';
 let level={office:.35,room:.42,search:.54,toy:.39,pet:.42}[id];
 if(promotionAudioWindow(s)){music.stop(true,.16);return}
 if(flow||s.meal==='eat'||isPurring(s))level*=.42;
 // A quick Continue can unlock both tracks on the same tap.
 if(id==='room'&&openingSource&&!openingDownbeat)return;
 music.play(id,level,id==='room'&&openingSource?openingDownbeat:0);
}
