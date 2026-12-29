const chooseOne=xs=>xs[Math.floor(drawRandom()*xs.length)];
function makeOrder(){
 const unit=chooseOne([['ノート','冊'],['ファイル','冊'],['封筒','枚'],['ボールペン','本'],['名札','個']]);
 const packs=chooseOne(taskLevel===2?[[3,5,8,14],[4,7,11,15],[5,8,13,19],[7,9,12,18]]:[[2,5,9],[3,6,10],[4,7,12],[3,5,8],[5,8,12]]);
 const options=[];
 for(let i=0;i<packs.length;i++)for(let j=i;j<packs.length;j++)for(let k=j;k<packs.length;k++){
  if(k!==i)options.push([i,j,k])
 }
 const sum=list=>list.reduce((a,i)=>a+packs[i],0);
 const solution=chooseOne(options.filter(x=>sum(x)!==makeOrder.last));
 const target=makeOrder.last=sum(solution), chosen=[];
 let hint=!!opts.legacy;
 const part=i=>packs[i]+unit[1];
 function view(){
  const remaining=target-sum(chosen);
  const summary=hint?'<span>'+(remaining===0?'ぴったり':remaining>0?'あと '+remaining+unit[1]:-remaining+unit[1]+' 多い')+'</span>':
   taskLevel?'<span>３箱でぴったり</span>':'<button data-pick="hint">残りを計算</button>';
  const slots=[0,1,2].map(n=>'<div class="parcel '+(chosen[n]!=null?'filled':'')+'">'+
    (chosen[n]!=null?icon('order')+'<b>'+part(chosen[n])+'</b>':'<span>'+(n+1)+'</span>')+'</div>').join('');
  return {speaker:'上司',say:unit[0]+target+unit[1]+'、３箱に分けてね。',action:'この３箱を発注',ready:chosen.length===3,
   html:'<div class="order"><div class="order-head"><b>'+unit[0]+'　'+target+unit[1]+'</b>'+summary+'</div>'+
   '<div class="boxgrid">'+slots+'</div><div class="order-tools"><span>箱を選ぶ</span><button data-pick="undo" '+(chosen.length?'':'disabled')+'>１つ戻す</button></div><div class="boxgrid'+(packs.length===4?' four':'')+'">'+packs.map((v,i)=>'<button data-pick="'+i+'" '+(chosen.length===3?'disabled':'')+'>'+part(i)+'入り</button>').join('')+'</div></div>'}
 }
 return {request:unit[0]+target+unit[1]+'の注文だよ。<br>３箱に分けて仕入れてね。',view,pick(id){if(id==='undo')chosen.pop();else if(id==='hint'&&!taskLevel)hint=true;else if(chosen.length<3&&/^[0-3]$/.test(id)&&+id<packs.length)chosen.push(+id)},
  catTip(){return 'ヒント　'+part(solution[0])+'入りを１箱使えるよ。'},
  commit:()=>chosen.length===3,
  result(){
   const n=sum(chosen),delta=n-target,done=chosen.length===3,ok=!delta&&done;
   return {score:ok?2:done&&Math.abs(delta)<=2?1:0,headline:ok?'注文どおり'+target+unit[1]+'！':!done?'上司が発注を代行':delta>0?'在庫が余りそう':'もう少し必要だね',
    detail:'注文 '+target+unit[1]+'　選んだ数 '+n+unit[1],tip:'３箱の組み合わせは、'+solution.map(i=>packs[i]).join('＋')+'＝'+target+unit[1]+'だね。'}
  }}
}
function makeMemo(){
 const groups=[['小麦堂','青空文具','港町珈琲'],['名刺','チラシ','招待状'],['100枚','200枚','500枚']];
 const labels=['お店','品物','枚数'];
 if(taskLevel)groups[2]=['300枚','500枚','700枚'];
 let answer;
 do{answer=[0,1,2].map(()=>Math.floor(drawRandom()*3))}while(answer.join('')===makeMemo.last);
 makeMemo.last=answer.join('');
 if(opts.reorder){
  const customer=escapeText(opts.reorder);
  const other=groups[0].filter(name=>name!==customer).slice(0,2);
  other.splice(answer[0],0,customer);
  groups[0]=other;
  labels[0]='取引先';
 }
 const selected=[-1,-1,-1],values=answer.map((v,i)=>groups[i][v]);
 // Each message fits a line. Corrections are part of the call, not extra fields on the memo.
 const oldCount=groups[2][(answer[2]+chooseOne([1,2]))%3];
 const oldItem=groups[1][(answer[1]+1)%3];
 const lines=taskLevel===2?[
  values[0]+'です。'+oldItem+'を'+oldCount+'。','すみません、'+values[1]+'でした。','枚数も'+values[2]+'に変更で！'
 ]:[
  'もしもし、'+values[0]+'です。',values[1]+'を'+oldCount+'お願いします。','やっぱり'+values[2]+'でお願いします！'
 ];
 // Use the same elapsed time as the job. A pause, visit or reload cannot
 // rush the caller. Older saves may already have opened the memo earlier.
 const resumedMemo=opts.saved?.actions?.some(([,id])=>id==='!');
 const heard=t=>resumedMemo||t>=2.8?3:t>=1.4?2:1;
 const speech=line=>'<div class="memoSpeech">'+line+'</div>';
 let write=false;
 return {
  request:opts.reorder?'前の対応が好評だったよ。<br>'+escapeText(opts.reorder)+'から、また注文だ。':undefined,
  view(t=0){
   const who='下僕';
   const note=write?'さっきの注文をメモしよう。<br>３つの欄を１つずつ選んでね。':opts.reorder?'「先日は助かりました！」<br>また注文をくれるそうだ。':'お客様から注文の電話だ。<br>最後の内容を覚えよう。';
   const rows=!write?lines.slice(0,heard(t)).map(speech).join(''):labels.map((name,i)=>'<div class="memoRow"><div class="memoLabel"><b>'+name+'</b><span>'+(selected[i]!==-1?'✓':'')+'</span></div>'+
     '<div class="memoChoice">'+groups[i].map((s,j)=>'<button data-pick="'+'abc'[i]+j+'" aria-pressed="'+(selected[i]===j)+'">'+s+'</button>').join('')+'</div></div>').join('');
   return {speaker:who,say:note,action:write?'上司にメモを渡す':'メモを書く',ready:write?!selected.includes(-1):heard(t)===3,
    html:'<div class="memo"'+(write?'':' aria-live="polite"')+'><div class="memoTitle">'+icon('memo')+(write?'受注メモ':'お客様（電話）')+'</div>'+rows+'</div>'}
  },
  paint(panel,t){
   if(write)return;
   const call=panel.querySelector('.memo'),count=heard(t);
   const shown=call.childElementCount-1;
   if(shown>=count)return;
   call.insertAdjacentHTML('beforeend',lines.slice(shown,count).map(speech).join(''));
   if(count===3)document.querySelector('[data-action="commit"]').disabled=false;
  },
  pick(id){if(write&&/^[abc][0-2]$/.test(id))selected['abc'.indexOf(id[0])]=+id[1]},
  solution(){return answer.map((n,i)=>'abc'[i]+n)},
  commit(t=0){if(!write){write=heard(t)===3;return false}return !selected.includes(-1)},
  result(){
   const hits=selected.filter((v,i)=>v===answer[i]).length;
   const missing=labels.filter((_,i)=>selected[i]!==answer[i]);
   return {score:Math.max(0,hits-1),headline:hits===3?'正しく伝わった！':'注文と違う点があるね',detail:'正解 '+hits+' / 3　'+values.join('・'),tip:hits===3?'最後に注文を復唱すると、<br>聞き違いに気づけるよ。':missing.join('と')+'が違ったね。<br>迷ったら相手に確認しよう。'}
  }}
}
