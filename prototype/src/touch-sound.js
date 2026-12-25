// Short tactile cues share the effects switch. Cache each mono sound and use
// a private noise seed so sound settings never change the cat's choices.
const touchBuffers=new Map();
function touchSamples(id,hz=24000){
 // Approved hug cues, 24 kHz mono, without the previews' silent lead-ins.
 if(id==='escapeA'||id==='toroC'||id==='pistol'){
  const bytes=Uint8Array.from(atob(id==='pistol'?'@PISTOL@':id==='escapeA'?'@ESCAPE_A@':'@TORO_C@'),c=>c.charCodeAt(0));
  const pcm=new DataView(bytes.buffer),samples=new Float32Array(bytes.length/2);
  for(let i=0;i<samples.length;i++)samples[i]=pcm.getInt16(2*i,true)/32768;
  return samples;
 }
 const duration={snip:.14,growl:.76,meow:.54,lid:.32,thump:.24,stamp:.24,touch:.15,fur:.28,nuzzle:.38,nose:.2,sniff:.19,paws:.24,land:.19,nip:.15,softBrush:.26,brush:.26,swat:.13}[id];
 const data=new Float32Array(Math.ceil(hz*duration));
 const tau=2*Math.PI;
 let seed=71459;
 function add(at,len,wave){
  const count=Math.min(Math.floor(len*hz),data.length-Math.round(at*hz));
  for(let i=0;i<count;i++){
   const t=i/hz,u=i/count;
   data[Math.round(at*hz)+i]+=wave(t,u)*Math.min(1,t/.002,(count-1-i)/(.008*hz));
  }
 }
 function tap(at,f,amp,len=.12){
  add(at,len,(t,u)=>{
   const phase=tau*f*(t+.004*(1-Math.exp(-180*t)));
   return amp*(Math.sin(phase)+.22*Math.sin(2.05*phase)*Math.exp(-8*u))*Math.exp(-5*u);
  });
 }
 function soft(at,len,amp,lo,hi){
  let a=0,b=0;
  const low=1-Math.exp(-tau*lo/hz),high=1-Math.exp(-tau*hi/hz);
  add(at,len,(_,u)=>{
   seed=(Math.imul(1664525,seed)+1013904223)>>>0;
   const n=seed/2147483648-1;
   a+=(n-a)*low;b+=(n-b)*high;
   return (b-a)*amp*Math.sin(Math.PI*u)**1.5;
  });
 }
 switch(id){
 case 'growl':{
  let phase=0;
  add(0,.76,(t,u)=>{
   phase+=tau*(118-24*u+5*Math.sin(t*42))/hz;
   return (.21*Math.sin(phase)+.1*Math.sin(phase*2)+.06*Math.sin(phase*3))*Math.sin(Math.PI*u)*(.8+.2*Math.sin(t*139));
  });
  soft(0,.74,.14,130,650);break;
 }
 case 'meow':{
  let phase=0;
  add(0,.54,(t,u)=>{
   phase+=tau*(433+195*Math.sin(Math.PI*u)-90*u+6*Math.sin(35*t))/hz;
   return Math.sin(Math.PI*u)**.65*(.38*Math.sin(phase)+.18*Math.sin(2*phase)+.12*(1-u)*Math.sin(3*phase));
  });
  break;
 }
 case 'lid':
  // Thin steel rim, floor thud and the smaller rebound at pi/14.
  for(const [at,level] of [[0,1],[.027,.49],[Math.PI/14,.55],[.257,.23]]){
   soft(at,.016,.84*level,650,9400);
   tap(at,153,.29*level,.068);
   for(const [f,a,decay] of [[379,.18,15],[586,.22,13],[937,.18,16],[1381,.15,19],[2052,.13,24],[2896,.095,23],[4137,.08,37],[6120,.065,52]]){
    add(at,.308,(t,u)=>level*a*Math.exp(-decay*t)*
     (Math.sin(tau*f*t)+.48*Math.sin(tau*(f*1.013+5)*t)));
   }
  }
  break;
 case 'thump':
  tap(0,135,.28,.2);tap(.014,248,.13,.15);soft(0,.047,.39,410,5500);soft(.023,.11,.14,170,1700);break;
 case 'stamp':tap(0,321,.17,.18);tap(.018,645,.085,.21);soft(0,.045,.12,500,2400);break;
 case 'touch':tap(0,535,.087,.14);tap(.006,867,.032,.095);break;
 case 'fur':soft(0,.27,.096,240,1230);soft(.045,.14,.038,680,1900);break;
 case 'nuzzle':{
  let p=0;
  add(0,.37,(t,u)=>{
   p+=tau*(315+188*Math.sin(2.5*u)+32*Math.sin(10*u))/hz;
   return .049*Math.sin(Math.PI*u)*(1+.14*Math.sin(128*t))*
    (Math.sin(p)+.51*Math.sin(2*p)+.17*Math.sin(3*p));
  });
  break;
 }
 case 'nose':tap(0,804,.096,.19);tap(.009,1210,.037,.11);break;
 case 'sniff':soft(0,.17,.098,580,2350);soft(.03,.12,.041,210,790);break;
 case 'paws':tap(0,241,.072);tap(.112,288,.063);break;
 case 'land':tap(0,189,.104,.16);tap(.033,318,.057,.13);soft(0,.064,.12,320,1800);break;
 case 'snip':tap(0,1750,.035,.16);soft(0,.024,.26,1600,7500);tap(.022,820,.052,.14);break;
 case 'nip':tap(0,398,.099,.073);tap(.052,284,.116,.083);soft(.019,.059,.15,530,3100);break;
 case 'softBrush':case 'brush':soft(0,.2,.092,370,1910);tap(.13,614,.031,.102);break;
 case 'swat':soft(0,.06,.228,460,3250);tap(.009,259,.092,.11);break;
 }
 // Keep strokes gentle, with a clearer onset for taps and the nose greeting.
 const gain={snip:1.25,meow:.35,lid:.786,thump:1.6,stamp:1.55,touch:1.97,fur:2,nuzzle:1.46,nose:1.89,sniff:2.1,paws:2.2,land:1.58,nip:1.25,softBrush:.83,brush:2,swat:1.08}[id];
 for(let i=0;i<data.length;i++)data[i]*=gain;
 return data;
}
let lastTouchState=null;
const touchTimes=new Map();
function touchSound(id,cooldown=.12,replay=false,when,position){
 if(!effectsEnabled()||!audio||document.hidden||(popup.open&&!replay)||audio.state==='suspended')return;
 if(lastTouchState!==s){touchTimes.clear();lastTouchState=s}
 const dt=s.catTime-(touchTimes.get(id)??-Infinity);
 if(dt>=0&&dt<cooldown)return;
 try{
  if(!touchBuffers.has(id)){
   const samples=touchSamples(id),buffer=audio.createBuffer(1,samples.length,24000);
   buffer.copyToChannel(samples,0);touchBuffers.set(id,buffer);
  }
  const src=audio.createBufferSource();src.buffer=touchBuffers.get(id);
  let output=src;
  if(position){
   const gain=audio.createGain();gain.gain.value=position.gain;
   output.connect(gain);output=gain;
   if(audio.createStereoPanner){
    const pan=audio.createStereoPanner();pan.pan.value=position.pan;
    output.connect(pan);output=pan;
   }
  }
  output.connect(gameOutput());playShort(src,when??audio.currentTime,src.buffer.duration);
  if(!replay)touchTimes.set(id,s.catTime);
  return src;
 }catch{}
}
// Trigger only at the physical contact, never on pressing the command button.
function greetingCues(previous){
 if(!(previous>0)||s.scene!=='pet')return;
 const now=noseTime(s),before=greetingLength-previous;
 const crossed=at=>before<at&&now>=at;
 if(crossed(.65)||crossed(1.09))touchSound('sniff');
 if(crossed(noseAt)&&!s.touch.flehmen&&s.contact.tone!=='cross'){
  touchSound('nose');
  if(settings.vibe)navigator.vibrate?.(18);
 }
}
const reactionCues={
 patBite:[[.41,'nip']],
 reverseNip:[[.14,'nip']],
 reverse:[[0,'growl'],[reverseTiming.bite+.13,'nip'],[reverseTiming.punch+.2,'swat']],
 delivery:[[.6,'sniff'],[.96,'sniff'],[2.28,'sniff'],[2.65,'sniff']],
 inspection:[[.72,'sniff'],[1.07,'sniff'],[2.66,'sniff'],[3,'sniff']],
 hallClosed:[[.48,'meow'],[3,'meow']], 'curtain-climb':[[2,'meow'],[4,'meow']], 'new-protest':[[1.7,'meow']], 'next-room':[[.4,'meow']],floorSlide:[[.04,'softBrush'],[.29,'softBrush']],doorWait:[[.27,'meow'],[1.76,'touch'],[2.45,'touch']],inHall:[[.1,'paws'],[hallReturn,'paws']],
 boxWait:[[.22,'sniff'],[.66,'sniff']],boxJump:[[.12,'paws']],inBox:[[.02,'land']],
 turnAway:[[.06,'paws']],pastBox:[[.03,'paws']],
 softStroke:[[.34,'fur'],[1.03,'fur']],headRub:[[.36,'nuzzle'],[1.03,'fur']],
 settle:[[.67,'nuzzle']],stand:[[.41,'touch']],hop:[[.13,'paws'],[.65,'land']],
 flee:[[.16,'paws'],[.43,'paws']],lookBack:[[.08,'touch']],peek:[[.05,'touch']],
 swat:[[.06,'swat']],pounce:[[.41,'land']],zoom:[[.07,'paws']],dash:[[.07,'paws']],
 wash:[[.12,'brush'],[.9,'brush'],[2.36,'brush']],
 afterPetWash:[[.12,'brush'],[.9,'brush'],[2.36,'brush'],[3.1,'brush']]
};
function reactionSounds(m,t){
 for(const [at,id] of reactionCues[m]||[])if(t>=at&&t-at<.13)touchSound(id,.18);
}
