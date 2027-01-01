// Check the camera in the actual document, including the room caption behind it.
// Do not invoke share, download, file selection or device recording.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2]||path.join(__dirname,'../prototype/dist');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,timezoneId:'Asia/Tokyo',locale:'ja-JP',serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>new URL(r.request().url()).pathname==='/'?r.fulfill({path:path.join(dir,'index.html')}):r.abort());
  await page.goto('http://localhost/');
  await page.waitForFunction(()=>popup.open&&menu==='title');
  await page.evaluate(()=>{
   close();s=adoptKitten('もなか','yarn','female','female');enterRoom(s);
   started=true;fromTitle=false;chooseStart(s,'2026-04-06');calendarTick(s,Date.now());hud();draw(s);
  });
  const tap=id=>page.locator('#popup [data-act="'+id+'"]').tap({timeout:6000});
  const photo=async tag=>{
   if(process.env.CAT_SNAPSHOTS)await page.screenshot({path:path.join(process.env.CAT_SNAPSHOTS,'capture-'+tag+'.png')});
  };
  await page.locator('#camera').tap();
  assert.equal(await page.locator('#caption').count(),1);
  const pos=()=>page.locator('#popup [data-act=saveShot]').boundingBox();
  const start=await pos();
  await page.fill('#photoCaption','朝のもなか');
  await page.locator('#labelCat').check();await page.locator('#labelDay').check();
  assert.match(await page.locator('#photoStatus').innerText(),/写真アルバム/);
  assert.equal(await page.locator('#popup [data-act=saveShot]').innerText(),'写真を保存する');
  assert.equal(await page.evaluate(()=>$('postcard').height),840);
  assert.deepEqual(await pos(),start);await photo('room');
  await tap('back');await page.locator('#badge').tap();
  await tap('sheet-info');await tap('shootCard');
  assert.equal(await page.locator('#photoStatus').innerText(),'');
  await photo('card');await tap('returnCard');assert.equal(await page.evaluate(()=>careView),'info');
  for(const [w,h] of [[320,568],[360,640],[375,667],[390,844],[568,320],[640,360],[844,390],[1280,800]]){
   await page.setViewportSize({width:w,height:h});
   for(const mode of ['stage','certificate','film','video']){
    const faults=await page.evaluate(mode=>{
     if(mode==='video'){
      movie=new Blob(['preview'],{type:'video/webm'});watchMovie();
     }else{
      if(mode==='certificate')card(undefined,'info');
      if(mode==='film'){
       const frame=document.createElement('canvas');frame.id='film';frame.width=frame.height=360;
       popup.appendChild(frame);viewing={e:{name:s.name,day:s.day}};
      }
      camera(mode);
      $('photoCaption').value='今日のもなか';$('labelCat').checked=true;$('labelDay').checked=true;paintPhoto();
      $('photoStatus').textContent='書き出せませんでした。プレビューに戻ってもう一度お試しください。';
     }
     const faults=[],parent=popup.getBoundingClientRect();
     for(const e of document.querySelectorAll('#popup,.mediaReview,.mediaControls,.mediaReview :is(button,input,canvas,video,[role=status],small)')){
      const r=e.getBoundingClientRect();
      if(!r.height||r.top<parent.top-1||r.bottom>parent.bottom+1||r.left<parent.left-1||r.right>parent.right+1||
        (!e.matches('input')&&(e.scrollHeight>e.clientHeight+2||e.scrollWidth>e.clientWidth+2)))
       faults.push([e.id||e.dataset.act||e.className,e.scrollHeight-e.clientHeight,Math.round(r.bottom-parent.bottom)]);
     }
     return faults;
    },mode);
    if(w===320||w===640)await photo(mode+'-'+w);
    assert.deepEqual(faults,[],w+'x'+h+' '+mode+' '+JSON.stringify(faults));
   }
  }
  assert.deepEqual(errors,[]);
  console.log('PASS camera, caption on the exported canvas, card return, four media views at eight sizes');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
