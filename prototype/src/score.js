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
 function hoot(at,len,freq,amp){
  for(const [delay,level] of [[0,1],[.135,.19],[.265,.065]]){
   let phase=0;
   add(at+delay,len,(t,x)=>{
    const hz=freq*(.90+.13*Math.sin(Math.PI*x**.58)-.06*x+.008*Math.sin(tau*5*t));
    phase+=tau*hz/cueRate;
    return level*amp*Math.sin(Math.PI*x)**.8*(Math.sin(phase)+.21*Math.sin(2*phase)+.06*Math.sin(3*phase));
   });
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
  hoot(1.64,.4,467,.125);hoot(2.13,1.02,416,.157);hoot(3.3,.55,387,.075);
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
