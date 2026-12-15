function coord(e){
 let a=stage.getBoundingClientRect();
 return {x:(e.clientX-a.left)*360/a.width,y:(e.clientY-a.top)*360/a.height}
}
function interact(pt,down){
 if(s.intro&&down&&dist(pt,{x:s.cat.x,y:s.cat.y-16})>=34&&!(pt.x<75&&pt.y>114&&pt.y<174)&&!(pt.y>297&&pt.x>199)){
  move(s,pt.x,pt.y);save();return;
 }
 if(s.scene==='toy'){
  if(s.toy.phase==='end')return;
  if(down){
   if(pt.y<wand.strip){
    press=null;flash('画面下の黄色い持ち手を動かしてね。');return;
   }
   // A re-grab close to the grip must not kick the feather away.
   const h=gripFor(s.toy),onGrip=dist(h,pt)<29;
   press.dx=onGrip?h.x-pt.x:0;press.dy=onGrip?h.y-pt.y:0;
   press.dragged=false;
   if(!onGrip&&s.toy.phase==='wait')moveGrip(s,pt.x,pt.y,true);
   until=0;
  }else{
   press.dragged=true;moveGrip(s,pt.x+press.dx,pt.y+press.dy);
  }
 }else if(s.scene==='pet'){
  if(pt.x>81&&pt.x<322&&pt.y>106&&pt.y<297){
   s.pet=1.3;if(performance.now()-lastPet>350)sound(181);
   lastPet=performance.now();note(s,'なでると目を細めた。')
  }
 }else if(s.scene==='food'){
  if(down&&dist(pt,{x:87,y:296})<58)activate('serve');
 }else if(down&&pt.x<75&&pt.y>114&&pt.y<174)activate('food');
 else if(down&&dist(pt,{x:s.cat.x,y:s.cat.y-16})<34)activate('pet');
 else if(down&&pt.y>297&&pt.x>199)activate('desk');
 else move(s,pt.x,pt.y);
}
stage.onpointerdown=e=>{
 if(press||popup.open)return;e.preventDefault();stage.setPointerCapture(e.pointerId);
 press={id:e.pointerId,scene:s.scene,...coord(e)};interact(press,true)
};
stage.onpointermove=e=>{
 if(press?.id!==e.pointerId||press.scene!==s.scene)return;
 let pt=coord(e);if(press.dragged||dist(pt,press)>4)interact(pt,false)
};
stage.onlostpointercapture=stage.onpointercancel=stage.onpointerup=e=>{if(press?.id===e.pointerId)press=null};
stage.oncontextmenu=e=>e.preventDefault();
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return;
 if(!popup.open&&b.closest('header'))save();
 activate(b.dataset.act);hud();
});
document.addEventListener('keydown',e=>{
 if(popup.open)return;
 if(e.key==='Escape'&&s.scene!=='room')activate('leave');
 if(e.key.startsWith('Arrow')){e.preventDefault();keys.add(e.key)}
});
document.addEventListener('keyup',e=>keys.delete(e.key));
window.addEventListener('blur',()=>{keys.clear();press=null});
popup.oncancel=e=>{e.preventDefault();if(menu!=='title')activate('back')};
$('file').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{if(f.size>65536)throw Error();preview(await f.text())}catch{errorPage('このファイルは読み込めません。')}
};
function pause(){
 keys.clear();press=null;last=0;
 if(!popup.open){save();display('resume',heading('ひとやすみ')+btn('continue','つづきから','sun'))}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('pagehide',pause);
function loop(now){
 let dt=last?Math.min((now-last)/1000,.5):0;last=now;
 if(!popup.open&&!document.hidden){
  if(s.scene==='room'&&keys.size){
   const dx=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')),dy=Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'));
   move(s,s.p.x+dx*8,s.p.y+dy*8)
  }
  if(s.scene==='pet'&&s.pet>0){
   s.pet-=dt;
   if(s.pet<=0){s.pet=-1;note(s,'手を止めると、こちらを見上げた。')}
  }
  while(dt>0){const step=Math.min(dt,.04);tick(s,step);dt-=step}
  const state=s.meal+s.scene+s.toy.phase+!!s.intro;
  if(state!==lastEvent){
   if(s.meal==='call'&&s.scene==='room')sound(710);
   if(s.scene==='toy'&&s.toy.phase==='end'&&s.toy.result!=='pass')sound(330);
   lastEvent=state;save()
  }
  if(now-savedAt>2500){save();savedAt=now}
  draw(s);hud()
 }
 requestAnimationFrame(loop)
}
Promise.all([sheet.decode(),home.decode()]).then(()=>{
 try{
  const raw=localStorage.getItem(key);
  if(raw){
   blocked=true;problem='保存の読み取り失敗';
   const v=JSON.parse(raw);
   if(valid(v)){upgradeToy(v.toy);s=v;started=true;blocked=false;problem=''}
  }
  const cfg=JSON.parse(localStorage.getItem(config));
  if(cfg)settings=cfg;
 }catch{if(!blocked)problem='端末保存不可・設定で書き出し'}
 draw(s);hud();title();requestAnimationFrame(loop)
}).catch(()=>{$('say').textContent='画像を読み込めませんでした。もう一度開いてください。'});
