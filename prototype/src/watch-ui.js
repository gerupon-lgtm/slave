// Replay the saved cat's coat, age, room and gestures, independent of today's
// home and possessions. Keep the temporary context out of the main canvas.
function watchTitle(m){
 return m.mode==='live'?watchEvents[m.event]?.[1]||watchFaults[m.event]||'今は誰もいないみたい。':
  m.mode==='fixed'?watchSites[m.site]+'の定点撮影':watchModes[m.mode]+'で撮影';
}
function watchCanvas(m,id){
 const height=m.mode==='live'?210:360;
 return '<canvas class="watchCanvas" id="'+esc(id)+'" width="360" height="'+height+
  '" aria-label="'+esc(watchTitle(m))+'"></canvas>';
}
function watchBackdrop(m,t){
 const {site,event}=m,wall=residences[m.home].wall;
 r(0,0,360,210,'#ffdb9d');
 for(let x=6;x<360;x+=14)r(x,0,2,120,'#f3bd83');
 r(0,100,360,110,'#cc8352');
 for(let y=108;y<210;y+=18){
  r(0,y,360,16,'#f4ae65');
  for(let x=(y/18%2)*70;x<360;x+=110)r(x,y,2,17,'#d48750');
 }
 r(0,96,360,12,'#88423e');r(0,96,360,4,'#ac5c42');
 if(event==='ceiling'){
  r(0,0,360,210,'#f5cf93');
  for(let x=0;x<360;x+=38)r(x,0,2,210,'#dfae7f');
  block(120,48,120,110,'#d9ad75');block(127,53,106,99,'#fff9df');block(172,93,16,16,cream);
  return;
 }
 if(site==='door'||site==='hall'){
  block(115,-8,130,117,'#ad5737');block(127,-6,106,108,'#df8751');
  block(136,3,88,39,'#7bd2d9');r(176,4,7,37,ink);r(139,17,84,4,ink);
  block(137,51,81,43,'#c87044','#a65434');block(202,56,20,12,gold);
  block(47,138,266,55,wall);r(54,145,252,3,'#ffdf94');r(54,183,252,3,'#ffdf94');
  for(let i=0;i<2;i++){block(299+i*23,92,21,40,'#4a3762');block(299+i*23,107,21,28,'#fcab6c')}
 }else{
  block(42,-13,162,88,'#96dfe8');r(47,0,22,60,'#d7f8f3');r(95,0,4,65,cream);r(148,0,5,65,cream);
  block(35,65,178,11,'#a95f42');
  for(const x of [25,175])for(let i=0;i<4;i++){
   r(x+i*10,0,10,82+i%2*4,wall);r(x+i*10+1,0,3,78,'#ffffff39');
  }
  block(278,48,31,36,'#8f4544');block(274,43,39,14,'#df7152');
  for(let i=0;i<5;i++)block(268+i*11,15+Math.abs(i-2)*8,13,25,i%2?'#409b74':'#78bc6f');
  block(253,76,91,46,'#ca7952');block(247,73,101,12,'#f79b56');
  if(site==='table'){
   for(const x of [35,288])block(x,139,26,70,'#864239');
   block(12,103,335,61,'#995039');block(8,92,344,58,'#f7ba67');
   for(let i=0;i<4;i++)r(12,97+i*13,335,2,'#df9b53');
  }else{
   block(11,69,338,134,'#8c4b40');block(13,89,334,97,'#efbb87');
   block(16,83,328,80,'#fff6d6');block(27,90,91,60,'#ffc78d','#dc9970');block(28,84,90,58,'#fff1cb','#e9b689');
   const move=event==='roll'?Math.round(6*wormTurn(6.6*t)):0;
   block(99+move,84,244-move,102,wall);
   r(102+move,88,238-move,70,'#ffffff36');r(111+move,88,9,95,'#fff2c3');
   for(let i=0;i<4;i++){
    const x=142+i*51+move;
    r(x,88,3,95,'#ffffff38');
    r(x+6,153+move,23,4,'#41234540');r(x+18,149+move,13,4,'#41234540');
   }
  }
 }
}
function watchDrawLive(m,t){
 watchBackdrop(m,t);
 const {event,site}=m;
 if(!event||event==='ceiling')return;
 if(event==='nose'){
  r(0,0,360,210,'#fff3e1b8');
  for(const x of [131,225])oval(x,92,64,43,'#ea8799bd','#fee3da');
  oval(180,124,55,38,'#e5829480','#ffe4d8');
  return;
 }
 const size=growth[m.stage].size,base=site==='bed'?142:site==='table'?135:168;
 const x=event==='dash'?411-465*t:event==='pillow'?125:event==='search'?186+46*Math.cos(t*6.28):183;
 const clock=t*6.6,hop=event==='leap'?49*Math.max(0,Math.sin(2*Math.PI*t)):0;
 if(event==='roll'){
  g.save();g.translate(180,121);g.scale(1.35*size,1.35*size);
  wormPose({cat:{x:0,y:20},life:{phase:'wormRoll',right:false,time:clock}});
  g.restore();return;
 }
 shadow(x,base,50*size,9);
 if(['nap','pillow','sleep','ear'].includes(event)){
  g.save();g.translate(x-scratchBowl.x,base-scratchBowl.y);
  bowlPose({phase:'bowlSleep',time:1.4+clock,right:false},null,1.94*size);
  g.restore();
  if(event==='ear'&&t>.2&&t<.4)for(let i=0;i<3;i++)r(x-56+i*10,base-84+i*2,4,9,gold);
 }else{
  const frame=['dash','search'].includes(event)?8+Math.floor(t*30)%4:
   hop?10:event==='ate'||event==='keep'||event==='finished'?17+Math.floor(t*25)%4:
   event==='bored'?31:Math.floor(t*12)%8;
  cat(x,base-hop,frame,1.02*size,event==='search'&&t>.5,m.stage);
 }
 if(event==='hide'||event==='box'){
  const hide=event==='hide';
  block(x-53,base-40,132,56,hide?shirt.blue:'#d89150');
  if(hide)for(let i=0;i<3;i++)r(x-42+i*36,base-34,7,43,shirt.light);
  else r(x+2,base-37,18,50,'#f7c987');
 }
 if(['leap','bored','box'].includes(event))block(x-80,base-16-13*Math.sin(t*37),18,16,red);
 if(['ate','keep','finished'].includes(event))block(x-75,base-12,56,19,aqua);
}
function watchDrawHome(m,p){
 const f=m.frames[Math.round(p*(m.frames.length-1))],v=frameState(f,m.day);
 v.coatId=m.coat;v.previewAge=m.stage;
 const mode=m.mode;
 function zoom(x,y,z){g.scale(z,z);g.translate(-clamp(x-180/z,0,360-360/z),-clamp(y-180/z,0,360-360/z))}
 if(mode==='fixed')zoom(...{bed:[198,265],table:[100,166],hall:[302,130],door:[317,61]}[m.site],2.4);
 if(mode==='stand'){
  const start=m.frames[0];zoom(start[2],start[3]-32,1.42);
 }
 if(mode==='reflex'){
  zoom(v.cat.x,v.cat.y-30,2.65);
  g.save();g.filter='blur(5px)';drawRoom(v);g.restore();
  g.beginPath();g.ellipse(v.cat.x,v.cat.y-28,43,43,0,0,Math.PI*2);g.clip();
 }
 drawRoom(v);
 if(mode==='mic'){
  g.save();g.translate(v.cat.x<178?297:43,317);watchMicArt();g.restore();
 }
 if(mode==='light'){
  const glow=g.createRadialGradient(v.cat.x,v.cat.y-33,12,v.cat.x,v.cat.y-33,175);
  glow.addColorStop(0,'#fff7b921');glow.addColorStop(1,'#37194942');r(0,0,360,360,glow);
 }
}
function watchPreview(m,id,still=false,offset=0){
 const canvas=$(id);
 if(!canvas)return;
 const home=m.mode!=='live',length=home?m.frames.length*(m.mode==='phone'?260:100):6600;
 const start=performance.now();
 let next=0;
 function paint(now){
  if(!popup.open||$(id)!==canvas)return;
  if(now>=next){
   const p=still?offset:((now-start)/length+offset)%1;
   const before=g;
   try{
    g=canvas.getContext('2d');g.imageSmoothingEnabled=false;g.save();
    withCatStyle(m.coat,()=>home?watchDrawHome(m,p):watchDrawLive(m,p));
   }finally{g.restore();g=before}
   next=now+(home?80:40);
  }
  if(!still&&(!home||m.frames.length>1))requestAnimationFrame(paint);
 }
 paint(start);
}
// The same tufted windscreen appears on the shelf, on the camera and in
// the close-up. Only the tips follow the cat's mouth. No microphone input.
function watchMicArt(tug=0){
 block(5,-7,49,15,'#455276');
 r(16,-4,33,3,'#869fbb');r(16,3,37,2,'#303357');
 r(22,-5,3,11,gold);r(26,-5,2,11,ink);
 r(38,0,6,3,'#76e9cd');
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12;
  const x=17*Math.cos(a),y=13*Math.sin(a);
  const length=1+i%3;
  shape([x*.82,y*.82,x+length*Math.cos(a)-1,y+length*Math.sin(a)],null,ink,5);
 }
 oval(0,0,20,15,'#8289a5');
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12,x=17*Math.cos(a),y=13*Math.sin(a);
  const length=1+i%3;
  shape([x*.76,y*.76,x+length*Math.cos(a)-1,y+length*Math.sin(a)],null,
   y<0?'#d7d6e6':i%2?'#606680':'#a0a5c3',3);
 }
 for(let row=-1;row<=1;row++)for(let j=-2;j<=2;j++){
  const x=j*6,y=row*7+(j%2?2:0);
  shape([x+2,y+2,x-1,y-2],null,(j+row)%2?'#c3c7d7':'#606780',2);
 }
 for(let i=-1;i<=1;i++){
  const tip=[-13,-3+i*5,-20-tug,-6+i*(4-.5*tug)-.6*tug];
  shape(tip,null,ink,4);shape(tip,null,i?'#929ab4':'#f2eded',2);
 }
}
function watchMicIcon(type){
 if(type!=='mic'||typeof document==='undefined')return '';
 const canvas=document.createElement('canvas'),before=g;
 if(!canvas.toDataURL)return '';
 canvas.width=88;canvas.height=52;
 try{
  g=canvas.getContext('2d');g.imageSmoothingEnabled=false;g.translate(29,21);g.rotate(.14);watchMicArt();
  return '<img alt="ふわふわの風防" width="70" height="42" style="float:left;image-rendering:pixelated;margin:0 7px 0 0" src="'+canvas.toDataURL()+'">';
 }finally{g=before}
}
function watchMicFrame(t){
 const tug=Math.sin(Math.PI*clamp((t-.62)/.96,0,1));
 watchBackdrop({home:homeId(s),site:'table'},0);
 oval(112,166,76,66,catStyle.fur);
 oval(108,166,53,45,catStyle.bib);
 g.save();g.translate(113-8*tug,76-6*tug);g.scale(2.35,2.35);
 face(0,0,t<.4||tug>.58,-.06);
 g.restore();
 for(const x of [63,155]){g.save();g.translate(x,157);g.scale(2.3,2.3);paw(0,0);g.restore()}
 g.save();g.translate(146,128);g.scale(2,2);g.rotate(.21);watchMicArt(5*tug);g.restore();
 r(0,178,360,32,'#1e1935ee');
 for(let i=0;i<66;i++){
  const h=2+Math.abs(Math.sin(i*.85+9*t))*4+tug*(i>22&&i<51?Math.abs(Math.cos(i))*8:0);
  r(16+i*5,194-h,3,Math.round(2*h),tug>.5?gold:'#90dfde');
 }
}
function watchMicSample(){
 const scene=watchHome(s,'mic');
 if(!scene)return;
 watchPage('外付けマイク','<canvas id="watchMic" class="watchCanvas" width="360" height="210" aria-label="猫がふわふわの風防をかじる"></canvas>'+
   '<p class="watchNote">ごろごろ……カサッ。<br>ふわふわの風防をかじる音まで録れた。</p>'+
   watchBtn('listen','もう一度試す')+watchBtn('home-mic','撮影に戻る','mint'));
 watchListen(scene);
 if(effectsEnabled()&&audio&&typeof effectSamples==='function'){
  const pcm=effectSamples('swish'),fx=audio.createBuffer(1,pcm.length,24000);
  fx.copyToChannel(pcm,0);
  const src=audio.createBufferSource();src.buffer=fx;src.playbackRate.value=.84;
  src.connect(gameOutput());playShort(src,audio.currentTime+.84,fx.duration/.84);
 }
 const canvas=$('watchMic'),start=performance.now();
 function tick(now){
  if(!canvas||!popup.open||$('watchMic')!==canvas)return;
  const before=g,t=Math.min(1.8,(now-start)/1000);
  try{
   g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
   withCatStyle(scene.coat,()=>watchMicFrame(t));
  }finally{g=before}
  if(t<1.8)requestAnimationFrame(tick);
 }
 tick(start);
}
function watchListen(m){
 if(m.mode!=='mic'||!effectsEnabled())return;
 primePurr();
 if(!purrBuffer)return;
 const src=audio.createBufferSource(),gain=audio.createGain();
 src.buffer=purrBuffer;src.playbackRate.value=purrSpeed;
 const f=m.frames.at(-1),close=Math.hypot(f[2]-f[4],f[3]-f[5])<34;
 gain.gain.value=close?.16:.48;
 gain.connect(gameOutput());src.connect(gain);playShort(src,audio.currentTime,1.8);
}

const watchBtn=(act,label,style='')=>btn('watch-'+act,label,style);
const watchSiteLabel=site=>watchSites[site]||{box:'未開封',store:'保管中',on:'使用可'}[site];
const watchSiteOrder=['bed','table','hall','door'];
function watchCoverage(v,verb='enter',selected=0){
 return '<div class="watchGrid">'+watchCameras(v).map(cam=>watchBtn(verb+'-'+cam.id,
  (selected===cam.id?'✓ ':'')+watchSites[cam.site]+(verb==='enter'?'をのぞく':''),selected===cam.id?'mint':'')).join('')+'</div>';
}
function watchLinks(v){
 const q=v.watch?.shift;
 if(!q)return '';
 if(!q.active)return '<p>'+watchHomeClue(v)+'</p>'+
  (v.watch.media.some(m=>m.day===v.day&&m.mode==='live')?watchBtn('album','留守番の記録を見る'):'')+
  (watchCameras(v).some(c=>c.fault)?watchBtn('units','カメラを無料で直す'):'');
 if(!watchCameras(v).length)return '<small>見守りは帰宅後「機材と見守り」で準備できます。</small>';
 return '<h3>見守りカメラ</h3>'+(workLunch(v)?'':'<small>見守るとサボり時間に加算されます。</small>')+watchCoverage(v);
}
function watchPage(title,body,back=true,route){
 const links=watchOffice(s)?row(btn('work-menu','仕事に戻る'),btn('work-finish','勤務終了まで進める','sun')):
  (back?watchBtn('menu','機材と見守りへ','link'):'')+row(btn('estate-menu','住まいと家計へ','link'),btn('back','部屋に戻る','link'));
 display('watch','<section class="watch">'+heading(title)+body+links+'</section>',route);
}
function watchSpace(){
 const used=Math.floor(watchStorageSize(s)*100/watchLimit);
 if(used<80&&!s.watch?.full)return '';
 return '<p class="watchNote">'+(s.watch?.full?'新しい素材を保存できませんでした。':'')+
  '素材の使用量 '+used+'％ ／ 64 MiB</p>'+((used>=90||s.watch?.full)?row(btn('dump','書き出す'),watchBtn('album','整理する')):'');
}
function watchMenu(){
 if(watchOffice(s)){
  if(trial||!workDesk(s))return workMenu();
  const cameras=watchCameras(s);
  return workPage('見守りカメラ',cameras.length?
   '<small>'+(workLunch(s)?'昼休み中は自由に見られます。':'開いている間はサボり時間に数えます。')+'</small>'+
    (cameras.length===1?workButton('watch',workLunch(s)?'見守りを開く':'見守る（サボりに加算）','mint'):watchCoverage(s)):
   '<p>帰宅後に「機材と見守り」でカメラを設置できます。</p>');
 }
 const cameras=watchCameras(s);
 watchPage('機材と見守り',watchSpace()+
  '<p>設置中 '+cameras.length+'台　記録 '+(s.watch?.media.length??0)+'件</p>'+
  (cameras.some(c=>c.fault)?'<p class="watchNote">カメラのお手入れが必要です。設置画面で無料で直せます。</p>':'')+
  row(watchBtn('units','設置・お手入れ','mint'),watchBtn('shop','機材を買う'))+
  row(watchBtn('home-hand','家で撮る'),watchBtn('album','写真と動画'))+
  '<h3>出社する前に</h3><p>見守りカメラを置くと、会社の「仕事」から家をのぞけます。自動録画は上位機と定点カメラで。</p>'+
  btn('work-menu','勤務予定を見る')+btn('living-menu','暮らしの道具で給餌器を準備')+
  '<small>ゲーム内の猫と部屋だけを記録します。端末のカメラやマイクは使いません。機材で自由時間は増えません。</small>',false,watchMenu);
}
function watchShelf(shop,message=''){
 const items=watchItems(s);
 let body=message?'<p class="watchNote">'+message+'</p>':'';
 if(shop){
  body+='<div class="watchNote">ふだんの財布　'+coinDisplay(wallet(s).coins)+' コイン</div>';
  for(const [type,[title,price,details]] of Object.entries(watchGear)){
   if(type==='basic')body+='<h3>見守りカメラ</h3><small>１台で１か所。複数の場所に設置できます。</small>';
   if(type==='speaker')body+='<h3>遠隔操作</h3><small>設置済みの見守りカメラが必要です。給餌は「暮らしの道具」で給餌器18、遠隔機能15とおやつを準備します。</small>';
   if(type==='stand')body+='<h3>家で撮影・編集</h3><small>初期スマホでも写真と動画を残せます。</small>';
   const owned=!watchCamera(type)&&items.find(x=>x.type===type);
   body+=watchBtn(owned?'unit-'+owned.id:'offer-'+type,watchMicIcon(type)+title+'　'+(owned?'購入済み':price+' コイン')+'<small>'+details+'</small>','watchItem');
  }
 }else{
  if(!items.length)body+='<p>買った機材はここで設置できます。</p>';
  body+=items.map(x=>watchBtn('unit-'+x.id,watchMicIcon(x.type)+watchGear[x.type][0]+'　'+watchSiteLabel(x.site)+
   '<small>支払い '+x.paid+' コイン'+(x.lock?'　保護中':'')+(x.fault?'　'+watchFaults[x.fault]:'')+'</small>','watchItem')).join('')+
   watchBtn('shop','機材を買う','mint');
 }
 watchPage(shop?'機材を買う':'設置とお手入れ',body,true,()=>watchShelf(shop));
}
function watchPlaceButtons(type,selected,cmd,id=0,tail='',trade=0){
 const opts=watchCamera(type)?[...watchSiteOrder,'store']:['on','store'];
 if(!id)opts.push('box');
 return '<div class="watchGrid">'+opts.map(site=>{
  const old=watchCameras(s).find(c=>c.site===site&&c.id!==id&&c.id!==trade);
  return watchBtn(cmd+site+tail,(selected===site?'✓ ':'')+watchSiteLabel(site)+
   (old?'<small>今の機材は保管</small>':''),selected===site?'mint':'');
 }).join('')+'</div>';
}
function watchOffer(type,trade=0,site,pocket=0){
 const [name,price,details]=watchGear[type],old=watchUnit(s,trade),discount=watchDiscount(s,type,trade);
 const pockets=[{id:0,name:'ふだん',coins:wallet(s).coins},...ledgerInfo(s).pockets];
 const source=pockets.find(p=>p.id===pocket);
 if(!source)return watchShelf(true);
 const payment=price-discount,coins=source.coins,after=BigInt(coins)-BigInt(payment);
 const tail=pocket?'-'+pocket:'',rentAfter=pocket?BigInt(wallet(s).coins):after;
 site??=(old?old.site:watchCamera(type)?watchSiteOrder.find(p=>!watchCameras(s).some(x=>x.site===p))||'store':'on');
 let body=watchMicIcon(type)+'<p>'+details+'</p><small>定価 '+price+' コイン。維持費はかかりません。</small>';
 const eligible=watchItems(s).filter(c=>watchDiscount(s,type,c.id));
 if(eligible.length){
  body+='<h3>手元のカメラ</h3>'+watchBtn('offer-'+type+'-0-'+site+tail,(trade?'':'✓ ')+'すべて残す',trade?'':'mint')+
   eligible.map(c=>watchBtn('offer-'+type+'-'+c.id+(pocket?'-auto'+tail:''),(trade===c.id?'✓ ':'')+watchGear[c.type][0]+'を下取り'+
    '<small>'+watchSiteLabel(c.site)+'　支払い '+c.paid+' → 値引き '+watchDiscount(s,type,c.id)+'</small>',trade===c.id?'mint':'')).join('');
  if(old)body+='<p class="watchNote">'+watchSiteLabel(old.site)+'の'+watchGear[old.type][0]+'を手放します。'+
   (old.type==='fixed'&&type!=='fixed'?'在宅の定点撮影はできなくなります。':'')+
   (old.type!=='basic'&&type==='basic'?'新しい機材では自動録画ができません。':'')+'保存済みの素材は残ります。</p>';
 }
 body+='<h3>購入後の状態</h3>'+watchPlaceButtons(type,site,'offer-'+type+'-'+trade+'-',0,tail,trade);
 if(pockets.length>1&&payment){
  body+='<h3>支払い元</h3>'+pockets.map(p=>watchBtn('offer-'+type+'-'+trade+'-'+site+'-'+p.id,
   (p.id===pocket?'✓ ':'')+esc(p.name)+'　'+shortCoins(p.coins)+' コイン',p.id===pocket?'mint':'')).join('');
 }
 body+='<div class="watchNote">支払い　'+price+(discount?' − '+discount:'')+' ＝ <b>'+payment+'</b> コイン<br>'+
  esc(source.name)+'　'+coinDisplay(coins)+(after<0n?'　あと '+(-after)+' コイン必要':' → '+coinDisplay(after))+
  (pocket?'<br>ふだんの残高　'+coinDisplay(wallet(s).coins):'')+
  '<br>次の家賃 '+dwelling(s).rent+' コイン'+(after>=0n&&rentAfter<BigInt(dwelling(s).rent)?'　<b>家賃１日分を下回ります。</b>':'')+'</div>'+
  (after<0n?'':watchBtn('buy-'+type+'-'+trade+'-'+site+tail,payment+' コインで買う','sun'))+
  watchBtn('shop','買わずに戻る');
 watchPage(name,body,true,{keepPage:true});
}
function watchUnitPage(id){
 const x=watchUnit(s,id),[name,,details]=watchGear[x.type];
 watchPage(name,watchMicIcon(x.type)+'<p>'+details+'</p><small>支払い '+x.paid+' コイン　'+watchSiteLabel(x.site)+'</small>'+
  (x.fault?watchBtn('change-'+id+'-fix',x.fault==='nose'?'レンズを拭く　無料':'向きを直す　無料','sun'):'')+
  (x.type==='mic'&&x.site==='on'?watchBtn('listen','近くで録る','mint'):'')+
  '<h3>'+(x.site==='box'?'開封して使う':watchCamera(x.type)?'設置場所':'使用と保管')+'</h3>'+
  watchPlaceButtons(x.type,x.site,'change-'+id+'-',id)+
  watchBtn('change-'+id+'-lock',x.lock?'保護を外す':'下取りから保護する')+
  watchBtn('units','機材の一覧へ'),true,{key:'unit-'+id,keepPage:true});
}
function watchLivePage(id,message=''){
 const camera=watchUnit(s,id),m=watchLive(s,camera),q=s.watch.shift;
 if(!m)return workMenu();
 const visible=Object.hasOwn(watchEvents,m.event);
 let body=watchCanvas(m,'watchFeed')+'<div class="watchNote">'+watchTitle(m)+
  (camera.fault?'。帰宅後、無料で直せます。':'')+(message?'<br>'+message:'')+'</div>';
 if(q.request==='ask')body+='<p>上司「今日、もう１件だけお願いできる？」</p>'+
  row(watchBtn('remote-'+id+'-yes','残業を選ぶ','sun'),watchBtn('remote-'+id+'-no','定時で帰る'))+
  '<small>残業は最大120分。断っても減給はありません。</small>';
 if(visible)body+=row(watchBtn('take-'+id+'-photo','写真を撮る','mint'),watchBtn('take-'+id+'-video','動画を残す'));
 if(watchCameras(s).length>1)body+=watchCoverage(s,'switch',id);
 if(q.step<2)body+=watchBtn('next-'+id,'少し後の様子を見る');
 body+=row(btn('work-menu','仕事に戻る'),btn('work-finish','勤務終了まで進める','sun'));
 const call=watchHas(s,'speaker'),toy=watchHas(s,'toy');
 if(call||toy)body+=row(call?watchBtn('remote-'+id+'-call','名前を呼ぶ'):'',
  toy?watchBtn('remote-'+id+'-'+(q.toy?'stop':'start'),q.toy?'おもちゃを止める':'おもちゃを動かす'):'');
 if(s.living?.remote){
  const count=s.living.stock.feast,again=q.food==='keep';
  const why=livingFoodBlock(s,'feast',true)||(q.food==='finished'?'今回はごちそうさま。':!again&&!count?'おやつがありません。':'');
  body+=why?'<small>'+esc(why)+'</small>':watchBtn('remote-'+id+'-feed',again?'取り置いた分をもう一度出す':'おやつを１個出す　残り '+count);
 }
 if(!call&&!toy&&!s.living?.remote)body+='<small>声かけ・おもちゃ・給餌には対応機器が必要です。</small>';
 body+=watchBtn('album','写真と動画を確認する','link')+watchSpace();
 display('watch','<section class="watch">'+heading(watchSites[camera.site]+'　'+['朝','昼','夕方'][q.step])+body+'</section>');
 watchPreview(m,'watchFeed');
}
function watchRecordPage(mode,id=0,message=''){
 const m=watchHome(s,mode,id);
 if(!m)return watchPage('家で撮る','<p>部屋に戻って、機材の設置や向きを確認しよう。</p>');
 let body=watchCanvas(m,'watchFeed')+(message?'<p class="watchNote">'+message+'</p>':'')+
  row(watchBtn('shoot-'+mode+'-'+id+'-photo','写真を撮る','mint'),
   mode!=='end'?watchBtn('shoot-'+mode+'-'+id+'-video','動画を残す'):'')+
  '<small>今の姿を写真に、直前の動きを動画に。ゲームの中だけで記録します。</small>';
 if(mode==='mic')body+=watchBtn('listen','近くで録る');
 if(mode==='light')body+=watchBtn('home-hand','明かりを消す');
 body+='<div class="watchGrid">';
 for(const [value,label] of Object.entries(watchModes)){
  if(value==='fixed')continue;
  if(value!=='hand'&&!watchHas(s,value==='end'?'phone':value))continue;
  body+=watchBtn('home-'+value,(mode===value?'✓ ':'')+label,mode===value?'mint':'');
 }
 for(const c of watchCameras(s))if(c.type==='fixed'&&!c.fault)
  body+=watchBtn('home-fixed-'+c.id,watchSites[c.site]+'の定点',c.id===id?'mint':'');
 body+='</div>'+watchSpace()+watchBtn('album','写真と動画を見る');
 if(typeof socialAction==='function')body+=btn('social-menu','SNSへ');
 watchPage('家で撮る　'+watchModes[mode],body,true,{key:'capture',redraw:true,render:()=>watchRecordPage(mode,id)});
 watchPreview(m,'watchFeed',mode==='end',mode==='end'?1:0);
}
function watchAlbum(page=0,compare=0){
 const all=(s.watch?.media??[]).slice().reverse(),found=s.watch?.found??[];
 const clips=compare?all.filter(x=>x.id!==compare&&(x.video||x.auto)):all;
 page=Math.max(0,Math.min(page,Math.ceil(clips.length/8)-1));
 let body=watchSpace()+'<small>自動録画は家全体で直近10本。保護・手動撮影・使用中の素材は残ります。</small>';
 if(!clips.length)body+='<p>まだ記録はありません。</p>';
 for(const m of clips.slice(page*8,page*8+8)){
  const unseen=m.mode==='live'&&!found.includes(m.event);
  body+=watchBtn(compare?'pair-'+compare+'-'+m.id:'play-'+m.id,
   (unseen?watchSites[m.site]+'の未確認の録画':watchTitle(m))+
   '<small>'+m.day+'日目　'+[m.auto&&'自動録画',m.photo&&'写真',m.video&&'動画',m.lock&&'保護',m.uses.length&&'使用中'].filter(Boolean).join('・')+'</small>','watchItem');
 }
 body+=row(page?watchBtn('album-'+(page-1)+'-'+compare,'新しい記録'):'',
  clips.length>(page+1)*8?watchBtn('album-'+(page+1)+'-'+compare,'前の記録'):'');
 if(compare)body+=watchBtn('play-'+compare,'比較をやめる');
 else if(found.length)body+='<details><summary>見守りで見た姿　'+found.length+'種類</summary><ul>'+
  found.map(id=>'<li>'+watchEvents[id][1]+'</li>').join('')+'</ul></details>';
 watchPage(compare?'並べて見る動画を選ぶ':'写真と動画',body,true,
  {render:()=>watchAlbum(page,watchClip(s,compare)?compare:0)});
}
function watchPlay(id,confirm=false,photo=false){
 const m=watchClip(s,id),movie=m.video||m.auto;
 const flags=[m.lock&&'保護中',...m.uses.map(k=>watchUses[k]+'で使用中')].filter(Boolean).join('・');
 let body=watchCanvas(m,'watchFeed')+'<p>'+watchTitle(m)+'</p>'+
  '<small>'+residences[m.home].name+'　'+(watchSites[m.site]||'部屋')+'　'+(m.auto?'自動録画':'手動撮影')+'</small>';
 if(flags)body+='<p class="watchNote">'+flags+'</p>';
 if(!confirm){
  if(m.photo&&movie)body+=watchBtn(photo?'play-'+id:'still-'+id,photo?'動画を再生':'写真を見る');
  if(movie&&m.mode==='mic')body+=watchBtn('sound-'+id,'録った音を聞く');
  if(movie&&watchHas(s,'pc')&&s.watch.media.some(x=>x!==m&&(x.auto||x.video)))
   body+=watchBtn('album-0-'+id,'別の動画と並べる');
  body+=row(watchBtn('pin-'+id,m.lock?'保護を外す':'保護する'),flags?'':watchBtn('confirm-'+id,'削除について'));
 }else if(!flags)body+='<p>この場面の写真・動画を削除します。元に戻せません。</p>'+
  row(watchBtn('play-'+id,'残す','mint'),watchBtn('delete-'+id,'削除する'));
 body+=watchBtn('album','写真と動画に戻る');
 if(!watchOffice(s)&&typeof socialAction==='function')body+=btn('social-menu','SNSへ');
 watchPage(m.day+'日目の記録',body,true,confirm?{key:'delete-'+id}:
  {key:'clip-'+id,redraw:true,render:()=>watchClip(s,id)?watchPlay(id,false,photo):watchAlbum()});
 watchPreview(m,'watchFeed',photo||!movie,m.mode==='live'?.28:photo||!movie?1:0);
}
function watchPair(a,b){
 const pair=[watchClip(s,a),watchClip(s,b)];
 watchPage('２本を並べて再生','<div class="watchPair">'+pair.map((m,n)=>
  '<div>'+watchCanvas(m,'watchFeed'+n)+'<small>'+m.day+'日目<br>'+watchTitle(m)+'</small></div>').join('')+
  '</div>'+watchBtn('album-0-'+a,'別の動画を選ぶ')+watchBtn('album','写真と動画に戻る'));
 pair.forEach((m,n)=>watchPreview(m,'watchFeed'+n));
}
function watchAction(id){
 const [,action,arg,b,c,pocket]=id.split('-'),n=Number(arg),other=Number(b);
 if(action==='menu')return watchMenu();
 if(action==='enter'&&menu==='work'){
  if(!trial&&workDesk(s)&&watchOffice(s))return workDeskAction('watch',n);
  if(financeCommit(v=>watchOpen(v,n,true)))watchLivePage(n);
  return;
 }
 if(action==='home'&&!watchOffice(s))return watchRecordPage(arg,other||0);
 if(menu!=='watch'&&!['units','album'].includes(action))return;
 if(action==='album')return watchAlbum(n||0,other||0);
 const m=watchClip(s,n);
 if(['play','still','confirm'].includes(action)&&m){
  if(m.event&&!s.watch.found.includes(m.event)&&!financeCommit(v=>watchDiscover(v,watchClip(v,n))))return;
  return watchPlay(n,action==='confirm',action==='still');
 }
 if(action==='pair'&&m&&watchHas(s,'pc')&&watchClip(s,other)){
  if(financeCommit(v=>watchDiscover(v,watchClip(v,other))))watchPair(n,other);
  return;
 }
 if(action==='sound'&&m)return watchListen(m);
 if(action==='pin'&&m){
  if(financeCommit(v=>{watchClip(v,n).lock=!m.lock}))watchPlay(n);
  return;
 }
 if(action==='delete'&&m){
  if(financeCommit(v=>watchRemove(v,n)))watchAlbum();
  return;
 }
 if(watchOffice(s)){
  if(!['next','switch','remote','take'].includes(action))return;
  let message='';
  if(!financeCommit(v=>{
   if(action==='next'&&!watchAdvance(v))return false;
   if(action==='remote'){
    if(!watchRemote(v,b))return false;
    message={call:'名前を呼びました。',start:'おもちゃを動かしました。',stop:'おもちゃを止めました。',feed:'給餌器からおやつを出しました。',no:'定時で帰ると伝えました。'}[b]||'';
   }
   if(!watchOpen(v,n))return false;
   if(action==='take'){
    const scene=watchLive(v,watchUnit(v,n));
    if(!Object.hasOwn(watchEvents,scene.event)||!['photo','video'].includes(b))return false;
    message=watchRecord(v,scene,b)?(b==='photo'?'写真':'動画')+'を残しました。':'容量が足りません。';
   }
  }))return;
  if(action==='remote'&&b==='yes')return workAction('work-do-overtime');
  return watchLivePage(n,message);
 }
 if(action==='shop'||action==='units')return watchShelf(action==='shop');
 if(action==='unit'&&watchUnit(s,n))return watchUnitPage(n);
 if(action==='change'){
  if(financeCommit(v=>watchChange(v,n,b)))watchUnitPage(n);
  return;
 }
 if(action==='offer'&&Object.hasOwn(watchGear,arg))return watchOffer(arg,other||0,c==='auto'?undefined:c,Number(pocket??0));
 if(action==='buy'){
  if(financeCommit(v=>watchBuy(v,arg,c,other,Number(pocket??0))))watchShelf(false,watchGear[arg][0]+'を購入しました。');
  return;
 }
 if(action==='listen'&&watchHas(s,'mic'))return watchMicSample();
 if(action==='shoot'&&['photo','video'].includes(c)){
  let saved=false;
  if(financeCommit(v=>{
   const scene=watchHome(v,arg,other);
   if(!scene)return false;
   saved=!!watchRecord(v,scene,c);
  }))watchRecordPage(arg,other,saved?'記録しました。':'容量が足りません。');
 }
}
