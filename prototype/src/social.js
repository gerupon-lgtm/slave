// The audience clock advances once per successful game sleep. Old elapsed counters remain readable.
const socialMedia=[
 {name:'ニヤッター',minutes:10,min:1,max:1,format:'写真１枚とひと言',gifts:['ひと言マグネット','下僕語録の日めくり','名言のれん']},
 {name:'にゃんすた',minutes:30,min:2,max:4,format:'写真２〜４枚',gifts:['記念フォトフレーム','成長アルバム','等身大パネル']},
 {name:'ニャックトック',minutes:60,min:1,max:1,format:'短い動画１本',gifts:['動くスタンプ','パラパラ絵本','からくり時計']},
 {name:'ニャーチューブ',minutes:180,min:1,max:4,format:'動画を含む１〜４場面',gifts:['段ボールの盾','強化段ボールの盾','プラスチック段ボールの盾','銀色の段ボールの盾','金色の段ボールの盾']}
];
const socialThresholds=i=>i===3?[1000,10000,50000,100000,1000000]:[1000,10000,100000];
const socialTiers=[0,1000,10000,100000,500000,1000000,10000000];
// Append a new edition when the rates change. Published posts keep their edition.
const socialRates={1:[[0,1,2,4,8,15,40],[0,1,3,6,12,24,60],[0,1,3,8,15,30,100],[0,2,5,12,25,50,120]]};
function socialReward(channel,views,edition=1){
 return socialRates[edition][channel][socialTiers.filter(n=>views>=n).length-1];
}
const socialRoles=['パパ','ママ','飼い主'];
const socialTopics=['箱と遊び','お昼寝','ごはん','くつろぎ','お出迎え','小さな発見'];
const socialMs=86400000;
const socialDateValid=date=>typeof date==='string'&&/^\d{4}-\d\d-\d\d$/.test(date)&&date>='0001-01-01'&&
 Number.isFinite(Date.parse(date+'T00:00:00Z'))&&new Date(date+'T00:00:00Z').toISOString().slice(0,10)===date;
const socialDatePlus=(date,n)=>new Date(Date.parse(date+'T00:00:00Z')+n*socialMs).toISOString().slice(0,10);
const socialWeek=date=>Math.floor((Date.parse(date+'T00:00:00Z')/socialMs+3)/7)+4002000;
const socialTrend=date=>socialWeek(date)%socialTopics.length;
function socialRole(v){
 return v.social?.role??({male:0,female:1}[v.adoption?.gender]??2);
}
function socialFirst(v){
 if(v.catId===1||v.catId===undefined&&v.adoption)return v.name;
 return v.social?.first||'';
}
const socialName=v=>(socialFirst(v)||'うちの猫')+'の'+socialRoles[socialRole(v)];
function socialReport(date){
 return {date,coins:0,views:0,gains:[0,0,0,0],losses:[0,0,0,0],comment:''};
}
function socialState(v,ms=Date.now(),date=v.gameStart?gameDate(v):financeDate(ms)){
 return v.social??={first:socialFirst(v),role:socialRole(v),next:1,utc:ms,date,picked:-1,
  channels:socialMedia.map(()=>({followers:0,certified:'',nickname:0,awards:[]})),
  drafts:[],posts:[],photos:[],pending:socialReport(date),report:null};
}
const socialAvailable=v=>v.social?.posts.at(-1)?.day!==v.day;
// Other sections validate references before the SNS section itself.
const socialDraft=(v,id)=>Array.isArray(v.social?.drafts)?v.social.drafts.find(d=>d?.id===id):undefined;
const socialPost=(v,id)=>Array.isArray(v.social?.posts)?v.social.posts.find(p=>p?.id===id):undefined;
const socialPublic=(v,i)=>v.social.posts.filter(p=>p.channel===i&&p.status==='public');
const socialPhotoKey=m=>'p'+m.day+'_'+Object.keys(photoLabels).indexOf(m.kind)+'_'+m.clock+(m.take?'_'+m.take:'');
// Only reproducible room/hug poses qualify. Never import outside pictures,
// caption edits, raster screenshots or undiscovered watch recordings.
function socialSnapshots(v){
 const photos=new Map(),times=new Map();
 // Several poses can share a clock tick. Retain old keys and reserve each
 // saved take even if the player has since removed the original candidate.
 function take(m,stored=false){
  const time=m.day+'_'+m.clock;
  if(!times.has(time))times.set(time,{next:0,used:new Set(),poses:new Map()});
  const bucket=times.get(time),pose=JSON.stringify([m.cat??1,m.coat,m.stage,m.frame]);
  if(!bucket.poses.has(pose)){
   while(bucket.used.has(bucket.next))bucket.next++;
   const n=stored?m.take??0:bucket.next;
   bucket.poses.set(pose,n);bucket.used.add(n);
  }
  return bucket.poses.get(pose);
 }
 for(const m of v.social?.photos??[])if(m.kind==='snapshot')take(m,true);
 const o=v.observations;
 if(o&&Array.isArray(o.pages))for(const page of [...o.pages,o.current]){
  if(!Array.isArray(page?.shots))continue;
  for(const x of page.shots){
   if(!['room','hug'].includes(x?.frame?.[0]))continue;
   const {day,coat,stage,frame,cat,trust,house}=x;
   const photo={day,clock:x.at,coat,stage,frame,kind:'snapshot',cat,trust,house};
   const n=take(photo);
   if(n)photo.take=n;
   photos.set(x,photo);
  }
 }
 return photos;
}
function socialPhotos(v,includeAlbum=true){
 const photos=[...v.social?.photos??[],...v.diary?.photos??[],...v.house?.moments??[]];
 if(includeAlbum)for(const m of socialSnapshots(v).values())photos.push(m);
 return photos;
}
const socialReferences=a=>[...a.drafts,...a.posts].flatMap(x=>x.refs);
// The diary can unpin a photograph and the room forgets its candidates each
// morning. Reserve the frame in the same save as its first use, so that a
// nearly full album cannot block sleep or a change of diary photograph.
function socialKeepPhotos(v){
 const a=v.social;
 if(!a)return;
 const refs=new Set(socialReferences(a).filter(r=>r[0]==='p'));
 for(const m of a.photos)refs.delete(socialPhotoKey(m));
 // Most calls are from ordinary play or the bedtime summary. Do not walk
 // the private album again when every referenced photograph is protected.
 if(!refs.size)return;
 for(const m of socialPhotos(v)){
  if(refs.delete(socialPhotoKey(m))){
   const {favorite,...photo}=m;
   a.photos.push(photo);
  }
 }
}
function socialLocks(v){
 const a=v.social,refs=new Set(socialReferences(a));
 // A replacement may share a timestamp with a discarded original. Preserve
 // the new frame before freeing the preceding take's reserved number.
 socialKeepPhotos(v);
 a.photos=a.photos.filter(m=>refs.has(socialPhotoKey(m)));
 const draft=new Set(a.drafts.flatMap(d=>d.refs)),post=new Set(a.posts.flatMap(p=>p.refs));
 const shield=new Set(a.channels.flatMap(c=>c.awards.flatMap(g=>socialPost(v,g.source)?.refs??[])));
 for(const m of v.watch?.media??[]){
  for(const [role,used] of [['draft',draft],['post',post],['shield',shield]]){
   if(used.has('w'+m.id)!==m.uses.includes(role))watchUse(v,m.id,role,used.has('w'+m.id));
  }
 }
}
// An album item, watch clip and camera still may all contain the same moment.
// Use the recorded frame time, never a caption or the medium, for duplicates.
// Only an explicit choice can attach a request. Store the day's immutable
// illustration parameters, never a browser screenshot or the active task.
function requestPhoto(v){
 const a=v.work?.sales,j=a?.job;
 if(!j||a.plannedDay!==v.day||!['offered','done'].includes(j.status))return '';
 return 'j'+v.day+'_'+j.id+'_'+j.at+'_'+(v.catId||1);
}
function requestSource(v,ref){
 const match=/^j([1-9]\d*)_([a-z]+)_([1-9]\d*)_([1-9]\d*)$/.exec(ref);
 if(!match||typeof salesTitles==='undefined'||!Object.hasOwn(salesTitles,match[2]))return null;
 const [,date,job,time,who]=match,day=Number(date),at=Number(time),cat=Number(who);
 if(day>v.day||at<540||at>=1080||!Number.isSafeInteger(cat))return null;
 return {ref,day,cat,m:{job,day,at,kind:'request'},key:ref,video:false,frames:[],
  label:'仕事の依頼票',stage:'adult',trust:0,action:'request'};
}
const hasRequest=d=>d.refs.some(r=>r[0]==='j');
const socialRisk=d=>hasRequest(d)&&!d.hidden?'work':d.headline===3?'bait':'';
// Exposure is per account, measured before the post earns any followers.
function socialFireChance(kind,followers){
 const reach=Math.min(1,Math.log10(1+followers/100)/4);
 return kind==='work'?1:kind==='bait' ? .08+.52*reach:kind==='masked' ? .02+.18*reach:kind==='ordinary' ? .0005+.0095*reach:0;
}
function channelState(v,i){
 const c=v.social?.channels[i]?.case;
 return !c||c.stage==='closed'||c.stage==='time'&&v.day>=c.until?'':c.stage;
}
function socialIncident(v,p,kind){
 if(!kind)return;
 const channel=v.social.channels[p.channel];
 const strikes=channel.case?.strikes||0;
 channel.case={post:p.id,kind,strikes,stage:'fire',until:0};
 if(kind==='work')socialSuspend(v,p.channel);
}
function socialSuspend(v,i){
 const c=v.social.channels[i].case;
 const p=socialPost(v,c.post);
 if(p.status==='public')socialVisibility(v,p.id,'private');
 c.strikes=Math.min(2,c.strikes+1);
 c.stage=c.strikes===2?'ban':'time';
 c.until=v.day+(c.stage==='ban'?7:3);
 if(typeof note==='function')note(v,socialMedia[i].name+(c.stage==='ban'?'のアカウントが停止された。':'の投稿が３日間止まった。')+'猫はいつも通りだった。');
}
function socialRespond(v,i,action){
 const channel=v.social.channels[i],c=channel?.case;
 if(!c)return false;
 if(c.stage==='ban'&&action==='appeal'&&v.day>=c.until){
  c.stage='closed';c.until=0;
  return true;
 }
 if(c.stage!=='fire'||!['explain','withdraw','argue'].includes(action))return false;
 if(action==='argue')socialSuspend(v,i);
 else{
  const p=socialPost(v,c.post);
  if(action==='withdraw')return socialVisibility(v,p.id,'private');
  if(c.kind==='masked'){
   socialVisibility(v,p.id,'private');
  }else if(c.kind==='ordinary'){
   p.comment='前後の様子まで教えてくれてありがとう。安心しました。';
  }else{p.headline=0;p.comment='説明ありがとう。やっと話がつながった。'}
  c.stage='closed';
 }
 return true;
}
function socialSource(v,ref,photos){
 if(ref[0]==='j')return requestSource(v,ref);
 if(ref[0]==='o'&&typeof offerSource==='function')return offerSource(v,ref);
 if(ref[0]==='f'&&typeof fanSource==='function'){
  const m=Array.isArray(v.fan?.mail)&&fanLetter(v,Number(ref.slice(1)));
  if(!m?.photo||typeof m.theme!=='string'||!Object.hasOwn(fanGifts,m.theme))return null;
  return fanSource(v,ref);
 }
 let m,frames,action,label,video=false;
 if(ref[0]==='w'){
  m=v.watch?.media.find(x=>'w'+x.id===ref);
  if(!m)return null;
  frames=m.frames;video=m.video||m.auto;
  action=m.event||frames.at(-1)?.[8]||'rest';
  label=m.event?watchEvents[m.event][1]:photoLabels[action]||endings[action]||'部屋のひとこま';
 }else if(ref[0]==='a'){
  m=v.diary?.album.find((x,i)=>'a'+(i+1)===ref);
  if(!m||!m.frames.length||!m.frames.every(f=>['room','hug'].includes(f[0])))return null;
  frames=m.frames;video=frames.length>1;action=m.id;label=endings[m.id];
 }else{
  m=photos?photos.get(ref):v.social?.photos?.find(x=>socialPhotoKey(x)===ref)??socialPhotos(v).find(x=>socialPhotoKey(x)===ref);
  if(!m)return null;
  frames=[m.frame];action=m.kind;label=photoLabels[action];
 }
 const f=frames.at(-1);
 if(f?.[0]==='room'&&f[15]==='eat'){action='eat';label=photoLabels.eat}
 const moment=m.key||[f[0],f[1],f[0]==='room'?f[8]:f[2]].join('_');
 const cat=m.cat??1;
 return {ref,m,frames,video,action,label,day:m.day,cat,trust:m.trust??0,
  key:cat+'_'+m.day+'_'+moment,stage:m.stage||'adult'};
}
function socialUnseen(v,m){return m.mode==='live'&&!v.watch.found.includes(m.event)}
function socialSources(v,i,album=false){
 // Discover an automatic recording in the album before offering its title
 // or quietly inserting it into an unrelated draft or magazine interview.
 const known=(v.watch?.media??[]).filter(m=>!socialUnseen(v,m));
 const photos=new Map();
 for(const m of socialPhotos(v,false)){
  if(m.kind==='snapshot')continue;
  const key=socialPhotoKey(m);
  if(!photos.has(key))photos.set(key,m);
 }
 if(album&&i!==2)for(const m of socialSnapshots(v).values())photos.set(socialPhotoKey(m),m);
 const ids=[...(typeof fanSources==='function'?fanSources(v):[]),...known.map(x=>'w'+x.id),...(v.diary?.album??[]).map((x,k)=>'a'+(k+1)),...photos.keys()];
 return [...new Set(ids)].reverse().map(ref=>socialSource(v,ref,photos)).filter(x=>x&&(i!==2||x.video))
  .sort((a,b)=>b.day-a.day||Number(b.video)-Number(a.video));
}
function socialParts(v,d){return d.refs.map(ref=>socialSource(v,ref))}
function socialStamp(parts){return parts.map(x=>x.key).sort().join('|')}
function socialReady(v,d){
 const media=socialMedia[d.channel],parts=socialParts(v,d);
 if(parts.length<media.min||parts.length>media.max||parts.some(x=>!x))return false;
 return d.channel<2||parts.some(x=>x.video);
}
function socialDuplicate(v,d){
 const stamp=socialStamp(socialParts(v,d));
 return v.social.posts.some(p=>p.stamp===stamp);
}
function socialCreate(v,channel,chosen,fromTopic=false){
 const media=socialMedia[channel],a=v.social;
 if(!a||!media||a.drafts.length>=5)return false;
 const choices=chosen?[]:socialSources(v,channel);
 if(chosen&&fromTopic){
  // The invitation picker has its own explicit selection. Recheck eligibility
  // in the transaction instead of taking a second suggested photo or clip.
  const part=socialSources(v,channel,true).find(x=>x.ref===chosen);
  if(!part||channel>=2&&!part.video)return false;
  choices.push(part);
 }else if(chosen){
  const selected=socialSource(v,chosen);
  if(!selected||channel===2)return false;
  if(chosen[0]==='w'){
   if(!selected.m.photo||socialUnseen(v,selected.m))return false;
  }else if(chosen[0]==='j'?chosen!==requestPhoto(v):selected.m.kind!=='snapshot')return false;
  // Starting from the album never attaches an unrelated suggested scene.
  choices.push(selected);
 }
 if(!choices.length)return false;
 const selected=[];
 for(const x of choices){
  if(!selected.some(y=>y.key===x.key))selected.push(x);
  if(selected.length===(channel===3?3:media.min))break;
 }
 if(channel===3){
  if(!selected.some(x=>x.video)&&choices.some(x=>x.video))selected[0]=choices.find(x=>x.video);
  selected.reverse();
 }
 const d={id:a.next++,channel,refs:selected.map(x=>x.ref),headline:0,focus:0,text:'',hidden:false,left:editTime(v,channel)};
 a.drafts.push(d);socialLocks(v);return d.id;
}
function socialChangeSource(v,id,ref,index){
 const d=socialDraft(v,id),x=socialSource(v,ref);
 if(!d||!x||ref[0]==='j'&&(requestPhoto(v)!==ref||d.refs.some(r=>r[0]==='o'))||ref[0]==='w'&&socialUnseen(v,x.m)||ref[0]==='o'||d.refs[index]?.[0]==='o'||d.channel===2&&!x.video||!Number.isInteger(index)||index<0||index>d.refs.length||
  index>=socialMedia[d.channel].max||socialParts(v,d).some((p,i)=>i!==index&&p.key===x.key))return false;
 d.refs[index]=ref;socialLocks(v);return true;
}
function socialCut(v,id,index,remove=false){
 const d=socialDraft(v,id);
 if(!d||!d.refs[index]||!Number.isInteger(index)||remove&&(d.refs.length===1||d.refs[index][0]==='o')||!remove&&!index)return false;
 const [item]=d.refs.splice(index,1);
 if(!remove)d.refs.splice(index-1,0,item);
 socialLocks(v);return true;
}
function editTime(v,i){
 const level=typeof studyLevel==='function'?studyLevel(v,1):0;
 return Math.max(10,socialMedia[i].minutes-10*level);
}
function socialSpend(v,id,minutes,expected){
 const d=socialDraft(v,id);
 if(!d||d.left!==expected||!socialReady(v,d)||!Number.isSafeInteger(minutes)||minutes<=0||
  minutes%10||minutes>d.left||!workSpend(v,minutes))return false;
 d.left-=minutes;return true;
}
const socialSegment=typeof Intl.Segmenter==='function'?new Intl.Segmenter('ja',{granularity:'grapheme'}):null;
function socialLength(text){
 if(!socialSegment)return Array.from(text).length;
 let n=0;
 for(const _ of socialSegment.segment(text))if(++n>40)break;
 return n;
}
function socialText(v,id,text){
 const d=socialDraft(v,id)||socialPost(v,id);
 if(!d||d.status==='deleted'||typeof text!=='string'||socialLength(text)>40)return false;
 d.text=text;return true;
}
function socialTopic(x){
 const action=x.action;
 if(/nest|box|inBox|leap|carry|dash|fetch|inspection|toy|tower/.test(action))return 0;
 if(/Sleep|Nap|sleep|pillow|roll|nap|worm|bed|hide|sun-/.test(action))return 1;
 if(/eat|ate|dish|food|keep|finished|stayed|called|alone/.test(action))return 2;
 if(/lap|Lap|belly|hug|Blink|headRub|wash|cuddle/.test(action))return 3;
 if(/door|wait|pass|through|silent|ear/.test(action))return 4;
 return 5;
}
const socialGaveWay=x=>/^(onLap|lap|bellyUp|roll|pillow|nap|dish-ask|doorWait|through|pass|stayed|called|ear|wormRoll|cuddle|belly|headRub|wait)$/.test(x.action);
function socialTitles(v,d){
 const items=socialParts(v,d),first=items[0],last=items.at(-1);
 const title=hasRequest(d)?'仕事中のひとこま':last.label;
 const prefix=d.refs.some(ref=>ref[0]==='o')?'【PR】':'';
 return [title,items.length>1?'そして、'+title:'今日も主役は猫でした',first.day!==last.day?'あの頃と、今。':'この時間が好き。','【緊急】このあと衝撃の展開が…'].map(t=>prefix+t);
}
function socialComment(x,mode,role){
 if(mode==='story')return '前の１枚と見比べたくなるね。';
 if(socialGaveWay(x))return role+'、今日も猫が先ですね。';
 return ['何度でも見たくなるね。','一緒にうとうとしちゃう。','うちもこの時間が楽しみみたい。','この距離、いいなあ。','こっちにも聞こえてきそう。','こういう一瞬、わかります。'][socialTopic(x)];
}

function socialMilestones(v,i,date){
 const a=v.social,c=a.channels[i],live=socialPublic(v,i);
 const thresholds=socialThresholds(i);
 while(c.followers>=thresholds[c.awards.length])c.awards.push({date,state:'parcel',source:0,wear:'new'});
 if(!c.certified&&c.followers>=10000&&live.filter(p=>p.views>=10000).length>=3)c.certified=date;
 if(!c.nickname&&c.followers>=10){
  const examples=live.filter(p=>p.gave);
  const second=examples.find(p=>examples.some(q=>q.day<p.day&&q.gave.split('_')[1]!==p.gave.split('_')[1]));
  if(second){
   c.nickname=second.id;
   second.comment='あれ、'+second.signature.split('の').at(-1)+'って……もしかして下僕さん？';
   a.pending.comment=second.comment;
  }
 }
}
// A unique, not-yet-following audience is modelled as half of views. Always
// calculate deltas from the cumulative count, not per poll or per real day.
function socialFollows(views,mode,start){
 const unique=Math.floor(views/2);
 return {gains:Math.floor(unique/(mode==='story'?100:mode==='repeat'?5000:500)),
  losses:mode==='repeat'?Math.min(Math.floor(start/500),Math.floor(views/5000)):0};
}
function socialGain(v,p,n,date){
 if(n<=0||p.status!=='public')return;
 const i=p.channel,a=v.social,c=a.channels[i],r=a.pending;
 const before=socialFollows(p.views,p.mode,p.start);
 p.views+=n;
 const after=socialFollows(p.views,p.mode,p.start);
 const added=after.gains-before.gains,removed=Math.min(c.followers,after.losses-before.losses);
 c.followers+=added-removed;
 r.views+=n;r.gains[i]+=added;r.losses[i]+=removed;
 if(p.comment&&!r.comment)r.comment=p.comment;
 socialMilestones(v,i,date);
 if(typeof fanReact==='function')fanReact(v,p,date);
 if(typeof bulletinSocialGain==='function')bulletinSocialGain(v,p,p.views-n);
}
function socialPlan(d,parts,mode,followers,trend,roll){
 // Trial weighting (p.130). Text and prices are deliberately not inspected.
 const first=parts[0],last=parts.at(-1),topic=socialTopic(last);
 const change=parts.some(x=>x.action!==first.action||x.stage!==first.stage);
 const connection=Math.max(...parts.map(x=>x.trust));
 const fit=d.channel===0||d.channel===1&&change||d.channel===2&&last.video||d.channel===3&&first.day!==last.day;
 const style=d.headline===1&&socialGaveWay(last)||d.headline===2&&first.day!==last.day||
  d.headline===0&&first===last||d.channel>=2&&d.focus===2&&change;
 const score=(mode==='repeat'?5:mode==='story'?30:topic===5?13:20)+20*connection+
  (style?20:change?16:9)+(fit?10:5)+(last.m.mode&&last.m.mode!=='hand'?5:2)+(topic===trend?9:0)+6*roll();
 const initial=Math.floor(3+roll()*28+Math.sqrt(followers));
 const reach=Math.floor((400+score*25+Math.min(followers*.28,60000))*(.4+roll())*[1.4,1,.85,.72][d.channel]);
 const shared=roll()<.015+score*.002;
 const multiplier=shared?Math.pow(10,1+roll()*3.1):1+roll()*2;
 const day1=initial+reach,day3=day1+Math.round(reach*multiplier);
 const day7=day3+Math.round((day3-day1)*(.3+roll()));
 const day30=day7+Math.round(day7*[.1,.4,.15,.55][d.channel]);
 return [initial,day1,day3,day7,day30];
}
function socialCurve(plan,elapsed){
 const hours=elapsed/3600000,marks=[0,24,72,168,720];
 for(let k=1;k<marks.length;k++)if(hours<marks[k]){
  const t=(hours-marks[k-1])/(marks[k]-marks[k-1]);
  return plan[k-1]+Math.floor((plan[k]-plan[k-1])*t);
 }
 return plan.at(-1);
}
function socialPublish(v,id,roll=Math.random,choice,accepted=false){
 const a=v.social,d=socialDraft(v,id);
 if(!d||d.left||!socialReady(v,d)||!socialAvailable(v)||socialDuplicate(v,d))return false;
 const explicit=socialRisk(d);
 if(channelState(v,d.channel)||explicit&&!accepted)return false;
 const hazard=explicit||(hasRequest(d)&&d.hidden?'masked':'ordinary');
 const risk=hazard&&(hazard==='work'||roll()<socialFireChance(hazard,a.channels[d.channel].followers))?hazard:'';
 const i=d.channel,c=a.channels[i],parts=socialParts(v,d),first=parts[0],last=parts.at(-1);
 const live=socialPublic(v,i),recent=live.slice(-3);
 const topic=socialTopic(last),trend=socialTrend(a.date);
 const variation=parts.some(x=>x.stage!==first.stage||x.day!==first.day&&x.action!==first.action);
 const pattern=[last.cat,last.action,d.headline,d.focus,last.stage].join('/');
 const repeat=!variation&&recent.some(p=>p.pattern===pattern);
 const story=variation||!repeat&&recent.some(p=>p.topic===topic&&p.pattern.split('/')[1]!==last.action);
 const mode=repeat?'repeat':story?'story':'new';
 const plan=socialPlan(d,parts,mode,c.followers,trend,roll);
 const role=c.nickname&&roll()<.7?'下僕さん':socialRoles[a.role];
 const gave=parts.filter(socialGaveWay).sort((x,y)=>y.day-x.day)[0];
 const p={...d,day:v.day,at:a.utc,signature:socialName(v),catId:last.cat,catName:v.name,campaign:'',outcome:'',stamp:socialStamp(parts),
  status:'public',pattern,topic,trend,plan,mode,start:c.followers,gave:gave?.key??'',
  comment:socialComment(last,mode,role),elapsed:0,views:0,paid:0,edition:1,revivals:0};
 delete p.left;
 if(typeof privacyPublish==='function'&&!privacyPublish(v,p,parts,d.hidden?'crop':choice??'full'))return false;
 if(d.refs.some(ref=>ref[0]==='o')&&!offerPublish(v,p))return false;
 a.posts.push(p);a.drafts.splice(a.drafts.indexOf(d),1);
 if(risk){
  p.comment=risk==='ordinary'?'この一場面だけだと、猫が嫌がっていないか心配です。':risk==='masked'?'隠してあっても、会社の書類を載せていいの？':risk==='work'?'これ、社外秘って書いてありますよ。':'衝撃の展開、どこ？　最後まで見たのに。';
  if(risk!=='ordinary')p.plan=risk==='work'?[32,32,32,32,32]:[80,250,350,400,450];
 }
 socialLocks(v);socialGain(v,p,p.plan[0],a.date);
 if(risk)socialIncident(v,p,risk);
 socialRevive(v,a.date,parts.map(x=>x.key));
 return true;
}
function socialVisibility(v,id,action){
 const a=v.social,p=socialPost(v,id);
 if(!p||p.status==='deleted')return false;
 if(action==='crop'&&!p.hidden){p.hidden=true;return true}
 if(action==='public'&&p.status==='private'){
  if(channelState(v,p.channel)||socialRisk(p)==='work')return false;
  p.status='public';socialMilestones(v,p.channel,a.date);return true;
 }
 if(action!=='deleted'&&!(action==='private'&&p.status==='public'))return false;
 const incident=a.channels[p.channel].case;
 if(incident?.post===id&&incident.stage==='fire'){
  incident.stage='closed';if(p.headline===3)p.headline=0;
 }
 p.status=action;
 for(const r of [a.pending,a.report])if(r?.comment===p.comment)r.comment='';
 if(action==='deleted'){
  // Retain only the receipt and source identities needed to reject a clone.
  const receipt={};
  for(const k of ['id','channel','day','at','status','stamp','views','edition','paid','catId'])receipt[k]=p[k];
  a.posts[a.posts.indexOf(p)]={...receipt,refs:[]};
  for(const g of a.channels[p.channel].awards)if(g.source===id)g.source=0;
  socialLocks(v);
 }
 return true;
}
function socialDeleteDraft(v,id){
 const a=v.social,d=socialDraft(v,id);
 if(!d)return false;
 if(v.offer?.current?.pr===id)v.offer.current.pr=0;
 a.drafts.splice(a.drafts.indexOf(d),1);socialLocks(v);return true;
}
function socialGift(v,i,k,action,postId=0){
 const g=v.social?.channels[i]?.awards[k];
 if(!g)return false;
 const stamp=i===2&&k===0;
 if(action==='receive'&&g.state==='parcel')g.state=stamp?'book':'kept';
 else if(action==='open'&&g.state==='kept')g.state='stored';
 else if(action==='display'&&g.state==='stored'&&socialDisplayed(v).length<5)g.state='display';
 else if(action==='store'&&g.state==='display')g.state='stored';
 else if(action==='repair'&&['bite','worn'].includes(g.wear)){
  note(v,socialMedia[i].gifts[k]+(g.wear==='bite'?'を直した。':'を交換してもらった。'));
  g.wear='fixed';
 }
 else if(action==='design'&&!['parcel','kept'].includes(g.state)){
  if(postId!==0&&!socialPublic(v,i).some(p=>p.id===postId))return false;
  g.source=postId;socialLocks(v);
 }else return false;
 return true;
}
function socialDisplayed(v){
 return (v.social?.channels??[]).flatMap((c,i)=>c.awards.map((g,k)=>({i,k,g}))).filter(x=>x.g.state==='display');
}
function socialAwardMorning(v,roll=Math.random){
 const item=socialDisplayed(v).find(x=>x.g.wear==='new');
 if(!item)return false;
 const {g,i,k}=item,n=roll();
 g.wear=n<.08?'worn':n<.42?'bite':'ok';
 note(v,socialMedia[i].gifts[k]+({worn:'がぺしゃんこ。そばに猫の足跡。',bite:'の角に、小さな歯形が残った。',ok:'の匂いを確かめて、猫は箱のほうへ。'}[g.wear]));
 return true;
}
// One deterministic draw per local week, across all four channels. Starting
// the app or rereading the report cannot give an old post a second chance.
function socialRevive(v,date,linked=[]){
 const a=v.social,week=socialWeek(date);
 if(a.picked===week)return;
 const choices=a.posts.filter(p=>p.status==='public'&&a.utc-p.at>=30*socialMs&&
  (p.topic===socialTrend(date)||p.stamp.split('|').some(key=>linked.includes(key))));
 if(!choices.length)return;
 a.picked=week;
 const p=choices[(week*37+11)%choices.length];
 const seed=(week*1031+p.id*31+p.at%991)%1000;
 if(seed>=100)return;
 const more=Math.min(100000000,Math.floor(2200+(p.views+1000)*(.4+seed/100)));
 p.revivals++;socialGain(v,p,more,date);
}
function socialGrow(v,until){
 const a=v.social,dt=until-a.utc;
 if(dt<=0)return;
 for(const p of a.posts){
  if(p.status!=='public'||p.elapsed>=30*socialMs)continue;
  const next=Math.min(p.elapsed+dt,30*socialMs);
  socialGain(v,p,socialCurve(p.plan,next)-socialCurve(p.plan,p.elapsed),a.date);
  p.elapsed=next;
 }
 a.utc=until;
}
function socialAdvance(v,utcMs,localDate,force=false,zone=undefined){
 const a=v.social;
 if(v.gameStart)return false;
 if(!a||!Number.isSafeInteger(utcMs)||utcMs<a.utc||!socialDateValid(localDate))return false;
 const changed=a.first!==socialFirst(v);
 if(changed)a.first=socialFirst(v);
 if(localDate<=a.date){
  if(utcMs===a.utc||!force&&(utcMs-a.utc<60000||!a.posts.some(p=>p.status==='public'&&p.elapsed<30*socialMs)))return changed;
  socialGrow(v,utcMs);return true;
 }
 const months=new Map(),report=a.pending;
 let priorViews=0;
 // Settle the old local day before growing today's audience. Use local
 // midnight, not a fixed 24 hours, including on a clock-change Sunday.
 while(a.date<localDate){
  const active=a.posts.some(p=>p.status==='public'&&p.elapsed<30*socialMs);
  const step=active||report.views!==priorViews||a.posts.some(p=>p.paid<socialReward(p.channel,p.views,p.edition))?1:
   a.posts.some(p=>p.status==='public')?7-(Date.parse(a.date+'T00:00:00Z')/socialMs+3)%7:0;
  const next=!step||Date.parse(localDate)-Date.parse(a.date)<=step*socialMs?localDate:socialDatePlus(a.date,step);
  const midnight=+new Date(next+'T00:00:00');
  socialGrow(v,Math.min(midnight,utcMs));
  for(const p of a.posts){
   const total=socialReward(p.channel,p.views,p.edition);
   if(total<=p.paid)continue;
   const delta=total-p.paid,month=a.date.slice(0,7)+'/'+p.catId;
   months.set(month,{amount:(months.get(month)?.amount||0)+delta,date:a.date,catId:p.catId});
   report.coins+=delta;p.paid=total;
  }
  if(typeof fanCloseDay==='function')fanCloseDay(v,a.date);
  priorViews=report.views;
  a.date=next;
  if(next===localDate){a.report=report;a.pending=socialReport(next)}
  if(socialWeek(next)!==socialWeek(socialDatePlus(next,-1)))socialRevive(v,next);
 }
 for(const {amount,date,catId} of months.values())creditSocial(v,amount,'SNSビュー報酬',date,catId);
 if(typeof finishSocial==='function')finishSocial(v,report,localDate);
 socialGrow(v,utcMs);
 return true;
}

function validSocial(v){
 const a=v?.social;
 if(a===undefined)return !!v;
 const fields=(x,names)=>x&&typeof x==='object'&&!Array.isArray(x)&&
  Object.keys(x).length===names.length&&names.every(k=>Object.hasOwn(x,k));
 const nat=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
 const text=(x,length)=>typeof x==='string'&&x.length<=length;
 const list=(x,count)=>Array.isArray(x)&&(count===undefined||x.length===count)&&Object.keys(x).length===x.length;
 const vector=x=>list(x,4)&&x.every(n=>nat(n));
 const date=x=>socialDateValid(x)&&(x<=a.date||x<=v.legacyDates?.social);
 const report=r=>fields(r,Object.keys(socialReport('')))&&date(r.date)&&nat(r.coins)&&nat(r.views)&&
  vector(r.gains)&&vector(r.losses)&&text(r.comment,100);
 if(!fields(a,['first','role','next','utc','date','picked','channels','drafts','posts','photos','pending','report'])||
  !nat(v.day,1)||!text(a.first,16)||a.first&&!a.first.trim()||!nat(a.role,0,2)||!nat(a.next,1)||
  !nat(a.utc,0,253402300799999)||!date(a.date)||!nat(a.picked,-1,socialWeek(a.date))||
  !list(a.channels,4)||!list(a.drafts)||a.drafts.length>5||!list(a.posts)||!list(a.photos)||
  !report(a.pending)||a.pending.date!==a.date||a.pending.coins!==0||
  a.report!==null&&(!report(a.report)||a.report.date>=a.date))return false;
 const photoKeys=new Set();
 for(const p of a.photos){
  if(!p||!fields(p,['day','clock','coat','stage','kind','frame',...['trust','cat','house','take'].filter(k=>Object.hasOwn(p,k))])||
   p.take!==undefined&&(p.kind!=='snapshot'||!nat(p.take,1,99999999))||
   !nat(p.day,1,v.day)||!nat(p.clock)||!knownCoat(p.coat)||typeof p.kind!=='string'||!Object.hasOwn(photoLabels,p.kind)||
   typeof p.stage!=='string'||!Object.hasOwn(growth,p.stage)||p.kind!=='discovery'&&!['room','hug'].includes(p.frame?.[0])||
   !validRoomFrames([p.frame])||p.trust!==undefined&&!(Number.isFinite(p.trust)&&p.trust>=0&&p.trust<=1)||
   p.cat!==undefined&&!nat(p.cat,1)||p.house!==undefined&&!nat(p.house)||photoKeys.has(socialPhotoKey(p)))return false;
  photoKeys.add(socialPhotoKey(p));
 }
 const seen=new Set(),stamps=new Set(),totals=[0,0,0,0],postRefs=new Set(),draftRefs=new Set(),shieldRefs=new Set();
 const base=['id','channel','refs','headline','focus','text','hidden'];
 const receipt=['id','channel','refs','day','at','status','stamp','views','edition','paid','catId'];
 const published=[...base,...receipt.slice(3),'signature','catName','campaign','outcome','pattern','topic','trend','plan','mode','start','gave','comment','elapsed','revivals'];
 function unique(x){
  if(!x||!nat(x.id,1,a.next-1)||!nat(x.channel,0,3)||seen.has(x.id)||!list(x.refs))return false;
  seen.add(x.id);return true;
 }
 function content(d,set){
  if(!nat(d.headline,0,3)||!nat(d.focus,0,d.channel<2?0:2)||typeof d.hidden!=='boolean'||
   typeof d.text!=='string'||socialLength(d.text)>40||!nat(d.refs.length,1,socialMedia[d.channel].max)||
   !d.refs.every(r=>text(r,60)))return false;
  const parts=socialParts(v,d);
  if(parts.some(x=>!x||d.channel===2&&!x.video)||new Set(parts.map(x=>x.key)).size!==parts.length)return false;
  for(const x of parts){set.add(x.ref);photoKeys.delete(x.ref)}
  return true;
 }
 for(const d of a.drafts){
  if(!fields(d,[...base,'left'])||!unique(d)||!content(d,draftRefs)||!nat(d.left,0,socialMedia[d.channel].minutes)||d.left%10)return false;
 }
 let day=0,ms=0;
 for(const p of a.posts){
  if(!unique(p)||!nat(p.day,day+1,v.day)||!nat(p.at,ms,a.utc)||!nat(p.views)||!nat(p.catId,1)||p.edition!==1||
   !nat(p.paid,0,socialReward(p.channel,p.views,p.edition))||!socialRates[p.edition][p.channel].includes(p.paid)||
   !text(p.stamp,512)||!/^[\w|-]+$/.test(p.stamp)||stamps.has(p.stamp))return false;
  day=p.day;ms=p.at;stamps.add(p.stamp);
  if(p.status==='deleted'){
   if(!fields(p,receipt)||p.refs.length!==0)return false;
   continue;
  }
  if(!fields(p,published)||!['private','public'].includes(p.status)||!content(p,postRefs)||!socialReady(v,p)||
   p.stamp!==socialStamp(socialParts(v,p))||!text(p.signature,24)||!p.signature.trim()||
   !text(p.catName,16)||!p.catName.trim()||!['','house1','house2','bed'].includes(p.campaign)||!['','broken','window','away','wall','box','sleep','edge'].includes(p.outcome)||
   !text(p.pattern,100)||!text(p.gave,120)||!text(p.comment,100)||!nat(p.trend,0,5)||!nat(p.topic,0,5)||
   !nat(p.start)||!nat(p.revivals)||!nat(p.elapsed,0,Math.min(30*socialMs,a.utc-p.at))||
   !list(p.plan,5)||!p.plan.every((x,i)=>nat(x,i?p.plan[i-1]:1))||p.views<socialCurve(p.plan,p.elapsed)||
   !['repeat','new','story'].includes(p.mode))return false;
  if(p.status==='public'&&p.views>=10000)totals[p.channel]++;
 }
 if(photoKeys.size)return false;
 for(const [i,c] of a.channels.entries()){
  if(!fields(c,['followers','certified','nickname','awards',...(Object.hasOwn(c||{},'case')?['case']:[])])||!nat(c.followers)||!nat(c.nickname)||
   c.nickname&&socialPost(v,c.nickname)?.channel!==i||c.certified!==''&&!date(c.certified)||
   !c.certified&&c.followers>=10000&&totals[i]>=3||!list(c.awards)||c.awards.length>socialThresholds(i).length||
   c.followers>=socialThresholds(i)[c.awards.length])return false;
  if(Object.hasOwn(c,'case')){
   const r=c.case;
   if(!fields(r,['post','kind','stage','strikes','until'])||!nat(r.post,1)||!nat(r.until)||
      !nat(r.strikes,0,2)||!['bait','work','masked','ordinary'].includes(r.kind)||!['fire','time','ban','closed'].includes(r.stage))return false;
   const p=socialPost(v,r.post);
   if(!p||p.channel!==i||(r.stage==='fire'&&(p.status!=='public'||(r.kind==='ordinary'?hasRequest(p)||p.headline===3:r.kind==='masked'?!p.hidden||!hasRequest(p):p.headline!==3||r.kind!=='bait')))||
      (r.stage==='time'||r.stage==='ban'?(r.strikes!==(r.stage==='time'?1:2)||r.until!==p.day+(r.stage==='time'?3:7)&&r.kind==='work'):r.until!==0))return false;
  }
  for(const [k,g] of c.awards.entries()){
   if(!fields(g,['date','state','source','wear'])||!date(g.date)||!nat(g.source)||
    !['new','ok','bite','worn','fixed'].includes(g.wear)||g.wear!=='new'&&!['stored','display'].includes(g.state)||
    !(i===2&&k===0?['parcel','book']:['parcel','kept','stored','display']).includes(g.state))return false;
   if(g.source){
    const p=socialPost(v,g.source);
    if(!p||p.channel!==i||p.status==='deleted'||['parcel','kept'].includes(g.state))return false;
    p.refs.forEach(ref=>shieldRefs.add(ref));
   }
  }
 }
 for(const m of v.watch?.media??[]){
  for(const [role,set] of [['post',postRefs],['draft',draftRefs],['shield',shieldRefs]]){
   if(m.uses.includes(role)!==set.has('w'+m.id))return false;
  }
 }
 return socialDisplayed(v).length<=5;
}
