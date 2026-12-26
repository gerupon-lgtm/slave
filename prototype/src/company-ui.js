const officeButton=(key,label,style='')=>btn('office-'+key,label,style);
function companyLinks(v){
 const c=v.company;
 if(!c)return '';
 const news=c.reports.some(r=>!r.read)||c.minutes.some(r=>!r.read);
 const mail=c.peer?.mode==='on'&&c.peer.pending&&!c.peer.read;
 return officeButton('menu','会社の手帳'+(news?'　新着':'')+(mail?'　私信あり':''),'mint');
}
function companyPage(title,body,root=false){
 const links=root?row(btn('book','手帳へ','link'),btn('work-menu','仕事へ','link')):
  officeButton('menu','会社の手帳に戻る','link');
 display('work','<section class="work office">'+heading(title)+body+links+btn('back','部屋に戻る','link')+'</section>');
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
 const count=items=>items.some(x=>!x.read)?'　未読あり':'';
 html+='<h3>仕事の思い出</h3>'+officeButton('reports','日報　'+c.reports.length+'通'+count(c.reports))+
  officeButton('minutes','週の議事録　'+c.minutes.length+'枚'+count(c.minutes))+
  '<small>現実の翌日に１話まで。猫が会議に出た週は、翌週の月曜に議事録が届きます。</small>';
 if(p?.spoken){
  const notice=p.mode==='pause'?'お休み中':p.mode==='work'?'仕事のみ':p.pending?(p.read?'返信はいつでも':'新着１件'):
   p.stage==='meal'?'食事の約束':companyInvite(s)?'今日の招待':'私信';
  html+='<h3>ふたりのやりとり</h3>'+officeButton('mail','猫好きの'+companyPeer(s)+'　'+notice,'mint')+
   '<small>ゲーム内だけの私信です。日報・議事録には載りません。</small>';
 }
 companyPage('会社の手帳',html,true);
}
function companyArchive(daily,page){
 const list=(daily?s.company.reports:s.company.minutes).slice().reverse();
 const kind=daily?'reports':'minutes';
 const first=page*6;
 if(first&&first>=list.length)return companyMenu();
 let html=list.length?'':'<p class="workScene">'+(daily?'仕事や猫との時間の続きは、現実の翌日のお楽しみ。':
  'Web会議に猫が映った週の記録を、現地の月曜にまとめます。')+'</p>';
 for(const item of list.slice(first,first+6)){
  const label=daily?companyNotes[item.kind][0]:esc(item.title)+'の議事録';
  html+=officeButton(daily?'report-'+item.date:'week-'+item.monday,
   '<small>'+(daily?item.date:item.monday+' の週')+(item.read?'':'　未読')+'</small>'+label);
 }
 if(page||list.length>6)html+=row(page?officeButton(kind+'-'+(page-1),'新しい方へ'):'',
   first+6<list.length?officeButton(kind+'-'+(page+1),'前の記録へ'):'');
 companyPage(daily?'日報　直近30通':'週の議事録',html);
}
function companyRead(action){
 const daily=action.startsWith('report-'),key=daily?'reports':'minutes';
 const list=s.company[key],item=list.find(x=>(daily?'report-'+x.date:'week-'+x.monday)===action);
 if(!item)return companyMenu();
 if(!item.read&&!financeCommit(v=>companyChange(v,action)))return;
 const notes=companyNotes[item.kind];
 const words=daily?'<small>'+item.date+' の日報　'+item.day+'日目の続き</small><p class="workScene">'+notes[1]+'</p>':
  '<small>'+item.monday+' からの１週間</small><div class="workTop">'+workBadge()+
  '<div><b>会議出席 '+item.count+'回</b><span>居眠り '+item.naps+'回</span></div></div>'+
  '<h3>今週の決定</h3><p class="workScene">'+notes[2]+'</p>';
 const page=Math.floor((list.length-1-list.indexOf(item))/6);
 companyPage(daily?notes[0]:esc(item.title)+'の議事録',words+officeButton(key+'-'+page,'一覧に戻る'));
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
  if(p.message)body+='<p class="workScene"><small>'+p.sent+'</small>'+peerTexts[p.message]+'</p>';
  if(p.pending){
   if(p.message==='dinner')body+=officeButton('accept','休日にふたりで食事する','sun')+officeButton('decline','食事は断る');
   else if(p.message==='walk')body+=officeButton('walk','ふたりで行きたい','sun');
   else body+=officeButton('ask','好きなお店を聞いてみる');
   body+=officeButton('photo','写真を見せる')+officeButton('cat','猫の話をする','mint')+
    row(officeButton('pass','また今度'),officeButton('later','あとで返事する'));
  }else{
   if(p.answer)body+='<p class="officeReply">'+(p.photo?p.photo+'日目の一枚を見せた。':'')+peerAnswers[p.answer]+'</p>';
   else body+='<p>会議の話から、あの子の話へ。連絡が来たらここに届きます。</p>';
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
 companyPage('猫好きの'+companyPeer(s)+'から',body);
}
function companyChoosePhoto(page){
 const photos=companyPhotos(s),first=page*4;
 if(first&&first>=photos.length)return companyInbox();
 let body='<p>見せる写真を１枚選んでください。</p>';
 if(!photos.length)body='<p>今は写真がありません。手帳に貼った写真と「今日の一枚」から選べます。</p>';
 for(const [key,m] of photos.slice(first,first+4)){
  body+=officeButton('check-'+key,m.day+'日目　'+photoLabels[m.kind]+'　'+clockMark(m.clock));
 }
 if(page||photos.length>4)body+=row(page?officeButton('photo-'+(page-1),'新しい方へ'):'',
  first+4<photos.length?officeButton('photo-'+(page+1),'前の写真へ'):'');
 companyPage('ゲーム内の写真',body+officeButton('mail','私信に戻る'));
}
function companyAction(id){
 const action=id.slice(7);
 if(action==='menu'||action==='later'||!s.company)return companyMenu();
 const page=/^(reports|minutes|photo)(?:-(\d+))?$/.exec(action);
 if(page&&page[1]!=='photo')return companyArchive(page[1]==='reports',Number(page[2]??0));
 if(action.startsWith('report-')||action.startsWith('week-'))return companyRead(action);
 const p=s.company.peer;
 if(!p?.spoken)return companyMenu();
 if(action==='mail')return companyInbox();
 if(action==='confirm')return companyPage('仕事の連絡だけにする？',
  '<p>今の私信と食事・招待の約束を取り消します。給与や猫との関係はそのままです。</p>'+
  officeButton('work','仕事の連絡だけにする','mint')+officeButton('mail','やめておく'));
 if(action==='invite')return companyPage('何日目に家へ招く？','<p>食事とは別の約束です。当日は玄関で迎えます。</p>'+
  '<div class="workTimes">'+workWeek.map((_,i)=>officeButton('plan-'+(s.day+1+i),(s.day+1+i)+'日目<br>'+workWeek[(s.work.slot+1+i)%7])).join('')+'</div>'+
  officeButton('mail','私信に戻る'));
 if(/^plan-\d+$/.test(action)){
  const day=Number(action.slice(5));
  return companyPage('招待の確認','<p>'+day+'日目に、猫好きの'+companyPeer(s)+'を家に招きますか？</p>'+
   officeButton('visit-'+day,'この日に招待する','sun')+officeButton('invite','選び直す'));
 }
 if(page)return companyChoosePhoto(Number(page[2]??0));
 if(action.startsWith('check-')){
  const key=action.slice(6),pair=companyPhotos(s).find(([k])=>k===key);
  if(!pair)return companyInbox();
  return companyPage('この一枚を見せる？',photoCard(pair[1])+'<small>ゲーム内の相手だけに見せます。手帳の写真はそのままです。</small>'+
   officeButton('send-'+key,'この写真を見せる','sun')+officeButton('photo','選び直す'));
 }
 if(action==='dine'){
  const why=housingBlock(s);
  if(why)return companyPage('出かける前に','<p>'+esc(why)+'</p>'+officeButton('mail','私信に戻る'));
 }
 if(financeCommit(v=>companyChange(v,action)))companyInbox();
}
