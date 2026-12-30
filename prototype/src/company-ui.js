const officeButton=(key,label,style='')=>btn('office-'+key,label,style);
function companyUnread(items,unit){
 const n=items.filter(x=>!x.read).length;
 return n?'　未読 '+n+unit:'';
}
function companyLinks(v){
 const c=v.company;
 if(!c)return '';
 const reports=companyUnread(c.reports,'通'),minutes=companyUnread(c.minutes,'枚');
 const news=[reports&&'日報'+reports,minutes&&'議事録'+minutes].filter(Boolean).join('・');
 const mail=c.peer?.mode==='on'&&c.peer.pending&&!c.peer.read;
 return officeButton('menu','会社の手帳'+(mail?'　私信あり':'')+(news?'<small>'+news+'</small>':''),news||mail?'mint':'');
}
function companyPage(title,body,root=false,render){
 const links=root?row(btn('book','手帳へ','link'),btn('work-menu','仕事へ','link')):
  officeButton('menu','会社の手帳に戻る','link');
 const parent=root&&typeof journalView!=='undefined'&&(menu==='book'||journalView?.bookmark?.owner===s)?' data-phone-back="book"':'';
 display('work','<section class="work office"'+parent+'>'+heading(title)+body+links+btn('back','部屋に戻る','link')+'</section>',root?companyMenu:render);
}
const companyNotes={
 ear:['画面の端から','同僚「片耳だけのご参加、ありがとうございました。次はお顔もぜひ」','次は画面の端にも席を用意する。'],
 box:['備品の箱のゆくえ','同僚「主任の検品が終わりませんね。あの箱、まだありますか？」','空き箱の処分は当面見送る。'],
 key:['三文字の議事録','上司「っっっ、の件ですが。強いご賛同と受け取りました」','議事録の係には専用のキーボードを用意する。'],
 purr:['マイクに入った音','同僚「会議の音、スピーカーの故障かと思いました。喉が鳴ってたんですね」','ゴロゴロは会議の音声に含める。'],
 chair:['立ち会議の理由','同僚「部長の指定席、座り心地が良さそうでしたね。もう一脚、手配しましょうか」','部長がお休みの間、ほかの出席者は立ち会議。'],
 seat:['専用席、満席です','同僚「空き箱があんなに似合う部長、初めて見ました」','部長専用席の箱は捨てない。全員一致で可決。'],
 lap:['席を立てない理由','上司「部長が膝の上なら、休憩は長めに取りましょう」','膝の上でのお昼寝も休憩に含める。'],
 bed:['本日はお休み','同僚「部長のお布団、ふかふかでしたね。私もあそこで休みたいです」','寝床が映っても部長を起こさないこと。'],
 care:['うちの子とひと休み','あの子と過ごせた日。今日はこっちから、遊びに誘ってみようかな。'],
 office:['会社に持っていくもの','出社の日の朝は鞄に空きがあるか確認。小さなお客さんが入っていないかも。'],
 home:['机のまわり','家で仕事をしていたら、猫の通り道が気になった。次は、ここを少し空けてみよう。'],
 promotion:['新しい肩書き','上司「昇進おめでとうございます。引き続き、よろしくお願いします」']
};
function companyMenu(){
 const c=s.company;
 if(!c)return workMenu();
 const p=c.peer,w=workInfo(s);
 const info=w.seen?'社内では '+esc(workCatTitle(w,s.name)):'いつか会議で会えるかな';
 let html='<div class="workTop">'+workBadge()+'<div><b>'+info+'</b><span>今週の会議に '+(c.week?.count??0)+' 回出席</span></div></div>';
 html+='<h3>仕事の思い出</h3>'+
  officeButton('reports','日報'+companyUnread(c.reports,'通')+'　全'+c.reports.length+'通')+
  '<small>ゲームの翌日に1通まで届きます。</small>'+
  officeButton('minutes','週の議事録'+companyUnread(c.minutes,'枚')+'　全'+c.minutes.length+'枚')+
  '<small>猫が会議に出た週の議事録は、<br>翌週の月曜に届きます。</small>';
 if(p?.spoken){
  const notice=p.mode==='pause'?'お休み中':p.mode==='work'?'仕事のみ':p.pending?(p.read?'返信はいつでも':'新着１件'):
   p.stage==='meal'?'食事の約束':companyInvite(s)?'今日の招待':'私信';
  html+='<h3>ふたりのやりとり</h3>'+officeButton('mail','猫好きの'+companyPeer(s)+'　'+notice,'mint')+
   '<small>ゲーム内だけの私信です。日報・議事録には載りません。</small>';
 }
 companyPage('会社の手帳',html,true);
}
// Read the same game day's diary for both the list and the full report.
// Do not add new fields to old saves or infer a visit from today's room.
// Leave more than one page between repeats, even on a run of quiet days.
// Index by the original day so dropping an old report never changes another.
const companyRoutineNotes={
 care:[companyNotes.care,
  ['猫の予定表','次のお休みは何をしよう。まずは、あの子の予定を聞いておかないと。'],
  ['休憩のお手本','休み方なら、あの子に教わるのが一番かもしれない。'],
  ['ふたりの時間','一緒に過ごす時間は、どうしてこんなに短いんだろう。'],
  ['猫語の勉強','「にゃ」の意味がわかる辞書がほしい。できれば、うちの子専用の。'],
  ['特等席の予約','膝の上、いつでも空いてます。ご予約は前足でどうぞ。'],
  ['次の一枚','今度はあくびの瞬間を撮りたい。見てると、こっちも出そう。'],
  ['遊びのお誘い','もし私がじゃらしをくわえて行ったら、遊んでもらえるかな。']],
 office:[companyNotes.office,
  ['帰り道の楽しみ','玄関を開けたら、どんな顔をするかな。帰りはつい早足になる。'],
  ['鞄の中身','忘れ物はないかな。じゃらしは……家に置いておこう。'],
  ['合鍵のかわり','ただいまの声と、鍵の音。どっちで私だとわかるんだろう。'],
  ['お昼の想像','今ごろ、どこで寝てるかな。窓辺に一票。'],
  ['お土産の候補','帰りのお土産、何にしよう。中身より紙袋が喜ばれる気もする。'],
  ['上着の点検','毛取りのローラー、玄関と会社にひとつずつ置こうかな。'],
  ['家まであと少し','猫の足なら、駅から家まで何歩だろう。寄り道が多そうだ。']],
 home:[companyNotes.home,
  ['机の下の特等席','次は、足もとに座布団を置いてみよう。来てくれるかな。'],
  ['空き箱の使い道','机の横に箱を置いたら、キーボードの上は空くかな。'],
  ['音声チェック','マイクのテスト、あの子にも頼みたい。ひと声だけでいいんだけど。'],
  ['午後の席替え','椅子を取られたら、私が猫用ベッドに座るしかないか。'],
  ['机の配置','窓が見える方に机を向けたら、ふたりで外を眺められそう。'],
  ['在宅の休憩室','仕事の合間に顔を見に行ける。たとえ寝顔ばっかりでも。'],
  ['終業の合図','パソコンを閉じる音、あの子には遊びの合図に聞こえるかな。']]
};
function companyReportNote(v,item){
 const kind=item.kind;
 const routine=companyRoutineNotes[kind];
 if(!routine)return companyNotes[kind];
 const prefix=item.day+'日目　';
 const lines=new Set(v.log.filter(line=>line.startsWith(prefix)).map(line=>line.slice(prefix.length)));
 if(kind==='office'){
  const trace=[...lines].find(line=>line.startsWith('ただいま。'));
  if(trace){
   const clues={roll:'布団のしわに１本',pillow:'枕のくぼみ',nap:'まあるい毛の跡',hide:'ふくらんだ服',dash:'ずれたマット',wait:'鍵の音とひと声'};
   const event=typeof watchEvents!=='undefined'&&Object.keys(clues).find(id=>trace==='ただいま。'+watchEvents[id][2]);
   return [clues[event]||'留守番のあとで',esc(trace)];
  }
 }
 if(kind==='care'&&typeof seasonMemories!=='undefined'){
  // A favourite spot can be occupied every morning. Tell that story once
  // in a six-day run, leaving room for the other things the cat did.
  for(const [id,memory] of Object.entries(seasonMemories)){
   const event='季節　'+memory;
   if(!lines.has(event))continue;
   let recent=false;
   for(let i=1;i<6;i++)if(v.log.includes((item.day-i)+'日目　'+event)){recent=true;break}
   if(!recent)return [endings[id],esc(memory)];
  }
 }
 if(kind==='care'&&typeof holidayMemory==='function'){
  const hobbies={read:'本選びは猫まかせ',puzzle:'行方不明の１枚',plane:'箱と飛行機',tv:'猫の好きな番組',
   photo:'選べない写真',sketch:'うちのモデルさん',song:'鼻歌と合いの手',stretch:'ストレッチの先生'};
  for(const [hobby,title] of Object.entries(hobbies)){
   for(const reply of ['watch','join','']){
    const memory=holidayMemory({hobby,reply,mess:hobby==='read'&&!reply});
    if(lines.has(memory))return [title,esc(memory)];
   }
  }
  for(const [quietReason,title] of [['sleep','お昼寝につられて'],['hide','お茶の時間'],['','ごろごろ日和']]){
   const memory=holidayMemory({hobby:'quiet',quietReason});
   if(lines.has(memory))return [title,esc(memory)];
  }
 }
 return routine[(item.day-1)%routine.length];
}
function companyArchive(daily,page){
 const list=(daily?s.company.reports:s.company.minutes).slice().reverse();
 const kind=daily?'reports':'minutes';
 const first=page*6;
 if(first&&first>=list.length)return companyMenu();
 let html=list.length?'':'<p class="workScene">'+(daily?'仕事や猫との時間の続きは、ゲームの翌日のお楽しみ。':
  'Web会議に猫が映ったら、<br>翌週の月曜に議事録が届きます。')+'</p>';
 for(const item of list.slice(first,first+6)){
  const label=daily?companyReportNote(s,item)[0]:esc(item.title)+'の議事録';
  html+=officeButton(daily?'report-'+item.date:'week-'+item.monday,
   '<small>'+(daily?item.date:item.monday+' の週')+(item.read?'':'　未読')+'</small>'+label);
 }
 if(page||list.length>6)html+=row(page?officeButton(kind+'-'+(page-1),'新しい方へ'):'',
   first+6<list.length?officeButton(kind+'-'+(page+1),'前の記録へ'):'');
 // The visible unread count changes after a read. Keep the archive's
 // navigation key stable so Back restores the current page, not a duplicate.
 companyPage(daily?'日報'+companyUnread(list,'通'):'週の議事録',html,false,
  {key:'office-'+kind,render:()=>companyArchive(daily,page)});
}
function companyRead(action){
 const daily=action.startsWith('report-'),key=daily?'reports':'minutes';
 const list=s.company[key],item=list.find(x=>(daily?'report-'+x.date:'week-'+x.monday)===action);
 if(!item)return companyMenu();
 if(!item.read&&!financeCommit(v=>companyChange(v,action)))return;
 const notes=companyReportNote(s,item);
 const words=daily?'<small>'+item.date+' の日報　'+item.day+'日目の続き</small><p class="workScene reportText">'+
  notes[1].split(/(?<=[。、！？])/u).filter(Boolean).map(line=>'<span>'+line+'</span>').join('')+'</p>':
  '<small>'+item.monday+' からの１週間</small><div class="workTop">'+workBadge()+
  '<div><b>会議出席 '+item.count+'回</b><span>居眠り '+item.naps+'回</span></div></div>'+
  '<h3>今週の決定</h3><p class="workScene">'+notes[2]+'</p>';
 const index=list.indexOf(item),page=Math.floor((list.length-1-index)/6);
 // Follow the archive from newest to oldest, wrapping once if necessary.
 // Use the ordinary read action so a failed save leaves the next item unread.
 const next=daily&&(list.slice(0,index).findLast(x=>!x.read)||list.slice(index+1).findLast(x=>!x.read));
 const jump=next?officeButton('report-'+next.date,'次の未読へ','mint'):'';
 companyPage(daily?notes[0]:esc(item.title)+'の議事録',words+jump+officeButton(key+'-'+page,'一覧に戻る'),
  false,daily?{key:'office-report'}:undefined);
}
const peerTexts={
 cat:'この前、画面の端にいた子、今日はどこで寝ていますか？',
 box:'この前の箱、まだありますか？',
 dinner:'おいしいお店、もう少し教えてください。今度のお休み、ふたりで食べに行きませんか？',
 mug:'猫のマグを見つけたんです。あの子にそっくりで、ついふたつも。',
 walk:'今度は猫の話をお休みして、ふたりで散歩しませんか？',
 hello:'お久しぶりです。この前、猫のお菓子を見かけて、思い出しちゃいました。'
};
const peerAnswers={
 cat:'猫の話をしていたら、すっかり猫友達に。今度はおすすめのおもちゃを聞いてみよう。',
 ask:'「好きなお店、ある？」　猫以外の話も、少しずつ。',
 photo:'「いい顔してますね！」　画面の前で、ふたりして目尻を下げた。',
 pass:'「また今度ね」　今回はご縁がなかったみたい。会社ではいつものように挨拶できる。',
 accept:'「うん、行こう」　お休みの日に、ふたりで外で食事をする約束をした。',
 decline:'「今回はやめておくね」　猫の話なら、またいつでも。',
 dine:'ふたりで食事。帰宅したら、よそゆきの服を猫が念入りにくんくん。「おいしい匂い、する？」',
 date:'「次は、デートしませんか」　すぐに返事が届いた。「はい。実は私も、そう言いたくて」',
 friends:'「また猫の話をしようね」　気の合う猫友達ができた。',
 walk:'「ふたりで行きたい」　次の散歩は、いつもより少し遠回りしよう。'
};
function companyInbox(){
 const p=s.company?.peer;
 if(!p?.spoken)return companyMenu();
 if(p.pending&&!p.read&&p.mode==='on'&&!financeCommit(v=>companyChange(v,'read')))return;
 const on=p.mode==='on',gender=companyGender(s);
 let body='<small>ゲーム内の私信'+(gender?'　相手は'+(gender==='female'?'女性':'男性')+'の後輩':'')+'　外部への送信なし</small>';
 if(!on){
  body+='<p class="workScene">'+(p.mode==='work'?'仕事の連絡だけにしています。':'今は私信をお休みしています。')+'</p>'+
   officeButton('resume','私信を再開する');
 }else{
  const tip=s.inbox?.items.findLast(m=>m.data?.peer&&!m.read);
  if(tip)body+=btn('inbox-open-'+tip.seq,esc(tip.text)+'　›','mint');
  if(p.message)body+='<p class="workScene"><small>'+p.sent+'</small>'+peerTexts[p.message]+'</p>';
  if(p.pending){
   if(p.message==='dinner')body+=officeButton('accept','休日にふたりで食事する','sun')+officeButton('decline','食事は断る');
   else if(p.message==='walk')body+=officeButton('walk','ふたりで行きたい','sun');
   else body+=officeButton('ask','好きなお店を聞いてみる');
   body+=officeButton('photo','写真・動画やひと言を送る')+officeButton('cat','猫の話をする','mint')+
    row(officeButton('pass','また今度'),officeButton('later','あとで返事する'));
  }else{
   if(p.share)body+=nyainReceipt(p.share);
   else if(p.answer)body+='<p class="officeReply">'+(p.photo?p.photo+'日目の一枚を見せた。':'')+peerAnswers[p.answer]+'</p>';
   else body+='<p>会議の話から、あの子の話へ。連絡が来たらここに届きます。</p>';
   body+=officeButton('photo','写真・動画やひと言を送る','mint');
   if(p.stage==='meal')body+=(companyRest(s)?officeButton('dine','今日はふたりで食事に行く','sun'):'<p>休日か有休に、ここから食事に行けます。</p>')+
    officeButton('decline','食事の約束を取り消す');
   if(p.answer==='dine')body+=officeButton('date','次はデートに誘う')+officeButton('friends','猫友達のままでいたい');
  }
  if(['friends','meal','close'].includes(p.stage)&&!p.visit)body+=officeButton('invite','別の日に家へ招く');
  body+=officeButton('pause','私信をひと休みする','link');
 }
 if(p.visit)body+='<p>'+p.visit+'日目に家へ招く約束があります。</p>'+
  (companyInvite(s)&&typeof companyVisitLinks==='function'?companyVisitLinks(s):'')+officeButton('cancel','招待を取り消す');
 if(p.mode!=='work')body+=officeButton('confirm','連絡は仕事だけにする','link');
 companyPage('NYAIN　猫好きの'+companyPeer(s),body,false,{privateChat:on,render:companyInbox});
}
function nyainPage(title,body){
 display('work','<section class="work office">'+heading(title)+body+'</section>',{privateChat:true});
}
function nyainLabel(a){
 if(a.source==='camera')return (a.m.mode==='live'?'見守り　':'')+watchTitle(a.m);
 if(a.source==='album')return endings[a.m.id];
 if(a.source==='diary')return '撮影　'+clockMark(a.m.at);
 return photoLabels[a.m.kind]+'　'+clockMark(a.m.clock);
}
function companyChoosePhoto(page,album=false){
 const all=nyainChoices(s),photos=all.filter(x=>(x.source==='album')===album),first=page*4;
 if(first&&first>=photos.length)return companyChoosePhoto(0,album);
 let body=row(officeButton('photo','撮影・手帳',album?'':'mint'),officeButton('guide','あるある図鑑',album?'mint':''));
 if(!photos.length)body+='<p>'+(album?'見つけたしぐさの動画を選べます。':'お部屋で「撮影」すると、ここから写真を選べます。')+'</p>';
 for(const x of photos.slice(first,first+4)){
  body+=officeButton('check-'+x.key,(x.type==='video'?'▶ 動画':'写真')+'　'+x.day+'日目<small>'+esc(nyainLabel(x))+'</small>');
 }
 const key=album?'guide-':'photo-';
 if(page||photos.length>4)body+=row(page?officeButton(key+(page-1),'新しい方へ'):'',
  first+4<photos.length?officeButton(key+(page+1),'前の記録へ'):'');
 nyainPage('NYAIN　添付を１つ選ぶ',body+officeButton('check-none','ひと言だけ送る')+officeButton('mail','トークに戻る','link'));
}
function nyainReplay(e){
 // Reuse the unlocked film renderer, without entering its discovery or
 // sharing flows and without touching the current stage or the global player.
 const film=$('film'),start=performance.now();
 if(!film)return;
 const duration=e.thrill?thrillEnd(e.thrill.kind)-thrillStart(e.thrill.kind):
  e.id==='sakanade'?reverseDuration:e.frames.length*.1;
 function tick(){
  if(!popup.open||$('film')!==film)return;
  const t=((performance.now()-start)/1000)%duration;
  const i=Math.min(e.frames.length-1,Math.floor(t*10)),f=e.frames[i],v=frameState(f,e.day);
  if(e.id==='sakanade'){
   v.catTime=t;v.touch={phase:'reverse',showStrokes:true,bristle:1,timer:t};
  }
  Object.assign(v,{coatId:e.coatId??defaultCoat,previewGender:ownerGender(s),previewAge:e.stage??(s.adoption?'kitten':'adult')});
  withCatStyle(v.coatId,()=>paintAlbumFrame({e,t:e.thrill?thrillStart(e.thrill.kind)+t:t},f,v,i));
  setTimeout(tick,100);
 }
 tick();
}
function nyainCheck(key,line=0){
 const a=nyainChoices(s).find(x=>x.key===key);
 if(!nyainTexts[line]||!a&&key!=='none')return companyChoosePhoto(0);
 let art='',send='share-'+line+'-'+key;
 if(a?.source==='book'){
  art=photoCard(a.m);
  if(!line&&s.company.peer.pending)send='send-'+key;
 }else if(a?.source==='camera')art=watchCanvas(a.m,'nyainClip');
 else if(a?.source==='diary'){
  const image=diaryPicture(null,a.m);
  if(!image)return nyainPage('写真を読み込めませんでした',officeButton('photo','選び直す'));
  art='<img class="watchCanvas" src="'+esc(image)+'" alt="選んだ写真">';
 }else if(a?.source==='album'){
  art='<canvas id="film" class="watchCanvas" width="360" height="360" aria-label="図鑑の動画"></canvas><progress hidden id="elapsed"></progress>';
 }
 const change=a?.source==='album'?'guide':'photo';
 nyainPage('NYAIN　'+companyPeer(s)+'に送る',art+
  '<small>ゲーム内だけ　'+(a?(a.type==='video'?'動画１本':'写真１枚')+'　'+a.day+'日目':'添付なし')+'</small>'+
  nyainTexts.map((text,i)=>officeButton('say-'+i+'-'+key,(line===i?'✓ ':'')+text,line===i?'mint':'')).join('')+
  officeButton(send,'この内容で送る','sun')+row(officeButton(change,'選び直す'),officeButton('mail','やめる')));
 if(a?.source==='camera')watchPreview(a.m,'nyainClip',a.type==='photo',a.m.mode==='live'?.28:1);
 if(a?.source==='album')nyainReplay(a.m);
}
function nyainReceipt(q){
 const sent=q.type==='none'?'':'<br>'+q.day+'日目の'+(q.type==='video'?'動画':'写真');
 const reply=q.roll?'これが例のいもむしですか！':q.type==='video'?'動いてるところ、ずっと見ていたいです。':
  q.type==='photo'?'いい顔してますね！':q.caption===2?'元気そうでよかったです！':'何かありました？';
 return '<p class="officeReply" style="color:#e4fff7">'+nyainTexts[q.caption]+sent+'</p>'+
  (q.due>Date.now()?'<p class="workScene" id="nyainWaiting" data-reply="'+esc(reply)+'　🐾">送信済み</p>':
   '<p class="workScene">'+reply+'　🐾</p>');
}
function companyAction(id){
 const action=id.slice(7);
 if(action==='menu'||action==='later'||!s.company)return companyMenu();
 const page=/^(reports|minutes|photo|guide)(?:-(\d+))?$/.exec(action);
 if(page&&!['photo','guide'].includes(page[1]))return companyArchive(page[1]==='reports',Number(page[2]??0));
 if(action.startsWith('report-')||action.startsWith('week-'))return companyRead(action);
 const p=s.company.peer;
 if(!p?.spoken)return companyMenu();
 if(action==='mail')return companyInbox();
 if(action==='confirm')return companyPage('仕事の連絡だけにする？',
  '<p>今の私信と食事・招待の約束を取り消します。給与や猫との関係はそのままです。</p>'+
  officeButton('work','仕事の連絡だけにする','mint')+officeButton('mail','やめておく'));
 if(action==='invite')return companyPage('何日目に家へ招く？','<p>食事とは別の約束です。当日は玄関で迎えます。</p>'+
  '<div class="workTimes">'+workWeek.map((_,i)=>officeButton('plan-'+(s.day+1+i),(s.day+1+i)+'日目<br>'+workPlan(s,s.day+1+i))).join('')+'</div>'+
  officeButton('mail','私信に戻る'));
 if(/^plan-\d+$/.test(action)){
  const day=Number(action.slice(5));
  return companyPage('招待の確認','<p>'+day+'日目に、猫好きの'+companyPeer(s)+'を家に招きますか？</p>'+
   officeButton('visit-'+day,'この日に招待する','sun')+officeButton('invite','選び直す'));
 }
 if(page&&p.mode==='on')return companyChoosePhoto(Number(page[2]??0),page[1]==='guide');
 if(action.startsWith('check-')&&p.mode==='on')return nyainCheck(action.slice(6));
 const say=/^say-(\d)-(.+)$/.exec(action);
 if(say&&p.mode==='on')return nyainCheck(say[2],Number(say[1]));
 if(action==='dine'){
  const why=housingBlock(s);
  if(why)return companyPage('出かける前に','<p>'+esc(why)+'</p>'+officeButton('mail','私信に戻る'));
 }
 if(financeCommit(v=>companyChange(v,action)))companyInbox();
}
