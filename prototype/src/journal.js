// A read-only index over the existing save. Unknown observations must remain
// readable, including older wording and records imported without a date.
const topics={
 kitchen:'台所・お風呂',
 food:'ごはん・水',touch:'ふれあい',play:'遊び',rest:'ひざ・休憩',care:'トイレ・掃除',
 room:'部屋・箱',window:'窓辺',gesture:'しぐさ',dojo:'道場',other:'その他'
};
const topicByText=new Map();
for(const [key,lines] of Object.entries({...diaryLines,kitchen:kitchenLines})){
 for(const text of Object.values(lines))topicByText.set(text,key);
}
for(const [id,story] of Object.entries(roomStories))topicByText.set(story[5],['night-glass','rain-drop','window-cat','sun-patch','veranda'].includes(id)?'window':'room');
for(const line of [...Object.values(moveLines),...homeIds.map(arrivalLine)])topicByText.set(line,'room');
for(const id of Object.keys(carrierTools))for(const won of [true,false])topicByText.set(invitationLine(id,won),'room');
function topicFor(text){
 if(text.endsWith(diaryLines.dojo.win)||text.endsWith(diaryLines.dojo.bored))return 'dojo';
 return topicByText.get(text)||'other';
}
function indexJournal(v){
 const days=new Map([[v.day,[]]]),kinds=new Map();
 if(v.day>1)days.set(v.day-1,[]);
 for(const raw of v.log){
  const m=/^([1-9]\d*)日目　/.exec(raw);
  const day=m&&Number(m[1])<=v.day?Number(m[1]):0;
  const text=day?raw.slice(m[0].length):raw;
  if(!days.has(day))days.set(day,[]);
  days.get(day).push({day,text,kind:topicFor(text)});
 }
 // Keep the original order within each day, even for a collection imported
 // out of order. A type view reads from the newest day back.
 const ordered=[...days.keys()].sort((a,b)=>b-a);
 for(const day of ordered)for(const item of days.get(day)){
  if(!kinds.has(item.kind))kinds.set(item.kind,[]);
  kinds.get(item.kind).push(item);
 }
 return {days,kinds,ordered,used:Object.keys(topics).filter(k=>kinds.has(k))};
}
function dayLabel(day){
 return day?day+'日目'+(day===s.day?'　今日':day===s.day-1?'　昨日':''):'日付不明';
}
function journalGroups(index,byKind,filter){
 const keys=byKind?index.used:index.ordered;
 const groups=[];
 for(const key of keys){
  let rows=(byKind?index.kinds:index.days).get(key);
  if(filter)rows=rows.filter(item=>byKind?String(item.day)===filter:item.kind===filter);
  if(filter&&!rows.length)continue;
  groups.push({label:byKind?topics[key]:dayLabel(key),rows});
 }
 return groups;
}
const journalBatch=16;
let journalView=null;
// Keep short phrases together. A longer phrase still wraps within the
// available width, without inserting line breaks into the saved text.
function journalSentence(text){
 return text.split(/(?<=[、。])(?=.)/u).map(part=>'<span class="phrase">'+esc(part)+'</span>').join('');
}
function journalRows(i,start=0){
 const {byKind,groups}=journalView,rows=groups[i].rows;
 let stop=Math.min(start+journalBatch,rows.length);
 // Keep a day's observations together across batches when they fit.
 if(byKind&&stop<rows.length&&rows[stop].day!==rows[start].day){
  while(rows[stop-1].day===rows[stop].day)stop--;
 }
 let html='';
 for(let n=start;n<stop;n++){
  const {day,kind,text}=rows[n];
  if(byKind&&(n===0||rows[n-1].day!==day))html+='<h3>'+dayLabel(day)+'</h3>';
  html+='<p>'+(byKind?'':'<small>'+topics[kind]+'</small>')+'<span>'+journalSentence(text)+'</span></p>';
 }
 if(stop<rows.length)html+=btn('journal-more-'+i+'-'+stop,'続きを読む（残り'+(rows.length-stop)+'件）','journalMore');
 return html;
}
function journalList(start=0){
 const {byKind,groups}=journalView;
 if(!groups.length||!journalView.index.used.length)return '<p class="blankPage">まだ、まっさら。</p>';
 const stop=Math.min(start+journalBatch,groups.length);
 const first=byKind&&groups.length>1?-1:groups.findIndex(group=>group.rows.length);
 let html='';
 for(let i=start;i<stop;i++){
  const {label,rows}=groups[i];
  const counter='<small>'+rows.length+'件</small>';
  if(!rows.length){
   html+='<div class="blankDay">'+label+counter+'</div>';
   continue;
  }
  html+='<details'+(i===first?' open':'')+'><summary>'+label+counter+'</summary>'+
   '<div class="journalRows">'+journalRows(i)+'</div></details>';
 }
 if(stop<groups.length)html+=btn('journal-days-'+stop,'もっと前の日を見る（残り'+(groups.length-stop)+'日）','journalMore');
 return html;
}
function carrierNotes(v){
 const rows=Object.entries(v.carrierRecords||{}).map(([id,result])=>
  '<div class="carrierRecord"><b>'+carrierTools[id]+'</b><span>'+result.tries+'回中 '+result.entered+'回 入った</span></div>');
 return rows.length?'<details><summary>キャリーに入ったときの記録</summary>'+rows.join('')+'</details>':'';
}
function book(byKind=false,filter=''){
 const index=menu==='book'&&journalView?journalView.index:indexJournal(s);
 const groups=journalGroups(index,byKind,filter);
 journalView={index,groups,byKind};
 const mode=(id,title,on)=>'<button data-act="'+id+'" aria-pressed="'+on+'">'+title+'</button>';
 const choices=byKind?index.ordered.filter(d=>index.days.get(d).length):index.used;
 const options=choices.map(k=>'<option value="'+k+'"'+(String(k)===filter?' selected':'')+'>'+
  (byKind?dayLabel(k):topics[k])+'</option>').join('');
 const filterLabel=byKind?'日':'種類';
 const tools='<div class="journalTools">'+mode('journal-daily','日別',!byKind)+mode('journal-topics','種類別',byKind)+
  '<select aria-label="'+filterLabel+'で絞り込む" id="journalFilter"'+(choices.length?'':' disabled')+'>'+
  '<option value="">すべての'+filterLabel+'</option>'+options+'</select></div>';
 const total=groups.reduce((n,g)=>n+g.rows.length,0);
 const html='<section class="notebook"><div class="bookTitle">'+heading(esc(s.name)+'の手帳')+
  btn('back','閉じる')+'</div>'+tools+
  '<div class="bookCount" role="status">日記　'+(filter?'該当 ':'全 ')+total+' 件</div>'+
  '<div id="journalList" tabindex="0" aria-label="日記の記録">'+(!filter?carrierNotes(s):'')+journalList()+
  (s.day>=2?btn('replay','記録を残して、最初から試す','link'):'')+'</div>'+
  row(btn('album','あるある図鑑','mint'),btn('card','スタンプカード'))+'</section>';
 const restore=menu==='book'?(byKind?'journal-topics':'journal-daily'):'';
 display('book',html);
 $('journalFilter').onchange=e=>{book(byKind,e.target.value);$('journalFilter').focus?.({preventScroll:true})};
 if(restore)popup.querySelector?.('[data-act="'+restore+'"]')?.focus({preventScroll:true});
}
function journalAction(id){
 if(menu!=='book'||!journalView)return;
 if(id==='journal-daily'||id==='journal-topics'){
  const byKind=id==='journal-topics';
  if(byKind!==journalView.byKind)book(byKind);
  return;
 }
 const b=popup.querySelector?.('[data-act="'+id+'"]');
 if(!b)return;
 const [,type,i,start]=id.split('-');
 const html=type==='days'?journalList(+i):journalRows(+i,+start);
 b.insertAdjacentHTML('afterend',html);
 const next=b.nextElementSibling;
 b.remove();
 const summary=next.querySelector('summary');
 if(!summary)next.tabIndex=-1;
 (summary||next).focus({preventScroll:true});
}
