// The spoken cue and the response window use a single clock, including after a speed change.
const makePitch=(()=>{
 // Each line of speech takes the same two rows. No colour, line break or
 // punctuation change gives away when the word we want has been spoken.
 const points=opts.manager?[
  ['静音','購入の決め手は<br>この静音設計でした。','静音性が好評','quiet'],
  ['小型','新規の受注は<br>主に小型機です。','小型機が好調','size'],
  ['一括','新しいお客様の<br>一括購入が増えました。','まとめ買い増','stack'],
  ['逆回転','返品が減ったのは<br>逆回転機能のおかげです。','返品が減少','reverse'],
  ['細断','次の展示会では<br>紙の細断を実演します。','展示会の予定','strip'],
  ['窓','手前の窓を<br>もっと大きくします。','改良の提案','bin'],
  ['車輪','修理で多いのは<br>車輪の交換です。','修理の内訳','wheel'],
  ['節電','節電機能は<br>法人のお客様に好評です。','法人の反響','power']
 ]:[
  ['静か','会議中でも<br>静かに細断できます。','静音設計','quiet'],
  ['小さい','こんなに小さいので<br>机の下にも置けます。','省スペース','size'],
  ['まとめて','紙を８枚まで<br>まとめて入れられます。','一度に８枚','stack'],
  ['自動','紙が詰まると<br>刃が自動で逆回転します。','紙詰まり対策','reverse'],
  ['細かく','大切な書類も<br>こんなに細かく刻めます。','細断見本','strip'],
  ['窓','手前の窓から<br>ごみの量が見えます。','中身が見える','bin'],
  ['車輪','移動しやすいように<br>底に車輪を付けました。','移動も簡単','wheel'],
  ['節電','使わないときは<br>節電モードに入ります。','省エネ設計','power']
 ];
 // Neither phrase contains the actual cue, even for a one-character word.
 const lead={
  quiet:['運転中の音も<br>気になりますね。','会議室では<br>静けさが大切です。'],
  size:['置き場所に困るとの<br>声をいただきました。','机の上には<br>小物がいっぱいです。'],
  stack:['書類がたまると<br>大変ですよね。','厚い束なら<br>小分けにしてください。'],
  reverse:['次は紙詰まりへの<br>対策です。','詰まった紙を<br>手動で抜くのは危険です。'],
  strip:['書類の処分についても<br>お話しします。','顧客名簿の処分には<br>細心の注意が必要です。'],
  bin:['ごみ箱の中も<br>気になりますよね。','確認のたびに<br>ふたを開けるのは面倒です。'],
  wheel:['移動についても<br>考えました。','別の部屋に運ぶ際も<br>台車はいりません。'],
  power:['続いて電気代の<br>お話です。','電気代を抑えるには<br>毎日の節約が大切です。']
 };
 const random=a=>a[Math.floor(drawRandom()*a.length)];
 let previous='';
 function audience(mood,remote){
  const face=(x,i)=>{
   const hair=['#8d4330','#302539','#664035'][i],shirt=['#288779','#475e98','#c1524c'][i];
   const mark=mood==='yes'?'M4 10h1V9h2v1h1v1H4zm7 0h1V9h2v1h1v1h-4zm-4 3h5v1h-1v1H8v-1H7z':
    mood==='late'?'M4 11h4v1H4zm7 0h4v1h-4zm-3 2h3v3H8z':'M5 9h2v3H5zm7 0h2v3h-2zm-4 4h3v1H8z';
   return '<g transform="translate('+x+' 1)">'+
   (remote?'<path fill="#243353" d="M-4 -1h27v24H-4z"/><path fill="#89c6cd" d="M-3 0h25v21H-3z"/>':'')+
   '<path fill="#33283f" d="M1 23v-4h2v-2h3v-1H4v-2H2v-2H1V5h2V3h2V2h9v1h2v2h2v7h-1v2h-2v2h-2v1h3v2h2v4z"/>'+
   '<path fill="'+hair+'" d="M2 10V5h2V4h2V3h8v1h1v2h2v4z"/><path fill="#ffc18e" d="M3 9h3V7h3v1h4V7h1v2h2v4h-2v2h-2v2H7v-2H5v-2H3z"/>'+
   '<path fill="#312343" d="'+mark+'"/><path fill="'+shirt+'" d="M2 23v-3h2v-2h11v2h2v3z"/><path fill="#fff7d7" d="M7 18h5v1h-1v1H8v-1H7z"/>'+
   (mood==='yes'?'<path fill="#e87469" d="M3 12h3v1H3zm10 0h3v1h-3z"/>':'')+'</g>'
  };
  return '<svg aria-hidden="true" width="144" height="48" viewBox="0 0 81 24" shape-rendering="crispEdges">'+[0,1,2].map(i=>face(i*27+4,i)).join('')+'</svg>'
 }
 function picture(mode){
  const palette={k:'#282143',p:'#fff9da',l:'#c5e9ec',b:'#447899',t:'#23827a',a:'#7bdbba',w:'#ffe17f',r:'#ec7450',h:'#bbd8ee'};
  const rect=(x,y,w,h,c='k')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+palette[c]+'"/>';
  const box=(x,y,w,h,c)=>rect(x,y,w,h)+rect(x+1,y+1,w-2,h-2,c);
  let art=rect(11,32,37,2,'h')+box(14,11,30,20,'b')+rect(15,12,27,16,'t')+box(12,9,34,7,'a')+box(16,11,22,3,'b')+rect(40,11,3,2,'r')+
   box(19,17,16,10,'l')+rect(22,20,8,1,'p')+rect(21,22,11,2,'p')+rect(22,24,6,2,'p')+rect(17,30,4,2)+rect(37,30,4,2);
  for(let i=mode==='stack'?2:0;i>=0;i--){
   const x=19+i*2;art+=box(x,1+i,15,12-i,'p')+rect(x+2,4+i,10,1,'b')+rect(x+2,6+i,7,1,'b')
  }
  if(mode==='quiet')art+=rect(49,12,2,6,'t')+rect(53,10,2,10,'t')+rect(47,20,10,2,'r');
  if(mode==='size')art+=rect(8,10,1,21,'r')+rect(6,10,6,1,'r')+rect(6,30,6,1,'r')+rect(5,18,7,6,'w');
  if(mode==='strip')for(let i=0;i<6;i++)art+=rect(19+i*3,17,2,5+i%3*2,'p');
  if(mode==='bin')art+=box(20,18,14,9,'w')+rect(22,22,8,2,'r');
  if(mode==='wheel')for(let i of [16,36])art+=box(i,29,6,5,'w');
  if(mode==='reverse'||mode==='power')art+='<path fill="#ed903d" d="'+(mode==='power'?'M52 6l-7 11h5l-2 8 9-12h-6z':'M43 3h10v10h-4V7h-6v3l-5-5 5-5z')+'"/>';
  return '<svg width="118" height="72" aria-hidden="true" viewBox="0 0 58 35" shape-rendering="crispEdges">'+art+'</svg>'
 }
 return function makePitch(remote){
  let deck;
  do{const pool=points.slice();deck=[];while(deck.length<4)deck.push(pool.splice(Math.floor(drawRandom()*pool.length),1)[0]);if(previous===deck[0][0])deck.reverse()}while(previous===deck[0][0]);
  previous=deck[0][0];
  let start=0;
  const beats=deck.map(card=>{
   const at=start+random([2.55,2.95,3.45,3.8]),until=at+1.64,end=until+1.55;
   const b={at,until,start,end,card,answer:null};start=end;return b
  });
  // Draw these after the beats so replays keep the same words and timing.
  const slots=[0,1,2,3];
  for(let i=0;i<(taskLevel?3:2);i++){
   const b=beats[slots.splice(Math.floor(drawRandom()*slots.length),1)[0]];
   b.change=b.at-Math.min((b.at-b.start)/2,random([1.25,1.5,1.7]));
  }
  function speech(b,t){
   if(t>=b.at)return b.card[1];
   const decoy=b.change!=null?t>=b.change:taskLevel===2;
   return lead[b.card[3]][Number(decoy)];
  }
  const current=t=>beats.findIndex(b=>t<b.end);
  const state=t=>{
   let idx=current(t);
   if(idx<0)idx=3;
   const b=beats[idx],passed=t>=b.until;
   return {idx,b,stage:b.answer||(passed?'late':t>=b.at?'go':'listen')}
  };
  const count=()=>beats.filter(b=>b.answer==='yes').length;
  const label={listen:'説明中',go:'説明中',yes:'いいタイミング！',early:'少し早かった',late:'少し遅かった'};
  function project(idx){
   const item=idx>=0?deck[idx]:null;
   return '<div>'+picture(item?.[3]||'default')+'</div><div><small>新型シュレッダー</small><b>'+(item?item[2]:opts.manager?'営業所の報告':'製品のご紹介')+'</b></div>'
  }
  const slides=[-1,0,1,2,3].map(project);
  const crowd=Object.fromEntries(Object.keys(label).map(m=>[m,audience(m,remote)]));
  function view(t){
   const {b,stage}=state(t);
   return {speaker:'下僕',say:'合図の言葉でスライドを送ろう。',ready:stage==='go'||stage==='listen',action:'スライドを送る',
     html:'<div class="pt"><div class="pt-bar"><b>'+(opts.manager?'本社への報告':remote?'オンライン提案':'お客様へのご提案')+'</b><span></span></div><div class="pt-slide"></div><div class="pt-crowd"></div><div class="pt-cue"></div></div>'}
  }
  function paint(panel,t){
   const {idx,b,stage}=state(t),p=panel.querySelector('.pt');if(!p)return;
   const line=speech(b,b.earlyAt??t);
   const key=idx+stage+line;
   if(p.dataset.frame===key)return;
   p.dataset.frame=key;
   p.querySelector('.pt-bar span').textContent=(idx+1)+' / 4';
   const success=stage==='yes',cue=stage==='go',waiting=stage==='listen',finished=!waiting&&!cue;
   const showing=finished?idx:idx-1;
   p.querySelector('.pt-slide').innerHTML=slides[showing+1];
   p.querySelector('.pt-crowd').innerHTML=crowd[stage]+'<b>'+label[stage]+'</b>';
   const c=p.querySelector('.pt-cue');
   c.className='pt-cue '+stage;
   c.innerHTML=finished?(success?'✓　説明とぴったり！':stage==='late'?'言葉が出たらすぐ送ろう':'合図の言葉まで待とう'):'合図　「'+b.card[0]+'」';
   const s=document.querySelector('#say div');
   if(s)s.innerHTML=line;
   const action=document.querySelector('[data-action="commit"]');if(action)action.disabled=finished;
  }
  function commit(t){
   const {b,stage}=state(t);
   if(stage==='listen'){b.answer='early';b.earlyAt=t}
   if(stage==='go')b.answer='yes';
   return false
  }
  function result(){
   const n=count(),early=beats.filter(b=>b.answer==='early').length;
   return {score:n===4?2:n>=2?1:0,headline:n===4?opts.manager?'本社も納得！':'商談の予約が入った！':n>=2?'興味を持ってくれた！':'タイミングがずれたね',
    detail:'ぴったり '+n+' / 4 回<br>早すぎ '+early+'回　遅れ '+(4-n-early)+'回',
    tip:n===4&&opts.manager?'報告と図がぴったりで、<br>営業所の様子がよく分かったよ。':n===4?'話す内容と絵がそろっていて、<br>お客様も身を乗り出していたね。':'言葉とスライドのタイミングを<br>そろえると、話が伝わりやすいよ。'}
  }
  return {duration:start,view,paint,result,commit,
    betweenSlides:t=>current(t)>0&&state(t).stage==='listen',
    ended:t=>t>=start,suggest(t){const {stage,b}=state(t);return stage==='go'&&t>=b.at+.32?'commit':null}}
 }
})();
