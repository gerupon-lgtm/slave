// The two prints use one template. Only three values differ per job.
const jobs=[
 {store:'小麦堂',title:'開店記念フェア',kind:'パン屋',noun:'チラシ',volume:'2,000枚',color:'#ac382d',dark:'#672b24',light:'#ffd57d',paper:'#fff8da',
  fields:['小麦堂','開店記念フェア','6月6日（土）','朝 8:00 開店','全品 20％引','本店・駅前店　２店舗で同時開催','麦の穂あり'],
  edits:{2:'6月9日（土）',4:'全品 50％引',6:'麦の穂なし'},
  hints:{2:'開催日の数字を、１文字ずつ見てみよう。',4:'何％引きか、数字の左側を確認しよう。',6:'パンの右上に注目。飾りも原稿と同じかな？'},
  tip:'数字と絵は、分けて見ると気づきやすい。',joke:'半額にしてたら、パン屋さんが赤字だよ。'},
 {store:'青空文具',title:'夏の文具市',kind:'文具店',noun:'折込チラシ',volume:'800枚',color:'#1f658a',dark:'#25355b',light:'#9eddd7',paper:'#fffae6',
  fields:['青空文具','夏の文具市','7月18日（土）','朝 9:30 開店','ノート ３冊組','先着 50名様に　鉛筆をプレゼント','鉛筆あり'],
  edits:{0:'青空分具',3:'朝 9:03 開店',5:'先着 500名様に　鉛筆をプレゼント'},
  hints:{0:'お店の名前の３文字目は同じかな？',3:'開店時刻の「分」を右から読んでみよう。',5:'プレゼントの人数は、何桁だろう？'},
  tip:'固有名詞は一字ずつ、数字は桁から確認。',joke:'鉛筆を追加で450本。危なかったね。'},
 {store:'港町珈琲',title:'自家焙煎の店',kind:'喫茶店',noun:'店頭ポスター',volume:'30枚',color:'#0c6963',dark:'#4f2a29',light:'#acdacc',paper:'#fff5dd',
  fields:['港町珈琲','自家焙煎の店','日曜 定休','朝 7:00 開店','おかわり 半額','駅の東口から　徒歩３分','ハートあり'],
  edits:{2:'月曜 定休',5:'駅の西口から　徒歩３分',6:'ハートなし'},
  hints:{2:'お休みの曜日を見比べよう。',5:'地図を思い浮かべて、駅の出口を確認。',6:'カップの中のミルク模様に注目。'},
  tip:'曜日や方角は、自然に読めても要チェック。',joke:'西口で待ってたら、コーヒーが冷めるね。'}
];
function artFor(k,err){
 const ca=document.createElement('canvas');ca.width=80;ca.height=58;
 const g=ca.getContext('2d'),D='#512535',W='#fff9dc',G='#e7862e',S='#ffd15b',T='#aa4624',B='#2b3451';
 function r(x,y,w,h,c=D){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function cut(x,y,w,h,n,c){
  r(x,y+n,w,h-2*n,c);
  for(let i=1;i<=n;i++){r(x+i,y+n-i,w-2*i,1,c);r(x+i,y+h-n+i-1,w-2*i,1,c)}
 }
 function block(x,y,w,h,n,c,line=D){cut(x,y,w,h,n,line);cut(x+1,y+1,w-2,h-2,n-1,c)}
 function oval(x,y,w,h,c){for(let i=-h;i<=h;i++){let d=Math.round(w*Math.sqrt(1-i*i/h/h));r(x-d,y+i,d*2+1,1,c)}}
 function star(x,y,c){r(x,y-3,1,7,c);r(x-3,y,7,1,c);r(x-1,y-1,3,3,c)}
 function sprig(x,y){
  for(let i=0;i<7;i++)r(x+i,y-i*2,2,4,'#9a5024');
  for(let i=0;i<3;i++){
   const u=x+2*i,v=y-i*4;
   block(u-3,v-5,5,6,1,'#fab537','#93431f');r(u-2,v-4,2,2,'#ffe870');
   block(u+3,v-4,6,4,1,'#f5a324','#93431f');r(u+5,v-3,2,1,'#ffe870')
  }
  block(x+5,y-17,5,6,2,'#ffbd3f','#9a4d27');r(x+7,y-16,2,2,W)
 }
 oval(40,30,32,25,jobs[k].light);oval(39,30,28,22,jobs[k].paper);
 if(k===0){
  oval(39,48,33,6,'#d29050');oval(39,45,34,7,D);oval(39,44,33,7,W);oval(39,44,29,5,'#77bfc2');oval(39,43,28,4,'#fff2cb');oval(40,42,24,4,'#be6b38');
  if(!err)sprig(63,20);
  const shape=(x,y,w,h,n)=>{
   cut(x,y,w,h,n,D);cut(x+2,y+2,w-4,h-4,n-1,T);cut(x+2,y+2,w-5,h-8,n-1,G);
   cut(x+3,y+2,w-7,Math.max(5,h-12),n-2,'#ffbb36');cut(x+4,y+3,w-9,4,1,'#ffe079');r(x+5,y+3,3,2,W);
   r(x+4,y+h-5,3,2,G);r(x+7,y+h-6,3,1,'#ef9020');
  };
  shape(8,30,15,16,4);shape(57,30,15,16,4);shape(14,21,19,22,5);shape(47,21,19,22,5);shape(20,15,18,24,4);shape(42,15,18,24,4);shape(29,10,22,28,5);
  r(35,21,4,2,'#ffd672');r(39,19,4,1,'#ffd672');r(39,26,5,1,T);r(43,25,3,1,T);
  star(10,13,T);star(19,7,'#ff9c39');r(5,20,2,2,T);r(56,6,2,2,T);r(51,44,4,2,G);r(46,46,2,1,T);
 }else if(k===1){
  oval(39,49,30,5,'#71999e');
  block(18,10,37,40,2,'#406d97',B);block(20,8,36,40,2,'#37acac',B);r(25,9,2,38,'#217982');
  block(28,14,24,12,2,W,B);r(33,18,13,2,'#324660');r(36,22,7,1,'#98795c');
  for(let y=11;y<46;y+=5){r(17,y,7,3,B);r(18,y+1,5,1,W)}
  if(!err){
  for(let j=0;j<30;j++){let x=64-Math.floor(j/2);r(x,13+j,9,1,B);if(j)r(x+1,13+j,7,1,'#ffb63a');r(x+2,13+j,2,1,'#fff2af')}
  for(let j=0;j<7;j++){r(50,43+j,8-j,1,B);if(j<5)r(51,43+j,6-j,1,'#ecb98c')}
  block(64,8,10,8,2,'#f68068',B);r(64,14,8,3,B);r(64,15,7,1,W);
  }
  star(11,25,'#db5b43');star(42,35,'#ffdb59');star(62,44,'#e25b47')
 }else{
  oval(40,47,32,6,'#bf8765');oval(40,46,33,6,D);oval(40,45,32,6,'#fffaf1');oval(40,45,28,4,'#4eaca1');
  oval(61,30,11,9,D);oval(61,30,9,7,W);oval(61,30,6,5,D);oval(61,30,4,3,'#f8dcaa');
  block(16,18,45,29,9,'#fff5dd');r(27,42,23,2,'#8ecdbd');r(21,29,2,6,'#82c6bc');
  oval(38,21,22,10,D);oval(38,21,21,9,'#f9fff2');oval(38,21,18,7,'#803f2f');oval(38,22,15,5,'#be7541');
  if(!err){for(let j=0;j<5;j++)r(31+j,20+j,15-2*j,1,W);r(31,19,6,1,W);r(40,19,6,1,W);r(36,25,5,1,W);r(38,26,1,1,W)}
  for(let i=0;i<3;i++){const a=28+10*i;r(a,3,2,4,'#b57643');r(a+2,6,2,4,'#b57643')}
  star(68,13,T);star(10,27,G)
 }
 return ca.toDataURL()
}
const pix=jobs.map((_,n)=>[artFor(n,false),artFor(n,true)]);
function iconFor(type){
 return '<svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">'+(type===2?'<rect x="2" y="4" width="16" height="14" rx="2"/><path d="M2 9h16M6 1v6M14 1v6M6 13h3m2 0h3"/>':'<circle cx="10" cy="10" r="8"/><path d="M10 5v6l4 2"/>')+'</svg>';
}
function flyerMarkup(copy){
 const j=jobs[job],actual=copy==='proof';
 const body=j.fields.map((value,i)=>{
  const changed=actual && Object.hasOwn(j.edits,i);
  const text=changed?j.edits[i]:value;
  const inner=i===6?'<img class="loaf" draggable="false" src="'+pix[job][+changed]+'" alt="'+text+'">':
    (i===2||i===3?iconFor(i):'')+'<span>'+text+'</span>';
  return '<div class="field f'+i+'" data-item="'+i+'">'+inner+'</div>'
 }).join('');
 const editable=actual&&mode==='check';
 return '<div class="poster job'+job+'" data-copy="'+copy+'" style="--dark:'+j.dark+';--color:'+j.color+';--cream:'+j.paper+';--honey:'+j.light+'"'+
  (editable?' tabindex="0" role="group" aria-label="校正刷り。違いをタップ。キーボードは矢印で移動、空白キーで赤丸を付け外し。"':'')+'>'+
  '<div class="awning"></div>'+body+'<div class="ink" aria-hidden="true"></div></div>';
}
