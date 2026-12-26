// Test bundle only. Nothing here changes a roll, asks for more rolls,
// serializes user input, or writes to the household or settings.
let checkDecision=null;
function startDecision(){
 checkDecision=currentCheck?{home:s,actions:[],stroke:''}:null;
}
function checkControl(id){
 const d=checkDecision;
 if(!d||d.home!==s||!trial||/^(check|info|jump|manual|copy)-/.test(id)||
  ['back','menu','help','checks','book','camera','masterAudio'].includes(id))return;
 const target=Array.from(document.querySelectorAll?.('button[data-act]')||[]).find(b=>b.dataset.act===id);
 const label=(target?.textContent||id).replace(/\s+/g,' ').trim().slice(0,46);
 if(label&&label!==d.actions.at(-1)){
  d.actions.push(label);
  if(d.actions.length>4)d.actions.shift();
 }
}
function checkPetResult(pt,inside,from,before){
 const d=checkDecision;
 if(!d||d.home!==s||!trial)return;
 const c=s.touch;
 const reply={refuse:'「今はやめて」。毛を立てずに身を引いた。',nip:'手を軽く噛んだ。',bite:'撫で続けていた手を噛んだ。',stroke:'撫でた距離に加算。',content:'満足して離れた。'};
 const level=c.bristle||0;
 let line;
 if(!inside)line='毛に触れる範囲の外。撫でた距離への加算なし。';
 else if(!from)line='範囲内で指が触れた。ここからの動きを見る。';
 else if(level>before.level)line='背中を逆向きに通過。逆なでとして１回加算。';
 else if(level<before.level)line='毛の向きに沿ったのでイライラが１段階下がった。';
 else if(c.travel>before.travel||c.phase!==before.phase)line=reply[c.phase]||'猫が反応した。';
 else if(s.napTouch)line='睡眠中の反応を判定。';
 else if(s.finger||petLocked(c))line='直前のしぐさが終わるまで追加の撫では受け付けない。';
 else line='今回の移動では撫でた距離・逆なで回数に変化なし。';
 d.stroke=line+'　位置（'+Math.round(pt.x)+'、'+Math.round(pt.y)+'）　イライラ '+level+'／４';
}
function decisionPage(){
 if(!trial||!currentCheck||checkDecision?.home!==s)return;
 const orig=JSON.parse(trial),d=checkDecision,c=currentCheck;
 const balance=v=>BigInt(coinsOnHand(v)),change=balance(s)-balance(orig);
 const diff=n=>(n>0?'＋':'')+String(n);
 const money='手持ち '+balance(orig)+' → '+balance(s)+'（'+diff(change)+'）';
 const jobs=v=>v.diary?.jobs?.length||0;
 const work='お世話の達成 '+jobs(orig)+' → '+jobs(s);
 const lines=s.log.filter(x=>!orig.log.includes(x)).slice(-4);
 const newEntries=s.diary.album.filter(x=>!orig.diary.album.some(t=>t.id===x.id));
 const findings=[...lines,...newEntries.map(x=>'図鑑　'+endings[x.id])];
 if(s.scene==='pet'&&!d.stroke&&s.touch.phase==='refuse')findings.push('今は触ってほしくない気分。逆なでの加算なし。');
 if(s.scene==='pet'&&s.touch.bristle) findings.push('逆なで　'+s.touch.bristle+'／４');
 if(s.kitchen?.run){
  const a=s.kitchen.run;
  for(const [key,label] of [['plate','皿'],['vase','花瓶']]){
   const line={broken:'割れた',saved:'受け止めた',caught:'受け止めた'}[a[key]];
   if(line)findings.push(label+'を確認　'+line);
  }
 }
 const block=(name,body)=>'<h3>'+name+'</h3><p>'+esc(body)+'</p>';
 const before=orig.day+'日目　'+coatFor(orig.coatId??defaultCoat).label+'　'+c.hint;
 display('judgement',heading('判定を見る')+
  '<small>検証版　'+esc(c.group)+' ／ '+esc(c.id)+'</small><h3>'+esc(c.name)+'</h3>'+
  block('開始条件',before)+block('直近の操作',d.actions.join(' → ')||(d.stroke?'なでる':'ボタン操作なし'))+
  (d.stroke?block('撫でた位置と判定',d.stroke):'')+
  block('猫の反応・記録',findings.join('　')||'新しい記録はまだありません。')+
  block('開始時からの変化',work+'　'+money)+
  '<small>この試行で確認できた結果だけを表示しています。画面を閉じるまで場面は止まります。</small>'+
  btn('back',clinicAway(s)?'診察に戻る':s.scene==='room'?'部屋に戻る':'試している場面に戻る','mint')+btn('check-retry','同じ条件で再試行')+
  row(btn('info-'+c.id,'開始条件へ'),btn('checks','一覧へ'))+btn('check-exit','検証を終える','link'));
}
