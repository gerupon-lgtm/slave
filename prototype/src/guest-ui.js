const meetingLines=[
 ['しゃがんで、指先をそっと。','その顔、初めて見たんですけど。'],
 ['「会いたかったよ〜！」両手を広げて追いかける。','猫パンチされたのに、うれしそう。'],
 ['ゆっくり瞬き。「にゃあ」「にゃあ？」','今、私の話してた？'],
 ['話の途中で、片手でなでなで。','用事があると、あっさり降ろした。'],
 ['「ちょっと、足に何か……！」','膝で寝ちゃった。助ける前に一枚だけ。'],
 ['同じ方向によけた。もう一度、同じ方へ。','どっちか動いて。']
];
const giftLines=['手のひらにおやつをひと粒。','おやつ片手に追いかける。','おやつを出して、じっと待つ。','「これ、猫ちゃんにあげて」','恐る恐るおやつを差し出す。','下僕におやつを渡し、二歩下がる。'];
const inventions=['全自動多関節猫じゃらし','自走式ネズミ追跡装置','電動もぐらたたき','自動変形型キャットトンネル'];
const doorstep=[
 ['猫への挨拶が長い。受領印、まだですか？','玄関でお座り。今日も名前を覚えてた！','受領票に肉球がぺたり。'],
 ['「お届けです！」袋からいい匂い。','袋に鼻を寄せて、すんすん。','空いた配達バッグに入ろうとしてる！'],
 ['大きい箱。開けるまで横を離れない。','中身は小さなブラシ。猫はもう箱の中。','配達完了の写真に、箱の上の猫。']
];
function guestScene(v,a){
 const {i,variant:k,phase:m}=a,p=v.guests.people[i],n=p.count,h=guestHomes[homeId(v)];
 if(i<=2)return ['手土産の袋がカサカサ。',giftLines[p.type]];
 if(i===3)return [['だし巻き卵','角煮','おでん','猫用の味付け前の一品'][k]+'を作る大将。','冷蔵庫の残り物でこの味！\n洗い物まで終わってる。'];
 if(i===4)return [n>1&&n%2?'バッグから替え芯が３本！':'お茶のあと、両腕を広げた。','「……はいはい、コロコロね。」\n'+(n%2?'背中まで念入りに。':'あ、替えが切れた。')];
 if(i===5)return [h[0]+'。\n'+(a.door?'「今日は玄関先で失礼！」':h[1]),
  homeId(v)==='garden'&&v.house.paper?'「障子、破れたの？ 明日、紙を届けるよ」':
  homeId(v)==='house'&&n%3===0?'袋が違う。今日は……ナスだ！':h[2]];
 if(i===6)return ['背筋はぴん。視線だけが猫を追う。',n===1?'「か〜わいいでちゅね〜」':n===2?'ポケットからおやつが出てきた！':'かばんから猫じゃらしまで！'];
 if(i===7)return [(n>1?'改良版・':'')+inventions[k]+'。\n組み立て中の部品に猫が夢中。',['起動した途端、立ち去った。','すっと道を譲った。','電源を切ると穴をのぞいた。','トンネルの箱に入った。'][k]+'はかせは記録中。'];
 return ['猫には高級猫缶、私にはお惣菜。\n'+(n%2?'おそろいの毛布まで！':'「この子、猫大好きなのよ！」'),a.rare?'写真には立派な猫。そっちのお見合い？':n%2?'猫をなでて、私の肩もポンポン。':'お見合い写真に猫が座った。\n「あら！ あなたもこの子がいいの？」'];
}
function guestCaption(v,a){
 const {i,phase:m}=a,p=v.guests.people[i],type=p.type,name=guestName(v,i);
 if(m==='arrive'&&i===5&&p.count===1&&v.guests.past.length)return '「はじめまして、ご近所の者です」';
 if(m==='arrive')return (a.absent?'置き配の通知。':'ピンポーン！')+'\n'+name+(a.absent?'から荷物だ。':'が来た。');
 if(m==='name')return 'さっきの'+guestNames[i]+'、名前なんだったっけ？';
 if(m==='delivery'||m==='delivered')return m==='delivery'?(a.absent?'もう誰もいない。玄関に大きな箱。':doorstep[i-9][0]):
  i===10&&p.count>1&&!a.rare?'もう食卓で待ってる。匂いでわかった？':doorstep[i-9][a.rare?2:1];
 if(m==='special'||m==='after')return guestScene(v,a)[+(m==='after')];
 if(m==='return')return '下僕が戻ると、背筋がぴん。\nさっきの声、誰？';
 if(m==='hide')return (a.miss>=0?'そこにはいない。':a.trust&&type===1?'声だけで隠れた！':'あれ、どこに隠れた？')+'\n'+['背もたれの陰がもぞもぞ。','段ボールがカサカサ。','枕の横に、耳がふたつ。'][a.spot];
 if(m==='hold')return 'そっと抱っこ。　'+a.t.toFixed(1)+' 秒\n嫌がったら離してあげよう。';
 if(m==='happy')return '腕の中で、ふにゃり。\n抱っこ '+a.held.toFixed(1)+' 秒。';
 if(m==='watch')return '少し離れて、猫に任せてみよう。';
 if(m==='away')return guestOutcomes[a.result]+(a.held?'　'+a.held.toFixed(1)+' 秒':'')+'\n少し待ってみる？';
 if(m==='quiet')return type===5&&a.trust?'お互い、この距離がちょうどいい。':'今日はこの距離で、お見送り。';
 if(m==='near'&&type===2)return 'ふたり並んで、窓の外を見ている。';
 if(m==='near')return '自分から寄っていった！\n'+(meetingLines[type]?.[1]||'すりすり。');
 return (meetingLines[type]?.[0]||['猫にだけ、小さく手を振った。','もう梱包紙で遊んでる。','「あら、ごきげんよう！」'][i-6])+
  (a.gift&&i>=3&&i<6?'\n'+giftLines[type]:'');
}
function guestPanel(a){
 const {phase:m,i}=a;
 const b=(id,label,style='mint')=>btn('guest-'+id,label,style);
 if(i>=9&&m!=='delivered')return row(b(m==='arrive'?'open':'receive',m==='arrive'?(a.absent?'玄関を見る':'出迎える'):i===11?'箱を開ける':'受け取る','sun'));
 if(m==='name')return row(b('name','名前を決める','sun'),b('later','いまは決めない',''));
 const main={
  arrive:b('open',a.absent?'玄関を見る':'出迎える','sun'),
  special:b('act',['手土産を見る','手土産を見る','手土産を見る','台所をのぞく','コロコロする','話を聞く','席を外す','起動する','贈り物を見る'][i],'sun'),
  after:i===6?b('back','席に戻る'):a.door?'':b('find','猫を探す'),
  return:b('find','猫を探す'),
  hide:b('0','ソファ')+b('1','箱')+b('2','ベッド'),
  meet:b('wait','離れて待つ')+b('hold','抱いてもらう','sun'),
  away:b('wait','離れて待つ'),near:b('hold','抱いてもらう'),hold:b('release','そっと離す','sun')
 }[m];
 return (main?row(main):'')+row(i<3?b('name','呼び名',''):'',b('bye',i>=9?'日常に戻る':'見送る',''));
}
function guestBook(){
 const b=ensureGuests(s),i=atDoor(s);
 const entries=b.people.map((p,j)=>{
  const last=p.history.at(-1),label=esc(guestName(s,j));
  const title=j===5&&s.day<b.next?'<button disabled>ご近所さん　あと'+(b.next-s.day)+'日</button>':btn('guest-invite'+j,label+(j>=9?'を頼む':'を招く'),'mint');
  return row(title,j<3?btn('guest-edit'+j,'呼び名'):'')+(last?'<p>'+last.day+'日目　'+guestOutcomes[last.result]+'（計'+p.count+'回）</p>':'');
 });
 display('guestBook',heading('来客と配達')+(i>=0?btn('guest-invite'+i,'ピンポーン！　玄関へ','sun'):'')+
  '<p>名前はあとから変えられます。</p>'+entries.slice(0,9).join('')+heading('玄関先で受け取る')+entries.slice(9).join('')+
  b.past.map(h=>'<p>'+residences[h.home].name+'のご近所さん　'+h.person.count+'回訪問　'+h.day+'日目にお別れ</p>').join('')+btn('guest-close','部屋に戻る','link'));
 save();
}
function guestNaming(i){
 const p=s.guests.people[i],left=s.visit?.phase==='name';
 display('guestName',heading(left?'さっきの'+guestNames[i]+'、名前なんだったっけ？':guestNames[i]+'の呼び名')+
  '<label>名前（12文字まで）<input id="guestInput" maxlength="12" autocomplete="off" value="'+esc(p.name)+'"></label><p id="guestError"></p>'+
  btn('guest-save'+i,'決定','sun')+(p.name?btn('guest-reset'+i,'「'+guestNames[i]+'」に戻す'):'')+btn('guest-cancel',left?'いまは決めない':'戻る','link'));
}
function guestControl(id){
 const a=s.visit;
 if(id==='list'&&canVisit(s))return guestBook();
 if(id==='close'&&menu==='guestBook'){close();return}
 if(id==='door'&&menu==='careMenu'){
  if(!startGuest(s,atDoor(s)))return;
  close();sound(720);
 }else if(id.startsWith('invite')&&menu==='guestBook'){
  if(!startGuest(s,+id.slice(6)))return;
  close();sound(720);
 }else if(id.startsWith('edit')&&menu==='guestBook')return guestNaming(+id.slice(4));
 else if(menu==='guestName'){
  if(id!=='cancel'){
   const name=id.startsWith('reset')?'':$('guestInput').value.trim();
   if((!name&&!id.startsWith('reset'))||!changeGuest(s,+id.at(-1),name)){
    $('guestError').textContent='名前を入力してください。山かっこは使えません。';return;
   }
  }
  if(!a)return guestBook();
  close();if(a.phase==='name')endGuest(s);
 }else if(a?.kind==='guest'&&!popup.open){
  if(id==='name'&&a.i<3)return guestNaming(a.i);
  if(!guestStep(s,id))return;
  if(!s.visit&&id==='bye'){
   const line=a.i===7?'はかせが帰った途端、梱包紙に大興奮！':a.i===6?'忘れ物？ 戻ってきて、猫をもうひとなで。':a.i===8?'「また来るわね！」と肩をポンポン。':'';
   if(line){flash(line,3);save();hud();return}
  }
  if(a.phase==='name'&&s.visit)guestNaming(a.i);
  if(id==='act'||id==='receive')touchSound('brush');
 }else return;
 until=0;save();hud();
}
