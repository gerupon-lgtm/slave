'use strict';
const outcomes = ['early','called','stayed','selfReturn'];
const records = {
 early:'呼ばれる前に戻ると、また食べ始めた。',
 called:'にゃーと呼ばれた。一緒に器に戻ると食べ始めた。',
 stayed:'そばにいたら、最後までカリカリと食べた。',
 selfReturn:'呼びに来た。待っていると、ひとりで器に戻った。',
 alone:'離れたところで、最後まで食べた。'
};
const bowl={x:88,y:158}, side={x:143,y:167}, desk={x:253,y:286};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function walk(p,to,speed,dt){
 const d=dist(p,to), k=d?Math.min(1,speed*dt/d):1;
 p.x+=(to.x-p.x)*k;p.y+=(to.y-p.y)*k;
 return k===1;
}
// The lower strip controls the grip. Only the tip belongs to the cat's play field.
const wand={length:110,gain:1.38,left:75,right:285,top:266,bottom:333,strip:252};
function tipFor(x,y){
 const gx=clamp(x,wand.left,wand.right),gy=clamp(y,wand.top,wand.bottom);
 const dx=(gx-180)*(wand.gain-1);
 return {x:gx+dx,y:gy-Math.sqrt(wand.length**2-dx**2)};
}
function gripFor(a){
 const x=180+(a.x-180)/wand.gain;
 return {x,y:a.y+Math.sqrt(wand.length**2-(a.x-x)**2)};
}
function toy(){
 const tip=tipFor(107,315);
 return {...tip,wand:1,start:0,phase:'wait',timer:0,target:tip.x,result:''};
}
// Keep the phase, timer, aim and outcome when resuming a v0.2 toy scene.
function upgradeToy(a){
 if(a.wand===1)return;
 const rebase=(x,y)=>tipFor(180+(x-180)/wand.gain,wand.top+(y-175)/163*(wand.bottom-wand.top));
 const next=rebase(a.x,a.y);
 if(a.land!=null){
  const target=rebase(a.target,a.land);
  a.target=target.x;a.land=target.y;
 }
 Object.assign(a,next,{wand:1});
}
function fresh(name='もなか',prior='',range='near',gaze='either',sleepy=false){
 return {schema:1,name,prior,range,gaze,sleepy,day:prior?2:1,scene:'room',
  intro:false,greeting:20,p:{...desk},cat:{...bowl},target:null,action:'',look:true,near:false,
  meal:'empty',remaining:13,wait:0,outcome:'',called:false,away:false,solo:false,
  age:0,cue:0,visiting:false,played:false,pet:0,finger:0,catTime:0,holding:0,
  toy:toy(),log:[],clock:8*3600,lead:0,deferred:0,saved:0,revision:0};
}
// Only a new playthrough gets the walk-up. Skip and replay never change the saved home.
function firstMorning(name){
 const v=fresh(name);
 v.intro=true;v.cat={x:88,y:221};
 return v;
}
function enterRoom(s){
 if(!s.intro)return;
 s.intro=false;s.greeting=0;
}
function note(s,msg){
 const d=s.day+'日目　'+msg;
 if(!s.log.includes(d))s.log.push(d);
}
function tomorrow(s){
 if(s.day===2||s.scene!=='room'||!['empty','done'].includes(s.meal))return false;
 const n=fresh(s.name,s.outcome,s.range,s.gaze,s.sleepy);
 Object.assign(n,{day:2,log:s.log.slice(),revision:s.revision,saved:s.saved,clock:Math.max(s.clock,32*3600)});
 Object.assign(s,n);return true;
}
function move(s,x,y,action=''){
 enterRoom(s);
 s.target={x:clamp(x,26,335),y:clamp(y,132,298)};s.action=action;
}
function serve(s){
 if(s.scene!=='food'||s.meal!=='empty')return false;
 s.scene='room';s.meal='return';s.visiting=false;s.holding=0;
 note(s,'器にご飯を出した。');return true;
}
function moveGrip(s,x,y,placing=false){
 const a=s.toy;
 if(a.phase==='end')return;
 const tip=tipFor(x,y);
 if(a.phase==='wait'){
  if(placing)a.start=0;
  else a.start+=dist(tip,a);
 }
 a.x=tip.x;a.y=tip.y;
 if(a.phase==='wait'&&a.start>15){a.phase='watch';a.timer=0}
}
function playToy(s,dt){
 const a=s.toy;
 a.timer+=dt;
 function finish(result){
  a.result=result;a.phase='end';a.timer=0;
  note(s,{catch:'羽を両手で押さえた。',miss:'飛びついた先に、もう羽はなかった。',pass:'耳だけが、ぴくっと動いた。'}[result]);
  s.played=true;
 }
 if(a.phase==='watch'&&a.timer>=.72){
  if(s.sleepy)return finish('pass');
  a.phase='wiggle';a.timer=0;
 }else if(a.phase==='wiggle'&&a.timer>=1.14){
  a.phase='jump';a.timer=0;a.target=a.x;a.land=a.y;
 }else if(a.phase==='jump'&&a.timer>=.52)
  finish(Math.hypot(a.target-a.x,a.land-a.y)<46?'catch':'miss');
}
// Only record a visible gesture. Calling the cat or opening a close-up
// before the glance must not create an entry for an unseen reaction.
function morningPose(s){
 if(s.day!==2||s.meal!=='empty'||s.holding>0)return '';
 if(s.prior==='called')return !s.visiting?'approach':s.cue>0?'greet':'';
 if(dist(s.cat,bowl)>2)return '';
 if(s.prior==='stayed')return 'gaze';
 if(s.prior==='selfReturn'&&s.age>.85&&s.age<2.7)return 'glance';
 return '';
}
function eating(s,dt){
 const c=s.cat,p=s.p;
 const d=dist(p,bowl);
 if(d<73)s.near=true;
 if(d>95)s.near=false;
 if(s.meal==='empty'){
  if(s.intro)return;
  if(s.greeting!=null)s.greeting=Math.min(20,s.greeting+dt);
  if(s.holding>0){
   s.holding=Math.max(0,s.holding-dt);walk(c,{x:p.x+(p.x<185?42:-42),y:p.y},111,dt);return;
  }
  if(s.day===1&&s.greeting!=null&&s.greeting<2.5){
   // A few steps, a glance back, then a walk to the dish.
   if(s.greeting>.42&&s.greeting<1.05)walk(c,{x:77,y:192},65,dt);
   if(s.greeting>=1.76)walk(c,bowl,70,dt);
   return;
  }
  if(s.prior==='called'&&!s.visiting){
   if(s.age>.65&&walk(c,{x:p.x+(p.x<185?42:-42),y:p.y},88,dt)){
    s.visiting=true;s.cue=2.5;note(s,'ご飯の前に、こちらへ迎えに来た。');
   }
  }else if(s.cue<=0)walk(c,bowl,85,dt);
  if(morningPose(s)==='glance'&&s.age>1)note(s,'器の前から、一度だけ振り返った。');
  if(morningPose(s)==='gaze'&&s.age>1)note(s,'器のそばで、こちらをじっと見ていた。');
  return;
 }
 if(s.meal==='done'){
  if(s.holding>0){s.holding=Math.max(0,s.holding-dt);walk(c,{x:p.x+(p.x<185?42:-42),y:p.y},102,dt)}
  else walk(c,{x:182+65*Math.sin(Math.floor(s.age/7)*3.8),y:230},52,dt);
  return;
 }
 if(s.meal==='solo'){
  if(!walk(c,bowl,100,dt))return;
  s.meal='eat';
  s.outcome=s.outcome||'selfReturn';note(s,records.selfReturn);
 }
 if(s.range==='near'&&!s.near&&s.outcome!=='selfReturn'&&!s.solo){
  if(!s.away){s.away=true;s.wait=0;note(s,'離れると、食べるのをやめた。')}
  s.wait+=dt;
  if(s.called){
   s.meal='call';
   if(s.wait>=6){s.meal='solo';s.solo=true}
  }else if(s.wait<(s.prior==='early'?7:3)){
   s.meal='watch';
   if(s.prior==='early')note(s,'顔を上げて、器の前で待っていた。');
  }else{
   s.meal='follow';
   if(dist(c,p)<=49){
    s.called=true;s.wait=0;s.meal='call';note(s,'足元まで来て、にゃーと鳴いた。');
   }else walk(c,p,97,dt);
  }
  return;
 }
 if(!walk(c,bowl,100,dt)){s.meal='return';return}
 if((s.range==='far'&&s.near)||(s.gaze==='look'&&!s.look)||(s.gaze==='avert'&&s.look)){
  if(s.meal==='eat')note(s,s.range==='far'&&s.near?'近づくと、ぴたりと止まった。':s.look?'目を向けると止まった。':'よそを向くと止まった。');
  s.meal='pause';return;
 }
 if(s.meal==='pause')note(s,s.range==='far'&&!s.near?'離れると食べ始めた。':s.look?'見ていると食べ始めた。':'目をそらすと食べ始めた。');
 if(s.away&&!s.outcome){s.outcome=s.called?'called':'early';note(s,records[s.outcome])}
 s.away=false;s.called=false;s.wait=0;s.meal='eat';s.remaining=Math.max(0,s.remaining-dt);
 if(!s.remaining){
  if(!s.outcome){s.outcome=s.near?'stayed':'alone';note(s,records[s.outcome])}
  s.meal='done';note(s,'器が空になった。');
 }
}
function settle(s){
 let delta=s.deferred,cut=Math.min(s.lead,delta/2);
 s.clock+=delta-cut;s.lead-=cut;s.deferred=0;
}
function resume(s,now){
 upgradeToy(s.toy);
 if(!s.saved)s.saved=now;
 s.deferred+=Math.max(0,(now-s.saved)/1000);
 s.saved=Math.max(now,s.saved);
 if(s.scene==='room'&&['empty','done'].includes(s.meal))settle(s);
}
function tick(s,dt){
 s.clock+=6*dt;s.lead+=5*dt;s.catTime+=dt;
 if(s.scene==='pet')s.finger=Math.max(0,s.finger-dt);
 if(s.scene==='toy')return playToy(s,dt);
 if(s.scene!=='room')return;
 s.age+=dt;s.cue=Math.max(0,s.cue-dt);
 if(s.action==='pet'&&s.target){
  s.target.x=s.cat.x+(s.cat.x<180?43:-43);s.target.y=Math.min(s.cat.y+6,298);
 }
 if(s.target&&walk(s.p,s.target,144,dt)){
  s.target=null;
  if(s.action==='food'&&s.meal==='empty')s.scene='food';
  else if(s.action==='pet'&&dist(s.p,s.cat)<82)s.scene='pet';
  s.action='';
 }
 if(s.scene==='room')eating(s,dt);
 if(s.scene==='room'&&['empty','done'].includes(s.meal))settle(s);
}
function valid(s){
 const choice=(v,...opts)=>opts.includes(v),num=(v,max=1e12)=>Number.isFinite(v)&&v>=0&&v<=max;
 const point=p=>p&&num(p.x,360)&&num(p.y,360);
 const a=s?.toy;
 return !!(s?.schema===1&&(s.intro===undefined||s.intro===false||
  s.intro===true&&s.day===1&&s.meal==='empty'&&s.scene==='room'&&s.target===null)&&
  (s.greeting===undefined||num(s.greeting,20))&&typeof s.name==='string'&&s.name.trim()&&s.name.length<=16&&
  choice(s.day,1,2)&&choice(s.prior,'','alone',...outcomes)&&choice(s.outcome,'','alone',...outcomes)&&
  choice(s.scene,'room','food','toy','pet')&&choice(s.meal,'empty','done','return','eat','call','watch','follow','pause','solo')&&
  choice(s.range,'near','either','far')&&choice(s.gaze,'look','either','avert')&&
  choice(s.action,'','food','pet')&&point(s.p)&&point(s.cat)&&(s.target===null||point(s.target))&&
  point(a)&&(a.wand===undefined||a.wand===1)&&choice(a.phase,'wait','watch','wiggle','jump','end')&&choice(a.result,'','miss','catch','pass')&&
  num(a.timer)&&num(a.start)&&num(a.target,360)&&(!['jump','end'].includes(a.phase)||a.result==='pass'||num(a.land,360))&&
  ['look','near','solo','called','away','played','visiting','sleepy'].every(k=>typeof s[k]==='boolean')&&
  ['wait','age','cue','finger','catTime','clock','lead','deferred','holding','revision'].every(k=>num(s[k]))&&
  Number.isFinite(s.pet)&&s.pet>=-1&&s.pet<=2&&num(s.saved,8640000000000000)&&num(s.remaining,13)&&Array.isArray(s.log)&&s.log.length<=120&&s.log.every(t=>typeof t==='string'&&t.length<=160)&&
  (s.scene!=='food'||s.meal==='empty')&&(s.meal!=='done'||s.remaining===0&&s.outcome));
}
