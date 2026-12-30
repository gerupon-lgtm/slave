function jigTitle(a){
 return a.picture==='plane'?'飛行機のプラモデル':a.picture==='carton'?'段ボールハウス':a.picture==='tower'?'キャットタワー':'ジグソーパズル';
}
// Only the ready board reached from the craft shelf has that shelf to go back
// to. A delivered tower and a resumed game keep their usual exit actions.
let craftBoard=null;
function jigPanel(a){
 const help=btn('jig-help','遊び方','mint');
 const back=a===craftBoard&&a.phase==='ready'?btn('jig-crafts','つくるへ'):'';
 if(a.picture==='carton'&&['inspect','won'].includes(a.phase))return row(btn('leave','部屋に置く','sun'));
 if(a.picture==='carton'||a.picture==='plane'){
  const leave=btn('leave','部屋に戻る');
  if(a.phase==='ready')return row(back||leave,help,btn('jig-go','組み立てる','sun'));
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
 if(a.phase==='ready'){
  const resume=jigSame(a,s.puzzleResume);
  return row(btn('jig-choose','絵柄・枚数'),resume?btn('jig-reset-board','最初から'):'',help)+
   row(back||btn('leave','戻る'),btn('jig-go',resume?'続きから':'はじめる','sun'));
 }
 if(a.phase==='won'||a.phase==='lost')return row(exit,choose,btn('jig-again','もう一度','sun'));
 return row(jigPauses(a)?btn('leave','保存して部屋へ'):exit,help);
}
function jigCaption(a){
 if(a.phase==='countdown'){
  const digit=jigDigit(a);
  const tip=jigKit(a)?'部品の場所を覚えよう':'左下のお手本を長押しで拡大';
  return tip+(digit?'　'+digit:'');
 }
 if(a.phase==='ready'&&a.stolen>=0&&jigKit(a))return '部品の端を引いて取り返そう。\n胴を手前に引いたら「今！」で離そう。';
 const h=jigHands.get(a);
 if(h?.kind==='sample')return 'お手本を拡大中　離すと再開';
 if(a.phase==='spectate'&&!a.notice){
  const kit=jigKit(a);
  return '下僕「……楽しそうだね？」\n'+(kit?'今のうちに「'+kit[a.done.length].name+'」を！':'今のうちに急いではめよう！');
 }
 if(a.phase==='carry'){
  if(a.drop)return '落とした！ すぐ指を離そう！';
  if(h?.kind==='cat'&&h.held>0)return h.held>=jigReleaseAt?'今！ 指を離そう！':'「今！」で指を離そう。';
  if(jigLoad(a).heavy&&h?.kind!=='mouth')return 'ずるずる……。部品の端を引っ張ろう！';
 }
 if(a.phase==='return'&&a.drop)return 'ぽろっ。取り返した！';
 if(a.picture==='plane'){
  if(a.phase==='ready')return a.limit+'秒で8つの部品を組み立てよう。\n金色の胴体を中央へドラッグ！';
  if(a.phase==='manual'&&!h){
   if(a.notice)return '下僕「ちょっとだけ、どいてくれる？」';
   const line=a.done.length===1&&!planeManualRead.has(a)?'下僕「今、そこ読んでたんだけど……」\n':'';
   return line+(a.done.length===1?'翼はどれからでも。':'')+'金色の部品を付けよう！';
  }
  if(a.phase==='lunge')return '下僕「それ、飛行機の部品！」';
  if(a.phase==='won')return 'すりすり。下僕「機長、乗れませんよ？」';
  if(a.phase==='lost')return '時間切れ。あと'+(8-a.done.length)+'個で完成！';
  if(a.phase==='carry'&&!h)return '部品を長押しで取り返そう。ほかの部品も付けられるよ。';
  if(a.notice)return '金色の部品から選んで、同じ形の場所へ。';
  if(h?.kind==='tile')return a.risk>.3?'見られてる！ ゆっくり動かそう。':planeKit[a.order[h.slot]].name+'を金色の場所へ。';
  if(a.phase==='watch')return a.done.length===7?'最後に操縦席を付けよう！':'金色の部品から選ぼう。見られていたら、そーっと。';
 }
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
  if(a.phase==='ready')return '「組み立てる」を押すと始まります。';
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
 if(jigSelections.has(a)&&jigCanMove(a))return '選んだピースの置き場所をタップ。';
 if(h?.held>0)return 'ウー……！　今ならまだ手を離せる。';
 switch(a.phase){
 case 'ready':
  if(a.stolen>=0)return '猫がピースを狙ってる！\nくわえたら、胴を手前へ引いてみよう。';
  if(a.done.length)return 'あと'+(a.order.length-a.done.length)+'枚！　そっとはめてみよう。';
  return ({treat:'下僕「この余白、どこの余白だよ……」',bird:'小鳥にくぎづけ。ピースまで狙われそう。',vacuum:'下僕「絵なら怖くないよね……？」',
   fish:'下僕「金魚は見てるだけだよ？」',street:'あの看板、動いて見えるね。',bento:'下僕「おかずは返して！」',
   bed:'下僕「そこ、寝心地いいよね」',welcome:'下僕「お迎えした日、覚えてる？」',lake:'左下のお手本を見て、そーっと。'})[a.picture||'lake']+'\nドラッグか、ピースと置き場所をタップ。';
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
  if(a.picture==='fish'&&a.verdict==='paw')return 'ぺちっ。下僕「金魚は無事です」';
  if(a.picture==='street'&&a.verdict==='paw')return '下僕「そのお店に寄りたいの？」';
  if(a.picture==='bento'&&a.verdict==='rub')return '下僕「焼き魚のところばっかり……」';
  if(a.picture==='welcome'&&a.verdict==='rub')return '下僕「これからも、よろしくね」';
  return ({rub:'すりすり。下僕「お気に召しましたか！」',sand:'砂かけ。下僕「埋めないでください。」',ignore:'下僕「もう少し見て……」',paw:'前足で再検査。下僕「そこは触らないで……」'})[a.verdict];
 case 'lost':return '時間切れ。'+a.done.length+'枚はまった。次は猫のよそ見を狙おう。';
 }
}
function jigSavedTime(id){return s.buildTimes?.[id]===undefined?'—':jigTimeText(s.buildTimes[id])}
function craftTower(){
 const c=goodsCloset(s),item=goodsOwned(c,'small');
 if(!item)return {label:availableGrant(s,'small')?'お祝いで無料':'お店で見る',status:'未入手'};
 if(item.state==='room')return {label:goodsUnopened(s,item)?'開封中':'設置済み',disabled:true};
 const order=item.ship&&item.ship!=='opened';
 const label=order?{road:'配達予定',bell:'受け取る',out:'置き配',in:'箱を開ける'}[item.ship]:
  item.state==='packed'?'箱を開ける':item.kit?'組み立てる':'押し入れから';
 const status=order?(item.ship==='road'?'注文済み':'配達済み'):item.state==='packed'?'未開封':item.kit?'制作可':'保管中';
 return {label,status,key:c.items.indexOf(item)+1,order};
}
function craftMenu(){
 const t=craftTower(),reorder=s.boxHome?.phase==='gone';
 const card=(id,title,detail,disabled=false)=>{
  const body=roomIcon(id)+'<b>'+title+'</b><small>'+detail+'</small>';
  return disabled?'<button disabled>'+body+'</button>':btn('play-'+id,body,'mint');
 };
 display('jigCrafts',heading('何をつくる？')+
  '<div class="playOptions choices crafts" role="group" aria-label="つくるもの">'+
  card('jigsaw','ジグソーパズル',s.puzzleResume?'続きあり・あと'+(s.puzzleResume.order.length-s.puzzleResume.done.length)+'枚':'９枚・16枚・25枚')+
  (reorder?btn('play-carton',nyamazonBadge()+'<small>ハウスを再注文</small>','mint'):
   card('carton','段ボールハウス',!s.boxHome?'５つの部品':boxLabel(s),
    s.boxHome?.phase==='ordered'&&s.day===s.boxHome.day))+
  card('plane','飛行機のプラモデル','８つの部品')+
  card('tower','キャットタワー（小）',t.label,t.disabled)+'</div>'+
  btn('jig-records','制作記録')+
  row(btn('jig-play','遊びの一覧へ'),btn('back','部屋に戻る')));
 if(reorder)paintNyamazon(popup);
}
function jigRecords(){
 const tower=craftTower();
 const line=(name,left,right)=>'<tr><th scope="row">'+name+'</th><td>'+left+'</td><td>'+right+'</td></tr>';
 display('jigRecords',heading('制作記録　ベストタイム')+
  '<div class="craftTimes"><table class="buildTimes"><thead><tr><th>組み立て</th><th>制作</th><th>ベスト</th></tr></thead><tbody>'+
  line('タワー（小）',tower.status||tower.label,jigSavedTime('tower'))+
  line('段ボールハウス',boxStatus(s),jigSavedTime('carton'))+
  line('飛行機','何度でも',jigSavedTime('plane'))+
  '</tbody></table><table class="buildTimes jigScores"><thead><tr><th>パズル</th><th>９枚</th><th>16枚</th><th>25枚</th></tr></thead><tbody>'+
  Object.entries(jigPictures).map(([key,name])=>'<tr><th scope="row">'+name+'</th>'+
   [9,16,25].map(n=>'<td>'+jigSavedTime(key+'-'+n)+'</td>').join('')+'</tr>').join('')+
  '</tbody></table></div><small>'+(trial?'お試し中の記録は、終了すると元に戻ります。':'パズルは何度でも挑戦できます。')+'</small>'+
  row(mealInProgress(s)?btn('jig-play','遊びの一覧へ'):btn('jig-crafts','つくるに戻る'),btn('back','部屋に戻る')));
}
function jigChooser(count,picture){
 const choice=(id,label,selected)=>btn(id,(selected?'✓ ':'')+label,selected?'mint':'');
 const cards=Object.entries(jigPictures).map(([key,label])=>
  btn('jig-pic-'+key,'<canvas aria-hidden="true" width="162" height="162"></canvas><span>'+label+'</span>',key===picture?'mint':''));
 display('jigChoose','<section class="jigChoices">'+heading('絵柄と枚数')+
  '<div class="jigCards">'+cards.join('')+'</div>'+
  '<div class="jigSizes">'+[9,16,25].map(n=>choice('jig-size-'+n,n+'枚<small>'+jigLimit(n)+'秒</small>',count===n)).join('')+'</div>'+
  '<small>ベスト　'+jigSavedTime(picture+'-'+count)+'</small>'+
  row(btn('jig-cancel','戻る'),btn('jig-set','これにする','sun'))+'</section>');
 popup.dataset.count=count;popup.dataset.picture=picture;
 for(const key of Object.keys(jigPictures)){
  const c=popup.querySelector('[data-act="jig-pic-'+key+'"] canvas');
  c.parentNode.setAttribute('aria-pressed',String(key===picture));
  withCatStyle(s.coatId,()=>c.getContext('2d').drawImage(jigCard(key),0,0));
 }
}
// The example borrows the shuffled tray but never touches the live round.
function jigGuideSteps(a){
 const kit=jigKit(a),steps=[];
 for(let i=0;i<(kit?kit.length:3);i++){
  if(i===2)steps.push({i,kind:'rescue',duration:3.2});
  if(i===3&&kit===cartonKit)steps.push({i,kind:'wait',duration:4});
  steps.push({i,kind:'place',duration:i===0?3:2.5});
 }
 return steps;
}
function jigGuideFrame(a,step,t){
 const {i,kind}=step,kit=jigKit(a),slot=a.order.indexOf(i);
 a.done=Array.from({length:i},(_,id)=>a.order.indexOf(id));
 a.phase=kit===cartonKit&&i>=3?'inside':'watch';
 a.t=4+t;a.stolen=-1;delete a.drop;
 jigHands.delete(a);
 let touch,from,to,label;
 if(kind==='wait'){
  a.t=t;label=t<3.1?'屋根はちょっと待って':'今だ、屋根を載せよう';
 }else if(kind==='rescue'){
  a.phase='carry';a.t=Math.min(t,1);
  a.stolen=slot;
  const m=jigPose(a);
  const cargo=jigCargo(a,m);touch={x:cargo.x+(cargo.heavy?cargo.w*.36:0),y:cargo.y};
  label=kit?'くわえたら、部品を長押し':'くわえたら、ピースを長押し';
  if(t>=1.2&&t<1.6)jigHands.set(a,{kind:'mouth',start:touch,held:t-1.2});
  if(t>=1.6){
   a.phase='return';a.origin=m;a.t=t-1.6;
   touch=null;label='取り返せた！';
   if(a.t>=.65){a.stolen=-1;a.phase='away'}
  }
 }else{
  const u=smooth(t,.5,step.duration-.65);
  from=jigHome(slot,a);to=jigCell(i,a);
  const point={x:from.x+(to.x-from.x)*u,y:from.y+(to.y+14-from.y)*u};
  label=i===0?(kit?'金色の場所へドラッグ':'お手本を見てドラッグ'):
   i===1?'見られていたら、そーっと':kit?kit[i].name+'を載せよう':'よそ見の間に、さっと！';
  if(!kit&&i===2)a.phase='away';
  if(kit===planeKit&&i>0){
   label=i===1?'翼はどれからでもＯＫ':kit[i].name+'を取り付けよう';
   if(i===1){a.phase='manual';a.t=1+t}
  }else if(kit&&i===4)label=kit===cartonKit?'最後に表札をぺたり':'吊り玉を付けよう';
  if(u<1){
   touch=point;
   if(t>=.5)jigHands.set(a,{kind:'tile',slot,pt:point});
  }else{
   a.done.push(slot);from=null;
   if(kit===cartonKit&&i===2){a.phase='inside';a.t=0}
   if(kit&&a.done.length===kit.length){a.phase='won';a.t=1;label='完成！'}
  }
 }
 drawJigsaw(a,s.name);
 r(0,0,360,40,ink);
 printLabel(label,180,20,19,cream);
 if(from){
  g.save();g.setLineDash([4,6]);g.strokeStyle='#fff9cf';g.lineWidth=3;
  g.beginPath();g.moveTo(from.x,from.y);g.lineTo(to.x,to.y);g.stroke();g.restore();
  oval(to.x,to.y,8,8,gold,ink);
 }
 if(touch){
  const radius=14+3*Math.sin(8*t);
  g.beginPath();g.arc(touch.x,touch.y,radius,0,Math.PI*2);
  g.lineWidth=5;g.strokeStyle='#36263e';g.stroke();
  g.lineWidth=3;g.strokeStyle='#fffce6';g.stroke();
  oval(touch.x,touch.y,4,4,cream,ink);
 }
 return label;
}
// Separate plans, one shared safety lesson. Direct action previews skip setup.
const cartonPlan=32,towerPlan=64,catSafety=128,planePlan=256;
function jigIntroBit(a,flags){
 if(a?.phase!=='ready'||chasePreview.has(a)||a.stolen>=0||a.done.length)return 0;
 // The welcome kit offers both choices on its diagram. Its cat tips are
 // optional, so leave the shared lesson unread unless it was actually opened.
 if(a.picture==='tower')return towerPlan&~flags;
 const plan=a.picture==='plane'?planePlan:a.picture==='carton'?cartonPlan:0;
 return (plan&~flags)||(catSafety&~flags);
}
function showJigIntro(){
 if(popup.open||!s.jigsaw)return;
 const bit=jigIntroBit(s.jigsaw,lessons());
 if(!bit)return;
 if(bit===catSafety){jigWarnings(s.jigsaw);return}
 jigDiagram(s.jigsaw);
 learn(bit);save();
}
function jigWarningArt(a,i){
 const box=a.picture==='carton',kit=jigKit(a);
 function part(id,x,y){
  if(box)cartonPart(id,x,y,cartonKit[id].scale,false,s.name);
  else if(kit===planeKit)planePart(id,x,y,kit[id].scale);
  else if(kit)towerPart(id,x,y,towerKit[id].scale);
  else jigPiece(a,id,x,y,.74,true);
 }
 if(i===4){
  g.translate(2,-20);g.scale(.44,.44);
  cartonChase({picture:'carton',t:1.17,done:[0,1,2]});return;
 }
 if(i===2){
  cat(52,98,11,.76,true);bristlingFaceMirrored(52,98,.76);
  part(2,125,104);printLabel('今！',121,38,27,'#12645c');return;
 }
 if(i===3){
  cat(70,113,11,.86,true);bristlingFaceMirrored(70,113,.86);
  for(const [id,x,y,angle] of [[1,28,39,-.56],[2,136,98,.44],[3,130,22,.26]]){
   g.save();g.translate(x,y);g.rotate(angle);part(id,0,0);g.restore();
  }
  return;
 }
 shadow(69,113,54,6);
 cat(69,113,0,.96,true);
 if(i===0){
  part(1,134,104);
  for(let k=0;k<3;k++)r(107-5*k,94+k*8,14,3,'#ad4937');
  printLabel('！',128,38,31,'#a83529');
 }else{
  part(2,98,91);
  g.beginPath();g.arc(98,91,27,0,Math.PI*2);
  g.lineWidth=6;g.strokeStyle='#196a69';g.stroke();
  g.lineWidth=3;g.strokeStyle=cream;g.stroke();
  oval(98,91,5,5,cream);
 }
}
function jigReturnLabel(a){return a.phase==='ready'?'準備画面へ':'作業に戻る'}
function jigGuideLinks(a,other,style){
 // Before the first move the tower diagram itself is the choice screen.
 if(a.picture==='tower'&&a.phase==='ready')return row(btn('demo-order','組み立て順に戻る',style));
 return row(jigKit(a)?btn('demo-order','組み立て順'):other,btn('jig-back',jigReturnLabel(a),style));
}
function jigWarnings(a){
 const item=jigKit(a)?'部品':'ピース';
 const rows=[
  ['急ぐと横取り！','見ている間はゆっくり','よそ見したら急ごう'],
  ['くわえたら？',item+'を長押し',jigKit(a)?'大きな物は端を引く':'少し引いてもＯＫ'],
  ['胴を引いたら','「今！」で指を離す','落としたらすぐ離す'],
  ['猫を引くと大暴れ！','最悪の場合、','イチから再作成となる','危険性があります。']
 ];
 if(a.picture==='carton')rows.push(['紙を追って突進！','家を壊すことも','頭が引っ込むまで待とう']);
 const height=rows.length*132;
 display('jigHelp',heading('猫の危険性')+
  '<p style="margin:0 0 10px;color:#ffedc6">猫に悪意はありません。<br>ただ、好奇心が強いだけです。</p>'+
  '<canvas id="jigWarnings" role="img" aria-label="'+rows.map(([title,...lines])=>title+' '+lines.join('')).join('　')+'" width="880" height="'+height*2+'" style="display:block;aspect-ratio:auto;width:min(100%,39dvh);margin:auto;image-rendering:auto;touch-action:pan-y;cursor:default"></canvas>'+
  jigGuideLinks(a,btn('demo-open','動きで見る'),'mint'));
 const prior=g;
 try{
  g=$('jigWarnings').getContext('2d');g.scale(2,2);
  withCatStyle(s.coatId,()=>rows.forEach(([title,...lines],i)=>{
   g.save();g.translate(0,132*i);
   r(0,0,440,127,'#fff0cc');r(0,0,164,127,(i===1||i===2)?'#aee0ce':'#ffcc90');
   printLabel(title,302,26,25,(i===1||i===2)?'#12645c':'#a1352b',264);
   lines.forEach((line,j)=>printLabel(line,302,lines.length===3?54+j*27:67+j*31,21,ink,264));
   g.beginPath();g.rect(0,0,164,127);g.clip();jigWarningArt(a,i);g.restore();
  }));
 }finally{g=prior}
 if(!(lessons()&catSafety)){learn(catSafety);save()}
}
// All five steps stay visible together. Use the actual parts and attachment points.
function jigDiagram(a){
 const kit=jigKit(a),box=kit===cartonKit;
 const part=box?(i,x,y,z)=>cartonPart(i,x,y,z,false,s.name):towerPart;
 const title=kit===planeKit?'飛行機':box?'段ボールハウス':'キャットタワー';
 const tips=row(btn('demo-warnings','猫が来たら？'),btn('demo-open','動きで見る ▶'));
 const options=kit===towerKit&&a.phase==='ready'?
  row(btn('leave','おまかせ設置'),btn('jig-go','組み立てる 30秒','sun')):
  btn('jig-back',jigReturnLabel(a),'sun');
 display('jigHelp',heading(title+'の組み立て順')+
  '<canvas id="jigOrder" width="800" height="1000" role="img" aria-label="'+(kit===planeKit?'胴体の後、翼は順不同。エンジンは対応する翼、車輪は両翼を付けてから。最後に操縦席。':kit.map(q=>q.name).join(' → '))+'" style="display:block;width:min(100%,48dvh);aspect-ratio:4/5;image-rendering:auto;touch-action:pan-y;cursor:default;margin:auto"></canvas>'+
  (kit===towerKit||lessons()&catSafety?tips+options:
   row(btn('demo-open','動きで見る ▶'),btn('demo-warnings','猫の危険性へ','sun'))));
 const prior=g;
 try{
  g=$('jigOrder').getContext('2d');g.scale(2,2);
  if(kit===planeKit){planeDiagram();return}
  for(let i=0;i<kit.length;i++){
   const y=50+100*i,accent=i===4?'#ca493a':'#126b69';
   r(0,y-48,400,96,i===4?'#ffdb8c':'#ffedc6');
   r(264,y-48,136,96,i===4?'#a7e3cd':'#c2e2d9');
   oval(31,y,21,21,accent,accent);
   printLabel(String(i+1),31,y+1,27,'#ffffff');
   printLabel(kit[i].name,115,y,24,ink,106);
   part(i,215,y,(box?[.49,.52,.52,.45,.95]:[.55,1,.6,.58,1.35])[i]);
   shape([260,y-5,278,y-5,278,y-14,294,y,278,y+14,278,y+5,260,y+5],accent,null);
   const z=box ? .48 : .66;
   for(const j of box?[1,3,2,0,4]:[0,1,2,3,4]){
    if(j>i)continue;
    const q=kit[j];
    part(j,344+(q.x-239)*z,y+41+(q.y-223)*z,z);
   }
   if(i<4)shape([22,y+40,40,y+40,31,y+56],accent,null);
  }
 }finally{g=prior}
}
function jigGuide(round){
 const a={...round,risk:0,notice:0},steps=jigGuideSteps(a);
 let index=0,playing=!reduceMotion(),elapsed=playing?0:1,previous=0;
 display('jigHelp',heading(jigTitle(a)+'のお手本')+
  '<canvas id="jigDemo" width="360" height="360" role="img" style="display:block;width:min(100%,52dvh);touch-action:pan-y;cursor:default;margin:auto;image-rendering:pixelated"></canvas>'+
  row(btn('demo-first','最初から'),btn('demo-prev','◀ 前'),btn('demo-play',playing?'一時停止':'再生','mint'),btn('demo-next','次 ▶'))+
  jigGuideLinks(round,btn('demo-warnings','⚠ 猫の危険性'),'sun'));
 const canvas=$('jigDemo'),control=popup.querySelector('[data-act="demo-play"]');
 const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
 function paint(){
  const prior=g;
  try{
   g=ctx;g.save();
   const label=withCatStyle(s.coatId,()=>jigGuideFrame(a,steps[index],elapsed));
   canvas.setAttribute('aria-label',label);
   printLabel((index+1)+'/'+steps.length,329,20,14,gold,48);
  }finally{ctx.restore();g=prior}
 }
 function advance(by){
  index=(index+by+steps.length)%steps.length;
  elapsed=playing?0:steps[index].duration*.47;
 }
 canvas.guideAction=id=>{
  if(id==='demo-play'){
   playing=!playing;control.textContent=playing?'一時停止':'再生';
  }else if(id==='demo-first'){index=0;elapsed=0}
  else advance(id==='demo-next'?1:-1);
  paint();
 };
 function frame(now){
  if(!popup.open||menu!=='jigHelp'||!canvas.isConnected)return;
  if(playing){
   elapsed+=Math.min(.1,(now-previous)/1000);
   if(elapsed>=steps[index].duration)advance(1);
   paint();
  }
  previous=now;requestAnimationFrame(frame);
 }
 paint();previous=performance.now();requestAnimationFrame(frame);
}
function jigAction(id){
 if(id.startsWith('box-')&&!popup.open){
  if(id==='box-visit'&&s.boxHome?.phase==='placed')boxBegin(s);
  else if(!boxChoice(s,id))return true;
  until=0;save();draw(s);hud();return true;
 }
 if(id==='jig-crafts'){
  if(!popup.open&&s.jigsaw&&s.jigsaw===craftBoard&&s.jigsaw.phase==='ready'){
   // A modal pauses the render loop. Replace the board before opening it.
   leaveScene();craftBoard=null;save();draw(s);hud();
  }else if(!['playMenu','jigRecords','goodsConfirm','goodsItem','goodsStore'].includes(menu))return true;
  if(freeRoom(s))craftMenu();
  return true;
 }
 if(['jigCrafts','playMenu'].includes(menu)&&id==='jig-records'){jigRecords();return true}
 if(['jigCrafts','jigRecords'].includes(menu)&&id==='jig-play'){playMenu();return true}
 if(menu==='jigHelp'&&id==='demo-warnings'){jigWarnings(s.jigsaw);return true}
 if(menu==='jigHelp'&&id==='demo-open'){jigGuide(s.jigsaw);return true}
 if(menu==='jigHelp'&&id==='demo-order'){jigDiagram(s.jigsaw);return true}
 if(menu==='jigHelp'&&['demo-first','demo-play','demo-prev','demo-next'].includes(id)){
  $('jigDemo').guideAction(id);return true;
 }
 // Use the same start and installation handlers as the preparation board.
 if(menu==='jigHelp'&&s.jigsaw?.picture==='tower'&&s.jigsaw.phase==='ready'&&
    (id==='leave'||id==='jig-go'))close();
 if(menu==='jigCrafts'&&id==='play-tower'&&freeRoom(s)){
  const t=craftTower();
  if(!t.disabled)openCraftTower(t);
  return true;
 }
 if(menu==='jigCrafts'&&['play-jigsaw','play-carton','play-plane'].includes(id)&&freeRoom(s)){
  if(id==='play-carton'&&!boxAvailable(s)){
   if(boxBegin(s)){close();until=0;save();draw(s);hud()}
   return true;
  }
  close();stopBuzz();keys.clear();press=null;until=0;
  if(id==='play-plane')planeStart(s);else if(id==='play-carton')cartonStart(s);else jigInvite(s,'lake');
  craftBoard=s.jigsaw;
 }else if(menu==='jigHelp'&&id==='jig-back'){close();last=0}
 else if(menu==='jigReplace'&&s.jigsaw?.phase==='ready'){
  if(id==='jig-cancel'){close();return true}
  if(id!=='jig-replace')return false;
  const a=s.jigsaw;
  close();
  if(jigSame(a,s.puzzleResume))jigStart(s,a.order.length,a.picture);
  delete s.puzzleResume;jigPhase(s.jigsaw,'countdown');
 }
 else if(menu==='jigChoose'&&s.jigsaw){
  const count=Number(popup.dataset.count),picture=popup.dataset.picture;
  if(id==='jig-cancel')close();
  else if(id==='jig-set'){
   const fromCraft=s.jigsaw===craftBoard;
   close();jigPrepare(s,count,picture);
   if(fromCraft)craftBoard=s.jigsaw;
  }
  else if(id.startsWith('jig-size-')&&Object.hasOwn(jigDefaults,id.slice(9))){jigChooser(Number(id.slice(9)),picture);return true}
  else if(id.startsWith('jig-pic-')&&Object.hasOwn(jigPictures,id.slice(8))){jigChooser(count,id.slice(8));return true}
  else return false;
 }else if(s.jigsaw&&!popup.open){
  const a=s.jigsaw;
  if(id==='jig-choose'&&!jigKit(a)&&['ready','won','lost'].includes(a.phase)){
   jigChooser(a.order.length,a.picture||'lake');return true;
  }
  if((id==='jig-go'||id==='jig-reset-board')&&a.phase==='ready'){
   const b=s.puzzleResume;
   if(!jigKit(a)&&b&&(!jigSame(a,b)||id==='jig-reset-board')){
    display('jigReplace',heading('新しく始める？')+
     '<p>「'+jigPictures[b.picture??'lake']+'」の続きを消します。<br>'+
     b.done.length+' / '+b.order.length+'枚　残り '+Math.ceil(b.left)+'秒</p>'+
     row(btn('jig-cancel','戻る','mint'),btn('jig-replace','消して始める')));
    return true;
   }
   jigPhase(a,'countdown');
  }
  else if(id==='jig-again'&&['won','lost'].includes(a.phase)){
   if(a.picture==='carton'&&a.phase!=='lost')return true;
   if(a.picture==='tower'){
    if(a.phase!=='lost'||!towerStart(s,a.dawn))return true;
   }
   else jigStart(s,a.order.length,a.picture);
   jigPhase(s.jigsaw,'countdown');
  }
  else if(id==='jig-help'){
   if(jigKit(a))jigDiagram(a);else jigGuide(a);
   return true;
  }else return false;
 }else return false;
 save();hud();return true;
}
// Test edition only. The current round keeps its original deadline.
function jigTimeSettings(){
 if(!testEdition)return;
 const field=count=>'<label class="row">'+count+'ピース'+
  '<input type="number" inputmode="numeric" id="jig-time-'+count+'" min="1" max="300" step="1" required value="'+jigLimit(count,settings)+'">秒</label>';
 display('jigTimes','<section class="labOptions">'+heading('ジグソーパズルの制限時間')+
  '<p>次の試遊から有効　1〜300秒</p>'+
  '<div class="labSeconds">'+field(9)+field(16)+field(25)+'</div>'+
  '<small id="jig-time-status" role="status"></small>'+
  btn('jig-reset','標準に戻す（30・60・90秒）')+
  row(btn('back','検証条件に戻る'),btn('jig-apply','保存','mint'))+'</section>');
}
function jigSetTimes(reset){
 if(!testEdition)return;
 const status=$('jig-time-status'),times={};
 for(const count of [9,16,25]){
  const field=$('jig-time-'+count);
  const seconds=reset?jigDefaults[count]:field.valueAsNumber;
  if(!jigValidTime(seconds)){
   status.textContent=count+'ピースは1〜300の整数にしてください。';
   field.focus();return;
  }
  times[count]=seconds;
 }
 if(reset)delete settings.jigTimes;
 else settings.jigTimes=times;
 for(const count of [9,16,25])$('jig-time-'+count).value=times[count];
 // The currently loaded puzzle can belong to the real save behind the title.
 // Only newly created trial puzzles inherit the changed limit.
 try{
  gameStorage().setItem(config,JSON.stringify(settings));
  status.textContent=reset?'標準に戻しました。':'保存しました。';
 }catch{status.textContent='端末に保存できないため、今回だけ反映します。'}
}

function boxLabel(v){
 const b=v.boxHome;
 if(!b)return '段ボールハウス';
 if(b.phase==='placed')return b.wear===3?'ぼろぼろの別宅':'別宅で遊ぶ';
 if(b.phase==='ordered')return v.day>b.day?'荷物を開ける':'明日お届け';
 if(b.phase==='kit')return 'ハウス再組み立て';
 return 'ニャマゾン';
}
function boxStatus(v){
 const b=v.boxHome;
 if(!b)return '制作可';
 if(b.phase==='placed')return b.wear===3?'ぼろぼろ':'設置済み';
 if(b.phase==='ordered')return v.day>b.day?'配達済み':'注文済み';
 return b.phase==='kit'?'再制作可':'再注文可';
}
function boxPanel(b){
 switch(b.phase){
 case 'ask':return row(btn('box-later','あとで'),btn('box-phone',nyamazonBadge()+'を見る','sun'));
 case 'phone':return '';
 case 'receipt':return row(btn('box-return','部屋に戻る','mint'));
 default:return row('<button disabled>'+({delivery:'開封中',install:'設置中',nap:'検品中',ruin:'……',visit:'別宅で遊んでいます'})[b.phase]+'</button>');
 }
}
function boxCaption(b){
 const t=b.t;
 switch(b.phase){
 case 'install':return '表札も付けたし、今日からここが別宅です。\n部屋のハウスをタップしてみよう。';
 case 'visit':return ['すっぽり。もう寝ちゃった。','下僕「入口、広げてるの？」','下僕「そこは乗るところじゃ……！」'][b.wear];
 case 'ruin':return t<1.6?'おしりをふりふり、狙いを定めて……':t<3.7?'下僕「あーあ、壊しちゃったね。」':t<6.4?'下僕「捨てよう。」':'さっきまでおうちがあった場所を、じっと見ている。';
 case 'ask':return '下僕「……また買ってあげようか？」';
 case 'phone':return '下僕「壊れたおうちは片づけたよ。\n新しいの、買おうか？」';
 case 'receipt':return '注文完了！　明日の朝に届きます。';
 case 'delivery':return t<1.4?'ピンポーン！　ニャマゾンからお届けもの。':t<3.55?'テープをはがす手元を、じーっ。':t<4.65?'下僕「開けるよ？」':'下僕「ちょっと、中身を出させて……」';
 case 'nap':return t<2?'下僕「新しいおうち、どう？」':t<4?'……そっち？':'下僕「そっちかい！」\n配送用の箱で、すやすや。';
 }
}
