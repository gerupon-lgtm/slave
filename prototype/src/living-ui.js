// All button ids are internal keys. The persisted data never stores a dialog
// or a pending charge. Recheck the price on the draft before collecting it.
const livingButton=(id,label,style='')=>btn('living-'+id,label,style);
const livingAmount=(label,n)=>'<div class="ledger"><span>'+label+'（コイン）</span><div>'+coinDisplay(n)+'</div></div>';
const livingCoins=v=>livingAmount('ふだんの財布',wallet(v).coins);
const livingBack=()=>livingButton('menu','暮らしの道具へ','link');
const livingBox=(title,body)=>'<div class="livingItem"><h3>'+title+'</h3>'+body+'</div>';
const livingScratcherButton=v=>livingLureReady(v)?livingButton('lure','爪とぎ器に誘う','sun'):'';
function livingPage(title,content,message=''){
 display('living','<section class="estate living">'+heading(title)+livingCoins(s)+
  (message?'<p class="livingMessage" role="status">'+esc(message)+'</p>':'')+
  content+livingBack()+btn('back','部屋に戻る','link')+'</section>');
}
function livingMenu(){
 const expiry=livingExpiry(s),count=s.living?.opened.reduce((n,o)=>n+o.count,0)??0;
 const repairs=Object.keys(livingRepairs).filter(id=>livingRepairCost(s,id)).length;
 const card=(id,label,summary)=>livingButton(id,'<b>'+label+'</b><small>'+summary+'</small>','livingCard');
 display('living','<section class="estate living">'+heading('暮らしの道具')+livingCoins(s)+
  '<p>いつものごはん、水、猫砂とお世話は無料。今日は何をしよう？</p>'+
  (expiry?'<p class="livingMessage">'+expiry+'</p>':'')+
  card('food','特別なごはん',count?'取り置き '+count+'食　もう一度出せます':'高級猫缶・記念日のおやつ・最近の好み')+
  card('machines','家電と押し入れ','今のまま寝ると、明日の自由時間 ＋'+livingBonus(s)+'分')+
  card('guards','予防と修繕',repairs?'見積もり '+repairs+'件　直すかどうかは自由です':'カバー・爪とぎ器・滑り止め')+
  btn('estate-menu','住まいと家計へ','link')+btn('back','部屋に戻る','link')+'</section>',livingMenu);
}
function livingShopButton(id){
 const item=livingQuote(s,id);
 return item?livingButton('view-'+id,item.name+'　'+item.cost+' コイン','mint'):'';
}
function livingMachinesMenu(message=''){
 const seasonal=typeof seasonalAppliance==='function'&&{heater:'石油ファンヒーター',fan:'扇風機'}[seasonalAppliance(s)];
 const all=s.living?.machines||[],buy=Object.keys(livingMachines).map(id=>{
  const m=livingMachines[id],active=livingActive(s,id);
  return livingButton('view-'+id,'<b>'+m.name+'　'+m.cost+' コイン</b><small>'+
   (active?'稼働中　':'')+'翌朝 ＋'+m.minutes+'分　'+m.about+'</small>','livingCard');
 }).join('');
 const machine=(m,i)=>{
  const item=livingMachines[m.id];
  const state={on:'稼働中',off:'停止中',boxed:'未開封',stored:'押し入れ'}[m.status];
  return livingBox(item.name+'　'+state,
   '<small>購入額 '+m.paid+' コイン　'+(m.protected?'保護中':'')+
   (m.status==='on'?'翌朝 ＋'+item.minutes+'分':'加算なし')+'</small>'+
   row(m.status==='on'?livingButton('off-'+i,'止める'):livingButton('on-'+i,m.status==='boxed'?'開けて使う':'設置して使う','mint'),
    m.status==='stored'?'':livingButton('store-'+i,m.status==='boxed'?'開けてしまう':'しまう'),
    livingButton('protect-'+i,m.protected?'保護を解除':'保護する')));
 };
 const current=all.map(machine).join('');
 const remote=s.living?.remote?'<p>給餌器の遠隔機能あり。おやつの回数と加算時間は共通です。</p>'+livingButton('food','おやつを選ぶ'):livingShopButton('remote');
 livingPage('家電と押し入れ',
  '<p>今のまま寝ると、明日は <b>＋'+livingBonus(s)+'分</b>。同じ家事は１台だけ、合計30分まで。維持費はかかりません。</p>'+
  (s.gameStart?'<small>季節の家電　'+(seasonal?seasonal+'は部屋でタップ。':'２台とも押し入れに保管中。')+'</small>':'')+
  (current?'<h3>持っている家電</h3>'+current+remote+
   '<small>同じ種類を設置すると、今の１台は押し入れに戻ります。付け替えても今日の時間は変わりません。</small>':'')+
  '<h3>家電を選ぶ</h3>'+buy,message);
}
function livingFoodMenu(message=''){
 const a=s.living;
 const stocked=(id,day,count)=>{
  const why=livingFoodBlock(s,id);
  const offer=day?'もう一度出す':'開けて出す';
  const remote=id==='feast'&&a.remote&&livingActive(s,'feeder');
  const due=day?(day===s.day?'明日':'今日')+'の就寝まで・あと１回':'未開封';
  return livingBox(livingFood[id].name+' ×'+count,'<small>'+due+'</small>'+
   (why?'<p>'+why+'</p>':livingButton('offer-'+id+'-'+day,offer,'mint')+
    (remote?livingButton('remote-'+id+'-'+day,'給餌器から出す'):''))
   +(day?livingButton('discard-'+id+'-'+day,'１食を片付ける','link'):''));
 };
 const saved=(a?.opened||[]).map(o=>stocked(o.id,o.day,o.count)).join('');
 const stock=Object.keys(livingFood).filter(id=>a?.stock[id]).map(id=>stocked(id,0,a.stock[id])).join('');
 const tastes=Object.keys(livingFood).map(id=>{
  const t=livingTaste(s,id);
  return t?livingBox(livingFood[id].name+(livingFavourite(s,id)?'　★ 最近のお気に入り':''),
   '<small>'+t.recent.map(n=>Math.abs(n)+'日目　'+(n>0?'食べた':'ひと嗅ぎ')).join('<br>')+'</small>'):'';
 }).join('');
 const usual=canVisit(s)&&!s.target&&(s.meal==='empty'||s.house.pace?.asking);
 livingPage('特別なごはん',
  '<p>１食ずつ買えます。おやつは普段のものと合わせて１日１回。食べたらその日はおしまいです。</p>'+
  (usual?livingButton('usual','いつものごはんへ　無料'):'')+
  (saved?'<h3>取り置き</h3>'+saved:'')+
  (stock?'<h3>戸棚</h3>'+stock:'')+
  '<h3>買い足す</h3>'+Object.keys(livingFood).map(livingShopButton).join('')+
  '<h3>'+esc(s.name)+'の好み</h3>'+(tastes||'<small>まだ味の記録はありません。</small>')+
  '<p>その味を出した直近３日で、２日以上食べたら「最近のお気に入り」。同じ日に出し直しても１日分です。</p>',message);
}
function livingGuardsMenu(message=''){
 const repairs=Object.keys(livingRepairs).map(id=>{
  const cost=livingRepairCost(s,id);
  if(!cost)return '';
  const free={paper:'自分で紙を貼る',curtain:'自分で繕う'}[id];
  return livingBox(livingRepairs[id].name,(id==='sofa'?'<small>裂け傷 '+s.house.tears+'本。３本ごとに１コイン、最大６コイン。</small>':'')+
   (free?livingButton('mend-'+id,free+'　無料'):'')+livingButton('view-'+id,'見積もりを見る　'+cost+' コイン','mint'));
 }).join('');
 const guards=Object.entries(livingGuards).map(([id,g])=>{
  const state=s.living?.[id]??'none';
  const label={none:'',stored:'押し入れ',on:'使用中',plate:'飾り皿に使用中',vase:'花瓶に使用中'}[state];
  const positions=id==='mat'?{plate:'飾り皿に置く',vase:'花瓶に置く'}:{on:'設置する'};
  const use=Object.entries({...positions,stored:'しまう'}).filter(([k])=>k!==state).map(([k,text])=>livingButton('place-'+id+'-'+k,text));
  return livingBox(g.name+(label?'　'+label:''),'<small>'+g.about+'</small>'+
   (state==='none'?livingButton('view-'+id,'購入を検討　'+g.cost+' コイン','mint'):row(...use)));
 }).join('');
 livingPage('予防と修繕',
  '<p>予防具は買い切り。今ある傷はそのまま残ります。修繕は後日でも大丈夫。</p>'+
  '<h3>修繕・買い直し</h3>'+(repairs||'<small>今は修繕が必要な物はありません。</small>')+
  '<p>破片の片付けは無料。普段の食器は引き続き使えます。</p>'+
  '<h3>予防具</h3>'+guards,message);
}
function livingCategory(id){
 if(Object.hasOwn(livingFood,id))return ['food',livingFoodMenu];
 if(Object.hasOwn(livingMachines,id)||id==='remote')return ['machines',livingMachinesMenu];
 return ['guards',livingGuardsMenu];
}
function livingConfirm(id,trade=-1,source=null){
 const q=livingQuote(s,id,trade);
 if(!q)return;
 const appliance=Object.hasOwn(livingMachines,id),repair=Object.hasOwn(livingRepairs,id);
 const payment=purchaseQuote(s,q.cost,source);
 if(!payment)return;
 const left=payment.left,charge=source?'-'+source.id+'-'+source.amount:'';
 const submit=(place,label,style='sun')=>livingButton('pay-'+id+'-'+(trade+1)+'-'+place+'-'+q.cost+charge,label,style);
 const choices=appliance?(s.living?.machines||[]).map((m,i)=>{
  const discount=livingTrade(s,id,i);
  if(!discount)return '';
  return livingButton('view-'+id+'-'+(i+1),'押し入れの'+(i+1)+'台目を下取り　−'+discount,trade===i?'mint':'');
 }).join(''):'';
 let actions=submit('on',repair?'この金額で頼む':appliance?'購入して使う':id==='remote'?'遠隔機能を追加':'購入する');
 if(appliance)actions+=submit('boxed','買って箱のまま保管','');
 if(id==='mat')actions=submit('plate','購入して飾り皿に置く')+submit('vase','購入して花瓶に置く','mint');
 const about=livingMachines[id]?.about||livingGuards[id]?.about||
  (id==='remote'?'記念日のごちそうを出せます。時短やおやつの回数は増えません。':'');
 livingPage(q.name,(about?'<p>'+about+'</p>':'')+
  (choices?livingButton('view-'+id,'今の品を残す',trade<0?'mint':'')+choices:'')+
  (appliance?'<p>'+(trade<0?'下取りなし。今ある家電も手元に残ります。':'今の１台を手放し、'+q.discount+' コイン引き。')+
   (s.living?.machines.some(m=>m.id===id&&m.status==='on')?'使うと稼働中の１台は押し入れへ。':'')+'</p>':'')+
  '<p>支払い <b>'+q.cost+' コイン</b></p>'+
  (left<0n?'<p class="livingMessage">あと '+(-left)+' コイン必要です。</p>':livingAmount('支払い後のふだんの財布',left))+
  purchaseOptions(s,q.cost,payment,'living-fund-'+id+'-'+(trade+1)+'-')+
  (left<0n?'':actions)+
  livingButton(livingCategory(id)[0],'今回は見送る'));
}
function livingAction(id){
 if(id==='living-lure'&&!popup.open&&livingLureReady(s)){
  if(financeCommit(v=>livingLure(v))){
   flash(s.life.phase==='rest'?'爪とぎ器へ、すたすた。':'ちらっ。今はこっちが気になるみたい。',2);
   hud();
  }
  return;
 }
 if(!popup.open||!ownerRoom(s)||s.relocation||s.quiz||s.thrill||blocked&&!trial)return;
 if(id==='living-menu')return livingMenu();
 if(menu!=='living')return;
 const [,verb,key,arg,place,amount,pocket,use]=id.split('-');
 if(verb==='machines')return livingMachinesMenu();
 if(verb==='food')return livingFoodMenu();
 if(verb==='guards')return livingGuardsMenu();
 if(verb==='usual'&&canVisit(s)){close();return activate('food')}
 if(verb==='view')return livingConfirm(key,Number(arg||0)-1);
 // Only commands from the currently visible view can change persisted data.
 if(!Array.from(popup.querySelectorAll('button[data-act]')).some(el=>el.dataset.act===id&&!el.disabled))return;
 if(verb==='fund'){
  return livingConfirm(key,Number(arg)-1,place==='0'?null:{id:Number(place),amount:Number(amount)});
 }
 if(verb==='pay'){
  const trade=Number(arg)-1;
  const source=pocket?{id:Number(pocket),amount:Number(use)}:null;
  if(financeCommit(v=>livingQuote(v,key,trade)?.cost===Number(amount)&&livingBuy(v,key,trade,place,source)))
   livingCategory(key)[1](Object.hasOwn(livingRepairs,key)?'直りました。':'購入しました。');
 }else if(['on','off','store','protect'].includes(verb)){
  if(financeCommit(v=>livingMachine(v,Number(key),verb)))livingMachinesMenu();
 }else if(verb==='mend'||verb==='place'){
  if(financeCommit(v=>verb==='mend'?livingMend(v,key):livingInstall(v,key,arg)))livingGuardsMenu();
 }else if(verb==='discard'){
  if(financeCommit(v=>livingDiscard(v,key,Number(arg))))livingFoodMenu('１食を片付けました。');
 }else if(verb==='offer'||verb==='remote'){
  let result;
  if(!financeCommit(v=>{
   result=livingOffer(v,key,Number(arg),verb==='remote');
   return !!result;
  }))return;
  if(result==='ate'){
   close();hud();flash(key==='feast'?'ぺろり。今日のおやつはおしまい。':'ひと口、もうひと口。',2);return;
  }
  if(result==='finished')return livingFoodMenu('ひと嗅ぎして、ぷいっ。２回目なので片付けました。');
  livingPage('ひと嗅ぎして、ぷいっ',
   '<p>まだ食べていません。明日の就寝までに、もう１回だけ出せます。</p>'+
   livingButton('food','しまう','mint')+livingButton('discard-'+key+'-'+s.day,'片付ける')+
   livingButton('usual','しまって、いつものごはんへ　無料'));
 }
}

// Draw behind the cat and the existing dishes, in the room's 360px grid.
// Camera and diary frames without household data retain their original art.
function drawLivingDevices(v){
 const a=v.living;
 if(!a)return;
 const t=v.catTime||0,steel='#7588a4',shell='#fff5da',signal='#4beacc';
 const lamp=(x,y,on)=>{r(x,y,6,4,ink);r(x+1,y+1,4,2,on?signal:steel)};
 if(a.cover==='on'){
  block(8,97,71,12,'#286967');r(10,99,67,3,'#5bcbb3');
  for(let x=13;x<73;x+=10)r(x,101,4,4,cream);
 }
 if(a.scratcher==='on'){
  shadow(89,132,15,4);block(75,126,28,7,'#b56436');
  block(83,102,12,27,'#e3a05e');
  for(let y=105;y<127;y+=4)r(85,y,8,2,'#ffdc95');
  block(81,98,16,8,'#d4584e');r(85,100,5,2,'#ffa677');
 }
 for(const machine of a.machines){
  const on=machine.status==='on';
  if(!on&&machine.status!=='off')continue;
  if(machine.id==='water'){
   shadow(128,144,16,4);block(113,130,30,15,'#408aaf');
   block(112,126,32,12,shell);r(116,129,24,6,'#55cce3');
   block(123,114,11,18,'#94dfea');block(120,112,17,8,shell);
   if(on){
    const pulse=Math.floor(t*8)%6;
    for(const x of [120,135]){r(x,118,3,15,'#5fcfdc');r(x,119+pulse,2,5,'#e2fcff')}
    r(126,110-pulse/2,4,4,'#b7fffb');
   }
   lamp(125,139,on);
  }else if(machine.id==='feeder'){
   shadow(20,149,16,4);block(8,114,25,24,'#9ecad2');
   r(11,118,18,12,'#f1ac54');r(12,116,4,13,'#fff4c6');
   for(let j=0;j<6;j++)r(17+(j*5)%10,119+(j*3)%11,3,2,'#b76638');
   block(6,110,29,8,aqua);block(5,130,30,19,shell);block(15,136,18,12,steel);
   r(19,140,14,6,ink);lamp(8,133,on);r(8,141,5,3,a.remote?red:gold);
  }else if(machine.id==='tray'){
   block(293,199,61,35,'#6badab');block(295,195,57,34,shell);
   block(303,203,41,25,'#34505e');r(308,208,31,17,'#623f47');
   r(312,217,23,7,'#eab877');lamp(339,198,on);
   if(on)r(298,208+Math.round(Math.sin(t*3)*4),3,7,'#31baae');
  }else if(machine.id==='robot'){
   const {x,y}=a.robot;
   shadow(x,y+5,19,5);oval(x,y,17,8,steel);oval(x,y-4,18,9,shell);
   oval(x-4,y-6,6,4,aqua);r(x-6,y-8,4,2,signal);lamp(x+6,y-5,on);
   if(on&&v.house.sand?.length)for(const side of [-1,1]){
    const angle=t*7+side;
    r(x+side*11+Math.cos(angle)*4,y+5+Math.sin(angle)*2,5,2,ink);
   }
  }
 }
}
