// Public topics distributed by NYAIN also appear in the SNS app, but retain
// one original letter. Private conversations stay inside NYAIN.
function socialBulletin(m){
 return bulletinMedia.includes(m.source)||m.data?.kind==='trend'&&!m.data.peer;
}
function bulletinLatest(nyasa=false){
 const letter=unreadLetters(s).find(m=>nyasa?m.source==='nyasa':socialBulletin(m));
 if(!letter)return '';
 const source=nyasa?'':'<small>'+esc(letter.title)+'</small>';
 return btn('inbox-open-'+letter.seq,'<span>'+(nyasa?'未読':'受信箱')+'</span><span>'+source+esc(letterSummary(letter))+'</span> ›','briefLatest');
}
// Route back to the exact source. Letters contain identifiers, not copies of
// the media; always check visibility and ownership again when a page opens.
function readMatchingBulletins(matches){
 const unread=s.inbox?.items.filter(m=>!m.read&&matches(m));
 if(!unread?.length)return true;
 return financeCommit(v=>{
  for(const m of unread)readThread(v,m.thread,m.seq);
 });
}
function bulletinView(item,title,body){
 const when=gameLabel(gameDate(s,item.day));
 const event=item.data?.kind==='post'?(item.source==='nyacktok'||item.id===item.thread+'-first'?'に受信':'に達成'):'';
 display('bulletin','<section class="bulletin">'+heading(esc(title))+
  '<div class="briefDate">'+esc(when)+'　'+item.day+'日目'+event+'</div>'+body+
  btn('inbox','お知らせに戻る','link')+'</section>',
  {key:'letter-'+item.seq,back:phoneSheet||phoneTrail.length?undefined:'inbox',
   privateChat:item.data?.peer===true&&s.company?.peer?.mode==='on',render:()=>openBulletin(item)});
}
function bulletinMissing(item,why='このお知らせの内容は、今は確認できません。'){
 bulletinView(item,'お知らせ','<p>'+why+'</p>');
}
function bulletinPost(item){
 const p=socialPost(s,item.data.post);
 if(!p||p.status!=='public')return bulletinMissing(item,'この作品は削除または非公開になりました。');
 const parts=socialParts(s,p);
 if(parts.some(x=>!x))return bulletinMissing(item,'この作品の素材は見つかりませんでした。');
 const title=esc(socialTitles(s,p)[p.headline]);
 const stats=p.channel===1?'♥ '+socialNumber(bulletinLikes(p.views))+'件のいいね':
  socialNumber(p.views)+(p.channel===3?'回再生':'ビュー');
 bulletinView(item,socialSite(p.channel),
  (item.data.kind==='tv'?(item.data.peer?'<strong>'+esc(item.title)+'「御殿、見ましたよ！」</strong>':'<strong>ニャーチューブ御殿で紹介！</strong>'):'')+
  '<div class="social socialPosted">'+socialStrip(p,parts)+'</div>'+
  '<div class="briefCard"><b>'+p.day+'日目の投稿「'+title+'」</b><strong>'+stats+'</strong>'+
  (p.comment?'<p>「'+esc(p.comment)+'」</p>':'')+'</div>'+
  btn('bulletin-article-'+p.id,'投稿と反響を見る','mint'));
 socialPaint(p,parts);
}
function bulletinMaterial(v,channel){
 return socialSources(v,channel,true).filter(x=>channel===0||x.video);
}
function bulletinTopic(item){
 const {channel,tag}=item.data;
 if(![0,3].includes(channel)||!Number.isInteger(tag)||!bulletinTags[tag])return bulletinMissing(item);
 const flow=s.social,latest=flow?.drafts.findLast(d=>d.channel===channel);
 const full=flow?.drafts.length>=5;
 const material=full?[]:bulletinMaterial(s,channel);
 const medium=channel===3?'動画':'写真';
 const prompts=['買ってきたのは中身のほうです。','そのまま寝ちゃうの？','まだ１時間前ですよ。','その場所、ちょっと貸して。','待ってた？　ごはんを？','今日も何か、見つけました。'];
 const peer=item.data.peer&&s.company?.peer?.spoken&&s.company.peer.mode==='on';
 const topic=peer?'<div class="briefCard"><b>'+esc(item.title)+'</b><p>「'+esc(item.text)+'」</p></div>':
  '<div class="briefCard briefTopic">'+letterIcon(bulletinMedia[channel])+'<strong>＃'+bulletinTags[tag]+'</strong><p>'+prompts[tag]+'</p></div>';
 let tools=latest?btn('bulletin-edit-'+latest.id,latest.left?'編集の続きへ　残り'+latest.left+'分':'完成した下書きを見る','mint'):'';
 if(full)tools+='<small>下書きは５本までです。</small>'+btn('bulletin-drafts','下書き一覧へ');
 else if(material.length)tools+=btn('bulletin-pick-'+channel+'-0',(peer?'投稿用の':'')+medium+'を選ぶ',latest?'':'mint');
 else if(channel===3&&bulletinMaterial(s,0).length)tools+='<small>動画はまだありません。</small>'+btn('bulletin-pick-0-0','写真を選んでニヤッターへ','mint');
 else tools+='<small>「撮影」で'+medium+'を残すと、ここから選べます。</small>'+btn('phoneClose',watchOffice(s)?'仕事に戻る':'部屋に戻る','mint');
 if(peer)tools+=officeButton('photo',companyPeer(s)+'にだけ送る')+btn('phoneClose','またあとで','link');
 const prompt=socialWeek(gameDate(s,item.day))===socialWeek(gameDate(s))?
  socialTopics[tag]+'の'+medium+'を募集中！':'この週のお題は「'+socialTopics[tag]+'」でした。';
 bulletinView(item,peer?'NYAIN':socialSite(channel),topic+
  (peer?'<p>ニャーチューブへは自分で選んだ動画だけ。</p>':'<p>'+prompt+'</p>')+
  (!socialAvailable(s)?'<small>今日は投稿済み。明日からの準備ができます。</small>':'')+tools);
}
function bulletinPicker(channel,index){
 const parts=bulletinMaterial(s,channel),x=parts[index];
 if(!x||s.social?.drafts.length>=5)return activate('inbox');
 const fake={channel,focus:0,hidden:false};
 const move=n=>btn('bulletin-pick-'+channel+'-'+n,n>index?'次へ ›':'‹ 前へ');
 const label=channel===3?'動画':'写真';
 display('bulletin','<section class="bulletin">'+heading(label+'を選ぶ')+
  '<div class="briefDate">'+socialSite(channel)+'　'+(index+1)+' / '+parts.length+'</div>'+
  '<div class="social socialPosted">'+socialStrip(fake,[x])+'</div>'+
  '<p>'+x.day+'日目　'+esc(x.label)+'</p>'+
  (parts.length>1?row(index?move(index-1):'',index<parts.length-1?move(index+1):''):'')+
  btn('bulletin-use-'+channel+'-'+x.ref,'この'+label+'１つで下書きへ','mint')+
  '<small>編集時間は下書きで選べます。</small></section>',
  {key:'choose-'+channel,render:()=>bulletinPicker(channel,index)});
 socialPaint(fake,[x]);
}
function bulletinGoods(item){
 const id=item.data.product;
 if(!bulletinStock(s,id))return bulletinMissing(item,'この商品は注文済みか、すでにお持ちです。');
 const [group,name,cost,caption]=goodsCatalog[id];
 const note=group==='tower'?'大きな箱もついてきます。':group==='bed'?'箱と寝床、どちらがお気に入り？':'届いた箱にもご注目。';
 bulletinView(item,'ニャマゾン','<div class="briefCard"><canvas id="sample-'+id+'" width="78" height="98" aria-hidden="true"></canvas>'+
  '<b>'+name+'</b><p>'+caption+'</p><strong>'+(availableGrant(s,id)?'お祝いで選べます':cost+' コイン')+'</strong></div><p>'+note+'</p>'+
  btn('bulletin-product-'+id,'商品を見てみる','mint'));
 shopArt(id);
}
function bulletinPressPage(item){
 const issue=s.nyasa?.news.find(x=>x.week===item.data.week);
 if(!issue)return bulletinMissing(item,'この号は保存期間を過ぎました。');
 const story=nyStories[issue.story],i=issue.story%5;
 const after=issue.steps?story[4-issue.outcome]:'相場が動いたら、後日談が届きます。';
 const move=s.inbox?.items.findLast(m=>m.data?.kind==='move'&&nyMonday(gameDate(s,m.day))===issue.week&&
  Array.isArray(m.data.changes)&&m.data.changes.some(x=>x?.[0]===i));
 const paper='<div class="nyPress"><i>NYANKEI</i><small>週刊ニャーサ経済ニュース</small></div>';
 const body='<div class="briefCard"><b>'+story[0]+'</b><p>'+story[1]+'<br>'+story[2]+'</p></div>'+
  '<p><b>その後</b>　'+after+'</p><small>関連商品　'+nyFunds[i].name+'</small>'+
  nyBtn('fund-'+i,'100コインの試算を見る','mint')+
  (move?btn('inbox-open-'+move.seq,'その週の保有商品の値動き','link'):nyBtn('guide','はじめてのNYASA','link'));
 bulletinView(item,'経済ニュース',paper+body+'<small>ゲーム内の架空のニュースです。</small>');
}
function bulletinNyasa(item){
 const d=item.data,a=s.nyasa;
 if(!a)return bulletinMissing(item);
 const logo=a.broker?'<span class="nyMini">'+nyLogos[a.broker]+'</span>':'';
 const issuer='<div class="briefIssuer">'+logo+'<small>ゲーム内の架空サービス</small></div>';
 let title='NYASA',body='';
 if(d.kind==='auto'){
  const first=a.trades.find(x=>x[2]==='auto');
  if(!first)return bulletinMissing(item);
  title='初めての積立';
  body='<div class="briefCard"><b>'+nyFunds[first[1]].name+'</b><strong>'+first[7]+' コイン</strong><p>'+
   nyFmt(first[4],8)+'口を買い付けました。</p></div>'+nyBtn('history-0','積立の記録を見る','mint');
 }else if(d.kind==='miss'&&typeof d.ids==='string'&&/^[0-4]{1,5}$/.test(d.ids)){
  title='積立の見送り';
  body='<div class="briefCard"><b>残高不足で３回連続</b>'+[...d.ids].map(i=>'<p>'+nyFunds[i].name+'</p>').join('')+'</div>'+
   '<p>家賃を残して買える分だけ積み立てます。</p>'+nyBtn('plan-'+d.ids,'積立額や優先順位を見る','mint');
 }else if(d.kind==='rent'&&[1,2].includes(d.tier)&&[d.cash,d.total].every(t=>typeof t==='string'&&/^\d+$/.test(t))){
  title='家賃の目安';
  body='<div class="briefCard"><b>家賃'+(d.tier===2?'半年':'３か月')+'分の目安に到達</b><p>手持ちで '+d.cash+'日分<br>投信を含めて '+d.total+'日分</p></div>'+
   '<small>お知らせが届いた日の試算です。</small>'+fireBtn('view-0-0-'+(d.tier-1),'今の家賃で試算する','mint');
 }else if(d.kind==='move'&&Array.isArray(d.changes)&&d.changes.length<=5&&d.changes.every(x=>Array.isArray(x)&&Number.isInteger(x[0])&&nyFunds[x[0]]&&Number.isInteger(x[1]))){
  title='保有商品の値動き';
  const issue=a.news.find(x=>x.week===nyMonday(gameDate(s,item.day)));
  const paper=issue&&d.changes.some(x=>x[0]===issue.story%5)&&s.inbox?.items.find(m=>m.data?.kind==='press'&&m.data.week===issue.week);
  body='<small>この朝の前日比（分配前）</small>'+d.changes.map(([i,n])=>nyBtn('fund-'+i,
   '<span>'+nyFunds[i].name+'</span>　<b>'+bulletinChange(n)+' ›</b>')).join('')+nyBtn('assets','今の保有商品を見る','mint')+
   (paper?btn('inbox-open-'+paper.seq,'この週の経済ニュースを見る','link'):'');
 }else if(d.kind==='month'&&typeof d.month==='string'&&/^\d{4}-\d\d$/.test(d.month)&&['initial','end','put','back','profit'].every(k=>typeof d[k]==='string'&&/^-?\d+$/.test(d[k]))){
  title='月間の運用レポート';
  const numbers=[['月初の評価額',nyFmt(d.initial)],['購入',d.put],['売却・分配の受取',d.back],['月末の評価額',nyFmt(d.end)]];
  const tower=Object.values(goodsCatalog).find(x=>x[0]==='tower'&&BigInt(x[2])*nyScale===BigInt(d.profit));
  body='<div class="briefCard"><b>'+d.month.slice(0,4)+'年'+Number(d.month.slice(-2))+'月の運用損益</b><strong>'+nySigned(BigInt(d.profit))+' コイン</strong>'+
   (tower?'<p>'+tower[1]+'１台分！</p>':'')+'</div>'+
   '<div class="briefNumbers">'+numbers.map(([label,n])=>'<div><span>'+label+'</span><b>'+n+'</b></div>').join('')+'</div>'+
   '<small>評価損益を含みます。手持ちとは別です。</small>'+nyBtn('history-0','取引の記録を見る','mint');
 }else if(d.kind==='profit'&&typeof d.profit==='string'&&/^\d+$/.test(d.profit)){
  title='通算の運用益';
  const profit=BigInt(d.profit);
  const tower=Object.values(goodsCatalog).find(x=>x[0]==='tower'&&BigInt(x[2])*nyScale===profit);
  body='<div class="briefCard"><strong>'+nySigned(profit)+' コイン</strong><p>'+(tower?tower[1]+'１台分！':'お知らせが届いた日の運用益です。')+'</p></div>'+
   '<small>評価益を含みます。手持ちは増えていません。</small>'+nyBtn('assets','損益の内訳を見る','mint');
 }else return bulletinMissing(item);
 bulletinView(item,title,issuer+body);
}
function openBulletin(item){
 const k=item.data?.kind;
 if(item.data?.peer&&s.company?.peer?.mode!=='on')return bulletinMissing(item,'今は私信をお休みしています。');
 if(k==='post'||k==='tv')return bulletinPost(item);
 if(k==='trend')return bulletinTopic(item);
 if(k==='goods')return bulletinGoods(item);
 if(k==='press')return bulletinPressPage(item);
 if(item.source==='nyasa'&&k)return bulletinNyasa(item);
 return bulletinMissing(item);
}
function bulletinAction(id){
 if(!popup.open||menu!=='bulletin'||!Array.from(popup.querySelectorAll('button[data-act]')).some(x=>x.dataset.act===id&&!x.disabled))return;
 const [,op,key,arg]=id.split('-');
 if(op==='product'&&bulletinStock(s,key)){
  shopGroup=goodsSlot(key);shopGrant='';closetBook=false;closetHistory=false;
  return showProduct(key);
 }
 if(op==='article'&&socialPost(s,Number(key))?.status==='public')return socialArticle(Number(key));
 if(op==='edit'&&socialDraft(s,Number(key)))return socialEditor(Number(key));
 if(op==='drafts')return socialDrafts();
 if(op==='pick')return bulletinPicker(Number(key),Number(arg));
 if(op==='use'){
  let draft;
  if(socialCommit(v=>!!(draft=socialCreate(v,Number(key),arg,true))))return socialEditor(draft);
  return;
 }
 return activate('inbox');
}
