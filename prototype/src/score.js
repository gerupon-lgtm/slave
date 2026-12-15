// Short, original cues rendered locally. Frequencies and envelopes stay the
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
 // A hollow vowel with a breathy onset, a nearly level centre and a
 // falling tail. Reflect the same call very softly into the distance.
 function hoot(at,len,freq,amp,fall){
  let phase=0,wind=0,slow=0;
  const start=Math.round(at*cueRate),n=Math.round(len*cueRate);
  for(let i=0;i<n;i++){
   const t=i/cueRate,x=i/n;
   wind+=.23*(2*random()-1-wind);slow+=.003*(wind-slow);
   const rise=1-Math.exp(-t/.028),tail=Math.max(0,(x-.55)/.45);
   const hz=freq*(.79+.21*rise-fall*tail*tail+.013*Math.sin(tau*3.15*t)+.046*slow);
   phase+=tau*hz/cueRate;
   const throat=Math.sin(phase)+(.12+.13*(1-rise))*Math.sin(2*phase+.4)+.031*Math.sin(3*phase+.7);
   const env=rise**2*(1-x**3)**1.45*(1+.037*Math.sin(tau*7.4*t)+.4*slow);
   const breath=wind*(.045+.62*(1-rise)+.16*tail);
   const sample=amp*env*(throat+breath);
   samples[start+i]+=sample;
   for(const [lag,gain] of [[1069,.088],[2043,.067],[3523,.038],[5243,.018]]){
    if(start+i+lag<samples.length)samples[start+i+lag]+=sample*gain;
   }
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
  hoot(1.46,.69,326,.142,.145);
  hoot(2.46,.165,302,.092,.085);
  hoot(2.67,.42,349,.151,.105);
  hoot(3.14,.73,311,.141,.18);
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
 try{currentScore?.src?.stop()}catch{}
 currentScore=null;
}
function syncScore(f){
 if(currentScore?.flow===f)return;
 stopScore();
 if(!f||f.kind==='back'||!settings.sound||!audio)return;
 const cue=currentScore={flow:f};
 try{
  const a=scoreSamples(f.kind),b=audio.createBuffer(1,a.length,cueRate);
  b.copyToChannel(a,0);
  const src=cue.src=audio.createBufferSource();
  src.buffer=b;src.connect(audio.destination);src.start(0,f.t);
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
 if(!settings.sound||!audio||document.hidden||popup.open||s.flow||s.scene!=='room'||s.meal!=='eat'){
  stopCrunch();return;
 }
 const {index,age}=mouth(s);
 if(age<0||age>=.13||(lastBite?.meal===s&&lastBite.index===index))return;
 try{
  const v=index%6;
  if(!crunchBuffers[v]){
   const data=crunchSamples(v),b=audio.createBuffer(1,data.length,cueRate);
   b.copyToChannel(data,0);crunchBuffers[v]=b;
  }
  const src=audio.createBufferSource();
  src.buffer=crunchBuffers[v];src.connect(audio.destination);
  src.playbackRate.value=.94+.023*((index*3)%7);
  src.start();chewing={index,src};lastBite={meal:s,index};
 }catch{} // Muted or unsupported devices still show the same mouth movement.
}
