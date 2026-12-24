function jigPanel(a){
 const help=btn('jig-help','遊び方','mint');
 if(a.picture==='carton'){
  const leave=btn('leave','部屋に戻る');
  if(a.phase==='ready')return row(leave,help,btn('jig-go','組み立てる','sun'));
  if(['lost','won'].includes(a.phase))return row(leave,btn('jig-again','もう一度','mint'));
  return row(leave,help);
 }
 if(a.picture==='tower'){
  if(a.phase==='won')return row(btn('leave','部屋へ','sun'));
  const skip=btn('leave','おまかせ設置');
  if(a.phase==='ready')return row(skip,help,btn('jig-go','組み立てる','sun'));
  if(a.phase==='lost')return row(skip,btn('jig-again','もう一度','sun'));
  if(a.phase==='inspect')return row(btn('leave','部屋へ'));
  return row(skip,help);
 }
 const exit=btn('leave','部屋に戻る'),choose=btn('jig-choose','絵柄・枚数','mint');
 if(a.phase==='ready')return row(btn('leave','戻る'),a.done.length?'':btn('jig-choose','絵柄・枚数'),help,btn('jig-go','はじめる','sun'));
 if(a.phase==='won'||a.phase==='lost')return row(exit,choose,btn('jig-again','もう一度','sun'));
 return row(exit,help);
}
function jigCaption(a){
 if(a.phase==='countdown'){
  const digit=jigDigit(a);
  return (jigKit(a)?'部品':'ピース')+'の場所を覚えよう'+(digit?'　'+digit:'');
 }
 if(a.phase==='spectate'&&!a.notice){
  const kit=jigKit(a);
  return '下僕「……楽しそうだね？」\n'+(kit?'今のうちに「'+kit[a.done.length].name+'」を！':'今のうちに急いではめよう！');
 }
 const h=jigHands.get(a);
 if(a.picture==='carton'){
  const next=cartonKit[a.done.length]?.name;
  if(a.phase==='ready')return chasePreview.has(a)?'入口を付けたところからスタート。\n猫が顔を出したら、左の紙をタップ！':'30秒で、順番どおりに組み立てよう。\nまずは床板を金色の場所へ。';
  if(a.phase==='chase')return a.t<.8?'下僕「あっ、こっち来る！？」':'下僕「出入口、そこに作ったのに……」';
  if(a.phase==='lost')return '時間切れ。下僕「完成まで待ってよ……」';
  if(a.phase==='inspect')return '下僕「入居のほうが早かったね……」';
  if(a.phase==='won')return '表札も付けたし、今日からここが別宅です。';
  if(a.phase==='inside'){
   if(a.t<1)return '下僕「えっ、まだ屋根が……！」';
   if(a.t>=3.1&&roofBlocked(a))return rolledPaper.has(a)?'ころころ……。紙のほうを見てる！':'中に潜り始めた！';
   if(roofBlocked(a))return (a.notice?'頭がつかえて載らない！':'先に入居された！')+'\n左の紙を転がして気を引こう。';
   return a.done.length===3?'顔が引っ込んだ。今のうちに屋根を！':'最後に表札を屋根に付けよう。';
  }
  if(a.phase==='lunge')return '下僕「それも家の一部です！」';
  if(a.phase==='scatter')return '下僕「また平らになった……」';
  if(a.notice)return '次は「'+next+'」。金色の場所へ運ぼう。';
  if(a.phase==='watch')return '次は「'+next+'」。見ている間はそーっと。';
  if(a.phase==='sleep'||a.phase==='away')return '今のうちに「'+next+'」を付けよう！';
 }
 if(a.picture==='tower'){
  const next=towerKit[a.done.length]?.name;
  if(a.phase==='ready')return 'お迎え祝いのタワーを順番に組み立てよう。\nまずは台座を金色の場所へ。';
  if(a.phase==='won')return '下僕「もう乗ってる……！」';
  if(a.phase==='inspect')return '完成！　強度を検品中……';
  if(a.phase==='lost')return '時間切れ。おまかせでもタワーはもらえます。';
  if(a.phase==='lunge')return '下僕「それ、まだ使います！」';
  if(a.phase==='scatter')return '下僕「説明書の最初に戻ろう……」';
  if(a.notice)return '次は「'+next+'」。金色の場所へ運ぼう。';
  if(a.phase==='watch')return '次は「'+next+'」。'+(a.risk>.3?'狙われてる！':'見ている間はそーっと。');
  if(a.phase==='sleep'||a.phase==='away')return '今のうちに「'+next+'」を取り付けよう！';
 }
 if(h?.kind==='mouth')return 'そのまま、あと少し……';
 if(a.notice)return 'ここじゃないみたい。左下のお手本を見よう。';
 if(h?.held>0)return 'ウー……！　今ならまだ手を離せる。';
 switch(a.phase){
 case 'ready':
  if(a.stolen>=0)return '猫がピースを狙ってる！\nくわえたら、胴を手前へ引いてみよう。';
  if(a.done.length)return 'あと'+(a.order.length-a.done.length)+'枚！　そっとはめてみよう。';
  return ({treat:'下僕「この余白、どこの余白だよ……」',bird:'小鳥にくぎづけ。ピースまで狙われそう。',vacuum:'下僕「絵なら怖くないよね……？」',lake:'左下のお手本を見て、ピースをドラッグ。'})[a.picture||'lake']+'\n猫が見ている間は、そーっと。';
 case 'watch':return a.risk>.3?'前足が動いた。手を止めよう。':'じーっ。見られている間はゆっくり。';
 case 'away':return 'よそ見してる。今のうち！';
 case 'sleep':return 'すぅ……。今なら急いでも大丈夫。';
 case 'lunge':return '下僕「それ、ピースです！」';
 case 'carry':return 'くわえたものを長押しするか、少し引こう。\n胴を手前に引いてつかまえると……？';
 case 'return':return 'ぽとっ。戻ってきた。';
 case 'rage':return '下僕「ちょ、ちょっと待って！」';
 case 'scatter':return '下僕「取り返したけど……」';
 case 'inspect':return '完成！　ただいま検品中……';
 case 'won':
  if(a.picture==='treat'&&a.verdict==='rub')return 'すりすり。下僕「本物も出せってこと？」';
  if(a.picture==='vacuum'&&a.verdict==='sand')return '下僕「掃除機に砂かけるの……？」';
  if(a.picture==='bird'&&a.verdict==='paw')return 'ちょん、ちょん。下僕「飛ばないよ？」';
  return ({rub:'すりすり。下僕「お気に召しましたか！」',sand:'砂かけ。下僕「埋めないでください。」',ignore:'下僕「もう少し見て……」',paw:'前足で再検査。下僕「そこは触らないで……」'})[a.verdict];
 case 'lost':return '時間切れ。'+a.done.length+'枚はまった。次は猫のよそ見を狙おう。';
 }
}
function jigChooser(count,picture){
 const choice=(id,label,selected)=>btn(id,(selected?'✓ ':'')+label,selected?'mint':'');
 const cards=Object.entries(jigPictures).map(([key,label])=>
  choice('jig-pic-'+key,'<canvas aria-hidden="true" width="162" height="162" style="display:block;width:64px;height:64px;margin:3px auto"></canvas>'+label,key===picture));
 display('jigChoose',heading('絵柄と枚数')+
  '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">'+cards.join('')+'</div>'+
  row(choice('jig-size-9','９枚・'+jigLimit(9)+'秒',count===9),choice('jig-size-16','16枚・'+jigLimit(16)+'秒',count===16))+
  '<p>好きな絵ほど、猫は長く見つめます。</p>'+
  row(btn('jig-cancel','戻る'),btn('jig-set','これにする','sun')));
 popup.dataset.count=count;popup.dataset.picture=picture;
 for(const key of Object.keys(jigPictures)){
  const c=popup.querySelector('[data-act="jig-pic-'+key+'"] canvas');
  c.getContext('2d').drawImage(jigCard(key),0,0);
 }
}
function jigAction(id){
 if(menu==='playMenu'&&['play-jigsaw','play-carton'].includes(id)&&freeRoom(s)){
  close();stopBuzz();keys.clear();press=null;until=0;
  if(id==='play-carton')cartonStart(s);else jigStart(s);
 }else if(menu==='jigHelp'&&id==='jig-back'){close();last=0}
 else if(menu==='jigChoose'&&s.jigsaw){
  const count=Number(popup.dataset.count),picture=popup.dataset.picture;
  if(id==='jig-cancel')close();
  else if(id==='jig-set'){close();jigStart(s,count,picture)}
  else if(id==='jig-size-9'||id==='jig-size-16'){jigChooser(Number(id.slice(9)),picture);return true}
  else if(id.startsWith('jig-pic-')&&Object.hasOwn(jigPictures,id.slice(8))){jigChooser(count,id.slice(8));return true}
  else return false;
 }else if(s.jigsaw&&!popup.open){
  const a=s.jigsaw;
  if(id==='jig-choose'&&!jigKit(a)&&['ready','won','lost'].includes(a.phase)){
   jigChooser(a.order.length,a.picture||'lake');return true;
  }
  if(id==='jig-go'&&a.phase==='ready')jigPhase(a,'countdown');
  else if(id==='jig-again'&&['won','lost'].includes(a.phase)){
   if(a.picture==='tower')towerStart(s,a.dawn);
   else jigStart(s,a.order.length,a.picture);
   jigPhase(s.jigsaw,'countdown');
  }
  else if(id==='jig-help'){
   releasePointer();
   const kit=jigKit(a),box=a.picture==='carton';
   const intro=kit?heading(box?'段ボールハウス':'キャットタワー')+
    '<p><b>組み立て順</b><br>'+kit.map(q=>q.name).join(' → ')+'</p>'+
    '<p>制限時間は30秒。下の部品を順番にドラッグして、金色の位置で離そう。</p>'+
    (box?'<p>屋根が載らないときは、猫が頭を引っ込めるまで待とう。左の丸めた紙を転がすと、追いかけて家を壊すことも！</p>':''):
    heading('ジグソーパズル')+'<p>'+jigSeconds(a)+'秒で'+a.order.length+'枚をはめよう。左下のお手本を見ながらピースをドラッグして、正しい位置の近くで離そう。</p>';
   display('jigHelp',intro+'<p>猫が見ている間はゆっくり。よそ見や居眠りがチャンス！</p><p>くわえたものは0.4秒押すか、少し引いて取り返そう。猫の胴を手前に引いたまま離さずにいると大暴れ！</p>'+btn('jig-back',a.phase==='ready'?'開始前に戻る':'つづける','mint'));
   return true;
  }else return false;
 }else return false;
 save();hud();return true;
}
// Test edition only. The current round keeps its original deadline.
function jigTimeSettings(){
 const field=count=>'<label class="row" style="align-items:center">'+count+'ピース'+
  '<input type="number" inputmode="numeric" id="jig-time-'+count+'" min="1" max="300" step="1" required style="width:6em;flex:none" value="'+jigLimit(count)+'">秒</label>';
 display('jigTimes',heading('ジグソーパズルの制限時間')+field(9)+field(16)+
  '<p>1〜300秒の整数で指定します。プレイ中の変更は次の挑戦から反映します。</p>'+
  '<small id="jig-time-status" role="status"></small>'+
  btn('jig-reset','標準に戻す（30秒・60秒）')+
  row(btn('back','設定に戻る'),btn('jig-apply','保存','mint')));
}
function jigSetTimes(reset){
 const status=$('jig-time-status'),times={};
 for(const count of [9,16]){
  const field=$('jig-time-'+count);
  const seconds=reset?jigDefaults[count]:field.valueAsNumber;
  if(!jigValidTime(seconds)){
   status.textContent=count+'ピースの秒数は1〜300の整数で入力してください。';
   field.focus();return;
  }
  times[count]=seconds;
 }
 if(reset)delete settings.jigTimes;
 else settings.jigTimes=times;
 for(const count of [9,16])$('jig-time-'+count).value=times[count];
 const a=s.jigsaw;
 if(a?.phase==='ready'&&!jigKit(a)){
  a.left=a.limit=jigLimit(a.order.length);
  save();draw(s);
 }
 try{
  localStorage.setItem(config,JSON.stringify(settings));
  status.textContent=reset?'標準に戻しました。':'保存しました。';
 }catch{status.textContent='端末に保存できないため、今回だけ反映します。'}
}
