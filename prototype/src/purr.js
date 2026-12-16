// もなかのゴロゴロ研究室 v0.1.8 (purr-touch/engine.js): the current やわらか button selects deep.
const Purr = (() => {
  const tau = 2*Math.PI;
  function air(t,seconds) {
    const x = Math.sin(tau*t/seconds);
    return .18 + (.76 + .06*x) * Math.pow(Math.abs(x),.46);
  }
  function render(freq,breath,harm,tone='deep') {
    const deep=tone==='deep';
    const rate=24000, breaths=Math.max(2,Math.round(6/breath));
    const cycles=Math.round(freq*breath*breaths), seconds=cycles/freq;
    const frames=Math.round(rate*seconds), actual=seconds/breaths;
    const samples=new Float32Array(frames);
    let seed=123477, rumble=0, breeze=0, drift=0, dc=0, round1=0, round2=0, wool=0, peak=.05;
    for(let i=0;i<frames;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const noise=seed/2147483648-1;
      rumble+=.046*(noise-rumble);
      breeze+=.124*(noise-breeze);
      drift+=.0015*(noise-drift);
      const t=i/frames*seconds, inhale=Math.sin(tau*t/actual);
      const env=.23+(.71+.06*inhale)*Math.pow(Math.abs(inhale),.52);
      const x=t*freq%1, a=tau*x;
      const body=.29*Math.sin(a)+.16*Math.sin(2*a-.32)+.125*Math.sin(3*a-.51);
      // Smooth onset and release. Keep the filter memory across pulse boundaries.
      const onset=1-Math.exp(-((12*x)**2));
      const end=1-Math.exp(-((6*(1-x))**2));
      const pulse=onset*end*Math.exp(-2.9*x);
      const r=x/freq*(1+.058*inhale+.022*Math.sin(3*tau*t/seconds)+.21*drift);
      const throat=Math.sin(tau*111*r)+.76*Math.sin(tau*207*r+.33)
        +.33*Math.sin(tau*316*r+.59)+.11*Math.sin(tau*451*r);
      const airNoise=(breeze-rumble)*(.105+.18*pulse)+rumble*(.46+.28*pulse);
      const s=env*(body*(1-.48*harm)+harm*(pulse*throat*.99+airNoise)+.035*rumble)*(1+.9*drift);
      dc+=.0012*(s-dc);
      round1+=(deep ? .087 : .166)*(Math.tanh((s-dc)*1.24)-round1);
      round2+=(deep ? .087 : .166)*(round1-round2);
      // Add a low, rounded third pole only for the muffled comparison.
      wool+=.053*(round2-wool);
      samples[i]=deep ? wool : round2;
      peak=Math.max(peak,Math.abs(samples[i]));
    }
    // Fade only the loop seam, leaving the middle of each breath intact.
    for(let i=0;i<frames;i++)samples[i]*=.9/peak*Math.min(1,i/170,(frames-i-1)/170);
    return {samples,rate,actual,speed:frames/(rate*seconds)};
  }
  // Round absolute pulse times, not period-by-period, to avoid carrying errors.
  function pattern(freq,mode,breath,follow,first=0,count=Math.round(freq*1.2)){
    const periods=[], step=1000/freq;
    for(let n=first;n<first+count;n++){
      const total=Math.round((n+1)*step)-Math.round(n*step);
      const depth=follow ? .32+.68*air(n/freq,breath):1;
      const on=Math.max(1,Math.min(total-1,Math.round(total*[.25,.5,.75][mode]*depth)));
      periods.push(on,total-on);
    }
    // Android implementations can drop the last pause.
    return periods.slice(0,-1);
  }
  return {render,pattern};
})();
const purrPreset={tone:'deep',hz:23,harm:1,breath:1.8,mode:2,follow:true};
const pulseTime=n=>n*1000/purrPreset.hz;
// The lab fits a whole number of pulses into three breaths to loop cleanly.
const purrBreaths=Math.max(2,Math.round(6/purrPreset.breath));
const syncBreath=Math.round(purrPreset.hz*purrPreset.breath*purrBreaths)/(purrPreset.hz*purrBreaths);
let voice=null,purrBuffer=null,purrTimer=null,purrSpeed=1;
function primePurr(){
 if(!effectsEnabled())return;
 try{
  audio??=new AudioContext();audio.resume().catch(()=>{});
  if(!purrBuffer){
   const p=purrPreset,r=Purr.render(p.hz,p.breath,p.harm,p.tone);
   const b=audio.createBuffer(1,r.samples.length,r.rate);
   b.copyToChannel(r.samples,0);purrBuffer=b;purrSpeed=r.speed;
  }
 }catch{}
}
function stopPurr(hard=false){
 const v=voice;
 if(!v)return;
 voice=null;
 clearTimeout(purrTimer);purrTimer=null;
 if(v.buzz)navigator.vibrate?.(0);
 if(v.src){
  const t=audio.currentTime,d=hard ? .012:.095;
  v.gain.gain.cancelScheduledValues(t);v.gain.gain.setValueAtTime(v.gain.gain.value,t);
  v.gain.gain.linearRampToValueAtTime(0,t+d);v.src.stop(t+d);
 }
}
function startPurr(){
 if(voice||!isPurring(s)||(!settings.vibe&&!effectsEnabled())||document.hidden||popup.open)return;
 const v=voice={epoch:performance.now(),buzz:!!(settings.vibe&&navigator.vibrate)};
 primePurr();
 if(effectsEnabled()&&purrBuffer){
  const src=v.src=audio.createBufferSource(),gain=v.gain=audio.createGain();
  src.buffer=purrBuffer;src.loop=true;src.playbackRate.value=purrSpeed;src.connect(gain);gain.connect(audio.destination);
  v.at=audio.currentTime+.018;
  gain.gain.setValueAtTime(0,v.at);gain.gain.linearRampToValueAtTime(1,v.at+.075);
  src.start(v.at);v.epoch=performance.now()+18;
 }
 if(!v.buzz)return;
 let short=2,retries=0;
 function schedule(first){
  if(voice!==v||document.hidden||!settings.vibe)return;
  const now=performance.now(),stamp=v.src&&audio.getOutputTimestamp?.();
  if(stamp?.performanceTime>0&&stamp.contextTime>0)
   v.epoch=stamp.performanceTime+(v.at-stamp.contextTime)*1000;
  const n=Math.max(first,Math.ceil((now-v.epoch-6)/pulseTime(1)));
  const p=purrPreset,count=Math.round(p.hz*(short>0 ? .24:1.2));
  purrTimer=setTimeout(()=>{
   if(voice!==v||document.hidden||!settings.vibe||popup.open)return;
   const ok=navigator.vibrate(Purr.pattern(p.hz,p.mode,syncBreath,p.follow,n,count));
   if(!ok){
    if(retries<5)purrTimer=setTimeout(()=>schedule(n),180*(++retries));
    return;
   }
   short--;retries=0;
   purrTimer=setTimeout(()=>schedule(n+count),pulseTime(n+count)-pulseTime(n)-65);
  },Math.max(0,v.epoch+pulseTime(n)-now));
 }
 schedule(0);
}
