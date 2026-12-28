const chooseOne=xs=>xs[Math.floor(drawRandom()*xs.length)];
function makeOrder(){
 const unit=chooseOne([['ノート','冊'],['ファイル','冊'],['封筒','枚'],['ボールペン','本'],['名札','個']]);
 const packs=chooseOne([[2,5,9],[3,6,10],[4,7,12],[3,5,8],[5,8,12]]);
 const options=[];
 for(let i=0;i<3;i++)for(let j=i;j<3;j++)for(let k=j;k<3;k++){
  if(k!==i)options.push([i,j,k])
 }
 const sum=list=>list.reduce((a,i)=>a+packs[i],0);
 const solution=chooseOne(options.filter(x=>sum(x)!==makeOrder.last));
 const target=makeOrder.last=sum(solution), chosen=[];
 const part=i=>packs[i]+unit[1];
 function view(){
  const remaining=target-sum(chosen);
  const slots=[0,1,2].map(n=>'<div class="parcel '+(chosen[n]!=null?'filled':'')+'">'+
    (chosen[n]!=null?icon('order')+'<b>'+part(chosen[n])+'</b>':'<span>'+(n+1)+'</span>')+'</div>').join('');
  return {speaker:'上司',say:unit[0]+target+unit[1]+'、３箱に分けてね。',action:'この３箱を発注',ready:chosen.length===3,
   html:'<div class="order"><div class="order-head"><b>'+unit[0]+'　'+sum(chosen)+' / '+target+unit[1]+'</b><span>'+(remaining===0?'ぴったり':remaining>0?'あと '+remaining+unit[1]:-remaining+unit[1]+' 多い')+'</span></div>'+
   '<div class="boxgrid">'+slots+'</div><div class="order-tools"><span>箱を選ぶ</span><button data-pick="undo" '+(chosen.length?'':'disabled')+'>１つ戻す</button></div><div class="boxgrid">'+packs.map((v,i)=>'<button data-pick="'+i+'" '+(chosen.length===3?'disabled':'')+'>'+part(i)+'入り</button>').join('')+'</div></div>'}
 }
 return {request:unit[0]+target+unit[1]+'の注文だよ。<br>３箱に分けて仕入れてね。',view,pick(id){if(id==='undo')chosen.pop();else if(chosen.length<3&&/^[012]$/.test(id))chosen.push(+id)},commit:()=>chosen.length===3,
  result(){
   const n=sum(chosen),delta=n-target,done=chosen.length===3,ok=!delta&&done;
   return {score:ok?2:done&&Math.abs(delta)<=2?1:0,headline:ok?'注文どおり'+target+unit[1]+'！':!done?'上司が発注を代行':delta>0?'在庫が余りそう':'もう少し必要だね',
    detail:'注文 '+target+unit[1]+'　選んだ数 '+n+unit[1],tip:'３箱の組み合わせは、'+solution.map(i=>packs[i]).join('＋')+'＝'+target+unit[1]+'だね。'}
  }}
}
function makeMemo(){
 const groups=[['小麦堂','青空文具','港町珈琲'],['名刺','チラシ','招待状'],['100枚','200枚','500枚']];
 const labels=['お店','品物','枚数'];
 let answer;
 do{answer=[0,1,2].map(()=>Math.floor(drawRandom()*3))}while(answer.join('')===makeMemo.last);
 makeMemo.last=answer.join('');
 const selected=[-1,-1,-1],values=answer.map((v,i)=>groups[i][v]);
 let write=false;
 return {
  view(){
   const who=write?'下僕':'お客様（電話）';
   const note=write?'さっきの注文をメモしよう。<br>３つの欄を１つずつ選んでね。':values[0]+'です。'+values[1]+'を<br>'+values[2]+'、お願いします。';
   const rows=labels.map((name,i)=>'<div class="memoRow"><div class="memoLabel"><b>'+name+'</b><span>'+(write&&selected[i]!==-1?'✓':'')+'</span></div>'+
     (write?'<div class="memoChoice">'+groups[i].map((s,j)=>'<button data-pick="'+'abc'[i]+j+'" aria-pressed="'+(selected[i]===j)+'">'+s+'</button>').join('')+'</div>':'<div class="memoValue">'+values[i]+'</div>')+'</div>').join('');
   return {speaker:who,say:note,action:write?'上司にメモを渡す':'メモを書く',ready:!write||!selected.includes(-1),
    html:'<div class="memo"><div class="memoTitle">'+icon('memo')+(write?'受注メモ':'覚えたら「メモを書く」')+'</div>'+rows+'</div>'}
  },
  pick(id){if(write&&/^[abc][0-2]$/.test(id))selected['abc'.indexOf(id[0])]=+id[1]},
  commit(){if(!write){write=true;return false}return !selected.includes(-1)},
  result(){
   const hits=selected.filter((v,i)=>v===answer[i]).length;
   const missing=labels.filter((_,i)=>selected[i]!==answer[i]);
   return {score:Math.max(0,hits-1),headline:hits===3?'正しく伝わった！':'注文と違う点があるね',detail:'正解 '+hits+' / 3　'+values.join('・'),tip:hits===3?'最後に注文を復唱すると、<br>聞き違いに気づけるよ。':missing.join('と')+'が違ったね。<br>迷ったら相手に確認しよう。'}
  }}
}
