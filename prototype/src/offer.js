// Fictional contacts. There is one thread per household. Work, approval
// and first publication are independent durable steps, never a wall timer.
const offerTypes={
 house1:{name:'壊れない段ボールハウス',minutes:30,help:2,release:4},
 house2:{name:'壊れない段ボールハウス 第２号',minutes:30,help:2,release:4},
 bed:{name:'お昼寝ベッドのお試し',minutes:30,help:2,release:4},
 magazine:{name:'雑誌の取材',minutes:60,help:4,release:4},
 cm:{name:'お昼寝クッションのCM',minutes:180,help:8,release:16}
};
const offerResults={
 window:'入口よりも、丸窓に前足がすっぽり。',wall:'横から勢いよく飛び込み、壁がぱたり。',broken:'屋根に乗ったら、家が一枚に。ここで丸くなりました。',
 away:'少し離れて、じっと眺めていました。',sleep:'取扱説明書を読む前に、もう寝ていました。',box:'気に入ったのは、どうやら外箱です。',edge:'枕はベッド、体は床の上。',
 jump:'クッションが沈んで、顔だけひょっこり。',tail:'画面いっぱいのしっぽ。その向こうに、ふかふかのクッション。',left:'カメラの外へ。今はそっとしておきましょう。'
};
const offerEndings={declined:'辞退',missed:'日程が合わず見送り',cancelled:'途中で終了',report:'報告のみ',skip:'公開見送り',released:'公開済み'};
const offerProduct=q=>['house1','house2','bed'].includes(q.kind);
const offerBusy=v=>['shift','reply'].includes(workInfo(v).phase);
function offerState(v){return v.offer??={accepting:true,current:null,history:[]}}
function offerById(v,id){
 const a=v.offer;
 return a?.current?.id===id?a.current:Array.isArray(a?.history)?a.history.find(q=>q?.id===id):undefined;
}
function offerLastChance(v){
 const q=v.offer?.current;
 return !!q&&q.limited&&q.phase==='dates'&&q.dates[1]===v.day;
}
function offerPay(v,q,part){
 const type=offerTypes[q.kind],paid=part==='release';
 const label=paid?(q.kind==='magazine'?'雑誌発売':q.kind==='cm'?'CM初放送':'PR投稿'):
  q.kind==='magazine'?'雑誌取材':q.kind==='cm'?'CM撮影協力':'試用報告';
 creditOffer(v,type[part],label,typeof gameDate==='function'?gameDate(v):financeDate(),q.catId);
}
function offerFinish(v,reason){
 const a=v.offer,q=a?.current;
 if(!q||!Object.hasOwn(offerEndings,reason)||q.phase==='waiting'&&reason!=='released')return false;
 if(reason==='released'){
  if(!q.worked||!q.approved||q.due>v.day)return false;
  offerPay(v,q,'release');
 }else if(q.pr)return false;
 q.phase='ended';q.reason=reason;q.ended=v.day;
 a.history.push(q);a.current=null;
 if(reason==='missed')note(v,'「発売に間に合わないため、今回は見送ります」と連絡が来た。');
 if(q.kind==='magazine'&&reason==='released')note(v,'掲載された雑誌が届いた。'+q.signature+'の名前もある。');
 if(q.kind==='cm'&&reason==='released')note(v,'テレビの向こうにも、'+q.catName+'がいた。');
 return true;
}
function offerNew(v,kind,source,limited){
 const a=offerState(v);
 a.current={id:a.history.length+1,kind,post:source.post,channel:source.channel,catId:source.catId,catName:source.catName,
  subject:source.subject,day:v.day,limited,phase:'new',dates:[],hold:0,method:'',time:0,
  spot:'',outcome:'',tries:0,observed:0,house:0,coat:v.coatId??defaultCoat,stage:ageOf(v)||'adult',trust:0,
  worked:0,approved:0,due:0,signature:'',nickname:false,photo:'',pr:0,stored:false,ended:0,reason:''};
 return true;
}
function offerMorning(v,roll=Math.random){
 const a=v.offer,q=a?.current;
 if(q){
  if(q.phase==='waiting'&&q.due<=v.day)return offerFinish(v,'released');
  if(q.limited&&q.phase==='dates'&&q.dates[1]<v.day)return offerFinish(v,'missed');
  return false;
 }
 if(a?.accepting===false||!v.social?.channels.some(c=>c.certified))return false;
 const past=a?.history??[],last=past.at(-1);
 if(last&&v.day-last.ended<7)return false;
 // The manufacturer knows the private report. A fan knows only the PR.
 const broken=past.find(h=>h.kind==='house1'&&h.worked&&h.outcome==='broken');
 if(broken&&!past.some(h=>h.kind==='house2'))return offerNew(v,'house2',broken,false);
 const channels=v.social.channels;
 const earliest=channels.map(c=>c.certified).filter(Boolean).sort()[0];
 const candidates=v.social.posts.filter(p=>p.status==='public'&&channels[p.channel].certified&&
  !past.some(h=>h.post===p.id));
 if(!candidates.length)return false;
 const priority=p=>!last?Number(channels[p.channel].certified===earliest)*2+Number(p.views>=10000):
  Number(p.catId!==last.catId)+Number(p.topic!==socialPost(v,last.post)?.topic);
 const best=Math.max(...candidates.map(priority)),pool=candidates.filter(p=>priority(p)===best);
 const p=pool[Math.floor(roll()*pool.length)];
 const parts=socialParts(v,p),lastCm=past.filter(h=>h.kind==='cm').at(-1);
 const canFilm=(!lastCm||v.day-lastCm.ended>30)&&parts.some(x=>x.video||['ear','napEar','roll','leap'].includes(x.action));
 const kind=canFilm&&roll()<.1?'cm':p.mode==='story'?'magazine':p.topic===0?'house1':p.topic===1?'bed':'magazine';
 return offerNew(v,kind,{post:p.id,channel:p.channel,catId:p.catId,catName:p.catName,subject:parts.at(-1).label},
  ['cm','magazine'].includes(kind)&&roll()<.2);
}
function offerSchedule(v,action,day=0){
 const a=offerState(v),q=a.current,w=workInfo(v);
 if(action==='toggle'){a.accepting=!a.accepting;return true}
 if(!q||!['new','dates'].includes(q.phase))return false;
 if(action==='decline')return offerFinish(v,'declined');
 if(action==='dates'&&q.limited&&q.phase==='new'){
  q.phase='dates';q.dates=[v.day+1,v.day+2];return true;
 }
 if(action==='reserve'&&q.phase==='dates'&&q.dates.includes(day)&&day>=v.day){
  q.hold=day;return true;
 }
 if(action==='missed'&&q.phase==='dates')return offerFinish(v,'missed');
 if(action!=='accept')return false;
 if(q.limited){
  if(q.phase!=='dates'||!q.dates.includes(v.day)||w.duty||w.reason==='emergency'||
     !workSpend(v,q.kind==='cm'?20:10))return false;
  q.hold=v.day;q.time=q.kind==='cm'?20:10;q.method='day';
 }else if(!offerProduct(q)){
  if(w.duty&&w.phase!=='done'||!workSpend(v,q.kind==='cm'?20:10))return false;
  q.time=q.kind==='cm'?20:10;q.method=w.duty?'after':'day';q.hold=v.day;
 }else q.method='message';
 q.phase='accepted';
 return true;
}
function offerSceneRecord(v,q){
 q.observed=v.day;q.house=wallet(v).count??0;
 q.coat=v.coatId??defaultCoat;q.stage=ageOf(v)||'adult';q.trust=v.contact.trust;
}
function offerWorked(v,q){
 if(q.worked||q.phase!=='accepted')return false;
 q.worked=v.day;q.phase='review';offerPay(v,q,'help');
 return true;
}
function offerTry(v,action,arg,roll=Math.random){
 const q=v.offer?.current;
 if(!q||q.phase!=='accepted'||offerBusy(v))return false;
 if(offerProduct(q)){
  if(action==='place'&&!q.time&&['window','mat'].includes(arg)&&workSpend(v,10)){
   q.time=10;q.spot=arg;offerSceneRecord(v,q);
  }else if(action==='watch'&&q.spot&&!['away','sleep','box','edge','broken'].includes(q.outcome)){
   const value=roll();
   if(q.kind==='bed')q.outcome=['sleep','box','edge','away'][Math.floor(value*4)];
   else if(!q.outcome)q.outcome=value<.2?'away':'window';
   else if(q.outcome==='window')q.outcome='wall';
   else q.outcome='broken';
   q.tries++;offerSceneRecord(v,q);
  }else if(action==='report'&&q.outcome&&workSpend(v,20)){
   q.time=30;note(v,offerTypes[q.kind].name+'　'+offerResults[q.outcome]);
   return offerWorked(v,q);
  }else return false;
  return true;
 }
 if(q.kind==='magazine'){
  if(action!=='interview'||q.time!==10)return false;
  const source=socialSource(v,arg);
  if(!source||source.cat!==q.catId||arg[0]==='w'&&socialUnseen(v,source.m)||!workSpend(v,50))return false;
  q.time=60;q.photo=source.label;q.observed=source.day;
  return offerWorked(v,q);
 }
 if(action==='prepare'&&q.time===20&&['window','mat'].includes(arg)&&workSpend(v,40)){
  q.time=60;q.spot=arg;return true;
 }
 if(action==='film'&&q.time>=60&&[10,30,60,120].includes(arg)&&q.time+arg<=180&&workSpend(v,arg)){
  const take=['jump','sleep','tail','left'][Math.floor(roll()*4)];
  if(take!=='left'||!q.outcome){q.outcome=take;offerSceneRecord(v,q)}
  q.tries++;q.time+=arg;return true;
 }
 if(action==='finish'&&q.tries>0)return offerWorked(v,q);
 return false;
}
function offerApprove(v){
 const q=v.offer?.current;
 if(!q||q.phase!=='review'||offerProduct(q)||!q.worked||q.outcome==='left')return false;
 q.signature=socialName(v);q.nickname=!!v.social.channels[q.channel].nickname;
 if(residentId(v)===q.catId)q.catName=v.name;
 q.phase='waiting';q.approved=v.day;q.due=v.day+(q.kind==='cm'?3:2);
 return true;
}
function offerStop(v){
 const q=v.offer?.current;
 if(!q||!['accepted','review'].includes(q.phase))return false;
 return offerFinish(v,q.phase==='accepted'?'cancelled':offerProduct(q)?'report':'skip');
}
function offerSource(v,ref){
 const match=/^o([1-9]\d*)_([01])$/.exec(ref);
 if(!match)return null;
 const q=offerById(v,Number(match[1])),end=match[2]==='1';
 if(!q||!offerProduct(q)||!q.worked)return null;
 return {ref,m:q,frames:[],video:end,action:end?q.outcome:q.kind,
  label:end?offerResults[q.outcome]:offerTypes[q.kind].name,day:q.observed,
  cat:q.catId,trust:q.trust,key:q.catId+'_'+q.observed+'_'+ref,stage:q.stage};
}
function offerDraft(v,i){
 const q=v.offer?.current,a=v.social;
 if(!q||!offerProduct(q)||q.phase!=='review'||q.pr||!socialMedia[i]||a.drafts.length>=5)return false;
 const ref='o'+q.id+'_',id=a.next++;
 const refs=i===1||i===3?[ref+'0',ref+'1']:[ref+'1'];
 a.drafts.push({id,channel:i,refs,headline:0,focus:0,text:'',hidden:false,left:socialMedia[i].minutes});
 q.pr=id;return id;
}
function offerPublish(v,p){
 const q=v.offer?.current;
 if(!q||q.pr!==p.id||q.phase!=='review'||!p.refs.includes('o'+q.id+'_1'))return false;
 p.campaign=q.kind;p.outcome=q.outcome;p.catId=q.catId;p.catName=q.catName;
 q.approved=v.day;q.due=v.day;q.signature=p.signature;
 return offerFinish(v,'released');
}

function validOffer(v){
 const a=v?.offer;
 if(a===undefined)return !!v;
 const shape=(x,names)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&
  Object.keys(x).length===names.length&&names.every(k=>Object.hasOwn(x,k));
 const uint=(n,max=Number.MAX_SAFE_INTEGER,min=0)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
 const text=(x,n)=>typeof x==='string'&&x.length<=n;
 if(!shape(a,['accepting','current','history'])||typeof a.accepting!=='boolean'||!Array.isArray(a.history)||
   !uint(v.day,Number.MAX_SAFE_INTEGER,1)||a.history.length>v.day)return false;
 const names='id kind post channel catId catName subject day limited phase dates hold method time spot outcome tries observed house coat stage trust worked approved due signature nickname photo pr stored ended reason'.split(' ');
 let end=0,cm=0;
 const prior=new Set();
 let second=false,broken=0;
 for(const [index,q] of [...a.history,...a.current===null?[]:[a.current]].entries()){
  if(!shape(q,names)||q.id!==index+1||typeof q.kind!=='string'||!Object.hasOwn(offerTypes,q.kind)||
   !uint(q.post,Number.MAX_SAFE_INTEGER,1)||!uint(q.channel,3)||!uint(q.catId,Number.MAX_SAFE_INTEGER,1)||
   !text(q.catName,16)||!q.catName.trim()||!text(q.subject,120)||!q.subject||
   !uint(q.day,v.day,end?end+7:1)||!['limited','nickname','stored'].every(k=>typeof q[k]==='boolean')||
   !['new','dates','accepted','review','waiting','ended'].includes(q.phase)||!Array.isArray(q.dates)||
   ![q.hold,q.tries,q.house,q.due,q.pr].every(n=>uint(n))||
   ![q.observed,q.worked,q.approved,q.ended].every(n=>uint(n,v.day))||
   !['','day','after','message'].includes(q.method)||!['','mat','window'].includes(q.spot)||
   !uint(q.time,offerTypes[q.kind].minutes)||q.time%10||!knownCoat(q.coat)||
   typeof q.stage!=='string'||!Object.hasOwn(growth,q.stage)||!Number.isFinite(q.trust)||q.trust<0||q.trust>1||
   !text(q.signature,24)||!text(q.photo,120)||typeof q.outcome!=='string'||typeof q.reason!=='string')return false;
  const product=offerProduct(q),finished=index<a.history.length,mag=q.kind==='magazine';
  const p=socialPost(v,q.post);
  if(!p||p.channel!==q.channel||!v.social.channels?.[q.channel]?.certified||
     q.kind!=='house2'&&prior.has(q.post)||q.kind==='cm'&&cm&&q.day<=cm+30)return false;
  if(q.kind==='house2'){
   if(second||broken!==q.post)return false;
   second=true;
  }
  if(q.kind==='house1'&&q.outcome==='broken'&&q.worked&&!broken)broken=q.post;
  if(q.kind==='cm')cm=q.ended;
  prior.add(q.post);
  if(finished!==(q.phase==='ended')||finished!==(q.ended>0)||
   (finished?!Object.hasOwn(offerEndings,q.reason)||q.ended<q.day:q.reason!=='')||
   q.worked&&(q.worked<q.day||q.worked>(q.ended||v.day))||
   q.approved&&(!q.worked||q.approved<q.worked||q.approved>(q.ended||v.day))||
   !!q.approved!==!!q.due||q.approved&&q.due!==q.approved+(product?0:mag?2:3)||
   q.phase==='waiting'&&(!q.approved||product||q.due<=v.day)||
   q.phase==='review'&&(!q.worked||q.approved)||q.phase==='accepted'&&(!q.method||q.worked)||
   ['new','dates'].includes(q.phase)&&q.method||
   q.reason==='released'&&(!q.approved||q.ended<q.due)||
   q.approved&&!(q.phase==='waiting'||q.reason==='released')||
   !!q.worked!==['waiting','review','report','skip','released'].includes(finished?q.reason:q.phase)||
   q.reason==='report'&&!product||q.reason==='skip'&&product)return false;
  if(q.limited){
   if(product||![0,2].includes(q.dates.length)||
    q.dates.length&&(!uint(q.dates[0],v.day+1,q.day+1)||q.dates[1]!==q.dates[0]+1)||
    q.phase==='dates'&&(!q.dates.length||q.dates[1]<v.day)||
    q.hold&&!q.dates.includes(q.hold)||q.method&&(!q.hold||q.method!=='day'))return false;
  }else if(q.dates.length||q.phase==='dates'||q.reason==='missed'||q.hold>v.day)return false;
  if(!q.method&&(q.time||q.tries||q.spot||q.observed||q.worked||q.outcome||q.photo||q.stored)||
     !q.approved&&(q.signature||q.nickname)||q.approved&&!q.signature||
     product&&q.method&&q.method!=='message'||!product&&(q.stored||q.method==='message'||q.pr))return false;
  if(product){
   if(q.limited||q.photo||![0,10,30].includes(q.time)||!!q.spot!==!!q.time||!!q.worked!==(q.time===30)||
    q.tries>3||!!q.tries!==!!q.outcome||q.worked&&!q.outcome||
    !(q.kind==='bed'?['','sleep','box','edge','away']:['','away','window','wall','broken']).includes(q.outcome))return false;
   if(q.pr){
    const item=finished?socialPost(v,q.pr):socialDraft(v,q.pr);
    if(!item||!q.worked||finished&&!q.approved||
       item.status!=='deleted'&&(!Array.isArray(item.refs)||!item.refs.includes('o'+q.id+'_1')))return false;
   }
  }else if(mag){
   if(![0,10,60].includes(q.time)||q.tries||q.outcome||q.spot||!!q.worked!==!!q.photo||!!q.worked!==(q.time===60))return false;
  }else if(![0,20].includes(q.time)&&q.time<60||q.tries>12||!!q.tries!==!!q.outcome||
   !!q.outcome!==(q.time>60)||!['','jump','sleep','tail','left'].includes(q.outcome)||
   q.worked&&!q.tries||q.approved&&q.outcome==='left')return false;
  end=q.ended;
 }
 return true;
}
