function clawOffer(){
 return canWarn(s)&&['scratch','sofa-tease'].includes(s.life.phase)&&canVisit(s);
}
function clawEntry(){
 const cut=clawCount(s);
 if(cut===18)return '✓ 爪切り済み';
 if(s.nails?.angry===s.day)return '爪切りはまた明日';
 return cut?'爪切り　あと'+(18-cut)+'本':'爪を切る';
}
function clawPanel(){
 const a=s.clip,p=a.phase;
 if(p==='sofa')return row(btn('clip-warn','こら！'),btn('clip-start','爪を切る','sun'),btn('clip-watch','見守る'));
 if(p==='bill'){
  const cost=clawCost(s);
  if(cost&&ledgerInfo(s).pockets.length)return row(btn('clip-leave','あとで','mint'),btn('clip-quote','修繕　'+cost+'コイン','sun'));
  return row(btn('clip-leave',cost?'あとで':'部屋に戻る','mint'),!cost?'':wallet(s).coins<cost?
   '<button disabled>残高不足</button>':btn('clip-repair','修繕　'+cost+'コイン','sun'));
 }
 if(p==='done')return row(btn('clip-leave','部屋に戻る','mint'));
 if(!['ready','press'].includes(p))return row('<button disabled>'+(
  {snap:'パチン！',pause:'……',rage:'シャーッ！',dash:'待って！',shred:'バリバリバリッ！',fixed:'修繕完了'})[p]+'</button>');
 return row(...clawNames.map((name,i)=>{
  const n=s.nails.cut.filter(x=>clawPaw(x)===i).length;
  return btn('clip-paw'+i,name+'<br>'+n+' / '+(clawStarts[i+1]-clawStarts[i]),i===a.paw?'mint':'');
 }))+row(btn('clip-leave','ここでやめる'),p==='press'?btn('clip-cut','切る','sun'):'<button disabled>肉球を選ぶ</button>');
}
function clawCaption(){
 const a=s.clip;
 switch(a.phase){
 case 'sofa':return '下僕「またソファで！　爪、切ろうか？」';
 case 'ready':return s.nails.cut.filter(i=>clawPaw(i)===a.paw).length===clawStarts[a.paw+1]-clawStarts[a.paw]?
  'この足はおしまい。別の足を選ぼう。':a.paw<2?'指先の肉球をタップ。少し下にも１つ。':'４つの指先から肉球をひとつタップ。';
 case 'press':return 'もう一度タップで切る。……いけそう？';
 case 'snap':return 'パチンッ！';
 case 'pause':return '……。';
 case 'rage':return '下僕「わっ！　ごめんごめん！」';
 case 'dash':return '下僕「そっちはソファ……！」';
 case 'shred':return '下僕「ソファを守るために切ったのに！」';
 case 'bill':return !clawDamage(s)&&a.start<18?'下僕「……あれ？　新しい傷がない！」':clawCost(s)>wallet(s).coins?
  ledgerInfo(s).pockets.length?'修繕の見積もりで財布を選べます。':'コインが足りません。「お世話」から後で修繕できます。':'修繕は「お世話」からでもできます。';
 case 'done':return '下僕「全部切れた……！」';
 case 'fixed':return '下僕「直したばっかりだよ？」';
 }
}
function clawControl(id){
 if(s.clip?.phase==='bill'&&/^(quote|pay)-?/.test(id)){
  const [action,key,amt]=id.split('-'),cost=clawCost(s),src=Number(key)?{id:Number(key),amount:Number(amt)}:null;
  const q=purchaseQuote(s,cost,src);
  if(!q||!cost||popup.open&&menu!=='clawPay')return;
  if(action==='quote')return display('clawPay',heading('ソファの修繕')+'<p>費用 '+cost+' コイン</p>'+
   purchaseOptions(s,cost,q,'clip-quote-')+
   (q.left>=0n?btn('clip-pay-'+(q.pocket?.id||0)+'-'+q.amount,'この金額で頼む','sun'):'')+btn('back','戻る'));
  if(menu==='clawPay'&&financeCommit(v=>{
   if(q.pocket&&!transferCoins(v,q.pocket.id,q.amount,false))return false;
   return clawRepair(v);
  })){close();lastPanel='';hud();draw(s)}
  return;
 }

 const stopped=id==='leave'&&['ready','press'].includes(s.clip?.phase);
 if(s.clip){
  if(popup.open||!clawAction(s,id))return;
 }else{
  if(popup.open&&menu!=='careMenu'||!popup.open&&!clawOffer())return;
  if(!['open','mend'].includes(id)||id==='mend'&&!clawCost(s))return;
  if(!clawStart(s,id==='open'?'ready':'bill'))return;
  if(popup.open)close();
 }
 press=null;until=0;keys.clear();lastPanel='';
 if(stopped)flash('爪切りはここまで。あと'+(18-clawCount(s))+'本。',2.4);
 save();hud();draw(s);
}
function clawPointer(pt){
 const a=s.clip;
 if(!['ready','press'].includes(a.phase))return;
 for(let i=clawStarts[a.paw];i<clawStarts[a.paw+1];i++){
  const q=toeSpot(i);
  if(dist(q,pt)<=26||a.toe===i&&dist(clawTip(q,41),pt)<=23){
   activate('clip-toe'+i);return;
  }
 }
}
