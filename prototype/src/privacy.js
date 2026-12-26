// Risk is a property of a game illustration. A residence's generation
// distinguishes a return to the same floor plan from a photo of the old home.
function privacyBackground(v,part){
 if(!part)return false;
 const {m,frames}=part,count=wallet(v).count;
 if(m.house===undefined?count!==0:m.house!==count)return false;
 if(m.mode==='live')return m.site!=='hall';
 if(m.mode==='fixed')return m.site==='door';
 if(m.mode==='reflex'||m.mode==='stand')return false;
 if(part.ref[0]==='o')return m.house===count;
 return frames.some(f=>f[0]==='room'&&(f[34]??'studio')===homeId(v));
}
function privacyPreview(v,d,parts=socialParts(v,d)){
 const refs=d.hidden?[]:parts.filter(x=>privacyBackground(v,x)).map(x=>x.ref);
 const stage=v.privacy?.stage;
 const kind=!refs.length?'safe':stage==='unread'?'read':stage==='read'?'confirm':'crop';
 return {kind,refs};
}
const privacyRequired=v=>['reserved','due'].includes(v.privacy?.stage);
const privacyDue=v=>v.privacy?.stage==='due';
function privacyNotice(v){
 const a=v.privacy;
 if(!a)return '';
 if(a.stage==='read')return '背景を隠して、あと'+(a.day+3-v.day)+'回の朝を待とう。';
 return {quiet:'',unread:'管理会社から住まいのご相談です。',reserved:'明日の朝、転居の案内が届きます。',
  due:'新居と引っ越し代を確認してください。',calm:'管理会社から、問い合わせが収まったとの連絡です。',moved:''}[a.stage];
}
// Called on the same draft as publication and before that post's first
// followers arrive. A failed publication cannot spend coins or a daily slot.
function privacyPublish(v,p,parts,choice){
 if(choice==='crop'){p.hidden=true;return true}
 const check=privacyPreview(v,p,parts);
 if(check.kind==='safe')return true;
 if(check.kind==='read')return false;
 if(check.kind==='confirm'){
  if(choice?.confirm!==true||v.relocation||choice.sns!==Math.min(4,Number(availableSocial(v)))||
   !reserveMove(v,4,choice.sources))return false;
  Object.assign(v.privacy,{stage:'reserved',day:v.day,cause:p.id});
  return true;
 }
 if(!privacyRequired(v)&&v.privacy?.stage!=='moved'&&v.social.channels.some(c=>c.certified)){
  const a=v.privacy??={stage:'quiet',day:0,posts:[],pair:[],cause:0};
  a.posts.push(p.id);
 }
 return true;
}
function privacyRead(v){
 const a=v.privacy;
 if(!a||!['unread','calm'].includes(a.stage))return false;
 a.stage=a.stage==='unread'?'read':'quiet';a.day=v.day;
 if(a.stage==='quiet')a.pair=[];
 return true;
}
function privacyPair(v,ids){
 const candidates=[];
 for(const id of ids){
  const p=socialPost(v,id);
  if(!p||p.status!=='public'||p.hidden||p.views<10000)continue;
  const keys=socialParts(v,p).filter(part=>privacyBackground(v,part)).map(x=>x.key);
  if(!keys.length)continue;
  const previous=candidates.find(x=>x.day!==p.day&&!keys.some(k=>x.keys.includes(k)));
  if(previous)return [previous.id,id];
  candidates.push({id,day:p.day,keys});
 }
 return [];
}
// Only a manual sleep advances these stages. The action that opened the
// consultation may be many game days later than its arrival.
function privacyMorning(v){
 const a=v.privacy;
 if(!a)return;
 if(a.stage==='reserved'&&a.day<v.day){
  a.stage='due';a.day=v.day;
  note(v,'管理会社から連絡。新しい家を探そう。');
 }else if(a.stage==='read'&&v.day>=a.day+3){
  a.stage='calm';a.day=v.day;a.posts=[];
  note(v,'問い合わせが収まった。今日もこの家で一緒に過ごせる。');
 }else if(a.stage==='quiet'||a.stage==='calm'){
  a.posts=a.posts.filter(id=>socialPost(v,id).day>=v.day-7);
  const pair=privacyPair(v,a.posts);
  if(pair.length){
   Object.assign(a,{stage:'unread',pair,day:v.day,posts:[]});
   note(v,'管理会社から、公開した写真について相談の連絡。');
  }
 }
}
function privacyMove(v){
 if(!v.privacy)return;
 if(privacyDue(v)){
  v.privacy.stage='moved';v.privacy.day=v.day;
  note(v,'家族と荷物は新居へ。これからも猫の目線で写真を撮ろう。');
 }else if(v.privacy.stage!=='moved')delete v.privacy;
}
function validPrivacy(v){
 const a=v.privacy;
 if(a===undefined)return true;
 const fields=['stage','day','posts','pair','cause'];
 if(!a||typeof a!=='object'||Array.isArray(a)||Object.keys(a).length!==fields.length||
  !fields.every(k=>Object.hasOwn(a,k))||!Array.isArray(v.social?.posts)||
  !['quiet','unread','read','reserved','due','calm','moved'].includes(a.stage)||
  !Number.isSafeInteger(a.day)||a.day<(a.stage==='quiet'?0:1)||a.day>v.day||
  a.stage==='read'&&v.day>=a.day+3||a.stage==='reserved'&&a.day!==v.day)return false;
 const posts=new Map(v.social.posts.map(p=>[p?.id,p]));
 const exists=id=>Number.isSafeInteger(id)&&id>0&&!!posts.get(id);
 const array=(list,max)=>Array.isArray(list)&&list.length<=max&&new Set(list).size===list.length&&list.every(exists);
 if(!array(a.posts,8)||a.posts.length&&!['quiet','calm'].includes(a.stage)||!array(a.pair,2)||
  a.pair.length!==(a.stage==='quiet'?0:2)||a.pair.length&&posts.get(a.pair[0]).day===posts.get(a.pair[1]).day)return false;
 if(privacyRequired(v)||a.stage==='moved'){
  if(!exists(a.cause)||a.pair.includes(a.cause))return false;
  if(privacyRequired(v)){
   const departing=v.relocation?.reason==='privacy';
   if(departing&&!privacyDue(v))return false;
   if(moveReserve(v)!==(departing?residences[v.relocation.to]?.fee:4))return false;
  }
 }else if(a.cause!==0)return false;
 return true;
}
