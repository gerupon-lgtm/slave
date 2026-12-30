// F-020. Only opening a story starts a visit. No clock, illness roll,
// expense, job grade or inventory item is attached to a consultation.
const clinicReasons={check:'健診',vaccine:'予防接種',watch:'家での様子を相談',review:'再診'};
const clinicCues={door:'扉を開ける音で隠れた。',bag:'キャリーを見て隠れた。',calm:'キャリーの中をのぞき込んだ。'};
const clinicHospital=['arrived','shot','done'];
const clinicAtHome=['medicine','floor','dropped','given'];
const clinicPatient=v=>Array.isArray(v.clinic)?v.clinic.find(p=>p?.cat===residentId(v)):undefined;
const clinicCurrent=v=>clinicPatient(v)?.current;
const clinicAway=v=>clinicHospital.includes(clinicCurrent(v)?.step);
function clinicReady(v){
 return canVisit(v)&&!watchOffice(v)&&!v.target;
}
function clinicCarrierCue(v){
 const p=clinicPatient(v);
 if(!p?.visits)return '';
 if(v.nature==='sensitive')return 'door';
 return p.last==='calm'||p.lure==='wait'||p.lure==='finger'||v.nature==='playful'?'calm':'bag';
}
function clinicPrepare(v,a){
 a.cue=clinicCarrierCue(v)||(v.nature==='playful'?'calm':'bag');
 a.step=a.cue==='calm'?'lure':'hide';
 a.spot=v.nature==='sensitive'?'sofa':'box';
 a.peek='';
 note(v,'通院　'+clinicCues[a.cue]);
}
function clinicStart(v,reason){
 if(!Object.hasOwn(clinicReasons,reason)||clinicCurrent(v)||!clinicReady(v))return false;
 let p=clinicPatient(v);
 if(reason==='review'&&!p?.follow)return false;
 ensureNature(v);
 if(!p){
  p={cat:residentId(v),visits:0,shots:0,doses:0,doseDay:0,first:'',last:'',lure:'',follow:false,current:null};
  (v.clinic??=[]).push(p);
 }
 const a=p.current={reason,step:'look',spot:'',cue:'',peek:'',miss:''};
 if(reason==='review'&&v.day>p.doseDay){
  a.step='greeting';
  note(v,'通院　仕事机の下から、ちょいっ。いつものお迎えだ。');
 }else if(reason!=='watch')clinicPrepare(v,a);
 return true;
}
function clinicArrival(v,p,a,id){
 const m=clinicReasons[a.reason];
 if(typeof seasonClear==='function')seasonClear(v);
 a.step='arrived';a.miss='';p.visits++;
 p.first||=a.cue;p.last=a.cue;p.lure=id;
 note(v,'通院　'+m+'で動物病院に着いた。');
}
function clinicGiven(v,p,a){
 p.doses++;p.doseDay=v.day;p.follow=true;a.step='given';
 note(v,'通院　薬を飲めた。あとで再診に行こう。');
}
// A command belongs to one visible beat. A repeated tap after a save,
// especially just after the injection or the floor check, cannot run it twice.
function clinicChange(v,id,random=Math.random){
 const p=clinicPatient(v),a=p?.current;
 if(!a)return clinicStart(v,id);
 const step=a.step;
 if(!clinicAway(v)&&!clinicReady(v))return false;
 if(id==='finish'&&['home','given'].includes(step)){p.current=null;return true}
 if(id==='cancel'&&['look','found','greeting','hide','lure'].includes(step)){p.current=null;return true}
 if(step==='look'&&['desk','dish','bed'].includes(id)){
  a.peek=id;
  if(id==='bed'){
   a.step='found';
   note(v,'通院　いつもの寝床で、くしゅん。少しして、もう一度。');
  }
 }else if((step==='found'||step==='greeting')&&id==='prepare')clinicPrepare(v,a);
 else if(step==='hide'&&['sofa','box'].includes(id)){
  a.peek=id;
  if(a.spot===id){a.step='lure';a.peek=''}
 }else if(step==='lure'&&['finger','wait','call','force'].includes(id)){
  const entered=id==='force'||random()*100<carrierChance(v,id);
  rememberCarrier(v,id,entered);
  if(entered)clinicArrival(v,p,a,id);
  else a.miss=id;
 }else if(step==='arrived'&&id==='consult'){
  a.step=a.reason==='vaccine'?'shot':'done';
  if(a.reason==='watch')note(v,'通院　寝床で見た様子を先生に話し、薬を受け取った。');
  else if(a.reason!=='vaccine'){
   if(a.reason==='review')p.follow=false;
   note(v,'通院　'+clinicReasons[a.reason]+'を終えると、自分からキャリーに入った。');
  }
 }else if(step==='shot'&&id==='comfort'){
  p.shots++;a.step='done';
  note(v,'通院　そばで名前を呼んだ。予防接種のあと、自分でキャリーに入った。');
 }else if(step==='done'&&id==='return'){
  a.step=a.reason==='watch'?'medicine':'home';
  settle(v);
 }else if(step==='medicine'&&id==='offer'){
  if(v.nature==='playful')clinicGiven(v,p,a);
  else a.step='floor';
 }else if(step==='floor'&&id==='listen'){
  a.step='dropped';
  note(v,'通院　コトンと音がした。床に小さな一粒。');
 }else if(step==='dropped'&&id==='ask')clinicGiven(v,p,a);
 else return false;
 return true;
}
function validClinic(v){
 if(v.clinic===undefined)return true;
 const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
 const count=n=>Number.isSafeInteger(n)&&n>=0;
 const ids=new Set();
 if(!Array.isArray(v.clinic)||!v.clinic.length)return false;
 for(const p of v.clinic){
  if(!exact(p,['cat','visits','shots','doses','doseDay','first','last','lure','follow','current'])||
   !count(p.cat)||!p.cat||ids.has(p.cat)||!count(p.visits)||!count(p.shots)||!count(p.doses)||
   !count(p.doseDay)||p.doseDay>v.day||!!p.doses!==!!p.doseDay||
   p.shots+p.doses>p.visits||typeof p.follow!=='boolean'||p.follow&&!p.doses)return false;
  ids.add(p.cat);
  if(p.visits){
   if(![p.first,p.last].every(k=>typeof k==='string'&&Object.hasOwn(clinicCues,k))||
    p.visits===1&&p.first!==p.last||!['finger','wait','call','force'].includes(p.lure))return false;
  }else if(p.first!==''||p.last!==''||p.lure!=='')return false;
  const a=p.current;
  if(a===null)continue;
  if(!exact(a,['reason','step','spot','cue','peek','miss'])||typeof a.reason!=='string'||!Object.hasOwn(clinicReasons,a.reason))return false;
  const step=a.step,looking=['look','found','greeting'].includes(step),before=looking||['hide','lure'].includes(step);
  const away=clinicHospital.includes(step),after=clinicAtHome.includes(step);
  if(!before&&!away&&!after&&step!=='home'||(looking&&step!=='greeting'||after)&&a.reason!=='watch'||
   step==='greeting'&&(a.reason!=='review'||p.doseDay>=v.day||a.peek!=='')||
   step==='shot'&&a.reason!=='vaccine'||step==='home'&&a.reason==='watch'||
   a.reason==='review'&&(before||step==='arrived')!==p.follow)return false;
  if(looking){
   if(a.spot!==''||a.cue!==''||a.miss!==''||
    (step==='found'?a.peek!=='bed':!['','desk','dish'].includes(a.peek)))return false;
   continue;
  }
  if(!['box','sofa'].includes(a.spot)||typeof a.cue!=='string'||!Object.hasOwn(clinicCues,a.cue)||
   (step==='hide'?a.cue==='calm'||!['','box','sofa'].includes(a.peek)||a.peek===a.spot:a.peek!=='')||
   (step==='lure'?!['','finger','wait','call'].includes(a.miss):a.miss!==''))return false;
  if(!before){
   const injected=a.reason==='vaccine'&&['done','home'].includes(step);
   if(!p.visits||p.last!==a.cue||injected&&!p.shots||step==='given'&&(!p.doses||!p.follow)||
    !injected&&step!=='given'&&p.doses+p.shots>=p.visits)return false;
  }
  if(away&&(p.cat!==residentId(v)||v.scene!=='room'||v.flow||v.chore||v.relocation||v.visit||v.quiz||v.thrill||
   !['empty','done'].includes(v.meal)))return false;
 }
 return true;
}
