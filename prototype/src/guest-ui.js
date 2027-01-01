const meetingLines=[
 ['しゃがんで、指先をそっと。','その顔、初めて見たんですけど。'],
 ['「会いたかったよ〜！」両手を広げて追いかける。','猫パンチされたのに、うれしそう。'],
 ['ゆっくり瞬き。「にゃあ」「にゃあ？」','今、私の話してた？'],
 ['下僕との話が続く。猫は聞き耳を立てている。','話の途中で、片手でなでなで。'],
 ['「こっち、来るのかな……？」','膝で寝ちゃった。助ける前に一枚だけ。'],
 ['同じ方向によけた。もう一度、同じ方へ。','どっちか動いて。']
];
// The visitor's personality is assigned per household, not per role.
// Use only finished visits. Captions must stay still on redraw and resume.
const guestAgain=[
 ['指先を出して、返事を待っている。','しゃがんだまま、そっと目を細めた。'],
 ['「今日は追いかけないよ！」と前のめり。','両手を広げた。気持ちだけは抱っこ。'],
 ['ゆっくり瞬き。今日は何の話？','「にゃあ？」「にゃあ」通じてる。'],
 ['話の合間に、猫のほうをちらり。','猫も会話に混ざりたいのかな。'],
 ['「あの、膝は空いてませんよ？」','「目が合ったら、来るのかな……」'],
 ['どっちも一歩、横によけた。','お互い、そっと道を譲り合う。'],
 ['席に戻っても、目で猫を追っている。','猫にだけ、こっそり手を振った。'],
 ['はかせ、おもちゃから猫に視線を移した。','メモを片手に、猫の出方を待っている。'],
 ['「ねえ、今日はなでてもいい？」','「あら、いいお顔。こっちを向いて？」']
];
function guestNear(p,a){
 const type=p.type,last=p.history.at(-1),odd=p.count%2;
 if(p.count===1){
  if(type===2)return '窓辺に、ふたり並んだ。';
  if(type===1||type===5)return '少しずつ近づいて、足元でくんくん。';
  return '自分から寄っていった！\n'+(meetingLines[type]?.[1]||'すりすり。');
 }
 // In particular, a repeat visit need not be a repeat approach.
 const lead=last?.result==='flee'?'前は逃げたのに、今日は自分から！':
  last?.result==='slip'?'前は腕を抜けたのに、今日はそばに。':
  last?.result==='hug'?'前に抱っこしてくれた人のそばへ。':
  last?.approached||last?.result==='near'?(odd?'気づけば、いつものふたり。':'今日も自分から寄っていった！'):
  last?.result==='apart'?(last.greeting==='welcome'||last.greeting==='sniff'?'前は玄関まで。今日はすぐそば。':'前は遠くから。今日はすぐそば。'):'自分から寄っていった！';
 const line=a.colleague?(odd?'「写真、先輩にも送りますね」':'「動画より近い……！」'):[
  odd?'……私の膝も空いてますよ？':'その顔、私にも見せてよ。','「動かない。今、絶対動かない」',
  '窓辺の特等席に、ふたり並んでる。','話を続けながら、そっとなでてる。','「あ、膝……動けない……」',
  '足元でくんくん。ふたりとも固まった。','せんせい、口元がゆるんでる。','はかせ、メモを取る手が止まった。','「まあ、毛がついてもいいのよ」'
 ][type];
 return lead+'\n'+line;
}
function guestCuddle(p,a){
 const last=p.history.at(-1);
 let line='腕の中で、ふにゃり。';
 if(last?.result==='hug')line=p.count%2?'抱っこのコツ、覚えたみたい。':'今日も腕の中で、ふにゃり。';
 else if(last?.result==='slip')line='前はするり。今日は腕の中でふにゃり。';
 else if(last?.result==='flee')line='前は逃げたのに、今日は抱っこ。';
 else if(last)line='今日は抱っこまで。力が抜けてる。';
 return line+'\n抱っこ '+a.held.toFixed(1)+' 秒。';
}
const giftLines=['ひと粒、手のひらにのせた。','おやつを持ったまま、もう前のめり。','おやつを出して、じっと待つ。','「あげるのは任せたよ」','恐る恐るひと粒つまんだ。','下僕に渡して、二歩下がる。'];
const giftGreetings=[
 ['「これ、猫ちゃんにどうぞ」','「今日はこれ、気に入るかな？」','「この音、聞こえた？」'],
 ['「ほら、いいもの持ってきたよ！」','「今日のは自信あるんだよね」','「こないだの、気に入ってくれた？」'],
 ['「おみやげ、どっちの手だ？」','「はいはい、袋もあげるよ」','「今日は音を立てずに……あっ」']
];
const inventions=['全自動多関節猫じゃらし','自走式ネズミ追跡装置','電動もぐらたたき','自動変形型キャットトンネル'];
const doorstep=[
 ['「お届けです！」袋からいい匂い。','袋に鼻を寄せて、すんすん。','空いた配達バッグに入ろうとしてる！'],
 ['大きい箱。開けるまで横を離れない。','中身は小さなブラシ。猫はもう箱の中。','中身は猫用ブラシ。配達写真にも猫が！']
];
function guestScene(v,a,intro=''){
 const {i,variant:k}=a,p=visitPerson(v,a),n=p.count,h=guestHomes[homeId(v)],item=guestItem(v,a);
 if(i<=2){
  const line=giftGreetings[i][n===1?0:n%2?2:1];
  return [intro+(n===1?'赤い袋がカサカサ。':'赤い袋がカサッ。')+'\n'+line,item.label+'だ！\n'+giftLines[p.type]];
 }
 if(i===3)return [n>1?(n%2?'「さて、冷蔵庫には何がある？」':'「今日は何を作ろうかねえ」\n大将が袖をまくった。'):'「冷蔵庫、ちょっと借りるよ」\n大将が台所で腕まくり。',item.label+'のできあがり！\n'+(k===3?'味付け前に、猫の分も取り分けてくれた。':'残り物でこの味。洗い物まで終わってる。')];
 if(i===4)return [n%2===0?'「今日は背中からお願いしますわ」':n>1?'バッグから替え芯が３本！\n今日も両腕を広げて待っている。':'玄関からまっすぐ、両腕を広げた。\n「背中もお願いできます？」','「……はいはい、コロコロね。」\n'+(n%2?'背中まで念入りに。':'あ、替えが切れた。')];
 if(i===5)return [(n===1?h[0]+'。':'ご近所さんの手に、'+item.label+'。')+'\n'+(a.door?'「今日は玄関先で失礼！」':item.label==='ナス'?'「今日はちょっと違うよ」':h[1]),
  item.label+'を受け取った。\n'+(homeId(v)==='garden'&&v.house.paper?'「明日、障子紙も届けるよ」':item.label==='ナス'?'きゅうりはひと休みだ。':a.door?'「それじゃ、またね」':h[2])];
 if(i===6)return [n===1?'背筋はぴん。視線だけが猫を追う。':'背筋はぴん。視線はやっぱり猫のほう。',k===0?(n===1?'「か〜わいいでちゅね〜」':n%2?'「今日もおりこうでちゅね」':'「覚えててくれまちたか？」'):k===1?'ポケットからおやつが出てきた！':'かばんから猫じゃらしまで！'];
 if(i===7)return [(n>inventions.length?'改良版・':'')+inventions[k]+'。\n組み立て中の部品に猫が夢中。',['起動した途端、立ち去った。','すっと道を譲った。','電源を切ると穴をのぞいた。','トンネルの箱に入った。'][k]+'はかせは記録中。'];
 return [n%2===0?'「今日は何が入ってると思う？」\nおなじみの紫の袋だ。':'「ふたりに、はい、お土産！」\n紫の袋を差し出された。','猫には高級猫缶、私にはお惣菜。\n'+(a.rare||k%2?'今度は写真を取り出した。':'おそろいの毛布まで！')];
}
function guestNameQuestion(i){return guestNames[i]+'の呼び名は？'}
function guestCaption(v,a){
 const {i,phase:m}=a,p=visitPerson(v,a),type=p.type,name=guestName(v,i);
 if(m==='arrive'){
  if(a.self)return name+(i===2?'「ただいまー！」':i===4?'「お邪魔しますわ！」':'「入るねー！」');
  return a.absent?'ピンポーン！　玄関は静かだ。':'ピンポーン！\nすりガラスの向こうに人影が見える。';
 }
 // Keep the relationship in the first playable scene until the player acts.
 // The 1.35 s entrance and the controls don't wait for the introduction.
 const arrival=name+'が遊びに来た。';
 const intro=i<3&&!a.colleague&&!p.name&&p.count===1&&!a.found&&a.miss<0?arrival:'';
 if(a.entering){
  const comment=fanComment(v,a);
  if(comment)return intro?intro+'\n'+comment:comment;
  if(i===5&&p.count===1&&v.guests.past.length)return '「はじめまして、ご近所の者です」';
  const reaction={welcome:'玄関までお出迎え。',sniff:'足元をくんくん。',ignore:'目が合ったのに、ぷいっ。'}[a.greeting];
  return a.t>=.2&&reaction?arrival+'\n'+reaction:arrival;
 }
 if(sniffDelivery(a)&&a.t<3.35)return a.t<.53?'下僕「検品が終わるまで使えません。」':'';
 if(i===9){
  if(a.missed)return m==='delivery'?'玄関先に不在票が置いてある。':'不在票を取った。送り主は実家だ。';
  if(m==='delivery')return '「ご実家からお届けものです！」\n猫への挨拶が長い。受領印、まだですか？';
  const [item,line]=familyParcels[a.variant];
  return '実家から'+item+'が届いた。\n'+(a.rare?'受領票に肉球がぺたり。':line);
 }
 if(a.missed&&i===10)return m==='delivery'?'ユーバーイーツの袋だ。いい匂いがする。':'料理の袋を受け取った。鼻を寄せて、すんすん。';
 if(a.found&&a.t<.85&&(m==='special'||m==='meet'&&i<3&&!a.gift))return 'いたいた。そろりと出てきた。';
 if(m==='name')return guestNameQuestion(i);
 if(m==='delivery'||m==='delivered')return m==='delivery'?(a.absent?'もう誰もいない。玄関に大きな箱。':doorstep[i-10][0]):
  i===10&&p.count>1&&!a.rare?'もう食卓で待ってる。匂いでわかった？':doorstep[i-10][a.rare?2:1];
 if(m==='special'||m==='after')return guestScene(v,a,intro)[+(m==='after')];
 if(m==='photo')return a.rare?'写真には立派な猫。そっちのお見合い？':'お見合い写真に猫が座った。\n「あら！ あなたもこの子がいいの？」';
 if(m==='return')return p.count>1?'下僕が戻ると、すまし顔。\n……聞こえてますよ。':'下僕が戻ると、背筋がぴん。\nさっきの声、誰？';
 if(m==='hide'){
  if(a.miss>=0)return 'そこにはいない。\n'+['背もたれの陰で、耳がぴくっ。','窓辺で、耳がぴくっ。','布団の端が、もぞもぞ。'][a.spot];
  return (intro?intro+'猫が隠れた！':a.trust&&type===1?'声だけで隠れた！':'玄関の音で隠れちゃった。')+'\nどこかで、もぞもぞ。';
 }
 if(m==='hold')return 'そっと抱っこ。　'+a.t.toFixed(1)+' 秒\n嫌がったら離してあげよう。';
 if(m==='happy')return guestCuddle(p,a);
 if(m==='watch')return a.waitTurn===3?'今度はふたりで、知らんぷり。':
  a.waitTurn===2?'追いかけずに、そっと見守る。':
  a.result==='flee'?'手を引いて、少し離れてみた。':'少し離れて、猫に任せてみよう。';
 if(m==='away')return guestOutcomes[a.result]+(a.held?'　'+a.held.toFixed(1)+' 秒':'')+
  (a.approached?'\nまた来るかな？':'\n少し待ってみる？');
 if(m==='quiet'&&p.history.at(-1)?.approached)return '前は寄っていったけど、今日はここまで。';
 if(m==='quiet')return type===5&&a.trust?'お互い、この距離がちょうどいい。':'今日はこの距離で、お見送り。';
 if(m==='near')return a.waitTurn===3?'知らんぷりしたら、また来た。':
  a.waitTurn===2?'戻ってきた！　そばにはいたいんだね。':guestNear(p,a);
 if(a.colleague&&m==='meet')return p.count===1?'「会議のときより、ずっと近いですね」':
  p.count%2?'「先輩、この子、私を覚えてるかな？」':'「今日はこっちから挨拶してみます」';
 if(m==='meet'&&intro&&!a.gift)return intro+'\n'+meetingLines[type][0];
 const line=p.count>1?guestAgain[type][p.count%2]:
  meetingLines[type]?.[0]||['猫にだけ、小さく手を振った。','電源を切ると、猫が戻ってきた。','「おいで。なでてもいい？」'][i-6];
 return line+
  (a.gift&&i>=3&&i<6?'\n猫用のおやつも。'+giftLines[type]:'');
}
function guestPanel(a){
 const {phase:m,i}=a;
 const b=(id,label,style='mint')=>btn('guest-'+id,label,style);
 if(a.entering||m==='arrive'&&a.self)return '<div class="welcome">カチャッ……</div>';
 if(a.missed&&m==='delivery')return row(b('receive',['不在票を取る','袋を受け取る','箱を開ける'][i-9],'sun'));
 if(i>=9&&m!=='delivered')return row(b(m==='arrive'?'open':'receive',m==='arrive'?(a.absent?'玄関を見る':'出迎える'):i===11?'箱を開ける':'受け取る','sun'));
 if(m==='arrive')return row(b('open','出迎える','sun'));
 if(m==='after'&&i===6)return row(b('back','席に戻る','sun'));
 if(m==='name')return row(b('name','名前を決める','sun'),b('later','いまは決めない',''));
 const main={
  special:b('act',['袋を開ける','袋を開ける','袋を開ける','料理を待つ','コロコロする','受け取る','席を外す','起動する','袋を開ける'][i],'sun'),
  after:a.door?'':i===8&&(a.rare||a.variant%2)?b('photo','写真を見る'):b('meet','猫の様子を見る'),
  photo:b('meet','猫の様子を見る'),return:b('meet','猫の様子を見る'),
  hide:b('0','ソファ')+b('1','窓辺')+b('2','ベッド'),
  meet:b('wait','離れて待つ')+b('hold','抱いてもらう'),
  away:b('wait',a.waitTurn===2?'そっと待つ':a.approached?'もう少し見守る':'離れて待つ'),near:b('hold','抱いてもらう'),hold:b('release','そっと離す','sun')
 }[m];
 const leave=i===9&&['shift','reply'].includes(s.work?.phase)?'仕事に戻る':
  i>=9?'日常に戻る':i===3&&m==='special'?'料理は断って見送る':'見送る';
 return (main?row(main):'')+row(!a.colleague&&i<3?b('name','呼び名',''):'',b('bye',leave,''));
}
// Reuse the scene artwork for visit history, orders and naming, without exposing the cat's reaction.
function nyamazonBadge(){
 return '<canvas class="nyamazonLogo" width="152" height="32" role="img" aria-label="ニャマゾン">ニャマゾン</canvas>';
}
function paintNyamazon(container){
 const logo=container.querySelector?.('canvas.nyamazonLogo');
 if(logo)nyamazonLogo(logo.getContext('2d'),0,0);
}
function guestBadge(i){
 return '<canvas width="32" height="32" aria-hidden="true" data-visitor="'+i+'"></canvas>';
}
function paintGuestBadges(){
 for(const canvas of popup.querySelectorAll?.('canvas[data-visitor]')||[]){
  const i=Number(canvas.dataset.visitor),ctx=canvas.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  if(i>=9)ctx.drawImage(peopleSheet,(i+7)*80,80,32,32,0,0,32,32);
  else ctx.drawImage(peopleSheet,guestColumn(s,i,s.guests.people[i].count%4)*80+15,6,50,50,0,0,32,32);
 }
}
function guestBook(changed=false){
 const first=!s.guests;
 const b=ensureGuests(s);
 // Record a new visitor list or a name before the phone takes its snapshot.
 if(first||changed)save();
 const entries=b.people.map((p,j)=>{
  const last=p.history.at(-1),label=esc(guestName(s,j));
  let title='<span class="visitorName">'+guestBadge(j)+label+'</span>';
  if(j>=10){
   const status=j===11?brushStatus(s):'';
   const order=j===11?nyamazonBadge()+'<span class="brushOrder">猫用ブラシ'+(status?'　'+status:'を注文')+'</span>':guestBadge(j)+label+'で注文';
   title=status?'<span class="brushStatus">'+order+'</span>':
    b.bell?'<button disabled>'+order+'</button>':btn('guest-order'+j,order,'mint');
  }
  return row(title,j<3?btn('guest-edit'+j,'呼び名'):'')+(last?'<p>'+last.day+'日目　'+guestOutcomes[last.result]+'（計'+p.count+'回）</p>':'');
 });
 display('guestBook','<section data-phone-back="guest-care">'+heading('来客の手帳')+(doorPrompt(s)?btn('guest-door','ピンポーン！　玄関へ','sun'):'')+
  heading('注文する')+(b.bell?'<p>玄関の応対が終わると注文できます。</p>':'')+entries.slice(10).join('')+
  heading('実家からの荷物')+entries[9]+
  heading('訪ねてくる人たち')+'<p>２日目から、ときどき遊びに来ます。呼び名はあとから変えられます。</p>'+entries.slice(0,9).join('')+
  b.past.map(h=>'<p>'+residences[h.home].name+'のご近所さん　'+h.person.count+'回訪問　'+h.day+'日目にお別れ</p>').join('')+btn('guest-close','部屋に戻る','link')+'</section>',guestBook);
 paintGuestBadges();paintNyamazon(popup);
}
// The on-screen keyboard can shrink and pan the visible area without
// resizing the page (or its dvh units). Follow it only for guest names.
function fitGuestName(){
 if(menu!=='guestName'||!popup.open)return;
 const view=window.visualViewport;
 const height=view?.height??window.innerHeight;
 if(!height)return;
 popup.style.setProperty('--guest-top',(view?.offsetTop??0)+'px');
 popup.style.setProperty('--guest-height',height+'px');
 const panel=$('guestNamingPanel'),inPhone=popup.classList.contains('inPhone');
 panel.classList.toggle('compact',height<(inPhone?425:370));
 panel.classList.toggle('short',height<(inPhone?280:200));
 panel.classList.toggle('narrow',inPhone&&height<170);
}
for(const event of ['resize','scroll'])window.visualViewport?.addEventListener(event,fitGuestName);
function guestNaming(i){
 const p=s.guests.people[i],left=s.visit?.phase==='name';
 const inPhone=menu==='guestBook'&&popup.classList?.contains('inPhone');
 display('guestName','<div id="guestNamingPanel">'+heading((inPhone?'':guestBadge(i))+(left?guestNameQuestion(i):guestNames[i]+'の呼び名'))+
  '<label for="guestInput">'+(inPhone?guestBadge(i):'')+'名前（12文字まで）</label><input id="guestInput" maxlength="12" autocomplete="off" value="'+esc(p.name)+'"><p id="guestError" role="alert"></p>'+
  btn('guest-save'+i,'決定','sun')+(p.name?btn('guest-reset'+i,'「'+guestNames[i]+'」に戻す'):'')+btn('guest-cancel',left?'いまは決めない':'戻る','link')+'</div>');
 fitGuestName();
 paintGuestBadges();
}
function guestControl(id){
 const a=s.visit;
 if(id==='absent'&&!popup.open&&workDesk(s)&&!s.work.desk.office&&s.guests?.bell?.i===9){
  missFamilyParcel(s);flash('玄関に不在票が届いた。');save();hud();return true;
 }
 if(id==='list'&&canVisit(s))return guestBook();
 if(id==='care'&&menu==='guestBook'&&canVisit(s))return visitMenu();
 if(id==='close'&&menu==='guestBook'){close();return}
 if(['doorstep','door'].includes(id)&&(!popup.open||['careMenu','guestBook'].includes(menu))){
  const q=s.guests?.bell;
  if(!q||!doorPrompt(s)||!startGuest(s,q.i,Math.random,q))return false;
  heardAtDoor.set(s.visit,1);
  if(s.visit.i===9&&['shift','reply'].includes(s.work?.phase))guestStep(s,'open');
  if(popup.open)close();
 }else if(id.startsWith('order')&&menu==='guestBook'){
  if(!orderDelivery(s,+id.slice(5)))return;
  close();
 }else if(id.startsWith('edit')&&menu==='guestBook')return guestNaming(+id.slice(4));
 else if(menu==='guestName'){
  if(id!=='cancel'){
   const name=id.startsWith('reset')?'':$('guestInput').value.trim();
   if((!name&&!id.startsWith('reset'))||!changeGuest(s,+id.at(-1),name)){
    $('guestError').textContent='名前を入力してください。山かっこは使えません。';return;
   }
  }
  if(!a)return guestBook(id!=='cancel');
  close();if(a.phase==='name')endGuest(s);
 }else if(a?.kind==='guest'&&!popup.open){
  if(a.entering||a.phase==='arrive'&&a.self)return;
  if(id==='name'&&a.i<3&&!a.colleague)return guestNaming(a.i);
  if(!guestStep(s,id))return;
  if(!s.visit&&id==='bye'&&a.i===3){
   const dish=guestItem(s,a);
   flash('大将を見送った。'+(dish?.open?'\n'+dish.label+'、ありがとう！':''),3);
   save();hud();return;
  }
  if(!s.visit&&id==='bye'&&!['hide','special'].includes(a.phase)){
   const line=a.i===7?'はかせが帰った途端、梱包紙に大興奮！':a.i===6?(['near','hug'].includes(a.result)?'忘れ物？ 戻ってきて、猫をひとなで。':'忘れ物？ 戻ってきて、猫に手を振った。'):a.i===8?'「また来るわね！」と肩をポンポン。':'';
   if(line){flash(line,3);save();hud();return}
  }
  if(a.phase==='name'&&s.visit)guestNaming(a.i);
  if(id==='act'||id==='receive'||id==='photo')touchSound('brush');
 }else return;
 until=0;save();hud();return true;
}

// A two-bar door chime. The clapper's bright partial dies out before the bar.
function doorChime(repeat=false){
 if(!effectsEnabled())return;
 try{
  audio??=new AudioContext();audio.resume();
  const start=audio.currentTime;
  const strike=(hz,delay,length)=>{
   const t=start+delay;
   for(const [ratio,level,duration] of [[1,.155,length],[2.76,.026,.18]]){
    const bar=audio.createOscillator(),amp=audio.createGain();
    bar.type='sine';bar.frequency.value=hz*ratio;
    amp.gain.setValueAtTime(0,t);
    amp.gain.linearRampToValueAtTime(level,t+.006);
    amp.gain.exponentialRampToValueAtTime(.0001,t+duration);
    bar.connect(amp).connect(gameOutput());playShort(bar,t,duration+.01);
   }
  };
  if(repeat){strike(880,0,.31);strike(880,.2,.31)}
  strike(880,repeat?.4:0,.85);
  strike(659,repeat?.73:.34,1.42);
 }catch{}
}
// Acknowledging the bell or resuming a save must not ring it again.
const heardAtDoor=new WeakMap();
const doorBeat=q=>q.left<=waitAtDoor(q.i)/2?2:1;
function resumeDoorstep(v){
 const q=ensureGuests(v).bell;
 if(q)heardAtDoor.set(q,doorBeat(q));
 if(v.visit?.kind==='guest')heardAtDoor.set(v.visit,1);
 if(v.boxHome?.phase==='delivery')heardAtDoor.set(v.boxHome,1);
}
function doorstepSounds(v){
 const b=v.guests,q=b?.bell,a=v.visit;
 if(q){
  const beat=doorBeat(q);
  if(heardAtDoor.get(q)!==beat){
   heardAtDoor.set(q,beat);
   doorChime();save();
  }
 }else if(b?.gone&&b.gone>3.85&&heardAtDoor.get(b)!==v.day){
  heardAtDoor.set(b,v.day);save();
 }
 if(v.boxHome?.phase==='delivery'&&!heardAtDoor.has(v.boxHome)){
  heardAtDoor.set(v.boxHome,1);doorChime();
 }
 if(a?.kind==='guest'&&a.phase==='arrive'&&!heardAtDoor.has(a)){
  heardAtDoor.set(a,1);
  if(!a.self||a.i!==2)doorChime(a.self&&a.i===4);
 }
}
