const privacyButton=(act,label,style='')=>btn('privacy-'+act,label,style);
function privacyLinks(v,d){
 const a=privacyPreview(v,d);
 if(a.kind==='safe')return '';
 const art=a.refs.map((ref,k)=>{
  const n=d.refs.indexOf(ref);
  return '<small>'+((n+1)+'枚目の背景')+'</small><div class="socialStrip privacyPair">'+
   ['このまま','猫だけに寄せる'].map((label,j)=>'<figure><div><canvas id="privacy'+k+'v'+j+'" width="240" height="180"></canvas></div><figcaption>'+label+'</figcaption></figure>').join('')+'</div>';
 }).join('');
 return '<div class="fanNote"><b>家の周りが写っています</b>'+art+
  '<small>切り取りは無料。編集時間も反響の条件も変わりません。</small>'+
  socialButton('crop-'+d.id,'猫だけに寄せる','mint')+
  (a.kind==='read'?privacyButton('menu-'+d.id,'管理会社からの連絡を確認する'):
   a.kind==='confirm'?'<p>このまま公開すると、明日の朝に引っ越しが必要です。転居費は全額自己負担で、家賃も通常どおりです。</p>'+
    privacyButton('cost-'+d.id,'費用を確認する'):privacyButton('publish-'+d.id,'背景を残して投稿する'))+'</div>';
}
function privacyPaint(v,d,parts){
 const refs=privacyPreview(v,d,parts).refs;
 refs.forEach((ref,k)=>{
  const i=d.refs.indexOf(ref),x=parts[i],source=$('socialFrame'+i);
  if(!source)return;
  const f=x.frames[Math.round((x.frames.length-1)*d.focus/2)];
  const px=f?.[0]==='room'?f[2]/360:.5,py=f?.[0]==='room'?(f[3]-32)/360:.5;
  for(let j=0;j<2;j++){
   const canvas=$('privacy'+k+'v'+j);
   if(!canvas)continue;
   canvas.width=source.width;canvas.height=source.height;
   const ctx=canvas.getContext('2d');
   if(j){
    ctx.beginPath();
    ctx.arc(clamp(px,.26,.74)*source.width,clamp(py,.26,.74)*source.height,.26*Math.hypot(source.width,source.height)/Math.SQRT2,0,Math.PI*2);
    ctx.clip();
   }
   ctx.drawImage(source,0,0);
  }
 });
}
function privacyPage(title,html,id=0){
 display('privacy','<section class="estate fan">'+heading(title)+html+
  (id?privacyButton('draft-'+id,'投稿前の見本に戻る','link'):'')+
  row(btn('estate-menu','住まいと家計へ','link'),btn('back','部屋に戻る','link'))+'</section>');
}
function privacyMenu(id=0,message=''){
 const a=s.privacy,stage=a?.stage||'quiet';
 let body=message?'<p class="fanNote">'+esc(message)+'</p>':'';
 if(stage==='quiet')body+='<p>今のところ、管理会社からの連絡はありません。</p>'+
  '<small>認定後、最近７日間に別々の日に出した２作以上で今の家が分かり、それぞれ１万ビューに達すると、次の朝に相談が届きます。投稿前に無料で背景を隠せます。</small>';
 else body+='<p class="fanNote">'+privacyNotice(s)+'</p>';
 if(stage==='unread')body+='<p>連絡を読むまでは保留できます。読むと３回目の朝までが相談期間です。</p>'+
  privacyButton('read-'+id,'連絡を読む　無料','mint');
 if(stage==='read'){
  body+='<p>「こちらの２作をご確認ください。住まいについての問い合わせが続いています」</p>';
  for(const key of a.pair){
   const p=socialPost(s,key);
   const status=p.status==='deleted'?'削除済み':p.status==='private'?'非公開':p.hidden?'背景を切り取り済み':'公開中';
   body+='<div class="fanNote"><b>'+p.day+'日目　'+socialMedia[p.channel].name+'</b><br>'+p.views.toLocaleString('ja-JP')+'ビュー　'+status+
    (p.status==='public'?row(p.hidden?'':privacyButton('crop-'+key+'-'+id,'背景を隠す'),privacyButton('private-'+key+'-'+id,'非公開にする')):'')+'</div>';
  }
  body+='<p>新しい投稿では背景を隠すか、発信を休むと収まります。何度家をのぞいても、眠るまで日数は進みません。</p>'+
   '<small>期間中の新作で背景を残すと、転居が必要です。公開前に費用を確認できます。</small>';
 }
 if(stage==='calm')body+='<p>今の家で暮らしを続けられます。これまでの２作はもう数えません。</p>'+privacyButton('read-'+id,'確認しました');
 if(stage==='reserved')body+='<small>確保した４コインは到着時まで使いません。投稿を消しても転居の予定は残ります。</small>';
 if(stage==='due'){
  const homes=homeIds.slice().sort((x,y)=>residences[x].fee-residences[y].fee);
  body+='<p>４コインを確保済み。準備中は今の家賃が続きます。仕事やお世話はいつもどおりです。</p>'+
   homes.map(home=>{
    const h=residences[home];
    return privacyButton('home-'+home,privacyHomeName(home)+'<small>転居費 '+h.fee+'　追加 '+(h.fee-4)+'　家賃 '+h.rent+'／日</small>','fanItem');
   }).join('');
 }
 if(stage==='moved')body+='<p>新居での暮らしが始まりました。前の家の投稿を見返しても、引っ越しの必要はありません。</p>';
 privacyPage('住まいの相談',body+btn('social-menu','SNSへ'),id);
}
function privacyHomeName(home){
 return (home===homeId(s)?'別の建物の':'')+residences[home].name;
}
function privacyHome(home,room=0){
 if(!privacyDue(s)||!homeIds.includes(home))return privacyMenu();
 const h=residences[home],extra=h.fee-moveReserve(s);
 privacyPage(privacyHomeName(home),'<canvas id="estateArt" width="360" height="246"></canvas>'+
  row(...h.rooms.map((name,index)=>privacyButton('home-'+home+'-'+index,name,index===room?'mint':'')))+
  '<p>'+h.detail+'</p><div class="fanNote">転居費 '+h.fee+'　確保済み '+moveReserve(s)+'<br>追加で必要な額 '+extra+' コイン<br>毎朝の家賃 '+h.rent+' コイン</div>'+
  privacyButton('cost-0-'+home,'支払い元を確認','mint')+privacyButton('menu','ほかの物件を見る','link'));
 const previous=g;
 try{g=$('estateArt').getContext('2d');g.imageSmoothingEnabled=false;drawHomeSection(home,room)}
 finally{g=previous}
}
// A local quote is never a reservation. The final button checks its sources
// again on the draft before either publication or departure can succeed.
let privacyQuote=null;
function privacyFunding(id,home='',sources){
 if(home?!privacyDue(s)||!homeIds.includes(home):!socialDraft(s,id)||s.privacy?.stage!=='read')return privacyMenu();
 const amount=home?residences[home].fee-moveReserve(s):4;
 const pockets=[{id:0,name:'ふだん',coins:wallet(s).coins},...ledgerInfo(s).pockets];
 const limit=p=>Math.min(amount,Number(p.coins));
 const rows=pockets.map(p=>({id:p.id,amount:sources?.find(x=>x.id===p.id)?.amount??(p.id?0:limit(p))}));
 const total=rows.reduce((n,x)=>n+x.amount,0),sns=Math.min(amount,Number(availableSocial(s)));
 const blocked=home?housingBlock(s):'';
 privacyQuote={id,home,amount,sns,rows};
 let body='<div class="fanNote"><b>'+(home?privacyHomeName(home)+'への転居':'背景を残して公開')+'</b><br>'+
  (home?'確保済み '+moveReserve(s)+'　追加で ':'最低 ')+amount+' コイン<br>未使用のSNS収益 '+sns+
  (amount>sns?'　給料や貯金から '+(amount-sns):'')+'</div>';
 if(amount)body+='<small>入金済みのSNS収益を優先します。引き出す財布と金額を選んでください。</small>'+
  pockets.map((p,i)=>{
   const n=rows[i].amount;
   return '<div class="fanWallet"><div>'+esc(p.name)+'<small>残高 '+coinDisplay(p.coins)+'</small></div>'+
    (n?privacyButton('less-'+i,'−１'):'<span></span>')+'<b>'+n+'</b>'+
    (n<limit(p)&&total<amount?privacyButton('more-'+i,'＋１'):'<span></span>')+'</div>';
  }).join('');
 if(home){
  const h=residences[home],left=BigInt(wallet(s).coins)-BigInt(rows[0].amount);
  const pay=workInfo(s).paid,short=BigInt(h.rent)-left-BigInt(pay);
  body+='<p>到着時に '+h.fee+' コインを１回だけ支払います。転居費の補助はありません。</p>'+
   '<div class="fanNote">ふだんの財布に残る額 '+coinDisplay(left)+'<br>翌朝の収入見込み ＋'+pay+'　新居の家賃 −'+h.rent+
   (short>0n?'<br>家賃にあと '+short+' コイン必要です。':'')+'</div>';
 }else body+='<p>公開すると明日の朝に転居が必要です。４コインは到着まで確保し、家賃と買い物には使えません。家賃の免除もありません。</p>';
 if(total<amount)body+='<p>あと '+(amount-total)+' コイン。入金を待つこともできます。</p>';
 else if(blocked)body+='<p>'+esc(blocked)+'</p>';
 else body+=privacyButton('commit',home?(amount?'追加 '+amount+' を確保して':'')+'荷造りへ':'４コインを確保して公開','sun');
 body+=home?privacyButton('menu','ほかの物件を見る'):row(privacyButton('hide-'+id,'猫だけに寄せる','mint'),privacyButton('edit-'+id,'下書きに戻る'));
 privacyPage(home?'転居費を確認':'最後の確認',body,id);
}
function privacyCommit(){
 const q=privacyQuote;
 if(!q)return;
 privacyQuote=null;
 const {id,home,amount,sns,rows}=q,sources=rows.filter(x=>x.amount);
 if(!home){
  if(socialCommit(v=>socialPublish(v,id,Math.random,{confirm:true,sns,sources})))return socialArticle(id,'ゲーム内に投稿し、転居費４コインを確保しました。');
 }else if(financeCommit(v=>privacyDue(v)&&amount===residences[home].fee-moveReserve(v)&&
   sns===Math.min(amount,Number(availableSocial(v)))&&(!amount||reserveMove(v,amount,sources))&&
   beginRelocation(v,home,'privacy'))){
  keys.clear();close();draw(s);hud();return;
 }
 if(menu==='privacy')privacyMenu(id,'残高か条件が変わりました。費用をご確認ください。');
}
function privacyAction(id){
 const [,act,key,other]=id.split('-'),n=Number(key)||0;
 if(act==='menu')return privacyMenu(n);
 if(!popup.open||!['privacy','social'].includes(menu)||
  !Array.from(popup.querySelectorAll('button[data-act]')).some(el=>el.dataset.act===id&&!el.disabled))return;
 if(act==='read'){
  if(financeCommit(privacyRead))privacyMenu(n);
  return;
 }
 if(['private','crop'].includes(act)){
  if(socialCommit(v=>socialVisibility(v,n,act)))privacyMenu(Number(other)||0);
  return;
 }
 if(act==='publish'){
  if(socialCommit(v=>socialPublish(v,n,Math.random,'full')))socialArticle(n,'ゲーム内に投稿しました。');
  return;
 }
 if(act==='home')return privacyHome(key,Number(other)||0);
 if(act==='cost')return privacyFunding(n,other);
 if(act==='draft')return socialPreview(n);
 if(act==='edit')return socialEditor(n);
 if(act==='hide'){
  if(socialCommit(v=>{socialDraft(v,n).hidden=true;return true}))socialPreview(n);
  return;
 }
 if((act==='less'||act==='more')&&privacyQuote){
  const q=privacyQuote;
  q.rows[n].amount+=act==='more'?1:-1;
  return privacyFunding(q.id,q.home,q.rows);
 }
 if(act==='commit')return privacyCommit();
}
