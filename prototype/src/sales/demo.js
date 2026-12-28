// Three tabletop demonstrations. t is the host's active clock (seconds, normal pace).
function makeDemo(remote){
 const names=['名刺カッター','ラミネーター','ホチキス'];
 const action=['名刺を切る','フィルムを通す','資料をとじる'];
 const lines=['点線に刃を合わせよう。','傾きがなくなるのを待とう。','左上の印に針を合わせよう。'];
 const done=['点線どおりに切れた！','まっすぐ通った！','印の上にとじられた！'];
 const miss=['切る位置がずれたね。','少し斜めに入ったね。','印から外れているね。'];
 const actions=names.map((_,i)=>({dir:drawRandom()<.5?-1:1,period:8.5-i*.45+drawRandom(),first:2.65+drawRandom()*1.12,limit:[.30,.265,.23][i]}));
 const choices=['見本を替えて、もう一度お見せします','いつもはうまくいくんです','このまま次の商品に進みます'];
 const replies=[0,1,2];for(let n=2;n>0;n--){let j=Math.floor(drawRandom()*(n+1));[replies[n],replies[j]]=[replies[j],replies[n]]}
 const impressions=[];
 let stage=0,shownAt=0,talk=false,picked=-1,completed=false;
 const position=t=>{
  const a=actions[stage];
  return a.dir*Math.sin((shownAt+a.first-t)*Math.PI*2/a.period)
 };
 const successes=()=>impressions.filter(i=>i.ok).length;
 const recovery=()=>completed&&talk&&picked===0;
 const status=()=>names.map((_,i)=>'<span class="dx-light '+(impressions[i]?(impressions[i].ok?'dx-good':'dx-miss'):'')+'">'+(impressions[i]?(impressions[i].ok?'○':'×'):i+1)+'</span>').join('');
 function view(t){
  const s=impressions[stage];
  if(talk){
   const buttons=replies.map(id=>'<button type="button" data-pick="'+id+'" aria-pressed="'+(picked===id)+'">'+choices[id]+'</button>').join('');
   return {speaker:remote?'画面の向こうのお客様':'お客様',say:'ちょっと失敗したように見えました。<br>大丈夫ですか？',html:'<div class="dx-retry"><div class="dx-top"><b>どう答える？</b><div>'+status()+'</div></div>'+buttons+'</div>',action:'この返事を伝える',ready:picked!==-1}
  }
  const next=stage<2?'次の実演へ':successes()===3?'実演を終える':'お客様に答える';
  const txt=s?(s.ok?done:miss)[stage]:lines[stage]+'<br>▼が緑の中に来たらタップ！';
  return {speaker:'上司',say:txt,html:'<div class="dx"><div class="dx-top"><b>'+names[stage]+'</b><div>'+status()+'</div></div>'+
   '<canvas class="dx-table" width="165" height="90" role="img" aria-label="'+names[stage]+'の実演"></canvas>'+
   '<div class="dx-meter"><div aria-hidden="true"><b style="width:'+(actions[stage].limit*100)+'%"></b><i></i></div><span></span></div></div>',
   action:s?next:action[stage],ready:true}
 }
 function commit(t){
  if(completed)return true;
  if(talk){if(picked!==-1)completed=true;return completed}
  const prev=impressions[stage];
  if(!prev){
   const x=position(t);
   impressions.push({x,t,ok:Math.abs(x)<=actions[stage].limit});return false
  }
  if(t-prev.t<.65)return false;
  if(stage<2){stage++;shownAt=t;return false}
  if(successes()===3)completed=true;else talk=true;
  return completed
 }
 function pick(id){if(talk&&!completed&&/^[012]$/.test(id))picked=Number(id)}
 function suggest(t){
  if(completed)return null;
  if(talk)return picked===0?'commit':'0';
  const prev=impressions[stage];
  if(prev)return t-prev.t>1.45?'commit':null;
  return Math.abs(position(t))<actions[stage].limit*.4?'commit':null
 }
 function result(){
  const n=successes(),saved=recovery();
  const score=(n>=2?1:0)+(n===3||saved?1:0);
  return {score,headline:n===3?'実演は大成功！':saved?'誠実な対応で挽回！':'次は落ち着いていこう',
   detail:'実演成功　'+n+' / 3'+(saved?'　フォロー成功':''),
   tip:n===3?'実演の前には、紙の厚さや<br>とじられる枚数も確認しよう。':'失敗したら、予備の見本を使って<br>もう一度ていねいに説明しよう。'}
 }
 function paint(panel,t){
  if(talk)return;
  const canvas=panel.querySelector('.dx-table');
  if(!canvas)return;
  const held=impressions[stage];
  const x=held?held.x:position(t),hit=Math.abs(x)<=actions[stage].limit;
  const mark=panel.querySelector('.dx-meter span');
  mark.style.transform='translateX('+Math.round((x+1)*150)+'px)';
  mark.classList.toggle('dx-match',hit);
  const g=canvas.getContext('2d'),ink='#262036',white='#fff9e7',yellow='#ffcb55',brick='#ba4846',red='#fa755b',sea='#137c73',mint='#77e2bd',sky='#4f89bf',edge='#655275';
  g.imageSmoothingEnabled=false;
  const r=(x,y,w,h,c=ink)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
  const box=(x,y,w,h,c,b=ink)=>{r(x,y,w,h,b);r(x+1,y+1,w-2,h-2,c)};
  const cut=(x,y,w,h,c,n=2)=>{r(x+n,y,w-2*n,h,c);for(let i=1;i<=n;i++)r(x+n-i,y+i,w-2*n+2*i,h-2*i,c)};
  const shine=(x,y,n)=>{r(x-n,y,2*n+1,1,white);r(x,y-n,1,2*n+1,white);r(x-1,y-1,3,3,'#ffdf73')};
  const progress=held?Math.min(1,Math.max(0,(t-held.t)/.57)):0;
  const press=Math.sin(progress*Math.PI);
  const guided=hit?x*Math.max(0,1-progress*4):x;
  // A cutting mat with centimetre lines on the desk.
  r(0,0,165,90,'#2a706e');
  for(let i=0;i<165;i+=10)r(i,0,1,90,'#397f78');
  for(let j=0;j<90;j+=10)r(0,j,165,1,'#397f78');
  for(let i=5;i<165;i+=5)r(i,88-i%10/5,1+i%10/5,3,'#98c7aa');
  // Company stationery with a flower logo.
  const card=(a,b)=>{
   box(a,b,69,40,white);r(a+1,b+1,67,5,'#ffd678');r(a+1,b+35,67,4,'#f9d099');
   for(const [dx,dy] of [[0,-5],[0,5],[5,0],[-5,0]])cut(a+14+dx-3,b+20+dy-3,7,7,brick,2);
   cut(a+11,b+17,7,7,yellow,2);r(a+27,b+13,30,3,ink);r(a+27,b+19,36,2,sky);
   r(a+27,b+25,20,1,edge);r(a+27,b+28,29,1,edge)
  };
  if(stage===0){
   cut(13,10,140,73,ink,4);cut(14,10,138,70,'#8aa4b9',3);
   cut(17,13,132,64,'#c0cdd1');r(18,18,130,2,'#7389a2');
   const blade=106+Math.round(guided*33),gap=Math.round(10*progress);
   const stock=()=>{box(37,28,106,40,'#ffeacf');card(37,28);r(109,29,28,38,'#fff8eb');
    for(let k=0;k<10;k++)r(106,28+4*k,1,2,brick)};
   g.save();g.beginPath();g.rect(0,0,blade,90);g.clip();stock();g.restore();
   g.save();g.beginPath();g.rect(blade+gap,0,165,90);g.clip();g.translate(gap,Math.round(3*progress));stock();g.restore();
   r(19,13,126,9,yellow);for(let i=21;i<144;i+=3)r(i,14,1,i%3===0&&i%12===0?6:3,ink);
   r(18,22,130,2,ink);r(18,73,130,2,ink);
   // The safety guard carries the wheel down the rail.
   box(blade-2,9,5,69,'#cedbe8');r(blade,24,1,48,'#f24b43');
   const y=6+Math.round(progress*51);
   cut(blade-9,y,19,20,ink,3);cut(blade-8,y+1,17,16,red,3);r(blade-4,y+3,9,2,'#ffc07a');
   for(let i=0;i<4;i++)r(blade-3+i,y+8+i,7-2*i,1,ink);
   for(const c of [24,31]){box(c,42,4,10,'#7b849d');r(c+1,43,2,3,white)}
  }else if(stage===1){
   const a=Math.round(guided*24)*Math.PI/180;
   const feed=Math.round(43*progress);
   // The leading edge of the film rotates around its midpoint.
   g.save();g.translate(82,34+feed);g.rotate(a);g.translate(0,Math.round(-75*progress));
   box(-37,0,75,46,'#9ed4de','#433e5d');card(-34,3);
   r(-36,1,69,1,'#e5ffff');r(34,8,2,34,'#e5ffff');
   g.restore();
   g.save();g.translate(0,feed);
   cut(17,7,131,33,ink,4);cut(18,7,129,31,'#4c7e9c',3);
   cut(18,6,129,26,ink,3);cut(19,7,127,24,'#87cfda',3);
   r(23,8,121,3,'#c3f4e9');r(36,22,93,7,ink);r(39,23,87,2,'#544861');
   box(24,13,12,6,ink);r(26,15,3,2,held&&!hit?red:mint);r(31,15,3,2,yellow);
   r(66,14,30,3,'#416188');r(70,18,22,1,'#416188');
   for(let i=0;i<5;i++)r(119+i*4,13,2,5,ink);
   r(42,33,2,6,yellow);r(120,33,2,6,yellow);
   g.restore();
   if(held&&hit&&progress>.65){shine(46,6,4);shine(118,37,3)}
  }else{
   box(41,10,89,72,'#d9ccd2');box(39,8,89,72,'#e3e6e8');box(37,6,89,72,white);
   r(69,18,42,3,edge);r(77,24,26,1,edge);
   for(let k=0;k<3;k++)r(49,31+4*k,63-k*5,2,'#adb4be');
   r(49,47,62,21,'#ffe2a9');r(52,65,55,1,edge);
   for(let k=0;k<6;k++){const h=[6,8,6,13,11,16][k];r(54+k*9,65-h,6,h,k===5?brick:sky)}
   const end=51+Math.round(guided*31);
   box(44,12,15,9,'#acebcf',sea);r(47,16,9,1,sea);
   if(progress>.26){box(end-5,15,11,3,'#c1ccdf');r(end-4,15,8,1,white)}
   // Pull the stapler back as soon as the spring releases.
   const y=14-Math.round(press*2)-Math.round(28*Math.max(0,progress-.36)/.64);
   cut(end-10,y-36,21,62,ink,3);cut(end-9,y-36,19,61,'#7c5866',3);
   box(end-7,y-8,15,17,'#b8ccd7');
   cut(end-11,y-37,23,55,ink,4);cut(end-10,y-36,21,52,brick,3);
   cut(end-9,y-36,19,48,red,2);
   r(end-8,y-15,3,21,'#ffbc80');r(end-5,y+7,11,2,brick);
   for(let i=0;i<4;i++)r(end-3+i,y+i,7-2*i,1,white)
  }
  if(held&&hit){shine(12,19,4);shine(151,67,4);shine(143,74,2)}
 }
 return {view,paint,commit,pick,result,suggest,betweenRounds:()=>stage===1&&!impressions[stage]}
}
