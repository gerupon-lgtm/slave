// One column is 30 minutes. All three attendees must be free across the full meeting.
function makeMeet(){
 const pickOne=a=>a[Math.floor(drawRandom()*a.length)];
 const clock=t=>Math.floor(t/60)+(t%60?':30':':00');
 const names=['上司','下僕','後輩'];
 const days=['明日','あさって'];
 const cols=[0,1,2,3,4,5];
 const makeDay=(r,start)=>{
  const answer=pickOne(cols.filter(c=>c+r<6&&c!==makeMeet.last?.[r]));
  // For the hour, leave one extra opening that cannot fit a full meeting.
  const decoy=r?pickOne(cols.filter(c=>c<answer-1||c>answer+2)):-1;
  const busy=cols.map(c=>c===decoy||c>=answer&&c<=answer+r?0:pickOne([1,2,4,3,5,6]));
  if(taskLevel===2){
   // A second isolated free column makes a pair of consecutive free slots valuable.
   const spare=cols.filter(c=>busy[c]&&Math.abs(c-decoy)>1&&(c<answer-1||c>answer+2));
   if(spare.length)busy[pickOne(spare)]=0;
  }
  return {answer,busy,start,r};
 };
 const daysData=[makeDay(taskLevel?1:0,540),makeDay(1,pickOne([780,840,900]))];
 makeMeet.last=daysData.map(d=>d.answer);
 let round=0,choice=-1;
 const submitted=[];
 const face=n=>'<svg aria-hidden="true" width="22" height="22" viewBox="0 0 16 16" shape-rendering="crispEdges">'+
 '<path fill="#342643" d="M5 0h6v1h2v1h1v2h1v7h-1v2h-2v1h-1v1H5v-1H4v-1H2v-2H1V4h1V2h1V1h2z"/>'+
 '<path fill="'+['#3a3656','#993c31','#75432b'][n]+'" d="M5 1h6v1h2v2h1v4H2V4h1V2h2z"/>'+
 '<path fill="#ffca91" d="M5 5h6v1h1v2h2v2h-1v1h-1v1h-2v1H6v-1H4v-1H3v-1H2V8h2V6h1z"/>'+
 '<path fill="#31273f" d="M5 7h1v2H5zm5 0h1v2h-1z"/><path fill="#b44949" d="M7 10h2v1H7z"/>'+
 ['<path fill="none" stroke="#25213f" d="M3.5 6.5h4v3h-4zm5 0h4v3h-4z"/>','<path fill="#5ed4da" d="M10 3h3v2h-3z"/>','<path fill="#613723" d="M4 4h5v1H8v1H6v1H4z"/><path fill="#ffad33" d="M2 5h3v1H2z"/>'][n]+'</svg>';
 function view(){
  const {start,busy,r}=daysData[round];
  const selected=choice===-1?'開始時刻を選ぼう':clock(start+30*choice)+' ～ '+clock(start+30*(choice+r+1));
  const people=names.map((v,n)=>'<span>'+face(n)+v+'</span>').join('');
  const times=cols.map(i=>{
   const time=clock(start+i*30),blocked=i+r>=6;
   const free=names.filter((_,n)=>!(busy[i]&(1<<n)));
   const label=time+'、空き '+free.join('、')+(blocked?'。１時間の枠なし':'');
   const rows=names.map((_,n)=>'<span class="'+(busy[i]&(1<<n)?'mt-busy':'mt-open')+'">'+(busy[i]&(1<<n)?'×':'○')+'</span>').join('');
   const inside=choice!==-1&&i>=choice&&i<=choice+r;
   return '<button type="button" class="mt-col'+(inside?' mt-on':'')+'" data-pick="'+i+'" aria-label="'+label+'" aria-pressed="'+(choice===i)+'" '+(blocked?'disabled':'')+'>'+rows+'<b>'+time+'</b></button>';
  }).join('');
  const html='<div class="mt-calendar"><div class="mt-top"><b>'+days[round]+'　'+(r?'１時間':'30分')+'</b><span>○ 空き　× 予定</span><small>'+(round+1)+' / 2</small></div>'+
   '<div class="mt-grid"><div class="mt-labels">'+people+'<b>開始</b></div>'+times+'</div>'+
   '<div class="mt-selection"><span>１列30分</span><b>'+selected+'</b></div></div>';
  const say=opts.manager?
    (r?'１時間の会議です。<br>３人とも○が２列続くのは？':'３人とも○の列をタップして、<br>開始時刻を選んでください。'):
    (r?'１時間の打ち合わせだよ。<br>３人とも○が２列続くのは？':'３人とも○の列をタップして、<br>打ち合わせの開始時刻を選ぼう。');
  return {speaker:opts.manager?'後輩':'上司',say,html,action:round?'２件の予定を送る':'次の予定へ',ready:choice!==-1&&submitted.length<2};
 }
 return {view,
  pick(id){if(submitted.length<2&&/^[0-5]$/.test(id)&&Number(id)+daysData[round].r<6)choice=Number(id)},
  solution(){return [String(daysData[round].answer)]},
  commit(){
   if(choice===-1||submitted.length===2)return false;
   submitted.push(choice);choice=-1;
   if(round===0){round=1;return false}
   return true
  },
  result(){
   const score=submitted.filter((v,i)=>v===daysData[i].answer).length;
   const best=daysData.map(({start,answer,r},i)=>{
    const from=start+answer*30;
    return days[i]+'　'+clock(from)+' 〜 '+clock(from+(r+1)*30)
   }).join('<br>');
   return {score,headline:score===2?'２件とも予約完了！':score?'１件は再調整':'時間を見直そう',detail:best,
    tip:score===2?'全員そろうね。招待には、<br>開始と終了の両方を書いておこう。':'全員の予定が合うのはこの時間だよ。<br>１時間なら○が２列続くか確認しよう。'}
  }}
}
