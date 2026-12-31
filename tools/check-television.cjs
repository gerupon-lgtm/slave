const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const url=process.argv[2]||'http://localhost/';
  if(!process.argv[2])await p.route('**/*',r=>new URL(r.request().url()).pathname==='/'?r.fulfill({path:path.join(__dirname,'../prototype/dist/index.html')}):r.abort());
  await p.goto(url+'?morning=holiday&hobby=tv');
  await p.waitForFunction(()=>typeof tvSheet!=='undefined'&&tvSheet?.naturalWidth&&tvThief?.naturalWidth&&tvRelay?.naturalWidth&&stage.width===720,null,{timeout:15000});
  const box=await p.locator('#stage').boundingBox();
  await p.touchscreen.tap(box.x+box.width*.75,box.y+box.height*.14);
  await p.waitForFunction(()=>holidayView(s.holidayPlay).tvOffset>0);
  const result=await p.evaluate(()=>{
   const a=s.holidayPlay,u=holidayView(a),frames=[],films=new Set(),ads=new Set();
   u.tvOffset=0;
   const probe={},view={t:0};
   let last,prior,previousSlot;
   for(let round=0;round<6;round++){
    const phase=round%4<2?'noon':'evening',line=[];
    for(let n=0;n<20;n++){
     view.t=(n+round%2*20)*9+2;
     const q=tvSchedule(probe,{...a,phase},view);
     if(q.title!==tvSchedule(probe,{...a,phase},view).title)throw Error('unstable frame');
     if(!n){
      if(!q.title.includes(phase==='noon'?'となりの猫の一日':'ニャーチューブ御殿'))throw Error('opening');
     }else if(q.sport){
      if(q.title!=='ニューイヤー駅伝'||previousSlot===n||n%2===0)throw Error('relay');
      previousSlot=n;
     }else line.push(q.title);
     if(n===9){probe.tvDeck=JSON.parse(JSON.stringify(probe.tvDeck));delete view.tvNow}
    }
    if(line.length!==18||new Set(line).size!==18||last===line[0]||prior===line.join())throw Error('shuffle');
    last=line.at(-1);prior=line.join();
   }
   // Locate each film by title in the first actual randomized cycle.
   delete u.tvNow;delete s.tvDeck;
   const at=[];let relayTime;

   function frame(t){
    u.t=t;drawLive(performance.now());hud();
    const f=tvSchedule(s,a,u);
    if(f.tile!==undefined)films.add(f.title);
    if(f.cm!==undefined)ads.add(f.title);
    const c=document.createElement('canvas');c.width=316;c.height=170;
    c.getContext('2d').drawImage(stage,382,22,316,170,0,0,316,170);
    frames.push(c.toDataURL());return f;
   }
   frame(2);
   for(let i=1;i<=19;i++){
    const f=frame(i*9+2);
    if(f.sport){relayTime=i*9;continue}
    at[tvFilms.findIndex(row=>row[0]===f.title)]=i*9;
   }
   if(films.size!==18||s.tvDeck.next!==18)throw Error('missing film');
   // Seek within the recorded cycle without drawing new cards.
   function seek(t){
    u.t=t;
    const slot=Math.floor(t/9),id=at.indexOf(slot*9);
    if(id>=0)u.tvNow={slot,phase:a.phase,id};
   }
   for(let i=0;i<6;i++)frame(i*18+(i===0?4.4:7.5));
   function moving(t){
    const screen=document.createElement('canvas');screen.width=308;screen.height=120;
    const ctx=screen.getContext('2d');
    function sample(dt){
     seek(t+dt);drawLive(performance.now());
     ctx.drawImage(stage,-386,-64);
     return screen.toDataURL();
    }
    const first=sample(0);
    if(first===sample(.67)&&first===sample(1.23))throw Error('static TV at '+t);
   }
   // Each ident must brighten in place without a moving glint.
   const logo=document.createElement('canvas');logo.width=308;logo.height=120;
   const pixels=logo.getContext('2d',{willReadFrequently:true});
   for(const start of [at[0],at[1],at[12]]){
    let previous;
    for(const dt of [0,.3,.6,.9,1.2,1.5]){
     seek(start+dt);drawLive(performance.now());pixels.drawImage(stage,-386,-64);
     const data=pixels.getImageData(0,0,308,120).data;
     let sum=0;
     for(let k=0;k<data.length;k+=4){
      sum+=data[k];
      if(previous&&(data[k]<previous[k]||dt>1.2&&data[k]!==previous[k]))throw Error('TV logo moved at '+start);
     }
     if(dt===0?sum:sum<100000)throw Error('TV fade missing at '+start);
     previous=data;
    }
   }
   moving(at[1]+3.4);
   // Successive scoops must put different forepaws at the front.
   const pawColors=[];
   for(const tick of [36,46,56,66]){
    seek(at[1]+1.6+(tick+.1)/18);drawLive(performance.now());
    pixels.drawImage(stage,-386,-64);
    const roi=pixels.getImageData(199,89,37,25).data;
    let near=0,far=0;
    for(let k=0;k<roi.length;k+=4){
     if(roi[k]===245&&roi[k+1]===150&&roi[k+2]===73)near++;
     if(roi[k]===174&&roi[k+1]===80&&roi[k+2]===44)far++;
    }
    pawColors.push(near>far?"near":far>near?"far":"none");
   }
   if(pawColors.join()!=="near,far,near,far")throw Error("digging paws "+pawColors);
   for(const t of at)moving(t+2);
   moving(relayTime+2);
   for(let i=0;i<6;i++)moving(i*18+(i===0?3.1:6.3));
   moving(at[12]+4.1);
   for(const time of [3.8,4.7,5.35,5.94]){seek(at[14]+time);frame(u.t)}
   moving(at[14]+3.8);
   for(let round=0;round<3;round++)for(let ch=0;ch<=18;ch+=2){
    const t=(round*20+ch)*9+(ch?7:4);
    if(!Number.isInteger(tvSchedule(s,a,{t}).cm))throw Error("missing CM at "+t);
   }
   const original=s.offer;
   s.offer={history:[{catId:residentId(s),kind:'cm',reason:'released',ended:s.day,coat:'silver'}]};
   if(!tvSchedule(s,a,{t:4}).own)throw Error('released CM missing');
   s.offer.history[0].ended++;
   if(tvSchedule(s,a,{t:4}).own)throw Error('premature CM');
   if(original)s.offer=original;else delete s.offer;
   u.t=2;
   return {frames,films:films.size,ads:ads.size,valid:valid(s)};
  });
  if(process.env.TV_SHOTS)result.frames.forEach((f,i)=>fs.writeFileSync(path.join(process.env.TV_SHOTS,String(i).padStart(2,'0')+'.png'),Buffer.from(f.split(',')[1],'base64')));
  assert.equal(result.films,18);assert.equal(result.ads,6);assert(result.valid);
  await p.locator('[data-act=holiday-room]').tap();
  await p.waitForFunction(()=>stage.width===360&&!holidayActive(s));
  assert.deepEqual(errors,[]);
  console.log('TV: 6 shuffled rounds, 18 titles, relay, 6 spots, tap, save validation, exit OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
