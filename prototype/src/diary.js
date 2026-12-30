// The cat's journal follows played local dates. It never advances the household.
// Keep the strongest witnessed moment per cat plus candidates for that date.
const observationWeight={home:0,meal:1,pet:2,box:3,lap:4,toy:4,tower:4,phone:2,away:0,heater:5,heaterTop:6,wakeHeat:6,fanOff:6};
function observationKind(v){
 if(typeof watchOffice==='function'&&watchOffice(v))return 'away';
 if(v.scene==='toy')return 'toy';
 if(v.scene==='pet'||v.scene==='hug')return 'pet';
 if(['onLap','bellyUp'].includes(v.life.phase))return 'lap';
 if(['inBox','boxNap','boxRest'].includes(v.life.phase))return 'box';
 if(v.meal==='eat'||v.scene==='food')return 'meal';
 return 'home';
}
function observationFacts(v,kind,cat=v){
 return {id:cat.catId??residentId(v),name:cat.name,coat:cat.coatId??defaultCoat,kind,
  gender:v.adoption?.gender??'',role:socialRole(v),room:homeId(v),
  day:v.day,at:Math.floor(v.clock),stage:ageOf(cat)||'adult'};
}
function noticeCat(v,kind,cat=v){
 const c=v.observations?.current;
 if(!c||!Object.hasOwn(observationWeight,kind))return;
 const before=c.actors.find(x=>x.id===(cat.catId??residentId(v)));
 if(before&&observationWeight[before.kind]>observationWeight[kind])return;
 const fact=observationFacts(v,kind,cat);
 if(before)Object.assign(before,fact);
 else c.actors.push(fact);
}
function observeMoment(v,msg){
 if(!v.observations?.current)return;
 const {rest,play,food,touch,room}=diaryLines;
 if([rest.lap,rest.belly].includes(msg))noticeCat(v,'lap');
 else if([play.offer,play.catch,play.recatch,play.miss,play.kick].includes(msg))noticeCat(v,'toy');
 else if([room.boxNap,room.boxRest,play.cartonIn].includes(msg))noticeCat(v,'box');
 else if([touch.content,touch.eyes,touch.cuddle,touch.purr,touch.rub].includes(msg))noticeCat(v,'pet');
 else if([food.serve,food.extra,food.second,food.empty].includes(msg))noticeCat(v,'meal');
 else if(['tower-up','tower-high','tower-pole','tower-watch','tower-step'].includes(v.life?.phase))noticeCat(v,'tower');
}
function narrator(c,pages){
 const last=new Map();
 pages.forEach((p,i)=>last.set(p.author.id,i));
 // A busy day goes to the most involved cat. Unwritten cats win ties.
 return c.actors.slice().sort((a,b)=>observationWeight[b.kind]-observationWeight[a.kind]||
  (last.get(a.id)??-1)-(last.get(b.id)??-1)||a.id-b.id)[0];
}
function finishObservation(o){
 const c=o.current,author=narrator(c,o.pages),days=c.last-c.first;
 const role=socialRoles[author.role];
 const lines={
  wakeHeat:[role+'を おこした。','あったかくなったので','もう ねます。'],
  heater:[role+'が つけてくれた。','いちばん いいばしょは','ここ。'],
  heaterTop:['うえも あったかい。','おてても しまった。'],
  fanOff:[role+'が つける。','わたしが けす。','もういっかい？'],
  home:[role+'が あいにきた。','きょうも いっしょ。','あしたも くるかな。'],
  away:['おるすばん。',role+'は おしごと。','いまごろ なにしてるかな。'],
  meal:[role+'と ごはん。','ぼくの おさらを','よく みてた。'],
  pet:[role+'の て。','きょうも ちかくで','みておいた。'],
  lap:[role+'の おひざは','あったかい。','もうちょっと ここにいよう。'],
  box:['いい はこ。','ここから みると',role+'が おおきい。'],
  toy:[role+'が はねを','ふってくれた。','また あそんであげよう。'],
  phone:[role+'が きょう',c.count+'まい とった。','ぼくも １まい とっておいた。'],
  tower:['ここからだと',role+'が ちいさい。','ぼくのほうが たかい。']
 };
 const body=days>=2?['きょうは '+role+'が','いちにちで '+days+'にちぶんも','あそんでくれた。','あしたも あそんであげよう。']:lines[author.kind];
 // Only annotate when the other cat actually shared the recorded moment.
 const other=c.actors.find(a=>a.id!==author.id&&a.kind===author.kind&&a.day===author.day&&a.at===author.at);
 if(other&&body.length<4&&author.kind==='lap')body.push(other.name+'「おもかった。」');
 return {date:c.date,author,body,read:false,shots:c.shots,selected:c.selected,count:c.count};
}
function observeDay(v,ms,zone=calendarZone()){
 if(!Number.isSafeInteger(ms)||ms<0||ms>253402214400000)return false;
 const date=calendarDate(ms,zone);
 if(!socialDateValid(date))return false;
 const o=v.observations??={pages:[],current:null};
 const c=o.current;
 if(c?.date===date){
  if(c.last===v.day)return false;
  c.last=v.day;return true;
 }
 // Travel or a clock correction must not duplicate or edit a finished page.
 if(c&&date<c.date||date<=(o.pages.at(-1)?.date??''))return false;
 if(c)o.pages.push(finishObservation(o));
 o.current={date,first:v.day,last:v.day,actors:[observationFacts(v,observationKind(v))],
   shots:[],count:0,selected:-1};
 return true;
}
function pendingDiary(v){return v.observations?.pages.findLast(p=>!p.read)}
function hasNewDiary(v){return !!pendingDiary(v)}
function announceDiary(v){
 const p=v.observations?.pages.at(-1);
 if(!p||p.read||p.announced)return '';
 p.announced=true;
 return '手帳に、'+p.author.name+'の下僕観察日記が届きました。';
}
function diaryMediaSize(v){
 const o=v.observations;
 if(!o)return 0;
 return [...o.pages,o.current].reduce((sum,p)=>sum+(p?.shots?.length?JSON.stringify(p.shots).length*2:0),0);
}
function diaryUsesWatch(v,id){
 const o=v.observations;
 return !!o&&[...o.pages,o.current].some(p=>p?.shots[p.selected]?.watch===id);
}
function diarySelect(v,page,index){
 const shot=page.shots[index],prev=page.shots[page.selected];
 if(!shot||shot.watch&&!watchClip(v,shot.watch))return false;
 page.selected=index;
 if(prev?.watch&&!diaryUsesWatch(v,prev.watch))watchUse(v,prev.watch,'journal',false);
 if(shot.watch)watchUse(v,shot.watch,'journal',true);
 return true;
}
function albumPages(v){
 const o=v.observations;
 // Today's photos are available immediately. Only a finished date can have
 // a cat's diary entry, a second picture, or an unread mark.
 return o?.current?.shots.length?[...o.pages,o.current]:o?.pages??[];
}
function discardDiaryCandidate(v,pageIndex,index){
 const p=albumPages(v)[pageIndex];
 if(!p?.shots[index]||index===p.selected)return false;
 // Detach only. Shared camera media and all bound memories stay protected.
 p.shots.splice(index,1);
 if(index<p.selected)p.selected--;
 return true;
}
function addDiaryShot(v,media){
 const c=v.observations?.current;
 if(!c)return false;
 const shot={day:v.day,at:Math.floor(v.clock),...media};
 c.shots.push(shot);
 if(watchStorageSize(v)>watchLimit){c.shots.pop();return false}
 c.count++;
 if(c.selected<0&&!diarySelect(v,c,0)){
  c.shots.pop();c.count--;return false;
 }
 return true;
}
function observeWatch(v,m){
 const c=v.observations?.current;
 if(!c)return;
 if(c.shots.some(x=>x.watch===m.id)){c.count++;return}
 addDiaryShot(v,{watch:m.id});
}
function validObservations(v){
 const o=v.observations;
 if(o===undefined)return true;
 const nat=(x,min=0)=>Number.isSafeInteger(x)&&x>=min;
 const date=x=>typeof x==='string'&&socialDateValid(x);
 const day=x=>nat(x,1)&&x<=v.day;
 const label=x=>typeof x==='string'&&x.length<=96;
 const style=x=>knownCoat(x.coat)&&typeof x.stage==='string'&&Object.hasOwn(growth,x.stage)&&['male','female',''].includes(x.gender);
 const actor=x=>x&&nat(x.id,1)&&label(x.name)&&day(x.day)&&nat(x.at)&&style(x)&&nat(x.role)&&x.role<3&&
  homeIds.includes(x.room)&&typeof x.kind==='string'&&Object.hasOwn(observationWeight,x.kind);
 const image=x=>x&&day(x.day)&&nat(x.at)&&
  ['watch','frame','image'].filter(k=>Object.hasOwn(x,k)).length===1&&(
  Object.hasOwn(x,'watch')?nat(x.watch,1):
  Object.hasOwn(x,'frame')?style(x)&&(x.cat===undefined||nat(x.cat,1))&&(x.house===undefined||nat(x.house))&&
   (x.trust===undefined||Number.isFinite(x.trust)&&x.trust>=0&&x.trust<=1)&&Array.isArray(x.frame)&&['room','hug'].includes(x.frame[0])&&validRoomFrames([x.frame]):
   typeof x.image==='string'&&/^data:image\/(png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(x.image));
 const record=p=>p&&date(p.date)&&Array.isArray(p.shots)&&p.shots.every(image)&&nat(p.count)&&p.count>=p.shots.length&&
  (p.shots.length?nat(p.selected)&&p.selected<p.shots.length:p.selected===-1);
 const c=o?.current;
 if(!record(c)||!day(c.first)||!day(c.last)||c.first>c.last||!Array.isArray(c.actors)||!c.actors.length||
    !c.actors.every(actor)||new Set(c.actors.map(x=>x.id)).size!==c.actors.length)return false;
 return Array.isArray(o.pages)&&o.pages.every((p,i)=>record(p)&&p.date<c.date&&(!i||o.pages[i-1].date<p.date)&&
  actor(p.author)&&Array.isArray(p.body)&&p.body.length>0&&p.body.length<=4&&p.body.every(label)&&typeof p.read==='boolean'&&(p.announced===undefined||p.announced===true));
}
