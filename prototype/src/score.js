// Locally rendered cues with a recorded owl. Frequencies and envelopes stay the
// same on resume: restart the buffer at the displayed frame, not at beat one.
const cueRate=24000;
function scoreSamples(kind){
 const samples=new Float32Array(Math.round(cueRate*flowLength[kind]));
 const tau=2*Math.PI;
 let seed=417;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function add(at,len,fn){
  const start=Math.round(at*cueRate),n=Math.min(samples.length-start,Math.floor(len*cueRate));
  for(let i=0;i<n;i++)samples[start+i]+=fn(i/cueRate,i/n);
 }
 function bell(at,note,len,gain){
  const w=tau*440*2**((note-69)/12);
  add(at,len,(t,x)=>gain*Math.min(1,t/.012)*Math.exp(-4*x)*(1-x*x)*
   (Math.sin(w*t)+.29*Math.sin(2.003*w*t)*Math.exp(-6*x)+.13*Math.sin(3*w*t)*Math.exp(-10*x)));
 }
 function phrase(notes){
  for(const [at,note,len,gain] of notes){
   bell(at,note,len,gain);bell(at+.145,note,len*.83,gain*.115);
  }
 }
 function tweet(at,len,pitch,up,amp){
  let phase=0;
  add(at,len,(t,x)=>{
   phase+=tau*(pitch+up*x+450*Math.sin(Math.PI*x)+95*Math.sin(tau*24*t))/cueRate;
   return amp*Math.sin(Math.PI*x)**1.4*(Math.sin(phase)+.11*Math.sin(2*phase));
  });
 }
 if(kind==='dusk'){
  phrase([[.06,74,1.14,.105],[.41,71,1.22,.099],[.76,69,1.03,.075],[1.08,64,1.53,.08],[1.11,67,1.55,.089]]);
  // The audition clip is already at cueRate. Keep the same timing and gain.
  const raw=Uint8Array.from(atob('@OWL@'),c=>c.charCodeAt(0)),start=Math.round(cueRate*owlStart);
  const pcm=new DataView(raw.buffer);
  for(let i=0;i<raw.length;i+=2)samples[start+i/2]=pcm.getInt16(i,true)/32767;
 }else if(kind==='dawn'){
  tweet(.28,.135,2430,480,.037);tweet(.46,.19,3190,-1260,.041);
  tweet(.92,.11,2280,590,.031);tweet(1.075,.17,2960,-870,.033);
  tweet(2.72,.108,2310,700,.028);tweet(2.87,.19,3070,-920,.032);
  phrase([[.65,55,2.1,.075],[.68,67,1.18,.104],[1.06,71,1.31,.1],[1.43,74,1.34,.095],
          [1.82,76,1.14,.082],[2.16,74,1.08,.072],[2.53,59,1.53,.065],[2.55,67,1.48,.098],[2.58,71,1.41,.06]]);
 }else if(kind==='focus'){
  phrase([[.08,67,.87,.073],[.4,71,.98,.066],[.74,74,1.28,.064]]);
 }else if(kind==='pour'){
  // Uneven dry pellets landing in a ceramic bowl.
  for(let i=0;i<32;i++){
   const at=.8+i*.032+random()*.032,hz=760+random()*990;
   add(at,.066,(t,x)=>Math.min(1,t/.001)*Math.exp(-7*x)*
     (.046*Math.sin(tau*hz*t)+.052*(2*random()-1)));
  }
  bell(1.92,84,.42,.043);bell(2.04,79,.72,.036);
 }
 return samples;
}
let currentScore=null;
function unlockScore(){
 if(!settings.sound)return;
 try{audio??=new AudioContext();audio.resume().catch(()=>{})}catch{}
}
function stopScore(){
 if(currentScore?.src)fadeMusic({source:currentScore.src,gain:currentScore.gain})
 currentScore=null;
}
function syncScore(f){
 if(currentScore?.flow===f)return;
 if(f&&(goodsCues.length||openingSource))return;
 stopScore();
 if(!f||f.kind==='back'||!effectsEnabled()||!audio)return;
 const cue=currentScore={flow:f};
 try{
  const a=scoreSamples(f.kind),b=audio.createBuffer(1,a.length,cueRate);
  if(f.kind==="dawn"&&typeof s!=="undefined"&&s?.work?.letters?.at(-1)?.day===s.day){
   const wave=careerWave("rank"),at=Math.floor(2.5*cueRate);
   for(let i=0;i<wave.length&&i+at<a.length;i++)a[at+i]+=wave[i];
  }
  b.copyToChannel(a,0);
  const src=cue.src=audio.createBufferSource();
  cue.gain=audio.createGain();
  src.buffer=b;src.connect(cue.gain);cue.gain.connect(gameOutput());src.start(0,f.t);
 }catch{} // Sound is optional. The visual sequence always runs.
}

// A husk breaking, a few smaller fractures, then a soft, muffled crunch.
// Short noise bursts avoid the pitched ring of pellets landing in the bowl.
function crunchSamples(variant){
 const out=new Float32Array(Math.round(.192*cueRate));
 let seed=3601+variant*809;
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 function crack(at,duration,level,brightness){
  const start=Math.round(at*cueRate),n=Math.round(duration*cueRate);
  let soft=0,body=0;
  for(let i=0;i<n&&start+i<out.length;i++){
   soft+=brightness*(rand()*2-1-soft);
   body+=.12*(soft-body);
   const env=Math.min(1,i/12)*Math.exp(-5*i/n)*(1-i/n);
   out[start+i]+=level*env*(soft-body);
  }
 }
 const strength=.78+.22*rand();
 crack(0,.089,.19*strength,.36);
 for(let i=0;i<7;i++)crack(.005+.005*i+rand()*.004,.011+.022*rand(),strength*(.16-i*.014),.55+.3*rand());
 const next=.057+rand()*.038;
 crack(next,.086,.137,.32);
 for(let i=0;i<5;i++)crack(next+i*.009+rand()*.006,.022+rand()*.02,.11-i*.018,.42+.24*rand());
 return out;
}
const crunchBuffers=[];
let chewing=null,lastBite=null;
function stopCrunch(){
 try{chewing?.src.stop()}catch{}
 chewing=null;
}
function syncCrunch(s){
 if(!effectsEnabled()||!audio||document.hidden||popup.open||s.flow||s.scene!=='room'||s.meal!=='eat'||['peek','afterPetWash'].includes(s.life.phase)){
  stopCrunch();return;
 }
 if(promotionAudioWindow(s))return;
 const {index,age}=mouth(s);
 if(age<0||age>=.13||(lastBite?.meal===s&&lastBite.index===index))return;
 try{
  const v=index%6;
  if(!crunchBuffers[v]){
   const data=crunchSamples(v),b=audio.createBuffer(1,data.length,cueRate);
   b.copyToChannel(data,0);crunchBuffers[v]=b;
  }
  const src=audio.createBufferSource();
  src.buffer=crunchBuffers[v];src.connect(gameOutput());
  src.playbackRate.value=.94+.023*((index*3)%7);
  src.start();chewing={index,src};lastBite={meal:s,index};
 }catch{} // Muted or unsupported devices still show the same mouth movement.
}

// Only the initial title arms this cue. A suspended context gets one gesture retry.
let openingGain=null,openingPending=false,openingSource=null,openingDownbeat=0,openingRequested=0;
function stopOpening(){
 openingPending=false;
 if(openingSource&&openingGain)fadeMusic({source:openingSource,gain:openingGain});
 openingGain=null;
 openingSource=null;
}
async function playOpening(gesture=false){
 if(!openingPending)return;
 if(menu!=='title'||!settings.sound||settings.bgm===false){stopOpening();return}
 if(document.hidden)return;
 try{
  audio??=new AudioContext();
  if(audio.state!=='running'&&!gesture){
   audio.resume().then(()=>{if(audio.state==='running')playOpening()}).catch(()=>{});
   return;
  }
  openingPending=false;
  if(gesture)audio.resume().catch(()=>{});
  const src=openingSource=audio.createBufferSource();
  openingDownbeat=0;openingRequested=audio.currentTime;
  const buffer=await music.voice('opening');
  if(openingSource!==src)return;
  if(document.hidden||!settings.sound||settings.bgm===false){stopOpening();return}
  const gain=openingGain=audio.createGain();
  gain.gain.value=titleMusicLevel;
  src.buffer=buffer;src.connect(gain);gain.connect(gameOutput());
  src.onended=()=>{
   if(openingSource===src){openingSource=openingGain=null;nextGoodsCue()}
   src.disconnect();gain.disconnect();
  };
  const start=audio.currentTime;
  openingDownbeat=start+buffer.duration+.015;
  src.start(start);
 }catch{stopOpening()}
}

// Office cues share the bell timbre of the room. Times in milliseconds.
// Each row contains onset, MIDI pitch, release length and amplitude.
const careerNotes={
 pass:[[0,71,240,.15],[96,76,300,.14],[192,78,270,.14],[345,83,650,.14],[345,68,570,.078],[345,76,720,.1],[512,85,460,.06]],
 rank:[[0,50,440,.13],[0,66,270,.14],[134,69,225,.13],[268,74,310,.15],[460,71,260,.14],[460,55,310,.11],[598,76,230,.12],[770,57,680,.105],[770,69,760,.11],[770,73,720,.1],[770,78,850,.135]]
};
function careerWave(kind){
 const wave=new Float32Array(cueRate*(kind==='rank'?1.7:1.1));
 for(const [at,key,len,gain] of careerNotes[kind]){
  const hz=440*2**((key-69)/12),start=at*24;
  for(let i=0;i<len*24;i++){
   const t=i/cueRate,x=i/(24*len),a=2*Math.PI*hz*t;
   wave[start+i]+=gain*Math.min(1,t/.008)*(1-x*x)*Math.exp(-3*x)*
    (Math.sin(a)+.25*Math.exp(-5*x)*Math.sin(2.003*a)+.1*Math.sin(3*a));
  }
 }
 return wave;
}
function careerChime(kind){
 if(!effectsEnabled()||!audio)return;
 try{
  const wave=careerWave(kind),buffer=audio.createBuffer(1,wave.length,cueRate);
  buffer.copyToChannel(wave,0);
  const source=audio.createBufferSource();
  source.buffer=buffer;source.connect(gameOutput());playShort(source,audio.currentTime,buffer.duration);
 }catch{} // Keep certificates available if the audio device is unavailable.
}
