// Only copy canvases. No screen, camera or microphone permissions.
// Pictures, captions and the latest movie live outside game state and backups.
let pendingClip=null;
let still=null,recording=null,movie=null,clipURL='',clipNotice='';
function pictureOf(src){
 const out=document.createElement('canvas');out.width=src.width;out.height=src.height;
 out.getContext('2d').drawImage(src,0,0);
 return out;
}
function clearMedia(k){
 if(recording&&!recording.stopping)finishClip(false,'画面を切り替えたため、録画を終了しました。');
 if(k!=='photo')still=null;
 if(clipURL){
  // Closing the dialog leaves its video in the DOM. Revoking a URL alone
  // doesn't stop playback of buffered audio.
  const player=$('take');
  if(player){
   player.onerror=null;
   player.pause();
   player.removeAttribute('src');
   player.load();
  }
  URL.revokeObjectURL(clipURL);clipURL='';
 }
}
function canFilm(src){
 return typeof MediaRecorder==='function'&&typeof src.captureStream==='function';
}
function paintPhoto(){
 if(!still||menu!=='photo')return;
 const src=still.image,c=$('postcard'),width=720,h=Math.min(1230,Math.round(width*src.height/src.width));
 const title=($('photoCaption').value||'').trim().slice(0,36);
 const name=$('labelCat').checked?still.name:'',day=$('labelDay').checked?still.day+'日目':'';
 const byline=[name,day].filter(Boolean).join('　');
 c.width=width;c.height=h+(title?68:0)+(byline?52:0);
 const ctx=c.getContext('2d');
 ctx.fillStyle='#201e36';ctx.fillRect(0,0,c.width,c.height);
 ctx.imageSmoothingEnabled=!!still.photo;
 const scale=Math.min(width/src.width,h/src.height);
 ctx.drawImage(src,(width-src.width*scale)/2,(h-src.height*scale)/2,src.width*scale,src.height*scale);
 ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='#fff2da';ctx.font='bold 36px "Noto Sans CJK JP",sans-serif';
 if(title)ctx.fillText(title,width/2,h+39,684);
 ctx.fillStyle='#76e7d2';ctx.font='bold 27px "Noto Sans CJK JP",sans-serif';
 if(byline)ctx.fillText(byline,width/2,h+(title?88:27),684);
 $('photoStatus').textContent=still.photo?'':still.albumStatus||'';
}
function cameraReturnLabel(){
 if(typeof holidayActive!=='function'||!holidayActive(s))return '遊びに戻る';
 return (s.holidayPlay.phase==='tidy'?'片づけ':holidayNames[s.holidayPlay.hobby])+'に戻る';
}
function camera(origin='stage'){
 const entry=origin==='film'?viewing?.e:null;
 const image=pictureOf($(origin));
 const name=entry?.name||s.name,day=entry?.day||s.day;
 const back=origin==='certificate'?btn('returnCard','カードへ'):entry?btn('album','図鑑へ'):'';
 const resumeLabel=origin==='stage'?cameraReturnLabel():'遊びに戻る';
 const film=origin==='stage'&&canFilm(stage);
 const recorder=origin==='stage'?
  '<div class="recordTools"><small>'+(film?'ゲームの画面と音だけを録画します。':'この端末では静止画を保存できます。')+'</small>'+
  row((film?btn('filmStart','<span class="recDot">●</span> 動画を録画する<small>最長'+clipSeconds+'秒</small>','mint'):'')+(movie?btn('movie','前の動画を見る'):''))+'</div>':'';
 display('photo','<section class="mediaReview">'+
  '<div class="mediaHead"><h2 tabindex="-1" autofocus>この一枚</h2>'+btn('photoFile','端末の写真を選ぶ','link')+'</div>'+
  '<canvas id="postcard" aria-label="保存する画像の確認"></canvas>'+
  '<div id="photoStatus" role="status"></div>'+
  '<div class="mediaControls">'+
  '<input id="photoCaption" maxlength="36" placeholder="ひと言を添える" aria-label="ひと言を添える" enterkeyhint="done">'+
  '<div class="row labels"><label><input id="labelCat" type="checkbox">名前を添える</label>'+
  '<label><input id="labelDay" type="checkbox">'+day+'日目を添える</label></div>'+
  '<small>画面内の文字も一緒に保存されます。</small>'+
  row(btn('saveShot','写真を保存する','sun'),btn('sendShot','共有先を選ぶ'))+
  recorder+row(back,btn('back',resumeLabel,back?'link':''))+'</div></section>');
 popup.querySelector?.('h2')?.focus({preventScroll:true});
 still={image,name,day,origin,page:cardPage,cardView:origin==='certificate'?careView:undefined};
 $('photoCaption').oninput=$('labelCat').onchange=$('labelDay').onchange=paintPhoto;
 paintPhoto();
 still.albumStatus=origin==='stage'&&!trial&&typeof diaryCapture==='function'?diaryCapture(s,image):'';
 $('photoStatus').textContent=origin==='stage'&&clipNotice||still.albumStatus||'';
}
$('photoFile').onchange=async e=>{
 const pending=still,f=e.target.files[0];e.target.value='';
 if(!pending||!f)return;
 let url;
 try{
  if(f.size>20*1024*1024||!/^image\/(png|jpeg|webp)$/.test(f.type))throw Error();
  url=URL.createObjectURL(f);
  const img=new Image();img.src=url;await img.decode();
  if(still!==pending)return;
  if(!img.width||!img.height||img.width*img.height>64000000)throw Error();
  // Draw decoded pixels into a fresh canvas. Keep no original metadata.
  still.image=img;still.photo=true;paintPhoto();
 }catch{if(still===pending)$('photoStatus').textContent='読み込めません。20 MB以下のJPEG、PNG、WebPを選んでください。'}
 finally{if(url)URL.revokeObjectURL(url)}
};
function exportMedia(video,share){
 const dest=$(video?'movieStatus':'photoStatus');
 const status=msg=>{dest.textContent=msg};
 try{
  let blob=movie,ext=movie?.type?.startsWith('video/mp4')?'mp4':'webm';
  if(!video){
   const raw=$('postcard').toDataURL('image/png').split(',')[1];if(!raw)throw Error();
   blob=new Blob([Uint8Array.from(atob(raw),c=>c.charCodeAt(0))],{type:'image/png'});ext='png';
  }
  if(!blob?.size)throw Error();
  const label='cat-days-'+Date.now()+'.'+ext;
  if(share){
   const fallback='共有できません。端末に保存してから共有できます。';
   if(!navigator.share||!navigator.canShare||typeof File==='undefined')return status(fallback);
   const files=[new File([blob],label,{type:blob.type.split(';')[0]})];
   if(!navigator.canShare({files}))return status(fallback);
   navigator.share({files}).then(()=>status('共有画面を閉じました。'),e=>status(e.name==='AbortError'?'共有を取り消しました。':fallback));
  }else{
   const a=document.createElement('a');a.download=label;a.href=URL.createObjectURL(blob);
   try{a.click();status('端末のダウンロード先をご確認ください。')}
   finally{setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
  }
 }catch{status('書き出せませんでした。プレビューに戻ってもう一度お試しください。')}
}
function watchMovie(reason=''){
 if(!movie)return camera();
 display('video','<section class="mediaReview movieReview"><div class="mediaHead">'+heading('撮れた動画')+'</div>'+
  '<video id="take" controls playsinline></video><div id="movieStatus" role="status"></div>'+
  '<div class="mediaControls">'+row(btn('saveClip','動画を保存','sun'),btn('sendClip','共有先を選ぶ'))+
  row(btn('camera','撮影へ'),btn('back',cameraReturnLabel(),'mint'))+btn('forget','この動画を破棄','link')+'</div></section>');
 clipURL=URL.createObjectURL(movie);
 const status=$('movieStatus');
 status.textContent=reason;
 $('take').onerror=()=>{status.textContent='この動画を再生できません。撮影から静止画も残せます。'};
 $('take').src=clipURL;
}
const clipSeconds=30;
function clipCountdown(now){
 const r=recording;
 if(!r||r.replay||r.stopping)return;
 const left=clamp(Math.ceil((r.deadline-now)/1000),0,clipSeconds);
 if(left===r.left)return;
 r.left=left;
 const clock=n=>'00:'+String(n).padStart(2,'0');
 $('recTime').textContent=clock(clipSeconds-left)+' / '+clock(clipSeconds);
 $('recWarn').hidden=left>5;
 $('recWarn').textContent=left>5?'':left?'あと'+left+'秒で自動停止':'録画を終了中…';
}
function releaseTracks(r){
 clearTimeout(r.timer);
 if(r.audio)try{gameOutput().disconnect(r.audio);for(const t of r.audio.stream.getAudioTracks())t.stop?.()}catch{}
 for(const t of r.stream?.getTracks()||[])t.stop();
 $('recBar').hidden=true;
 $('camera').textContent='撮影';$('camera').className='';
}
// Wait for the game to resume before opening a preview over an interruption.
function showPendingClip(){
 if(!pendingClip||document.hidden)return;
 if(popup.open&&!(menu==='view'&&pendingClip.replay&&pendingClip.preview))return;
 const result=pendingClip;pendingClip=null;
 if(result.preview){
  if(result.failed)camera();else watchMovie(result.message);
 }else flash(result.message+(result.failed?'':' 「撮影」から動画を見られます。'),3);
}
function finishClip(preview=true,reason='録画を停止しました。'){
 const r=recording;if(!r||r.stopping)return;
 r.reason=reason;r.preview=preview;r.stopping=true;clearTimeout(r.timer);
 if(r.rec.state!=='inactive')try{r.rec.stop()}catch{r.failed=true;r.rec.onstop()}
}
function startClip(replay){
 if(recording)return;
 const r={chunks:[],replay},type=typeof MediaRecorder==='function'&&MediaRecorder.isTypeSupported?
  ['video/webm;codecs=vp8,opus','video/webm','video/mp4'].find(v=>MediaRecorder.isTypeSupported(v)):'';
 clipNotice='';pendingClip=null;
 try{
  if(replay)viewEntry(viewing.i);
  const src=replay?$('film'):stage;
  r.stream=src.captureStream(30);
  if(!replay&&settings.sound){
   if(!audio?.createMediaStreamDestination)throw Error();
   r.audio=audio.createMediaStreamDestination();gameOutput().connect(r.audio);
   r.stream.addTrack(r.audio.stream.getAudioTracks()[0]);
  }
  r.rec=new MediaRecorder(r.stream,type?{mimeType:type}:{});
  r.rec.ondataavailable=e=>{if(e.data.size)r.chunks.push(e.data)};
  r.rec.onerror=()=>{r.failed=true;finishClip()};
  r.rec.onstop=()=>{
   releaseTracks(r);if(recording!==r)return;
   recording=null;
   if(!r.chunks.length||r.failed)clipNotice='録画できませんでした。静止画を保存できます。';
   else movie=new Blob(r.chunks,{type:r.rec.mimeType||r.chunks[0].type||type});
   const message=clipNotice||r.reason||'録画を終了しました。';
   pendingClip={message,failed:!!clipNotice,preview:r.preview,replay:r.replay};
   if(menu==='resume'&&$('resumeClip'))$('resumeClip').textContent=message;
   showPendingClip();
  };
  if(!replay)close();
  r.rec.start(500);recording=r;
  if(replay){
   $('filmRecord').innerHTML='<span class="recDot">●</span> REC　■ 停止';
   $('filmRecord').className='recording';
  }else{
   $('camera').className='recording';
   $('camera').textContent='■ 停止';
   $('recBar').hidden=false;
   flash('録画を開始しました。「■ 停止」で終了できます。',2);
   const now=performance.now();
   r.deadline=now+clipSeconds*1000;
   clipCountdown(now);
  }
  const duration=replay?Math.max(6500,viewing.e.frames.length*100+1500):clipSeconds*1000;
  const reason=replay?'再生が終わったため、録画を終了しました。':clipSeconds+'秒経過したため、録画を終了しました。';
  r.timer=setTimeout(()=>finishClip(true,reason),duration);
 }catch{
  releaseTracks(r);recording=null;
  clipNotice='録画を開始できません。静止画を保存できます。';
  if(replay&&viewing)$('filmRecord').textContent='録画できません。画像を保存できます。';
  else if(still)$('photoStatus').textContent=clipNotice;else camera();
 }
}
function mediaAction(id){
 switch(id){
 case 'camera':if(recording)finishClip();else camera();break;
 case 'shootCard':camera('certificate');break;
 case 'returnCard':card(still?.page,still?.cardView);break;
 case 'shootFilm':camera('film');break;
 case 'recordFilm':if(recording)finishClip();else startClip(true);break;
 case 'filmStart':startClip(false);break;
 case 'photoFile':$('photoFile').click();break;
 case 'saveShot':case 'sendShot':case 'saveClip':case 'sendClip':exportMedia(id.endsWith('Clip'),id.startsWith('send'));break;
 case 'movie':watchMovie();break;
 case 'forget':movie=null;camera();break;
 default:return false;
 }
 return true;
}
