// A thumbnail of the gift stays with its letter, including after a move.
function fanSign(m,x,y,scale){
 g.save();g.translate(x,y);g.scale(scale,scale);
 block(-4,-21,8,24,'#b36740');block(-49,-56,98,38,'#f5bb77');
 r(-45,-52,90,29,'#fff0b6');r(-45,-24,90,2,'#df9b5f');
 g.fillStyle=ink;g.font='bold 16px sans-serif';g.textAlign='center';
 g.fillText(m.name+'邸',0,-32,85);g.restore();
}
function fanRoom(v){
 if(!v.fan)return;
 for(const m of fanList(v)){
  if(m.state!=='placed')continue;
  if(m.theme==='sign')fanSign(m,boxSpot.x+45,boxSpot.y,.55);
  if(m.theme==='portrait'){
   block(9,10,44,34,'#d5934e');r(13,14,36,25,cream);
   withCatStyle(m.coat,()=>{cat(22,34,0,.14);cat(38,36,0,.19)});
  }
  if(m.theme==='blanket'||m.theme==='cushion'){
   const rug=m.theme==='blanket',x=rug?112:197,y=rug?155:249;
   block(x,y,rug?43:32,18,rug?'#65bfc0':'#ae6482');
   for(let k=0;k<3;k++)r(x+6+k*8,y+3,3,12,cream);
  }
  if(m.theme==='box'){block(286,184,36,22,'#dd9559');r(290,186,28,4,'#985842');r(300,192,6,12,cream)}
 }
}
function fanCanvas(x,id){
 return '<canvas id="'+esc(id)+'" width="320" height="146" aria-label="'+esc(x.label)+'"></canvas>';
}
function fanPaint(x,id){fanPostcard(x.m,id)}
function fanPostcard(m,id){
 const c=$(id);
 if(!c)return;
 const previous=g;
 try{
  g=c.getContext('2d');g.imageSmoothingEnabled=false;
  r(0,0,320,146,'#f9d6a3');
  for(let i=0;i<17;i++)r(i*21,0,2,85,'#f6c784');
  r(0,83,320,63,'#e7a561');r(0,80,320,7,'#9c513b');
  for(let i=0;i<4;i++)r(0,92+i*16,320,2,'#cb734b');
  block(22,98,278,38,'#438f92');r(29,103,264,27,'#9cd7c5');
  const type=m.theme,photo=m.photo;
  withCatStyle(photo?.coat??m.coat,()=>{
   const age=photo?.stage??'adult',size=growth[age].size;
   if(type==='sign'||type==='box'){
    const sign=type==='sign';
    block(sign?50:85,72,sign?128:70,34,'#aa633f');
    cat(sign?116:168,108,sign?0:17,.87*size,false,age);
    block(sign?47:83,sign?75:96,sign?134:74,sign?48:26,'#dc985d');
    r(sign?108:113,sign?78:98,15,sign?43:22,'#ffd890');
    if(sign)fanSign(m,238,122,1.05);
   }else if(type==='portrait'){
    block(24,13,148,72,'#b9653f');r(31,19,134,59,cream);
    cat(71,72,30,.38,false,'kitten');cat(122,72,30,.53,false,'adult');
    cat(224,123,16,.9*size,false,age);
   }else if(type==='can'){
    cat(211,121,18,1.01*size,false,age);
    for(const x of [65,107]){block(x,92,38,28,'#fc8968');block(x-1,89,40,7,cream);r(x+7,104,20,7,gold)}
   }else if(type==='blanket'){
    block(55,65,214,59,'#eeb36a');
    cat(142,120,30,.92*size,false,age);
    block(123,51,142,75,'#6fa6be');block(48,89,101,36,'#99c7cd');
    for(let x=141;x<262;x+=21)r(x,56,5,66,'#ffd89f');
   }else{
    block(83,97,154,32,'#cc6586');r(92,100,136,6,'#ffd0a2');
    cat(160,107,0,.91*size,false,age);
   }
  });
 }finally{g=previous}
}
const fanButton=(action,label,style='')=>btn('fan-'+action,label,style);
const fanStatus={held:'事務所でお預かり',sent:'シロネコ急便',received:'未開封',opened:'開封済み',placed:'設置中'};
function fanPage(title,body,render){
 display('fan','<section class="fan">'+heading(title)+body+row(btn('social-menu','SNSへ','link'),btn('back','部屋に戻る','link'))+'</section>',render);
}
function fanMenu(page=0,all=false,message=''){
 const mail=fanList(s),pending=mail.filter(fanPending).length,unread=fanUnread(s);
 const awards=fanAwards(s).length;
 const list=all?mail:mail.filter(m=>!fanOpened(m));
 const more=page*8+8<list.length;
 let body=(message?'<p class="fanNote">'+message+'</p>':'')+
  '<small>ファンからの便はすべて事務所でお預かりします。住所を知らせる必要はありません。</small>';
 if(pending||awards)body+='<section class="fanNote"><b>シロネコ急便です。</b><br>'+[pending?'事務所の便 '+pending+'通':'',awards?'記念品 '+awards+'件':''].filter(Boolean).join('、')+'をお預かりしています。'+
  fanButton('all','まとめて受け取る','mint')+'<small>開封は好きなときに。後回しでも失効しません。</small></section>';
 if(s.social?.channels.some(c=>c.awards.length))body+=fanButton('awards','媒体からの記念品を見る');
 if(!mail.length)body+='<p>まだお届けものはありません。媒体ごとにフォロワー100人で最初のお手紙、5,000人で小包が届きます。</p>';
 else{
  body+=row(fanButton('page-0-0','未開封 '+unread,all?'':'mint'),fanButton('page-0-1','すべて '+mail.length,all?'mint':''));
  body+=list.slice(page*8,page*8+8).map(m=>fanButton('item-'+m.id,
   (m.gift?'小包と手紙':'手紙')+'　'+esc(m.name)+'様'+
   '<small>'+m.date+'　'+fanStatus[m.state]+(m.thanks?'　肉球印':'')+'</small>','fanItem')).join('');
  const tail=all?'-1':'-0';
  if(more||page)body+=row(page?fanButton('page-'+(page-1)+tail,'前の便'):'',more?fanButton('page-'+(page+1)+tail,'次の便'):'');
 }
 fanPage('事務所の受取箱',body,()=>fanMenu(page,all));
}
function fanDetail(id){
 const m=fanLetter(s,id),p=socialPost(s,m.post);
 const [item,text,scene]=fanGifts[m.theme];
 let body='<small>'+m.date+'　'+socialMedia[m.channel].name+'　'+fanStatus[m.state]+'</small>'+
  '<div class="fanLetter"><b>事務所気付　'+esc(m.name)+'様</b>';
 if(!fanOpened(m)){
  body+='<p>'+(m.gift?'お手紙と小包':'お手紙')+'を１通お預かりしました。</p>シロネコ急便　ご依頼主　事務所</div>'+
   (fanPending(m)?fanButton('take-'+id,'受け取る','mint'):fanButton('open-'+id,'開ける','sun'));
 }else{
  body+='<p>'+esc(m.signature)+'へ</p><p>'+(m.gift?text:fanLines[m.theme][0])+'</p><aside>'+fanWriters[m.writer]+'より</aside>'+
   (m.thanks?'<strong>肉球印　お礼済み</strong>':'')+'</div>'+
   '<small>きっかけ　'+p.day+'日目の投稿'+(p.status==='public'?'':'（現在は公開していません）')+'</small>';
  if(m.gift){
   body+='<h3>'+item+'</h3>';
   if(m.theme==='can')body+='<p>ごちそうの在庫に１缶加えました。今あるお魚の猫缶は '+(s.living?.stock.fish??0)+'缶です。</p>'+btn('living-menu','暮らしの道具へ');
   else if(m.state==='placed'||m.photo){
    body+='<canvas id="fanCard" width="320" height="146" aria-label="'+scene+'"></canvas><p>'+scene+'</p>'+
     (m.photo?'<small>記念写真を残しました。SNSの素材から選べます。</small>':fanButton('snap-'+id,'記念写真に残す','mint'))+
     (m.state==='placed'?fanButton('store-'+id,'しまう'):fanButton('place-'+id,'もう一度飾る'));
   }else{
    const replace=fanList(s).some(x=>x.theme===m.theme&&x.state==='placed');
    body+=fanButton('place-'+id,replace?'先に置いた同じ品をしまって飾る':'部屋に置く','mint');
   }
  }
  if(!m.thanks)body+=fanButton('thanks-'+id,'事務所から肉球印でお礼を返す')+
   '<small>お礼は任意です。時間と投稿枠は使いません。ゲームの外への送信はありません。</small>';
 }
 fanPage(m.gift?'小包とお手紙':'お手紙',body+fanButton('menu','受取箱に戻る','link'));
 if(m.gift&&fanOpened(m))fanPostcard(m,'fanCard');
}
function fanAction(id){
 if(id==='fan-menu')return fanMenu();
 if(menu!=='fan'||!popup.open)return;
 const [,act,key,all]=id.split('-'),n=Number(key);
 if(act==='awards')return socialGifts();
 if(act==='page')return fanMenu(n,all==='1');
 if(act==='item'&&fanLetter(s,n))return fanDetail(n);
 if(act==='all'){
  if(financeCommit(v=>fanCollect(v)))fanMenu(0,false,'受け取りました。どの便からでも開けられます。');
  return;
 }
 if(financeCommit(v=>fanChange(v,n,act)))fanDetail(n);
}
