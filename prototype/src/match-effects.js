// One-shots shared with the original standalone prototype.
function effectSamples(id,rate=24000){
 const duration={swish:.18,slap:.17,second:.16,bite:.20,safe:.29,caught:.31,early:.24}[id];
 const pcm=new Float32Array(Math.ceil(rate*duration)),tau=2*Math.PI;
 let seed=id==='second'?739:5273;
 function layer(at,len,fn){
  const offset=Math.round(at*rate),count=Math.round(len*rate);
  for(let i=0;i<count;i++){
   const t=i/rate;
   pcm[offset+i]+=fn(t,i/count)*Math.min(1,t/.0007,(count-1-i)/(.005*rate));
  }
 }
 function noise(at,len,lo,hi,amp,sweep=false){
  let a=0,b=0;
  layer(at,len,(t,u)=>{
   seed=(Math.imul(1664525,seed)+1013904223)>>>0;
   const n=seed/2147483648-1,k=sweep?1.45-u:1;
   a+=(n-a)*(1-Math.exp(-tau*lo*k/rate));
   b+=(n-b)*(1-Math.exp(-tau*hi*k/rate));
   return amp*(b-a)*(sweep?Math.sin(Math.PI*u)**2:Math.exp(-4.5*u));
  })
 }
 function knock(at,len,high,low,amp){
  const decay=len*.15;
  layer(at,len,(t,u)=>{
   const phase=tau*(low*t+(high-low)*decay*(1-Math.exp(-t/decay)));
   return amp*Math.exp(-4*u)*(Math.sin(phase)+.24*Math.sin(2.09*phase));
  })
 }
 function chime(at,len,hz,amp){
  layer(at,len,(t,u)=>{
   const a=tau*hz*t;
   return amp*Math.min(1,t/.004)*Math.exp(-4*u)*
    (Math.sin(a+.75*Math.sin(2*a)*Math.exp(-42*t))+.2*Math.sin(2.01*a));
  })
 }
 if(id==='slap'||id==='second'){
  // Palm thump, sharp snap, then a softer spray of high frequencies.
  const k=id==='second'?1.17:1;
  knock(.002,.134,390*k,123*k,.39);
  noise(0,.059,900,8400,.91);
  noise(.008,.097,330,2850,.67);
  noise(.021,.13,2150,7000,.32);
 }else if(id==='bite'){
  knock(0,.081,690,220,.24);noise(.008,.057,1400,4000,.38);
  knock(.058,.13,370,148,.29);noise(.061,.068,500,2200,.49);
 }else if(id==='swish'){
  noise(0,.18,610,4800,.42,true);
 }else if(id==='safe'){
  chime(0,.11,740,.211);chime(.072,.214,1108.73,.219);
 }else if(id==='caught'){
  knock(0,.115,570,415,.264);knock(.089,.218,390,249,.259);
 }else if(id==='early'){
  knock(0,.094,365,262,.267);knock(.071,.16,225,126,.27);
 }
 for(let i=0;i<pcm.length;i++)pcm[i]=.54*Math.tanh(1.65*pcm[i]);
 return pcm;
}
