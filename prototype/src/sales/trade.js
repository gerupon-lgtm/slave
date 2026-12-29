const trade=(()=>{
// Volumes are in hundreds. The shop determines the initial order. In some
// briefs no quantity can cover preparation, even at the customer's limit.
const briefs=[
 // shop, preparation, maximum quantity, single-store price ceiling
 [0,15,20,3],[1,12,15,2],[2,17,20,2],[1,17,15,3],[0,18,15,2],
 [2,24,20,3],[1,19,20,2],[2,22,20,2],
 [0,16,15,3],[1,23,20,2],[2,27,20,3],[0,21,20,2]
];
const prior=saved?.special;
const bakeries=['小麦堂','麦の家','麦日和'];
const briefCount=[5,8,12][opts.level]||5;
const repeatDeals=briefs.map((_,i)=>i).filter(i=>i<briefCount&&bakeries[briefs[i][0]]===opts.reorder);
const deal=Number.isInteger(prior?.deal)&&briefs[prior.deal]?prior.deal:
 opts.legacy||prior?0:repeatDeals.length?repeatDeals[(opts.seed>>>0)%repeatDeals.length]:(opts.seed>>>0)%briefCount;
const [shop,fixed,max,cap]=briefs[deal],store=bakeries[shop],base=shop===2?15:10;
const unit=1,standard=3,limit=n=>n===base?cap:2,allowed=n=>n>=base&&n<=max;
const count=n=>(n*100).toLocaleString('ja-JP'),cash=n=>n+' コイン',signed=n=>n>0?'＋'+n:n<0?'−'+(-n):'±０';
const best=Math.max(base*(cap-unit),max*(2-unit))-fixed;
let price=2,qty=base,attempts=0,tally=base,screen='start',from='request',heard=false;
const profit=(rate=price)=>qty*(rate-unit)-fixed,score=n=>n>0?3:n<0?-2:1;
const brief=opts.reorder?store+'からご指名です。<br>またチラシを頼みたいそうです。':store+'から注文の相談です。<br>開店チラシ、'+count(base)+'枚。';
const btn=(id,title,cls='',attr='')=>'<button type="button" data-action="'+id+'" class="'+cls+'" '+attr+'>'+title+'</button>';
const row=(...x)=>'<div class="row">'+x.join('')+'</div>',cta=(...x)=>'<div class="ctas">'+x.join('')+'</div>';
const card=(t,mark,x,klass='')=>'<div class="paper '+klass+'"><div class="top"><span>'+t+'</span><span class="pill">'+mark+'</span></div>'+x+'</div>';
const line=(k,v,style='',cl='')=>'<div class="apart '+cl+'"><span>'+k+'</span><b class="'+style+'">'+v+'</b></div>';
const note=(t,ok=false)=>'<div class="banner '+(ok?'ok':'')+'">'+t+'</div>';
const detail=(t,style='')=>'<div class="detail '+style+'">'+t+'</div>';
const pair=(a,b,c,d,cl='terms')=>'<div class="'+cl+'"><div>'+a+'<b>'+b+'</b></div><div>'+c+'<b>'+d+'</b></div></div>';
const selects=(id,options,render,sel)=>'<div class="pick">'+options.map(n=>btn(id+'-'+n,render(n),'',
 'aria-pressed="'+(sel===n)+'"'+(id==='q'&&(n<base||heard&&n>max)?' disabled':''))).join('')+'</div>';
const stamp='<div class="seal"><svg viewBox="0 0 40 32" fill="currentColor"><ellipse cx="5" cy="13" rx="4" ry="6" transform="rotate(-20 5 13)"/><ellipse cx="14" cy="6" rx="4" ry="6"/><ellipse cx="26" cy="6" rx="4" ry="6"/><ellipse cx="35" cy="13" rx="4" ry="6" transform="rotate(20 35 13)"/><path d="M9 23Q20 7 31 23C38 34 23 29 20 29S2 34 9 23Z"/></svg>'+(opts.manager?'承認':'成約')+'</div>';
function priceTerms(){
 const list=standard*qty,quote=price*qty,diff=list-quote;
 const rate='約'+(Math.abs(standard-price)/standard*100).toFixed(1)+'％';
 const summary=price===standard?'標準価格どおり':price<standard?rate+'引き':rate+'増し';
 const paper=qty*unit,totalCost=fixed+paper;
 return {list,quote,diff,summary,totalCost,paper}
}
function show(id){
 const prev=screen;
 const amount=profit(),t=signed(score(amount)),ready=!!(qty&&price);
 if(id==='result')complete(score(amount),'会社の利益 '+signed(amount)+' コイン',
  {qty:qty*100,price,shop,outcome:amount>0?'win':amount<0?'loss':'partial'});
 if(id==='skipped')complete(best<0?3:0,'受注を見送り',{outcome:best<0?'win':'neutral'});
 if(id==='expired')complete(-1,'時間切れ・契約なし',{outcome:'timeout'});
 if(id==='no'&&attempts>=3)complete(0,'商談不成立',{outcome:'neutral'});
 screen=id;
 let title='価格交渉',person=opts.manager?'後輩（店長の伝言）':store+'の店長',quote='',content='',scene='meet',mood='';
 const cmp=priceTerms(),units=qty?count(qty)+'枚':'未選択';
 const manager=opts.manager,ending=manager?'承認の結果':'商談終了';
 const msg=(a,b,c)=>{title=a;person=b;quote=c};
 const marginLine=()=>line('見込み利益',signed(amount)+' コイン',amount<0?'loss':'hi','divider profit');
 const figures=(label='見積額')=>'<div class="figures" aria-live="polite"><div class="sale"><b><span>'+label+'</span>'+(ready?cash(cmp.quote):'—')+'</b>'+
  (id==='offer'?'<b class="'+(ready&&amount<0?'loss':'hi')+'">利益 '+(ready?signed(amount)+' コイン':'—')+'</b>':
   '<small>'+(cmp.diff===0?'標準価格どおり':'標準'+cmp.list+'コインの'+cmp.summary)+'</small>')+'</div>'+
  '<div class="costLine"><b><span>原価</span>'+(qty?cash(cmp.totalCost):'—')+'</b><small>準備代 <strong>'+fixed+'</strong>＋紙・インク代 <strong>'+(qty?cmp.paper:'—')+'</strong></small></div></div>';
 const pairButtons=(a,b,c,d)=>cta(btn(a,b,'sun'),btn(c,d,'subtle'));
 const finished=()=>cta(btn('back','仕事に戻る','sun'));
 if(id==='request'||id==='plea'){
  const first=id==='request';
  if(first)msg(opts.manager?'承認の相談':'商談開始',person,opts.reorder?'先日は助かりました！<br>100枚２コインでどうです？':'駅前店で配りたいんです。<br>100枚２コインでどうでしょう？');
  else{mood='plea';msg('店長のお願い',person,'長いお付き合いじゃないですか。<br>次の注文でお返ししますから…！')}
  const total='<div class="totalSub"><span>'+units+'　100枚'+price+'コイン</span><small>標準 ３コイン</small></div>';
  content=card(first?'開店チラシ':'今回のご注文','駅前店',total+figures(first?'希望額':'見積額')+marginLine(),'finalBill')+
   (first?cta(btn('listen',manager?'ほかの店舗の予定を聞く':'ほかの店舗でも配りますか？','sun'),row(btn('offer','条件を変える'),btn('plea','このまま進む'))):
    cta(btn('joint',manager?'後輩に再提案を頼む':'枚数と単価を変えて再提案','sun'),row(btn('acceptloss',manager?'赤字で承認する':'赤字で契約する'),btn('pass','見送る'))));
 }else if(id==='listen'){
  mood='idea';msg('聞き取り',person,'実は、本店でも配る予定です。<br>同じデザインでいいですよ。');
  const more=count(max-base);
  content=card('開店チラシ','２店舗分',line('駅前店',count(base)+' 枚')+line('本店',(max-base>5?'500〜':'')+more+' 枚')+line('合計','最大 '+count(max)+' 枚','hi','divider profit'))+
   pairButtons('both','２店舗分をまとめて見積もる','single','駅前店だけで交渉する');
 }else if(id==='offer'){
  const prompt=from==='single'?'駅前店の希望は'+count(base)+'枚。<br>単価を相談しよう。':
   from==='both'?'２店舗で最大'+count(max)+'枚。<br>何枚を、いくらで提案しよう？':'何枚を、いくらで提案しよう？';
  const proposal=qty===base?'駅前店だけで、':heard?'２店舗分をまとめて、':'ほかのお店の分もまとめませんか？';
  const message=ready?proposal+'<br>'+units+'を100枚'+price+'コインで。':
   !qty&&!price?prompt:!price?'100枚あたりの単価を決めよう。':'何枚なら引き受けられるかな？';
  if(from==='capacity'&&!qty)msg('枚数の相談',person,'本店と合わせても'+count(max)+'枚までです。<br>枚数を変えてもらえますか？');
  else msg(manager?'見積もりの相談':'価格交渉','下僕',message);
  content=card('注文数','提案　'+(attempts+1)+' / 3',
   selects('q',[10,15,20],n=>count(n)+'枚',qty)+
   '<div><div class="h">100枚あたり<small>社内標準 ３コイン'+(price&&price!==standard?'　'+cmp.summary:'')+'</small></div>'+selects('p',[2,3,4],n=>n+' コイン',price)+'</div>'+
   figures(),'offerRates')+cta(btn('send',manager?'後輩に提案を頼む':'提案する','sun',ready?'':'disabled'),btn('pass','見送る','subtle'));
 }else if(id==='agree'){
  mood='accept';
  msg(manager?'承認の確認':'契約の確認',person,qty>base?'本店の分も一緒にお願いします！':price===3?'急ぎなので、今回はその単価で！':'助かります！　それでお願いします。');
  content='<div class="paper estimate">'+
   '<div class="letterhead"><strong>'+store+'<span>御中</span></strong><b>御見積書</b></div>'+
   '<div class="bodyRows"><div class="itemRow"><span>開店チラシ印刷</span><b>'+units+'</b></div>'+
   '<div class="itemRow rateRow"><span>単価</span><b>100枚あたり '+price+'コイン</b></div></div>'+
   '<div class="sumDue"><span>合計</span><strong>'+cmp.quote+'<small>コイン</small></strong></div></div>'+
   pairButtons('result',manager?'この見積もりを承認':'この条件で契約する',attempts===3?'pass':'change',attempts===3?'見送る':manager?'後輩に再提案を頼む':'再交渉する');

 }else if(id==='learn'){
  const margin=price-unit,rem=tally*margin-fixed;
  scene='report';mood='idea';
  const n=fixed*100/margin,scale=Math.max(2000,Math.ceil(n/500)*500+500);
  const pc=n/scale*100,fill=tally*10000/scale,l=Math.min(fill,pc),r=Math.max(0,fill-pc);
  const threshold=n.toLocaleString('ja-JP')+'枚';
  msg('損益分岐点','上司','今回の単価は100枚'+price+'コイン。<br>紙代などを引くと'+margin+'コイン残るよ。');
  content=card('損益分岐点','利益がゼロになる枚数',
  '<div class="note">準備代'+fixed+' ÷（'+price+' − '+unit+'）× 100枚 ＝ '+threshold+'</div>'+
  '<div class="chart" style="--pos:'+pc+'%"><div class="bar"><div style="width:'+l+'%"></div><div style="width:'+r+'%"></div></div><div class="scale">０<span>'+threshold+'</span>'+scale.toLocaleString('ja-JP')+'枚</div></div>'+
  selects('t',[10,15,20],k=>count(k)+'枚',tally)+
  line(count(tally)+'枚の利益',signed(rem)+' コイン',rem<0?'loss':'hi','divider'))+
  cta(btn('result','結果に戻る','sun'),btn('compare',price===standard?'もし値引きしたら？　２つの例を比べる':'同じ利益になる２つの例を比べる','plain'));
 }else if(id==='compare'){
  scene='report';mood='win';
  const same=20-fixed;
  msg('利益くらべ','上司','売上の差は10コインだけど、<br>どちらも利益は'+signed(same)+'コインだよ。');
  const tri=(a,b,c,style='')=>'<div class="compareRow '+style+'"><span>'+a+'</span><b>'+b+'</b><b>'+c+'</b></div>';
  content=card('２つの試算','単位　コイン',
     tri('注文数','1,000枚','2,000枚')+tri('100枚の単価','３','２')+
     tri('売上','30','40','divider')+
     tri('紙・インク代','−10','−20')+tri('準備代',signed(-fixed),signed(-fixed))+
     tri('利益',signed(same),signed(same),(same<0?'loss':'hi')+' divider'),'compareSheet')+
   cta(btn('result','結果に戻る','sun'),btn('learn','レクチャーに戻る','plain'));
 }else if(id==='no'){
  mood='no';const last=attempts>=3,rate=limit(qty),revised=profit(rate);
  msg(last?ending:'再交渉',person,last?'今回は予算が合いませんね。<br>またの機会にお願いします。':(qty>base?'本店の分も一緒なら、':'駅前店だけなら、')+'<br>100枚'+limit(qty)+'コインが上限です。');
  content=last?card('今回は不成立','提案３回',line('注文数',units)+line('最終提案',cash(cmp.quote))+line('業績評価','±０','hi','divider'))+finished():
    card('単価の相談','残り '+(3-attempts)+' 回',line('注文数',units)+line('こちらの提案','100枚 '+price+'コイン')+line('希望額での利益',signed(revised)+' コイン',revised<0?'loss':'hi','divider profit'))+
    cta(btn('counter','100枚'+rate+'コインで再提案','sun'),row(btn('offer','条件を変える'),btn('pass','見送る')));
 }else if(id==='skipped'){
  scene='report';mood=best<0?'win':'';
  msg(ending,'上司',best<0?'この予算では何枚でも赤字だ。<br>見送って正解だね。':'次は予算と枚数を聞いてみよう。');
  content=card('受注を見送り','契約なし',line('今回の提案',attempts+' 回')+
   line('予算内の最大利益',signed(best)+' コイン',best<0?'loss':'hi')+
   line('業績評価',signed(best<0?3:0),'hi','divider'))+finished();
 }else if(id==='expired'){
  mood='no';msg(ending,person,'すみません、そろそろ開店の準備で。<br>またの機会にお願いします。');
  content=card('時間切れ','契約なし',line('今回の提案',attempts+' 回')+line('業績評価','−1','loss','divider'))+finished();
 }else if(id==='pass'){
  msg(manager?'承認の見送り':'商談の見送り','下僕','今回は見送ろうか？');
  content=card('開店チラシ','未契約',line('注文数',units)+line('見積額',ready?cash(cmp.quote):'—')+line('提案済み',attempts+' 回','','divider'))+cta(btn('cancel','交渉に戻る','sun'),btn('skip','今回は見送る'));
 }else if(id==='result'){
  scene='report';mood=amount>0?'win':amount<0?'bad':'';
  msg(manager?'承認の結果':'商談結果','上司',amount>0?manager?'いい判断だったね。<br>後輩にも伝えておいて。':qty>base?'２店舗まとめて受注か。<br>うまくやったね！':'１店舗分でこの単価か。<br>いい交渉だったね！':amount<0?(from==='plea'?'その「次」、先月も聞いたぞ。<br>……ちょっと会議室に来てもらえる？':'……ちょっと会議室に来てもらえる？<br>準備代、入れた？'):'ぴったりトントンだね。');
  content='<div class="paper result">'+stamp+'<div class="head"><div class="top">'+(amount>0?(manager?'黒字で承認！':'黒字で成約！'):amount<0?(from==='plea'?'お付き合いで赤字':'まさかの赤字…'):'ちょうどトントン')+'</div>'+
   '<div class="summary">'+store+'　開店チラシ '+units+'</div></div>'+
   line('会社の利益',signed(amount)+' コイン','large '+(amount<0?'loss':'hi'),'')+
   line('業績評価',t,(amount<0?'loss':'hi')+' rating')+'</div>'+
   cta(btn('back','仕事に戻る','sun'),btn('learn','損益分岐点のレクチャーを聞く','lecture plain'));
 }
 const mins=workTime.now();
 main.className=scene;
 main.dataset.step=id;
 workSound.scene(workTime.active?'sales':'quiet');
 if(id==='result'&&(prev==='agree'||prev==='plea'))workSound.fx(amount>0?'win':amount<0?'loss':'flat');

 const clock=clockText(mins);
 main.innerHTML='<header>'+whoTag+'<b>'+title+'</b><div class="headR"><span class="clock">'+clock+'</span>'+(workTime.active?btn('pause','中断','pause'):soundKey())+'</div></header>'+
 '<div id="scene"><canvas id="art" aria-label="'+(scene==='report'?'上司と下僕が結果を確認':manager?'後輩と下僕が見積もりを確認':store+'の店長と下僕が商談中')+'"></canvas>'+
 (remote?'':'<span class="tag">'+(scene==='report'?'上司':opts.manager?'後輩':store+'　店長')+'</span><span class="tag me">下僕</span>')+
 (id==='result'||id==='skipped'?speedMark:'')+
 '</div><div id="say" aria-live="polite"><strong class="'+(person==='上司'?'boss':'')+'">'+(id==='result'&&!manager?'商談後　':'')+person+'</strong><div>'+quote+'</div></div>'+
 '<section>'+content+'</section>';
 const redraw=t=>drawFrame($('art'),scene,t,mood);
 redrawArt=()=>redraw(workTime.now());size();redraw(mins);
 workTime.mount(redraw,id==='agree'||id==='pass');
}
let passFrom='offer';
function act(id){
 if(!workTime.tick())return;
 const [mode,val]=id.split('-');
 if(id==='listen'){heard=true;workSound.fx('idea')}
 if(id==='plea')workSound.fx('plea');
 if(['offer','joint','both','single','change'].includes(id))workSound.fx('flip');
 if(['q','p','t'].includes(mode)){
  if(mode==='q')qty=+val;if(mode==='p')price=+val;if(mode==='t')tally=+val;
  workSound.fx('tick');show(screen);document.querySelector('[data-action="'+id+'"]')?.focus({preventScroll:true});return;
 }
 if(id==='acceptloss'){from='plea';id='result'}
 if(['joint','both','single','offer'].includes(id)){
  from=id;qty=price=0;
  return show('offer')
 }
 if(id==='counter'){price=limit(qty);id='send'}
 if(id==='send'){
  // A quantity check is not a rejected price proposal.
  if(qty>base&&!heard){
   heard=true;
   if(qty>max){
    qty=0;from='capacity';workSound.fx('idea');return show('offer')
   }
  }
  if(attempts>=3||!price||!allowed(qty))return;
  attempts++;from='offer';
  const accepted=price<=limit(qty);
  show(accepted?'agree':'no');workSound.fx(accepted?'accept':'reject');return;
 }
 if(id==='change')return show('offer');
 if(id==='pass')passFrom=screen;
 if(id==='cancel')return show(passFrom);
 if(id==='skip'){show('skipped');workSound.fx('end');return}

 if(id==='learn'&&screen==='result')tally=qty;
 show(id);
}
function size(){
 const W=$('shell').clientWidth,H=$('shell').clientHeight,wide=W/H>1.15;
 const w=wide?750:390,h=wide?425:Math.max(672,Math.min(836,H*390/W)),k=Math.min(W/w,H/h,wide?1.4:1.21);
 main.classList.toggle('compact',h<826);main.classList.toggle('wide',wide);
 Object.assign(main.style,{width:w+'px',height:h+'px',left:(W-w)/2+'px',top:(H-h)/2+'px',transform:'scale('+k+')'});
}

 function open(state){
  if(state){
   if([0,2,3,4].includes(state.price))price=state.price;
   if([0,10,15,20].includes(state.qty))qty=state.qty;
   if([0,1,2,3].includes(state.attempts))attempts=state.attempts;
   if(['request','plea','offer','joint','both','single','capacity'].includes(state.from))from=state.from;
   heard=state.heard===true||['both','single','capacity'].includes(from)||state.screen==='listen';
   if(['no','agree','offer','plea'].includes(state.passFrom))passFrom=state.passFrom;
   if(['request','plea','listen','offer','agree','no','pass'].includes(state.screen))screen=state.screen;
  }
  show(screen==='start'?'request':screen)
 }
 return {open,act,size,brief,expire:()=>{show('expired');workSound.fx('end')},
  save:()=>({deal,price,qty,attempts,screen,from,passFrom,heard})};
})();
