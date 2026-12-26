// All views use the same local account. Tutorial examples never call trading code.
const nyBtn=(id,label,style='')=>btn('nyasa-'+id,label,style);
const nyTabs=[['funds','商品・売買'],['plans','積立'],['assets','資産'],['news','ニュース'],['guide','ガイド']];
const nyFmt=(value,digits=14)=>{
 const n=BigInt(value),s=(n<0n?-n:n).toString().padStart(digits+1,'0');
 const fraction=s.slice(-digits).replace(/0+$/,'');
 return (n<0n?'−':'')+s.slice(0,-digits)+(fraction?'.'+fraction:'');
};
const nySigned=n=>(n>0n?'＋':'')+nyFmt(n);
const nyText=(id,defaultValue='')=>typeof document==='undefined'?defaultValue:document.getElementById(id)?.value??defaultValue;
function nyReadNumber(value,digits=0){
 const text=value.trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296)).replace('．','.');
 if(!/^\d+(?:\.\d+)?$/.test(text))return null;
 const [whole,decimal='']=text.split('.');
 if(decimal.length>digits)return null;
 return BigInt(whole+decimal.padEnd(digits,'0'));
}
function nyasaLinks(v){return nyBtn('menu','NYASA　投資信託','mint')}
function nyasaSummary(v){
 if(!v.nyasa)return '';
 const a=v.nyasa,value=nyasaValue(v),held=a.funds.reduce((n,f)=>n+nyWorth(f),0n);
 const received=a.trades.reduce((n,t)=>n+(t[2]==='dividend'?BigInt(t[7]):0n),0n);
 return '<p class="nySummary">投信の時価 '+nyFmt(held)+'　端数 '+nyFmt(value-held)+
  '<br>分配金の入金計 '+received+'　通算損益 '+nySigned(nyProfit(v))+'<br>総資産 '+nyFmt(BigInt(coinsOnHand(v))*nyScale+value)+' コイン</p>';
}
let nyPageHTML='',nyReturn=null,nyPending=null;
function nyShow(title,body,tab='',sheet=false){
 const tabs=nyTabs.map(([id,text])=>nyBtn(id,text,tab===id?'mint':'')).join('');
 const label='<div class="nyLabel"><b>ゲーム内の架空サービス・実際の取引なし</b>'+nyBtn('warning','注意')+'</div>';
 const rent=typeof fireReviewDay!=='undefined'&&fireReviewDay===s.day&&fireRetired(s)?btn('fire-rent','今夜の家賃へ','mint'):'';
 const footer=sheet?'':rent+row(nyBtn('brokers','証券会社を選ぶ','link'),btn('back','部屋に戻る','link'));
 nyPageHTML='<section class="nyasa'+(sheet?' nySheet':'')+'">'+label+
  '<nav aria-label="NYASAのメニュー">'+tabs+'</nav>'+heading(title)+body+footer+'</section>';
 display('nyasa',nyPageHTML);
}
function nyWarning(type){
 if(type==='read')nyReturn={html:nyPageHTML,value:nyText('nyAmount'),scroll:typeof popup==='undefined'?0:popup.scrollTop,
  fields:['nyFilter','nyDelay'].map(id=>[id,nyText(id)])};
 const actions=type==='first'?row(nyBtn('guide','ガイドを見る','sun'),nyBtn('later','あとで'),btn('back','閉じる')):
  type==='order'?row(nyBtn('confirm','注文内容へ','sun'),nyBtn('assets','やめておく')):nyBtn('return','元の画面に戻る','mint');
 display('nyasa','<section class="nyasa nySheet nyCaution">'+heading('NYASAを開く前に')+
  '<p><b>NYASAは『下僕の日常』の中だけの架空のサービスです。</b>登場する証券会社・商品・ニュースはすべて架空です。使うのはゲーム内コインだけ。実際の取引はできません。</p>'+
  '<h3>実際の投資を考える方へ</h3><p>このゲームは投資の勧誘や助言を目的としていません。現実の投資では元本を下回り、損失が生じることがあります。金融庁などの資料で基礎を学び、商品の交付目論見書で費用やリスクを確認し、ご自身で判断してください。本ゲームを参考にした実際の投資による損失について、制作者は責任を負いかねます。</p>'+
  actions+'</section>');
}
function nyGuide(i,choice=0){
 const titles=['投資信託って何？','同じ額でも、何口買える？','分配金はどこから？','ここからはゲームのルール'];
 if(i===5)return nyShow('ガイドはここまで','<p class="nyCard">「猫缶を買ったつもりが、投資信託だった」<br>こっちは食べられないほうだね。</p>'+
  '<p>実際のNISAは少額投資非課税制度。NYASAは架空のサービスです。実際の税制や費用とは異なります。</p>'+
  nyBtn('funds','５つの商品を見る','sun')+row(nyBtn('guide-4','戻る'),btn('back','猫のところへ')),'guide',true);
 let body='';
 if(i===1)body='<p class="nyCard">たくさんの人から集めたお金を、運用の専門家が株式や債券などに投資する商品です。</p>'+
  '<p>持ち分の単位は「口」。投資先の値動きなどで、持ち分の価値も増えたり減ったりします。</p>';
 if(i===2)body='<p>10コインずつ２回。最初は１口10で１口。次はいくら？</p>'+
  row(nyBtn('demo-2-0','１口５',choice?'':'mint'),nyBtn('demo-2-1','１口10',choice?'mint':''))+
  '<p class="nyCard">'+(choice?'次も１口。計２口 × 10 ＝ 20。損益０。':'次は２口。計３口 × ５ ＝ 15。20出したので５の損。')+'</p>'+
  '<p>時期や投資先を分けても、長く続けても、利益の保証はありません。</p>';
 if(i===3)body='<p>投資信託の中から支払われます。108のうち２をどうする？</p>'+
  row(nyBtn('demo-3-0','受け取る',choice?'':'mint'),nyBtn('demo-3-1','再投資する',choice?'mint':''))+
  '<p class="nyCard">'+(choice?'２で買い足すと、保有108 ＋ 手元０。':'保有106 ＋ 手元２ ＝ 108。')+'</p>'+
  '<p>分配だけで合計は増えません。現実には元本の一部が戻ってくる場合もあります。</p>';
 if(i===4)body='<p class="nyCard">相場が動くのは下僕を寝かせた翌朝。積立は７ゲーム日ごと。遊んでいない間は止まります。</p>'+
  '<p>週刊ニャーサ経済ニュースの予想は外れることも。まずはコインを使わずに、商品ごとの試算を見比べられます。</p>';
 nyShow(i+'／４　'+titles[i-1],body+row(nyBtn(i===1?'guide-intro':'guide-'+(i-1),'戻る'),nyBtn('guide-'+(i+1),'次へ','sun'),btn('back','閉じる')),'guide',true);
}
function nyBrokersPage(){
 nyShow('案内役を選ぶ','<p>３社ともゲーム内の架空の証券会社です。変わるのは入口と演出だけ。いつでも無料で替えられ、条件や資産はそのままです。</p>'+
  [1,2,3,0].map(i=>nyBtn('broker-'+i,nyBrokers[i]+'<small>'+['共通の資産画面','今週の経済ニュース','初心者向けガイド','次の積立と余裕額'][i]+'から開く</small>',s.nyasa.broker===i?'mint':'')).join(''));
}
function nyDesk(){
 const id=s.nyasa.broker;
 if(id===1)return nyNews();
 if(id===2)return nyGuide(1);
 if(id===3)return nyPlans();
 nyAssets();
}
function nyQuoteLine(i){
 const f=s.nyasa.funds[i];
 return '<small>１口 '+nyFmt(f.price,6)+'　前日比 '+(f.change>0?'＋':'')+(f.change/100).toFixed(2)+'％（分配前）</small>';
}
function nyFundsPage(){
 nyShow('商品・売買','<p>１コインから。数字が大きいほど値動きや投資先の偏りに注意。１でも元本割れがあります。</p>'+
  nyFunds.map((item,i)=>nyBtn('fund-'+i,item.name+'<small>リスク '+(i+1)+'／５　'+(item.cap?'分配あり・０の週も':'分配なし')+'</small>'+nyQuoteLine(i))).join(''),'funds');
}
function nyFundPage(i){
 const item=nyFunds[i],f=s.nyasa.funds[i],held=f.units!=='0'||f.carry!=='0';
 let body='<p class="nyCard">リスク '+(i+1)+'／５　'+item.about+nyQuoteLine(i)+'</p>'+
  '<h3>100コインの７日間を試算</h3><div class="nyExamples">'+item.week.map((x,j)=>'<span>'+['好調','低調','暴落'][j]+'<b>'+x+'</b></span>').join('')+'</div>'+
  '<small>別々の週の例。分配前の時価で、将来の予測や損失の上限ではありません。</small>';
 if(item.cap)body+='<p>７ゲーム日ごとに値上がり分から、期首価格の'+item.cap+'％まで分配。０の週もあります。</p>'+
  nyBtn('div-'+i,(f.reinvest?'再投資':'現金で受取')+'　変更する');
 else body+='<p>分配なし。売却時に受け取ります。</p>';
 nyShow(item.name,body+row(nyBtn('buy-'+i,'購入する','sun'),nyBtn('save-'+i,'積立を設定'))+
  (held?nyBtn('sell-'+i,'保有分を売却'):'')+nyBtn('funds','商品の一覧へ','link'),'funds');
}
function nyAssets(){
 const a=s.nyasa,held=a.funds.reduce((sum,f)=>sum+nyWorth(f),0n),value=nyasaValue(s);
 let body='<div class="nyCard"><small>NYASA内の資産　時価と端数</small><b>'+nyFmt(value)+' コイン</b>'+
  '<p>通算損益　'+nySigned(nyProfit(s))+'</p><small>評価損益を含みます。ふだんの財布は '+wallet(s).coins+' コイン。</small></div>';
 body+=row(nyBtn('period-7','期間別の損益'),nyBtn('history-0','取引と積立の記録'))+nyBtn('diary','最初のころを見る');
 const positions=a.funds.map((f,i)=>{
  if(f.units==='0'&&f.carry==='0'&&f.realized==='0'&&f.income==='0')return '';
  const cost=BigInt(f.cost),units=BigInt(f.units);
  return '<article><h3>'+nyFunds[i].name+'</h3>'+nyQuoteLine(i)+
   '<p>'+nyFmt(units,8)+'口　時価 '+nyFmt(nyWorth(f))+'<br>評価損益 '+nySigned(nyWorth(f)-cost)+'</p>'+
   (units||f.carry!=='0'?row(nyBtn('sell-'+i,'一部売却'),nyBtn('all-'+i,'全売却')):'')+
   '<details name="ny-holdings"><summary>取得額と分配・売却</summary><p>取得総額 '+nyFmt(cost)+'<br>平均取得単価 '+
   (units?nyFmt(cost/units,6):'―')+'<br>買付の余り '+nyFmt(f.carry)+'<br>売却損益 '+nySigned(BigInt(f.realized))+
   '<br>分配の累計 '+nyFmt(f.income)+'（再投資を含む）</p></details>'+nyBtn('fund-'+i,'商品を見る','link')+'</article>';
 }).join('');
 body+=positions||'<p>今は保有している投資信託がありません。商品ごとの試算は無料で読めます。</p>';
 body+='<p>時価 '+nyFmt(held)+'　端数計 '+nyFmt(value-held)+'<br>うち現金側 '+nyFmt(a.dust)+'</p><small>売却・現金分配の端数は合算し、整数分だけ財布へ。買付の余りは同じ商品で繰り越し、全売却時に合流します。</small>';
 nyShow('資産',body+nyBtn('brokers','今の窓口　'+(nyBrokers[a.broker]||'未選択'),'mint'),'assets');
}
function nyPeriods(n){
 const r=nyPeriod(s,n);
 nyShow('期間別の運用損益',row(...[7,30,365].map(d=>nyBtn('period-'+d,d+'日',n===d?'mint':'')))+
  '<div class="nyCard">直近 '+r.days+' ゲーム日　<b>'+nySigned(r.profit)+'</b><br>期間中の家賃 '+r.rent+'</div>'+
  '<p>現在の時価と端数 '+nyFmt(nyasaValue(s))+'<br>期首の時価と端数 '+nyFmt(r.initial)+'<br>家計からの購入 '+r.put+'<br>家計への入金 '+r.back+'</p>'+
  '<small>現在の額から期首と購入額を引き、受取額を加えます。評価損益を含み、再投資は二度数えません。記録開始以降、今朝までの日数と今日の取引を表示します。</small>'+
  nyBtn('assets','資産に戻る'),'assets');
}
function nyHistory(page){
 const a=s.nyasa,rows=a.trades.slice().reverse(),labels={buy:'購入',auto:'積立',sell:'売却',miss:'積立見送り',reinvest:'再投資',dividend:'分配金'};
 let body='<small>積立の有効日数 '+a.active+'日　購入 '+a.count+'回　計 '+a.total+' コイン</small>';
 for(const [day,i,kind,amount,units,price,gain,cash] of rows.slice(page*7,page*7+7)){
  const result=kind==='miss'?'家賃を残した余裕 '+cash+'。あと '+(BigInt(amount)/nyScale-BigInt(cash))+' 必要でした。':
   '１口 '+nyFmt(price,6)+'　'+nyFmt(units,8)+'口'+(kind==='sell'?'　実現損益 '+nySigned(BigInt(gain)):'')+
    (['sell','dividend'].includes(kind)?'　入金 '+cash:'');
  body+='<article>'+day+'日目　'+nyFunds[i].short+'<br>'+labels[kind]+'　'+nyFmt(amount)+'<small>'+result+'</small></article>';
 }
 if(!rows.length)body+='<p>まだ取引はありません。</p>';
 body+=row(page?nyBtn('history-'+(page-1),'新しい記録'):'',rows.length>page*7+7?nyBtn('history-'+(page+1),'前の記録'):'');
 nyShow('取引と積立の記録',body+nyBtn('assets','資産に戻る','link'),'assets');
}
function nyDiary(){
 const a=s.nyasa,lines=['「今日は、ここから」しおりの隅に、小さな足跡。','あのころと同じ箱。今は前足だけ入る。','桁を数える指を、猫の目が追っている。','「ひと月働いた分か……」キーボードの上でひと休み。','この部屋で過ごした１年を振り返った。','「そろそろ、仕事辞めてもいいかなぁ」猫はひとつあくび。'];
 const first=a.trades.find(x=>x[2]==='auto');
 let html=first?'<p>初めての積立　'+first[0]+'日目　'+nyFunds[first[1]].short+' '+first[7]+' コイン</p>':'';
 for(const [day,name,bits] of a.marks){
  html+='<article><h3>'+day+'日目　'+esc(name)+'と</h3>'+nyMarkLabels.map((label,i)=>bits&(1<<i)?'<p><b>'+label+'</b><br>'+lines[i]+'</p>':'').join('')+'</article>';
 }
 nyShow('NYASAの思い出',(html||'<p>暮らしの中で迎えた節目を、ここに残します。</p>')+
  '<small>値下がりや大きな買い物で見通しは変わります。売却や退職の手続きは行いません。</small>'+nyBtn('assets','資産に戻る'),'assets');
}
function nyPlans(focus=''){
 const a=s.nyasa,next=nyNext(s),amount=nyScheduled(s),free=BigInt(unreserved(s));
 let body='<div class="nyCard">'+(a.plans.length?'次の共通日　'+next+'日目（あと'+(next-s.day)+'回就寝）<br>予定 '+amount+' コイン':'最初の設定から７回寝ると初回')+
  '<small>今の財布 '+wallet(s).coins+' − 次の家賃 '+dwelling(s).rent+'<br>今の余裕 '+free+' コイン</small></div>'+
  '<p>残高が足りない朝は上から順に、定額で買えるものだけ購入します。貯金や転居用の確保額は使いません。</p>';
 if(a.hold)body='<p>家賃の精算待ち　'+a.hold.day+'日目の積立は'+
  (a.hold.orders.map(([i,n])=>nyFunds[i].short+' '+n).join(' → ')||'なし')+
  '。ここでの変更は、その朝の精算後から反映します。</p>'+body;
 a.plans.forEach((p,j)=>{
  const i=p.i,name=nyFunds[i].short;
  body+='<article'+(focus.includes(String(i))?' class="nyFocus"':'')+'><b>'+(j+1)+'　'+name+'　'+p.amount+'</b>'+
   '<small>'+(p.paused?'休止中':'次回 '+Math.max(next,p.start)+'日目')+(p.missed?'　連続見送り '+p.missed+'回':'')+'</small>'+
   row(j?nyBtn('up-'+i,'上へ'):'',j+1<a.plans.length?nyBtn('down-'+i,'下へ'):'',nyBtn('save-'+i,'金額変更'))+
   row(nyBtn((p.paused?'resume-':'pause-')+i,p.paused?'再開':'休止'),nyBtn('remove-'+i,'解除','link'))+'</article>';
 });
 const add=nyFunds.map((item,i)=>a.plans.some(p=>p.i===i)?'':nyBtn('save-'+i,item.name+'　＋')).join('');
 nyShow('積立',body+(add?'<h3>積立に追加</h3>'+add:'')+nyBtn('history-0','購入と見送りの記録','link'),'plans');
}
function nyOrder(kind,i,error=''){
 const a=s.nyasa,f=a.funds[i],plan=a.plans.find(p=>p.i===i),sell=kind==='sell',save=kind==='save';
 const cash=BigInt(wallet(s).coins),rent=BigInt(dwelling(s).rent);
 const value=sell?nyFmt(f.units,8):save&&plan?plan.amount:'1';
 let body=(error?'<p role="alert">'+error+'</p>':'')+'<div class="nyCard">'+nyFunds[i].name+nyQuoteLine(i)+
  '<small>ふだんの財布 '+cash+'　家賃 '+rent+'<br>保有 '+nyFmt(f.units,8)+'口</small></div>';
 body+='<label>'+(sell?'売却する口数（小数８桁まで）':save?'７ゲーム日ごとの積立額':'購入するコイン')+
  '<input id="nyAmount" type="text" inputmode="'+(sell?'decimal':'numeric')+'" autocomplete="off" value="'+value+'"></label>';
 if(save&&!plan&&a.anchor)body+='<label>初回<select id="nyDelay"><option value="0">'+nyNext(s)+'日目から</option><option value="1">'+(nyNext(s)+7)+'日目から（１回遅らせる）</option></select></label>';
 body+=nyBtn('preview-'+kind+'-'+i,'内容を確認','sun');
 if(sell){
  body+=nyBtn('all-'+i,'全売却を確認');
  if(cash<rent)body+=nyBtn('short-'+i,'家賃の不足分だけ売却');
 }
 nyShow(save?'積立の設定':sell?'一部売却':'今回だけ購入',body+nyBtn(save?'plans':'fund-'+i,'戻る','link'),save?'plans':sell?'assets':'funds');
}
function nyPrepare(kind,i){
 const sell=['sell','all','short'].includes(kind),f=s.nyasa.funds[i];
 const cash=BigInt(wallet(s).coins),rent=BigInt(dwelling(s).rent),short=kind==='short';
 const n=kind==='all'?BigInt(f.units):short?nyRequired(s,i,rent-cash):nyReadNumber(nyText('nyAmount'),sell?8:0);
 const form=sell?'sell':kind;
 if(n===null||n<=0n&&!(kind==='all'&&f.carry!=='0'))return nyOrder(form,i,sell?'保有口数の範囲で指定してください。':'１以上の整数を入れてください。');
 if(kind==='save'){
  nyPending={kind,i,n,cash,day:s.day,delay:nyText('nyDelay')==='1',old:JSON.stringify(s.nyasa.plans)};
 }else{
  nyPending=nyQuote(s,i,form,n);
  if(!nyPending)return nyOrder(form,i,sell?'保有口数を超えています。':'ふだんの財布の残高が足りません。');
 }
 if(!s.nyasa.ordered)return nyWarning('order');
 nyConfirmPage();
}
function nyConfirmPage(){
 const q=nyPending;
 if(!q)return nyAssets();
 const {i,n,kind,cash}=q,rent=BigInt(dwelling(s).rent);
 const saving=kind==='save',buy=kind==='buy';
 let body='<h3>'+nyFunds[i].name+'</h3>';
 if(saving){
  const preview={day:s.day,nyasa:{...s.nyasa,plans:s.nyasa.plans.map(p=>({...p}))}};
  nySet(preview,i,n,q.delay);
  const target=preview.nyasa.plans.find(p=>p.i===i),day=Math.max(nyNext(s),target.start);
  const before=nyScheduled(s,day),after=nyScheduled(preview,day);
  let free=BigInt(unreserved(s)),spent=0n;
  for(const p of preview.nyasa.plans){
   if(!p.paused&&p.start<=day&&BigInt(p.amount)<=free){free-=BigInt(p.amount);spent+=BigInt(p.amount)}
  }
  body+='<p class="nyCard">７日ごとに '+n+' コイン<br>'+(target.paused?'休止中。再開後の金額だけ変更します。':
   day+'日目から。あと'+(day-s.day)+'回寝ると、予定の合計 '+before+' → '+after+' コイン。')+'</p>'+
   '<p>今と同じ残高なら、全商品で '+spent+' コイン購入。財布は '+cash+' → '+(cash-spent)+'。家賃 '+rent+' は残します。</p>'+
   '<small>申込だけでは購入しません。積立の朝に買えるものだけを優先順に決めます。</small>';
 }else{
  const f=s.nyasa.funds[i],all=q.units===q.held;
  const dust=buy?(n*nyScale+q.carry)%q.price:(q.units*q.price+BigInt(q.dust)+(all?q.carry:0n))%nyScale;
  body+='<p class="nyCard">１口 '+nyFmt(q.price,6)+' × '+nyFmt(q.units,8)+'口<br>'+
   (buy?'購入額 '+n:'売却額 '+nyFmt(n*q.price)+'　入金 '+q.change)+' コイン<br>ふだんの財布 '+cash+' → '+q.after+'</p>'+
   '<p>'+(buy?'購入後の口数 '+nyFmt(BigInt(f.units)+q.units,8)+'　買付の余り ': '現金側の端数 ')+nyFmt(dust)+
   '<br>次の家賃 '+rent+'。'+(q.after<rent?'あと '+(rent-q.after)+' コイン不足。':'支払い後なら残り '+(q.after-rent)+'。')+'</p>'+
   '<small>表示価格で成立し、税・手数料は０です。売却代金は自動で振り分けません。</small>';
 }
 nyShow(saving?'積立の確認':buy?'購入の確認':'売却の確認',body+nyBtn('execute',saving?'積立を設定する':buy?'購入を確定する':'売却を確定する','sun')+
  row(nyBtn(kind+'-'+i,'入力に戻る'),nyBtn(saving?'plans':'assets','取り消す')),saving?'plans':buy?'funds':'assets');
}
function nyExecute(){
 const q=nyPending;if(!q)return nyAssets();
 let changed=false;
 const ok=financeCommit(v=>{
  if(q.kind==='save'){
   changed=q.cash!==BigInt(wallet(v).coins)||q.day!==v.day||q.old!==JSON.stringify(v.nyasa.plans);
   return !changed&&nySet(v,q.i,q.n,q.delay);
  }
  changed=!nyConfirm(v,q);
  return !changed;
 });
 if(changed)return nyOrder(q.kind,q.i,'価格、残高、予定のいずれかが変わりました。もう一度ご確認ください。');
 if(!ok)return;
 nyPending=null;
 if(q.kind==='save')return nyPlans(String(q.i));
 nyShow(q.kind==='buy'?'購入しました':'売却しました','<p class="nyCard">'+nyFunds[q.i].name+'<br>保有 '+nyFmt(s.nyasa.funds[q.i].units,8)+'口<br>ふだんの財布 '+q.after+' コイン</p>'+
  nyBtn('assets','資産を見る','mint')+nyBtn('history-0','記録を見る'),'assets');
}
function nyAskChange(kind,i){
 const f=s.nyasa.funds[i],div=kind==='div';
 if(div&&!nyFunds[i].cap)return;
 const label=div?(f.reinvest?'現金で受け取る':'同じ商品に再投資する'):'この積立を解除する';
 nyShow(nyFunds[i].short,div?'<p>次の分配から変更します。分配金は価格の上昇分から支払われ、０の週もあります。</p>'+
   nyBtn('toggle-'+i,label,'sun')+nyBtn('fund-'+i,'やめておく'):
   '<p>保有分は売却せず、記録も残ります。全商品を解除すると共通の積立日は終了します。</p>'+
   nyBtn('drop-'+i,label,'sun')+nyBtn('plans','やめておく'),div?'funds':'plans');
}

// Indices 0–4 and 5–9 use opposite outlooks for the five funds.
// No unpublished events, private messages or personal details in the paper.
const nyStories=[
 ['猫の国、図書館を増設へ','国債の人気が高まっています。','建材不足で予算は膨らむかも。','工事が進み、昼寝席も増設へ。','最初のお客さんはまだ順番待ち。','工費が増え、開館は延期です。'],
 ['世界の港に、猫の通り道','荷物の待ち時間が短くなりました。','通り道には警備員も必要です。','予定より早く各地に荷物が到着。','次の船は定刻どおりです。','警備員の人件費がかさみました。'],
 ['自動給餌器、声の聞き分けに成功','新製品の予約が好調です。','催促を全部聞き入れる誤作動も。','おかわり防止機能が好評です。','次の実演はお昼ごはんの前に。','飼い主の声まねも覚えたようです。'],
 ['猫缶工場、注文殺到で増産へ','定番のまぐろ味に大口予約。','遠方への配送費が上がっています。','次の入荷は来月に決まりました。','出荷待ち。箱の用意が追いつきません。','売れました。送料も３倍かかりました。'],
 ['またたび畑に新しい鉄道','運べる量がぐんと増えます。','山越えの工事は続いています。','香り高いまま街へ到着。','始発列車は時刻表どおりでした。','山道の修繕に予想外の費用が。'],
 ['猫の国、金利引き上げを検討','物価の落ち着きに期待が集まります。','今ある債券の人気が落ちるかも。','金利据え置きでひと安心。','会議は次回に持ち越しです。','古い債券を手放す動きが広がりました。'],
 ['世界各地で輸送の遅れ','近くでつくった品に注文が増加。','遠くの工場から部品が届きません。','地元の工場が代役を務めました。','届いた荷物から順に発送中です。','工場の再開が遅れました。'],
 ['見守りカメラ、納期延長','新しい夜間撮影が評判です。','部品の値上がりが続いています。','夜更かし猫の映像が話題に。','発送は予約順とのことです。','部品の調達が間に合いませんでした。'],
 ['壊れない段ボールハウス第２号','予約が予想を超えました。','補強材と開発費は前作の３倍です。','予約好調につき増産決定。','試験官の猫は箱の外で昼寝中。','補強した分だけ送料も上がりました。'],
 ['またたびの産地に長雨','葉はよく育っているようです。','収穫と乾燥が遅れそうです。','晴れ間に収穫が進みました。','倉庫でじっくり乾燥中。','雨はやまず、出荷が遅れました。']
];
function nyNews(filter=5,opened=''){
 const list=s.nyasa.news,show=x=>filter===5||x.story%5===filter;
 let body='<p>現地の月曜に発行。見通しは外れることもあります。</p>'+
  '<label>商品で絞る<select id="nyFilter">'+[5,0,1,2,3,4].map(i=>'<option value="'+i+'"'+(filter===i?' selected':'')+'>'+(nyFunds[i]?.name??'すべて')+'</option>').join('')+'</select></label>'+nyBtn('filter','絞り込む');
 for(const [n,x] of list.entries()){
  if(!show(x))continue;
  const story=nyStories[x.story],open=x.week===opened;
  const publicPost=kind=>s.social?.posts.find(p=>p.campaign===kind&&p.status==='public'&&x.mentions.includes(p.id));
  const first=publicPost('house1'),next=publicPost('house2');
  const title=story[0]+(first?'　前作の試験官は'+esc(first.catName)+'さん':'');
  const note=next?'<p>第２号の試験官は'+esc(next.catName)+'さん。'+
   (next.outcome==='broken'?'今回も元気いっぱいに壊しました。':'お試しの様子をゲーム内で公開中です。')+'</p>':'';
  const result=x.steps?story[4-x.outcome]:n?'この週は相場の更新なし。':'この週の最初の朝に後日談が届きます。';
  body+=nyBtn('story-'+filter+'-'+(open?'close':x.week),'<small>'+(n?'過去号':'今週号')+'　'+x.week+' の週'+(x.read?'':'　未読')+'</small>'+
   title+'<small>'+nyFunds[x.story%5].name+'</small>',open?'mint':'');
  if(open)body+='<article>'+note+'<p>追い風　'+story[1]+'</p><p>心配事　'+story[2]+'</p><p>後日談　'+result+'</p>'+
   nyBtn('fund-'+(x.story%5),'関係する商品へ','link')+'</article>';
 }
 if(!list.some(show))body+='<p>この商品の記事はまだ届いていません。</p>';
 nyShow('週刊ニャーサ経済ニュース',body,'news');
}
function nyasaAction(id){
 const key=id.slice(6);
 if(!['warning','return','confirm','execute'].includes(key))nyPending=null;
 if(!s.nyasa?.welcome){
  if(!financeCommit(v=>{
   nyasaCalendar(v,v.calendar?.date||financeDate());
   v.nyasa.welcome=true;
  }))return;
  nyPending=null;
  return nyWarning('first');
 }
 if(key==='warning')return nyWarning('read');
 if(key==='return'&&nyReturn){
  display('nyasa',nyPageHTML=nyReturn.html);
  if(typeof document!=='undefined'){
   const input=document.getElementById('nyAmount');
   if(input)input.value=nyReturn.value;
   for(const [id,val] of nyReturn.fields){const el=document.getElementById(id);if(el)el.value=val}
   popup.scrollTop=nyReturn.scroll;
  }
  nyReturn=null;return;
 }
 if(key==='guide-intro')return nyWarning('first');
 if(key==='menu'||key==='later'){nyPending=null;return nyDesk()}
 if(key==='assets')return nyAssets();
 if(key==='funds')return nyFundsPage();
 if(key==='plans'||/^plan-[0-4]+$/.test(key))return nyPlans(key.slice(5));
 if(key==='news')return nyNews();
 if(key==='filter')return nyNews(Number(nyText('nyFilter','5')));
 if(key==='diary')return nyDiary();
 if(key==='guide')return nyGuide(1);
 if(key==='brokers')return nyBrokersPage();
 if(key==='confirm')return nyConfirmPage();
 if(key==='execute')return nyExecute();
 const story=/^story-([0-5])-(.+)$/.exec(key);
 if(story){
  const item=s.nyasa.news.find(x=>x.week===story[2]);
  if(item&&!item.read&&!financeCommit(v=>{
   const x=v.nyasa.news.find(x=>x.week===story[2]);if(!x)return false;
   x.read=true;
  }))return;
  return nyNews(+story[1],story[2]);
 }
 if(/^guide-[1-5]$/.test(key))return nyGuide(+key.at(-1));
 if(/^demo-[23]-[01]$/.test(key))return nyGuide(+key[5],+key[7]);
 if(/^history-\d+$/.test(key))return nyHistory(+key.slice(8));
 if(/^period-(7|30|365)$/.test(key))return nyPeriods(+key.slice(7));
 const match=/^([a-z-]+)-([0-4])$/.exec(key);
 if(!match)return;
 const action=match[1],i=+match[2];
 if(action==='broker'&&i<nyBrokers.length){
  if(financeCommit(v=>{v.nyasa.broker=i}))nyDesk();
  return;
 }
 if(action==='fund')return nyFundPage(i);
 if(['buy','sell','save'].includes(action))return nyOrder(action,i);
 if(['short','all'].includes(action))return nyPrepare(action,i);
 if(['preview-buy','preview-sell','preview-save'].includes(action))return nyPrepare(action.slice(8),i);
 if(['div','remove'].includes(action))return nyAskChange(action,i);
 if(action==='toggle'&&nyFunds[i].cap){
  if(financeCommit(v=>{const f=v.nyasa.funds[i];f.reinvest=!f.reinvest}))nyFundPage(i);
  return;
 }
 if(financeCommit(v=>nyPlan(v,i,action==='drop'?'remove':action)))nyPlans(String(i));
}
