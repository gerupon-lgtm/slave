const row=(...items)=>'<div class="row '+(items.length===2?'two':'')+'">'+items.join('')+'</div>';
const actions=(...items)=>'<div class="ctas">'+items.join('')+'</div>';
const paper=(h,b,body)=>'<div class="paper sheetScore"><div class="top"><span>'+h+'</span><span class="pill">'+b+'</span></div>'+body+'</div>';
const paw='<svg viewBox="0 0 40 32" aria-hidden="true" fill="currentColor"><ellipse cx="5" cy="13" rx="4" ry="6" transform="rotate(-20 5 13)"/><ellipse cx="14" cy="6" rx="4" ry="6"/><ellipse cx="26" cy="6" rx="4" ry="6"/><ellipse cx="35" cy="13" rx="4" ry="6" transform="rotate(20 35 13)"/><path d="M9 23Q20 7 31 23C38 34 23 29 20 29S2 34 9 23Z"/></svg>';
const seal='<div class="stamp">'+paw+'校了</div>';
let job=0,mode='start',marked=[],hint=null,usedHint=false,last=null,zoom=-1;
const zoomLabels=['左上','右上','右下','左下'];
const wrong=()=>Object.keys(jobs[job].edits).map(Number);
let hintIndex=0,timeUp=false;
const workClockText=()=>clockText(workTime.now());
function nextJob(){
 return job<jobs.length-1&&!timeUp&&workTime.period-workTime.elapsed>1?
  btn('other','次の原稿へ','mint follow'):''
}
function startJob(n,state){
 marks=[];judged=null;keyboardPoint=null;drag=null;
 rollProof(n);hintIndex=Math.floor(drawRandom()*3);
 timeUp=false;job=n;marked=[];hint=null;usedHint=false;last=null;zoom=-1;
 if(state){
  if(Array.isArray(state.marks))marks=state.marks.slice(0,3).filter(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y))
    .map(p=>({x:clip(p.x,0,360),y:clip(p.y,0,220)}));
  if([0,1,2,3].includes(state.zoom))zoom=state.zoom;
  usedHint=!!state.usedHint;
 }
 draw('check');
 if(['list','recheck','stamped','look'].includes(state?.mode)){
  submitProof(!!state.timeUp);if(state.mode!=='list')draw(state.mode)
 }
}
function size(){
 const W=$('shell').clientWidth,H=$('shell').clientHeight,wide=W/H>1.14,w=wide?762:390,h=wide?426:Math.max(678,Math.min(836,H*390/W));
 const k=Math.min(W/w,H/h,wide?1.36:1.21);
 main.classList.toggle('compact',h<826);main.classList.toggle('wide',wide);
 Object.assign(main.style,{width:w+'px',height:h+'px',left:(W-w)/2+'px',top:(H-h)/2+'px',transform:'scale('+k+')'});
 if(!$('pages'))return;
 const area=$('pages'),maxW=wide?363:360;
 for(const pair of area.children){
  const available=wide?area.clientHeight:area.clientHeight/2;
  const head=pair.querySelector('.proofrow').offsetHeight,fit=Math.min((available-head-7)/220,maxW/360);
  const h=Math.round(Math.min(220,available-head-7)),space=pair.querySelector('.holder'),p=space.querySelector('.poster');
  if(zoom===-1){
   const pw=Math.round(360*fit);
   pair.style.width=pw+'px';space.style.width=pw+'px';space.style.height=Math.round(220*fit)+'px';
   p.style.transform='scale('+fit+')';
  }else{
   pair.style.width='360px';space.style.width='360px';space.style.height=h+'px';
   const scale=Math.min(1.68,h/126);
   const dx=zoom===1||zoom===2?360-360*scale:0,dy=zoom>=2?h-220*scale:0;
   p.style.transform='translate('+dx+'px,'+dy+'px) scale('+scale+')';
  }
 }
}
function head(title,time){
 const label=job?'<div class="who">練習<small>'+(job+1)+'枚目</small></div>':whoTag;
 return '<header>'+label+'<b>'+title+'</b><div class="headR"><span class="clock">'+time+'</span>'+(workTime.active?btn('pause','中断','pause'):soundKey())+'</div></header>'
}
function pages(copy,label,detail){
 const top=copy==='original',fix=copy==='fixed',done=mode==='stamped';
 return '<div class="paperPair">'+
 '<div class="proofrow '+(top||fix?'':'warn')+'"><b><i>'+(top?'正':fix?'改':'校')+'</i>'+label+'</b><span class="'+(top?'':'hint')+'">'+detail+'</span></div>'+
 '<div class="holder '+(zoom>=0?'magnify':'')+'">'+flyerMarkup(copy)+'</div>'+
 (done&&fix?'<div class="sealDress dropStamp">'+seal+'</div>':'')+'</div>';
}
function markCount(){
 return '<div class="stat"><em aria-hidden="true">'+[0,1,2].map(i=>'<b class="'+(i<marks.length?'on':'')+'"></b>').join('')+'</em>赤丸　'+marks.length+' / 3</div>'
}
function markInfo(){
 let line=marks.length?'丸の中をタップで消去。ドラッグで移動。':'違う文字や絵をタップして、赤丸を３つ。';
 if(marks.length===3)line='丸の中をタップで消すか、このまま提出。';
 if(last==='full')line='赤丸は３つまで。丸の中をタップで消去。';
 if(last==='duplicate')line='この言葉にはもう丸があります。';
 if(last==='undo')line='赤丸を消しました。別の場所に付けられます。';
 if(last==='top')line='赤丸は「校正刷り」に付けてください。';
 if(hint!==null)line='<span class="helper">'+jobs[job].hints[hint]+'</span>';
 $('message').innerHTML=markCount()+'<div>'+line+'</div>';
 const submit=main.querySelector('[data-action=submit]');
 submit.className=marks.length===3?'sun':'mint'
}
function guide(){
 const repeat=judged?.duplicates.some(Boolean)?'<span class="repeat"><i>＝</i>重複</span>':'';
 return '<div class="guide"><span><i>✓</i>正解</span><span><i>×</i>原稿どおり</span>'+repeat+'<span><i>!</i>見落とし</span></div>'
}
function proof(){
 const j=jobs[job],check=mode==='check',map=mode==='look',review=mode==='recheck',done=mode==='stamped';
 const footer=check?'':map?guide():done?'<strong>校了！　印刷をお願いします。</strong>'+j.store+'の'+j.noun+'　'+j.volume:
   '<strong>修正後の見本が届きました。</strong>緑の丸を原稿と比べて、よければ校了です。';
 const bar=done?btn('result','結果を見る','sun'):review?row(btn('list','修正内容に戻る'),btn('stamp',paw+'校了印を押す','pressIt release')):
    map?btn('list','答え合わせに戻る','mint'):row(btn('zoom',zoom<0?'拡大':'全体'),btn('hint','ヒント'),btn('submit','提出する','mint'));
 const controls=zoom<0?'':'<div class="dial">'+btn('prev','〈','', 'aria-label="前の場所"')+'<b>'+zoomLabels[zoom]+'　'+(zoom+1)+'/4</b>'+btn('next','〉','','aria-label="次の場所"')+'</div>';
 const title=done?'校了':review?'再校の確認':map?'原稿と見比べる':zoom>=0?'拡大して校正':'間違い探し';
 const top=pages('original','原稿',j.store+'　'+j.noun);
 const low=pages(done||review?'fixed':'proof',done||review?'再校':map?'提出した校正刷り':'校正刷り',
     done?'印刷の承認済み':review?'修正した３か所':map?marked.length+' / 3 正解':'ここに赤丸を付ける');
 main.className=(check||map?'compare':'review')+(zoom>=0?' zoomed':'');
 main.innerHTML=head(title,workClockText())+'<div id="pages">'+top+low+'</div><div class="proofBar">'+controls+'<div id="message" aria-live="polite">'+footer+'</div>'+bar+'</div>';
 workTime.mount();
 if(done)main.querySelectorAll('.paperPair')[1].classList.add('jolt');
 if(check)markInfo();
 size();paintInk();bindSheet();
}
function corrections(){
 return '<div class="facts">'+wrong().map(i=>{
  const mine=marked.includes(i),[bad,good]=correctionPair(job,i);
  return '<div class="fact"><div class="marker '+(mine?'mine':'')+'"><i>'+(mine?'✓':'!')+'</i>'+fieldLabel(job,i)+'</div>'+
   '<div class="corr"><del>'+bad+'</del> → <b>'+good+'</b></div></div>'
 }).join('')+'</div>'
}
function summary(){
 const hit=marked.length,perfect=hit===3;
 const reply=perfect?'３か所とも見つけたね！　印刷前でよかった。':
   '残りの'+(3-hit)+'か所は私が見つけたよ。'+jobs[job].joke;
 const notice='<div id="say"><strong class="boss">上司</strong><div>'+reply+'</div></div>';
 const sheet=pages('proof','提出した校正刷り',(timeUp?'時間切れ　':'')+hit+' / 3 正解');
 main.className='graded';
 main.innerHTML=head('答え合わせ',workClockText())+
  '<div class="answerSheet">'+sheet+guide()+'</div>'+notice+'<section>'+
  paper('修正する３か所','校正刷り → 原稿',corrections())+
  actions(btn('recheck','印刷会社に修正を頼む','sun'),btn('look','原稿と見比べる'))+'</section>';
 size();paintInk()
}

function draw(next){
 redrawArt=null;const before=mode;
 mode=next;

 if(before!==next)workSound.scene(['stamped','result','tip'].includes(next)?'quiet':'proof');
 if(next==='stamped')workSound.fx('stamp');
 if(next==='result'&&before==='stamped')workSound.fx(marked.length===3?'win':'flat');
 if(next!=='check')workTime.stop();
 if(['check','recheck','stamped','look'].includes(next))return proof();
 zoom=-1;
 if(mode==='list')return summary();
 const j=jobs[job],hit=marked.length,perfect=hit===3;
 let title='営業部',when='14:05',speaker='印刷会社から',line='',mood='',contents='';
 const speech=(a,b,c,d)=>{title=a;when=b;speaker=c;line=d};
 if(next==='result'){
  const score=perfect?2:hit===2?1:-1;
  const outcome=perfect?'win':hit===2?'partial':timeUp?'timeout':'loss';
  complete(score,'校正 '+hit+' / 3 か所正解',{outcome});
  speech('校正結果','14:50','上司',perfect?'今日は赤字を出してくれて助かったよ。<br>……校正の話だからね。':'印刷前に直せてよかったね。<br>'+j.tip);
  mood=perfect?'win':'';
  const subject=j.store+'　'+(job===0?'開店チラシ':j.noun)+' '+j.volume;
  const support=perfect?(usedHint?'ヒントを使用':'ヒントなし'):'上司が'+(3-hit)+'か所フォロー';
  contents='<div class="paper result"><div class="seal proofSeal">'+paw+'校了</div>'+
    '<div class="head"><div class="top">'+(perfect?'全問正解！':'校正完了！')+'</div><div class="summary">'+subject+'</div></div>'+
    '<div class="apart"><span>自分で発見<small>'+support+'</small></span><b class="hi large">'+hit+' / 3 か所</b></div>'+
    '<div class="apart"><span>'+(job?'業績は１枚目のみ':'業績評価')+'</span><b class="hi rating">'+(job?'参考':signed(score))+'</b></div></div>'+
    actions(btn('back','仕事に戻る','sun'),row(btn('tip','上司の校正メモ','tipLink'),nextJob()));
 }else if(next==='tip'){
  speech('校正メモ','14:50','上司',j.tip+'<br>次に見るとき、試してみて。');mood='idea';
  contents=paper('印刷前の３つの言葉','営業部のメモ','<div class="note"><strong>赤字（あかじ）</strong><br>校正刷りに書き込む、修正の指示。</div>'+
   '<div class="note divider"><strong>再校（さいこう）</strong><br>初校の指示を反映した２回目の校正。</div>'+
   '<div class="note divider"><strong>校了（こうりょう）</strong><br>修正が完了し、印刷に進める状態。</div>')+actions(btn('result','結果に戻る','mint'),nextJob());
 }
 when=workClockText();
 main.className=next==='result'?'report proofResult':'report';
 main.innerHTML=head(title,when)+'<div id="scene"><canvas id="art" aria-label="印刷見本を確認する上司と下僕"></canvas>'+
 (remote?'':'<span class="tag">上司</span><span class="tag me">下僕</span>')+
 (next==='result'&&!job?speedMark:'')+
 '</div><div id="say"><strong class="'+(speaker==='上司'?'boss':'')+'">'+speaker+'</strong><div>'+line+'</div></div><section>'+contents+'</section>';
 size();redrawArt=()=>drawFrame($('art'),'report',workTime.now(),mood);redrawArt()
}
function action(id){
 if(id==='other'&&nextJob()){
  phase='active';workTime.begin(workTime.elapsed);startJob(job+1);renderAction();return
 }
 if(id==='submit'||id==='help'){
  if(mode!=='check'||judged)return;
  if(id==='submit'&&marks.length<3)return pauseSales(true);
  return submitProof();
 }
 if(id==='hint'){
  if(mode!=='check')return;
  // Hints never depend on where the player has marked.
  hint=wrong()[hintIndex];usedHint=true;last=null;markInfo();return
 }
 if(id==='zoom'||id==='prev'||id==='next'){
  if(mode!=='check')return;
  if(id==='zoom')zoom=zoom<0?0:-1;
  else zoom=(zoom+(id==='next'?1:3))%4;
  last=null;hint=null;keyboardPoint=null;drag=null;return draw('check')
 }
 if(['list','look','recheck','result','tip'].includes(id)&&!judged)return;
 if(id==='stamp'){
  if(mode!=='recheck')return;
  draw('stamped');return;
 }
 draw(id)
}
// A double tap on 結果を見る can otherwise land on the next screen's controls.

const proofSheet={
 open:state=>{
  if(orderQty){
   jobs[0].volume=orderQty.toLocaleString('ja-JP')+'枚';
   if(orderQty===singleQty)jobs[0].fields[5]='駅前店　開店記念の限定セール'
  }
  startJob(0,state)
 },
 act:action,expire:()=>submitProof(true),size,
 save:()=>({mode,marks,zoom,usedHint,timeUp})
};
